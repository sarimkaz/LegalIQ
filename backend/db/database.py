from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import os
import json
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

def get_db():
    """Yields a DB session — used as FastAPI dependency."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def save_case(db, filename: str, pdf_path: str, is_scanned: bool, raw_text: str) -> int:
    """Inserts a new case row and returns the new case ID."""
    result = db.execute(text("""
        INSERT INTO cases (filename, pdf_path, is_scanned, raw_text, processing_status)
        VALUES (:filename, :pdf_path, :is_scanned, :raw_text, 'processing')
        RETURNING id
    """), {"filename": filename, "pdf_path": pdf_path,
           "is_scanned": is_scanned, "raw_text": raw_text})
    db.commit()
    return result.fetchone()[0]

def save_case_card(db, case_id: int, card: dict):
    """Saves the full extracted Case Intelligence Card to DB."""
    
    # 🛡️ DEFENSIVE FIX: Ensure these are dictionaries to prevent .get() crashes
    issue = card.get("issue", {}) if isinstance(card.get("issue"), dict) else {}
    summary = card.get("summary", {}) if isinstance(card.get("summary"), dict) else {}
    arguments = card.get("arguments", {}) if isinstance(card.get("arguments"), dict) else {}
    confidence = card.get("confidence", {}) if isinstance(card.get("confidence"), dict) else {}

    # 🛡️ DEFENSIVE FIX: Handle contradictions whether it's a list (2-call) or dict (5-agent)
    contradictions_raw = card.get("contradictions", [])
    if isinstance(contradictions_raw, dict):
        contradictions_list = contradictions_raw.get("contradictions", [])
    elif isinstance(contradictions_raw, list):
        contradictions_list = contradictions_raw
    else:
        contradictions_list = []

    db.execute(text("""
        INSERT INTO case_cards (
            case_id, issue, verdict, verdict_type,
            headnote, plain_summary, verdict_summary,
            petitioner_args, respondent_args, court_findings,
            timeline, confidence_scores, warnings, contradictions, explainability
        ) VALUES (
            :case_id, :issue, :verdict, :verdict_type,
            :headnote, :plain_summary, :verdict_summary,
            :petitioner_args, :respondent_args, :court_findings,
            :timeline, :confidence_scores, :warnings, :contradictions, :explainability
        )
    """), {
        "case_id": case_id,
        # Fallback logic: Try nested first, then try the flat structure from the 2-call system
        "issue": issue.get("primary_issue") or card.get("core_issue"),
        "verdict": summary.get("final_order") or card.get("verdict"),
        "verdict_type": summary.get("verdict_type") or card.get("verdict_type"),
        "headnote": summary.get("headnote") or card.get("headnote"),
        "plain_summary": summary.get("plain_summary") or card.get("plain_summary"),
        "verdict_summary": summary.get("verdict_summary") or card.get("verdict_summary"),
        
        "petitioner_args": json.dumps(arguments.get("petitioner_arguments", [])),
        "respondent_args": json.dumps(arguments.get("respondent_arguments", [])),
        "court_findings": json.dumps(arguments.get("court_findings", [])),
        "timeline": json.dumps(summary.get("timeline") or card.get("timeline", [])),
        "confidence_scores": json.dumps(confidence.get("scores") or card.get("confidence_scores", {})),
        "warnings": json.dumps(confidence.get("warnings", [])),
        "contradictions": json.dumps(contradictions_list),
        "explainability": json.dumps(card.get("agent_outputs", {}))
    })

    # Save laws 
    laws = card.get("laws", {}) if isinstance(card.get("laws"), dict) else {}
    for law_type, sections in {
        "IPC": laws.get("ipc_sections", []),
        "CrPC": laws.get("crpc_sections", []),
        "Constitution": laws.get("constitution_articles", []),
        "Other": laws.get("other_acts", [])
    }.items():
        if not isinstance(sections, list):
            continue
            
        for s in sections:
            # 🛡️ DEFENSIVE FIX: Handle raw strings from LLM gracefully instead of exploding
            if isinstance(s, str):
                section_name = s
                description_text = f"Extracted text reference: {s}"
                paragraph_refs = "[]"
            elif isinstance(s, dict):
                section_name = s.get("section") or s.get("article") or s.get("name", "Unknown")
                description_text = s.get("title") or s.get("description", "")
                paragraph_refs = str(s.get("paragraph_refs", []))
            else:
                continue

            db.execute(text("""
                INSERT INTO case_laws (case_id, law_type, section, description, paragraph_ref)
                VALUES (:case_id, :law_type, :section, :description, :paragraph_ref)
            """), {
                "case_id": case_id,
                "law_type": law_type,
                "section": section_name,
                "description": description_text,
                "paragraph_ref": paragraph_refs
            })

    # Save precedents
    precedents_data = card.get("precedents", {})
    if isinstance(precedents_data, dict):
        precedent_list = precedents_data.get("precedents", [])
    elif isinstance(precedents_data, list):
        precedent_list = precedents_data
    else:
        precedent_list = []
        
    for p in precedent_list:
        # 🛡️ DEFENSIVE FIX: Check in case precedents array elements come back as strings
        if isinstance(p, str):
            case_name = p
            citation = "N/A"
            court = "Unknown"
            usage_type = "Cited"
            mini_summary = ""
            paragraph_refs = "[]"
        elif isinstance(p, dict):
            case_name = p.get("case_name") or p.get("name", "Unknown")
            citation = p.get("citation", "N/A")
            court = p.get("court", "Unknown")
            usage_type = p.get("usage_type") or p.get("usage", "Cited")
            mini_summary = p.get("mini_summary") or p.get("summary", "")
            paragraph_refs = str(p.get("paragraph_refs", []))
        else:
            continue

        db.execute(text("""
            INSERT INTO case_precedents
            (case_id, cited_case_name, citation, court, usage_type, mini_summary, paragraph_ref)
            VALUES (:case_id, :name, :citation, :court, :usage, :summary, :para)
        """), {
            "case_id": case_id,
            "name": case_name,
            "citation": citation,
            "court": court,
            "usage": usage_type,
            "summary": mini_summary,
            "para": paragraph_refs
        })

    # Update case status
    db.execute(text("""
        UPDATE cases SET
            processing_status = 'complete',
            court = :court,
            judge_names = :judges
        WHERE id = :id
    """), {
        "court": issue.get("court_name") or "Unknown",
        "judges": issue.get("judge_names", []),
        "id": case_id
    })

    db.commit()