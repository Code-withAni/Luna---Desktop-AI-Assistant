import asyncio
import json
import uuid
from datetime import datetime, timezone

def _utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from database.sqlite import SessionLocal, Conversation, Message, UserSetting
from services.llm_service import build_graph, GraphState

router = APIRouter()


def _get_assistant_name(db) -> str:
    row = db.query(UserSetting).filter(UserSetting.key == "onboarding").first()
    if not row:
        return "Luna"
    data = json.loads(row.value)
    return data.get("assistant_name", "Luna")


@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    db = SessionLocal()
    try:
        while True:
            raw = await websocket.receive_text()
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send_json({
                    "type": "error",
                    "code": "invalid_message",
                    "message": "Invalid JSON",
                })
                continue

            if data.get("type") != "message":
                await websocket.send_json({
                    "type": "error",
                    "code": "invalid_message",
                    "message": "Expected type 'message'",
                })
                continue

            conversation_id = data.get("conversation_id", "")
            content = data.get("content", "")
            attachments = data.get("attachments", [])

            if not conversation_id or not content.strip():
                await websocket.send_json({
                    "type": "error",
                    "code": "invalid_message",
                    "message": "conversation_id and content are required",
                })
                continue

            conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
            if not conv:
                await websocket.send_json({
                    "type": "error",
                    "code": "invalid_message",
                    "message": "Conversation not found",
                })
                continue

            user_msg = Message(
                id=str(uuid.uuid4()),
                conversation_id=conversation_id,
                role="user",
                content=content,
                attachments=attachments,
            )
            db.add(user_msg)
            conv.updated_at = _utcnow()
            db.commit()
            db.refresh(user_msg)

            history = (
                db.query(Message)
                .filter(Message.conversation_id == conversation_id)
                .order_by(Message.created_at.asc())
                .all()
            )

            assistant_msg = Message(
                id=str(uuid.uuid4()),
                conversation_id=conversation_id,
                role="assistant",
                content="",
                attachments=[],
            )
            db.add(assistant_msg)
            db.commit()
            db.refresh(assistant_msg)

            assistant_name = _get_assistant_name(db)

            queue: asyncio.Queue = asyncio.Queue()
            graph = build_graph()

            state: GraphState = {
                "messages": history,
                "assistant_name": assistant_name,
                "memory_context": "",
                "stream_queue": queue,
                "response_text": "",
                "conversation_id": conversation_id,
                "extracted": None,
            }

            graph_task = asyncio.create_task(graph.ainvoke(state))

            collected = []
            error_occurred = False
            try:
                while True:
                    item = await queue.get()
                    if item is None:
                        break
                    if isinstance(item, dict) and "error" in item:
                        await websocket.send_json({
                            "type": "error",
                            "code": "lm_studio_unavailable",
                            "message": item["error"],
                        })
                        db.delete(assistant_msg)
                        db.commit()
                        error_occurred = True
                        break
                    await websocket.send_json({
                        "type": "token",
                        "content": item,
                        "conversation_id": conversation_id,
                    })
                    collected.append(item)
            except Exception as e:
                await websocket.send_json({
                    "type": "error",
                    "code": "lm_studio_unavailable",
                    "message": str(e),
                })
                db.delete(assistant_msg)
                db.commit()
                error_occurred = True

            if error_occurred:
                graph_task.cancel()
                continue

            full_text = "".join(collected)
            assistant_msg.content = full_text
            db.commit()

            if not conv.title:
                if len(content) <= 80:
                    title = content
                else:
                    cutoff = content.rfind(" ", 0, 80)
                    if cutoff == -1:
                        cutoff = 80
                    title = content[:cutoff] + "..."

            await websocket.send_json({
                "type": "done",
                "conversation_id": conversation_id,
                "message_id": assistant_msg.id,
            })

            asyncio.create_task(_wait_for_graph_completion(graph_task))
    except WebSocketDisconnect:
        pass
    finally:
        db.close()


async def _wait_for_graph_completion(task: asyncio.Task):
    try:
        await task
    except BaseException:
        pass
