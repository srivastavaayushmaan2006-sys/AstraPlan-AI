from fastapi import APIRouter
from app.api.v1.mission import router as mission_router

api_router = APIRouter()

api_router.include_router(
    mission_router,
    prefix="/mission",
    tags=["Mission Planner"]
)