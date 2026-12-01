import openai
import os
from dotenv import load_dotenv

load_dotenv()
openai.api_key = os.getenv("OPENAI_API_KEY")

def generate_embedding(text: str) -> list[float]:
    """Converts case text to a 1536-dim vector for similarity search."""
    response = openai.embeddings.create(
        model="text-embedding-3-small",
        input=text[:8000]
    )
    return response.data[0].embedding

def save_embedding(db, case_id: int, text: str):
    """Generates and stores embedding vector for a case."""
    from sqlalchemy import text as sql_text
    embedding = generate_embedding(text)
    db.execute(sql_text("""
        INSERT INTO case_embeddings (case_id, embedding)
        VALUES (:case_id, :embedding)
    """), {"case_id": case_id, "embedding": embedding})
    db.commit()

def find_similar(db, case_id: int, limit: int = 5) -> list:
    """Returns top N most similar cases using cosine similarity on embeddings."""
    from sqlalchemy import text as sql_text
    result = db.execute(sql_text("""
        SELECT ce2.case_id,
               1 - (ce1.embedding <=> ce2.embedding) AS similarity
        FROM case_embeddings ce1
        JOIN case_embeddings ce2 ON ce1.case_id != ce2.case_id
        WHERE ce1.case_id = :case_id
        ORDER BY similarity DESC
        LIMIT :limit
    """), {"case_id": case_id, "limit": limit})
    return [{"case_id": r[0], "similarity": round(r[1], 3)} for r in result]