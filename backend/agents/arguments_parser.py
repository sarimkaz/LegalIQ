import json
from .ai_client import call_openai

ARGUMENTS_PROMPT = """
You are analyzing an Indian court judgment.

Separate and extract all arguments. Return as JSON only:
{{
  "petitioner_arguments": [
    {{
      "argument_number": 1,
      "argument": "Clear statement of the argument",
      "paragraph_refs": ["12", "13"],
      "legal_basis": "Section/Article relied upon if any"
    }}
  ],
  "respondent_arguments": [
    {{
      "argument_number": 1,
      "argument": "Clear statement of the argument",
      "paragraph_refs": ["20", "21"],
      "legal_basis": "Section/Article relied upon if any"
    }}
  ],
  "court_findings": [
    {{
      "finding_number": 1,
      "finding": "What the court concluded on this point",
      "paragraph_refs": ["35"]
    }}
  ],
  "explainability": "How you identified and separated the arguments"
}}

JUDGMENT TEXT:
{text}
"""

async def parse_arguments(text: str) -> dict:
    """Separates petitioner, respondent arguments and court findings with paragraph refs."""
    prompt = ARGUMENTS_PROMPT.format(text=text[:20000])
    result = await call_openai(prompt)
    return json.loads(result)