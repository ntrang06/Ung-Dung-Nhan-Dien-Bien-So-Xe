# HỆ THỐNG NHẬN DIỆN BIỂN SỐ XE

![CI](https://github.com/ntrang06/Ung-Dung-Nhan-Dien-Bien-So-Xe/actions/workflows/ci.yml/badge.svg)
![Python](https://img.shields.io/badge/Python-3.11-blue)
![Node.js](https://img.shields.io/badge/Node.js-26-green)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57)

## 1. Thông tin đồ án

- Học phần: Chuyên đề Hệ thống giao thông thông minh (ITS).
- Đề tài số 20: Xây dựng ứng dụng nhận diện biển số xe.
- Số lượng thành viên: 5.

## 2. Giới thiệu

Hệ thống được xây dựng nhằm hỗ trợ phát hiện và nhận diện
biển số xe Việt Nam từ hình ảnh, video và camera trực tiếp.

Ứng dụng kết hợp mô hình YOLO, công nghệ OCR và các kỹ thuật
xử lý hình ảnh để nhận diện ký tự biển số, lưu trữ kết quả
và hỗ trợ theo dõi, thống kê dữ liệu.

## 3. Chức năng dự kiến

- Trang tổng quan.
- Nhận diện biển số từ hình ảnh.
- Nhận diện biển số từ video.
- Nhận diện biển số qua camera trực tiếp.
- Quản lý lịch sử nhận diện.
- Thống kê kết quả nhận diện.

## 4. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | React, TypeScript, Vite |
| Giao diện | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLModel |
| Phát hiện biển số | YOLOv8n |
| Nhận dạng ký tự | PaddleOCR |
| Xử lý hình ảnh | OpenCV |
| Biểu đồ | Recharts |
| Kiểm thử | Pytest, Playwright, ESLint, Ruff |
| CI | GitHub Actions |
| Thiết kế giao diện | Figma |
| Quản lý mã nguồn | GitHub |

## 5. Yêu cầu môi trường

Cài đặt các công cụ sau trước khi chạy dự án:

- Python 3.11.x
- Node.js 26.x
- Git
- Visual Studio Code

## 6. Cài đặt dự án

### Bước 1: Clone repository

```powershell
git clone https://github.com/ntrang06/Ung-Dung-Nhan-Dien-Bien-So-Xe.git
cd Ung-Dung-Nhan-Dien-Bien-So-Xe
```

### Bước 2: Cài đặt môi trường

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup.ps1
```

Script sẽ thực hiện:

- Kiểm tra phiên bản Python và Node.js.
- Tạo môi trường ảo Python.
- Cài đặt thư viện Backend.
- Cài đặt thư viện Frontend.
- Khởi tạo các file cấu hình môi trường.

## 7. Khởi chạy dự án

### Cách 1: Sử dụng script tự động

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start.ps1
```

### Cách 2: Chạy thủ công

Terminal 1 - Backend:

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Terminal 2 - Frontend, bắt đầu từ thư mục gốc:

```powershell
cd frontend
npm.cmd run dev
```

### Địa chỉ truy cập

| Thành phần | Địa chỉ |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://127.0.0.1:8000 |
| Swagger | http://127.0.0.1:8000/docs |
| API Health | http://127.0.0.1:8000/api/health |
| Database Health | http://127.0.0.1:8000/api/health/database |

### Chạy demo bằng Docker

Cài và mở Docker Desktop, sau đó chạy ở thư mục gốc:

```powershell
docker compose up --build -d
```

Mở `http://localhost:5173/video` để thử giao diện video và
`http://localhost:8000/docs` để gọi API OCR với ảnh biển số đã cắt.
Compose dùng CPU và lưu dữ liệu/model cache trong `storage/`.
Nhận diện video cần weights YOLO tại `weights/plate_model.pt`. Nếu chưa có
weights của nhóm, có thể chạy `powershell -ExecutionPolicy Bypass -File
.\scripts\download-demo-weights.ps1` để tải checkpoint demo và xác minh
SHA-256. Checkpoint demo từ [Hugging Face](https://huggingface.co/joker5914/yolov8n-license-plate)
dùng license AGPL-3.0 và không được commit; thay bằng model đã huấn luyện cho
biển số Việt Nam khi nhóm có weights riêng.
Tắt demo bằng `docker compose down`.

### Lịch sử nhận diện

Mở [trang lịch sử](http://localhost:5173/history) để xem 87 bản ghi mẫu
trong khoảng 01–18/05/2026. Có thể tìm một phần biển số, có hoặc không
có dấu phân cách. Chọn khoảng ngày, chọn nguồn rồi nhấn **Lọc**.
Nhấn lại nguồn đang chọn để bỏ chọn hoặc dùng **Đặt lại** để xem tất cả.
**Xuất CSV** tải toàn bộ kết quả đã lọc trên mọi trang.

Ảnh xe là ảnh minh họa. Thao tác xóa chỉ áp dụng cho danh sách mẫu
và được đặt lại khi tải lại trang. Backend tự tạo bảng
`recognition_records` trong `storage/plates.db` khi khởi động.
Dữ liệu mẫu không được ghi vào SQLite. Xem [cấu trúc bảng và schema](docs/ARCHITECTURE.md#9-recognition-history).

## 8. Kiểm thử

Chạy lệnh sau tại thư mục gốc:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
```

Hệ thống CI tự động kiểm tra:

- Frontend CI.
- Backend CI.
- Security CI.
- Integration and E2E CI.
- AI Recognition CI.

Kiểm thử chức năng AI sẽ được kích hoạt sau khi
mô hình, thư viện và bài kiểm thử được bổ sung.

## 9. Cấu trúc dự án

```text
Ung-Dung-Nhan-Dien-Bien-So-Xe/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── ruff.toml
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
├── dataset/
├── docs/
├── scripts/
│   ├── setup.ps1
│   ├── start.ps1
│   └── test.ps1
├── storage/
├── tests/
│   └── e2e/
├── training/
├── weights/
├── .editorconfig
├── .env.example
├── .gitignore
├── .nvmrc
├── .python-version
└── README.md
```

## 10. Tài liệu dự án

- [Kiến trúc hệ thống](docs/ARCHITECTURE.md)
- [Đặc tả API](docs/API_CONTRACT.md)
- [Quy định phát triển](docs/CONTRIBUTING.md)
- [Tài liệu chung](docs/README.md)

## 11. Quy trình làm việc nhóm

Mỗi thành viên lập trình trên nhánh riêng, kiểm thử
chức năng trước khi commit và tạo Pull Request.

Không đưa trực tiếp mã nguồn chưa kiểm thử vào main.

## 12. Trạng thái dự án

Dự án đang trong quá trình phát triển.

Đã hoàn thành nền tảng Frontend, Backend, bảng lưu bản ghi nhận diện
trong SQLite, giao diện lịch sử với dữ liệu mẫu, cấu hình môi trường
và hệ thống kiểm thử tự động.

Các chức năng nhận diện biển số xe đang được triển khai
theo phân công của nhóm.
