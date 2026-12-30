from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)
ARTIFACTS_DIR = Path(__file__).resolve().parent.parent / "artifacts"
HAS_MODEL_ARTIFACTS = (ARTIFACTS_DIR / "champion_price_model.joblib").exists()


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert "status" in body
    assert "artifacts_loaded" in body


def test_predict_validation_error():
    res = client.post("/predict", json={"brand": "Hyundai", "vehicle_age": -1})
    assert res.status_code == 422


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_metadata_and_segments():
    meta = client.get("/metadata")
    assert meta.status_code == 200
    m = meta.json()
    assert "champion_model" in m
    assert "conformal" in m
    assert "brand_options" in m

    seg = client.get("/segments")
    assert seg.status_code == 200
    s = seg.json()
    assert s["optimal_k"] >= 2
    assert len(s["segments"]) == s["optimal_k"]


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_predict_price_and_conformal_bounds():
    payload = {
        "brand": "Hyundai",
        "model": "i20",
        "vehicle_age": 5,
        "km_driven": 45000,
        "seller_type": "Individual",
        "fuel_type": "Petrol",
        "transmission_type": "Manual",
        "mileage": 18.6,
        "engine": 1197,
        "max_power": 81.86,
        "seats": 5,
    }
    res = client.post("/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["lower_bound_inr"] <= data["estimated_price_inr"] <= data["upper_bound_inr"]
    assert data["nominal_coverage"] == 0.9
    assert len(data["shap_explanations"]) > 0
    assert data["market_segment"] != ""


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_recommend_respects_mandatory_budget():
    payload = {
        "min_budget": 350000,
        "max_budget": 650000,
        "fuel_type": "Petrol",
        "transmission_type": "Manual",
        "top_k": 5,
    }
    res = client.post("/recommend", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data["recommendations"]) > 0
    for car in data["recommendations"]:
        assert 350000 <= car["selling_price"] <= 650000
        assert car["fuel_type"] == "Petrol"
        assert car["transmission_type"] == "Manual"
        assert car["budget_compatible"] is True


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_similar_cars_knn():
    res = client.post("/similar", json={"car_id": 0, "top_k": 4})
    assert res.status_code == 200
    data = res.json()
    assert len(data["similar_cars"]) == 4
    assert all(c["car_id"] != 0 for c in data["similar_cars"])
