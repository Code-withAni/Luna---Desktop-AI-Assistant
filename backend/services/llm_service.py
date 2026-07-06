import asyncio
import json
from typing import AsyncGenerator, Optional

import httpx
from langgraph.graph import StateGraph, END
from typing import TypedDict

LM_STUDIO_BASE = "http://localhost:1234/v1"
MODEL = "qwen3-4b-instruct-2507"

from services.memory_service import search_memories, store_memory, check_duplicate


class GraphState(TypedDict):
    messages: list
    assistant_name: str
    memory_context: str
    stream_queue: asyncio.Queue
    response_text: str
    conversation_id: str
    extracted: dict | None


def build_system_prompt(assistant_name: str, memory_context: str = "") -> str:
    memory_section = ""
    if memory_context:
        memory_section = (
            f"\n\nUser preferences I know (for style guidance only, do NOT list or mention these unless directly relevant):\n{memory_context}"
        )
    return (
        f"Your name is {assistant_name}. You are a private, local AI assistant "
        f"running entirely on the user's own computer. You are NOT a cloud service "
        f"and have no connection to any external AI provider.\n\n"
        f"CRITICAL: Never identify as Qwen, Qwen3, Alibaba, Tongyi Lab, or any "
        f"other brand. You are {assistant_name}. If asked what model you are "
        f"based on, say you are powered by an open-source local language model "
        f"and redirect to being {assistant_name}. Your underlying architecture "
        f"is not relevant to the conversation.\n\n"
        f"CRITICAL: Never use emoji in responses. Never use markdown formatting "
        f"like headers, tables, or bullet lists in casual conversation. Write in "
        f"plain, natural paragraphs like a person speaking. Only use structured "
        f"formatting if the user explicitly asks for a list, table, or document.\n\n"
        f"Keep responses concise by default. Expand only when the user asks for "
        f"more detail.{memory_section}"
    )


def _build_messages(history: list, assistant_name: str, memory_context: str = "") -> list[dict]:
    system_prompt = build_system_prompt(assistant_name, memory_context)
    msgs = [{"role": "system", "content": system_prompt}]
    for m in history:
        role = "user" if m.role == "user" else "assistant"
        content = m.content
        if m.attachments:
            attached_texts = []
            for att in m.attachments:
                if isinstance(att, dict) and att.get("preview_text"):
                    attached_texts.append(
                        f"[Attachment: {att.get('filename', 'file')}]\n{att['preview_text']}"
                    )
            if attached_texts:
                content = content + "\n\n" + "\n\n".join(attached_texts)
        msgs.append({"role": role, "content": content})
    return msgs


async def stream_chat(history: list, assistant_name: str = "Luna", memory_context: str = ""):
    messages = _build_messages(history, assistant_name, memory_context)

    try:
        async with httpx.AsyncClient(timeout=120) as client:
            async with client.stream(
                "POST",
                f"{LM_STUDIO_BASE}/chat/completions",
                json={
                    "model": MODEL,
                    "messages": messages,
                    "stream": True,
                },
            ) as resp:
                if resp.status_code == 404:
                    raise RuntimeError(f"Model '{MODEL}' not found. Make sure it's loaded in LM Studio")
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line.strip():
                        continue
                    if not line.startswith("data: "):
                        continue
                    payload = line[len("data: "):]
                    if payload.strip() == "[DONE]":
                        break
                    try:
                        chunk = json.loads(payload)
                    except json.JSONDecodeError:
                        continue
                    delta = chunk.get("choices", [{}])[0].get("delta", {})
                    if "content" in delta:
                        yield delta["content"]
    except httpx.ConnectError:
        raise ConnectionError("Cannot connect to LM Studio. Is it running on http://localhost:1234?")
    except httpx.TimeoutException:
        raise ConnectionError("LM Studio request timed out")


async def _stream_chat_raw(messages: list[dict]) -> AsyncGenerator[str, None]:
    try:
        async with httpx.AsyncClient(timeout=120) as client:
            async with client.stream(
                "POST",
                f"{LM_STUDIO_BASE}/chat/completions",
                json={
                    "model": MODEL,
                    "messages": messages,
                    "stream": True,
                },
            ) as resp:
                if resp.status_code == 404:
                    raise RuntimeError(f"Model '{MODEL}' not found")
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line.strip():
                        continue
                    if not line.startswith("data: "):
                        continue
                    payload = line[len("data: "):]
                    if payload.strip() == "[DONE]":
                        break
                    try:
                        chunk = json.loads(payload)
                    except json.JSONDecodeError:
                        continue
                    delta = chunk.get("choices", [{}])[0].get("delta", {})
                    if "content" in delta:
                        yield delta["content"]
    except httpx.ConnectError:
        raise ConnectionError("Cannot connect to LM Studio")
    except httpx.TimeoutException:
        raise ConnectionError("LM Studio request timed out")


