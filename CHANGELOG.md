# Changelog

## [1.1.0-pretrain-audit] - 2026-12-30
### Changed / Fixed
- Hardened `ml/AutoIntel_ML.ipynb` for Google Colab compatibility (pinned versions matching `ml-service/requirements.txt`, runtime restart note, CPU-safe `N_JOBS`).
- Replaced unstratified `GroupShuffleSplit` with 10-fold price-stratified `StratifiedGroupKFold` and added `normalize_brand()`, `brand_tier_ord`, and `engine_power_log`.
- Added `artifact_manifest.json` (SHA-256 checksums), `requirements-inference.txt`, `inference_test_cases.json`, and `mlruns/` ZIP packaging.
- Updated `ml-service` with manifest checksum verification, training/inference feature parity, OOD/rare-brand `support_level` warnings, and explicit predicted-price segment labeling.
- Added `docs/PRE_TRAINING_AUDIT.md`, `docs/COLAB_TRAINING_GUIDE.md`, and public dataset redistribution warning in `README.md`.

## [1.0.0] - 2026-12-30
### Added
- Complete Google Colab-compatible offline ML pipeline in `ml/AutoIntel_ML.ipynb` (Dataset Audit, EDA, Preprocessing, Feature Engineering, Leakage-Safe 4-way GroupShuffleSplit, Random Forest & XGBoost tuning, Champion Selection, Split Conformal Prediction, Hybrid TF-IDF + KNN Recommendation, K-Means Segmentation without PCA, SHAP Explainability, MLflow Tracking, Drift Baseline, Artifact Export).
- FastAPI ML inference service (`ml-service/`) with Pytest test suite (5/5 passing).
- Express.js + MongoDB Atlas backend (`backend/`) with JWT auth, Zod validation, history persistence, and Supertest suite (4/4 passing).
- React + Vite + Tailwind CSS + Recharts frontend (`frontend/`) with Vitest suite (1/1 passing) and production build.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) and architecture/deployment documentation (`docs/`).
