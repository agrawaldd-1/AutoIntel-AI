# Changelog

## [1.0.0] - 2026-12-30
### Added
- Complete Google Colab-compatible offline ML pipeline in `ml/AutoIntel_ML.ipynb` (Dataset Audit, EDA, Preprocessing, Feature Engineering, Leakage-Safe 4-way GroupShuffleSplit, Random Forest & XGBoost tuning, Champion Selection, Split Conformal Prediction, Hybrid TF-IDF + KNN Recommendation, K-Means Segmentation without PCA, SHAP Explainability, MLflow Tracking, Drift Baseline, Artifact Export).
- FastAPI ML inference service (`ml-service/`) with Pytest test suite (5/5 passing).
- Express.js + MongoDB Atlas backend (`backend/`) with JWT auth, Zod validation, history persistence, and Supertest suite (4/4 passing).
- React + Vite + Tailwind CSS + Recharts frontend (`frontend/`) with Vitest suite (1/1 passing) and production build.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) and architecture/deployment documentation (`docs/`).
