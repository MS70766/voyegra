import json
import math
import os
import re
import socket
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, Field, field_validator
from pymongo import MongoClient
from pymongo.errors import PyMongoError

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def clean_string(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, list):
        value = value[0] if value else ""
    if not isinstance(value, str):
        return ""
    normalized = unicodedata.normalize("NFC", value)
    return re.sub(r"\s+", " ", normalized).strip()


def is_null_or_whitespace(value: Any) -> bool:
    return len(clean_string(value)) == 0


def equals_ignore_case(left: Any, right: Any) -> bool:
    a = clean_string(left)
    b = clean_string(right)
    if not a and not b:
        return True
    if not a or not b:
        return False
    return a.casefold() == b.casefold()


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def with_timestamp(payload: dict[str, Any]) -> dict[str, Any]:
    return {**payload, "timestamp": utc_now_iso()}


def format_inr(amount: float | int) -> str:
    safe = int(round(float(amount))) if math.isfinite(float(amount)) else 0
    s = str(abs(safe))
    if len(s) > 3:
        last3 = s[-3:]
        rest = s[:-3]
        parts = []
        while len(rest) > 2:
            parts.append(rest[-2:])
            rest = rest[:-2]
        if rest:
            parts.append(rest)
        s = ",".join(reversed(parts)) + "," + last3
    sign = "-" if safe < 0 else ""
    return f"{sign}₹{s}"


class TtlCache:
    """Lock-free bounded TTL cache using atomic dict operations."""

    def __init__(self, ttl_seconds: int = 300, max_entries: int = 256) -> None:
        self.ttl_seconds = ttl_seconds
        self.max_entries = max_entries
        self._store: dict[str, tuple[float, Any]] = {}

    def get(self, key: str) -> Optional[Any]:
        norm = clean_string(key)
        entry = self._store.get(norm)
        if entry is None:
            return None
        expires_at, value = entry
        if time.monotonic() >= expires_at:
            self._store.pop(norm, None)
            return None
        return value

    def set(self, key: str, value: Any) -> None:
        norm = clean_string(key)
        if len(self._store) >= self.max_entries:
            oldest_key = next(iter(self._store), None)
            if oldest_key is not None:
                self._store.pop(oldest_key, None)
        self._store[norm] = (time.monotonic() + self.ttl_seconds, value)


GEMINI_API_KEY = clean_string(os.getenv("GEMINI_API_KEY"))
MONGODB_URI = clean_string(os.getenv("MONGODB_URI"))
FRONTEND_URL = clean_string(os.getenv("FRONTEND_URL")) or "http://localhost:5173"

if is_null_or_whitespace(GEMINI_API_KEY) or is_null_or_whitespace(MONGODB_URI):
    raise RuntimeError("Missing GEMINI_API_KEY or MONGODB_URI in apps/ai-engine/.env")

ai_client = genai.Client(api_key=GEMINI_API_KEY)
mongo_client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
db = mongo_client["voyegra"]
knowledge_col = db["upsc_knowledge"]
flights_col = db["flights"]
hotels_col = db["hotels"]

knowledge_cache = TtlCache(ttl_seconds=600, max_entries=16)
answer_cache = TtlCache(ttl_seconds=300, max_entries=128)
model_cache = TtlCache(ttl_seconds=1800, max_entries=4)


def cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0
    dot = 0.0
    norm_a = 0.0
    norm_b = 0.0
    for a, b in zip(vec_a, vec_b):
        dot += a * b
        norm_a += a * a
        norm_b += b * b
    denom = math.sqrt(norm_a) * math.sqrt(norm_b)
    return (dot / denom) if denom > 0.0 else 0.0


def load_embedded_knowledge() -> list[dict[str, Any]]:
    cached = knowledge_cache.get("all_chunks")
    if cached is not None:
        return cached
    docs = list(knowledge_col.find({}, {"_id": 0}))
    if docs:
        knowledge_cache.set("all_chunks", docs)
    return docs


def format_chunk(doc: dict[str, Any], score: float) -> dict[str, Any]:
    return {
        "chunkId": doc.get("chunkId", ""),
        "monumentSlug": doc.get("monumentSlug", ""),
        "monumentName": doc.get("monumentName", ""),
        "city": doc.get("city", ""),
        "state": doc.get("state", ""),
        "coordinates": doc.get("coordinates", []),
        "dynastyPeriod": doc.get("dynastyPeriod", ""),
        "sourceLabel": doc.get("sourceLabel", ""),
        "content": doc.get("content", ""),
        "similarity": round(score, 4),
    }


