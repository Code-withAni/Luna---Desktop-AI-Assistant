import pytest
import lancedb
import pyarrow as pa
from pathlib import Path
from httpx import AsyncClient, ASGITransport
from unittest.mock import patch
import uuid

from database.lancedb import MEMORY_SCHEMA, MEMORY_TABLE
from services.memory_service import (
    store_memory,
    search_memories,
    list_memories,
    get_memory,
    delete_memory,
    clear_all_memories,
    check_duplicate,
)
from main import app


@pytest.fixture
def test_db(tmp_path):
    db_path = tmp_path / "lancedb"
    db = lancedb.connect(str(db_path))
    table = db.create_table(MEMORY_TABLE, schema=MEMORY_SCHEMA)

    with patch("services.memory_service.get_memory_table", return_value=table):
        with patch("database.lancedb.get_memory_table", return_value=table):
            yield table

    db.drop_table(MEMORY_TABLE)


@pytest.fixture
def client(test_db):
    transport = ASGITransport(app=app)
    return AsyncClient(transport=transport, base_url="http://test")


def test_store_and_list_memories(test_db):
    id1 = store_memory("User prefers short answers", "preference", "conv-1")
    id2 = store_memory("User is a software engineer", "fact", "conv-2")

    memories = list_memories()
    assert len(memories) == 2
    ids = [m["id"] for m in memories]
    assert id1 in ids
    assert id2 in ids


def test_store_memory_returns_id(test_db):
    mid = store_memory("Test content", "preference", "conv-1")
    assert mid is not None
    assert isinstance(mid, str)
    assert uuid.UUID(mid)


def test_get_memory(test_db):
    mid = store_memory("Test content", "preference", "conv-1")
    retrieved = get_memory(mid)
    assert retrieved is not None
    assert retrieved["content"] == "Test content"
    assert retrieved["category"] == "preference"
    assert retrieved["conversation_id"] == "conv-1"


def test_get_memory_not_found(test_db):
    retrieved = get_memory("nonexistent-id")
    assert retrieved is None


def test_delete_memory(test_db):
    mid = store_memory("To delete", "other", "conv-1")
    memories_before = list_memories()
    assert len(memories_before) == 1

    delete_memory(mid)
    memories_after = list_memories()
    assert len(memories_after) == 0


def test_clear_all_memories(test_db):
    store_memory("Memory 1", "preference", "conv-1")
    store_memory("Memory 2", "fact", "conv-2")
    assert len(list_memories()) == 2

    clear_all_memories()
    assert len(list_memories()) == 0


def test_search_memories(test_db):
    store_memory("User loves pizza", "preference", "conv-1")
    store_memory("User likes programming", "fact", "conv-2")
    store_memory("User has a dog", "personal_info", "conv-3")

    results = search_memories("food preferences", top_k=5)
    contents = [r["content"] for r in results]
    matching = [c for c in contents if "pizza" in c]
    assert len(matching) > 0

    results = search_memories("hobbies and interests", top_k=5)
    contents = [r["content"] for r in results]
    matching = [c for c in contents if "programming" in c]
    assert len(matching) > 0


def test_search_returns_empty_for_empty_db(test_db):
    results = search_memories("anything", top_k=5)
    assert results == []


def test_check_duplicate_finds_similar(test_db):
    store_memory("User prefers concise answers", "preference", "conv-1")

    dup = check_duplicate("User likes short answers", threshold=0.4)
    assert dup is not None
    assert dup["content"] == "User prefers concise answers"


def test_check_duplicate_returns_none_for_different(test_db):
    store_memory("User prefers concise answers", "preference", "conv-1")

    dup = check_duplicate("User is a software engineer", threshold=0.5)
    assert dup is None


@pytest.mark.asyncio
async def test_api_list_memories(client, test_db):
    store_memory("Memory A", "preference", "conv-1")
    store_memory("Memory B", "fact", "conv-2")

    resp = await client.get("/memories")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2
    assert data[0]["category"] in ("preference", "fact")


@pytest.mark.asyncio
async def test_api_list_memories_empty(client, test_db):
    resp = await client.get("/memories")
    assert resp.status_code == 200
    assert resp.json() == []


@pytest.mark.asyncio
async def test_api_delete_memory(client, test_db):
    mid = store_memory("To delete", "other", "conv-1")

    resp = await client.delete(f"/memories/{mid}")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}

    memories = list_memories()
    assert len(memories) == 0


@pytest.mark.asyncio
async def test_api_delete_memory_not_found(client, test_db):
    resp = await client.delete("/memories/nonexistent")
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_api_clear_all_memories(client, test_db):
    store_memory("Memory 1", "preference", "conv-1")
    store_memory("Memory 2", "fact", "conv-2")

    resp = await client.delete("/memories")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}

    memories = list_memories()
    assert len(memories) == 0
