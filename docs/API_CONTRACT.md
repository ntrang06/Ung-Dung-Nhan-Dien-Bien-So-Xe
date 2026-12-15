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

## 4. Recognition Sources

- image
- video
- camera

## 5. Video Processing Status

- pending
- processing
- completed
- failed

## 6. HTTP Status Codes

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

## 7. Data Conventions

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

## 8. Implementation Status

The health and database health endpoints are implemented.

Other endpoints are proposed contracts for upcoming
features and must be agreed upon by the team before
implementation.

Example responses contain illustrative data only.
