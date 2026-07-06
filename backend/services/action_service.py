import os
import subprocess
import json
from pathlib import Path
from datetime import datetime, timezone
from dateutil import parser as dateparser
from database.sqlite import SessionLocal, Reminder, generate_id


NOTES_DIR = Path.home() / "Luna" / "notes"
SEARCH_DIRS = [
    Path.home() / "Documents",
    Path.home() / "Downloads",
    Path.home() / "Desktop",
]

APP_MAP = {
    "notepad": "notepad.exe",
    "notepad++": "notepad++.exe",
    "calculator": "calc.exe",
    "calc": "calc.exe",
    "cmd": "cmd.exe",
    "command prompt": "cmd.exe",
    "powershell": "powershell.exe",
    "explorer": "explorer.exe",
    "file explorer": "explorer.exe",
    "paint": "mspaint.exe",
    "mspaint": "mspaint.exe",
    "snipping tool": "SnippingTool.exe",
    "task manager": "taskmgr.exe",
    "chrome": "chrome.exe",
    "google chrome": "chrome.exe",
    "firefox": "firefox.exe",
    "edge": "msedge.exe",
    "microsoft edge": "msedge.exe",
    "vs code": "code.exe",
    "vscode": "code.exe",
    "visual studio code": "code.exe",
    "word": "WINWORD.EXE",
    "microsoft word": "WINWORD.EXE",
    "excel": "EXCEL.EXE",
    "microsoft excel": "EXCEL.EXE",
    "outlook": "OUTLOOK.EXE",
    "microsoft outlook": "OUTLOOK.EXE",
    "slack": "slack.exe",
    "spotify": "Spotify.exe",
    "terminal": "WindowsTerminal.exe",
    "windows terminal": "WindowsTerminal.exe",
}

# Known apps that we can verify exist (optional, for validation)
RELIABLE_APPS = {"notepad", "calculator", "calc", "cmd", "powershell", "explorer", "paint", "mspaint"}


def _to_path(p: Path | str) -> Path:
    return Path(p) if isinstance(p, str) else p


def _utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def create_note(title: str, content: str) -> dict:
    notes_dir = _to_path(NOTES_DIR)
    notes_dir.mkdir(parents=True, exist_ok=True)
    safe_title = "".join(c for c in title if c.isalnum() or c in (" ", "-", "_")).strip()
    if not safe_title:
        safe_title = "untitled"
    filepath = notes_dir / f"{safe_title}.md"
    filepath.write_text(content, encoding="utf-8")
    return {
        "success": True,
        "file_path": str(filepath),
        "message": f"Note saved to {filepath}",
    }


def _safe_filename(name: str, ext: str) -> str:
    safe = "".join(c for c in name if c.isalnum() or c in (" ", "-", "_")).strip()
    if not safe:
        safe = "untitled"
    return f"{safe}{ext}"


def create_excel(filename: str = "untitled", headers: str = "", rows: str = "") -> dict:
    try:
        import openpyxl
        from openpyxl import Workbook
    except ImportError:
        return {"success": False, "message": "openpyxl is not installed. Install it with: pip install openpyxl"}

    desktop = Path.home() / "Desktop"
    if not desktop.exists():
        desktop = Path.home() / "OneDrive" / "Desktop"
    save_dir = desktop / "Luna"
    save_dir.mkdir(parents=True, exist_ok=True)
    filepath = save_dir / _safe_filename(filename, ".xlsx")

    wb = Workbook()
    ws = wb.active
    ws.title = filename[:31] or "Sheet1"

    header_list = [h.strip() for h in headers.split(",") if h.strip()] if headers else []
    if header_list:
        ws.append(header_list)

    if rows:
        for line in rows.strip().split("\n"):
            cells = [c.strip() for c in line.split(",") if c.strip()]
            if cells:
                ws.append(cells)

    if not header_list and not rows:
        ws.append([filename])

    wb.save(filepath)

    return {
        "success": True,
        "file_path": str(filepath),
        "message": f"Excel file saved to {filepath}",
    }


