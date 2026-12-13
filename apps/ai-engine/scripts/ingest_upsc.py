import json
import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pymongo import MongoClient

# Load environment variables from apps/ai-engine/.env
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MONGODB_URI = os.getenv("MONGODB_URI")

if not GEMINI_API_KEY or not MONGODB_URI:
    raise ValueError("Missing GEMINI_API_KEY or MONGODB_URI in apps/ai-engine/.env")

ai_client = genai.Client(api_key=GEMINI_API_KEY)
mongo_client = MongoClient(MONGODB_URI)
db = mongo_client["voyegra"]
collection = db["upsc_knowledge"]


def run_ingestion():
    data_path = BASE_DIR / "data" / "monuments.json"
    with open(data_path, "r", encoding="utf-8") as f:
        chunks = json.load(f)

    print(f"Loaded {len(chunks)} UPSC monument chunks from monuments.json...")

    # Clear old entries so re-running is safe
    collection.delete_many({})

    documents_to_insert = []
    for item in chunks:
        # Combine monument name, dynasty, and content for richer semantic retrieval
        text_to_embed = (
            f"Monument: {item['monumentName']} ({item['city']}, {item['state']})\n"
            f"Period/Style: {item['dynastyPeriod']}\n"
            f"Historical Facts: {item['content']}"
        )

        # Generate 3072-dimensional vector optimized for stored documents
        result = ai_client.models.embed_content(
            model="gemini-embedding-001",
            contents=text_to_embed,
            config=types.EmbedContentConfig(task_type="RETRIEVAL_DOCUMENT"),
        )
        embedding_vector = result.embeddings[0].values

        documents_to_insert.append({
            **item,
            "embedding": embedding_vector,
        })
        print(f"Embedded [{item['chunkId']}] -> {len(embedding_vector)} dimensions")

    collection.insert_many(documents_to_insert)
    print(f"\nSuccess! Inserted {len(documents_to_insert)} records into voyegra.upsc_knowledge.")


if __name__ == "__main__":
    run_ingestion()