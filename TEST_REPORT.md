# Test Report (TEST_REPORT.md)

All tests executed after final edits.

## 1. Offline ML Notebook (`ml/AutoIntel_ML.ipynb`)
- **Execution**: `jupyter nbconvert --to notebook --execute --inplace ml/AutoIntel_ML.ipynb` — **PASSED** (42 cells executed, 0 errors).
- **Champion Model**: `XGBoost_Tuned` (selected on validation evidence over `RandomForest_Tuned`):
  - Validation MAE (INR): ₹98,293 | Validation RMSE (INR): ₹220,470 | Validation R² (INR): 0.9269 | Model Size: 0.41 MB
  - Untouched Test MAE (INR): ₹123,912 | Untouched Test MedAE (INR): ₹53,859 | Untouched Test R² (log): 0.9391
- **Split Conformal Prediction (90% nominal)**:
  - `q_hat_log`: 0.2585 | Empirical Test Coverage: **89.49%** | Avg Interval Width: ₹408,882
- **K-Means Segmentation**: Optimal K = 3 (`Budget Value Cars`, `Mid-Range Everyday`, `Upper-Mid / Touring`).

## 2. FastAPI ML Inference Service (`ml-service/tests/test_ml_service.py`)
- **Command**: `python -m pytest -v`
- **Result**: **5 passed, 0 failed** (`test_health_endpoint`, `test_metadata_and_segments`, `test_predict_price_and_conformal_bounds`, `test_recommend_respects_mandatory_budget`, `test_similar_cars_knn`).

## 3. Express.js Backend (`backend/tests/api.test.js`)
- **Command**: `NODE_ENV=test npm test` (Jest + Supertest)
- **Result**: **4 passed, 0 failed** (`GET /api/health`, `POST /api/ml/predict` Zod validation, `GET /api/history/valuations` JWT guard, `POST /api/auth/register` Zod validation).

## 4. React Frontend (`frontend/src/__tests__/App.test.jsx`)
- **Command**: `npm test` (Vitest) & `npm run build` (Vite)
- **Result**: **1 passed, 0 failed**; production bundle built cleanly in `dist/`.
