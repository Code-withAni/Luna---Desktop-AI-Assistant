from pathlib import Path

DB_DIR = Path(__file__).parent.parent / "data"
DB_DIR.mkdir(parents=True, exist_ok=True)


async def init_lancedb():
    try:
        import lancedb

        db = lancedb.connect(str(DB_DIR / "lancedb"))
        tables = db.table_names()
        if "vectors" not in tables:
            db.create_table("vectors", data=[{"vector": [0.0] * 384, "text": "", "id": 0}])
            print("LanceDB initialized with vectors table")
        else:
            print("LanceDB already initialized")
    except ImportError as e:
        print(f"LanceDB import error: {e}")
