# Architecture & Engineering Decisions (DECISIONS.md)

## ADR-001: Single Offline ML Notebook (`ml/AutoIntel_ML.ipynb`)
- **Decision**: Consolidate all offline ML workflows (audit, EDA, preprocessing, training, tuning, conformal calibration, recommendation, K-Means, SHAP, MLflow, artifact export) into `ml/AutoIntel_ML.ipynb`.
- **Rationale**: Enforces Google Colab compatibility, reproducible sequential `Run All` execution, and interview-ready Hinglish educational explanations without fragmented offline training scripts.

## ADR-002: Native Deployment Stack (No Docker / Redis / Celery)
- **Decision**: Use `package.json`, `requirements.txt`, Python virtual environments, Render native runtimes (Node.js & Python), Vercel (React), and MongoDB Atlas.
- **Rationale**: Keeps deployment lightweight, zero-cost, and aligned with project constraints.

## ADR-003: Leakage-Safe 4-Way Data Partitioning
- **Decision**: Partition data into Train, Validation, Conformal Calibration, and untouched Final Test splits (with duplicate-listing group awareness).
- **Rationale**: Prevents target/preprocessing leakage, ensures valid hyperparameter selection, and keeps conformal calibration independent of model selection and final testing.

## ADR-004: Tree-Based Regression Without Unnecessary Scaling
- **Decision**: Do not apply `StandardScaler` to numerical inputs for Random Forest / XGBoost regression; apply `StandardScaler` exclusively for distance-based models (KNN, numerical similarity, K-Means).
- **Rationale**: Decision trees are invariant to monotonic feature scaling, whereas Euclidean/cosine distance metrics require standardized scales.