def keyword_fallback_chunks(query: str, chunks: list[dict[str, Any]], top_k: int = 4) -> list[dict[str, Any]]:
    tokens = {t for t in re.findall(r"[a-z0-9]{3,}", query.casefold())}
    scored: list[tuple[float, dict[str, Any]]] = []
    for doc in chunks:
        haystack = (
            f"{doc.get('monumentName', '')} {doc.get('city', '')} {doc.get('state', '')} "
            f"{doc.get('dynastyPeriod', '')} {doc.get('content', '')}"
        ).casefold()
        hits = sum(1 for tok in tokens if tok in haystack)
        score = (hits / max(len(tokens), 1)) if tokens else 0.1
        scored.append((score, doc))
    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [format_chunk(d, s) for s, d in scored[:top_k]]


def detect_mentioned_entities(query: str, chunks: list[dict[str, Any]]) -> tuple[str, str]:
    q_fold = query.casefold()
    matched_slug = ""
    matched_city = ""
    for doc in chunks:
        m_name = clean_string(doc.get("monumentName")).casefold()
        m_slug = clean_string(doc.get("monumentSlug"))
        m_city = clean_string(doc.get("city"))
        if m_name and len(m_name) >= 4 and m_name in q_fold:
            matched_slug = m_slug
            matched_city = m_city
            break
        if m_city and len(m_city) >= 4 and re.search(rf"\b{re.escape(m_city.casefold())}\b", q_fold):
            matched_city = m_city
    return matched_slug, matched_city


def retrieve_relevant_chunks(
    query: str,
    top_k: int = 4,
    monument_slug: str = "",
    city: str = "",
) -> list[dict[str, Any]]:
    chunks = load_embedded_knowledge()
    if not chunks:
        return []

    auto_slug, auto_city = detect_mentioned_entities(query, chunks)
    effective_slug = monument_slug or auto_slug
    effective_city = city or auto_city

    filtered = chunks
    if not is_null_or_whitespace(effective_slug):
        by_slug = [c for c in chunks if equals_ignore_case(c.get("monumentSlug"), effective_slug)]
        if by_slug:
            filtered = by_slug
    elif not is_null_or_whitespace(effective_city):
        by_city = [c for c in chunks if equals_ignore_case(c.get("city"), effective_city)]
        if by_city:
            filtered = by_city

    try:
        embed_res = ai_client.models.embed_content(
            model="gemini-embedding-001",
            contents=query,
            config=types.EmbedContentConfig(task_type="RETRIEVAL_QUERY"),
        )
        query_vec = embed_res.embeddings[0].values
    except Exception:
        return keyword_fallback_chunks(query, filtered, top_k=top_k)

    scored: list[tuple[float, dict[str, Any]]] = []
    for doc in filtered:
        vec = doc.get("embedding")
        if isinstance(vec, list) and vec:
            score = cosine_similarity(query_vec, vec)
            scored.append((score, doc))

    if not scored:
        return keyword_fallback_chunks(query, filtered, top_k=top_k)

    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [format_chunk(doc, score) for score, doc in scored[:top_k]]


def classify_intent(query: str) -> str:
    q = query.casefold()
    flight_kw = ("flight", "flights", "fly", "airline", "airlines", "airfare", "non-stop", "nonstop", "boarding")
    hotel_kw = ("hotel", "hotels", "stay", "stays", "resort", "resorts", "accommodation", "room", "rooms", "homestay")
    guide_kw = ("guide", "guides", "tour guide", "local expert", "walking tour")

    if any(re.search(rf"\b{re.escape(w)}\b", q) for w in flight_kw) or re.search(r"\bfrom\s+[a-z]+\s+to\s+[a-z]+\b", q):
        return "FLIGHT"
    if any(re.search(rf"\b{re.escape(w)}\b", q) for w in hotel_kw):
        return "HOTEL"
    if any(re.search(rf"\b{re.escape(w)}\b", q) for w in guide_kw):
        return "GUIDE"
    return "HERITAGE"


