from pathlib import Path
import uuid
from datetime import datetime, timezone
from sqlalchemy import create_engine, Column, String, Text, DateTime, JSON
from sqlalchemy.orm import declarative_base, sessionmaker

DB_DIR = Path(__file__).parent.parent / "data"
DB_DIR.mkdir(parents=True, exist_ok=True)
DATABASE_URL = f"sqlite:///{DB_DIR / 'luna.db'}"

engine = create_engine(DATABASE_URL, echo=False)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


def generate_id() -> str:
    return str(uuid.uuid4())


def _utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class UserSetting(Base):
    __tablename__ = "user_settings"

    key = Column(String(255), primary_key=True)
    value = Column(Text, nullable=False)


class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(String(36), primary_key=True, default=generate_id)
    title = Column(String(255), default="")
    created_at = Column(DateTime, default=_utcnow)
    updated_at = Column(
        DateTime,
        default=_utcnow,
        onupdate=_utcnow,
    )


class Message(Base):
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=generate_id)
    conversation_id = Column(String(36), nullable=False)
    role = Column(String(50), nullable=False)
    content = Column(Text, default="")
    attachments = Column(JSON, default=list)
    created_at = Column(DateTime, default=_utcnow)


class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(String(36), primary_key=True, default=generate_id)
    content = Column(String(500), nullable=False)
    due_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=_utcnow)
    completed = Column(DateTime, nullable=True)


def init_db():
    Base.metadata.create_all(engine)
    print("SQLite schema initialized")
