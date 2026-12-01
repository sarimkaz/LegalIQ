import json
from .ai_client import call_openai

PREDICT_PROMPT = """
You are a legal analytics expert with deep knowledge of Indian courts.

Based on the case details below, predict probabilities. Return as JSON only:
{{
  "conviction_likelihood": 72,
  "acquittal_likelihood": 28,
  "bail_possibility": 45,
  "appeal_success_likelihood": 60,
  "reasoning": {{
    "conviction": "Strong forensic evidence + multiple eyewitnesses",
    "acquittal": "Defense raised reasonable doubt on chain of custody",
    "bail": "Non-bailable offence but first-time offender",
    "appeal": "Legal question on admissibility may succeed in HC"
  }},
  "key_factors": [
    "Section 302 IPC — capital offence, courts conservative on bail",
    "3 prior acquittals on similar facts in this jurisdiction",
    "Eyewitness testimony inconsistencies noted by court"
  ],
  "confidence": 78,
  "disclaimer": "AI prediction only. Not legal advice."
}}

CASE DATA:
{case_data}
"""

async def predict_outcome(card: dict) -> dict:
    """Predicts conviction/acquittal/bail likelihood based on extracted case features."""
    
    # 🛡️ DEFENSIVE FIX 1: Safely handle precedents whether it's a dict or a flat list
    prec_data = card.get("precedents", {})
    if isinstance(prec_data, dict):
        prec_list = prec_data.get("precedents", [])
    elif isinstance(prec_data, list):
        prec_list = prec_data
    else:
        prec_list = []
        
    # Safely get issue and summary to prevent .get() crashes on strings/lists
    issue_data = card.get("issue", {})
    if not isinstance(issue_data, dict):
        issue_data = {}
        
    summary_data = card.get("summary", {})
    if not isinstance(summary_data, dict):
        summary_data = {}

    case_data = {
        "issue": issue_data.get("primary_issue"),
        "laws": card.get("laws", {}),
        "verdict_type": summary_data.get("verdict_type"),
        "court_level": issue_data.get("court_level"),
        "precedents_count": len(prec_list)
    }
    
    prompt = PREDICT_PROMPT.format(case_data=json.dumps(case_data))
    result = await call_openai(prompt)
    
    # 🛡️ DEFENSIVE FIX 2: Strip markdown artifacts before parsing JSON
    cleaned_result = result.strip()
    if cleaned_result.startswith("```json"):
        cleaned_result = cleaned_result[7:]
    elif cleaned_result.startswith("```"):
        cleaned_result = cleaned_result[3:]
    if cleaned_result.endswith("```"):
        cleaned_result = cleaned_result[:-3]
        
    cleaned_result = cleaned_result.strip()
    
    return json.loads(cleaned_result)