from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.recognition import router as recognition_router
from app.core.config import settings
from app.database.db_manager import engine, init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()

    settings.CAPTURED_IMAGES_PATH.mkdir(
        parents=True,
        exist_ok=True
    )

    yield

    engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    description="API hệ thống nhận diện biển số xe",
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(recognition_router)


@app.get("/")
def root():
    return {
        "message": settings.APP_NAME
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "ok"
    }


@app.get("/api/health/database")
def database_health():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "status": "ok",
        "database": "SQLite"
    }
