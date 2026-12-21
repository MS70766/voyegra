import asyncio
from collections import OrderedDict
import hashlib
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
from fastapi.responses import JSONResponse, Response

try:
    import edge_tts
except ImportError:
    edge_tts = None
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
    return f"{sign}\u20b9{s}"


class TtlCache:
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

knowledge_cache = TtlCache(ttl_seconds=900, max_entries=16)
answer_cache = TtlCache(ttl_seconds=600, max_entries=256)


def load_embedded_knowledge() -> list[dict[str, Any]]:
    cached = knowledge_cache.get("all_chunks")
    if cached is not None:
        return cached
    docs = list(knowledge_col.find({}, {"_id": 0, "embedding": 0}))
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
    effective_slug = clean_string(monument_slug) or auto_slug
    effective_city = clean_string(city) or auto_city

    filtered = chunks
    if not is_null_or_whitespace(effective_slug):
        slug_fold = effective_slug.casefold()
        by_slug = [
            c for c in chunks
            if equals_ignore_case(c.get("monumentSlug"), effective_slug)
            or slug_fold in clean_string(c.get("monumentName")).casefold()
        ]
        if not by_slug:
            return []
        filtered = by_slug
    elif not is_null_or_whitespace(effective_city):
        city_fold = effective_city.casefold()
        by_city = [
            c for c in chunks
            if equals_ignore_case(c.get("city"), effective_city)
            or re.search(rf"\b{re.escape(city_fold)}\b", clean_string(c.get("city")).casefold())
            or re.search(rf"\b{re.escape(city_fold)}\b", clean_string(c.get("state")).casefold())
            or re.search(rf"\b{re.escape(city_fold)}\b", clean_string(c.get("monumentName")).casefold())
        ]
        if not by_city:
            return []
        filtered = by_city

    stop_words = {
        "provide", "verified", "upsc", "heritage", "archive", "details", "about",
        "tell", "what", "where", "when", "history", "guide", "information", "please",
        "focusing", "monument", "monuments", "india", "indian", "the", "and", "for"
    }
    tokens = {
        t for t in re.findall(r"[a-z0-9]{3,}", query.casefold())
        if t not in stop_words and t != effective_city.casefold()
    }
    scored: list[tuple[float, dict[str, Any]]] = []
    for doc in filtered:
        title_str = f"{doc.get('monumentName', '')} {doc.get('city', '')} {doc.get('state', '')}".casefold()
        body_str = f"{doc.get('dynastyPeriod', '')} {doc.get('content', '')}".casefold()
        title_hits = sum(2.0 for tok in tokens if tok in title_str)
        body_hits = sum(1.0 for tok in tokens if tok in body_str)
        score = ((title_hits + body_hits) / max(len(tokens) * 2.0, 1.0)) if tokens else 0.85
        scored.append((min(0.99, round(score, 4)), doc))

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

    projection = {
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
    }
    results = list(flights_col.find(mongo_filter, projection).sort([("basePriceInr", 1)]).limit(6))
    if not results and (from_city or to_city):
        results = list(flights_col.find({"basePriceInr": {"$gt": 0}}, projection).sort([("basePriceInr", 1)]).limit(5))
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

    projection = {
        "_id": 0,
        "name": 1,
        "city": 1,
        "area": 1,
        "starRating": 1,
        "reviewRating": 1,
        "pricePerNightInr": 1,
        "amenities": 1,
    }
    results = list(hotels_col.find(mongo_filter, projection).sort([("reviewRating", -1), ("pricePerNightInr", 1)]).limit(6))
    if not results and target_city:
        results = list(hotels_col.find({"pricePerNightInr": {"$gt": 0}}, projection).sort([("reviewRating", -1)]).limit(5))
    return results


