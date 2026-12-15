# System Architecture

## 1. Overview

The system uses a client-server architecture to detect
and recognize Vietnamese vehicle license plates from
images, videos and live camera streams.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLModel |
| Object Detection | YOLOv8n |
| OCR | PaddleOCR |
| Image Processing | OpenCV |
| Charts | Recharts |
| Testing | Pytest, Playwright, Ruff, ESLint |
| CI | GitHub Actions |

## 3. System Architecture

```mermaid
flowchart TD
    A[Frontend - React TypeScript]
    B[Backend - FastAPI]
    C[Recognition Services]
    D[YOLO Detection]
    E[OpenCV Preprocessing]
    F[PaddleOCR]
    G[Plate Validation]
    H[SQLite Database]
    I[Image Storage]

    A <-->|REST API| B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> C
    C --> H
    C --> I
    B --> H
```

## 4. Recognition Pipeline

1. Receive an image or video frame.
2. Validate the input.
3. Detect license plate regions using YOLO.
4. Crop detected license plate regions.
5. Preprocess images using OpenCV.
6. Recognize characters using PaddleOCR.
7. Normalize and validate license plate numbers.
8. Check for duplicate recognition records.
9. Store valid recognition results.
10. Return results to the frontend.

## 5. Frontend Modules

- Dashboard
- Image Recognition
- Video Recognition
- Camera Recognition
- Recognition History
- Statistics

## 6. Backend Modules

### API

Handles HTTP requests and responses.

### AI

Handles object detection, OCR, image preprocessing
and license plate validation.

### Services

Coordinates recognition workflows for images,
videos and camera frames.

### Database

Manages database connections and sessions.

### Models

Defines database entities.

### Schemas

Defines API request and response structures.

### Core

Manages application configuration and environment variables.

## 7. Storage

- dataset/: Training and evaluation datasets.
- weights/: AI model weights.
- storage/: SQLite database and captured images.
- training/: Model training scripts.

Datasets, model weights and generated data are excluded
from normal Git tracking.

## 8. Design Principles

- Separate frontend, backend, AI and database responsibilities.
- Reuse recognition logic across different input sources.
- Avoid loading AI models for unrelated health checks.
- Use consistent API request and response formats.
- Prevent unnecessary duplicate records.
- Protect private vehicle information.
- Maintain independent training and evaluation datasets.

## 9. Recognition history

FastAPI calls `init_db()` during startup. The registered SQLModel table
`recognition_records` is created if missing in the SQLite file selected by
`DATABASE_PATH` (default `storage/plates.db`). Startup does not insert
sample data, recreate existing tables or migrate older schemas.

| Column | SQLite type | Rules |
|---|---|---|
| id | INTEGER | Generated primary key. The UI adds the ND- prefix. |
| plate_number | VARCHAR(20) | Indexed uppercase letters and digits, without separators. |
| source | VARCHAR(6) | Indexed. One of image, video or camera. |
| confidence | FLOAT | From 0 to 1 inclusive. |
| recognized_at | DATETIME | Indexed UTC instant, defaults to the current time. |
| image_path | VARCHAR(512) | Path to the vehicle image. The image stays outside SQLite. |

All columns are required in storage. Multiple captures of one plate can
occur at different times. The plate index is therefore non-unique.

Use `RecognitionCreate` in `app.schemas.recognition` for incoming data.
Supply ISO 8601 timestamps with a timezone when overriding the default.
For example, `2026-05-18T14:32:08+07:00` represents `2026-05-18T07:32:08Z`.
Validate before writing through a SQLModel session.

```python
from app.models.recognition import RecognitionRecord
from app.schemas.recognition import RecognitionCreate, RecognitionRead

data = RecognitionCreate.model_validate(payload)
record = RecognitionRecord.model_validate(data)
session.add(record)
session.commit()
session.refresh(record)
result = RecognitionRead.model_validate(record)
```

The React page at `/history` uses in-memory examples from
`frontend/src/data/history.ts` with the matching TypeScript definitions in
`frontend/src/types/recognition.ts`. It formats dates in Asia/Ho_Chi_Minh,
filters both endpoints of a date range inclusively and exports all matching
rows. The history API endpoints in the contract are still planned.

## 10. Implementation Status

This document describes the planned system architecture.

The project foundation, health endpoints, recognition table and schemas,
mock history page and CI infrastructure have been implemented.

Business features are under development.