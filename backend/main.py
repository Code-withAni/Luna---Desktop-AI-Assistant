import sys
from pathlib import Path
from contextlib import asynccontextmanager

sys.path.insert(0, str(Path(__file__).parent))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.health import router as health_router
from routers.chat import router as chat_router
from routers.ai import router as ai_router
from routers.onboarding import router as onboarding_router
from routers.conversations import router as conversations_router
from routers.uploads import router as uploads_router
from routers.memories import router as memories_router
from routers.reminders import router as reminders_router
from database.sqlite import init_db
from database.lancedb import init_lancedb


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    await init_lancedb()
    from services.memory_service import delete_memories_by_category
    count = delete_memories_by_category("fact")
    if count:
        print(f"Cleaned up {count} fact memories (facts are no longer stored)")
    yield


app = FastAPI(title="Luna Backend", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:1420", "tauri://localhost", "https://tauri.localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(chat_router)
app.include_router(ai_router)
app.include_router(onboarding_router)
app.include_router(conversations_router)
app.include_router(uploads_router)
app.include_router(memories_router)
app.include_router(reminders_router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8020, reload=True)
