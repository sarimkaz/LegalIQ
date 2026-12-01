import pdfplumber
import pytesseract
from pdf2image import convert_from_path
import fitz  # PyMuPDF
import os

def is_scanned_pdf(pdf_path: str) -> bool:
    """Checks character density — if too low, it's a scanned image PDF."""
    with pdfplumber.open(pdf_path) as pdf:
        total_chars = sum(len(page.extract_text() or "") for page in pdf.pages[:5])
    return total_chars < 100  # Less than 100 chars in first 5 pages = scanned

def extract_digital(pdf_path: str) -> str:
    """Extracts text from a selectable/digital PDF using pdfplumber."""
    with pdfplumber.open(pdf_path) as pdf:
        pages = [page.extract_text() or "" for page in pdf.pages]
    return "\n".join(pages)

def extract_scanned(pdf_path: str) -> str:
    """Converts scanned PDF pages to images and runs OCR via pytesseract."""
    images = convert_from_path(pdf_path, dpi=300)
    pages = [pytesseract.image_to_string(img, lang='eng') for img in images]
    return "\n".join(pages)

def extract_text(pdf_path: str) -> dict:
    """Master extractor — auto-detects PDF type and returns full text + metadata."""
    scanned = is_scanned_pdf(pdf_path)
    text = extract_scanned(pdf_path) if scanned else extract_digital(pdf_path)
    return {
        "text": text,
        "is_scanned": scanned,
        "page_count": len(text.split("\f")),
        "char_count": len(text)
    }