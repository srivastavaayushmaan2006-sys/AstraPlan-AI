from fastapi import APIRouter, HTTPException, status

from app.schemas.mission import MissionResponse
from app.services.mission_repository import MissionRepository

router = APIRouter(prefix="/missions", tags=["Mission history"])
repository = MissionRepository()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_mission(mission: MissionResponse):
    return repository.create(mission.model_dump())


@router.get("")
def list_missions():
    return repository.list()


@router.get("/{mission_id}")
def get_mission(mission_id: str):
    result = repository.get(mission_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Mission not found")
    return result


@router.delete("/{mission_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_mission(mission_id: str):
    if not repository.delete(mission_id):
        raise HTTPException(status_code=404, detail="Mission not found")
