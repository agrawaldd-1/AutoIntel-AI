# Test Report (TEST_REPORT.md)

## Phase 19.1 — Independent GitHub Audit Corrections

### 1. FastAPI ML Service (`ml-service/tests/`)
- **Command**: `.\.venv312\Scripts\pytest.exe -v -rs` (Python `3.12.10`)
- **Result**: **14 passed, 0 failed**
  - `test_ml_service.py` (10/10): health & liveness, inverted budget (`422`), validation error, metadata & K-Means segments, Hyundai i20 `v1.1.1` parity (`₹528,835.39`), rare-brand OOD warnings (`Ferrari`), recommendation parity (`diversify=False`), diversity re-ranking & sorting (`diversify=True, sort_by=price_asc`), graceful no-result handling, KNN similar cars.
  - `test_synthetic_ci.py` (4/4 — runs in public CI without restricted datasets): synthetic pipeline + `brand` vs `brand_tier` SHAP separation, fail-closed tampered manifest checksums, `/health/ready` returning `503` when unloaded, `min_budget > max_budget` validation & no silent relaxation.

### 2. Express.js Backend (`backend/tests/api.test.js`)
- **Command**: `NODE_ENV=test npm test`
- **Result**: **5 passed, 0 failed** (health & liveness, `min_budget > max_budget` `400`, predict validation `400`, auth guard `401`, register validation `400`).

### 3. React Frontend (`frontend/`)
- **Command**: `npm test` (Vitest) & `npm run build` (Vite)
- **Result**: **3 passed, 0 failed**; production bundle built cleanly.

### 4. ML Service Resource Footprint (`v1.1.1`)
- **Startup Load Time**: `0.399 s`
- **Peak Working Set RAM**: `193.3 MB`