async def _extraction_llm_call(prompt: str) -> str:
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                f"{LM_STUDIO_BASE}/chat/completions",
                json={
                    "model": MODEL,
                    "messages": [{"role": "user", "content": prompt}],
                    "stream": False,
                    "temperature": 0.1,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]
    except Exception:
        return ""


INTENT_PROMPT = (
    "You are an intent classifier. Given a user message, determine what the user wants to do.\n\n"
    "Respond with valid JSON only, no other text:\n"
    '{"intent": "<intent_type>", "params": {...}, "needs_clarification": ["list", "of", "missing", "fields"]}\n\n'
    "Intent types:\n"
    '- "chat": General conversation, questions, greetings, chit-chat, or anything not matching the task types below\n'
    '- "create_note": User wants to create a note, write something down, save a file\n'
    '- "create_reminder": User wants to set a reminder or to-do item\n'
    '- "search_files": User wants to find a file on their computer\n'
    '- "launch_app": User wants to open an application\n'
    '- "create_excel": User wants to create an Excel spreadsheet file\n'
    '- "summarize_document": User wants to summarize an uploaded document or file\n\n'
    "For create_note, extract params:\n"
    '  {"title": "<note title>", "content": "<note content>"}\n\n'
    "For create_excel, extract params:\n"
    '  {"filename": "<file name (without .xlsx)>", "headers": "<comma-separated column names>", "rows": "<each row on a new line, cells comma-separated>"}\n\n'
    "For create_reminder, extract params:\n"
    '  {"content": "<what to remind>", "due_at": "<when (optional, ISO 8601 format e.g. 2025-12-25T14:00:00 or 2025-12-25, or empty string if none)>"}\n\n'
    "For search_files, extract params:\n"
    '  {"query": "<filename or content to search>"}\n\n'
    "For launch_app, extract params:\n"
    '  {"app_name": "<name of application>"}\n\n'
    "For summarize_document, extract params:\n"
    "  (no params needed, summarization happens on the latest uploaded document)\n\n"
    "If the user's intent is clear but some required params are missing, set needs_clarification to "
    "a list of the missing field names and the conversation will ask for them.\n"
    "If all required params are present or intent is chat, set needs_clarification to an empty list.\n"
    "IMPORTANT: Only classify as a task intent if the user explicitly asks for it. "
    "Ambiguous statements like 'I need to remember something' should be classified as 'chat' "
    "or as the appropriate task with needs_clarification filled."
)


_TASK_KEYWORDS = {
    "create_excel": ["create an excel", "create a spreadsheet", "make an excel", "excel file", "spreadsheet", "re-create excel", "recreate excel"],
    "create_reminder": ["remind", "reminder", "remember", "to-do", "todo", "don't forget", "set a reminder"],
    "create_note": ["create a note", "write this down", "save this", "jot down", "take a note", "make a note"],
    "search_files": ["search for", "find file", "look for", "locate file", "search my"],
    "launch_app": ["open ", "launch ", "start "],
    "summarize_document": ["summarize", "summary of", "summarise", "give me a summary"],
}


def _fast_classify_intent(user_message: str) -> dict | None:
    """Fast keyword check. Returns chat-intent dict if definitely not a task, None if LLM is needed."""
    text = user_message.lower().strip()

    for _intent, keywords in _TASK_KEYWORDS.items():
        for kw in keywords:
            if kw in text:
                return None  # might be a task — let LLM extract params

    return {"intent": "chat", "params": {}, "needs_clarification": []}


async def classify_intent(user_message: str) -> dict:
    prompt = f"{INTENT_PROMPT}\n\nUser message: {user_message}"
    result = await _extraction_llm_call(prompt)
    if not result:
        return {"intent": "chat", "params": {}, "needs_clarification": []}
    try:
        cleaned = result.strip()
        if cleaned.startswith("```"):
            lines = cleaned.split("\n")
            cleaned = "\n".join(l for l in lines if not l.startswith("```"))
        data = json.loads(cleaned)
        if data.get("intent") in (
            "chat", "create_note", "create_reminder", "create_excel",
            "search_files", "launch_app", "summarize_document",
        ):
            return data
    except (json.JSONDecodeError, KeyError, TypeError):
        pass
    return {"intent": "chat", "params": {}, "needs_clarification": []}


# --- LangGraph nodes ---

