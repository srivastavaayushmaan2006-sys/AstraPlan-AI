from fastapi import APIRouter

router = APIRouter()


@router.get("/status")
def mission_status():
    return {
        "planner": "AstraPlan AI",
        "status": "ready",
        "version": "1.0.0"
    }