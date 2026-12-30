# Google Colab Training Guide (`ml/AutoIntel_ML.ipynb`)

## 1. Prerequisites
- Standard free-tier Google Colab (CPU runtime is sufficient; Colab Pro / GPU not required).
- Dataset file: `ml/dataset/cardekho_dataset.csv` (or upload when prompted by Cell 2).

## 2. Exact Execution Steps
1. Open [Google Colab](https://colab.research.google.com/) and upload `ml/AutoIntel_ML.ipynb` (or open directly from your GitHub repo).
2. Select **Runtime -> Change runtime type -> Python 3 (CPU)**.
3. Run **Cell 1** (`!pip install -q ...`) to install pinned dependency versions matching `ml-service/requirements.txt`.
4. **Important**: If `pip` upgrades `numpy` or `scikit-learn`, click **Runtime -> Restart session** before continuing.
5. Run **Runtime -> Run all** (or execute cells sequentially from Section 0 to Section 13).
   - If `cardekho_dataset.csv` is not already in `ml/dataset/`, Cell 2 will open an upload prompt.
6. When Section 13 finishes, `autointel_artifacts.zip` will automatically download (containing all `.joblib` models, `car_catalog.csv`, `model_metadata.json`, `drift_baseline.json`, `artifact_manifest.json`, `inference_test_cases.json`, `requirements-inference.txt`, and `mlruns/`).

## 3. Deploying Artifacts to `ml-service/`
1. Extract `autointel_artifacts.zip` into `ml-service/artifacts/`.
2. Start FastAPI (`uvicorn main:app --port 8000`) — `inference_service.py` will automatically verify `artifact_manifest.json` SHA-256 checksums before loading models.
3. Run `python -m pytest -v` inside `ml-service/` to confirm all 6 inference tests pass.
