import asyncio
from ingestion.pdf_parser import extract_text
from ingestion.preprocessor import preprocess
from agents.master_agent import run_pipeline
import json

async def test(pdf_path: str):
    print("📄 Extracting PDF...")
    raw = extract_text(pdf_path)
    print(f"   {'Scanned' if raw['is_scanned'] else 'Digital'} PDF — {raw['page_count']} pages")

    print("🧹 Preprocessing...")
    processed = preprocess(raw["text"])
    print(f"   {processed['word_count']} words")

    print("🤖 Running agent pipeline...")
    card = await run_pipeline(processed["full_text"])

    print("\n✅ CASE INTELLIGENCE CARD:")
    print(json.dumps(card, indent=2))

    confidence = card.get("confidence", {})
    print(f"\n📊 Overall Confidence: {confidence.get('overall_confidence', 'N/A')}%")

    warnings = confidence.get("warnings", [])
    for w in warnings:
        print(f"⚠️  [{w['level'].upper()}] {w['section']}: {w['message']}")

    contradictions = card.get("contradictions", {}).get("contradictions", [])
    print(f"\n🔍 Contradictions Found: {len(contradictions)}")
    for c in contradictions:
        print(f"   [{c['severity'].upper()}] {c['contradiction_note']}")

if __name__ == "__main__":
    asyncio.run(test("sample_judgment.pdf"))