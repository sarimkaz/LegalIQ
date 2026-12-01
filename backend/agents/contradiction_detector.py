import json
from .ai_client import call_openai

CONTRADICTION_PROMPT = """
You are a legal logic auditor.

Compare these three sets of claims from the same judgment and find contradictions:
1. Petitioner's arguments
2. Respondent's arguments  
3. Court's findings

Return as JSON only:
{{
  "contradictions": [
    {{
      "type": "factual / legal / procedural",
      "petitioner_claim": "Petitioner said X",
      "respondent_claim": "Respondent said Y",
      "court_resolution": "Court found Z",
      "contradiction_note": "Petitioner claimed no prior conviction but court found 2 prior convictions",
      "severity": "high / medium / low"
    }}
  ],
  "total_contradictions": 3,
  "unresolved_contradictions": 1,
  "explainability": "How contradictions were detected"
}}

PETITIONER ARGUMENTS: {petitioner}
RESPONDENT ARGUMENTS: {respondent}
COURT FINDINGS: {court_findings}
"""

async def detect_contradictions(arguments: dict) -> dict:
    """Finds factual/legal conflicts between petitioner claims, respondent claims, and court findings."""
    prompt = CONTRADICTION_PROMPT.format(
        petitioner=json.dumps(arguments.get("petitioner_arguments", [])),
        respondent=json.dumps(arguments.get("respondent_arguments", [])),
        court_findings=json.dumps(arguments.get("court_findings", []))
    )
    result = await call_openai(prompt)
    return json.loads(result)