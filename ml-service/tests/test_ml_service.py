import json
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)
ARTIFACTS_DIR = Path(__file__).resolve().parent.parent / "artifacts"
HAS_MODEL_ARTIFACTS = (ARTIFACTS_DIR / "champion_price_model.joblib").exists()


def test_health_endpoints():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert "status" in body
    assert "artifacts_loaded" in body
    assert client.get("/health/live").status_code == 200


def test_recommend_rejects_inverted_budget():
    res = client.post("/recommend", json={"min_budget": 900000, "max_budget": 400000})
    assert res.status_code == 422


def test_predict_validation_error():
    res = client.post("/predict", json={"brand": "Hyundai", "vehicle_age": -1})
    assert res.status_code == 422


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_metadata_and_segments():
    meta = client.get("/metadata")
    assert meta.status_code == 200
    m = meta.json()
    assert m["model_version"] == "1.1.1"
    assert m["champion_model"] == "XGBoost_Baseline"
    for cfg in ["RandomForest_Baseline", "RandomForest_Tuned", "XGBoost_Baseline", "XGBoost_Tuned"]:
        assert cfg in m["validation_comparison"]

    seg = client.get("/segments")
    assert seg.status_code == 200
    s = seg.json()
    assert s["optimal_k"] == 3
    assert len(s["segments"]) == 3


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_v111_hyundai_i20_parity():
    ref = json.loads((ARTIFACTS_DIR / "inference_test_cases.json").read_text(encoding="utf-8"))["price_prediction"]
    res = client.post("/predict", json=ref["input"])
    assert res.status_code == 200
    data = res.json()
    assert data["model_version"] == "1.1.1"
    assert data["champion_model"] == "XGBoost_Baseline"
    assert abs(data["estimated_price_inr"] - ref["expected_point_inr"]) < 1.0
    assert abs(data["lower_bound_inr"] - ref["expected_lower_inr"]) < 1.0
    assert abs(data["upper_bound_inr"] - ref["expected_upper_inr"]) < 1.0
    assert data["lower_bound_inr"] <= data["estimated_price_inr"] <= data["upper_bound_inr"]
    assert data["nominal_coverage"] == 0.9
    assert len(data["shap_explanations"]) > 0
    assert "(estimated from predicted price)" in data["market_segment"]


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_rare_brand_and_ood_warnings():
    payload = {
        "brand": "Ferrari",
        "model": "GTC4Lusso",
        "vehicle_age": 3,
        "km_driven": 3800,
        "seller_type": "Dealer",
        "fuel_type": "Petrol",
        "transmission_type": "Automatic",
        "mileage": 9.0,
        "engine": 6262,
        "max_power": 680.0,
        "seats": 4,
    }
    res = client.post("/predict", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["support_level"] in ("low_ood", "moderate")
    assert len(data["drift_warnings"]) > 0


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_v111_recommendation_parity_and_constraints():
    ref = json.loads((ARTIFACTS_DIR / "inference_test_cases.json").read_text(encoding="utf-8"))["recommendation"]
    payload = {**ref["input"], "top_k": 5, "diversify": False}
    res = client.post("/recommend", json=payload)
    assert res.status_code == 200
    data = res.json()
    got_ids = [c["car_id"] for c in data["recommendations"]]
    scores = [c["match_score"] for c in data["recommendations"]]
    assert set(got_ids) == set(ref["expected_top_car_ids"])
    assert scores == sorted(scores, reverse=True)
    for car in data["recommendations"]:
        assert 400000 <= car["selling_price"] <= 700000
        assert car["fuel_type"] == "Petrol"
        assert car["transmission_type"] == "Manual"
        assert car["vehicle_age"] <= 6
        assert car["budget_compatible"] is True


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_diversity_reranking_and_sorting():
    payload = {
        "min_budget": 400000,
        "max_budget": 700000,
        "fuel_type": "Petrol",
        "transmission_type": "Manual",
        "max_age": 6,
        "top_k": 10,
        "diversify": True,
        "max_per_model": 2,
        "sort_by": "price_asc",
    }
    res = client.post("/recommend", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["diversity_applied"] is True
    assert data["unique_models_returned"] >= 5
    assert "Historical CarDekho" in data["listing_notice"]
    counts = {}
    prices = []
    for c in data["recommendations"]:
        k = (c["brand"], c["model"])
        counts[k] = counts.get(k, 0) + 1
        assert counts[k] <= 2
        assert c["score_explanation"] != ""
        prices.append(c["selling_price"])
    assert prices == sorted(prices)


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_no_result_recommendation_graceful():
    res = client.post("/recommend", json={"brands": ["Ferrari"], "max_budget": 500000, "top_k": 10})
    assert res.status_code == 200
    data = res.json()
    assert data["total_candidates"] == 0
    assert data["recommendations"] == []


@pytest.mark.skipif(not HAS_MODEL_ARTIFACTS, reason="Serialized .joblib artifacts are gitignored in CI")
def test_similar_cars_knn():
    res = client.post("/similar", json={"car_id": 0, "top_k": 4})
    assert res.status_code == 200
    data = res.json()
    assert len(data["similar_cars"]) == 4
    assert all(c["car_id"] != 0 for c in data["similar_cars"])
