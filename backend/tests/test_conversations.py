import pytest
from httpx import AsyncClient, ASGITransport
from main import app
from database.sqlite import Base, engine, SessionLocal, Conversation, Message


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
async def test_create_conversation(client):
    resp = await client.post("/conversations", json={"title": "Test Chat"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["title"] == "Test Chat"
    assert "id" in data


@pytest.mark.asyncio
async def test_list_conversations_empty(client):
    resp = await client.get("/conversations")
    assert resp.status_code == 200
    assert resp.json() == []


@pytest.mark.asyncio
async def test_list_conversations(client):
    await client.post("/conversations", json={"title": "Chat 1"})
    await client.post("/conversations", json={"title": "Chat 2"})
    resp = await client.get("/conversations")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 2


@pytest.mark.asyncio
async def test_get_conversation(client):
    create_resp = await client.post("/conversations", json={"title": "My Chat"})
    conv_id = create_resp.json()["id"]

    db = SessionLocal()
    db.add(
        Message(
            conversation_id=conv_id,
            role="user",
            content="Hello",
            attachments=[],
        )
    )
    db.commit()
    db.close()

    resp = await client.get(f"/conversations/{conv_id}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["title"] == "My Chat"
    assert len(data["messages"]) == 1
    assert data["messages"][0]["content"] == "Hello"


@pytest.mark.asyncio
async def test_get_conversation_not_found(client):
    resp = await client.get("/conversations/nonexistent")
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_update_conversation_title(client):
    create_resp = await client.post("/conversations", json={"title": "Old Title"})
    conv_id = create_resp.json()["id"]

    resp = await client.patch(
        f"/conversations/{conv_id}", json={"title": "New Title"}
    )
    assert resp.status_code == 200
    assert resp.json()["title"] == "New Title"


@pytest.mark.asyncio
async def test_delete_conversation(client):
    create_resp = await client.post("/conversations", json={"title": "To Delete"})
    conv_id = create_resp.json()["id"]

    db = SessionLocal()
    db.add(
        Message(
            conversation_id=conv_id,
            role="user",
            content="Message",
            attachments=[],
        )
    )
    db.commit()
    db.close()

    resp = await client.delete(f"/conversations/{conv_id}")
    assert resp.status_code == 200

    get_resp = await client.get(f"/conversations/{conv_id}")
    assert get_resp.status_code == 404

    db = SessionLocal()
    msgs = db.query(Message).filter(Message.conversation_id == conv_id).all()
    assert len(msgs) == 0
    db.close()


@pytest.mark.asyncio
async def test_delete_conversation_not_found(client):
    resp = await client.delete("/conversations/nonexistent")
    assert resp.status_code == 404
