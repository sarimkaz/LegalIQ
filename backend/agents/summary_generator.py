import json
from .ai_client import call_openai

SUMMARY_PROMPT = """
You are a legal editor writing structured case summaries for Indian law.

Generate three outputs. Return as JSON only:
{{
  "headnote": "Formal lawyer-style headnote in 100 words covering: parties, issue, held. Use legal language.",
  "plain_summary": "Plain English summary in 150 words. No jargon. What happened, why, and what was decided.",
  "verdict_summary": "Two sentence final verdict summary: what was decided and the key reason.",
  "verdict_type": "acquittal / conviction / appeal_allowed / appeal_dismissed / writ_allowed / writ_dismissed / remanded",
  "final_order": "The exact relief granted or denied",
  "timeline": [
    {{"event": "FIR Filed", "date": "DD/MM/YYYY or approximate year"}},
    {{"event": "Charge Sheet Filed", "date": ""}},
    {{"event": "Trial Court Judgment", "date": ""}},
    {{"event": "High Court Appeal Filed", "date": ""}},
    {{"event": "Final Judgment", "date": ""}}
  ],
  "explainability": "Key paragraphs used to generate this summary"
}}

JUDGMENT TEXT:
{text}
"""

async def generate_summary(text: str) -> dict:
    """Creates headnote, plain summary, verdict summary, and case timeline."""
    prompt = SUMMARY_PROMPT.format(text=text[:15000])
    result = await call_openai(prompt)
    return json.loads(result)