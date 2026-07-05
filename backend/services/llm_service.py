"""
Talks to LM Studio's OpenAI-compatible API at http://localhost:1234/v1/chat/completions,
not Ollama, despite historical naming in earlier iterations.
"""

import httpx
import json

LM_STUDIO_BASE = "http://localhost:1234/v1"
MODEL = "qwen3-4b-instruct-2507"


def build_system_prompt(assistant_name: str) -> str:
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
        f"more detail."
    )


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


def _build_messages(history: list, assistant_name: str) -> list[dict]:
    system_prompt = build_system_prompt(assistant_name)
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


async def stream_chat(history: list, assistant_name: str = "Luna"):
    messages = _build_messages(history, assistant_name)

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
