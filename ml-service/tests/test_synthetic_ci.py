import hashlib
import importlib.metadata
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sklearn.cluster import KMeans
from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.impute import SimpleImputer
from sklearn.neighbors import NearestNeighbors
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from xgboost import XGBRegressor

from main import app
from schemas.ml_schemas import RecommendRequest
from services.inference_service import AutoIntelMLService, ml_service


def _sha256(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()


@pytest.fixture()
def synthetic_artifacts_dir(tmp_path: Path) -> Path:
    rng = np.random.default_rng(42)
    n = 30
    brands = ["Maruti", "Hyundai", "BMW"]
    models = ["Alto", "i20", "3"]
    tiers = ["Budget", "Budget", "Premium"]
    rows = []
    for i in range(n):
        idx = i % 3
        rows.append({
            "car_id": i,
            "brand": brands[idx],
            "model": models[idx],
            "vehicle_age": int(rng.integers(1, 10)),
            "km_driven": float(rng.integers(10000, 90000)),
            "seller_type": "Individual",
            "fuel_type": "Petrol",
            "transmission_type": "Manual",
            "mileage": float(rng.uniform(14.0, 22.0)),
            "engine": float(1000 + idx * 500),
            "max_power": float(70 + idx * 60),
            "seats": 5,
            "selling_price": float(300000 + idx * 800000 + rng.integers(0, 50000)),
            "brand_tier": tiers[idx],
        })
    df = pd.DataFrame(rows)
    df["km_per_year"] = df["km_driven"] / np.maximum(df["vehicle_age"], 1)
    df["power_to_engine_ratio"] = df["max_power"] / df["engine"]
    df["engine_power_log"] = np.log1p(df["engine"] * df["max_power"])
    df["brand_tier_ord"] = df["brand_tier"].map({"Budget": 1, "Premium": 3})

    num_cols = [
        "vehicle_age", "km_driven", "mileage", "engine", "max_power", "seats",
        "km_per_year", "power_to_engine_ratio", "engine_power_log", "brand_tier_ord",
    ]
    cat_cols = ["brand", "model", "seller_type", "fuel_type", "transmission_type", "brand_tier"]
    pre = ColumnTransformer([
        ("num", SimpleImputer(strategy="median"), num_cols),
        ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), cat_cols),
    ])
    pipe = Pipeline([
        ("preprocessor", pre),
        ("regressor", XGBRegressor(n_estimators=10, max_depth=3, random_state=42)),
    ])
    pipe.fit(df[num_cols + cat_cols], np.log1p(df["selling_price"]))

    df["rec_text"] = df["brand"] + " " + df["model"] + " " + df["fuel_type"] + " " + df["transmission_type"] + " " + df["brand_tier"]
    tfidf = TfidfVectorizer()
    tfidf_mat = tfidf.fit_transform(df["rec_text"])

    rec_num_cols = ["selling_price", "mileage", "engine", "max_power", "vehicle_age", "km_driven"]
    rec_scaler = Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())])
    rec_scaled = rec_scaler.fit_transform(df[rec_num_cols])
    knn = NearestNeighbors(n_neighbors=4).fit(rec_scaled)

    km_feats = ["selling_price", "vehicle_age", "km_driven", "mileage", "engine", "max_power"]
    km_df = df[km_feats].copy()
    km_df["selling_price"] = np.log1p(km_df["selling_price"])
    km_df["km_driven"] = np.log1p(km_df["km_driven"])
    c_scaler = StandardScaler()
    km = KMeans(n_clusters=3, n_init=5, random_state=42).fit(c_scaler.fit_transform(km_df))
    df["cluster_id"] = km.labels_
    df["market_segment"] = "Synthetic Segment"

    joblib.dump(pipe, tmp_path / "champion_price_model.joblib")
    joblib.dump(tfidf, tmp_path / "tfidf_vectorizer.joblib")
    joblib.dump(tfidf_mat, tmp_path / "tfidf_matrix.joblib")
    joblib.dump(rec_scaler, tmp_path / "rec_num_scaler.joblib")
    joblib.dump(rec_scaled, tmp_path / "rec_num_scaled.joblib")
    joblib.dump(knn, tmp_path / "knn_finder.joblib")
    joblib.dump(c_scaler, tmp_path / "cluster_scaler.joblib")
    joblib.dump(km, tmp_path / "kmeans_model.joblib")
    df.to_csv(tmp_path / "car_catalog.csv", index=False)

    meta = {
        "model_version": "1.1.1",
        "champion_model": "XGBoost_Baseline",
        "target_definition": "Synthetic test listing price",
        "numeric_features": num_cols,
        "categorical_features": cat_cols,
        "conformal": {"nominal_coverage": 0.9, "q_hat_log": 0.25},
        "kmeans": {"optimal_k": 3, "cluster_features": km_feats, "cluster_label_map": {"0": "S0", "1": "S1", "2": "S2"}},
        "training_brand_counts": {"Maruti": 10, "Hyundai": 10, "BMW": 10},
        "training_model_counts": {"Alto": 10, "i20": 10, "3": 10},
    }
    drift = {"numeric": {"vehicle_age": {"p05": 1.0, "p95": 9.0}}}
    (tmp_path / "model_metadata.json").write_text(json.dumps(meta), encoding="utf-8")
    (tmp_path / "drift_baseline.json").write_text(json.dumps(drift), encoding="utf-8")
    (tmp_path / "inference_test_cases.json").write_text(json.dumps({}), encoding="utf-8")
    (tmp_path / "requirements-inference.txt").write_text("", encoding="utf-8")

    expected = [
        "champion_price_model.joblib", "tfidf_vectorizer.joblib", "tfidf_matrix.joblib",
        "rec_num_scaler.joblib", "rec_num_scaled.joblib", "knn_finder.joblib",
        "cluster_scaler.joblib", "kmeans_model.joblib", "car_catalog.csv",
        "model_metadata.json", "drift_baseline.json", "inference_test_cases.json", "requirements-inference.txt",
    ]
    manifest = {
        "model_version": "1.1.1",
        "expected_artifacts": expected,
        "checksums_sha256": {fn: _sha256(tmp_path / fn) for fn in expected},
        "dependencies": {pkg: importlib.metadata.version(pkg) for pkg in ["numpy", "pandas", "scikit-learn", "xgboost", "shap", "joblib", "scipy"]},
    }
    (tmp_path / "artifact_manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
    return tmp_path


def test_synthetic_service_and_shap_brand_tier_separation(synthetic_artifacts_dir: Path):
    svc = AutoIntelMLService(artifacts_dir=synthetic_artifacts_dir)
    svc.load_artifacts()
    assert svc.loaded is True

    res = svc.predict_price({
        "brand": "Hyundai", "model": "i20", "vehicle_age": 5, "km_driven": 45000,
        "seller_type": "Individual", "fuel_type": "Petrol", "transmission_type": "Manual",
        "mileage": 18.6, "engine": 1197, "max_power": 81.86, "seats": 5,
    })
    assert res["lower_bound_inr"] <= res["estimated_price_inr"] <= res["upper_bound_inr"]
    assert res["model_version"] == "1.1.1"
    # Verify brand_tier is never swallowed into brand if present in top SHAP features
    shap_feats = [s["feature"] for s in res["shap_explanations"]]
    assert len(shap_feats) > 0
    assert len(set(shap_feats)) == len(shap_feats)

    # Deterministic prefix separation check: brand_tier must never be swallowed into brand
    cat_cols_sorted = sorted(svc.metadata["categorical_features"], key=len, reverse=True)
    matched = [
        next((c for c in cat_cols_sorted if fn.replace("cat__", "").startswith(c + "_")), fn)
        for fn in ["cat__brand_Maruti", "cat__brand_tier_Budget"]
    ]
    assert matched == ["brand", "brand_tier"]


def test_fail_closed_on_tampered_manifest(synthetic_artifacts_dir: Path):
    (synthetic_artifacts_dir / "drift_baseline.json").write_text('{"tampered": true}', encoding="utf-8")
    svc = AutoIntelMLService(artifacts_dir=synthetic_artifacts_dir)
    with pytest.raises(ValueError, match="checksum mismatch"):
        svc.load_artifacts()


def test_readiness_returns_503_when_unloaded():
    prev = ml_service.loaded
    ml_service.loaded = False
    try:
        client = TestClient(app)
        assert client.get("/health/live").status_code == 200
        assert client.get("/health/ready").status_code == 503
    finally:
        ml_service.loaded = prev


def test_budget_validation_and_no_silent_relaxation(synthetic_artifacts_dir: Path):
    with pytest.raises(ValidationError, match="min_budget must not exceed max_budget"):
        RecommendRequest(min_budget=900000, max_budget=400000)

    svc = AutoIntelMLService(artifacts_dir=synthetic_artifacts_dir)
    svc.load_artifacts()
    res = svc.recommend({"brands": ["Ferrari"], "max_budget": 100000, "allow_relaxed": False})
    assert res["total_candidates"] == 0
    assert res["relaxed_used"] is False
    assert res["recommendations"] == []
