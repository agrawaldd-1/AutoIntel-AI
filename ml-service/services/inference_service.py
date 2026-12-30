import json
import os
import time
from pathlib import Path
from typing import Dict, Any, List

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.metrics.pairwise import cosine_similarity

BRAND_TIER_MAP = {
    'maruti': 'Budget', 'hyundai': 'Budget', 'tata': 'Budget', 'renault': 'Budget',
    'datsun': 'Budget', 'nissan': 'Budget', 'chevrolet': 'Budget', 'fiat': 'Budget',
    'honda': 'Mid-Range', 'volkswagen': 'Mid-Range', 'skoda': 'Mid-Range', 'toyota': 'Mid-Range',
    'kia': 'Mid-Range', 'mg': 'Mid-Range', 'jeep': 'Mid-Range', 'ford': 'Mid-Range',
    'mahindra': 'Mid-Range', 'isuzu': 'Mid-Range', 'mitsubishi': 'Mid-Range', 'force': 'Mid-Range',
    'bmw': 'Premium', 'audi': 'Premium', 'mercedes-benz': 'Premium', 'volvo': 'Premium',
    'jaguar': 'Premium', 'lexus': 'Premium', 'mini': 'Premium', 'land rover': 'Premium',
    'porsche': 'Luxury', 'maserati': 'Luxury', 'rolls-royce': 'Luxury',
    'ferrari': 'Luxury', 'lamborghini': 'Luxury', 'bentley': 'Luxury'
}


def map_brand_tier(brand: str) -> str:
    return BRAND_TIER_MAP.get(str(brand).strip().lower(), 'Other')


