"""Tiền xử lý ảnh biển số dùng chung cho pipeline nhận diện."""

import cv2
import numpy as np


def preprocess_image(image: np.ndarray) -> np.ndarray:
    """Nhận ảnh BGR uint8 (H, W, 3), trả ảnh xám uint8 (H, W).

    Ảnh đầu vào là vùng biển số đã cắt. Hàm không sửa ảnh gốc.
    Raises:
        ValueError: Nếu ảnh rỗng hoặc sai kiểu, kích thước.
    """
    if (
        not isinstance(image, np.ndarray)
        or image.size == 0
        or image.ndim != 3
        or image.shape[2] != 3
        or image.dtype != np.uint8
    ):
        raise ValueError("Expected a nonempty uint8 BGR image with shape (H, W, 3)")

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    denoised = cv2.GaussianBlur(gray, (3, 3), 0)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    result = clahe.apply(denoised)
    return result
