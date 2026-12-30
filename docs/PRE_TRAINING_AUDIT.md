# Phase 17.1 — Pre-Training Audit Report

**Baseline Reviewed**: `237369c`  
**Target Notebook**: `ml/AutoIntel_ML.ipynb`  
**Inference Service**: `ml-service/`

## 1. Root-Cause Analysis of Test R² (INR) vs Validation R² (INR) Gap
In the baseline local run:
- Validation R² (INR): `0.9269` (`XGBoost_Tuned`)
- Final Test R² (INR): `0.5492` | Final Test R² (log): `0.9391` | Test MAE: `₹123,912` | Test RMSE: `₹855,074`

### Identified Causes
1. **Singleton Luxury Outliers in Unstratified Split**: `cardekho_dataset.csv` contains ultra-rare luxury vehicles (`Ferrari GTC4Lusso`: 1 row at ₹3.95 Cr; `Rolls-Royce Ghost`: 1 row at ₹2.42 Cr; `Bentley Continental`: 3 rows up to ₹1.45 Cr; `Mercedes-AMG`: 1 row). Unstratified `GroupShuffleSplit` placed `Ferrari GTC4Lusso` into `df_test` with zero `Ferrari` examples in `df_train`, causing `OneHotEncoder(handle_unknown='ignore')` to zero out brand/model features and produce a single ₹3+ Cr squared residual.
2. **Brand Case Inconsistency**: `ISUZU` (2 rows) and `Isuzu` appeared as separate categories.
3. **Lack of Ordinal Luxury Signal**: Trees lacked an ordinal `brand_tier_ord` and `engine_power_log` interaction feature to generalize to unseen luxury brands.

> **Evaluation Caveat**: Because the original final test split was inspected during Phase 9, subsequent feature/splitting refinements are evaluated on Training & Validation partitions, and the test split is no longer claimed to be a completely uninspected holdout.

## 2. Corrections Implemented
- **Colab Compatibility & Memory Safety**: Pinned exact library versions matching `ml-service/requirements.txt`, documented runtime restart after `pip install`, enforced CPU-safe `N_JOBS = min(2, os.cpu_count() or 2)` instead of `n_jobs=-1`.
- **Canonical Brand Normalization & Feature Engineering**: Added `normalize_brand()`, `brand_tier_ord` (`1..4`), and `engine_power_log` (`log1p(engine * max_power)`) in both `AutoIntel_ML.ipynb` and `ml-service/services/inference_service.py`.
- **Price-Stratified Group Splitting**: Replaced unstratified `GroupShuffleSplit` with 10-fold `StratifiedGroupKFold` over price deciles (`price_stratum`) + `listing_group`.
- **OOD & Rare-Brand Uncertainty Warnings**: Added `training_brand_counts`, `training_model_counts`, and luxury-segment (`>= ₹25L`) checks returning `support_level` (`high`, `moderate`, `low_ood`) and `drift_warnings`.
- **K-Means Stability**: Added Adjusted Rand Index (ARI) stability across seeds alongside Inertia, Silhouette, and Davies-Bouldin Index (no PCA).
- **Artifact Manifest & Checksums**: Added `artifact_manifest.json` (SHA-256 checksums, Python & package versions, feature schema), `requirements-inference.txt`, `inference_test_cases.json`, round-trip deserialization assertion, and `mlruns/` inclusion in `autointel_artifacts.zip`.

## 3. Unresolved Dataset Redistribution Notice
`cardekho_dataset.csv` originates from `Aditya9114/Car-price-predictor-recommender`, which contains no explicit `LICENSE` file. **Redistribution permissions for public GitHub hosting remain unresolved** and must be verified/resolved by the repository owner before commercial or public redistribution.
