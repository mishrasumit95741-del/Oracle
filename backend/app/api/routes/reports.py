import uuid

from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.schemas.report import ReportSummary
from app.services.report_service import ReportService

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/{run_id}", response_model=ReportSummary)
def get_report(
    run_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ReportSummary:
    return ReportService(db).build_summary(user.id, run_id)


@router.get("/{run_id}/export")
def export_report(
    run_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    csv_text = ReportService(db).export_csv(user.id, run_id)
    return Response(
        content=csv_text,
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="forecast-{run_id}.csv"'
        },
    )