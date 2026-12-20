# Dataset biển số xe Việt Nam

## 1. Nguồn dữ liệu

- Tên: Vietnam license-plate.
- Nguồn: Roboflow Universe.
- Tác giả: Tran Ngoc Xuan Tin K15 HCM.
- Phiên bản: 1.
- Giấy phép: CC BY 4.0.
- Định dạng: YOLOv8 Object Detection.
- Số lượng: 1.005 ảnh.

Link: https://universe.roboflow.com/tran-ngoc-xuan-tin-k15-hcm-dpuid/vietnam-license-plate-h8t3n/dataset/1

## 2. Phân chia dữ liệu

| Tập dữ liệu | Số ảnh | Bounding box |
|---|---:|---:|
| Train | 704 | 705 |
| Validation | 200 | 200 |
| Test | 101 | 101 |
| Tổng cộng | 1.005 | 1.006 |

Giữ nguyên cách phân chia của dataset gốc.

## 3. Hướng dẫn chuẩn bị

1. Truy cập đường dẫn nguồn dữ liệu.
2. Tải dataset phiên bản 1 theo định dạng YOLOv8.
3. Giải nén vào thư mục dataset của dự án.
4. Chỉnh các đường dẫn trong data.yaml thành:
   - train: train/images
   - val: valid/images
   - test: test/images
5. Giữ nguyên nc: 1, names: ['plate'] và thông tin nguồn Roboflow.
6. Chạy python training/check_dataset.py để kiểm tra.

## 4. Kết quả kiểm tra

- Tổng số ảnh: 1.005.
- Tổng số file nhãn: 1.005.
- Tổng số bounding box: 1.006.
- Số nhãn trống: 0.
- Số lỗi định dạng: 0.
- Kiểm tra tự động: PASSED.
- Kiểm tra trực quan 9 ảnh mẫu thuộc ba tập dữ liệu: các bounding box bao đúng vùng biển số.

## 5. Huấn luyện mô hình

Sử dụng YOLOv8n với script training/train_model.py.

Thông số huấn luyện ban đầu:

- Epochs: 20.
- Image size: 640.
- Batch size: 16.
- Device: GPU CUDA nếu có, nếu không sử dụng CPU.

## 6. Quản lý dữ liệu

Dataset được lưu trên máy cá nhân và không đưa trực tiếp lên GitHub nhằm tránh làm tăng dung lượng repository. Các thành viên tải dữ liệu từ nguồn đã cung cấp và thực hiện theo hướng dẫn trên.

## 7. Kết quả chạy thử

- Thiết bị huấn luyện: CPU.
- Epochs: 1.
- Image size: 320.
- Batch size: 4.
- Tỷ lệ dữ liệu train sử dụng: 10%.
- Kết quả: Huấn luyện và validation thành công.
- Đã xuất best.pt và last.pt.

Đây là kiểm thử pipeline, chưa phải kết quả
huấn luyện chính thức.

Cài đặt thư viện bằng lệnh pip install ultralytics.
File training/data.example.yaml là cấu hình mẫu,
sao chép vào dataset/data.yaml trước khi huấn luyện.