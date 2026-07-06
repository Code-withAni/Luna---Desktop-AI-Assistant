"""Tests for intent classification and action execution."""

import pytest
from unittest.mock import patch, AsyncMock


@pytest.mark.asyncio
async def test_classify_intent_returns_chat_for_greeting():
    """Verify that a greeting message is classified as chat."""
    from services.llm_service import classify_intent

    mock_response = '{"intent": "chat", "params": {}, "needs_clarification": []}'
    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value=mock_response)):
        result = await classify_intent("Hello, how are you?")
        assert result["intent"] == "chat"
        assert result["needs_clarification"] == []


@pytest.mark.asyncio
async def test_classify_intent_returns_create_note():
    """Verify that a create note request is classified correctly."""
    from services.llm_service import classify_intent

    mock_response = (
        '{"intent": "create_note", "params": {"title": "Grocery List", '
        '"content": "milk, eggs, bread"}, "needs_clarification": []}'
    )
    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value=mock_response)):
        result = await classify_intent("create a note called Grocery List with milk, eggs, bread")
        assert result["intent"] == "create_note"
        assert result["params"]["title"] == "Grocery List"
        assert result["params"]["content"] == "milk, eggs, bread"


@pytest.mark.asyncio
async def test_classify_intent_returns_create_reminder():
    """Verify that a reminder request is classified correctly."""
    from services.llm_service import classify_intent

    mock_response = (
        '{"intent": "create_reminder", "params": {"content": "Call dentist", '
        '"due_at": "tomorrow 9am"}, "needs_clarification": []}'
    )
    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value=mock_response)):
        result = await classify_intent("remind me to call the dentist tomorrow at 9am")
        assert result["intent"] == "create_reminder"
        assert result["params"]["content"] == "Call dentist"


@pytest.mark.asyncio
async def test_classify_intent_returns_search_files():
    """Verify that a file search request is classified correctly."""
    from services.llm_service import classify_intent

    mock_response = (
        '{"intent": "search_files", "params": {"query": "resume"}, '
        '"needs_clarification": []}'
    )
    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value=mock_response)):
        result = await classify_intent("find my resume")
        assert result["intent"] == "search_files"
        assert result["params"]["query"] == "resume"


@pytest.mark.asyncio
async def test_classify_intent_returns_launch_app():
    """Verify that an app launch request is classified correctly."""
    from services.llm_service import classify_intent

    mock_response = (
        '{"intent": "launch_app", "params": {"app_name": "Notepad"}, '
        '"needs_clarification": []}'
    )
    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value=mock_response)):
        result = await classify_intent("open Notepad")
        assert result["intent"] == "launch_app"
        assert result["params"]["app_name"] == "Notepad"


@pytest.mark.asyncio
async def test_classify_intent_handles_ambiguous_reminder():
    """Verify that an ambiguous reminder request routes to clarification."""
    from services.llm_service import classify_intent

    mock_response = (
        '{"intent": "create_reminder", "params": {"content": "", "due_at": ""}, '
        '"needs_clarification": ["content"]}'
    )
    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value=mock_response)):
        result = await classify_intent("create a reminder")
        assert result["intent"] == "create_reminder"
        assert len(result["needs_clarification"]) > 0


@pytest.mark.asyncio
async def test_classify_intent_handles_llm_failure():
    """Verify that a failed LLM call gracefully falls back to chat."""
    from services.llm_service import classify_intent

    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value="")):
        result = await classify_intent("do something")
        assert result["intent"] == "chat"
        assert result["needs_clarification"] == []


@pytest.mark.asyncio
async def test_classify_intent_handles_invalid_json():
    """Verify that invalid JSON from LLM gracefully falls back to chat."""
    from services.llm_service import classify_intent

    with patch("services.llm_service._extraction_llm_call", AsyncMock(return_value="not json")):
        result = await classify_intent("do something")
        assert result["intent"] == "chat"


def test_create_note_action():
    """Test that create_note writes a file."""
    from services.action_service import create_note
    import tempfile
    import os

    # Mock NOTES_DIR to a temp dir
    original_dir = None
    import services.action_service as svc

    with tempfile.TemporaryDirectory() as tmpdir:
        original_dir = svc.NOTES_DIR
        svc.NOTES_DIR = tmpdir
        try:
            result = create_note("Test Note", "Hello world")
            assert result["success"] is True
            assert "Test Note.md" in result["file_path"]

            filepath = result["file_path"]
            assert os.path.exists(filepath)
            with open(filepath, "r") as f:
                content = f.read()
            assert content == "Hello world"
        finally:
            svc.NOTES_DIR = original_dir


def test_search_files_no_results():
    """Test that search returns empty for non-matching query."""
    from services.action_service import search_files
    import tempfile
    import services.action_service as svc

    with tempfile.TemporaryDirectory() as tmpdir:
        original_dirs = svc.SEARCH_DIRS
        svc.SEARCH_DIRS = [tmpdir]
        try:
            result = search_files("nonexistent_file_xyz")
            assert result["success"] is False
        finally:
            svc.SEARCH_DIRS = original_dirs


def test_search_files_finds_match():
    """Test that search finds matching files."""
    from services.action_service import search_files
    import tempfile
    import os
    import services.action_service as svc

    with tempfile.TemporaryDirectory() as tmpdir:
        # Create a test file
        test_file = os.path.join(tmpdir, "test_match_file.txt")
        with open(test_file, "w") as f:
            f.write("hello")

        original_dirs = svc.SEARCH_DIRS
        svc.SEARCH_DIRS = [tmpdir]
        try:
            result = search_files("match")
            assert result["success"] is True
            assert len(result["data"]["files"]) >= 1
            assert any("test_match_file.txt" in f["name"] for f in result["data"]["files"])
        finally:
            svc.SEARCH_DIRS = original_dirs


def test_launch_app_unknown():
    """Test that launching an unknown app returns error with helpful message."""
    from services.action_service import launch_app

    result = launch_app("this_app_does_not_exist_xyz_123")
    assert result["success"] is False
    assert "Supported apps" in result["message"]


def test_parse_date_reference():
    from services.action_service import parse_date_reference

    assert parse_date_reference("do it tomorrow") is not None
    assert parse_date_reference("remind me next week") is not None
    assert parse_date_reference("today is the day") is not None
    assert parse_date_reference("no date reference") is None
