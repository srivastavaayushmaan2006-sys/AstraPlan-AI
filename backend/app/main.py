from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import api_router

app = FastAPI(
    title="AstraPlan",
    description="Space Mission Planning & Launch Simulation Platform",
    version="1.0.0",
)

# ---------------------------------
# CORS Configuration
# ---------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://astra-plan-ai.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------
# API Routes
# ---------------------------------

app.include_router(
    api_router,
    prefix="/api/v1",
)

# ---------------------------------
# Root Endpoint
# ---------------------------------

@app.get("/")
def root():
    return {
        "message": "Welcome to AstraPlan 🚀"
    }

# ---------------------------------
# Health Check
# ---------------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }