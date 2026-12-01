import os
import requests
import time

# 1. Base network connection variables
BACKEND_URL = "http://localhost:8000/api/upload"

# 2. Dynamically calculate absolute paths to bypass terminal directory mismatch
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_DIR = os.path.join(BASE_DIR, "seed_pdfs")

def seed_database():
    if not os.path.exists(PDF_DIR):
        print(f"❌ Directory '{PDF_DIR}' not found! Please create it and add your PDFs.")
        return

    # 3. Case-insensitive check to capture both '.pdf' and '.PDF' extensions seamlessly
    files = [f for f in os.listdir(PDF_DIR) if f.lower().endswith('.pdf')]
    
    if not files:
        print(f"⚠️ No PDF files found in '{PDF_DIR}'. Drop some files in there first!")
        return

    print(f"🚀 Found {len(files)} PDFs. Initiating background database pipeline seeding...\n")

    for index, file_name in enumerate(files, 1):
        file_path = os.path.join(PDF_DIR, file_name)
        print(f"[{index}/{len(files)}] Processing: {file_name}")
        
        try:
            with open(file_path, 'rb') as f:
                # 4. FIX: Force the payload filename metadata to be lowercase (file_name.lower()) 
                # This ensures your FastAPI 'routes.py' guard condition (.endswith('.pdf')) passes smoothly!
                payload_files = {
                    'file': (file_name.lower(), f, 'application/pdf')
                }
                
                response = requests.post(BACKEND_URL, files=payload_files)
                
                if response.status_code == 200:
                    print(f"   ✅ Successfully indexed into PostgreSQL via pgvector!")
                else:
                    print(f"   ❌ Failed. Status Code: {response.status_code} | Error: {response.text}")
        
        except Exception as e:
            print(f"   ❌ Network error connecting to backend: {e}")
        
        # 5. Rate limiting cooldown spacer (protects your Gemini API tokens from throttling)
        print("Waiting for API cooldown...")
        time.sleep(15)

    print("\n🎉 Seeding operations completed successfully!")

if __name__ == "__main__":
    seed_database()