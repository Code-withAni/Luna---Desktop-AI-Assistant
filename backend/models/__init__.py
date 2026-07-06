from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class UserSettings(BaseModel):
    user_name: str
    assistant_name: str
    theme: str
    language: str
    onboarding_complete: bool = False


class ConversationCreate(BaseModel):
    title: str = ""


class ConversationUpdate(BaseModel):
    title: Optional[str] = None


class ConversationResponse(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    attachments: list
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationDetail(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[MessageResponse]

    model_config = {"from_attributes": True}


class UploadResponse(BaseModel):
    id: str
    filename: str
    mime_type: str
    size: int
    preview_text: str


class ReminderCreate(BaseModel):
    content: str
    due_at: Optional[str] = None


class ReminderUpdate(BaseModel):
    content: Optional[str] = None
    completed: Optional[bool] = None


class ReminderResponse(BaseModel):
    id: str
    content: str
    due_at: Optional[datetime] = None
    created_at: datetime
    completed: Optional[datetime] = None

    model_config = {"from_attributes": True}
