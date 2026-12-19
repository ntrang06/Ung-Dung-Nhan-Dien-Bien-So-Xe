from dataclasses import dataclass
from pathlib import Path
from typing import Union

import cv2
import numpy as np
from ultralytics import YOLO

from app.core.config import settings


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
        self.model = YOLO(str(self.model_path))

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

            crop = frame[y1:y2, x1:x2].copy()
            detections.append(
                DetectedPlate(
                    bbox=(x1, y1, x2, y2),
                    confidence=float(score),
                    crop=crop,
                )
            )

        return detections