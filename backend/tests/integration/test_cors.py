from fastapi.testclient import TestClient

from app.main import app


def test_frontend_origin_allowed():
    with TestClient(app) as client:
        response = client.get(
            "/api/health",
            headers={
                "Origin": "http://localhost:5173"
            }
        )

        assert response.status_code == 200

        assert response.headers.get(
            "access-control-allow-origin"
        ) == "http://localhost:5173"


def test_cors_preflight():
    with TestClient(app) as client:
        response = client.options(
            "/api/health",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "GET"
            }
        )

        assert response.status_code == 200


def test_unknown_origin_not_allowed():
    with TestClient(app) as client:
        response = client.get(
            "/api/health",
            headers={
                "Origin": "https://unknown.example"
            }
        )

        assert "access-control-allow-origin" not in response.headers