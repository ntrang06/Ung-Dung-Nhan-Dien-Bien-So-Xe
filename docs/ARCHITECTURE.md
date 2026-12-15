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

## 9. Implementation Status

This document describes the planned system architecture.

The project foundation, health endpoints, database connection
and CI infrastructure have been implemented.

Business features are under development.