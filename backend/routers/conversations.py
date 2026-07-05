from fastapi import APIRouter, HTTPException
from database.sqlite import SessionLocal, Conversation, Message, generate_id
from models import (
    ConversationCreate,
    ConversationUpdate,
    ConversationResponse,
    ConversationDetail,
    MessageResponse,
)

router = APIRouter(prefix="/conversations")


@router.post("")
async def create_conversation(body: ConversationCreate) -> ConversationResponse:
    db = SessionLocal()
    try:
        conv = Conversation(id=generate_id(), title=body.title)
        db.add(conv)
        db.commit()
        db.refresh(conv)
        return ConversationResponse.model_validate(conv)
    finally:
        db.close()


@router.get("")
async def list_conversations() -> list[ConversationResponse]:
    db = SessionLocal()
    try:
        convs = (
            db.query(Conversation)
            .order_by(Conversation.updated_at.desc())
            .all()
        )
        return [ConversationResponse.model_validate(c) for c in convs]
    finally:
        db.close()


@router.get("/{conv_id}")
async def get_conversation(conv_id: str) -> ConversationDetail:
    db = SessionLocal()
    try:
        conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
        msgs = (
            db.query(Message)
            .filter(Message.conversation_id == conv_id)
            .order_by(Message.created_at.asc())
            .all()
        )
        return ConversationDetail(
            id=conv.id,
            title=conv.title,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
            messages=[MessageResponse.model_validate(m) for m in msgs],
        )
    finally:
        db.close()


@router.patch("/{conv_id}")
async def update_conversation(conv_id: str, body: ConversationUpdate) -> ConversationResponse:
    db = SessionLocal()
    try:
        conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
        if body.title is not None:
            conv.title = body.title
        db.commit()
        db.refresh(conv)
        return ConversationResponse.model_validate(conv)
    finally:
        db.close()


@router.delete("/{conv_id}")
async def delete_conversation(conv_id: str) -> dict:
    db = SessionLocal()
    try:
        conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found")
        db.query(Message).filter(Message.conversation_id == conv_id).delete()
        db.delete(conv)
        db.commit()
        return {"status": "ok"}
    finally:
        db.close()