def query_flights_for_question(query: str, city_hint: str = "") -> list[dict[str, Any]]:
    q_fold = query.casefold()
    known_sources = [clean_string(c) for c in flights_col.distinct("sourceCity") if clean_string(c)]
    known_dests = [clean_string(c) for c in flights_col.distinct("destinationCity") if clean_string(c)]

    from_city = ""
    to_city = ""

    route_match = re.search(r"\bfrom\s+([a-z\s]{3,25}?)\s+to\s+([a-z\s]{3,25})\b", q_fold)
    if not route_match:
        route_match = re.search(r"\b([a-z]{3,20})\s+to\s+([a-z]{3,20})\b", q_fold)

    if route_match:
        raw_from = clean_string(route_match.group(1))
        raw_to = clean_string(route_match.group(2))
        from_city = next((c for c in known_sources if equals_ignore_case(c, raw_from)), raw_from)
        to_city = next((c for c in known_dests if equals_ignore_case(c, raw_to)), raw_to)
    else:
        mentioned_cities = [
            c for c in dict.fromkeys(known_sources + known_dests)
            if len(c) >= 3 and re.search(rf"\b{re.escape(c.casefold())}\b", q_fold)
        ]
        if not mentioned_cities and not is_null_or_whitespace(city_hint):
            mentioned_cities = [city_hint]
        if len(mentioned_cities) >= 2:
            from_city, to_city = mentioned_cities[0], mentioned_cities[1]
        elif len(mentioned_cities) == 1:
            to_city = mentioned_cities[0]

    mongo_filter: dict[str, Any] = {"basePriceInr": {"$gt": 0}}
    if from_city and to_city:
        mongo_filter["sourceCity"] = re.compile(rf"^{re.escape(from_city)}$", re.IGNORECASE)
        mongo_filter["destinationCity"] = re.compile(rf"^{re.escape(to_city)}$", re.IGNORECASE)
    elif to_city:
        mongo_filter["$or"] = [
            {"destinationCity": re.compile(rf"^{re.escape(to_city)}$", re.IGNORECASE)},
            {"sourceCity": re.compile(rf"^{re.escape(to_city)}$", re.IGNORECASE)},
        ]

    results = list(
        flights_col.find(
            mongo_filter,
            {
                "_id": 0,
                "airline": 1,
                "flightNumber": 1,
                "sourceCity": 1,
                "destinationCity": 1,
                "departureTime": 1,
                "arrivalTime": 1,
                "durationHours": 1,
                "stops": 1,
                "basePriceInr": 1,
                "travelClass": 1,
            },
        )
        .sort([("basePriceInr", 1)])
        .limit(6)
    )

    if not results and (from_city or to_city):
        results = list(
            flights_col.find(
                {"basePriceInr": {"$gt": 0}},
                {
                    "_id": 0,
                    "airline": 1,
                    "flightNumber": 1,
                    "sourceCity": 1,
                    "destinationCity": 1,
                    "departureTime": 1,
                    "arrivalTime": 1,
                    "durationHours": 1,
                    "stops": 1,
                    "basePriceInr": 1,
                    "travelClass": 1,
                },
            )
            .sort([("basePriceInr", 1)])
            .limit(5)
        )
    return results


def query_hotels_for_question(query: str, city_hint: str = "") -> list[dict[str, Any]]:
    q_fold = query.casefold()
    known_cities = [clean_string(c) for c in hotels_col.distinct("city") if clean_string(c)]
    target_city = clean_string(city_hint)
    if is_null_or_whitespace(target_city):
        target_city = next(
            (c for c in known_cities if len(c) >= 3 and re.search(rf"\b{re.escape(c.casefold())}\b", q_fold)),
            "",
        )

    mongo_filter: dict[str, Any] = {"pricePerNightInr": {"$gt": 0}}
    if target_city:
        mongo_filter["city"] = re.compile(re.escape(target_city), re.IGNORECASE)

    results = list(
        hotels_col.find(
            mongo_filter,
            {
                "_id": 0,
                "name": 1,
                "city": 1,
                "area": 1,
                "starRating": 1,
                "reviewRating": 1,
                "pricePerNightInr": 1,
                "amenities": 1,
            },
        )
        .sort([("reviewRating", -1), ("pricePerNightInr", 1)])
        .limit(6)
    )

    if not results and target_city:
        results = list(
            hotels_col.find(
                {"pricePerNightInr": {"$gt": 0}},
                {
                    "_id": 0,
                    "name": 1,
                    "city": 1,
                    "area": 1,
                    "starRating": 1,
                    "reviewRating": 1,
                    "pricePerNightInr": 1,
                    "amenities": 1,
                },
            )
            .sort([("reviewRating", -1)])
            .limit(5)
        )
    return results


def get_candidate_models() -> list[str]:
    configured = clean_string(os.getenv("GEMINI_MODEL"))
    if configured:
        return [configured]

    cached = model_cache.get("models")
    if cached:
        return cached

    discovered: list[str] = []
    try:
        for m in ai_client.models.list():
            name = clean_string(getattr(m, "name", "")).replace("models/", "")
            lower = name.lower()
            if not name or "flash" not in lower:
                continue
            if any(skip in lower for skip in ("embedding", "tts", "audio", "image", "live", "exp", "001")):
                continue
            actions = getattr(m, "supported_actions", None) or []
            if actions and "generateContent" not in actions:
                continue
            discovered.append(name)
    except Exception:
        pass

    selected: list[str] = []
    for preferred in ["gemini-2.5-flash", "gemini-3.5-flash", "gemini-2.5-flash-lite"]:
        if preferred in discovered and preferred not in selected:
            selected.append(preferred)
    for item in discovered:
        if item not in selected and len(selected) < 3:
            selected.append(item)

    if not selected:
        selected = ["gemini-2.5-flash", "gemini-3.5-flash"]

    model_cache.set("models", selected)
    return selected


