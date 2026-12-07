import math
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.api.routes import api_router
from app.core.config import configured_origins

app = FastAPI(
    title="AstraPlan",
    description="Space Mission Planning & Launch Simulation Platform",
    version="1.0.0",
)


def _json_safe(value: Any) -> Any:
    """Convert validation details into values accepted by strict JSON encoding."""
    if isinstance(value, float):
        if not math.isfinite(value):
            return str(value)
        return value
    if isinstance(value, dict):
        return {str(key): _json_safe(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_json_safe(item) for item in value]
    if value is None or isinstance(value, (str, int, bool)):
        return value
    return str(value)


@app.exception_handler(RequestValidationError)
async def request_validation_exception_handler(_, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": _json_safe(exc.errors())})

# ---------------------------------
# CORS Configuration
# ---------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=configured_origins(),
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
