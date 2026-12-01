from .ai_client import call_gemini

LANGUAGE_MAP = {
    "hindi": "Hindi",
    "marathi": "Marathi",
    "tamil": "Tamil",
    "telugu": "Telugu",
    "kannada": "Kannada",
    "gujarati": "Gujarati"
}

async def translate_summary(summary: dict, language: str) -> dict:
    """Translates headnote, plain summary and verdict summary using Gemini."""
    
    # 🛡️ DEFENSIVE FIX 1: Guarantee summary is a dict to prevent .get() crashes
    if not isinstance(summary, dict):
        summary = {}
        
    lang = LANGUAGE_MAP.get(language.lower(), "Hindi")
    
    # Updated prompt: explicitly commanded ONLY translated text to prevent filler
    prompt = f"""
Translate the following legal summaries into {lang}.
Keep all legal terms, section numbers, and case names in English.
Return ONLY the translated text for each field, separated by |||. Do not include any introductory or concluding conversational text.

HEADNOTE: {summary.get('headnote', '')}
|||
PLAIN SUMMARY: {summary.get('plain_summary', '')}
|||
VERDICT SUMMARY: {summary.get('verdict_summary', '')}
"""
    result = await call_gemini(prompt)
    
    # 🛡️ DEFENSIVE FIX 2: Strip any accidental markdown blocks (e.g. ```text ... ```)
    cleaned_result = result.strip()
    if cleaned_result.startswith("```"):
        # Splits at the first newline to remove the ```language tag
        parts = cleaned_result.split("\n", 1)
        cleaned_result = parts[-1] if len(parts) > 1 else cleaned_result
    if cleaned_result.endswith("```"):
        cleaned_result = cleaned_result[:-3]
    cleaned_result = cleaned_result.strip()

    # 🛡️ DEFENSIVE FIX 3: Array Padding to prevent IndexError
    parts = cleaned_result.split("|||")
    
    # If the LLM hallucinates and drops a separator, pad the list so it always has 3 items
    while len(parts) < 3:
        parts.append("")

    return {
        "language": lang,
        "headnote": parts[0].strip(),
        "plain_summary": parts[1].strip(),
        "verdict_summary": parts[2].strip()
    }