def generate_gemini_text(prompt: str, json_mode: bool = False) -> Optional[str]:
    models_to_try = get_candidate_models()
    config = (
        types.GenerateContentConfig(response_mime_type="application/json", temperature=0.25)
        if json_mode
        else types.GenerateContentConfig(temperature=0.25)
    )

    for model_name in models_to_try:
        def _call_model():
            return ai_client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=config,
            )

        executor = ThreadPoolExecutor(max_workers=1)
        future = executor.submit(_call_model)
        try:
            response = future.result(timeout=16.0)
            text = (response.text or "").strip()
            if not is_null_or_whitespace(text):
                return text
        except (FuturesTimeoutError, genai_errors.APIError, Exception):
            continue
        finally:
            executor.shutdown(wait=False, cancel_futures=True)

    return None


class AskRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=600)
    monumentSlug: Optional[str] = Field(default="")
    city: Optional[str] = Field(default="")

    @field_validator("question")
    @classmethod
    def validate_question(cls, val: str) -> str:
        cleaned = clean_string(val)
        if len(cleaned) < 3:
            raise ValueError("Question cannot be blank or shorter than 3 characters.")
        return cleaned


class ItineraryRequest(BaseModel):
    destination: str = Field(..., min_length=2, max_length=80)
    originCity: Optional[str] = Field(default="Delhi", max_length=80)
    days: int = Field(default=3, ge=1, le=10)
    budgetInr: int = Field(default=25000, ge=2000, le=500000)
    interests: list[str] = Field(default_factory=lambda: ["Heritage", "Local Food", "Architecture"])

    @field_validator("destination")
    @classmethod
    def validate_destination(cls, val: str) -> str:
        cleaned = clean_string(val)
        if len(cleaned) < 2:
            raise ValueError("Destination city cannot be blank.")
        return cleaned


class QuizAnswersRequest(BaseModel):
    answers: dict[str, Any] = Field(default_factory=dict)


app = FastAPI(title="Voyegra AI & Heritage RAG Engine", version="1.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content=with_timestamp({"error": str(exc.detail)}),
    )


@app.exception_handler(PyMongoError)
async def mongo_exception_handler(_request, exc: PyMongoError):
    return JSONResponse(
        status_code=503,
        content=with_timestamp({"error": "MongoDB knowledge store unavailable.", "detail": str(exc)}),
    )


@app.get("/health")
def health_check():
    return with_timestamp(
        {
            "status": "ok",
            "service": "voyegra-ai-engine",
            "knowledgeChunks": knowledge_col.count_documents({}),
            "catalogHotels": hotels_col.count_documents({}),
            "catalogFlights": flights_col.count_documents({}),
        }
    )


@app.get("/monuments")
def list_monuments(city: str = Query(default="")):
    chunks = load_embedded_knowledge()
    by_slug: dict[str, dict[str, Any]] = {}

    for doc in chunks:
        slug = clean_string(doc.get("monumentSlug"))
        if is_null_or_whitespace(slug):
            continue
        doc_city = clean_string(doc.get("city"))
        if not is_null_or_whitespace(city) and not equals_ignore_case(doc_city, city):
            continue

        coords = doc.get("coordinates") or [0.0, 0.0]
        lng = float(coords[0]) if len(coords) >= 2 else 0.0
        lat = float(coords[1]) if len(coords) >= 2 else 0.0

        if slug not in by_slug:
            by_slug[slug] = {
                "monumentSlug": slug,
                "monumentName": clean_string(doc.get("monumentName")),
                "city": doc_city,
                "state": clean_string(doc.get("state")),
                "latitude": lat,
                "longitude": lng,
                "dynastyPeriod": clean_string(doc.get("dynastyPeriod")),
                "summary": clean_string(doc.get("content"))[:240] + "...",
                "chunkCount": 1,
            }
        else:
            by_slug[slug]["chunkCount"] += 1

    monuments = sorted(by_slug.values(), key=lambda m: m["monumentName"].casefold())
    return with_timestamp({"count": len(monuments), "monuments": monuments})


