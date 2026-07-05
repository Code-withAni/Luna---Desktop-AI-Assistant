from fastapi import APIRouter, HTTPException, Query

from services.memory_service import list_memories, get_memory, delete_memory, clear_all_memories, delete_memories_by_category

router = APIRouter()


@router.get("/memories")
async def get_memories():
    return list_memories()


@router.delete("/memories/{memory_id}")
async def remove_memory(memory_id: str):
    existing = get_memory(memory_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Memory not found")
    delete_memory(memory_id)
    return {"status": "ok"}


@router.delete("/memories")
async def remove_memories(category: str | None = Query(None)):
    if category:
        count = delete_memories_by_category(category)
        return {"status": "ok", "deleted": count}
    clear_all_memories()
    return {"status": "ok"}
