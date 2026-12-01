import json
from .ai_client import call_openai

PRECEDENT_PROMPT = """
You are a legal citation expert specializing in Indian case law.

Find ALL case citations and precedents in this judgment. Return as JSON only:
{{
  "precedents": [
    {{
      "case_name": "State of Maharashtra v. Mayer Hans George",
      "citation": "AIR 1965 SC 722",
      "court": "Supreme Court of India",
      "year": "1965",
      "usage_type": "supporting",
      "relevance": "Used to establish the principle of strict liability",
      "paragraph_refs": ["18", "25"],
      "mini_summary": "2-3 sentence summary of what this case decided"
    }}
  ],
  "usage_types_guide": "supporting=relied upon, distinguished=differentiated, overruled=reversed",
  "total_citations": 12,
  "explainability": "How citations were identified (formats: AIR, SCC, SCR, etc.)"
}}

Indian citation formats to look for: AIR YYYY Court Page, (YYYY) Vol SCC Page,
YYYY SCR Page, ILR, All LJ, Bom LR, etc.

JUDGMENT TEXT:
{text}
"""

async def extract_precedents(text: str) -> dict:
    """Finds all case citations, their usage type, and generates mini-summaries."""
    prompt = PRECEDENT_PROMPT.format(text=text)
    result = await call_openai(prompt)
    return json.loads(result)