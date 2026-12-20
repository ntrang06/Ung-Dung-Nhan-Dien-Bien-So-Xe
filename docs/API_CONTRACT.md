# API Contract

## 1. Base URL

http://127.0.0.1:8000

Swagger: http://127.0.0.1:8000/docs

## 2. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Check backend status |
| GET | /api/health/database | Check database connection |
| POST | /api/recognition/image | Recognize license plates from images |
| POST | /api/recognition/ocr | Read text from an already-cropped plate image |
| POST | /api/recognition/video | Upload and process video |
| POST | /api/recognition/frame | Recognize camera frames |
| GET | /api/recognition/jobs/{id} | Check video processing status |
| GET | /api/history | Get recognition history |
| GET | /api/history/{id} | Get recognition details |
| DELETE | /api/history/{id} | Delete recognition record |
| GET | /api/statistics | Get recognition statistics |

## 3. Image Recognition

Endpoint: POST /api/recognition/image

Content-Type: multipart/form-data

Field: file

Response example:

```json
{
  "success": true,
  "source": "image",
  "processing_time_ms": 350,
  "results": [
    {
      "plate_number": "51K12345",
      "display_plate": "51K-123.45",
      "detection_confidence": 0.98,
      "ocr_confidence": 0.96,
      "bounding_box": [100, 120, 300, 220],
      "image_url": "/media/example.jpg"
    }
  ]
}
```

## 4. OCR on a Cropped Plate

Endpoint: `POST /api/recognition/ocr`

Content-Type: `multipart/form-data`; file field: `file` (image, up to the
configured image upload limit).

Response:

```json
{
  "success": true,
  "text": "51K12345",
  "confidence": 0.96
}
```

Confidence ranges from 0 to 1. An image with no recognized text returns an
empty `text` and `confidence: 0`. The video pipeline uses these same fields.

## 5. Video Recognition Jobs

`POST /api/recognition/video` accepts `multipart/form-data` with the `file`
field and returns HTTP 202 with `job_id`, `status`, `progress` and `results`.
Poll `GET /api/recognition/jobs/{job_id}` for progress. A completed job returns
plate number, detector confidence, OCR confidence, bounding box and video time
for each unique plate observation. Each result also includes `plate_image`, a
JPEG data URI containing the cropped plate image, for display in the results
list. Unsupported files return 415 and oversized uploads return 413.

## 6. Recognition Sources

- image
- video
- camera

## 7. Video Processing Status

- pending
- processing
- completed
- failed

## 8. HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 202 | Processing accepted |
| 400 | Invalid input |
| 404 | Resource not found |
| 413 | File too large |
| 415 | Unsupported file format |
| 422 | Validation error |
| 500 | Internal server error |
| 503 | Recognition model unavailable |

## 9. Data Conventions

- JSON is the default response format.
- File uploads use multipart/form-data.
- Field names use snake_case.
- Confidence values range from 0 to 1.
- Bounding boxes use [x1, y1, x2, y2].
- Processing time is measured in milliseconds.
- Timestamps use ISO 8601.
- Plate numbers are normalized before storage.
- Images without detected plates return an empty results array.
- Duplicate recognition records must be controlled.
- AI models must not be required for health endpoints.

## 10. Implementation Status

Health, database health, cropped-plate OCR and video-job endpoints are
implemented. Video recognition requires the trained YOLO model at
`weights/plate_model.pt` (or the configured `YOLO_MODEL_PATH`).

Image, camera, history and statistics endpoints remain proposed contracts.

Example responses contain illustrative data only.
