# Test Report (TEST_REPORT.md)

## Phase 19 — Final ML Audit & Diversity-Aware Recommender

### 1. Recommendation Quality Evaluation (Before vs After Diversity Re-Ranking)
Evaluated against the `v1.1.1` catalog (`15,244` deduplicated CarDekho listings) with `top_k=10` and `max_per_model=2`:

| Scenario | Mode | Unique Models@10 | Unique Brands@10 | Avg Relevance | Violations | Latency |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Mid Petrol Manual <=6y | Before (`diversify=False`) | 2 | 2 | 0.8058 | 0 | 35.72 ms |
| Mid Petrol Manual <=6y | **After (`diversify=True`)** | **5** | **3** | 0.7965 | 0 | 33.89 ms |
| Budget Hatchbacks <=4L | Before (`diversify=False`) | 2 | 1 | 0.7601 | 0 | 27.25 ms |
| Budget Hatchbacks <=4L | **After (`diversify=True`)** | **6** | **2** | 0.7554 | 0 | 29.76 ms |
| Diesel Auto 8-18L | Before (`diversify=False`) | 4 | 4 | 0.7880 | 0 | 50.59 ms |
| Diesel Auto 8-18L | **After (`diversify=True`)** | **7** | **5** | 0.7861 | 0 | 41.68 ms |
| Limited Candidate (Maruti Auto <=4.5L) | After (`diversify=True`) | 3 (fallback=True) | 1 | 0.7921 | 0 | 40.48 ms |
| No Result (Ferrari <=5L) | After (`diversify=True`) | 0 | 0 | 0.0000 | 0 | 9.30 ms |

### 2. Automated Test Suites (All Executed After Final Edits)
- **FastAPI ML Service (`.\.venv312\Scripts\pytest.exe -v`)**: **9 passed, 0 failed** (Python 3.12.10, `v1.1.1` artifacts).
- **Express Backend (`NODE_ENV=test npm test`)**: **4 passed, 0 failed**.
- **React Frontend (`npm test` & `npm run build`)**: **3 passed, 0 failed**; Vite production bundle built cleanly.
- **Live Stack E2E (`Vite 5174 -> Express 5000 -> FastAPI 8000`)**: Verified `/api/ml/predict` (`₹528,835.39`, `[₹407,815.84, ₹685,767.45]`), `/api/ml/recommend` (diversity + sorting), and `/api/ml/segments`.
