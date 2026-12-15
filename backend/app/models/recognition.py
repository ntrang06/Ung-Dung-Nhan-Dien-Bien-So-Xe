from sqlalchemy import CheckConstraint
from sqlmodel import Field

from app.schemas.recognition import RecognitionBase


class RecognitionRecord(RecognitionBase, table=True):
    __tablename__ = "recognition_records"
    __table_args__ = (
        CheckConstraint("confidence BETWEEN 0 AND 1", name="valid_confidence"),
        CheckConstraint("source IN ('image', 'video', 'camera')", name="valid_source"),
        CheckConstraint(
            "length(plate_number) BETWEEN 1 AND 20 AND plate_number NOT GLOB '*[^A-Z0-9]*'",
            name="normalized_plate",
        ),
        CheckConstraint("length(trim(image_path)) BETWEEN 1 AND 512", name="valid_image_path"),
    )

    id: int | None = Field(default=None, primary_key=True)
