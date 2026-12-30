# Google Colab Training Guide (`ml/AutoIntel_ML.ipynb`)

## 1. Prerequisites
- Standard free-tier Google Colab (**Python 3.12 CPU** runtime; Colab Pro / GPU not required).
- Dataset file: `ml/dataset/cardekho_dataset.csv` (upload when prompted by Cell 3 if not present).

## 2. Exact Execution Steps
1. Open [Google Colab](https://colab.research.google.com/) and upload `ml/AutoIntel_ML.ipynb`.
2. Select **Runtime -> Change runtime type -> Python 3 (CPU)**.
3. Run the setup cell (`!pip install -q mlflow==2.19.0 numpy==2.0.2 pandas==2.2.2 scikit-learn==1.6.1 xgboost==3.1.3 shap==0.50.0 joblib==1.5.3 scipy==1.16.3 numba==0.60.0 llvmlite==0.43.0`) to match `ml-service/requirements.txt`.
4. If `pip` upgrades `numpy` or `scikit-learn`, click **Runtime -> Restart session** before continuing.
5. Run **Runtime -> Run all** (sequentially executes Sections 0–13).
6. When Section 13 finishes, `autointel_artifacts.zip` will download automatically (containing all `.joblib` models, `car_catalog.csv`, `model_metadata.json`, `drift_baseline.json`, `artifact_manifest.json`, `inference_test_cases.json`, `requirements-inference.txt`, and `mlruns/`).

## 3. Deploying Artifacts to `ml-service/`
1. Extract `autointel_artifacts.zip` into `ml-service/artifacts/`.
2. Start FastAPI (`uvicorn main:app --port 8000`) — `inference_service.py` enforces fail-closed `artifact_manifest.json` SHA-256 and dependency version checks before serving.
3. Run `python -m pytest -v` inside `ml-service/` to confirm all real-artifact and synthetic tests pass.
