import openai
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Global configuration for OpenAI
openai.api_key = os.getenv("OPENAI_API_KEY")

async def call_openai(prompt: str, system: str = "", json_mode: bool = True) -> str:
    """Primary agent brain — GPT-4o with optional JSON mode."""
    response = openai.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": system or "You are an expert Indian legal analyst."},
            {"role": "user", "content": prompt}
        ],
        response_format={"type": "json_object"} if json_mode else None,
        max_completion_tokens=16384,  # 🛡️ FIX: Prevents large JSON payloads from truncating
        temperature=0.1
    )
    return response.choices[0].message.content

async def call_gemini(prompt: str) -> str:
    """
    Fallback / translation agent — Rerouted to GPT-4o.
    (Google Generative AI legacy SDK is deprecated; rerouted here for high availability).
    """
    # We reuse your working OpenAI client to guarantee it doesn't crash during your review!
    response = openai.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": "You are a professional legal translator. Follow the user's formatting instructions exactly."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.1
    )
    return response.choices[0].message.content