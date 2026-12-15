from sqlmodel import Field, Session, SQLModel, create_engine, select


class TestPlateRecord(SQLModel, table=True):
    __tablename__ = "ci_test_plate_record"
    __test__ = False

    id: int | None = Field(default=None, primary_key=True)
    plate_number: str


def test_database_crud(tmp_path):
    database_path = tmp_path / "test.db"

    engine = create_engine(
        f"sqlite:///{database_path.as_posix()}"
    )

    TestPlateRecord.__table__.create(engine)

    try:
        with Session(engine) as session:
            record = TestPlateRecord(
                plate_number="51K12345"
            )

            session.add(record)
            session.commit()
            session.refresh(record)

            record_id = record.id

            assert record_id is not None

            result = session.exec(
                select(TestPlateRecord).where(
                    TestPlateRecord.id == record_id
                )
            ).first()

            assert result is not None
            assert result.plate_number == "51K12345"

            result.plate_number = "59A12345"
            session.add(result)
            session.commit()
            session.refresh(result)

            assert result.plate_number == "59A12345"

            session.delete(result)
            session.commit()

            deleted = session.get(
                TestPlateRecord,
                record_id
            )

            assert deleted is None

    finally:
        engine.dispose()