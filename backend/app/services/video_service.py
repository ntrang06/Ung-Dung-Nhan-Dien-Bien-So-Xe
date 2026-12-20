"""One-frame-per-second YOLO and OCR pipeline for uploaded videos."""

from collections.abc import Callable
import base64
from pathlib import Path
import re

import cv2

from app.ai.detector import detect_plates
from app.ai.ocr import enhance_plate_image, recognize_plate


def process_video(path: Path, update_progress: Callable[[int], None]) -> list[dict[str, object]]:
    capture = cv2.VideoCapture(str(path))
    if not capture.isOpened():
        raise ValueError("Video cannot be opened or its format is unsupported.")
    fps = capture.get(cv2.CAP_PROP_FPS) or 25.0
    frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
    frame_step = max(1, round(fps))
    results: list[dict[str, object]] = []
    last_seen: dict[str, float] = {}
    frame_index = 0
    try:
        while True:
            ok, frame = capture.read()
            if not ok:
                break
            if frame_index % frame_step == 0:
                timestamp = frame_index / fps
                for detection in detect_plates(frame):
                    ocr = recognize_plate(detection["crop"])
                    plate = str(ocr["text"]).strip().upper()
                    plate_key = re.sub(r"[^A-Z0-9]", "", plate)
                    if not plate_key or timestamp - last_seen.get(plate_key, -float("inf")) < 2.0:
                        continue
                    last_seen[plate_key] = timestamp
                    crop = enhance_plate_image(detection["crop"])
                    encoded, image_buffer = cv2.imencode(".jpg", crop, [cv2.IMWRITE_JPEG_QUALITY, 95])
                    if not encoded:
                        continue
                    results.append({
                        "plate_number": plate,
                        "detection_confidence": detection["confidence"],
                        "ocr_confidence": ocr["confidence"],
                        "is_complete": ocr.get("is_complete", True),
                        "bounding_box": detection["bounding_box"],
                        "timestamp": timestamp,
                        "plate_image": "data:image/jpeg;base64," + base64.b64encode(image_buffer).decode("ascii"),
                    })
            frame_index += 1
            if frame_count > 0:
                update_progress(min(99, round(frame_index * 100 / frame_count)))
    finally:
        capture.release()
    update_progress(100)
    return results
