"""Tests for reminders CRUD endpoints."""

import pytest
from httpx import AsyncClient, ASGITransport
from main import app
from database.sqlite import Base, engine, SessionLocal, Reminder


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(engine)
    yield
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)


@pytest.fixture
def client():
    transport = ASGITransport(app=app)
    return AsyncClient(transport=transport, base_url="http://test")


@pytest.mark.asyncio
async def test_create_reminder(client):
    resp = await client.post("/reminders", json={
        "content": "Call dentist",
        "due_at": "2025-12-25T09:00:00",
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["content"] == "Call dentist"
    assert data["due_at"] is not None
    assert data["completed"] is None
    assert "id" in data


@pytest.mark.asyncio
async def test_create_reminder_no_due(client):
    resp = await client.post("/reminders", json={
        "content": "Buy groceries",
    })
    assert resp.status_code == 200
    data = resp.json()
    assert data["content"] == "Buy groceries"
    assert data["due_at"] is None


@pytest.mark.asyncio
async def test_list_reminders_empty(client):
    resp = await client.get("/reminders")
    assert resp.status_code == 200
    assert resp.json() == []


@pytest.mark.asyncio
async def test_list_reminders(client):
    await client.post("/reminders", json={"content": "Task 1"})
    await client.post("/reminders", json={"content": "Task 2"})
    resp = await client.get("/reminders")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2


@pytest.mark.asyncio
async def test_update_reminder_content(client):
    create_resp = await client.post("/reminders", json={"content": "Old text"})
    rid = create_resp.json()["id"]

    resp = await client.patch(f"/reminders/{rid}", json={"content": "New text"})
    assert resp.status_code == 200
    assert resp.json()["content"] == "New text"


@pytest.mark.asyncio
async def test_complete_reminder(client):
    create_resp = await client.post("/reminders", json={"content": "To complete"})
    rid = create_resp.json()["id"]

    resp = await client.patch(f"/reminders/{rid}", json={"completed": True})
    assert resp.status_code == 200
    assert resp.json()["completed"] is not None


@pytest.mark.asyncio
async def test_uncomplete_reminder(client):
    create_resp = await client.post("/reminders", json={"content": "To toggle"})
    rid = create_resp.json()["id"]

    await client.patch(f"/reminders/{rid}", json={"completed": True})
    resp = await client.patch(f"/reminders/{rid}", json={"completed": False})
    assert resp.status_code == 200
    assert resp.json()["completed"] is None


@pytest.mark.asyncio
async def test_delete_reminder(client):
    create_resp = await client.post("/reminders", json={"content": "To delete"})
    rid = create_resp.json()["id"]

    resp = await client.delete(f"/reminders/{rid}")
    assert resp.status_code == 200

    get_resp = await client.get("/reminders")
    assert len(get_resp.json()) == 0


@pytest.mark.asyncio
async def test_delete_reminder_not_found(client):
    resp = await client.delete("/reminders/nonexistent")
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_update_reminder_not_found(client):
    resp = await client.patch("/reminders/nonexistent", json={"content": "test"})
    assert resp.status_code == 404
