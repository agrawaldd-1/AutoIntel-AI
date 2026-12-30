# AutoIntel AI — System Architecture

## Overview
AutoIntel AI separates offline ML training/experimentation from online inference and user-facing application services:

1. **Offline ML Pipeline (`ml/AutoIntel_ML.ipynb`)**
   - Single Google Colab-compatible notebook performing dataset audit, EDA, preprocessing, feature engineering, leakage-safe 4-way `GroupShuffleSplit`, Random Forest & XGBoost tuning (`GroupKFold` + `RandomizedSearchCV`), Split Conformal Prediction, Hybrid TF-IDF + KNN Recommendation, K-Means Market Segmentation (without PCA), SHAP explainability, MLflow tracking, and drift baseline export.
2. **ML Inference Microservice (`ml-service/`)**
   - FastAPI + Pydantic v2 + Uvicorn serving `/health`, `/metadata`, `/segments`, `/predict`, `/recommend`, and `/similar`.
3. **Application Backend (`backend/`)**
   - Node.js + Express.js + Mongoose (MongoDB Atlas) + JWT + bcryptjs + Zod validation + Helmet + Rate Limiting.
4. **Frontend SPA (`frontend/`)**
   - React.js + Vite + Tailwind CSS + React Router + React Hook Form + Recharts + Lucide React.
