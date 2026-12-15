from fastapi.testclient import TestClient

from app.main import app


def test_root():
    with TestClient(app) as client:
        response = client.get("/")

        assert response.status_code == 200
        assert response.json()["message"] == (
            "Vehicle Plate Recognition API"
        )


def test_health():
    with TestClient(app) as client:
        response = client.get("/api/health")

        assert response.status_code == 200
        assert response.json()["status"] == "ok"


def test_database_health():
    with TestClient(app) as client:
        response = client.get("/api/health/database")

        assert response.status_code == 200
        assert response.json()["status"] == "ok"
        assert response.json()["database"] == "SQLite"