import asyncio
import json
import uuid
from datetime import datetime, timezone

def _utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from database.sqlite import SessionLocal, Conversation, Message, UserSetting
from services.llm_service import build_graph, GraphState, classify_intent, _fast_classify_intent, _stream_chat_raw
from services.action_service import (
    create_note,
    create_excel,
    create_reminder as action_create_reminder,
    search_files,
    launch_app,
    summarize_document,
    parse_date_reference,
)
from services.memory_service import search_memories, store_memory, check_duplicate

router = APIRouter()

# Tracks the last executed task intent per conversation for correction re-runs
_last_task_intents: dict[str, dict] = {}


def _get_assistant_name(db) -> str:
    row = db.query(UserSetting).filter(UserSetting.key == "onboarding").first()
    if not row:
        return "Luna"
    data = json.loads(row.value)
    return data.get("assistant_name", "Luna")


async def _generate_streaming_response(
    websocket: WebSocket,
    messages: list[dict],
    assistant_msg_id: str,
    conversation_id: str,
) -> tuple[str, bool]:
    """Generate a streaming LLM response and send tokens over WebSocket.
    Returns (full_text, error_occurred)."""
    collected = []
    error_occurred = False
    try:
        async for token in _stream_chat_raw(messages):
            await websocket.send_json({
                "type": "token",
                "content": token,
                "conversation_id": conversation_id,
            })
            collected.append(token)
    except (ConnectionError, RuntimeError) as e:
        await websocket.send_json({
            "type": "error",
            "code": "lm_studio_unavailable",
            "message": str(e),
        })
        error_occurred = True

    if not error_occurred:
        await websocket.send_json({
            "type": "done",
            "conversation_id": conversation_id,
            "message_id": assistant_msg_id,
        })

    return "".join(collected), error_occurred


async def _generate_clarification_response(
    websocket: WebSocket,
    assistant_name: str,
    missing_fields: list[str],
    conversation_id: str,
    assistant_msg_id: str,
):
    """Generate a response asking for clarification on missing fields."""
    field_descriptions = {
        "title": "a title for the note",
        "content": "the content of the note",
        "query": "what file you're looking for",
        "app_name": "which application to open",
        "due_at": "a time or date for the reminder",
    }
    field_texts = [field_descriptions.get(f, f) for f in missing_fields]
    clarification_text = f"Sure! I need {field_texts[0]}"
    if len(field_texts) > 1:
        clarification_text = f"Sure! I need {' and '.join(field_texts)}"

    prompt = (
        f"You are {assistant_name}. The user wants to perform an action but hasn't provided all the details. "
        f"Politely ask them for: {', '.join(missing_fields)}. "
        f"Keep your response brief and friendly. Do not use markdown or emoji."
    )
    messages = [{"role": "system", "content": prompt}]
    await _generate_streaming_response(
        websocket, messages, assistant_msg_id, conversation_id
    )


async def _execute_action(action_type: str, params: dict) -> dict:
    """Execute an action and return result dict with success/message/data."""
    if action_type == "create_note":
        title = params.get("title", "untitled")
        content = params.get("content", "")
        return create_note(title, content)

    elif action_type == "create_reminder":
        content_text = params.get("content", "")
        due_at = params.get("due_at", None)
        if not due_at or due_at.strip() == "":
            due_at = parse_date_reference(content_text)
        return action_create_reminder(content_text, due_at)

    elif action_type == "search_files":
        query = params.get("query", "")
        return search_files(query)

    elif action_type == "launch_app":
        app_name = params.get("app_name", "")
        return launch_app(app_name)

    elif action_type == "create_excel":
        filename = params.get("filename", "untitled")
        headers = params.get("headers", "")
        rows = params.get("rows", "")
        return create_excel(filename, headers, rows)

    elif action_type == "summarize_document":
        return {"success": False, "message": "No document to summarize. Please upload a document first."}

    return {"success": False, "message": f"Unknown action type: {action_type}"}


