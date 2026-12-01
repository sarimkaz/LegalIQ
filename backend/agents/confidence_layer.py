import json
from .ai_client import call_openai

CONFIDENCE_PROMPT = """
You are a QA reviewer for AI-extracted legal data.

Review these extraction outputs and assign confidence scores. Return as JSON only:
{{
  "scores": {{
    "issue": 92,
    "arguments": 85,
    "laws": 95,
    "precedents": 78,
    "summary": 90
  }},
  "warnings": [
    {{
      "section": "precedents",
      "level": "low",
      "message": "3 citations could not be fully verified — citation format was non-standard"
    }}
  ],
  "overall_confidence": 88,
  "reliable": true
}}

Score 0-100. Flag anything below 75 as a warning.
Scores below 60 = low confidence ⚠️, flag for human review.

EXTRACTED DATA:
{extracted_data}
"""

async def score_confidence(all_outputs: dict) -> dict:
    """Scores each agent's output 0-100 and flags low-confidence extractions."""
    prompt = CONFIDENCE_PROMPT.format(extracted_data=json.dumps(all_outputs, indent=2)[:8000])
    result = await call_openai(prompt)
    return json.loads(result)