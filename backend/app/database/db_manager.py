from sqlmodel import Session, SQLModel, create_engine

from app.core.config import settings
from app.models.recognition import RecognitionRecord  # noqa: F401 - register table metadata

settings.DATABASE_PATH.parent.mkdir(
    parents=True,
    exist_ok=True
)

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={
        "check_same_thread": False
    },
    echo=False
)


def init_db():
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session