def _get_required_params(intent: str) -> list[str]:
    if intent == "create_note":
        return ["title", "content"]
    if intent == "create_reminder":
        return ["content"]
    if intent == "create_excel":
        return ["filename"]
    if intent == "search_files":
        return ["query"]
    if intent == "launch_app":
        return ["app_name"]
    if intent == "summarize_document":
        return []
    return []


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

            # --- Handle action confirmation ---
            if data.get("type") == "action_confirm":
                await websocket.send_json({
                    "type": "error",
                    "code": "invalid_message",
                    "message": "No pending action to confirm",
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

            # Save user message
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

            # Create assistant message placeholder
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

            # --- Intent classification ---
            # Correction detection: "re-create", "recreate", "fix it", "sorry" + "create"
            is_correction = any(w in content.lower() for w in ["re-create", "recreate", "re-create", "recreate "])
            last_action = _last_task_intents.get(conversation_id)

            if is_correction and last_action:
                intent_data = last_action
            else:
                intent_data = _fast_classify_intent(content)
                if intent_data is None:
                    intent_data = await classify_intent(content)

            intent = intent_data.get("intent", "chat")
            params = intent_data.get("params", {})
            needs_clarification = intent_data.get("needs_clarification", [])

            if intent == "chat":
                # --- Existing conversational pipeline ---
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

            elif needs_clarification:
                # --- Task with missing params: ask for clarification ---
                await _generate_clarification_response(
                    websocket, assistant_name, needs_clarification,
                    conversation_id, assistant_msg.id,
                )
                assistant_msg.content = "Clarification response"
                db.commit()

            else:
                # --- Task with complete params: propose → confirm → execute ---
                task_action_id = str(uuid.uuid4())

                # Describe the action in human-readable form
                if intent == "create_note":
                    desc = f"Create a note titled '{params.get('title', '')}'"
                elif intent == "create_excel":
                    desc = f"Create Excel file: '{params.get('filename', 'untitled')}'"
                elif intent == "create_reminder":
                    due = params.get("due_at", "")
                    desc = f"Create a reminder: '{params.get('content', '')}'"
                    if due:
                        desc += f" due {due}"
                elif intent == "search_files":
                    desc = f"Search for files matching '{params.get('query', '')}'"
                elif intent == "launch_app":
                    desc = f"Launch application '{params.get('app_name', '')}'"
                elif intent == "summarize_document":
                    desc = "Summarize the uploaded document"
                else:
                    desc = f"Execute {intent} action"

                # Send action_proposed
                await websocket.send_json({
                    "type": "action_proposed",
                    "action_id": task_action_id,
                    "action_type": intent,
                    "description": desc,
                    "params": params,
                })

                # Wait for confirmation
                action_result = None
                confirmed = False
                while True:
                    confirm_raw = await websocket.receive_text()
                    try:
                        confirm_data = json.loads(confirm_raw)
                    except json.JSONDecodeError:
                        continue

                    if confirm_data.get("type") == "action_confirm" and confirm_data.get("action_id") == task_action_id:
                        if confirm_data.get("approved"):
                            confirmed = True
                            _last_task_intents[conversation_id] = {"intent": intent, "params": dict(params), "needs_clarification": []}
                            action_result = await _execute_action(intent, params)
                        else:
                            action_result = {
                                "success": True,
                                "message": "Action was cancelled.",
                            }
                        break
                    else:
                        # Unexpected message while waiting — ignore and keep waiting
                        continue

                # Send action result
                await websocket.send_json({
                    "type": "action_result",
                    "action_id": task_action_id,
                    "action_type": intent,
                    "success": action_result["success"],
                    "message": action_result["message"],
                    "data": action_result.get("data"),
                })

                assistant_msg.content = action_result["message"]
                db.commit()

                if not conv.title:
                    if len(content) <= 80:
                        title = content
                    else:
                        cutoff = content.rfind(" ", 0, 80)
                        if cutoff == -1:
                            cutoff = 80
                        title = content[:cutoff] + "..."

                # Send done to close the assistant message
                await websocket.send_json({
                    "type": "done",
                    "conversation_id": conversation_id,
                    "message_id": assistant_msg.id,
                })

                # If action was a search, also send the result data for frontend rendering
                if action_result.get("data") and not action_result.get("success"):
                    # Only send data if it was successful
                    pass

    except WebSocketDisconnect:
        pass
    finally:
        db.close()


async def _wait_for_graph_completion(task: asyncio.Task):
    try:
        await task
    except BaseException:
        pass
