from fastapi import APIRouter, HTTPException
from database.sqlite import SessionLocal, UserSetting
from models import UserSettings

router = APIRouter(prefix="/onboarding")


@router.get("/settings")
async def get_settings() -> UserSettings:
    db = SessionLocal()
    try:
        row = db.query(UserSetting).filter(UserSetting.key == "onboarding").first()
        if not row:
            return UserSettings(
                user_name="",
                assistant_name="Luna",
                theme="dark",
                language="English",
                onboarding_complete=False,
            )
        import json

        data = json.loads(row.value)
        return UserSettings(**data)
    finally:
        db.close()


@router.post("/settings")
async def save_settings(settings: UserSettings) -> dict:
    import json

    db = SessionLocal()
    try:
        row = db.query(UserSetting).filter(UserSetting.key == "onboarding").first()
        if row:
            row.value = json.dumps(settings.model_dump())
        else:
            db.add(UserSetting(key="onboarding", value=json.dumps(settings.model_dump())))
        db.commit()
        return {"status": "ok"}
    finally:
        db.close()
