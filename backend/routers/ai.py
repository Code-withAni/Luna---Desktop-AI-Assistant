from fastapi import APIRouter
from services.llm_service import ping_ollama

router = APIRouter(prefix="/ai")


@router.post("/ping")
async def ai_ping():
    result = await ping_ollama()
    return result
