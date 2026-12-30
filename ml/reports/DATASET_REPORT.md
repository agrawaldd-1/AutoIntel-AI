# Dataset Audit & Quality Report

## 1. Overview
- **File**: `cardekho_dataset.csv`
- **SHA-256**: `72481e7f9dbe00166742504d68fa5be466a0f271271c536316e1bf1af96a38b0`
- **Dimensions**: 15,411 rows x 14 columns
- **Source & Attribution**: CarDekho used-car listings via `Aditya9114/Car-price-predictor-recommender`
- **Licensing Note**: No explicit `LICENSE` file is present in the upstream repository; attribution is preserved and the raw dataset is kept unmodified.

## 2. Target Variable Definition
- **Target**: `selling_price` (INR — Indian Rupees)
- **Important Caveat**: Values represent **advertised listing prices** on the CarDekho platform, not verified final transaction prices.
- **Range**: ₹40,000 to ₹39,500,000 (Median: ₹556,000)

## 3. Data Quality Findings
- **Unnamed Index Column**: `['Unnamed: 0']` — must be dropped before modeling to avoid index leakage.
- **Missing Values**: 0 total missing cells across raw columns.
- **Duplicate Listings (excl. index)**: 167 duplicate rows detected — requires leakage-safe handling & grouped splitting.
- **Zero/Invalid Values**:
  - `seats <= 0`: 2 rows
  - `mileage <= 0`: 0 rows
  - `engine <= 0`: 0 rows
  - `max_power <= 0`: 0 rows
