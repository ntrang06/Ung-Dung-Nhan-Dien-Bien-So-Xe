from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import inspect
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, create_engine, select

from app import main
from app.database import db_manager
from app.models.recognition import RecognitionRecord
from app.schemas.recognition import RecognitionCreate, RecognitionRead

SAMPLE = {
    "plate_number": "30k-826.51",
    "source": "camera",
    "confidence": 0.992,
    "recognized_at": "2026-05-18T14:32:08+07:00",
    "image_path": "captured_images/example.jpg",
}


@pytest.fixture
def database(tmp_path, monkeypatch):
    engine = create_engine(f"sqlite:///{(tmp_path / 'test.db').as_posix()}")
    monkeypatch.setattr(db_manager, "engine", engine)
    monkeypatch.setattr(main, "engine", engine)
    with TestClient(main.app):
        yield engine


def test_default_timestamp_and_repeated_plate(database):
    before = datetime.now(timezone.utc)
    with Session(database) as session:
        for source, confidence in [("image", 0), ("video", 1)]:
            data = RecognitionCreate(
                plate_number="30K82651",
                source=source,
                confidence=confidence,
                image_path=f"captured_images/{source}.jpg",
            )
            session.add(RecognitionRecord.model_validate(data))
        session.commit()
        results = session.exec(select(RecognitionRecord)).all()
        assert len(results) == 2
        assert all(before <= row.recognized_at <= datetime.now(timezone.utc) for row in results)


def test_startup_and_crud(database):
    columns = inspect(database).get_columns("recognition_records")
    assert {column["name"] for column in columns} == {"id", *SAMPLE}
    with Session(database) as session:
        assert not session.exec(select(RecognitionRecord)).all()
        data = RecognitionCreate.model_validate(SAMPLE)
        record = RecognitionRecord.model_validate(data)
        session.add(record)
        session.commit()
        session.refresh(record)
        assert record.id is not None
        assert record.plate_number == "30K82651"
        assert record.recognized_at == datetime(2026, 5, 18, 7, 32, 8, tzinfo=timezone.utc)
        result = RecognitionRead.model_validate(record).model_dump(mode="json")
        assert result == {
            **SAMPLE,
            "id": record.id,
            "plate_number": "30K82651",
            "recognized_at": "2026-05-18T07:32:08Z",
        }

        db_manager.init_db()
        record.confidence = 0.98
        session.commit()
        record_id = record.id
        assert session.get(RecognitionRecord, record_id).confidence == 0.98
        session.delete(record)
        session.commit()
        assert session.get(RecognitionRecord, record_id) is None


@pytest.mark.parametrize("invalid", [
    {"plate_number": " - . "}, {"plate_number": "30K/123"},
    {"source": "unknown"}, {"confidence": -0.01}, {"confidence": 1.01},
    {"image_path": "  "}, {"recognized_at": "invalid"}, {"recognized_at": "2026-05-18T14:32:08"},
])
def test_schema_rejects_invalid_data(invalid):
    with pytest.raises(ValidationError):
        RecognitionCreate.model_validate({**SAMPLE, **invalid})


@pytest.mark.parametrize("invalid", [
    {"plate_number": "30K-826.51"}, {"confidence": 99.2},
    {"image_path": ""}, {"source": "other"},
])
def test_sqlite_constraints(database, invalid):
    data = RecognitionCreate.model_validate(SAMPLE).model_dump()
    with Session(database) as session, pytest.raises(IntegrityError):
        session.add(RecognitionRecord(**{**data, **invalid}))
        session.commit()
