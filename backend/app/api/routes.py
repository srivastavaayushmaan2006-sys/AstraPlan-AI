from fastapi import APIRouter

from app.api.v1.mission import router as mission_router
from app.api.v1.report import router as report_router
from app.api.v1.orbit import router as orbit_router
from app.api.v1.missions import router as missions_router

api_router = APIRouter()

api_router.include_router(
    mission_router,
    prefix="/mission",
    tags=["Mission"],
)

api_router.include_router(
    report_router,
    tags=["Report"],
)

api_router.include_router(orbit_router)
api_router.include_router(missions_router)
