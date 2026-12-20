from pathlib import Path
from uuid import uuid4

import cv2
import numpy as np
from fastapi import APIRouter, BackgroundTasks, File, HTTPException, UploadFile, status

from app.ai.detector import DetectorUnavailableError
from app.ai.ocr import OCRUnavailableError, recognize_plate
from app.core.config import BASE_DIR, settings
from app.services.video_service import process_video

router = APIRouter(prefix="/api/recognition", tags=["Recognition"])
VIDEO_JOBS: dict[str, dict[str, object]] = {}
VIDEO_EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv", ".webm"}


def _process_video_job(job_id: str, video_path: Path) -> None:
    job = VIDEO_JOBS[job_id]
    job["status"] = "processing"
    try:
        job["results"] = process_video(
            video_path,
            lambda value: job.update(progress=value),
        )
        job["progress"] = 100
        job["status"] = "completed"
    except (DetectorUnavailableError, OCRUnavailableError, ValueError) as exc:
        job["status"] = "failed"
        job["error"] = str(exc)
    except Exception:
        job["status"] = "failed"
        job["error"] = "Video processing failed. Check the backend logs."
    finally:
        video_path.unlink(missing_ok=True)


@router.post("/ocr")
async def recognize_cropped_plate(file: UploadFile = File(...)):
    """Read a cropped plate image and return OCR text and confidence."""
    content = await file.read(settings.MAX_IMAGE_SIZE_BYTES + 1)
    if len(content) > settings.MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="Image is too large.")

    image = cv2.imdecode(np.frombuffer(content, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(status_code=415, detail="Unsupported or invalid image.")

    try:
        result = recognize_plate(image)
    except OCRUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {"success": True, **result}


@router.post("/video", status_code=status.HTTP_202_ACCEPTED)
async def submit_video(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in VIDEO_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Unsupported video format.")

    content = await file.read(settings.MAX_VIDEO_SIZE_BYTES + 1)
    if len(content) > settings.MAX_VIDEO_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="Video is too large.")

    job_id = uuid4().hex
    video_dir = BASE_DIR / "storage" / "videos"
    video_dir.mkdir(parents=True, exist_ok=True)
    video_path = video_dir / f"{job_id}{suffix}"
    video_path.write_bytes(content)
    job: dict[str, object] = {
        "job_id": job_id,
        "status": "pending",
        "progress": 0,
        "results": [],
    }
    VIDEO_JOBS[job_id] = job
    background_tasks.add_task(_process_video_job, job_id, video_path)
    return job


@router.get("/jobs/{job_id}")
def get_video_job(job_id: str):
    job = VIDEO_JOBS.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Video job not found.")
    return job
