import json
import logging
from .ai_client import call_openai

# Set up simple logging to track healing sequences in your server terminal
logger = logging.getLogger("law_mapper")

LAW_PROMPT = """
You are a legal research expert on Indian law.

Extract ALL legal provisions cited in this judgment. Return as JSON only:
{{
  "ipc_sections": [
    {{
      "section": "302",
      "title": "Punishment for Murder",
      "paragraph_refs": ["8", "42"],
      "context": "How this section was applied"
    }}
  ],
  "crpc_sections": [
    {{
      "section": "161",
      "title": "Examination of witnesses by police",
      "paragraph_refs": ["15"],
      "context": "How this section was applied"
    }}
  ],
  "constitution_articles": [
    {{
      "article": "21",
      "title": "Right to life and personal liberty",
      "paragraph_refs": ["30"],
      "context": "How this article was applied"
    }}
  ],
  "other_acts": [
    {{
      "act_name": "NDPS Act",
      "section": "37",
      "title": "Offences to be cognizable and non-bailable",
      "paragraph_refs": ["22"],
      "context": "How this was applied"
    }}
  ],
  "explainability": "How sections were identified and mapped"
}}

JUDGMENT TEXT:
{text}
"""

async def map_laws(text: str) -> dict:
    """Extracts every IPC, CrPC, Constitution Article, and other Act cited."""
    prompt = LAW_PROMPT.format(text=text)
    result = await call_openai(prompt)
    
    # Clean up edge cases where LLMs wrap the output blocks in markdown ticks like ```json ... ```
    result = result.strip()
    if result.startswith("```json"):
        result = result[7:]
    if result.endswith("```"):
        result = result[:-3]
    result = result.strip()

    # ────────────────────────────────────────────────────────
    # 🚀 SAFE JSON HEALER: Automatically fixes trailing breaks
    # ────────────────────────────────────────────────────────
    try:
        return json.loads(result)
    except json.JSONDecodeError as je:
        logger.warning(f"⚠️ Malformed JSON encountered from LLM. Initiating structural auto-healer... Detail: {je}")
        
        fixed_result = result
        
        # Balance trailing open quotes inside keys/values
        if fixed_result.count('"') % 2 != 0:
            fixed_result += '"'
            
        # Append missing array/object completions based on string layout structure
        if not fixed_result.endswith("}"):
            if fixed_result.endswith("]"):
                fixed_result += "}"
            elif fixed_result.endswith("}"):
                fixed_result += "]}"
            elif fixed_result.endswith('"') or fixed_result.endswith("'"):
                fixed_result += "]}" if fixed_result.rstrip()[-1] == ']' else '"]}'
            else:
                fixed_result += '"}]}'
                
        try:
            return json.loads(fixed_result)
        except Exception as e:
            logger.error(f"❌ Structural auto-healer failed. Falling back to safe empty array schema. Error: {e}")
            # Baseline legal data array structures so routes.py and database.py loops don't break
            return {
                "ipc_sections": [],
                "crpc_sections": [],
                "constitution_articles": [],
                "other_acts": [],
                "explainability": "Automated pipeline fallback sequence executed due to output stream fragmentation."
            }