@app.post("/ask")
def ask_heritage_rag(payload: AskRequest):
    question = clean_string(payload.question)
    slug = clean_string(payload.monumentSlug)
    city = clean_string(payload.city)
    intent = classify_intent(question)
    cache_key = f"ask:{intent}:{slug.casefold()}:{city.casefold()}:{question.casefold()}"

    cached = answer_cache.get(cache_key)
    if cached is not None:
        return with_timestamp({**cached, "cacheStatus": "HIT"})

    # 1. FLIGHT INTENT -> Answer strictly from MongoDB flights catalog
    if intent == "FLIGHT":
        flights = query_flights_for_question(question, city_hint=city)
        flight_lines = [
            f"• {f.get('airline')} ({f.get('flightNumber')}): {f.get('sourceCity')} → {f.get('destinationCity')} | "
            f"Dep {f.get('departureTime')} – Arr {f.get('arrivalTime')} ({f.get('durationHours')}h, "
            f"{'Non-stop' if f.get('stops', 0) == 0 else str(f.get('stops')) + ' stop'}) | "
            f"{f.get('travelClass', 'Economy')} · {format_inr(f.get('basePriceInr', 3500))}"
            for f in flights
        ]
        prompt = (
            "You are Voyegra's Flight Concierge. Answer the traveler's flight question strictly using the verified MongoDB flight records below. "
            "Do NOT bring up monument history unless asked. List airlines, flight numbers, departure/arrival times, stops, and exact INR fares clearly.\n\n"
            f"VERIFIED FLIGHTS IN MONGODB:\n{chr(10).join(flight_lines) or 'No matching flights found.'}\n\n"
            f"TRAVELER QUESTION: {question}"
        )
        answer_text = generate_gemini_text(prompt, json_mode=False)
        if is_null_or_whitespace(answer_text):
            if flight_lines:
                answer_text = "Here are the available flights from Voyegra's live catalog:\n\n" + "\n".join(flight_lines)
            else:
                answer_text = "No matching flights were found in Voyegra's catalog for that route. Try searching Delhi, Mumbai, Bengaluru, Jaipur, or Udaipur on the Flights page."

        result_payload = {
            "intent": "FLIGHT",
            "question": question,
            "answer": answer_text,
            "sources": [],
            "catalogMatches": {"flights": flights, "hotels": []},
        }
        answer_cache.set(cache_key, result_payload)
        return with_timestamp({**result_payload, "cacheStatus": "MISS"})

    # 2. HOTEL INTENT -> Answer strictly from MongoDB hotels catalog
    if intent == "HOTEL":
        hotels = query_hotels_for_question(question, city_hint=city)
        hotel_lines = [
            f"• {h.get('name')} ({h.get('area') or h.get('city')}, {h.get('city')}) — "
            f"{h.get('starRating', 4)}-Star · Rating {h.get('reviewRating', 4.5)}/5 · "
            f"{format_inr(h.get('pricePerNightInr', 3500))}/night"
            + (f" · Amenities: {', '.join(h.get('amenities', [])[:3])}" if h.get("amenities") else "")
            for h in hotels
        ]
        prompt = (
            "You are Voyegra's Accommodation Concierge. Answer the traveler's hotel/stay question strictly using the verified MongoDB hotel records below. "
            "Include exact hotel names, neighborhoods, ratings, amenities, and INR nightly rates.\n\n"
            f"VERIFIED HOTELS IN MONGODB:\n{chr(10).join(hotel_lines) or 'No matching hotels found.'}\n\n"
            f"TRAVELER QUESTION: {question}"
        )
        answer_text = generate_gemini_text(prompt, json_mode=False)
        if is_null_or_whitespace(answer_text):
            if hotel_lines:
                answer_text = "Here are verified stays from Voyegra's live accommodation catalog:\n\n" + "\n".join(hotel_lines)
            else:
                answer_text = "No matching hotels were found in Voyegra's catalog for that city. Try searching Udaipur, Jaipur, Agra, Delhi, or Mumbai."

        result_payload = {
            "intent": "HOTEL",
            "question": question,
            "answer": answer_text,
            "sources": [],
            "catalogMatches": {"flights": [], "hotels": hotels},
        }
        answer_cache.set(cache_key, result_payload)
        return with_timestamp({**result_payload, "cacheStatus": "MISS"})

    # 3. HERITAGE / GUIDE / GENERAL TRIP PLANNING INTENT -> Grounded in MongoDB upsc_knowledge + local hotels
    sources = retrieve_relevant_chunks(question, top_k=5, monument_slug=slug, city=city)
    hotels = query_hotels_for_question(question, city_hint=city) if city else []

    context_blocks = "\n\n".join(
        [
            f"[Heritage {idx + 1}] {s['monumentName']} ({s['city']}, {s['state']}) — {s['dynastyPeriod']} | Source: {s['sourceLabel']}\n{s['content']}"
            for idx, s in enumerate(sources)
        ]
    )
    hotel_blocks = "\n".join(
        [
            f"- {h.get('name')} ({h.get('city')}, {h.get('area', 'Central')}): {format_inr(h.get('pricePerNightInr', 3500))}/night, Rating {h.get('reviewRating', 4.5)}/5"
            for h in hotels[:3]
        ]
    )

    prompt = (
        "You are Voyegra's Indian Heritage & Trip Planning Guide powered by our verified MongoDB archive. "
        "Answer the traveler's question directly and thoroughly using the verified records below (citing dynasties, architectural features, local tips, and stays where relevant).\n\n"
        f"VERIFIED HERITAGE RECORDS:\n{context_blocks or 'None matched'}\n\n"
        f"VERIFIED LOCAL STAYS:\n{hotel_blocks or 'None matched'}\n\n"
        f"TRAVELER QUESTION: {question}"
    )

    answer_text = generate_gemini_text(prompt, json_mode=False)

    if is_null_or_whitespace(answer_text):
        parts: list[str] = []
        if sources:
            top = sources[0]
            parts.append(f"Voyegra Heritage & Trip Guide — {top['monumentName']} ({top['city']}, {top['state']} · {top['dynastyPeriod']}):")
            for s in sources[:3]:
                parts.append(f"• {s['monumentName']}: {s['content']}")
        if hotels:
            parts.append("\nRecommended Verified Stays:")
            for h in hotels[:3]:
                parts.append(f"• {h.get('name')} ({h.get('city')}): {format_inr(h.get('pricePerNightInr', 3500))}/night · {h.get('reviewRating', 4.5)}★")
        answer_text = "\n".join(parts) if parts else "Ask me about monuments (Taj Mahal, Konark Sun Temple, Brihadisvara Temple, Ajanta Caves), flights (e.g. Delhi to Mumbai), or hotels (e.g. Udaipur, Jaipur)."

    slim_sources = [
        {
            "chunkId": s["chunkId"],
            "monumentSlug": s["monumentSlug"],
            "monumentName": s["monumentName"],
            "city": s["city"],
            "state": s["state"],
            "dynastyPeriod": s["dynastyPeriod"],
            "sourceLabel": s["sourceLabel"],
            "similarity": s["similarity"],
        }
        for s in sources
    ]

    result_payload = {
        "intent": intent,
        "question": question,
        "answer": answer_text,
        "sources": slim_sources,
        "catalogMatches": {"flights": [], "hotels": hotels[:3]},
    }
    answer_cache.set(cache_key, result_payload)
    return with_timestamp({**result_payload, "cacheStatus": "MISS"})


