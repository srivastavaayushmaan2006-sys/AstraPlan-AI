from fastapi import APIRouter
from pydantic import BaseModel

from app.planners.mission_planner import generate_plan
from app.schemas.mission import MissionResponse, ErrorResponse

router = APIRouter()


class MissionRequest(BaseModel):
    mission_type: str
    payload_mass: float
    budget: int


@router.get("/status")
def mission_status():
    return {
        "planner": "AstraPlan AI",
        "status": "ready",
        "version": "1.0.0",
    }


@router.post(
    "/plan",
    response_model=MissionResponse | ErrorResponse,
)
def plan_mission(request: MissionRequest):
    return generate_plan(
        mission_type=request.mission_type,
        payload_mass=request.payload_mass,
        budget=request.budget,
    )
    