def _parse_datetime(s: str) -> datetime | None:
    try:
        return datetime.fromisoformat(s)
    except (ValueError, TypeError):
        pass
    try:
        parsed = dateparser.parse(s, fuzzy=True)
        if parsed:
            return parsed.replace(tzinfo=None)
    except Exception:
        pass
    return None


def _resolve_due(due_at: str | None, content: str) -> datetime | None:
    if not due_at:
        return None
    due = _parse_datetime(due_at)
    if due:
        return due
    ref = parse_date_reference(due_at)
    if ref:
        return _parse_datetime(ref)
    ref = parse_date_reference(content)
    if ref:
        return _parse_datetime(ref)
    return None


def create_reminder(content: str, due_at: str | None = None) -> dict:
    db = SessionLocal()
    try:
        due = _resolve_due(due_at, content)
        reminder = Reminder(
            id=generate_id(),
            content=content,
            due_at=due,
        )
        db.add(reminder)
        db.commit()
        db.refresh(reminder)
        return {
            "success": True,
            "message": f"Reminder created: '{content}'",
            "data": {"id": reminder.id, "content": reminder.content},
        }
    except Exception as e:
        return {"success": False, "message": f"Failed to create reminder: {e}"}
    finally:
        db.close()


def search_files(query: str) -> dict:
    query_lower = query.lower()
    results = []
    seen = set()
    for search_dir in SEARCH_DIRS:
        search_path = _to_path(search_dir)
        if not search_path.exists():
            continue
        try:
            for p in search_path.rglob("*"):
                if p.is_file() and query_lower in p.name.lower():
                    if p.absolute() not in seen:
                        seen.add(p.absolute())
                        results.append({
                            "name": p.name,
                            "path": str(p.absolute()),
                            "size": p.stat().st_size,
                        })
                        if len(results) >= 20:
                            break
            if len(results) >= 20:
                break
        except PermissionError:
            continue
    if results:
        return {
            "success": True,
            "message": f"Found {len(results)} matching file(s)",
            "data": {"files": results[:20]},
        }
    return {
        "success": False,
        "message": f"No files found matching '{query}'",
        "data": {"files": []},
    }


def launch_app(app_name: str) -> dict:
    key = app_name.lower().strip()
    exe = APP_MAP.get(key, app_name)
    try:
        proc = subprocess.Popen([exe], shell=True)
        try:
            proc.wait(timeout=2)
            if proc.returncode != 0:
                return {
                    "success": False,
                    "message": (
                        f"Could not find application '{app_name}'. "
                        f"Supported apps: {', '.join(sorted(set(APP_MAP.keys())))}"
                    ),
                }
        except subprocess.TimeoutExpired:
            pass
        return {
            "success": True,
            "message": f"Launched {app_name}",
        }
    except Exception as e:
        return {
            "success": False,
            "message": (
                f"Failed to launch {app_name}: {e}. "
                f"Supported apps: {', '.join(sorted(set(APP_MAP.keys())))}"
            ),
        }


SUMMARIZE_SYSTEM_PROMPT = (
    "You are a document summarizer. Given the text content of a document, "
    "provide a concise, well-structured summary of its key points. "
    "Do not use markdown formatting. Write in plain paragraphs."
)


async def summarize_document(text: str) -> dict:
    from services.llm_service import _extraction_llm_call
    prompt = f"{SUMMARIZE_SYSTEM_PROMPT}\n\nDocument content:\n{text[:8000]}\n\nSummary:"
    result = await _extraction_llm_call(prompt)
    if result:
        return {
            "success": True,
            "message": result.strip(),
        }
    return {
        "success": False,
        "message": "Failed to summarize document",
    }


def parse_date_reference(text: str) -> str | None:
    """Simple date parsing for common expressions. Returns ISO date string or None."""
    text_lower = text.lower()
    from datetime import timedelta
    now = _utcnow()
    if "tomorrow" in text_lower:
        target = now + timedelta(days=1)
        return target.strftime("%Y-%m-%d")
    if "next week" in text_lower:
        target = now + timedelta(weeks=1)
        return target.strftime("%Y-%m-%d")
    if "today" in text_lower:
        return now.strftime("%Y-%m-%d")
    if "in " in text_lower and (" hour" in text_lower or " minute" in text_lower):
        return now.isoformat()
    return None
