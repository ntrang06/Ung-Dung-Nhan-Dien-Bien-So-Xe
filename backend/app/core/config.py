import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[3]

load_dotenv(BASE_DIR / ".env", override=True)


class Settings:
    
    APP_NAME = os.getenv(
        "APP_NAME",
        "Vehicle Plate Recognition API"
    )

    APP_VERSION = os.getenv("APP_VERSION", "1.0.0")
    APP_ENV = os.getenv("APP_ENV", "development")
    DEBUG = os.getenv("DEBUG", "false").lower() == "true"

    # Backend
    BACKEND_HOST = os.getenv("BACKEND_HOST", "127.0.0.1")
    BACKEND_PORT = int(os.getenv("BACKEND_PORT", "8000"))

    # Frontend
    FRONTEND_URL = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    )

    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]

    # Database
    DATABASE_PATH = BASE_DIR / os.getenv(
        "DATABASE_PATH",
        "storage/plates.db"
    )

    DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"

    # Storage
    CAPTURED_IMAGES_PATH = BASE_DIR / os.getenv(
        "CAPTURED_IMAGES_PATH",
        "storage/captured_images"
    )

    # YOLO
    YOLO_MODEL_PATH = BASE_DIR / os.getenv(
        "YOLO_MODEL_PATH",
        "weights/plate_model.pt"
    )

    YOLO_CONFIDENCE = float(
        os.getenv("YOLO_CONFIDENCE", "0.25")
    )

    YOLO_IOU = float(os.getenv("YOLO_IOU", "0.45"))

    # OCR
    OCR_LANGUAGE = os.getenv("OCR_LANGUAGE", "en")

    # AI device
    AI_DEVICE = os.getenv("AI_DEVICE", "cpu") 

    # File upload limits
    MAX_IMAGE_SIZE_MB = int(
        os.getenv("MAX_IMAGE_SIZE_MB", "10")
    )

    MAX_VIDEO_SIZE_MB = int(
        os.getenv("MAX_VIDEO_SIZE_MB", "100")
    )

    MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024
    MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024

    # Recognition
    DUPLICATE_INTERVAL_SECONDS = int(
        os.getenv("DUPLICATE_INTERVAL_SECONDS", "10")
    )


settings = Settings()