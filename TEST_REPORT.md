# Test Report (TEST_REPORT.md)

## Phase 20 — Premium UI/UX Redesign & Full-Stack Verification

### 1. Real-Browser Playwright E2E (`frontend/e2e/autointel.spec.js`)
- **Command**: `npx playwright test --reporter=list` (against live Vite `5174` -> Express `5000` -> MongoDB Atlas -> FastAPI `8000` with `v1.1.1` artifacts)
- **Result**: **5 passed, 0 failed** (`7.0 s`):
  1. Overview & Model Analytics pages render verified `v1.1.1` metrics, 4-model comparison (`N/A` for unavailable baseline CV/timing/size fields), and zero console errors (`1280x800`).
  2. Valuation page: Hyundai i20 parity (`₹5,28,835`, conformal interval `₹4,07,816 — ₹6,85,767`, `Support: high`), asking-price marker & Deal Check, stale-result guard, and Ferrari OOD warning.
  3. Recommender page: Diversity-aware results, `sort_scope` notice, historical listing disclaimer, Compare Selected modal (2 cars), and KNN Similar Cars modal.
  4. Market Segments page: 3 K-Means clusters (`Budget Value Cars`, `Mid-Range Everyday`, `Upper-Mid / Touring`) and charts.
  5. Auth & History across Tablet (`768x1024`) and Mobile (`390x844`) viewports with mobile navigation drawer.

### 2. Frontend Unit/Component Tests (`frontend/src/__tests__/App.test.jsx`) & Build
- **Vitest (`npm test`)**: **3 passed, 0 failed** (mocked API unit tests).
- **Vite Production Build (`npm run build`)**: **Passed** (`dist/` built cleanly).

### 3. FastAPI ML Service (`ml-service/tests/`)
- **Command**: `.\.venv312\Scripts\pytest.exe -v -rs` (Python `3.12.10`)
- **Result**: **14 passed, 0 failed** (10 real `v1.1.1` tests + 4 synthetic CI tests; note that in public GitHub CI without `.joblib` binaries, the 6 `.joblib`-dependent tests in `test_ml_service.py` are skipped with `-rs` reporting while the 4 synthetic tests + 4 endpoint/schema tests execute).

### 4. Express.js Backend (`backend/tests/api.test.js`)
- **Command**: `NODE_ENV=test npm test`
- **Result**: **5 passed, 0 failed**.
