import os
import shutil
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import text

from db.database import get_db, save_case, save_case_card
from db.embeddings import save_embedding, find_similar
from db.judge_analytics import update_judge_stats
from ingestion.pdf_parser import extract_text
from ingestion.preprocessor import preprocess
from agents.master_agent import run_pipeline
from agents.translator import translate_summary
from agents.predictor import predict_outcome
from agents.draft_assistant import draft_arguments
from agents.research_bot import answer_case_question

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ─────────────────────────────────────────
# ROUTE 1 — Upload PDF + Run Full Pipeline
# ─────────────────────────────────────────
@router.post("/upload")
async def upload_judgment(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Accepts a PDF, runs the full 5-agent pipeline, returns Case Intelligence Card."""
    # 🚀 FIXED: Enforce case-insensitive validation to allow both .pdf and .PDF naturally
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files accepted")

    # Save uploaded file
    pdf_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(pdf_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Extract text
    raw = extract_text(pdf_path)
    processed = preprocess(raw["text"])

    # Save case to DB
    case_id = save_case(db, file.filename, pdf_path, raw["is_scanned"], processed["full_text"])

    # ────────────────────────────────────────────────────────
    # 🚀 SMART PARAGRAPH SLICING: Prevents Token/JSON Breaks
    # ────────────────────────────────────────────────────────
    raw_text = processed["full_text"]
    paragraphs = raw_text.split("\n\n")
    safe_text_chunks = []
    current_char_count = 0
    
    for para in paragraphs:
        # Check if adding the next full paragraph breaches our safe character threshold (~75k chars)
        if current_char_count + len(para) > 75000:
            break
        safe_text_chunks.append(para)
        current_char_count += len(para) + 2  # accounted for split newlines
        
    # Reconstruct the text with intact, whole structural boundaries
    safe_text_window = "\n\n".join(safe_text_chunks) if safe_text_chunks else raw_text[:75000]

    # Run full agent pipeline on structurally sound segments
    card = await run_pipeline(safe_text_window)

    # Save everything
    save_case_card(db, case_id, card)
    save_embedding(db, case_id, processed["full_text"][:8000])

    # Update judge stats
    judges = card.get("issue", {}).get("judge_names", [])
    verdict_type = card.get("summary", {}).get("verdict_type", "")
    if judges:
        update_judge_stats(db, judges, verdict_type)

    return JSONResponse({"case_id": case_id, "card": card})


# ─────────────────────────────────────────
# ROUTE 2 — Get Stored Case Card
# ─────────────────────────────────────────
@router.get("/case/{case_id}")
def get_case(case_id: int, db: Session = Depends(get_db)):
    """Returns the full stored Case Intelligence Card for a given case ID."""
    case = db.execute(text("SELECT * FROM cases WHERE id = :id"), {"id": case_id}).fetchone()
    if not case:
        raise HTTPException(404, "Case not found")

    card = db.execute(text("SELECT * FROM case_cards WHERE case_id = :id"), {"id": case_id}).fetchone()
    laws = db.execute(text("SELECT * FROM case_laws WHERE case_id = :id"), {"id": case_id}).fetchall()
    precedents = db.execute(text("SELECT * FROM case_precedents WHERE case_id = :id"), {"id": case_id}).fetchall()

    return {
        "case": dict(case._mapping),
        "card": dict(card._mapping) if card else {},
        "laws": [dict(l._mapping) for l in laws],
        "precedents": [dict(p._mapping) for p in precedents]
    }


# ─────────────────────────────────────────
# ROUTE 3 — Smart Search & Filters
# ─────────────────────────────────────────
@router.get("/search")
def search_cases(
    ipc_section: str = Query(None),
    crpc_section: str = Query(None),
    verdict_type: str = Query(None),
    court_level: str = Query(None),
    keyword: str = Query(None),
    db: Session = Depends(get_db)
):
    """Filters cases by IPC section, CrPC section, verdict type, court level, or keyword."""
    conditions = ["1=1"]
    params = {}

    if ipc_section:
        # 🛡️ FIX: Changed from strict '=' to ILIKE to catch variations like "Section 304A"
        conditions.append("cl.law_type = 'IPC' AND cl.section ILIKE :ipc")
        params["ipc"] = f"%{ipc_section}%"
        
    if crpc_section:
        # 🛡️ FIX: Applied ILIKE here as well
        conditions.append("cl.law_type = 'CrPC' AND cl.section ILIKE :crpc")
        params["crpc"] = f"%{crpc_section}%"
        
    if verdict_type:
        conditions.append("cc.verdict_type = :verdict_type")
        params["verdict_type"] = verdict_type
        
    if court_level:
        conditions.append("c.court ILIKE :court")
        params["court"] = f"%{court_level}%"
        
    if keyword:
        # 🛡️ FIX: Broadened the keyword sweep to include the verdict summary
        conditions.append("(cc.issue ILIKE :kw OR cc.plain_summary ILIKE :kw OR cc.verdict_summary ILIKE :kw)")
        params["kw"] = f"%{keyword}%"

    query = f"""
        SELECT DISTINCT c.id, c.filename, c.court, c.date,
               cc.issue, cc.verdict_type, cc.verdict_summary
        FROM cases c
        LEFT JOIN case_cards cc ON c.id = cc.case_id
        LEFT JOIN case_laws cl ON c.id = cl.case_id
        WHERE {' AND '.join(conditions)}
        LIMIT 50
    """
    results = db.execute(text(query), params).fetchall()
    return {"results": [dict(r._mapping) for r in results], "count": len(results)}


# ─────────────────────────────────────────
# ROUTE 4 — Similar Case Finder
# ─────────────────────────────────────────
@router.get("/similar/{case_id}")
def get_similar_cases(case_id: int, db: Session = Depends(get_db)):
    """Returns top 5 most similar cases using vector embedding cosine similarity."""
    similar = find_similar(db, case_id, limit=5)
    enriched = []
    for s in similar:
        row = db.execute(text("""
            SELECT c.id, c.filename, c.court, cc.issue, cc.verdict_type, cc.verdict_summary
            FROM cases c
            JOIN case_cards cc ON c.id = cc.case_id
            WHERE c.id = :id
        """), {"id": s["case_id"]}).fetchone()
        if row:
            enriched.append({**dict(row._mapping), "similarity_score": s["similarity"]})
    return {"similar_cases": enriched}


# ─────────────────────────────────────────
# ROUTE 5 — Multilingual Translation
# ─────────────────────────────────────────
@router.post("/translate")
async def translate_case(case_id: int, language: str, db: Session = Depends(get_db)):
    """Translates case summary into Hindi, Marathi, Tamil, or other Indian languages."""
    card = db.execute(text("SELECT * FROM case_cards WHERE case_id = :id"), {"id": case_id}).fetchone()
    if not card:
        raise HTTPException(404, "Case card not found")

    summary = {
        "headnote": card._mapping["headnote"],
        "plain_summary": card._mapping["plain_summary"],
        "verdict_summary": card._mapping["verdict_summary"]
    }
    translated = await translate_summary(summary, language)
    return {"case_id": case_id, "translation": translated}


# ─────────────────────────────────────────
# ROUTE 6 — Citation Network Graph Data
# ─────────────────────────────────────────
@router.get("/citations/{case_id}")
def get_citation_network(case_id: int, db: Session = Depends(get_db)):
    """Returns nodes and edges for citation network graph visualization."""
    precedents = db.execute(text("""
        SELECT cited_case_name, citation, usage_type, mini_summary
        FROM case_precedents WHERE case_id = :id
    """), {"id": case_id}).fetchall()

    case = db.execute(text("SELECT filename FROM cases WHERE id = :id"), {"id": case_id}).fetchone()

    nodes = [{"id": f"case_{case_id}", "label": case._mapping["filename"], "type": "main"}]
    edges = []

    for p in precedents:
        node_id = p._mapping["cited_case_name"].replace(" ", "_")[:30]
        nodes.append({
            "id": node_id,
            "label": p._mapping["cited_case_name"],
            "citation": p._mapping["citation"],
            "mini_summary": p._mapping["mini_summary"],
            "type": "precedent"
        })
        edges.append({
            "source": f"case_{case_id}",
            "target": node_id,
            "usage_type": p._mapping["usage_type"]
        })

    return {"nodes": nodes, "edges": edges}


# ─────────────────────────────────────────
# ROUTE 7 — Judge Analytics
# ─────────────────────────────────────────
@router.get("/judge/{judge_name}")
def get_judge_analytics(judge_name: str, db: Session = Depends(get_db)):
    """Returns ruling patterns, conviction/acquittal rates for a specific judge."""
    judge = db.execute(text("""
        SELECT * FROM judge_analytics WHERE judge_name ILIKE :name
    """), {"name": f"%{judge_name}%"}).fetchone()

    if not judge:
        raise HTTPException(404, "Judge not found")

    j = dict(judge._mapping)
    total = j["total_cases"] or 1
    j["conviction_rate"] = round((j["conviction_count"] / total) * 100, 1)
    j["acquittal_rate"] = round((j["acquittal_count"] / total) * 100, 1)
    j["bail_rate"] = round((j["bail_granted"] / total) * 100, 1)

    recent_cases = db.execute(text("""
        SELECT c.id, c.filename, c.court, cc.verdict_type, cc.issue
        FROM cases c
        JOIN case_cards cc ON c.id = cc.case_id
        WHERE :judge = ANY(c.judge_names)
        ORDER BY c.created_at DESC LIMIT 10
    """), {"judge": judge_name}).fetchall()

    return {
        "judge": j,
        "recent_cases": [dict(r._mapping) for r in recent_cases]
    }


# ─────────────────────────────────────────
# ROUTE 8 — Legal Alert Watchlist
# ─────────────────────────────────────────
@router.post("/watchlist")
def create_watchlist_alert(
    user_id: str,
    alert_type: str,
    alert_value: str,
    db: Session = Depends(get_db)
):
    """Saves a legal alert rule — notifies when tracked section/article appears."""
    db.execute(text("""
        INSERT INTO watchlist (user_id, alert_type, alert_value)
        VALUES (:user_id, :alert_type, :alert_value)
    """), {"user_id": user_id, "alert_type": alert_type, "alert_value": alert_value})
    db.commit()
    return {"message": f"Alert set for {alert_type}: {alert_value}"}


@router.get("/watchlist/{user_id}")
def get_watchlist(user_id: str, db: Session = Depends(get_db)):
    """Returns all active watchlist alerts for a user."""
    alerts = db.execute(text("""
        SELECT * FROM watchlist WHERE user_id = :uid
    """), {"uid": user_id}).fetchall()
    return {"alerts": [dict(a._mapping) for a in alerts]}


# ─────────────────────────────────────────
# BONUS ROUTE — Predictive Analytics
# ─────────────────────────────────────────
@router.get("/predict/{case_id}")
async def predict_case_outcome(case_id: int, db: Session = Depends(get_db)):
    """Predicts conviction, acquittal, and bail likelihood for a case."""
    card = db.execute(text("SELECT * FROM case_cards WHERE case_id = :id"), {"id": case_id}).fetchone()
    if not card:
        raise HTTPException(404, "Case not found")
    prediction = await predict_outcome(dict(card._mapping))
    return {"case_id": case_id, "prediction": prediction}


# ─────────────────────────────────────────
# BONUS ROUTE — Draft Argument Assistant
# ─────────────────────────────────────────
@router.get("/draft/{case_id}")
async def get_draft_arguments(
    case_id: int,
    side: str = Query("petitioner"),
    db: Session = Depends(get_db)
):
    """Suggests precedents, counterarguments, and strategy for petitioner or respondent."""
    card = db.execute(text("SELECT * FROM case_cards WHERE case_id = :id"), {"id": case_id}).fetchone()
    if not card:
        raise HTTPException(404, "Case not found")
    draft = await draft_arguments(dict(card._mapping), side)
    return {"case_id": case_id, "side": side, "draft": draft}


# ─────────────────────────────────────────
# Pydantic Schemas
# ─────────────────────────────────────────
class ChatRequest(BaseModel):
    question: str
    

# ─────────────────────────────────────────
# ROUTE 9 — Interactive Legal Bot
# ─────────────────────────────────────────
@router.post("/chat/{case_id}")
async def chat_with_case(case_id: int, req: ChatRequest, db: Session = Depends(get_db)):
    """Interactive RAG chat grounded in the specific case's raw text."""
    # Fetch the raw text directly from the cases table
    case = db.execute(text("SELECT raw_text FROM cases WHERE id = :id"), {"id": case_id}).fetchone()
    
    if not case or not case.raw_text:
        raise HTTPException(404, "Case text not found. Cannot answer questions.")
    
    answer = await answer_case_question(req.question, case.raw_text)
    return {"answer": answer}