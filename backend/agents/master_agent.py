import json
import asyncio
from .ai_client import call_openai

async def run_pipeline(case_text: str) -> dict:
    """Fully Optimized 2-Call Master Agent Pipeline with Strict Extraction Rules"""
    
    # 🧠 Call 1: Overview, Verdict, Summaries, and Court Meta
    overview_prompt = f"""
    You are an expert legal analyst. Analyze the following case text and extract the metadata.
    
    EXTRACTION RULES:
    1. court_name: Identify the specific court (e.g., "Supreme Court of India", "High Court of Bombay").
    2. judge_names: Extract the names of the judges presiding over the case.
    3. verdict_type: Use a single clear term (e.g., "Allowed", "Dismissed", "Quashed", "Acquitted").
    4. plain_summary: Write this so a non-lawyer can understand it in 3-4 sentences.
    
    You MUST return ONLY valid JSON matching this exact structure. Do not include markdown backticks.
    {{
      "verdict": "<extract actual final verdict/order text verbatim>",
      "verdict_type": "<e.g., Allowed / Dismissed>",
      "headnote": "<extract formal judicial headnote summary or create a professional legal summary>",
      "plain_summary": "<clear plain-English summary>",
      "core_issue": "<extract primary legal question at stake>",
      "issue": {{
        "primary_issue": "<extract primary legal issue>",
        "court_name": "<extract actual court name>",
        "judge_names": ["<judge name 1>", "<judge name 2>"]
      }}
    }}

    Case Text:
    {case_text}
    """
    
    # ⚖️ Call 2: Deep legal data (Arguments, Laws, Precedents, Timeline)
    legal_data_prompt = f"""
    You are an expert legal analyst. Analyze the case text and extract the deep legal data.
    
    EXTRACTION RULES:
    1. Arguments: You MUST extract or deduce at least one point for the petitioner and one for the respondent. If the judgment does not explicitly state the arguments, you MUST infer the petitioner's main grievance and the respondent's main defense from the facts of the case. NEVER leave these arrays empty.
    2. Laws: Categorize sections accurately into IPC, CrPC, Constitution, or Other Acts.
    3. Precedents: Extract EVERY precedent cited. Do not artificially limit the number. Ensure case names and citations are as accurate as possible.
    4. Timeline: Extract all dates mentioned and the event that occurred on that date. If a specific date is missing, use the timeframe (e.g., "Trial Court stage").
    5. Empty Fields: If no data exists for a specific array, return an empty array []. Do not use null or omit the key.
    
    You MUST return ONLY valid JSON matching this exact structure. Do not include markdown backticks.
    {{
      "arguments": {{
        "petitioner_arguments": ["<Summarize the petitioner's main grievance/claim here>"],
        "respondent_arguments": ["<Summarize the respondent's main defense/rebuttal here>"],
        "court_findings": ["<Summarize the court's ultimate conclusion on these claims here>"]
      }},
      "laws": {{
        "ipc_sections": ["<e.g., Section 304A>", "<e.g., Section 34>"],
        "crpc_sections": ["<e.g., Section 482>"],
        "constitution_articles": ["<e.g., Article 21>"],
        "other_acts": ["<e.g., Consumer Protection Act, 1986>"]
      }},
      "precedents": [
        {{
          "case_name": "<actual case name, e.g., Dr. Suresh Gupta v. Govt. of NCT>",
          "citation": "<citation, e.g., (2004) 6 SCC 422>",
          "court": "<court name if mentioned, else 'Unknown'>",
          "usage_type": "<e.g., Relied Upon / Distinguished / Overruled / Cited>",
          "mini_summary": "<brief summary of how this precedent was applied by the judge>"
        }}
      ],
      "contradictions": ["<extract any internal inconsistencies in testimonies or logic, if found>"],
      "timeline": [
        {{
          "date": "<specific date, e.g., 2005-08-05 or 'During Trial'>",
          "event": "<description of the event that occurred>"
        }}
      ],
      "confidence_scores": {{
        "laws": 0.95,
        "arguments": 0.92,
        "precedents": 0.98,
        "contradictions": 0.85
      }}
    }}

    Case Text:
    {case_text}
    """

    # Run the two stable calls concurrently to save time
    overview_response, legal_response = await asyncio.gather(
        call_openai(overview_prompt, system="You are an expert legal API. Output raw JSON only. NO MARKDOWN. NO CODE BLOCKS."),
        call_openai(legal_data_prompt, system="You are an expert legal API. Output raw JSON only. NO MARKDOWN. NO CODE BLOCKS.")
    )

    # Helper to safely parse the JSON and strip formatting if the LLM disobeys the system prompt
    def safe_parse(json_str):
        try:
            # Strip whitespace, backticks, and any markdown 'json' tags
            cleaned = json_str.strip().strip('`').removeprefix('json').strip()
            return json.loads(cleaned)
        except Exception as e:
            print(f"Failed to parse JSON: {e}\nRaw String: {json_str[:250]}...")
            return {}

    # Convert the raw JSON strings into Python dictionaries
    overview_data = safe_parse(overview_response)
    deep_legal_data = safe_parse(legal_response)

    # 🤝 Combine them cleanly before saving to PostgreSQL
    final_case_json = {**overview_data, **deep_legal_data}
    
    return final_case_json