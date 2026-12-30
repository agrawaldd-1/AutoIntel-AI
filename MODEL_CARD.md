# Model Card — AutoIntel AI (`v1.1.1`)

## Model Overview
- **Version**: `1.1.1`
- **Champion Model**: `XGBoost_Baseline` (selected on Validation RMSE & MAE across 4 evaluated configurations: `RandomForest_Baseline`, `RandomForest_Tuned`, `XGBoost_Baseline`, `XGBoost_Tuned`)
- **Task**: Used car advertised listing price valuation in INR (`selling_price`), paired with 90% Split Conformal Prediction intervals, local SHAP feature attributions, Hybrid TF-IDF + KNN recommendation, and K-Means market segmentation (`K = 3`).
- **Training Environment**: Google Colab (Python 3.12.16, `numpy==2.0.2`, `pandas==2.2.2`, `scikit-learn==1.6.1`, `xgboost==3.1.3`, `shap==0.50.0`, `joblib==1.5.3`, `mlflow==2.19.0`).

## Dataset & Attribution
- **Dataset**: `cardekho_dataset.csv` (15,411 listings; SHA-256 `72481e7f9dbe00166742504d68fa5be466a0f271271c536316e1bf1af96a38b0`).
- **Target Definition**: **Advertised listing price** in INR, NOT verified final transaction price.
- **Redistribution Notice**: Upstream repository (`Aditya9114/Car-price-predictor-recommender`) has no explicit `LICENSE` file; public redistribution permissions remain unresolved.

## Performance Metrics (Verified v1.1.1)
| Configuration | Val MAE (INR) | Val RMSE (INR) | Val R² (INR) |
| :--- | :--- | :--- | :--- |
| `XGBoost_Baseline` (Champion) | ₹91,224.78 | ₹173,308.76 | 0.9468 |
| `XGBoost_Tuned` | ₹93,255.96 | ₹183,722.55 | 0.9402 |
| `RandomForest_Tuned` | ₹95,501.23 | ₹197,084.47 | 0.9312 |
| `RandomForest_Baseline` | ₹96,131.72 | ₹199,357.79 | 0.9296 |

- **Diagnostic Test Metrics (`XGBoost_Baseline`)**: MAE ₹119,567.09 | RMSE ₹831,912.99 | R² (INR) 0.6654 | R² (log) 0.9425 | MedAE ₹50,686.48.
- **Split Conformal Prediction (90% Nominal)**: Empirical test coverage **90.9505%**, average width ₹408,292.
- **K-Means Segmentation**: `K = 3`, Silhouette ≈ 0.268, Stability ARI ≈ 0.996.

## Caveats & Limitations
1. **Test-Set Inspection**: The test split was previously inspected in Phase 9 and is reported as a diagnostic check rather than an independent holdout confirmation.
2. **Rare Luxury Vehicles**: Singleton/ultra-rare luxury brands (`Ferrari`, `Rolls-Royce`, `Bentley`, `Mercedes-AMG`) have 1–3 training samples; inference returns `low_ood` / `moderate` support warnings.
3. **Log-Scale R²**: `R² (log)` is not reported as INR prediction accuracy.
