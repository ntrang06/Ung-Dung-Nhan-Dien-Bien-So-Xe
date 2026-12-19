# Kiểm thử tiền xử lý

- images/plate/: ảnh biển số chụp thật
- results/plate/: ảnh so sánh từng bước và kết quả.
- test_preprocessing.py: kiểm thử tự động với ảnh NumPy và ảnh thật.

Chạy từ backend: python -m pytest tests/ai/test_preprocessing -v

## Nguồn ảnh

- `plate_01.jpg` — Dickelbers, [Vietnam license plate 06](https://commons.wikimedia.org/wiki/File:Vietnam_license_plate_06.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã giảm kích thước và lưu JPEG.
- `plate_02.jpg` — Dickelbers, [Vietnam license plate](https://commons.wikimedia.org/wiki/File:Vietnam_license_plate.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Đã giảm kích thước và lưu JPEG.
- `plate_03.jpg` — Bún bòa, [Vietnamese license plate from Lạng Sơn](https://commons.wikimedia.org/wiki/File:Vietnamese_license_plate_from_L%E1%BA%A1ng_S%C6%A1n.jpg), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Đã cắt vùng biển số và giảm kích thước.

Ảnh kết quả và ảnh so sánh trong `results/plate/` được tạo bằng chuyển xám, Gaussian 3×3 và CLAHE, chia sẻ theo CC BY-SA 4.0.
