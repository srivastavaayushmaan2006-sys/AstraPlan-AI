from fastapi import APIRouter
from fastapi.responses import Response

from app.schemas.report import ReportRequest
from app.services.report_service import ReportService

router = APIRouter(prefix="/report", tags=["Report"])


@router.post("/generate")
def generate_report(mission: ReportRequest):

    pdf = ReportService.generate_report(mission.model_dump(exclude_none=True))

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                "attachment; filename=astraplan_report.pdf"
        },
    )
