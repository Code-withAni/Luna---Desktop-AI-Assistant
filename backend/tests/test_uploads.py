import pytest
import io
from httpx import AsyncClient, ASGITransport
from main import app
from database.sqlite import Base, engine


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
async def test_upload_text_file(client):
    content = b"Hello, this is a test file"
    resp = await client.post(
        "/uploads",
        files={"file": ("test.txt", io.BytesIO(content), "text/plain")},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["filename"] == "test.txt"
    assert data["mime_type"] == "text/plain"
    assert data["size"] == len(content)
    assert "id" in data


@pytest.mark.asyncio
async def test_upload_pdf_no_extraction(client):
    content = b"%PDF-1.4 fake pdf content"
    resp = await client.post(
        "/uploads",
        files={"file": ("test.pdf", io.BytesIO(content), "application/pdf")},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["filename"] == "test.pdf"
    assert data["mime_type"] == "application/pdf"


@pytest.mark.asyncio
async def test_upload_image(client):
    content = b"fake image bytes"
    resp = await client.post(
        "/uploads",
        files={"file": ("photo.jpg", io.BytesIO(content), "image/jpeg")},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["filename"] == "photo.jpg"
    assert data["mime_type"] == "image/jpeg"
    assert data["preview_text"] == "[Image file]"


@pytest.mark.asyncio
async def test_upload_no_filename(client):
    resp = await client.post(
        "/uploads",
        files={"file": ("", io.BytesIO(b"test"), "text/plain")},
    )
    assert resp.status_code in (400, 422)