class AutoIntelMLService:
    def __init__(self, artifacts_dir: str | Path | None = None):
        default_dir = Path(__file__).resolve().parent.parent / "artifacts"
        self.artifacts_dir = Path(artifacts_dir or os.getenv("ARTIFACTS_DIR", default_dir))
        self.loaded = False
        self.price_model = None
        self.tfidf_vectorizer = None
        self.tfidf_matrix = None
        self.rec_num_scaler = None
        self.rec_num_scaled = None
        self.knn_finder = None
        self.cluster_scaler = None
        self.kmeans_model = None
        self.catalog_df = None
        self.metadata: Dict[str, Any] = {}
        self.drift_baseline: Dict[str, Any] = {}
        self.shap_explainer = None

    def load_artifacts(self) -> None:
        if not self.artifacts_dir.exists():
            raise FileNotFoundError(f"Artifacts directory not found: {self.artifacts_dir}")

        self.price_model = joblib.load(self.artifacts_dir / "champion_price_model.joblib")
        self.tfidf_vectorizer = joblib.load(self.artifacts_dir / "tfidf_vectorizer.joblib")
        self.tfidf_matrix = joblib.load(self.artifacts_dir / "tfidf_matrix.joblib")
        self.rec_num_scaler = joblib.load(self.artifacts_dir / "rec_num_scaler.joblib")
        self.rec_num_scaled = joblib.load(self.artifacts_dir / "rec_num_scaled.joblib")
        self.knn_finder = joblib.load(self.artifacts_dir / "knn_finder.joblib")
        self.cluster_scaler = joblib.load(self.artifacts_dir / "cluster_scaler.joblib")
        self.kmeans_model = joblib.load(self.artifacts_dir / "kmeans_model.joblib")
        self.catalog_df = pd.read_csv(self.artifacts_dir / "car_catalog.csv")

        with open(self.artifacts_dir / "model_metadata.json", "r", encoding="utf-8") as f:
            self.metadata = json.load(f)
        with open(self.artifacts_dir / "drift_baseline.json", "r", encoding="utf-8") as f:
            self.drift_baseline = json.load(f)

        regressor = self.price_model.named_steps["regressor"]
        self.shap_explainer = shap.TreeExplainer(regressor)
        self.loaded = True

    def _ensure_loaded(self) -> None:
        if not self.loaded:
            self.load_artifacts()

    def _engineer_row(self, payload: Dict[str, Any]) -> pd.DataFrame:
        age_safe = max(float(payload["vehicle_age"]), 1.0)
        km_per_year = float(payload["km_driven"]) / age_safe
        power_to_engine = float(payload["max_power"]) / float(payload["engine"])
        brand_tier = map_brand_tier(payload["brand"])

        row = {
            "vehicle_age": int(payload["vehicle_age"]),
            "km_driven": float(payload["km_driven"]),
            "mileage": float(payload["mileage"]),
            "engine": float(payload["engine"]),
            "max_power": float(payload["max_power"]),
            "seats": int(payload["seats"]),
            "km_per_year": km_per_year,
            "power_to_engine_ratio": power_to_engine,
            "brand": str(payload["brand"]).strip(),
            "model": str(payload["model"]).strip(),
            "seller_type": str(payload["seller_type"]).strip(),
            "fuel_type": str(payload["fuel_type"]).strip(),
            "transmission_type": str(payload["transmission_type"]).strip(),
            "brand_tier": brand_tier,
        }
        cols = self.metadata["numeric_features"] + self.metadata["categorical_features"]
        return pd.DataFrame([row])[cols]

    def _check_drift(self, row_df: pd.DataFrame) -> List[str]:
        warnings_list = []
        num_base = self.drift_baseline.get("numeric", {})
        for col, stats in num_base.items():
            val = float(row_df[col].iloc[0])
            if val < stats["p05"] * 0.5 or val > stats["p95"] * 1.5:
                warnings_list.append(
                    f"Feature '{col}' ({val:.1f}) is outside typical training range [{stats['p05']:.1f}, {stats['p95']:.1f}]."
                )
        return warnings_list

    def predict_price(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        self._ensure_loaded()
        X_in = self._engineer_row(payload)
        pred_log = float(self.price_model.predict(X_in)[0])
        q_hat = float(self.metadata["conformal"]["q_hat_log"])

        est_inr = float(max(np.expm1(pred_log), 0.0))
        lo_inr = float(max(np.expm1(pred_log - q_hat), 0.0))
        hi_inr = float(max(np.expm1(pred_log + q_hat), 0.0))

        # Local SHAP explanation aggregated to original feature names
        preprocessor = self.price_model.named_steps["preprocessor"]
        X_trans = preprocessor.transform(X_in)
        shap_vals = self.shap_explainer.shap_values(X_trans)[0]
        feat_names = list(preprocessor.get_feature_names_out())
        cat_cols = self.metadata["categorical_features"]

        agg: Dict[str, float] = {}
        for fn, sv in zip(feat_names, shap_vals):
            if fn.startswith("num__"):
                orig = fn.replace("num__", "")
            elif fn.startswith("cat__"):
                rest = fn.replace("cat__", "")
                orig = next((c for c in cat_cols if rest.startswith(c + "_")), rest)
            else:
                orig = fn
            agg[orig] = agg.get(orig, 0.0) + float(sv)

        top_shap = sorted(agg.items(), key=lambda x: abs(x[1]), reverse=True)[:6]
        shap_list = [
            {
                "feature": k,
                "impact_log": round(v, 4),
                "direction": "increases_price" if v >= 0 else "decreases_price",
            }
            for k, v in top_shap
        ]

        # Predict K-Means market segment using estimated price
        km_features = self.metadata["kmeans"]["cluster_features"]
        seg_row = pd.DataFrame([{
            "selling_price": np.log1p(est_inr),
            "vehicle_age": float(payload["vehicle_age"]),
            "km_driven": np.log1p(float(payload["km_driven"])),
            "mileage": float(payload["mileage"]),
            "engine": float(payload["engine"]),
            "max_power": float(payload["max_power"]),
        }])[km_features]
        cluster_id = int(self.kmeans_model.predict(self.cluster_scaler.transform(seg_row))[0])
        segment_name = self.metadata["kmeans"]["cluster_label_map"].get(str(cluster_id), f"Segment {cluster_id}")

        return {
            "estimated_price_inr": round(est_inr, 2),
            "lower_bound_inr": round(lo_inr, 2),
            "upper_bound_inr": round(hi_inr, 2),
            "nominal_coverage": float(self.metadata["conformal"]["nominal_coverage"]),
            "model_version": self.metadata["model_version"],
            "champion_model": self.metadata["champion_model"],
            "market_segment": segment_name,
            "shap_explanations": shap_list,
            "drift_warnings": self._check_drift(X_in),
            "price_definition": self.metadata["target_definition"],
        }

    def recommend(self, prefs: Dict[str, Any]) -> Dict[str, Any]:
        self._ensure_loaded()
        t0 = time.perf_counter()
        df_cand = self.catalog_df.copy()
        mask = pd.Series(True, index=df_cand.index)

        if prefs.get("min_budget") is not None:
            mask &= df_cand["selling_price"] >= prefs["min_budget"]
        if prefs.get("max_budget") is not None:
            mask &= df_cand["selling_price"] <= prefs["max_budget"]
        if prefs.get("brands"):
            b_lower = [b.lower() for b in prefs["brands"]]
            mask &= df_cand["brand"].str.lower().isin(b_lower)
        if prefs.get("fuel_type"):
            mask &= df_cand["fuel_type"].str.lower() == prefs["fuel_type"].lower()
        if prefs.get("transmission_type"):
            mask &= df_cand["transmission_type"].str.lower() == prefs["transmission_type"].lower()
        if prefs.get("min_mileage") is not None:
            mask &= df_cand["mileage"].fillna(0) >= prefs["min_mileage"]
        if prefs.get("max_km") is not None:
            mask &= df_cand["km_driven"] <= prefs["max_km"]
        if prefs.get("max_age") is not None:
            mask &= df_cand["vehicle_age"] <= prefs["max_age"]
        if prefs.get("seats") is not None:
            mask &= df_cand["seats"].fillna(0) >= prefs["seats"]

        filtered = df_cand[mask].copy()
        relaxed_used = False
        if filtered.empty and prefs.get("allow_relaxed", False):
            filtered = df_cand.copy()
            relaxed_used = True

        total_candidates = int(mask.sum())
        if filtered.empty:
            return {
                "recommendations": [],
                "total_candidates": 0,
                "relaxed_used": relaxed_used,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
            }

        idx = filtered.index.values

        query_parts = []
        if prefs.get("brands"):
            query_parts.extend(prefs["brands"])
        if prefs.get("models"):
            query_parts.extend(prefs["models"])
        if prefs.get("fuel_type"):
            query_parts.append(prefs["fuel_type"])
        if prefs.get("transmission_type"):
            query_parts.append(prefs["transmission_type"])
        query_str = " ".join(query_parts).strip()

        has_text = len(query_str) > 0
        if has_text:
            q_vec = self.tfidf_vectorizer.transform([query_str])
            text_sim = cosine_similarity(q_vec, self.tfidf_matrix[idx]).flatten()
        else:
            text_sim = np.zeros(len(filtered))

        rec_num_cols = ["selling_price", "mileage", "engine", "max_power", "vehicle_age", "km_driven"]
        target_price = None
        if prefs.get("min_budget") is not None and prefs.get("max_budget") is not None:
            target_price = (prefs["min_budget"] + prefs["max_budget"]) / 2.0
        elif prefs.get("max_budget") is not None:
            target_price = prefs["max_budget"]
        elif prefs.get("min_budget") is not None:
            target_price = prefs["min_budget"]

        num_pref_map = {
            "selling_price": target_price,
            "mileage": prefs.get("min_mileage"),
            "engine": prefs.get("engine"),
            "max_power": prefs.get("max_power"),
            "vehicle_age": prefs.get("max_age"),
            "km_driven": prefs.get("max_km"),
        }
        active_num_cols = [c for c, v in num_pref_map.items() if v is not None]
        has_num = len(active_num_cols) > 0
        if has_num:
            target_row = self.catalog_df[rec_num_cols].median().to_dict()
            for c in active_num_cols:
                target_row[c] = float(num_pref_map[c])
            target_scaled = self.rec_num_scaler.transform(pd.DataFrame([target_row])[rec_num_cols])[0]
            col_indices = [rec_num_cols.index(c) for c in active_num_cols]
            dists = np.linalg.norm(self.rec_num_scaled[idx][:, col_indices] - target_scaled[col_indices], axis=1)
            num_sim = 1.0 / (1.0 + dists)
        else:
            num_sim = np.zeros(len(filtered))

        cat_checks = []
        if prefs.get("brands"):
            cat_checks.append(filtered["brand"].str.lower().isin([b.lower() for b in prefs["brands"]]).astype(float).values)
        if prefs.get("fuel_type"):
            cat_checks.append((filtered["fuel_type"].str.lower() == prefs["fuel_type"].lower()).astype(float).values)
        if prefs.get("transmission_type"):
            cat_checks.append((filtered["transmission_type"].str.lower() == prefs["transmission_type"].lower()).astype(float).values)
        has_cat = len(cat_checks) > 0
        cat_sim = np.mean(cat_checks, axis=0) if has_cat else np.zeros(len(filtered))

        w_t, w_n, w_c = 0.30, 0.40, 0.30
        active_w = (w_t if has_text else 0.0) + (w_n if has_num else 0.0) + (w_c if has_cat else 0.0)
        if active_w == 0:
            final_score = np.ones(len(filtered))
        else:
            final_score = (
                (w_t * text_sim if has_text else 0.0)
                + (w_n * num_sim if has_num else 0.0)
                + (w_c * cat_sim if has_cat else 0.0)
            ) / active_w

        filtered["match_score"] = final_score
        top_df = filtered.sort_values("match_score", ascending=False).head(prefs.get("top_k", 10))

        recs = []
        for _, r in top_df.iterrows():
            matches, mismatches = [], []
            budget_ok = True
            if prefs.get("min_budget") is not None and r["selling_price"] < prefs["min_budget"]:
                budget_ok = False
                mismatches.append("Below min budget")
            if prefs.get("max_budget") is not None and r["selling_price"] > prefs["max_budget"]:
                budget_ok = False
                mismatches.append("Above max budget")
            if budget_ok and (prefs.get("min_budget") is not None or prefs.get("max_budget") is not None):
                matches.append("Within budget")
            if prefs.get("fuel_type"):
                if r["fuel_type"].lower() == prefs["fuel_type"].lower():
                    matches.append(f"Fuel: {r['fuel_type']}")
                else:
                    mismatches.append(f"Fuel: {r['fuel_type']}")
            if prefs.get("transmission_type"):
                if r["transmission_type"].lower() == prefs["transmission_type"].lower():
                    matches.append(f"Transmission: {r['transmission_type']}")
                else:
                    mismatches.append(f"Transmission: {r['transmission_type']}")

            recs.append({
                "car_id": int(r["car_id"]),
                "brand": str(r["brand"]),
                "model": str(r["model"]),
                "vehicle_age": int(r["vehicle_age"]),
                "km_driven": float(r["km_driven"]),
                "fuel_type": str(r["fuel_type"]),
                "transmission_type": str(r["transmission_type"]),
                "seller_type": str(r["seller_type"]),
                "mileage": float(r["mileage"]) if pd.notna(r["mileage"]) else 0.0,
                "engine": float(r["engine"]) if pd.notna(r["engine"]) else 0.0,
                "max_power": float(r["max_power"]) if pd.notna(r["max_power"]) else 0.0,
                "seats": int(r["seats"]) if pd.notna(r["seats"]) else 5,
                "selling_price": float(r["selling_price"]),
                "market_segment": str(r.get("market_segment", "Unknown")),
                "match_score": round(float(r["match_score"]), 4),
                "budget_compatible": budget_ok,
                "matching_preferences": matches,
                "mismatched_preferences": mismatches,
            })

        return {
            "recommendations": recs,
            "total_candidates": total_candidates,
            "relaxed_used": relaxed_used,
            "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
        }

    def find_similar_cars(self, car_id: int, top_k: int = 6) -> Dict[str, Any]:
        self._ensure_loaded()
        t0 = time.perf_counter()
        if car_id < 0 or car_id >= len(self.catalog_df):
            raise ValueError(f"car_id {car_id} out of range [0, {len(self.catalog_df)-1}]")

        distances, indices = self.knn_finder.kneighbors(
            self.rec_num_scaled[car_id].reshape(1, -1), n_neighbors=top_k + 1
        )
        ref_row = self.catalog_df.iloc[car_id].to_dict()
        similar = []
        for dist, idx in zip(distances[0], indices[0]):
            if int(idx) == car_id:
                continue
            row = self.catalog_df.iloc[int(idx)].to_dict()
            row["similarity_score"] = round(float(1.0 / (1.0 + dist)), 4)
            similar.append(row)
            if len(similar) >= top_k:
                break

        return {
            "reference_car": ref_row,
            "similar_cars": similar,
            "latency_ms": round((time.perf_counter() - t0) * 1000, 2),
        }

    def get_segments_summary(self) -> Dict[str, Any]:
        self._ensure_loaded()
        cols = ["selling_price", "vehicle_age", "km_driven", "mileage", "engine", "max_power"]
        grouped = (
            self.catalog_df.groupby(["cluster_id", "market_segment"])[cols]
            .agg(["count", "mean"])
        )
        segments = []
        for (cid, name), row in grouped.iterrows():
            segments.append({
                "cluster_id": int(cid),
                "market_segment": str(name),
                "count": int(row[("selling_price", "count")]),
                "avg_price_inr": round(float(row[("selling_price", "mean")]), 0),
                "avg_age_years": round(float(row[("vehicle_age", "mean")]), 1),
                "avg_km_driven": round(float(row[("km_driven", "mean")]), 0),
                "avg_mileage": round(float(row[("mileage", "mean")]), 1),
                "avg_engine_cc": round(float(row[("engine", "mean")]), 0),
                "avg_max_power_bhp": round(float(row[("max_power", "mean")]), 1),
            })
        return {"optimal_k": self.metadata["kmeans"]["optimal_k"], "segments": segments}


ml_service = AutoIntelMLService()
