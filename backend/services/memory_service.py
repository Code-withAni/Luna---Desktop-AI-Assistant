import uuid
from datetime import datetime, timezone
from typing import Optional

import numpy as np
from sentence_transformers import SentenceTransformer

from database.lancedb import get_memory_table, MEMORY_TABLE

_model = None


def _get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer("all-MiniLM-L6-v2", device="cpu")
    return _model


def _embed(text: str) -> list[float]:
    model = _get_model()
    vec = model.encode(text, normalize_embeddings=True)
    return vec.tolist()


def _row_to_dict(r) -> dict:
    d = {}
    for field in ["id", "content", "category", "conversation_id", "created_at"]:
        d[field] = r.get(field, "")
    if "_distance" in r:
        d["_distance"] = r["_distance"]
    return d


def store_memory(content: str, category: str, conversation_id: str) -> str:
    table = get_memory_table()
    memory_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    embedding = _embed(content)
    table.add([{
        "id": memory_id,
        "content": content,
        "category": category,
        "conversation_id": conversation_id,
        "created_at": now,
        "embedding": embedding,
    }])
    return memory_id


def _filter_category(table, category_filter: str | None):
    if category_filter:
        try:
            return table.filter(f"category = '{category_filter}'")
        except Exception:
            pass
    return table


def search_memories(query: str, top_k: int = 5, min_score: float = 0.0, category: str | None = None) -> list[dict]:
    table = get_memory_table()
    if table.count_rows() == 0:
        return []
    query_vec = _embed(query)
    table = _filter_category(table, category)
    results = table.search(query_vec).metric("cosine").limit(top_k).to_list()
    out = []
    for r in results:
        dist = r.get("_distance", 1.0)
        score = 1.0 - dist
        if score >= min_score:
            d = _row_to_dict(r)
            d["_score"] = score
            out.append(d)
    return out


def list_memories() -> list[dict]:
    table = get_memory_table()
    if table.count_rows() == 0:
        return []
    results = table.search().limit(99999).to_list()
    out = [_row_to_dict(r) for r in results]
    return sorted(out, key=lambda x: x["created_at"], reverse=True)


def get_memory(memory_id: str) -> Optional[dict]:
    results = list_memories()
    for r in results:
        if r["id"] == memory_id:
            return r
    return None


def delete_memory(memory_id: str) -> bool:
    table = get_memory_table()
    table.delete(f"id = '{memory_id}'")
    return True


def clear_all_memories() -> bool:
    try:
        table = get_memory_table()
        table.delete("id IS NOT NULL")
        return True
    except Exception:
        return False


def delete_memories_by_category(category: str) -> int:
    try:
        table = get_memory_table()
        before = table.count_rows()
        table.delete(f"category = '{category}'")
        after = table.count_rows()
        return before - after
    except Exception:
        return 0


def check_duplicate(content: str, threshold: float = 0.88) -> Optional[dict]:
    table = get_memory_table()
    if table.count_rows() == 0:
        return None
    query_vec = _embed(content)
    results = table.search(query_vec).metric("cosine").limit(1).to_list()
    if results:
        dist = results[0].get("_distance", 1.0)
        similarity = 1.0 - dist
        if similarity >= threshold:
            return {
                "id": results[0]["id"],
                "content": results[0]["content"],
                "category": results[0]["category"],
                "_similarity": similarity,
            }
    return None
