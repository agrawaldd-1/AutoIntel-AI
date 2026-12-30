# AutoIntel AI — Project Plan

## Stage 1 — Machine Learning Development (`ml/AutoIntel_ML.ipynb`)
- **Phase 0**: Project Initialization & Monorepo Setup
- **Phase 1**: Dataset Audit and Validation (`DATASET_REPORT.md`, `DATA_DICTIONARY.md`, `dataset_profile.json`)
- **Phase 2**: Exploratory Data Analysis (distributions, correlations, outliers, visual interpretations)
- **Phase 3**: Data Cleaning and Preprocessing (`ColumnTransformer`, `SimpleImputer`, `OneHotEncoder`, `StandardScaler`)
- **Phase 4**: Automotive Feature Engineering (`vehicle_age`, `km_per_year`, `power_to_engine_ratio`, `brand_tier`)
- **Phase 5**: Leakage-Safe Dataset Splitting (Train / Validation / Calibration / Untouched Test)
- **Phase 6**: Random Forest Regressor Baseline & Evaluation
- **Phase 7**: XGBoost Regressor Baseline & Evaluation
- **Phase 8**: Hyperparameter Tuning (`RandomizedSearchCV` + K-Fold CV)
- **Phase 9**: Champion Model Evaluation, Residual Analysis & Selection
- **Phase 10**: Split Conformal Prediction (Calibrated Prediction Intervals)
- **Phase 11**: Hybrid Car Recommendation System & KNN Similar Car Finder
- **Phase 12**: K-Means Car Market Segmentation
- **Phase 13**: SHAP Explainability, MLflow Tracking, Drift Baseline & Artifact Export

## Stage 2 — Full-Stack Engineering & Deployment Readiness
- **Phase 14**: FastAPI ML Inference Service (`ml-service/`) + Pytest suite
- **Phase 15**: Express.js + MongoDB Atlas Backend (`backend/`) + Supertest suite
- **Phase 16**: React + Vite + Tailwind CSS Frontend (`frontend/`) + Vitest suite
- **Phase 17**: GitHub Actions CI/CD, Documentation & Final Verification