def build_catalog_fallback_itinerary(
    destination: str,
    origin: str,
    days: int,
    budget_inr: int,
    interests: list[str],
    catalog_hotels: list[dict[str, Any]],
    heritage_chunks: list[dict[str, Any]],
) -> dict[str, Any]:
    primary_hotel = catalog_hotels[0] if catalog_hotels else None
    nightly = int(primary_hotel.get("pricePerNightInr", 3200)) if primary_hotel else 3200
    hotel_name = primary_hotel.get("name", f"{destination} Heritage Stay") if primary_hotel else f"{destination} Heritage Stay"
    daily_budget = max(1500, int(budget_inr / max(days, 1)))
    interest_label = ", ".join(interests[:2]) if interests else "Heritage & Local Culture"

    daily_plan = []
    for day_num in range(1, days + 1):
        landmark = (
            heritage_chunks[(day_num - 1) % len(heritage_chunks)]["monumentName"]
            if heritage_chunks
            else f"{destination} Old City & Heritage Quarter"
        )
        daily_plan.append(
            {
                "day": day_num,
                "theme": f"{interest_label} — Day {day_num}",
                "morning": f"Sunrise visit and guided walk at {landmark} in {destination}.",
                "afternoon": f"Traditional regional lunch and museum/bazaar exploration in central {destination}.",
                "evening": "Sunset viewpoint walk and authentic local dinner experience.",
                "estimatedDayCostInr": daily_budget,
            }
        )

    return {
        "title": f"{days}-Day {destination} Heritage & Culture Explorer",
        "destination": destination,
        "days": days,
        "estimatedTotalInr": budget_inr,
        "formattedEstimatedTotal": format_inr(budget_inr),
        "summary": f"A curated {days}-day itinerary for {destination} departing from {origin}, combining verified MongoDB monuments with Voyegra catalog stays.",
        "recommendedStay": {
            "hotelName": hotel_name,
            "nightlyRateInr": nightly,
            "reason": f"Top-rated property in {destination} aligned with your {format_inr(budget_inr)} trip budget.",
        },
        "dailyPlan": daily_plan,
        "localTips": [
            f"Start monument visits in {destination} before 8:30 AM for cooler weather and fewer crowds.",
            "Book verified local guides on Voyegra for architectural context and skip-the-line routing.",
            "Carry UPI/digital payment options along with small cash denominations for local bazaars.",
        ],
    }


