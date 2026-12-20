import os
from pathlib import Path

import cv2
import numpy as np
import pytest

from app.ai.preprocessing import preprocess_image


def test_preprocess_image():
    image = np.zeros((100, 150, 3), dtype=np.uint8)
    result = preprocess_image(image)
    assert result.shape == (100, 150)
    assert result.dtype == np.uint8


def test_preprocess_steps_and_preserves_input():
    rng = np.random.default_rng(42)
    image = rng.integers(0, 256, (80, 120, 3), dtype=np.uint8)
    original = image.copy()
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    denoised = cv2.GaussianBlur(gray, (3, 3), 0)
    expected = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(denoised)

    result = preprocess_image(image)

    np.testing.assert_array_equal(result, expected)
    np.testing.assert_array_equal(image, original)


@pytest.mark.parametrize(
    "image",
    [
        None,
        np.empty((0, 0, 3), dtype=np.uint8),
        np.zeros((10, 10), dtype=np.uint8),
        np.zeros((10, 10, 4), dtype=np.uint8),
        np.zeros((10, 10, 3), dtype=np.float32),
    ],
)
def test_invalid_image(image):
    with pytest.raises(ValueError, match="uint8 BGR"):
        preprocess_image(image)




def test_preprocess_external_plate():
    sample = os.environ.get("PLATE_TEST_IMAGE")
    if not sample:
        pytest.skip("Chưa cung cấp ảnh qua PLATE_TEST_IMAGE")
    image = cv2.imdecode(np.fromfile(str(Path(sample)), dtype=np.uint8), cv2.IMREAD_COLOR)
    assert image is not None, f"Không đọc được {sample}"

    result = preprocess_image(image)

    assert result.shape == image.shape[:2]
    assert result.dtype == np.uint8
    # Biển mẫu vốn tương phản cao nên không so sánh độ lệch chuẩn với ảnh gốc;
    # chỉ kiểm tra kết quả không bị phẳng (chữ vẫn tách khỏi nền).
    assert result.std() > 30



FIXTURE_DIR = Path(__file__).resolve().parent / "images"


@pytest.mark.parametrize("filename", ["plate_01.jpg", "plate_02.jpg", "plate_03.jpg"])
def test_plate_photo_fixture(filename):
    path = FIXTURE_DIR / "plate" / filename
    image = cv2.imdecode(np.fromfile(str(path), dtype=np.uint8), cv2.IMREAD_COLOR)
    assert image is not None, f"Không đọc được {path}"
    result = preprocess_image(image)
    assert result.shape == image.shape[:2]
    assert result.dtype == np.uint8
    assert result.std() > 0
