# Test Report (TEST_REPORT.md)

## Phase 21.1 — Render Deployment & Artifact Provisioning Preparation

### 1. FastAPI ML Service (`ml-service/tests/`)
- **Command**: `.\.venv312\Scripts\pytest.exe -v -rs` (Python `3.12.10`)
- **Result**: **19 passed, 0 failed**
  - `test_ml_service.py` (10/10): real `v1.1.1` inference, Hyundai i20 parity (`₹528,835.39`), Ferrari OOD warnings, diversity re-ranking & sorting, KNN, K-Means segments.
  - `test_synthetic_ci.py` (4/4): synthetic pipeline + `brand` vs `brand_tier` SHAP separation, fail-closed manifest checksums, `503` readiness, `min_budget > max_budget` validation.
  - `test_provisioning.py` (5/5): synthetic ZIP provisioning, archive SHA-256 mismatch rejection, unsafe `../evil.txt` ZIP traversal rejection, tampered artifact checksum rejection, fail-closed unconfigured error.
  - Note: In public GitHub Actions CI (without `.joblib` binaries), the 6 `.joblib`-dependent tests skip with `-rs` reporting while 13 synthetic/endpoint/provisioning tests execute.

### 2. Express.js Backend (`backend/tests/api.test.js`)
- **Command**: `NODE_ENV=test npm test`
- **Result**: **5 passed, 0 failed** (including `/api/health/ready` returning `503` when MongoDB/ML are not ready).

### 3. React Frontend (`frontend/`)
- **Vitest (`npm test`)**: **3 passed, 0 failed**.
- **Vite Production Build (`npm run build`)**: **Passed**.
- **Real-Browser Playwright E2E (`npx playwright test --reporter=list`)**: **5 passed, 0 failed** (executed in Phase 20 against live `Vite 5174 -> Express 5000 -> MongoDB Atlas -> FastAPI 8000`).
