from pathlib import Path
from math import isfinite

ROOT = Path(__file__).resolve().parents[1] / "dataset"
errors = []

for split in ("train", "valid", "test"):
    images = {
        p.stem for p in (ROOT / split / "images").iterdir()
        if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp"}
    }

    labels = {
        p.stem: p for p in (ROOT / split / "labels").glob("*.txt")
    }

    boxes = 0
    empty = 0

    for name in images - labels.keys():
        errors.append(f"{split}: Missing label {name}")

    for name in labels.keys() - images:
        errors.append(f"{split}: Missing image {name}")

    for label in labels.values():
        lines = label.read_text(encoding="utf-8").splitlines()
        if not any(line.strip() for line in lines):
            empty += 1

        for line in lines:
            if not line.strip():
                continue

            try:
                cls, x, y, w, h = map(float, line.split())

                if (
                    cls != 0
                    or not all(isfinite(v) for v in (x, y, w, h))
                    or not (0 <= x <= 1 and 0 <= y <= 1)
                    or not (0 < w <= 1 and 0 < h <= 1)
                    or x - w / 2 < -0.0001
                    or y - h / 2 < -0.0001
                    or x + w / 2 > 1.0001
                    or y + h / 2 > 1.0001
                ):
                    raise ValueError("Invalid bounding box")

                boxes += 1

            except ValueError:
                errors.append(f"{split}: Invalid label {label.name}")

    print(f"\n=== {split.upper()} ===")
    print(f"Images: {len(images)}")
    print(f"Labels: {len(labels)}")
    print(f"Bounding boxes: {boxes}")
    print(f"Empty labels: {empty}")

print(f"\nTotal errors: {len(errors)}")

for error in errors[:20]:
    print(error)

if errors:
    raise SystemExit(1)

print("Dataset validation: PASSED")