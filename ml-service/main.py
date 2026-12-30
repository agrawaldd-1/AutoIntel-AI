import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schemas.ml_schemas import (
    PredictPriceRequest,
    PredictPriceResponse,
    RecommendRequest,
    RecommendResponse,
    SimilarCarsRequest,
    SimilarCarsResponse,
)
from services.inference_service import ml_service


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        ml_service.load_artifacts()
    except FileNotFoundError:
        pass
    yield


app = FastAPI(
    title="AutoIntel AI ML Inference Service",
    description="FastAPI microservice for used car price valuation, conformal intervals, SHAP explainability, hybrid recommendations, KNN similarity, and K-Means segmentation.",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5000,http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {
        "status": "ok" if ml_service.loaded else "degraded",
        "artifacts_loaded": ml_service.loaded,
        "model_version": ml_service.metadata.get("model_version", "unknown"),
        "champion_model": ml_service.metadata.get("champion_model", "unknown"),
    }


@app.get("/health/live")
def liveness_check():
    return {"status": "live"}


@app.get("/health/ready")
def readiness_check():
    if not ml_service.loaded:
        raise HTTPException(status_code=503, detail="Inference artifacts not loaded.")
    return {
        "status": "ready",
        "model_version": ml_service.metadata.get("model_version", "unknown"),
        "champion_model": ml_service.metadata.get("champion_model", "unknown"),
    }


@app.get("/metadata")
def get_metadata():
    try:
        ml_service._ensure_loaded()
        return ml_service.metadata
    except FileNotFoundError:
        raise HTTPException(status_code=503, detail="ML artifacts not loaded yet.")


@app.get("/segments")
def get_segments():
    try:
        return ml_service.get_segments_summary()
    except FileNotFoundError:
        raise HTTPException(status_code=503, detail="ML artifacts not loaded yet.")


@app.post("/predict", response_model=PredictPriceResponse)
def predict_price(req: PredictPriceRequest):
    try:
        return ml_service.predict_price(req.model_dump())
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction error: {exc}")


@app.post("/recommend", response_model=RecommendResponse)
def recommend_cars(req: RecommendRequest):
    try:
        return ml_service.recommend(req.model_dump())
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Recommendation error: {exc}")


@app.post("/similar", response_model=SimilarCarsResponse)
def similar_cars(req: SimilarCarsRequest):
    try:
        return ml_service.find_similar_cars(req.car_id, req.top_k)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Similarity lookup error: {exc}")