def generate_gemini_text(prompt: str, json_mode: bool = False) -> Optional[str]:
    configured = clean_string(os.getenv("GEMINI_MODEL"))
    models_to_try = [configured] if configured else ["gemini-2.5-flash", "gemini-2.5-flash-lite"]
    config = (
        types.GenerateContentConfig(response_mime_type="application/json", temperature=0.35)
        if json_mode
        else types.GenerateContentConfig(temperature=0.3)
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
            response = future.result(timeout=14.0)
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
    formatStyle: Optional[str] = Field(default="points")
    strictUpscOnly: Optional[bool] = Field(default=False)
    formatStyle: Optional[str] = Field(default="points")
    strictUpscOnly: Optional[bool] = Field(default=False)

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


app = FastAPI(title="Voyegra AI & Heritage RAG Engine", version="1.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content=with_timestamp({"error": str(exc.detail)}))


@app.exception_handler(PyMongoError)
async def mongo_exception_handler(_request, exc: PyMongoError):
    return JSONResponse(status_code=503, content=with_timestamp({"error": "MongoDB knowledge store unavailable.", "detail": str(exc)}))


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


INDIAN_CITY_COORDS: dict[str, tuple[float, float]] = {
    "ahmedabad": (23.0225, 72.5714),
    "agra": (27.1751, 78.0421),
    "jaipur": (26.9124, 75.7873),
    "udaipur": (24.5854, 73.7125),
    "delhi": (28.6139, 77.2090),
    "new delhi": (28.6139, 77.2090),
    "mumbai": (18.9220, 72.8347),
    "aurangabad": (20.0258, 75.1780),
    "hampi": (15.3350, 76.4600),
    "thanjavur": (10.7828, 79.1318),
    "khajuraho": (24.8318, 79.9199),
    "konark": (19.8876, 86.0945),
    "varanasi": (25.3176, 82.9739),
    "mysuru": (12.3052, 76.6552),
    "mysore": (12.3052, 76.6552),
    "hyderabad": (17.3616, 78.4747),
    "kolkata": (22.5448, 88.3426),
    "amritsar": (31.6200, 74.8765),
    "madurai": (9.9195, 78.1193),
    "sanchi": (23.4873, 77.7363),
    "bodh gaya": (24.6961, 84.9870),
    "mahabalipuram": (12.6269, 80.1927),
    "pattadakal": (15.9489, 75.8169),
    "champaner": (22.4858, 73.5364),
    "patan": (23.8588, 72.1014),
    "dholavira": (23.8867, 70.2122),
    "junagadh": (21.5222, 70.4579),
    "somnath": (20.8880, 70.4012),
    "dwarka": (22.2442, 68.9685),
    "vadodara": (22.3072, 73.1812),
}


def resolve_india_lat_lng(coords: Any, city_name: str) -> tuple[float, float]:
    c0 = float(coords[0]) if isinstance(coords, (list, tuple)) and len(coords) >= 2 else 0.0
    c1 = float(coords[1]) if isinstance(coords, (list, tuple)) and len(coords) >= 2 else 0.0

    # MongoDB documents may store [lat, lng] or GeoJSON [lng, lat]; normalize strictly to Indian bounds
    if 6.0 <= c0 <= 37.5 and 68.0 <= c1 <= 97.5:
        return round(c0, 5), round(c1, 5)
    if 68.0 <= c0 <= 97.5 and 6.0 <= c1 <= 37.5:
        return round(c1, 5), round(c0, 5)

    city_key = clean_string(city_name).casefold()
    if city_key in INDIAN_CITY_COORDS:
        return INDIAN_CITY_COORDS[city_key]
    for k, pair in INDIAN_CITY_COORDS.items():
        if k in city_key or city_key in k:
            return pair
    return (22.5726, 78.9629)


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

        lat, lng = resolve_india_lat_lng(doc.get("coordinates"), doc_city)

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
    return JSONResponse(
        content=with_timestamp({"count": len(monuments), "monuments": monuments}),
        headers={"Cache-Control": "public, s-maxage=300, stale-while-revalidate=600"},
    )


@app.post("/ask")
def ask_heritage_rag(payload: AskRequest):
    question = clean_string(payload.question)
    slug = clean_string(payload.monumentSlug)
    city = clean_string(payload.city)
    format_style = "storyline" if clean_string(payload.formatStyle).casefold() == "storyline" else "points"

    if payload.strictUpscOnly:
        strict_key = f"upsc_v2:{format_style}:{slug.casefold()}:{city.casefold()}:{question.casefold()}"
        cached_upsc = answer_cache.get(strict_key)
        if cached_upsc is not None:
            return with_timestamp({**cached_upsc, "cacheStatus": "HIT"})

        all_chunks = load_embedded_knowledge()
        sources = retrieve_relevant_chunks(question, top_k=5, monument_slug=slug, city=city)
        available_places = sorted({f"{c.get('monumentName')} ({c.get('city')})" for c in all_chunks if c.get("monumentName")})

        if not sources:
            no_match_text = (
                f"No matching record was found in the verified heritage archive for '{city or question}'.\n\n"
                "Available destinations in the UPSC archive:\n"
                + "\n".join([f"- {p}" for p in available_places[:12]])
            )
            res_obj = {
                "intent": "UPSC_STRICT",
                "formatStyle": format_style,
                "question": question,
                "answer": no_match_text,
                "sources": [],
            }
            return with_timestamp({**res_obj, "cacheStatus": "MISS"})

        context_blocks = "\n\n".join(
            [
                f"[{idx + 1}] Monument: {s['monumentName']} | City: {s['city']}, {s['state']} | Dynasty/Period: {s['dynastyPeriod']}\n"
                f"Archive Facts: {s['content']}"
                for idx, s in enumerate(sources)
            ]
        )

        style_instruction = (
            "Present the response strictly in a clear POINT-WISE bullet list format (each point on its own line starting with '- '). "
            "Cover: Monument & Location, Dynasty/Historical Period, Architectural Features, and Cultural/Historical Significance."
            if format_style == "points"
            else "Present the response strictly as a cohesive, chronological STORYLINE narrative (2 to 3 short paragraphs) "
            "walking the traveler through the monument's origin, dynasty/patronage, architecture, and historical legacy."
        )

        prompt = (
            "You are Voyegra's Verified Indian Heritage Guide. "
            "CRITICAL RULE: Use ONLY the facts explicitly written in the VERIFIED UPSC KNOWLEDGE ARCHIVE below. "
            "Do NOT use any outside knowledge, do NOT invent facts, and do NOT mention hotels, flights, or external sites. "
            "Do NOT use markdown asterisks (**).\n"
            f"{style_instruction}\n\n"
            f"VERIFIED UPSC KNOWLEDGE ARCHIVE:\n{context_blocks}\n\n"
            f"USER REQUEST: {question}"
        )

        answer_text = generate_gemini_text(prompt, json_mode=False)
        if is_null_or_whitespace(answer_text):
            if format_style == "storyline":
                story_parts = [
                    f"In {s['city']}, {s['state']}, stands {s['monumentName']}, dating to the {s['dynastyPeriod']}. {s['content']}"
                    for s in sources[:3]
                ]
                answer_text = "\n\n".join(story_parts)
            else:
                bullet_parts = []
                for s in sources[:4]:
                    bullet_parts.append(f"- {s['monumentName']} ({s['city']}, {s['state']} — {s['dynastyPeriod']}): {s['content']}")
                answer_text = "\n".join(bullet_parts)

        slim_sources = [
            {
                "chunkId": s["chunkId"],
                "monumentSlug": s["monumentSlug"],
                "monumentName": s["monumentName"],
                "city": s["city"],
                "state": s["state"],
                "dynastyPeriod": s["dynastyPeriod"],
                "similarity": s["similarity"],
            }
            for s in sources
        ]
        result_payload = {
            "intent": "UPSC_STRICT",
            "formatStyle": format_style,
            "question": question,
            "answer": answer_text,
            "sources": slim_sources,
        }
        answer_cache.set(strict_key, result_payload)
        return with_timestamp({**result_payload, "cacheStatus": "MISS"})

    intent = classify_intent(question)
    cache_key = f"ask:{intent}:{slug.casefold()}:{city.casefold()}:{question.casefold()}"

    cached = answer_cache.get(cache_key)
    if cached is not None:
        return with_timestamp({**cached, "cacheStatus": "HIT"})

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
            "You are Voyegra's Flight Concierge. Answer strictly using the verified MongoDB flight records below in plain clean text (no markdown asterisks). "
            "List airlines, flight numbers, times, stops, and exact INR fares.\n\n"
            f"VERIFIED FLIGHTS:\n{chr(10).join(flight_lines) or 'No matching flights found.'}\n\n"
            f"TRAVELER QUESTION: {question}"
        )
        answer_text = generate_gemini_text(prompt, json_mode=False)
        if is_null_or_whitespace(answer_text):
            answer_text = (
                "Available flights from Voyegra's live catalog:\n\n" + "\n".join(flight_lines)
                if flight_lines
                else "No matching flights found for that route. Try Delhi, Mumbai, Bengaluru, Jaipur, or Udaipur."
            )

        result_payload = {
            "intent": "FLIGHT",
            "question": question,
            "answer": answer_text,
            "sources": [],
            "catalogMatches": {"flights": flights, "hotels": []},
        }
        answer_cache.set(cache_key, result_payload)
        return with_timestamp({**result_payload, "cacheStatus": "MISS"})

    if intent == "HOTEL":
        hotels = query_hotels_for_question(question, city_hint=city)
        hotel_lines = [
            f"• {h.get('name')} ({h.get('area') or h.get('city')}, {h.get('city')}) — "
            f"{h.get('starRating', 4)}-Star · Rating {h.get('reviewRating', 4.5)}/5 · "
            f"{format_inr(h.get('pricePerNightInr', 3500))}/night"
            for h in hotels
        ]
        prompt = (
            "You are Voyegra's Accommodation Concierge. Answer strictly using the verified MongoDB hotel records below in plain clean text (no markdown asterisks). "
            "Include exact hotel names, neighborhoods, ratings, and INR nightly rates.\n\n"
            f"VERIFIED HOTELS:\n{chr(10).join(hotel_lines) or 'No matching hotels found.'}\n\n"
            f"TRAVELER QUESTION: {question}"
        )
        answer_text = generate_gemini_text(prompt, json_mode=False)
        if is_null_or_whitespace(answer_text):
            answer_text = (
                "Verified stays from Voyegra's catalog:\n\n" + "\n".join(hotel_lines)
                if hotel_lines
                else "No matching hotels found for that city. Try Udaipur, Jaipur, Agra, Delhi, or Mumbai."
            )

        result_payload = {
            "intent": "HOTEL",
            "question": question,
            "answer": answer_text,
            "sources": [],
            "catalogMatches": {"flights": [], "hotels": hotels},
        }
        answer_cache.set(cache_key, result_payload)
        return with_timestamp({**result_payload, "cacheStatus": "MISS"})

    sources = retrieve_relevant_chunks(question, top_k=4, monument_slug=slug, city=city)
    hotels = query_hotels_for_question(question, city_hint=city) if city else []

    context_blocks = "\n\n".join(
        [
            f"[{idx + 1}] {s['monumentName']} ({s['city']}, {s['state']}) — {s['dynastyPeriod']}\n{s['content']}"
            for idx, s in enumerate(sources)
        ]
    )
    hotel_blocks = "\n".join(
        [
            f"- {h.get('name')} ({h.get('city')}): {format_inr(h.get('pricePerNightInr', 3500))}/night"
            for h in hotels[:3]
        ]
    )

    prompt = (
        "You are Voyegra's Travel & Heritage Assistant. Answer the traveler's question directly and concisely in clean plain text (do not use ** markdown bold stars). "
        "Ground historical/cultural facts in the verified archive below and include practical travel guidance.\n\n"
        f"VERIFIED HERITAGE ARCHIVE:\n{context_blocks or 'General travel guidance'}\n\n"
        f"VERIFIED LOCAL STAYS:\n{hotel_blocks or 'None'}\n\n"
        f"TRAVELER QUESTION: {question}"
    )

    answer_text = generate_gemini_text(prompt, json_mode=False)
    if is_null_or_whitespace(answer_text):
        parts: list[str] = []
        if sources:
            top = sources[0]
            parts.append(f"Voyegra Travel & Heritage Guide — {top['monumentName']} ({top['city']}, {top['state']}):")
            for s in sources[:3]:
                parts.append(f"• {s['monumentName']} ({s['dynastyPeriod']}): {s['content']}")
        if hotels:
            parts.append("\nRecommended Stays:")
            for h in hotels[:3]:
                parts.append(f"• {h.get('name')} ({h.get('city')}): {format_inr(h.get('pricePerNightInr', 3500))}/night")
        answer_text = "\n".join(parts) if parts else "Ask me about monuments, itineraries, flights, or hotels."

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
            else f"{destination} Historic Quarter"
        )
        daily_plan.append(
            {
                "day": day_num,
                "theme": f"{interest_label} — Day {day_num}",
                "morning": f"Morning visit and guided walk at {landmark} in {destination}.",
                "afternoon": f"Regional lunch and cultural exploration in central {destination}.",
                "evening": "Sunset viewpoint and local dining experience.",
                "estimatedDayCostInr": daily_budget,
            }
        )

    return {
        "title": f"{days}-Day {destination} Explorer Itinerary",
        "destination": destination,
        "days": days,
        "estimatedTotalInr": budget_inr,
        "formattedEstimatedTotal": format_inr(budget_inr),
        "summary": f"Curated {days}-day itinerary for {destination} departing from {origin} aligned with your {format_inr(budget_inr)} budget.",
        "recommendedStay": {
            "hotelName": hotel_name,
            "nightlyRateInr": nightly,
            "reason": f"Top-rated stay in {destination} matching your budget.",
        },
        "dailyPlan": daily_plan,
        "localTips": [
            f"Start monument visits in {destination} before 8:30 AM.",
            "Book verified local guides on Voyegra for deeper historical context.",
            "Keep digital payment and small cash ready for local markets.",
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

    heritage_chunks = retrieve_relevant_chunks(f"Monuments and culture in {destination}", top_k=4, city=destination)

    schema_prompt = (
        f"Create a realistic {days}-day travel itinerary for {destination} (from {origin}) with a total budget of {format_inr(budget_inr)}.\n"
        f"Interests: {', '.join(interests) or 'Heritage, Culture, Cuisine'}.\n"
        f"Catalog Hotels: {json.dumps(catalog_hotels, ensure_ascii=False)}\n"
        f"Catalog Flights: {json.dumps(catalog_flights, ensure_ascii=False)}\n\n"
        "Return strictly valid JSON (no markdown fences):\n"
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


GLOBAL_QUIZ_CATALOG: list[dict[str, Any]] = [
    {"destination": "Kyoto", "country": "Japan", "continent": "asia", "types": ["cultural", "relaxation", "nature"], "cost": 2600, "bestTime": "Mar-May, Oct-Nov", "highlights": ["Fushimi Inari Shrine", "Arashiyama Bamboo Grove", "Gion Tea Houses", "Kinkaku-ji"], "tags": ["Cultural", "History", "Art", "Photography"], "desc": "Ancient imperial temples, serene zen gardens, and world-renowned kaiseki cuisine tailored to your pace."},
    {"destination": "Udaipur", "country": "India", "continent": "asia", "types": ["cultural", "luxury", "relaxation"], "cost": 1600, "bestTime": "Oct-Mar", "highlights": ["Lake Pichola Boat Ride", "City Palace", "Heritage Haveli Stays", "Rajasthani Cuisine"], "tags": ["Luxury", "Heritage", "Architecture", "Boutique"], "desc": "Romantic lakeside palaces, curated boutique heritage hotels, and rich royal artistry in the City of Lakes."},
    {"destination": "Bali (Ubud & Uluwatu)", "country": "Indonesia", "continent": "asia", "types": ["relaxation", "adventure", "nature"], "cost": 1800, "bestTime": "Apr-Oct", "highlights": ["Tegallalang Rice Terraces", "Uluwatu Cliff Temples", "Surf & Snorkeling", "Wellness Spas"], "tags": ["Beach", "Wellness", "Nature", "Adventure"], "desc": "Lush jungle retreats, coastal surf breaks, and holistic spa sanctuaries matching your travel preferences."},
    {"destination": "Barcelona", "country": "Spain", "continent": "europe", "types": ["city", "cultural", "relaxation"], "cost": 2800, "bestTime": "May-Jun, Sep-Oct", "highlights": ["Sagrada Familia", "Park Güell", "Gothic Quarter Tapas", "Barceloneta Coast"], "tags": ["Architecture", "Food", "City", "Art"], "desc": "Gaudí's iconic modernist architecture paired with Mediterranean beaches and vibrant late-night tapas culture."},
    {"destination": "Swiss Alps (Interlaken & Zermatt)", "country": "Switzerland", "continent": "europe", "types": ["adventure", "nature", "luxury"], "cost": 4600, "bestTime": "Dec-Mar, Jun-Sep", "highlights": ["Matterhorn Glacier Paradise", "Alpine Skiing & Hiking", "Scenic Glacier Express", "Luxury Chalets"], "tags": ["Skiing", "Hiking", "Nature", "Luxury"], "desc": "Dramatic alpine peaks, world-class ski slopes, and panoramic mountain railways tailored for outdoor enthusiasts."},
    {"destination": "Rome & Amalfi Coast", "country": "Italy", "continent": "europe", "types": ["cultural", "city", "luxury"], "cost": 3200, "bestTime": "Apr-Jun, Sep-Oct", "highlights": ["Colosseum & Roman Forum", "Vatican Museums", "Positano Cliffside Views", "Authentic Trattorias"], "tags": ["History", "Food", "Architecture", "Culture"], "desc": "Two millennia of classical art and architecture combined with coastal Mediterranean gastronomy."},
    {"destination": "Cape Town & Kruger", "country": "South Africa", "continent": "africa", "types": ["adventure", "nature", "luxury"], "cost": 3100, "bestTime": "Nov-Mar, May-Sep", "highlights": ["Table Mountain Cableway", "Big Five Safari Drives", "Cape Winelands", "Chapman's Peak"], "tags": ["Wildlife", "Adventure", "Nature", "Photography"], "desc": "Iconic coastal mountains, world-class wildlife safaris, and scenic vineyard estates."},
    {"destination": "Marrakech & Atlas Mountains", "country": "Morocco", "continent": "africa", "types": ["cultural", "adventure", "city"], "cost": 2100, "bestTime": "Mar-May, Sep-Nov", "highlights": ["Jemaa el-Fnaa Souks", "Bahia Palace", "High Atlas Trekking", "Traditional Riads"], "tags": ["Cultural", "Shopping", "Architecture", "Hiking"], "desc": "Vibrant artisan medinas, ornate courtyard riads, and guided mountain excursions."},
    {"destination": "New York City", "country": "USA", "continent": "northamerica", "types": ["city", "cultural", "luxury"], "cost": 3500, "bestTime": "Apr-Jun, Sep-Nov", "highlights": ["Metropolitan Museum of Art", "Broadway Theater", "Central Park", "SoHo & Chelsea Dining"], "tags": ["City", "Nightlife", "Shopping", "Art"], "desc": "Unmatched skyline energy, world-leading museums, culinary diversity, and iconic urban neighborhoods."},
    {"destination": "Banff & Lake Louise", "country": "Canada", "continent": "northamerica", "types": ["nature", "adventure", "relaxation"], "cost": 3000, "bestTime": "Jun-Sep, Dec-Mar", "highlights": ["Moraine Lake Canoeing", "Icefields Parkway", "Rocky Mountain Trails", "Hot Springs"], "tags": ["Hiking", "Nature", "Wildlife", "Skiing"], "desc": "Turquoise glacial lakes and rugged Canadian Rockies peaks built for scenic exploration."},
    {"destination": "Cusco & Machu Picchu", "country": "Peru", "continent": "southamerica", "types": ["adventure", "cultural", "nature"], "cost": 2400, "bestTime": "May-Oct", "highlights": ["Machu Picchu Citadel", "Sacred Valley", "Inca Trail Hiking", "Cusco Historic Center"], "tags": ["Hiking", "History", "Adventure", "Culture"], "desc": "High-altitude Incan engineering, Andean mountain treks, and living indigenous heritage."},
    {"destination": "Queenstown & Fiordland", "country": "New Zealand", "continent": "oceania", "types": ["adventure", "nature", "relaxation"], "cost": 3600, "bestTime": "Nov-Apr", "highlights": ["Milford Sound Cruise", "Alpine Trekking", "Adventure Sports", "Lake Wakatipu"], "tags": ["Adventure", "Nature", "Hiking", "Photography"], "desc": "Dramatic fjords, Southern Alps trails, and adrenaline-filled outdoor experiences."}
]


@app.post("/recommend-quiz")
def recommend_from_quiz(payload: QuizAnswersRequest):
    ans = payload.answers or {}
    travel_type = clean_string(ans.get("travelType")) or "cultural"
    continent = clean_string(ans.get("continent")) or "any"
    budget_range = ans.get("budget") if isinstance(ans.get("budget"), list) else [2000, 5000]
    avg_budget = int((float(budget_range[0]) + float(budget_range[-1])) / 2) if budget_range else 3000
    duration = clean_string(ans.get("duration")) or "1-week"
    season = clean_string(ans.get("season")) or "flexible"
    interests = [str(x) for x in ans.get("interests", [])] if isinstance(ans.get("interests"), list) else ["Culture", "History"]
    accommodation = clean_string(ans.get("accommodation")) or "boutique"
    group_size = clean_string(ans.get("groupSize")) or "couple"
    travel_style = clean_string(ans.get("travelStyle")) or "semi-planned"
    activities = [str(x) for x in ans.get("activities", [])] if isinstance(ans.get("activities"), list) else ["Sightseeing"]

    is_asia_or_any = continent.casefold() in ("any", "asia", "")
    heritage_hints = ""
    hotel_hints = ""
    if is_asia_or_any:
        chunks = retrieve_relevant_chunks(f"{travel_type} {' '.join(interests)}", top_k=3)
        sample_hotels = list(
            hotels_col.find({}, {"_id": 0, "name": 1, "city": 1, "pricePerNightInr": 1})
            .sort([("reviewRating", -1)])
            .limit(3)
        )
        heritage_hints = "\n".join([f"- {c['monumentName']} ({c['city']}, {c['state']})" for c in chunks])
        hotel_hints = "\n".join([f"- {h.get('name')} in {h.get('city')} ({format_inr(h.get('pricePerNightInr', 3500))}/night)" for h in sample_hotels])

    prompt = (
        "You are Voyegra's AI Travel Recommendation Engine. Recommend 3 destinations that STRICTLY obey EVERY preference below:\n"
        f"- Experience Type: {travel_type}\n"
        f"- Continent Preference: {continent} (CRITICAL: if continent is NOT 'any', ALL 3 destinations MUST be located in {continent})\n"
        f"- Budget Range (USD per person): {budget_range}\n"
        f"- Duration: {duration}\n"
        f"- Season: {season}\n"
        f"- Interests: {', '.join(interests)}\n"
        f"- Accommodation: {accommodation}\n"
        f"- Group Size: {group_size}\n"
        f"- Travel Style: {travel_style}\n"
        f"- Activities: {', '.join(activities)}\n\n"
        + (f"Optional Verified Asian Catalog Matches:\n{heritage_hints}\n{hotel_hints}\n\n" if is_asia_or_any else "")
        + "Return strictly valid JSON as a list of 3 objects with these exact keys (no markdown fences):\n"
        '[{"id":"1","destination":"City Name","country":"Country","continent":"Continent","rating":4.9,'
        '"matchScore":96,"estimatedCost":2500,"bestTime":"Season","duration":"7 days",'
        '"highlights":["Highlight 1","Highlight 2","Highlight 3","Highlight 4"],'
        '"description":"2-sentence personalized explanation explicitly referencing their selected interests, activities, accommodation, and budget.",'
        '"tags":["Tag1","Tag2","Tag3","Tag4"]}]'
    )

    raw_json = generate_gemini_text(prompt, json_mode=True)
    if not is_null_or_whitespace(raw_json):
        cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_json.strip())
        try:
            parsed = json.loads(cleaned)
            if isinstance(parsed, list) and len(parsed) >= 1:
                return with_timestamp({"recommendations": parsed[:3], "source": "gemini-quiz"})
        except Exception:
            pass

    continent_catalog = {
        "europe": [
            ("Florence", "Italy", "Europe", ["Uffizi Gallery", "Duomo Cathedral", "Tuscan Vineyards", "Ponte Vecchio"]),
            ("Barcelona", "Spain", "Europe", ["Sagrada Familia", "Gothic Quarter", "Park Guell", "Mediterranean Coast"]),
            ("Interlaken", "Switzerland", "Europe", ["Jungfraujoch", "Lake Brienz", "Alpine Trails", "Paragliding"])
        ],
        "northamerica": [
            ("Banff", "Canada", "North America", ["Lake Louise", "Moraine Lake", "Icefields Parkway", "Mountain Lodges"]),
            ("Santa Fe", "USA", "North America", ["Canyon Road Art", "Adobe Architecture", "Sangre de Cristo", "Regional Cuisine"]),
            ("Vancouver", "Canada", "North America", ["Stanley Park", "Granville Island", "Sea-to-Sky", "Pacific Coast"])
        ],
        "southamerica": [
            ("Cusco & Sacred Valley", "Peru", "South America", ["Machu Picchu", "Ollantaytambo", "Andean Markets", "Inca Trails"]),
            ("Buenos Aires", "Argentina", "South America", ["Recoleta", "Tango Culture", "Palermo Dining", "Historic Cafes"]),
            ("Patagonia", "Argentina", "South America", ["Mount Fitz Roy", "Glacier Treks", "Laguna de los Tres", "Eco Lodges"])
        ],
        "africa": [
            ("Cape Town", "South Africa", "Africa", ["Table Mountain", "Cape Winelands", "Chapman's Peak", "Coastal Reserves"]),
            ("Marrakech", "Morocco", "Africa", ["Jemaa el-Fnaa", "Majorelle Garden", "Atlas Mountains", "Boutique Riads"]),
            ("Serengeti", "Tanzania", "Africa", ["Great Migration", "Ngorongoro Crater", "Luxury Tented Camps", "Wildlife Safaris"])
        ],
        "oceania": [
            ("Queenstown", "New Zealand", "Oceania", ["Milford Sound", "Lake Wakatipu", "Alpine Hiking", "Adventure Sports"]),
            ("Sydney", "Australia", "Oceania", ["Opera House", "Bondi to Coogee Walk", "Blue Mountains", "Harbour Dining"]),
            ("Melbourne", "Australia", "Oceania", ["Laneway Cafes", "Great Ocean Road", "National Gallery", "Yarra Valley"])
        ]
    }

    selected_pool = continent_catalog.get(continent.casefold(), [
        ("Udaipur", "India", "Asia", ["Lake Pichola", "City Palace", "Heritage Boutique Stays", "Rajasthani Cuisine"]),
        ("Kyoto", "Japan", "Asia", ["Fushimi Inari", "Arashiyama Bamboo", "Traditional Ryokans", "Tea Ceremonies"]),
        ("Agra & Jaipur", "India", "Asia", ["Taj Mahal", "Amber Fort", "Mughal Architecture", "Guided Heritage Walks"])
    ])

    fallback_recs = []
    for idx, (dest, country, cont, highs) in enumerate(selected_pool):
        fallback_recs.append({
            "id": str(idx + 1),
            "destination": dest,
            "country": country,
            "continent": cont,
            "rating": round(4.9 - idx * 0.05, 2),
            "matchScore": 96 - idx * 3,
            "estimatedCost": min(avg_budget, int(budget_range[-1]) if budget_range else 2500),
            "bestTime": season.title() if season != "flexible" else "Year-Round / Peak Season",
            "duration": duration.replace("-", " "),
            "highlights": highs,
            "description": f"Matched to your {travel_type} ({', '.join(interests[:2])}) trip in {cont} with {accommodation} stays and {', '.join(activities[:2])} experiences.",
            "tags": [travel_type.title(), cont, accommodation.title(), group_size.title()]
        })

    return with_timestamp({"recommendations": fallback_recs, "source": "quiz-matched"})


ALLOWED_TTS_VOICES = {
    "en-IN-NeerjaExpressiveNeural",
    "en-IN-NeerjaNeural",
}
_tts_audio_cache: "OrderedDict[str, bytes]" = OrderedDict()
_TTS_CACHE_LIMIT = 24
_TTS_MAX_CACHE_BYTES = 8 * 1024 * 1024
_tts_cache_bytes = 0


class SpeakRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=6000)
    city: Optional[str] = Field(default="", max_length=120)
    voice: Optional[str] = Field(default="en-IN-NeerjaExpressiveNeural", max_length=120)
    storyMode: bool = Field(default=True)

    @field_validator("text")
    @classmethod
    def validate_non_blank_text(cls, v: str) -> str:
        cleaned = str(v or "").strip()
        if not cleaned:
            raise ValueError("Text cannot be empty or whitespace only.")
        return cleaned


def clean_text_for_speech(raw: str, max_chars: int = 1200) -> str:
    text = str(raw or "")
    text = re.sub(r"```.*?```", " ", text, flags=re.DOTALL)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\[([^\]]+)\]\([^\)]+\)", r"\1", text)
    text = re.sub(r"https?://\S+", "", text)
    text = re.sub(r"[*`#_~]+", "", text)
    text = re.sub(r"^\s*[-•–—]+\s*", "", text, flags=re.MULTILINE)
    text = re.sub(r"^\s*\d+[.)]\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"\s*[|•]\s*", ", ", text)
    text = re.sub(r"\s*\n+\s*", ". ", text)
    text = re.sub(r"\s{2,}", " ", text).strip()
    text = re.sub(r"\bsq\.\s*km\b", "square kilometers", text, flags=re.IGNORECASE)
    text = re.sub(r"\bkm\b", "kilometers", text, flags=re.IGNORECASE)
    text = re.sub(r"\b(\d+(?:st|nd|rd|th))\s+c\.(?=\s|$|[.,])", r"\1 century", text, flags=re.IGNORECASE)
    text = re.sub(r"\be\.g\.(?=\s|,|$)", "for example", text, flags=re.IGNORECASE)
    text = re.sub(r"\bi\.e\.(?=\s|,|$)", "that is", text, flags=re.IGNORECASE)
    text = re.sub(r"\betc\.(?=\s|$|[.,])", "and so on", text, flags=re.IGNORECASE)
    text = re.sub(r"\bapprox\.\s*", "about ", text, flags=re.IGNORECASE)
    text = re.sub(r"\b(\d+)\s*[-–]\s*(\d+)\b", r"\1 to \2", text)
    text = re.sub(r"\.\s+\.", ".", text)
    text = re.sub(r"\.{4,}", "...", text)
    text = re.sub(r",\s*\.", ".", text)
    text = re.sub(r"\s+([.,!?])", r"\1", text).strip()
    if len(text) > max_chars:
        cut = text[:max_chars]
        boundary = max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "))
        text = (cut[: boundary + 1] if boundary > max_chars * 0.5 else cut.rsplit(" ", 1)[0]).strip()
    return text


def build_storyteller_narration(raw_text: str, city: str) -> str:
    lowered = raw_text.casefold()
    if (
        "no matching record was found" in lowered
        or lowered.startswith("ai engine notice:")
        or lowered.startswith("no verified upsc")
    ):
        return clean_text_for_speech(raw_text, max_chars=450)

    place_hint = f" about {city.strip()}" if city and city.strip() else ""
    prompt = (
        f"You are a warm, calm, friendly Indian heritage storyteller standing beside a traveler{place_hint}, "
        "similar in warmth to a thoughtful Google Maps guide telling a live story.\n"
        "Rewrite ONLY the verified facts from the source notes below into a natural spoken narration of 85 to 125 words.\n"
        "Rules:\n"
        "- Do NOT invent, assume, or add any fact, date, name, or number not present in the source notes.\n"
        "- Write like a person speaking aloud: short flowing sentences, natural transitions (like 'Picture this...', "
        "'Here is a detail people often walk past...', 'Slow down for a second and notice...'), commas and occasional "
        "ellipses (...) for gentle breathing pauses.\n"
        "- NO bullet points, NO headings, NO markdown symbols, NO asterisks, NO URLs, and NO mention of archives, databases, or prompts.\n"
        "- Expand abbreviations into natural spoken words (say 'century' instead of 'c.', 'kilometers' instead of 'km').\n"
        "- Finish on one warm, vivid closing sentence that lingers naturally.\n\n"
        f"SOURCE NOTES:\n{raw_text[:4500]}"
    )
    try:
        rewritten = generate_gemini_text(prompt, False)
    except Exception:
        rewritten = None

    if rewritten and len(rewritten.strip()) >= 25:
        return clean_text_for_speech(rewritten, max_chars=1500)
    return clean_text_for_speech(raw_text, max_chars=1100)


async def _synthesize_edge_tts_mp3(script: str, requested_voice: str) -> tuple[bytes, str]:
    candidates = [requested_voice]
    if requested_voice != "en-IN-NeerjaNeural":
        candidates.append("en-IN-NeerjaNeural")

    last_error: Optional[Exception] = None
    for voice_name in candidates:
        try:
            communicate = edge_tts.Communicate(
                script,
                voice=voice_name,
                rate="-6%",
                pitch="+0Hz",
            )
            audio = bytearray()
            async for chunk in communicate.stream():
                if chunk.get("type") == "audio" and chunk.get("data"):
                    audio.extend(chunk["data"])
            if audio:
                return bytes(audio), voice_name
        except Exception as exc:
            last_error = exc
    raise RuntimeError(f"Neural voice synthesis failed: {last_error or 'empty audio stream'}")


@app.post("/speak")
async def speak(req: SpeakRequest):
    if edge_tts is None:
        raise HTTPException(
            status_code=503,
            detail="Neural voice engine (edge-tts) is not installed on the server yet.",
        )

    raw_text = req.text.strip()
    if not raw_text:
        raise HTTPException(status_code=400, detail="Text is required for voice narration.")

    city = (req.city or "").strip()
    selected_voice = req.voice if req.voice in ALLOWED_TTS_VOICES else "en-IN-NeerjaExpressiveNeural"
    cache_key = hashlib.sha256(
        f"{selected_voice}|{city.casefold()}|{req.storyMode}|{raw_text}".encode("utf-8")
    ).hexdigest()

    global _tts_cache_bytes
    cached_audio = _tts_audio_cache.get(cache_key)
    if cached_audio:
        _tts_audio_cache.move_to_end(cache_key)
        return Response(
            content=cached_audio,
            media_type="audio/mpeg",
            headers={"X-Voice-Cache": "hit", "Cache-Control": "private, max-age=3600"},
        )

    if req.storyMode:
        try:
            script = await asyncio.wait_for(
                asyncio.to_thread(build_storyteller_narration, raw_text, city),
                timeout=8.0,
            )
        except Exception:
            script = clean_text_for_speech(raw_text, max_chars=1100)
    else:
        script = clean_text_for_speech(raw_text, max_chars=1100)

    if not script:
        raise HTTPException(status_code=400, detail="No speakable text found in message.")

    try:
        audio_bytes, used_voice = await asyncio.wait_for(
            _synthesize_edge_tts_mp3(script, selected_voice),
            timeout=14.0,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Voice narration temporarily unavailable: {exc}")

    if len(audio_bytes) <= _TTS_MAX_CACHE_BYTES:
        while _tts_audio_cache and (
            len(_tts_audio_cache) >= _TTS_CACHE_LIMIT
            or _tts_cache_bytes + len(audio_bytes) > _TTS_MAX_CACHE_BYTES
        ):
            _, evicted = _tts_audio_cache.popitem(last=False)
            _tts_cache_bytes = max(0, _tts_cache_bytes - len(evicted))
        _tts_audio_cache[cache_key] = audio_bytes
        _tts_cache_bytes += len(audio_bytes)

    return Response(
        content=audio_bytes,
        media_type="audio/mpeg",
        headers={
            "X-Voice-Used": used_voice,
            "X-Voice-Cache": "miss",
            "Cache-Control": "private, max-age=3600",
        },
    )

if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        if probe.connect_ex(("127.0.0.1", port)) == 0:
            raise RuntimeError(f"Port {port} is already in use by another running instance.")

    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=os.getenv("UVICORN_RELOAD", "false").lower() == "true")