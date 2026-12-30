# AutoIntel AI — Intelligent Used Car Valuation & Recommendation Platform

AutoIntel AI is an end-to-end Machine Learning and Full-Stack platform for **used car price valuation**, **uncertainty-aware prediction intervals (Split Conformal Prediction)**, **SHAP explainability**, **hybrid content-based + KNN car recommendation**, and **K-Means market segmentation**.

## Attribution & Origin

This project builds upon and significantly extends the original work by **Aditya9114**:
- Original Repository: [Car-price-predictor-recommender](https://github.com/Aditya9114/Car-price-predictor-recommender.git)
- Dataset: `cardekho_dataset.csv` (15,411 used-car listings from CarDekho, preserved unmodified in `ml/dataset/cardekho_dataset.csv`).
- **Licensing & Redistribution Flag**: The upstream repository does not include a `LICENSE` file. Redistribution permissions for `cardekho_dataset.csv` in a public repository are unresolved and should be reviewed by the repository owner.

### Key Upgrades Over the Original Project
1. **Leakage-Safe ML Pipeline**: Replaced full-dataset refit/random split with dedicated Train / Validation / Conformal Calibration / Untouched Test partitions, fitting `ColumnTransformer` strictly on training folds.
2. **Model Comparison & Tuning**: Trained, tuned (`RandomizedSearchCV`), and compared **Random Forest Regressor** and **XGBoost Regressor** with MLflow experiment tracking.
3. **Uncertainty Estimation**: Added **Split Conformal Prediction** to return calibrated lower and upper price bounds alongside point estimates.
4. **Explainable AI (XAI)**: Integrated **SHAP** global and per-prediction local feature attributions.
5. **Hybrid Recommendation + KNN**: Upgraded TF-IDF-only matching to mandatory constraint filtering + weighted TF-IDF cosine similarity + scaled numerical similarity + categorical matching + `NearestNeighbors` comparable-car discovery.
6. **Market Segmentation**: Added **K-Means Clustering** (Elbow, Silhouette, Davies-Bouldin) for automotive market segments.
7. **Production Full-Stack Architecture**: Decoupled FastAPI ML inference service, Node.js/Express + MongoDB Atlas backend (JWT auth, Zod validation, history/analytics), and React + Vite + Tailwind CSS + Recharts frontend.

## Architecture

```text
React (Vite + Tailwind) ──▶ Express.js API (JWT + Zod + MongoDB Atlas) ──▶ FastAPI ML Service (Joblib + SHAP + Conformal)
```

## Monorepo Structure

- `ml/` — Single Google Colab-compatible notebook (`AutoIntel_ML.ipynb`), dataset, serialized artifacts, and audit reports.
- `ml-service/` — FastAPI inference microservice serving valuation, SHAP explanations, recommendations, and market segments.
- `backend/` — Node.js / Express.js REST API with MongoDB Atlas, JWT authentication, and valuation/recommendation history.
- `frontend/` — React.js + Vite + Tailwind CSS + Recharts web application.
- `docs/` — Architecture, API, and deployment documentation.
- [MODEL_CARD.md](MODEL_CARD.md) — Verified `v1.1.1` model performance, conformal coverage, and limitations.
