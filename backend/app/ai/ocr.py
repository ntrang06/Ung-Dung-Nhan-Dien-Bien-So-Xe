"""PaddleOCR adapter and preprocessing for cropped license plate images."""

from functools import lru_cache
import os
import re

import cv2
import numpy as np

from app.core.config import BASE_DIR, settings

os.environ.setdefault("PADDLE_PDX_CACHE_HOME", str(BASE_DIR / "storage" / "paddlex"))


class OCRUnavailableError(RuntimeError):
    """Raised when PaddleOCR is unavailable."""


def combine_two_line_candidates(
    upper_candidates: list[tuple[str, float]],
    lower_candidates: list[tuple[str, float]],
) -> dict[str, str | float | bool] | None:
    """Join only plausible plate rows and reject crops that merged both rows."""
    upper_rows = []
    for text, confidence in upper_candidates:
        normalized = re.sub(r"[^A-Z0-9]", "", text.upper())
        if re.fullmatch(r"\d{2}[A-Z0-9]{1,2}", normalized):
            upper_rows.append((normalized, confidence))
    lower_rows = []
    for text, confidence in lower_candidates:
        digits = re.sub(r"\D", "", text)
        if 4 <= len(digits) <= 6:
            lower_rows.append((digits, confidence))
    if not upper_rows and not lower_rows:
        return None
    if not upper_rows or not lower_rows:
        row, score = max(upper_rows or lower_rows, key=lambda item: item[1])
        return {"text": row, "confidence": min(0.45, score * 0.5), "is_complete": False}
    top, top_score = max(upper_rows, key=lambda item: item[1])
    five_digits = [row for row in lower_rows if len(row[0]) == 5]
    bottom, bottom_score = max(five_digits or lower_rows, key=lambda item: item[1])
    return {
        "text": f"{top} {bottom}",
        "confidence": min(0.95, (top_score + bottom_score) * 0.425),
        "is_complete": True,
    }


def enhance_plate_image(image: np.ndarray) -> np.ndarray:
    """Upscale a crop and gently improve local contrast and sharpness."""
    height, width = image.shape[:2]
    if not height or not width:
        return image
    scale = min(4.0, max(2.0, 128.0 / height))
    enlarged = cv2.resize(
        image, (max(1, round(width * scale)), max(1, round(height * scale))),
        interpolation=cv2.INTER_CUBIC,
    )
    lab = cv2.cvtColor(enlarged, cv2.COLOR_BGR2LAB)
    lightness, a_channel, b_channel = cv2.split(lab)
    lightness = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(8, 8)).apply(lightness)
    contrast = cv2.cvtColor(cv2.merge((lightness, a_channel, b_channel)), cv2.COLOR_LAB2BGR)
    softened = cv2.GaussianBlur(contrast, (0, 0), sigmaX=1.0)
    return cv2.addWeighted(contrast, 1.35, softened, -0.35, 0)


@lru_cache(maxsize=1)
def _get_ocr():
    try:
        from paddleocr import PaddleOCR
    except ImportError as exc:
        raise OCRUnavailableError("PaddleOCR is not installed.") from exc
    try:
        return PaddleOCR(
            lang=settings.OCR_LANGUAGE,
            device=settings.AI_DEVICE,
            use_doc_orientation_classify=False,
            use_doc_unwarping=False,
            use_textline_orientation=False,
            enable_mkldnn=False,
        )
    except Exception as exc:
        raise OCRUnavailableError("PaddleOCR could not be initialized.") from exc


def recognize_plate(cropped_image: np.ndarray) -> dict[str, str | float | bool]:
    """Read a plate crop, including two-line motorcycle plate layouts."""
    if not isinstance(cropped_image, np.ndarray) or cropped_image.size == 0:
        raise ValueError("A non-empty cropped plate image is required.")
    def read_lines(image: np.ndarray) -> dict[str, str | float]:
        predictions = _get_ocr().predict(enhance_plate_image(image))
        if not predictions:
            return {"text": "", "confidence": 0.0}
        payload = predictions[0].json if hasattr(predictions[0], "json") else predictions[0]
        if callable(payload):
            payload = payload()
        if isinstance(payload, dict) and "res" in payload:
            payload = payload["res"]
        texts = payload.get("rec_texts", []) if isinstance(payload, dict) else []
        scores = payload.get("rec_scores", []) if isinstance(payload, dict) else []
        recognized = [
            (str(text).strip(), float(scores[index]) if index < len(scores) else 0.0)
            for index, text in enumerate(texts) if str(text).strip()
        ]
        if not recognized:
            return {"text": "", "confidence": 0.0}
        return {
            "text": "".join(text for text, _ in recognized),
            "confidence": sum(score for _, score in recognized) / len(recognized),
        }

    height, width = cropped_image.shape[:2]
    if width / max(1, height) > 1.6:
        result = read_lines(cropped_image)
        compact = re.sub(r"[^A-Z0-9]", "", str(result["text"]).upper())
        result["is_complete"] = bool(re.fullmatch(r"\d{2}[A-Z]{1,2}\d{4,6}", compact))
        result["confidence"] = min(0.95, float(result["confidence"]) * 0.85)
        if not result["is_complete"]:
            result["confidence"] = min(float(result["confidence"]), 0.45)
        return result

    # Non-overlapping crops prevent a full-plate read from being joined twice.
    upper_images = [cropped_image[:round(height * edge), :] for edge in (0.48, 0.54)]
    lower_images = [cropped_image[round(height * edge):, :] for edge in (0.52, 0.46)]
    upper_candidates = [read_lines(image) for image in upper_images]
    lower_candidates = [read_lines(image) for image in lower_images]
    combined = combine_two_line_candidates(
        [(str(item["text"]), float(item["confidence"])) for item in upper_candidates],
        [(str(item["text"]), float(item["confidence"])) for item in lower_candidates],
    )
    if combined:
        return combined
    fallback = read_lines(cropped_image)
    fallback["confidence"] = min(0.65, float(fallback["confidence"]) * 0.65)
    fallback["is_complete"] = False
    return fallback
