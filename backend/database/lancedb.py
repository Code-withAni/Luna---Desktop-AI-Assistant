from pathlib import Path
import pyarrow as pa

DB_DIR = Path(__file__).parent.parent / "data"
DB_DIR.mkdir(parents=True, exist_ok=True)

MEMORY_TABLE = "memories"

MEMORY_SCHEMA = pa.schema([
    pa.field("id", pa.utf8()),
    pa.field("content", pa.utf8()),
    pa.field("category", pa.utf8()),
    pa.field("conversation_id", pa.utf8()),
    pa.field("created_at", pa.utf8()),
    pa.field("embedding", pa.list_(pa.float32(), 384)),
])


async def init_lancedb():
    try:
        import lancedb

        db = lancedb.connect(str(DB_DIR / "lancedb"))
        tables = db.list_tables().tables or []

        if "vectors" in tables:
            db.drop_table("vectors")
            print("Dropped old vectors table")

        if MEMORY_TABLE not in tables:
            db.create_table(MEMORY_TABLE, schema=MEMORY_SCHEMA)
            print("LanceDB initialized with memories table")
        else:
            print("LanceDB already initialized")
    except ImportError as e:
        print(f"LanceDB import error: {e}")


def get_memory_table():
    import lancedb

    db = lancedb.connect(str(DB_DIR / "lancedb"))
    return db.open_table(MEMORY_TABLE)
