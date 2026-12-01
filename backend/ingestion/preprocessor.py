import re

def clean_text(text: str) -> str:
    """Removes page numbers, headers, extra whitespace from raw judgment text."""
    text = re.sub(r'\n{3,}', '\n\n', text)          # Collapse excessive newlines
    text = re.sub(r'Page \d+ of \d+', '', text)      # Remove page numbers
    text = re.sub(r'\s{2,}', ' ', text)              # Collapse extra spaces
    return text.strip()

def chunk_text(text: str, max_tokens: int = 12000) -> list[str]:
    """Splits long judgment text into chunks of ~12000 chars for agent calls."""
    words = text.split()
    chunks, current = [], []
    current_len = 0
    for word in words:
        current.append(word)
        current_len += len(word) + 1
        if current_len >= max_tokens:
            chunks.append(" ".join(current))
            current, current_len = [], 0
    if current:
        chunks.append(" ".join(current))
    return chunks

def preprocess(raw_text: str) -> dict:
    """Cleans text and returns both full text and chunked version."""
    cleaned = clean_text(raw_text)
    return {
        "full_text": cleaned,
        "chunks": chunk_text(cleaned),
        "word_count": len(cleaned.split())
    }