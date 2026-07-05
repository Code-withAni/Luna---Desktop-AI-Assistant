import uuid
import os
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException
from models import UploadResponse

router = APIRouter(prefix="/uploads")

UPLOAD_DIR = Path(__file__).parent.parent / "data" / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def extract_pdf_text(filepath: Path) -> str:
    try:
        import fitz
    except ImportError:
        return ""
    try:
        doc = fitz.open(str(filepath))
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        return text[:2000]
    except Exception:
        return ""


@router.post("")
async def upload_file(file: UploadFile = File(...)) -> UploadResponse:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename")

    file_id = str(uuid.uuid4())
    ext = Path(file.filename).suffix.lower()
    dest = UPLOAD_DIR / f"{file_id}{ext}"

    content = await file.read()
    dest.write_bytes(content)

    mime = file.content_type or "application/octet-stream"
    preview_text = ""

    if ext == ".pdf":
        preview_text = extract_pdf_text(dest)
    elif mime.startswith("image/"):
        preview_text = "[Image file]"

    return UploadResponse(
        id=file_id,
        filename=file.filename,
        mime_type=mime,
        size=len(content),
        preview_text=preview_text,
    )
