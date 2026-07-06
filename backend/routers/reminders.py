from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from database.sqlite import SessionLocal, Reminder, generate_id
from models import ReminderCreate, ReminderUpdate, ReminderResponse

router = APIRouter(prefix="/reminders")


def _utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


@router.post("")
async def create_reminder(body: ReminderCreate) -> ReminderResponse:
    db = SessionLocal()
    try:
        due = None
        if body.due_at:
            due = datetime.fromisoformat(body.due_at)
        reminder = Reminder(
            id=generate_id(),
            content=body.content,
            due_at=due,
        )
        db.add(reminder)
        db.commit()
        db.refresh(reminder)
        return ReminderResponse.model_validate(reminder)
    finally:
        db.close()


@router.get("")
async def list_reminders() -> list[ReminderResponse]:
    db = SessionLocal()
    try:
        reminders = (
            db.query(Reminder)
            .order_by(Reminder.completed.asc(), Reminder.due_at.asc().nullslast(), Reminder.created_at.desc())
            .all()
        )
        return [ReminderResponse.model_validate(r) for r in reminders]
    finally:
        db.close()


@router.patch("/{reminder_id}")
async def update_reminder(reminder_id: str, body: ReminderUpdate) -> ReminderResponse:
    db = SessionLocal()
    try:
        reminder = db.query(Reminder).filter(Reminder.id == reminder_id).first()
        if not reminder:
            raise HTTPException(status_code=404, detail="Reminder not found")
        if body.content is not None:
            reminder.content = body.content
        if body.completed is not None:
            if body.completed:
                reminder.completed = _utcnow()
            else:
                reminder.completed = None
        db.commit()
        db.refresh(reminder)
        return ReminderResponse.model_validate(reminder)
    finally:
        db.close()


@router.delete("/{reminder_id}")
async def delete_reminder(reminder_id: str) -> dict:
    db = SessionLocal()
    try:
        reminder = db.query(Reminder).filter(Reminder.id == reminder_id).first()
        if not reminder:
            raise HTTPException(status_code=404, detail="Reminder not found")
        db.delete(reminder)
        db.commit()
        return {"status": "ok"}
    finally:
        db.close()
