from pathlib import Path
import torch
from ultralytics import YOLO


def main() -> None:
    project_root = Path(__file__).resolve().parents[1]
    data_yaml = project_root / "dataset" / "data.yaml"
    if not data_yaml.exists():
        raise FileNotFoundError(f"Không tìm thấy file cấu hình dataset: {data_yaml}")

    # Ưu tiên GPU CUDA nếu có, không thì chạy CPU
    device = 0 if torch.cuda.is_available() else "cpu"
    print(f"Device: {device} | Dataset: {data_yaml}")

    model = YOLO("yolov8n.pt")

    results = model.train(
        data=str(data_yaml),
        epochs=20,
        imgsz=640,
        batch=16,
        device=device,
        project=str(project_root / "training" / "runs"),
        name="vn_lp_v1_init",
        exist_ok=True,
        patience=10,
        seed=42,
    )

    best_weight = Path(results.save_dir) / "weights" / "best.pt"
    print(f"Hoàn tất huấn luyện. Best weight: {best_weight}")


if __name__ == "__main__":
    main()