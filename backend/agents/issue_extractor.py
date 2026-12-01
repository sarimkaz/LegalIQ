import json
from .ai_client import call_openai

ISSUE_PROMPT = """
You are a senior Indian advocate analyzing a court judgment.

Extract the following and return as JSON only:
{{
  "primary_issue": "The core legal question before the court in 1-2 sentences",
  "dispute_nature": "Criminal / Civil / Constitutional / Service / Family / Other",
  "court_name": "Full court name",
  "court_level": "Supreme Court / High Court / Sessions Court / Other",
  "case_number": "Case number if found",
  "date_of_judgment": "Date if found",
  "petitioner_name": "Name of petitioner/appellant",
  "respondent_name": "Name of respondent",
  "judge_names": ["Judge 1", "Judge 2"],
  "bench_type": "Single / Division / Full / Constitution Bench",
  "issue_paragraph_refs": ["14", "18", "23"],
  "explainability": "Why you identified this as the primary issue"
}}

JUDGMENT TEXT:
{text}
"""

async def extract_issue(text: str) -> dict:
    """Identifies the core legal question, parties, court, and bench details."""
    prompt = ISSUE_PROMPT.format(text=text[:15000])  # First 15k chars has issue
    result = await call_openai(prompt)
    return json.loads(result)