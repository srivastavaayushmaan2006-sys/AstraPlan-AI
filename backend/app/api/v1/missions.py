from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import mission_crud_enabled
from app.schemas.mission import MissionRecord, MissionResponse
from app.services.mission_repository import MissionRepository

def _require_mission_crud() -> None:
    if not mission_crud_enabled():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Server-side mission storage is disabled; use the browser-local archive.",
        )


router = APIRouter(
    prefix="/missions",
    tags=["Mission history"],
    dependencies=[Depends(_require_mission_crud)],
)
repository = MissionRepository()


@router.post("", status_code=status.HTTP_201_CREATED, response_model=MissionRecord)
def create_mission(mission: MissionResponse) -> MissionRecord:
    return repository.create(mission.model_dump())


@router.get("", response_model=list[MissionRecord])
def list_missions() -> list[MissionRecord]:
    return repository.list()


@router.get("/{mission_id}", response_model=MissionRecord)
def get_mission(mission_id: str) -> MissionRecord:
    result = repository.get(mission_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Mission not found")
    return result


@router.delete("/{mission_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_mission(mission_id: str):
    if not repository.delete(mission_id):
        raise HTTPException(status_code=404, detail="Mission not found")
