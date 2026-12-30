from typing import List, Optional, Dict, Any, Literal
from pydantic import BaseModel, Field, model_validator


class PredictPriceRequest(BaseModel):
    brand: str = Field(..., min_length=1, examples=["Hyundai"])
    model: str = Field(..., min_length=1, examples=["i20"])
    vehicle_age: int = Field(..., ge=0, le=50, examples=[5])
    km_driven: float = Field(..., ge=0, le=2000000, examples=[45000])
    seller_type: str = Field(..., min_length=1, examples=["Individual"])
    fuel_type: str = Field(..., min_length=1, examples=["Petrol"])
    transmission_type: str = Field(..., min_length=1, examples=["Manual"])
    mileage: float = Field(..., gt=0, le=100, examples=[18.6])
    engine: float = Field(..., gt=0, le=10000, examples=[1197])
    max_power: float = Field(..., gt=0, le=2000, examples=[81.86])
    seats: int = Field(..., ge=2, le=14, examples=[5])


class ShapContribution(BaseModel):
    feature: str
    impact_log: float
    direction: str


class PredictPriceResponse(BaseModel):
    estimated_price_inr: float
    lower_bound_inr: float
    upper_bound_inr: float
    nominal_coverage: float
    model_version: str
    champion_model: str
    market_segment: str
    support_level: str = "high"
    shap_explanations: List[ShapContribution]
    drift_warnings: List[str]
    price_definition: str


class RecommendRequest(BaseModel):
    min_budget: Optional[float] = Field(None, ge=0)
    max_budget: Optional[float] = Field(None, ge=0)
    brands: Optional[List[str]] = None
    models: Optional[List[str]] = None
    fuel_type: Optional[str] = None
    transmission_type: Optional[str] = None
    min_mileage: Optional[float] = Field(None, ge=0)
    engine: Optional[float] = Field(None, gt=0)
    max_power: Optional[float] = Field(None, gt=0)
    max_km: Optional[float] = Field(None, ge=0)
    max_age: Optional[int] = Field(None, ge=0)
    seats: Optional[int] = Field(None, ge=2)
    top_k: int = Field(10, ge=1, le=30)
    allow_relaxed: bool = False
    diversify: bool = True
    max_per_model: int = Field(2, ge=1, le=10)
    sort_by: Literal["relevance", "price_asc", "price_desc", "age_asc", "mileage_desc", "km_asc"] = "relevance"

    @model_validator(mode="after")
    def check_budget_range(self):
        if self.min_budget is not None and self.max_budget is not None and self.min_budget > self.max_budget:
            raise ValueError("min_budget must not exceed max_budget")
        return self


class RecommendedCar(BaseModel):
    car_id: int
    brand: str
    model: str
    vehicle_age: int
    km_driven: float
    fuel_type: str
    transmission_type: str
    seller_type: str
    mileage: float
    engine: float
    max_power: float
    seats: int
    selling_price: float
    market_segment: str
    match_score: float
    budget_compatible: bool
    matching_preferences: List[str]
    mismatched_preferences: List[str]
    score_breakdown: Dict[str, float] = Field(default_factory=dict)
    score_explanation: str = ""


class RecommendResponse(BaseModel):
    recommendations: List[RecommendedCar]
    total_candidates: int
    relaxed_used: bool
    diversity_applied: bool = True
    diversity_fallback_used: bool = False
    unique_models_returned: int = 0
    unique_brands_returned: int = 0
    sort_scope: str = "selected_top_k"
    listing_notice: str = "Historical CarDekho dataset listings (not live dealer inventory)."
    latency_ms: float


class SimilarCarsRequest(BaseModel):
    car_id: int = Field(..., ge=0)
    top_k: int = Field(6, ge=1, le=20)


class SimilarCarsResponse(BaseModel):
    reference_car: Dict[str, Any]
    similar_cars: List[Dict[str, Any]]
    latency_ms: float
