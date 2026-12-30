# Data Dictionary (`cardekho_dataset.csv`)

| Column | Dtype | Description | Role |
| :--- | :--- | :--- | :--- |
| `Unnamed: 0` | `int64` | Row index from CSV export (drop before modeling) | No |
| `car_name` | `object` | Combined brand + model display name | Redundant with brand + model |
| `brand` | `object` | Vehicle manufacturer (32 unique brands) | Categorical |
| `model` | `object` | Vehicle model name (120 unique models) | Categorical |
| `vehicle_age` | `int64` | Age of vehicle in years at dataset snapshot | Numerical |
| `km_driven` | `int64` | Total odometer reading in kilometers | Numerical |
| `seller_type` | `object` | Listing seller category (Individual / Dealer / Trustmark Dealer) | Categorical |
| `fuel_type` | `object` | Fuel type (Petrol / Diesel / CNG / LPG / Electric) | Categorical |
| `transmission_type` | `object` | Transmission (Manual / Automatic) | Categorical |
| `mileage` | `float64` | Fuel efficiency (km/l or km/kg) | Numerical |
| `engine` | `int64` | Engine displacement in CC | Numerical |
| `max_power` | `float64` | Maximum engine power in BHP | Numerical |
| `seats` | `int64` | Seating capacity | Numerical |
| `selling_price` | `int64` | Advertised listing price in INR (Target) | Target |
