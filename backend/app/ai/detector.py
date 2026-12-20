"""YOLO plate detector adapter."""

from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Union

import cv2
import numpy as np

from app.core.config import settings


class DetectorUnavailableError(RuntimeError):
    """Raised when YOLO code or the trained plate weights are unavailable."""


@lru_cache(maxsize=1)
def _get_model():
    return _load_model(settings.YOLO_MODEL_PATH)


def _load_model(model_path: Path):
    if not model_path.is_file():
        raise DetectorUnavailableError(
            f"Plate detector weights are missing: {model_path.name}"
        )
    try:
        from ultralytics import YOLO
    except ImportError as exc:
        raise DetectorUnavailableError(
            "Ultralytics is not installed. Install backend requirements first."
        ) from exc
    try:
        return YOLO(str(model_path))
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


@dataclass
class DetectedPlate:
    bbox: tuple[int, int, int, int]
    confidence: float
    crop: np.ndarray


class PlateDetector:
    def __init__(
        self,
        model_path: Union[str, Path, None] = None,
        conf: float | None = None,
        iou: float | None = None,
        device: str | None = None,
    ) -> None:
        resolved_path = Path(model_path) if model_path is not None else settings.YOLO_MODEL_PATH
        if not resolved_path.is_absolute():
            resolved_path = settings.BASE_DIR / resolved_path

        self.model_path = resolved_path
        self.conf = settings.YOLO_CONFIDENCE if conf is None else conf
        self.iou = settings.YOLO_IOU if iou is None else iou
        self.device = settings.AI_DEVICE if device is None else device
        self.model = (
            _get_model()
            if self.model_path == settings.YOLO_MODEL_PATH
            else _load_model(self.model_path)
        )

    def detect(self, image: Union[np.ndarray, str, Path]) -> list[DetectedPlate]:
        if isinstance(image, (str, Path)):
            frame = cv2.imread(str(image))
            if frame is None:
                raise ValueError(f"Không đọc được ảnh: {image}")
        else:
            frame = image

        height, width = frame.shape[:2]
        results = self.model.predict(
            source=frame,
            conf=self.conf,
            iou=self.iou,
            device=self.device,
            verbose=False,
        )

        detections: list[DetectedPlate] = []
        if not results or results[0].boxes is None or len(results[0].boxes) == 0:
            return detections

        xyxy_list = results[0].boxes.xyxy.cpu().numpy()
        conf_list = results[0].boxes.conf.cpu().numpy()

        for coords, score in zip(xyxy_list, conf_list):
            x1 = max(0, min(int(coords[0]), width - 1))
            y1 = max(0, min(int(coords[1]), height - 1))
            x2 = max(0, min(int(coords[2]), width))
            y2 = max(0, min(int(coords[3]), height))

            if x2 <= x1 or y2 <= y1:
                continue

            pad_x = max(2, round((x2 - x1) * 0.06))
            pad_y = max(2, round((y2 - y1) * 0.08))
            crop = frame[
                max(0, y1 - pad_y):min(height, y2 + pad_y),
                max(0, x1 - pad_x):min(width, x2 + pad_x),
            ].copy()
            detections.append(
                DetectedPlate(
                    bbox=(x1, y1, x2, y2),
                    confidence=float(score),
                    crop=crop,
                )
            )

        return detections
