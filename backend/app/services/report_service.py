import csv
import io
import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.repositories.forecast_point_repository import ForecastPointRepository
from app.repositories.forecast_run_repository import ForecastRunRepository
from app.schemas.metrics import Metrics
from app.schemas.report import ReportMetadata, ReportSummary

DEFAULT_SECTIONS = [
    "summary",
    "metrics",
    "forecast",
    "provenance",
    "caveats",
]

DEFAULT_CAVEATS = [
    "Baseline forecasts are naive/seasonal-naive references, not production models.",
    "Metrics are computed on a held-out tail of the series and may not generalize.",
    "Scenario and report outputs are decision support only, not guarantees.",
]


class ReportService:
    def __init__(self, session: Session):
        self.session = session
        self.runs = ForecastRunRepository(session)
        self.points = ForecastPointRepository(session)

    def _load_run(self, owner_id: uuid.UUID, run_id: uuid.UUID):
        run = self.runs.get_for_owner(run_id, owner_id)
        if run is None:
            raise NotFoundError("Forecast run not found")
        return run

    def build_summary(self, owner_id: uuid.UUID, run_id: uuid.UUID) -> ReportSummary:
        run = self._load_run(owner_id, run_id)
        metrics = self._metrics(run.metrics_json)
        metadata = ReportMetadata(
            run_id=run.id,
            dataset_version_id=run.dataset_version_id,
            model_id=run.model_id,
            horizon=run.horizon,
            metrics=metrics,
            generated_at=datetime.now(timezone.utc),
        )
        return ReportSummary(
            metadata=metadata,
            sections=list(DEFAULT_SECTIONS),
            caveats=list(DEFAULT_CAVEATS),
        )

    def export_csv(self, owner_id: uuid.UUID, run_id: uuid.UUID) -> str:
        run = self._load_run(owner_id, run_id)
        points = self.points.list_for_run(run.id)
        buffer = io.StringIO()
        writer = csv.writer(buffer)
        writer.writerow(["timestamp", "actual", "predicted", "lower_bound", "upper_bound"])
        for point in points:
            writer.writerow(
                [
                    point.timestamp.isoformat(),
                    "" if point.actual is None else point.actual,
                    point.predicted,
                    "" if point.lower_bound is None else point.lower_bound,
                    "" if point.upper_bound is None else point.upper_bound,
                ]
            )
        return buffer.getvalue()

    @staticmethod
    def _metrics(raw: dict | None) -> Metrics | None:
        if not raw:
            return None
        return Metrics(
            mae=float(raw.get("mae", 0.0)),
            rmse=float(raw.get("rmse", 0.0)),
            mape=raw.get("mape"),
            count=raw.get("count"),
        )