@app.post("/plan-itinerary")
def plan_itinerary(payload: ItineraryRequest):
    destination = clean_string(payload.destination)
    origin = clean_string(payload.originCity) or "Delhi"
    days = payload.days
    budget_inr = payload.budgetInr
    interests = [clean_string(i) for i in payload.interests if not is_null_or_whitespace(i)]

    dest_regex = re.compile(re.escape(destination), re.IGNORECASE)
    origin_regex = re.compile(re.escape(origin), re.IGNORECASE)

    catalog_hotels = list(
        hotels_col.find(
            {"city": dest_regex, "pricePerNightInr": {"$gt": 0}},
            {"_id": 0, "externalId": 1, "name": 1, "city": 1, "starRating": 1, "reviewRating": 1, "pricePerNightInr": 1, "area": 1},
        )
        .sort([("reviewRating", -1), ("pricePerNightInr", 1)])
        .limit(4)
    )

    catalog_flights = list(
        flights_col.find(
            {"sourceCity": origin_regex, "destinationCity": dest_regex, "basePriceInr": {"$gt": 0}},
            {"_id": 0, "airline": 1, "flightNumber": 1, "departureTime": 1, "arrivalTime": 1, "durationHours": 1, "basePriceInr": 1, "travelClass": 1},
        )
        .sort([("basePriceInr", 1)])
        .limit(3)
    )

    heritage_chunks = retrieve_relevant_chunks(
        f"Historical monuments, architecture, and cultural sites in {destination}",
        top_k=4,
        city=destination,
    )

    hotels_summary = json.dumps(catalog_hotels, ensure_ascii=False) if catalog_hotels else "[]"
    flights_summary = json.dumps(catalog_flights, ensure_ascii=False) if catalog_flights else "[]"
    heritage_summary = "\n".join(
        [f"- {h['monumentName']} ({h['dynastyPeriod']}): {h['content'][:240]}" for h in heritage_chunks]
    )

    schema_prompt = (
        f"Create a realistic {days}-day Indian travel itinerary for {destination} (departing from {origin}) "
        f"with a total budget target of {format_inr(budget_inr)}.\n"
        f"Traveler interests: {', '.join(interests) or 'Heritage, Culture, Local Cuisine'}.\n\n"
        f"Real Hotels in Voyegra Catalog for {destination}:\n{hotels_summary}\n\n"
        f"Real Flights in Voyegra Catalog ({origin} -> {destination}):\n{flights_summary}\n\n"
        f"Verified Heritage Knowledge for {destination}:\n{heritage_summary or 'Use authentic local landmarks in ' + destination}\n\n"
        "Return strictly valid JSON matching this exact structure (no markdown fences):\n"
        '{"title":"string","destination":"' + destination + '","days":' + str(days) + ',"estimatedTotalInr":0,'
        '"formattedEstimatedTotal":"₹0","summary":"2-sentence overview",'
        '"recommendedStay":{"hotelName":"string","nightlyRateInr":0,"reason":"string"},'
        '"dailyPlan":[{"day":1,"theme":"string","morning":"string","afternoon":"string","evening":"string","estimatedDayCostInr":0}],'
        '"localTips":["tip 1","tip 2","tip 3"]}'
    )

    itinerary_obj: Optional[dict[str, Any]] = None
    raw_json = generate_gemini_text(schema_prompt, json_mode=True)
    if not is_null_or_whitespace(raw_json):
        cleaned_json = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_json.strip())
        try:
            parsed = json.loads(cleaned_json)
            if isinstance(parsed, dict) and isinstance(parsed.get("dailyPlan"), list) and len(parsed["dailyPlan"]) > 0:
                itinerary_obj = parsed
        except json.JSONDecodeError:
            itinerary_obj = None

    if itinerary_obj is None:
        itinerary_obj = build_catalog_fallback_itinerary(
            destination=destination,
            origin=origin,
            days=days,
            budget_inr=budget_inr,
            interests=interests,
            catalog_hotels=catalog_hotels,
            heritage_chunks=heritage_chunks,
        )

    est_total = itinerary_obj.get("estimatedTotalInr") or budget_inr
    itinerary_obj["formattedEstimatedTotal"] = format_inr(est_total)

    return with_timestamp(
        {
            "itinerary": itinerary_obj,
            "catalogMatches": {
                "hotels": catalog_hotels,
                "flights": catalog_flights,
                "heritageReferences": [
                    {"monumentName": h["monumentName"], "dynastyPeriod": h["dynastyPeriod"]}
                    for h in heritage_chunks
                ],
            },
        }
    )