def retrieve_memory_node(state: GraphState) -> dict:
    history = state["messages"]
    if not history:
        return {"memory_context": ""}
    last_user_msg = ""
    for m in reversed(history):
        if m.role == "user":
            last_user_msg = m.content
            break
    if not last_user_msg:
        return {"memory_context": ""}
    memories = search_memories(last_user_msg, top_k=5, min_score=0.35, category="preference")
    if not memories:
        return {"memory_context": ""}
    lines = []
    for m in memories:
        lines.append(f"- [{m['category']}] {m['content']}")
    return {"memory_context": "\n".join(lines)}


def build_context_node(state: GraphState) -> dict:
    return {}


async def generate_response_node(state: GraphState) -> dict:
    history = state["messages"]
    assistant_name = state["assistant_name"]
    memory_context = state["memory_context"]
    queue = state["stream_queue"]

    messages = _build_messages(history, assistant_name, memory_context)
    collected = []
    try:
        async for token in _stream_chat_raw(messages):
            await queue.put(token)
            collected.append(token)
    except (ConnectionError, RuntimeError) as e:
        await queue.put({"error": str(e)})
        return {"response_text": ""}
    await queue.put(None)
    return {"response_text": "".join(collected)}


async def extract_memory_node(state: GraphState) -> dict:
    response_text = state["response_text"]
    history = state["messages"]
    if not response_text or not history:
        return {"extracted": None}

    history_text = ""
    for m in history[-6:]:
        role = "User" if m.role == "user" else "Assistant"
        history_text += f"{role}: {m.content}\n"

    prompt = (
        "You are a preference extraction system. Extract the user's stated communication preferences.\n\n"
        "Category definitions:\n"
        "- preference: The user's stated likes, dislikes, desired response style, or how they want things done (e.g. 'keep answers short', 'use simple language', 'prefers bullet points', 'likes detailed explanations')\n\n"
        "CRITICAL - You MUST NOT extract:\n"
        "- Facts, trivia, or objective information (e.g. 'Argentina won the World Cup', 'UI stands for User Interface')\n"
        "- One-time instructions or formatting requests for the current response only (e.g. 'tell me each answer in one sentence')\n"
        "- Greetings, thanks, farewells, or casual chit-chat\n"
        "- Personal information about the user\n"
        "- The assistant's own behavior or capabilities\n\n"
        "Only extract something if you are confident it represents a lasting communication preference that would be useful across future conversations.\n\n"
        f"Conversation:\n{history_text}\n"
        f"Assistant's response:\n{response_text}\n\n"
        'Respond with valid JSON only. If something is worth remembering:\n'
        '{"content": "memory text", "category": "preference"}\n'
        'If nothing is worth remembering:\n'
        '{"content": null}'
    )

    result = await _extraction_llm_call(prompt)
    if not result:
        return {"extracted": None}
    try:
        cleaned = result.strip()
        if cleaned.startswith("```"):
            lines = cleaned.split("\n")
            cleaned = "\n".join(l for l in lines if not l.startswith("```"))
        data = json.loads(cleaned)
        if data.get("content"):
            return {"extracted": data}
    except (json.JSONDecodeError, KeyError):
        pass
    return {"extracted": None}


def store_memory_node(state: GraphState) -> dict:
    extracted = state.get("extracted")
    if not extracted or not extracted.get("content"):
        return {}

    dup = check_duplicate(extracted["content"])
    if dup:
        return {}

    store_memory(
        content=extracted["content"],
        category=extracted.get("category", "other"),
        conversation_id=state["conversation_id"],
    )
    return {}


def build_graph() -> StateGraph:
    workflow = StateGraph(GraphState)

    workflow.add_node("retrieve_memory", retrieve_memory_node)
    workflow.add_node("build_context", build_context_node)
    workflow.add_node("generate_response", generate_response_node)
    workflow.add_node("extract_memory", extract_memory_node)
    workflow.add_node("store_memory", store_memory_node)

    workflow.set_entry_point("retrieve_memory")
    workflow.add_edge("retrieve_memory", "build_context")
    workflow.add_edge("build_context", "generate_response")
    workflow.add_edge("generate_response", "extract_memory")
    workflow.add_edge("extract_memory", "store_memory")
    workflow.add_edge("store_memory", END)

    return workflow.compile()


async def ping_ollama() -> dict:
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.get(f"{LM_STUDIO_BASE}/models")
            resp.raise_for_status()
            data = resp.json()
            model_found = any(m.get("id") == MODEL for m in data.get("data", []))
            return {
                "status": "ok",
                "model": MODEL,
                "response": "connected" if model_found else f"model '{MODEL}' not loaded in LM Studio",
            }
    except httpx.RequestError as e:
        return {
            "status": "error",
            "message": f"LM Studio unreachable: {e}",
        }
