# Changelog

## [2.1.0-deploy-prep] - 2026-12-30
### Added (Phase 21.1)
- Added fail-closed private artifact provisioning script (`ml-service/scripts/provision_artifacts.py`) with archive SHA-256 verification, unsafe ZIP traversal/symlink rejection, and 13-artifact manifest checksum verification.
- Added Render single-worker startup wrappers (`ml-service/start_render.py`, `ml-service/start.sh`) with conservative CPU thread limits (`OMP_NUM_THREADS=1`, `OPENBLAS_NUM_THREADS=1`, `MKL_NUM_THREADS=1`).
- Added `render.yaml` blueprint (`autointel-ml`, `autointel-backend`) and `frontend/vercel.json` SPA rewrites & security headers.
- Enhanced `backend/src/app.js` `/api/health/ready` to verify both MongoDB Atlas connection and FastAPI readiness (`503` if either is unavailable).
- Added synthetic provisioning test suite (`ml-service/tests/test_provisioning.py`) and updated `docs/DEPLOYMENT.md`.

## [2.0.0-ui] - 2026-12-30
### Added / Redesigned (Phase 20)
- Redesigned dark-navy UI system (`index.css`, `MainLayout.jsx`) with responsive mobile drawer, keyboard focus-visible states, and skeleton loaders.
- Redesigned `HomePage.jsx` with automotive hero, SVG schematic, 4 capabilities, 3-step ML system explanation, and performance preview; separated technical benchmarks to `AnalyticsPage.jsx` (`/analytics`).
- Upgraded `ValuationPage.jsx` with grouped form sections, Conformal Interval range bar + Asking-Price marker, stale-result guard, human-readable SHAP labels, and log-price non-causality disclaimer.
- Upgraded `RecommendPage.jsx` with multi-car comparison modal, KNN modal, `sort_scope` clarity, and historical listing notice; upgraded `SegmentsPage.jsx`, `AuthPage.jsx`, and `HistoryPage.jsx`.
- Added Playwright real-browser E2E suite (`frontend/e2e/autointel.spec.js`) across desktop, tablet, and mobile viewports (5/5 passing).

## [1.1.3-audit] - 2026-12-30
### Fixed (Phase 19.1 Independent GitHub Audit)
- Fixed ambiguous SHAP categorical prefix aggregation (`brand` vs `brand_tier`) using longest-first matching in `inference_service.py` and `ml/AutoIntel_ML.ipynb`.
- Fixed stale `1.1.0` version string and separated parity vs diversified recommendation test cases in `ml/AutoIntel_ML.ipynb`.
- Added `min_budget <= max_budget` validation in Pydantic (`RecommendRequest`) and Express Zod (`recommendSchema`), plus explicit `sort_scope: "selected_top_k"`.
- Hardened backend `JWT_SECRET` enforcement in production, added 15s `AbortSignal.timeout` in `mlClient.js`, and added `/health/live` & `/health/ready` (503 when artifacts unavailable).
- Untracked `ml/dataset/cardekho_dataset.csv` and `ml-service/artifacts/car_catalog.csv` from `HEAD` while preserving local copies.
- Added synthetic fixture-based CI tests (`test_synthetic_ci.py`) and measured ML startup (`0.40 s`) and peak RAM (`193.3 MB`).

## [1.1.2] - 2026-12-30
### Added / Improved (Phase 19)
- Added diversity-aware re-ranking (`diversify=True`, `max_per_model=2`) with deterministic `car_id` tie-breaking and documented backfill fallback (`diversity_fallback_used`) in `ml-service/` and `ml/AutoIntel_ML.ipynb` Section 11, while preserving `diversify=False` for `v1.1.1` parity.
- Added `sort_by` (`relevance`, `price_asc`, `price_desc`, `age_asc`, `mileage_desc`, `km_asc`), preferred brand, max km, min mileage filters, component `score_explanation`, and explicit historical listing notice in `RecommendPage.jsx`.
- Fixed browser CORS & Vite dev proxy (`vite.config.js`, `backend/src/app.js`) and HTML5 `step="any"` validation (`ValuationPage.jsx`), plus added `start-dev.ps1`.

## [1.1.1] - 2026-12-30
### Integrated
- Imported and SHA-256 verified Google Colab trained `v1.1.1` artifacts (`XGBoost_Baseline` champion; Validation MAE ₹91,224.78, Validation RMSE ₹173,308.76, Validation R² INR 0.9468; 90% Conformal empirical test coverage 90.95%).
- Migrated `ml-service/` to clean Python 3.12 runtime (`numpy==2.0.2`, `pandas==2.2.2`, `scikit-learn==1.6.1`, `xgboost==3.1.3`, `shap==0.50.0`, `joblib==1.5.3`) with fail-closed manifest, checksum, and dependency version verification.
- Preserved 4-configuration champion selection (`RandomForest_Baseline`, `RandomForest_Tuned`, `XGBoost_Baseline`, `XGBoost_Tuned`) in `ml/AutoIntel_ML.ipynb`.
- Updated frontend UI with 4-model validation comparison table (displaying `N/A` for unavailable baseline CV/timing/size fields), `support_level` OOD badges, Deal Analysis vs asking price, and explicit listing-price/luxury limitations.
- Added `MODEL_CARD.md` and updated `TEST_REPORT.md`, `PROGRESS.md`, `README.md`.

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
