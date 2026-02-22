"""InsureIQ — AI Insurance Advisor API."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn

from model_service import ModelService
from schemas import CustomerInput, PredictionResponse, ExplanationResponse, AnalyticsResponse
from bundles import BUNDLES

svc: ModelService = None  # type: ignore


@asynccontextmanager
async def lifespan(app: FastAPI):
    global svc
    svc = ModelService()
    yield


app = FastAPI(
    title="InsureIQ — AI Insurance Advisor",
    description="Intelligent Insurance Bundle Recommendation API powered by LightGBM",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Endpoints ─────────────────────────────────────────────────

@app.get("/health")
async def health():
    """Health check."""
    return {
        "status": "healthy",
        "model_loaded": svc is not None,
        "n_features": len(svc.feature_cols) if svc else 0,
        "n_trees": svc.model.n_estimators if svc else 0,
    }


@app.get("/bundles")
async def get_bundles():
    """Return all 10 insurance bundle metadata."""
    return BUNDLES


@app.post("/predict")
async def predict(customer: CustomerInput):
    """Predict the best insurance bundle for a customer."""
    return svc.predict(customer.model_dump())


@app.post("/explain")
async def explain(customer: CustomerInput):
    """Explain WHY a bundle was recommended (feature contributions)."""
    return svc.explain(customer.model_dump())


@app.post("/simulate")
async def simulate(customer: CustomerInput):
    """Same as predict — used by the what-if simulator (semantically distinct)."""
    return svc.predict(customer.model_dump())


@app.get("/analytics")
async def analytics():
    """Model performance analytics for the dashboard."""
    return svc.get_analytics()


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
