# Test Report (TEST_REPORT.md)

## 1. Phase 17.1 Pre-Training Audit Validation (Executed Locally)
- **Notebook Cell Syntax Validation**: Validated JSON schema and Python `ast.parse` across all code cells in `ml/AutoIntel_ML.ipynb` — **PASSED** (0 syntax errors).
- **Training/Inference Feature Parity**: Verified `normalize_brand`, `map_brand_tier`, `km_per_year`, `power_to_engine_ratio`, `engine_power_log`, and `brand_tier_ord` match identically between `ml/AutoIntel_ML.ipynb` and `ml-service/services/inference_service.py`.
- **FastAPI ML Inference Service (`ml-service/tests/test_ml_service.py`)**:
  - `.\.venv\Scripts\pytest.exe -v` -> **6 passed, 0 failed** (using existing v1.0.0 local artifacts; `artifact_manifest.json` SHA-256 verification will activate once Colab exports v1.1.0 artifacts).
- **Express.js Backend (`backend/tests/api.test.js`)**:
  - `NODE_ENV=test npm test` -> **4 passed, 0 failed**.
- **React Frontend (`frontend/src/__tests__/App.test.jsx`)**:
  - `npm test` -> **1 passed, 0 failed**.
- **Google Colab Full Execution**: **PENDING USER MANUAL EXECUTION** (per Phase 17.1 instructions, final Colab training is not started automatically).
