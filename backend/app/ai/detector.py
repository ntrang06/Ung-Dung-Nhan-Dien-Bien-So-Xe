"""YOLO plate detector adapter."""

from functools import lru_cache

import numpy as np

from app.core.config import settings


class DetectorUnavailableError(RuntimeError):
    """Raised when YOLO code or the trained plate weights are unavailable."""


@lru_cache(maxsize=1)
def _get_model():
    if not settings.YOLO_MODEL_PATH.is_file():
        raise DetectorUnavailableError(
            f"Plate detector weights are missing: {settings.YOLO_MODEL_PATH.name}"
        )
    try:
        from ultralytics import YOLO
    except ImportError as exc:
        raise DetectorUnavailableError(
            "Ultralytics is not installed. Install backend requirements first."
        ) from exc
    try:
        return YOLO(str(settings.YOLO_MODEL_PATH))
    except Exception as exc:
        raise DetectorUnavailableError("Plate detector could not be initialized.") from exc


def detect_plates(image: np.ndarray) -> list[dict[str, object]]:
    """Return plate crops and [x1, y1, x2, y2] boxes for one BGR frame."""
    if not isinstance(image, np.ndarray) or image.size == 0:
        return []
    result = _get_model().predict(
        source=image,
        conf=settings.YOLO_CONFIDENCE,
        iou=settings.YOLO_IOU,
        device=settings.AI_DEVICE,
        verbose=False,
    )[0]
    detections = []
    if result.boxes is None:
        return detections
    height, width = image.shape[:2]
    for box in result.boxes:
        x1, y1, x2, y2 = (int(value) for value in box.xyxy[0].tolist())
        x1, x2 = max(0, x1), min(width, x2)
        y1, y2 = max(0, y1), min(height, y2)
        # Keep context around the detector box to avoid clipping edge characters.
        pad_x = max(2, round((x2 - x1) * 0.06))
        pad_y = max(2, round((y2 - y1) * 0.08))
        crop = image[
            max(0, y1 - pad_y):min(height, y2 + pad_y),
            max(0, x1 - pad_x):min(width, x2 + pad_x),
        ]
        if crop.size:
            detections.append({
                "crop": crop,
                "bounding_box": [x1, y1, x2, y2],
                "confidence": float(box.conf[0]),
            })
    return detections
