import json
from .ai_client import call_openai

DRAFT_PROMPT = """
You are a senior Indian advocate preparing arguments for a case.

Based on this case analysis, suggest arguments. Return as JSON only:
{{
  "supporting_precedents": [
    {{
      "case_name": "Bachan Singh v. State of Punjab",
      "citation": "AIR 1980 SC 898",
      "principle": "Rarest of rare doctrine for death penalty",
      "how_to_use": "Argue this case doesn't meet the threshold"
    }}
  ],
  "counterarguments": [
    {{
      "opposing_argument": "Prosecution will cite eyewitness testimony",
      "counter": "Challenge reliability — witness saw from 50m in poor lighting",
      "supporting_case": "Cite Vadivelu Thevar v. State of Madras"
    }}
  ],
  "suggested_sections": [
    {{
      "section": "Section 300 Exception 4 IPC",
      "reason": "Sudden fight provocation may reduce charge to culpable homicide"
    }}
  ],
  "strategy_note": "Overall litigation strategy recommendation"
}}

CASE DATA:
{case_data}
SIDE TO ARGUE FOR: {side}
"""

async def draft_arguments(card: dict, side: str = "petitioner") -> dict:
    """Suggests supporting precedents, counterarguments, and strategy for a given side."""
    prompt = DRAFT_PROMPT.format(
        case_data=json.dumps(card.get("issue", {})),
        side=side
    )
    result = await call_openai(prompt)
    return json.loads(result)