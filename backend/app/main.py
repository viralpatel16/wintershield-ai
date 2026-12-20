
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
from app.api.weather import router as weather_router
from app.api.air_quality import router as air_quality_router
from app.api.geocoding import router as geocoding_router
from app.api.analytics import router as analytics_router
from app.api.agent import router as agent_router

app = FastAPI(
    title="WinterShield AI API",
    description=(
        "AWS-powered winter intelligence platform "
        "for environmental risk analysis and "
        "outdoor activity recommendations."
    ),
    version="1.0.0"
)

# Allow local frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "project": "WinterShield AI",
        "tagline": "Smarter Decisions for Safer Winters",
        "team": "WinterByte",
        "event": "AWS Winter Hacks 2026",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/api/v1/health")
def health_check():
    return {
        "status": "healthy",
        "service": "WinterShield AI Backend",
        "version": "1.0.0"
    }

# Register API routes
app.include_router(weather_router)
app.include_router(air_quality_router)
app.include_router(geocoding_router)
app.include_router(analytics_router)
app.include_router(agent_router)
# AWS Lambda handler
handler = Mangum(app, lifespan="off")
