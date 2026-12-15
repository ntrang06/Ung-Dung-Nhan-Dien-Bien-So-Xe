# AI Recognition Tests

## Dependencies

Create backend/requirements-ai.txt when the AI module
is implemented.

## Required tests

- License plate detection with YOLO.
- OCR character recognition.
- Image preprocessing.
- Single-line license plates.
- Two-line license plates.
- Multiple license plates.
- Images without license plates.
- Low-light and tilted images.
- Duplicate recognition prevention.
- Invalid input handling.
- Video frame processing.

## Test requirements

- Use independent test images.
- Do not use training images as test data.
- Document model weights and dataset sources.
- Keep private vehicle information out of GitHub.
- Report detection and OCR accuracy separately.

GitHub Actions automatically enables functional AI
tests when requirements-ai.txt is added.