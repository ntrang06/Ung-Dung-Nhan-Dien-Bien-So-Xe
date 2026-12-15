import re
from datetime import datetime, timezone
from enum import Enum

from pydantic import field_validator
from sqlmodel import Field, SQLModel


class RecognitionSource(str, Enum):
    image = "image"
    video = "video"
    camera = "camera"


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class RecognitionBase(SQLModel):
    plate_number: str = Field(min_length=1, max_length=20, index=True)
    source: RecognitionSource = Field(index=True)
    confidence: float = Field(ge=0, le=1)
    recognized_at: datetime = Field(default_factory=utc_now, index=True)
    image_path: str = Field(min_length=1, max_length=512)

    @field_validator("plate_number")
    @classmethod
    def normalize_plate(cls, value: str) -> str:
        plate = re.sub(r"[.\s-]", "", value).upper()
        if not re.fullmatch(r"[A-Z0-9]+", plate):
            raise ValueError("Invalid license plate")
        return plate

    @field_validator("image_path")
    @classmethod
    def validate_path(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Image path cannot be blank")
        return value.strip()

    @field_validator("recognized_at")
    @classmethod
    def normalize_time(cls, value: datetime) -> datetime:
        if value.tzinfo is None:
            raise ValueError("Recognition time must include a timezone")
        return value.astimezone(timezone.utc)


class RecognitionCreate(RecognitionBase):
    pass


class RecognitionRead(RecognitionBase):
    id: int