@app.post("/recommend-quiz")
def recommend_from_quiz(payload: QuizAnswersRequest):
    ans = payload.answers or {}
    travel_type = clean_string(ans.get("travelType")) or "cultural"
    continent = clean_string(ans.get("continent")) or "any"
    budget_range = ans.get("budget") if isinstance(ans.get("budget"), list) else [2000, 5000]
    avg_budget = int((float(budget_range[0]) + float(budget_range[-1])) / 2) if budget_range else 3000
    duration = clean_string(ans.get("duration")) or "1-week"
    season = clean_string(ans.get("season")) or "flexible"
    interests = ans.get("interests") if isinstance(ans.get("interests"), list) else ["Culture", "History"]
    accommodation = clean_string(ans.get("accommodation")) or "boutique"
    group_size = clean_string(ans.get("groupSize")) or "couple"
    travel_style = clean_string(ans.get("travelStyle")) or "semi-planned"
    activities = ans.get("activities") if isinstance(ans.get("activities"), list) else ["Sightseeing"]

    chunks = retrieve_relevant_chunks(
        f"{travel_type} {' '.join(str(i) for i in interests)} {continent}",
        top_k=5,
    )
    sample_hotels = list(
        hotels_col.find({}, {"_id": 0, "name": 1, "city": 1, "pricePerNightInr": 1, "reviewRating": 1})
        .sort([("reviewRating", -1)])
        .limit(4)
    )

    heritage_hints = "\n".join(
        [f"- {c['monumentName']} in {c['city']}, {c['state']} ({c['dynastyPeriod']}): {c['content'][:160]}" for c in chunks]
    )
    hotel_hints = "\n".join(
        [f"- {h.get('name')} in {h.get('city')} ({format_inr(h.get('pricePerNightInr', 3500))}/night)" for h in sample_hotels]
    )

    prompt = (
        "You are Voyegra's AI Travel Recommendation Engine grounded in our MongoDB heritage & hotel archive. "
        "Based on the traveler's 10-question quiz answers and the verified database entries below, recommend 3 tailored destinations.\n\n"
        f"Quiz Preferences:\n"
        f"- Experience Type: {travel_type}\n"
        f"- Continent Preference: {continent}\n"
        f"- Budget Range (USD per person): {budget_range}\n"
        f"- Duration: {duration}\n"
        f"- Season: {season}\n"
        f"- Interests: {', '.join(str(x) for x in interests)}\n"
        f"- Accommodation: {accommodation}\n"
        f"- Group Size: {group_size}\n"
        f"- Travel Style: {travel_style}\n"
        f"- Activities: {', '.join(str(x) for x in activities)}\n\n"
        f"Verified MongoDB Heritage Knowledge:\n{heritage_hints}\n\n"
        f"Verified MongoDB Hotels:\n{hotel_hints}\n\n"
        "Return strictly valid JSON as a list of 3 objects with these exact keys (no markdown fences):\n"
        '[{"id":"1","destination":"City Name","country":"Country","continent":"Continent","rating":4.9,'
        '"matchScore":95,"estimatedCost":2400,"bestTime":"October - March","duration":"7-10 days",'
        '"highlights":["Highlight 1","Highlight 2","Highlight 3","Highlight 4"],'
        '"description":"2-sentence personalized pitch referencing their quiz answers and verified monuments/stays.",'
        '"tags":["Tag1","Tag2","Tag3","Tag4"]}]'
    )

    raw_json = generate_gemini_text(prompt, json_mode=True)
    if not is_null_or_whitespace(raw_json):
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_json.strip())
        try:
            parsed = json.loads(cleaned)
            if isinstance(parsed, list) and len(parsed) >= 1:
                return with_timestamp({"recommendations": parsed[:3], "source": "gemini-mongodb-rag"})
        except Exception:
            pass

    db_cards: list[dict[str, Any]] = []
    seen_cities: set[str] = set()
    for idx, chunk in enumerate(chunks):
        c_name = clean_string(chunk.get("city"))
        if not c_name or c_name.casefold() in seen_cities:
            continue
        seen_cities.add(c_name.casefold())
        matching_hotel = next((h for h in sample_hotels if equals_ignore_case(h.get("city"), c_name)), None)
        stay_note = f" Stay at {matching_hotel['name']}." if matching_hotel else ""
        db_cards.append(
            {
                "id": str(len(db_cards) + 1),
                "destination": f"{c_name} ({chunk.get('monumentName')})",
                "country": "India",
                "continent": "Asia",
                "rating": 4.9,
                "matchScore": max(88, 97 - idx * 3),
                "estimatedCost": min(avg_budget, 2200),
                "bestTime": "October – March",
                "duration": duration.replace("-", " "),
                "highlights": [
                    chunk.get("monumentName", "UNESCO Monument"),
                    f"{chunk.get('dynastyPeriod', 'Historic')} Architecture",
                    f"{chunk.get('state', 'India')} Heritage Trail",
                    "Verified Local Guide Walk",
                ],
                "description": f"{chunk.get('content', '')[:175]}...{stay_note}",
                "tags": [travel_type.title(), "Heritage", chunk.get("state", "India"), "Verified RAG"],
            }
        )
        if len(db_cards) == 3:
            break

    while len(db_cards) < 3:
        fallback_idx = len(db_cards) + 1
        db_cards.append(
            {
                "id": str(fallback_idx),
                "destination": "Udaipur & Jaipur" if fallback_idx == 2 else "Thanjavur & Hampi",
                "country": "India",
                "continent": "Asia",
                "rating": 4.8,
                "matchScore": 91 - fallback_idx,
                "estimatedCost": min(avg_budget, 2100),
                "bestTime": "October – March",
                "duration": duration.replace("-", " "),
                "highlights": ["UNESCO Heritage Complexes", "Architectural Guided Tours", "Regional Culinary Trails", "Curated Stays"],
                "description": f"Tailored for your {travel_style} {travel_type} itinerary with verified Voyegra guides and local stays.",
                "tags": [travel_type.title(), "Cultural", "Guided", "Curated"],
            }
        )

    return with_timestamp({"recommendations": db_cards, "source": "mongodb-rag-fallback"})


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        if probe.connect_ex(("127.0.0.1", port)) == 0:
            raise RuntimeError(f"Port {port} is already in use by another running instance.")

    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)