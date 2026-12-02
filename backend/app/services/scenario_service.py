import uuid

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError, ValidationAppError
from app.models.scenario import Scenario
from app.repositories.forecast_point_repository import ForecastPointRepository
from app.repositories.forecast_run_repository import ForecastRunRepository
from app.repositories.model_repository import ModelRepository
from app.repositories.scenario_repository import ScenarioRepository
from app.schemas.pagination import Page
from app.schemas.scenario import ScenarioCreate, ScenarioDetail, ScenarioListItem
from app.schemas.scenario_comparison import (
    ScenarioComparison,
    ScenarioDifferencePoint,
)

SUPPORTED_ASSUMPTION_KEYS = ("scale", "delta")


def _apply_assumptions(value: float, assumptions: dict) -> float:
    scale = assumptions.get("scale")
    delta = assumptions.get("delta")
    result = value
    if scale is not None:
        result *= float(scale)
    if delta is not None:
        result += float(delta)
    return result


def _validate_assumptions(assumptions: dict) -> None:
    if not assumptions:
        raise ValidationAppError("assumptions_json must not be empty")
    unknown = set(assumptions) - set(SUPPORTED_ASSUMPTION_KEYS)
    if unknown:
        raise ValidationAppError(
            f"Unsupported assumption keys: {', '.join(sorted(unknown))}"
        )
    scale = assumptions.get("scale")
    if scale is not None and float(scale) <= 0:
        raise ValidationAppError("scale must be greater than zero")


class ScenarioService:
    def __init__(self, session: Session):
        self.session = session
        self.scenarios = ScenarioRepository(session)
        self.runs = ForecastRunRepository(session)
        self.points = ForecastPointRepository(session)
        self.models = ModelRepository(session)

    def create_for_owner(
        self, owner_id: uuid.UUID, payload: ScenarioCreate
    ) -> ScenarioDetail:
        run = self.runs.get_for_owner(payload.run_id, owner_id)
        if run is None:
            raise NotFoundError("Forecast run not found")
        if self.models.get(payload.model_id) is None:
            raise ValidationAppError("Unknown model")
        _validate_assumptions(payload.assumptions_json)

        points = self.points.list_for_run(run.id)
        if not points:
            raise ValidationAppError("Forecast run has no points to simulate")

        baseline_mean = sum(point.predicted for point in points) / len(points)
        adjusted = [
            _apply_assumptions(point.predicted, payload.assumptions_json)
            for point in points
        ]
        scenario_mean = sum(adjusted) / len(adjusted)

        scenario = Scenario(
            owner_id=owner_id,
            run_id=run.id,
            model_id=payload.model_id,
            name=payload.name,
            assumptions_json=payload.assumptions_json,
            result_summary={
                "point_count": len(points),
                "baseline_mean": baseline_mean,
                "scenario_mean": scenario_mean,
                "mean_delta": scenario_mean - baseline_mean,
            },
        )
        created = self.scenarios.create(scenario)
        self.session.commit()
        self.session.refresh(created)
        return self._detail(created)

    def list_for_owner(
        self, owner_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> Page[ScenarioListItem]:
        scenarios = self.scenarios.list_for_owner(owner_id, offset=offset, limit=limit)
        total = len(scenarios)
        items = [ScenarioListItem.model_validate(item) for item in scenarios]
        return Page[ScenarioListItem](
            items=items,
            total=total,
            page=1,
            page_size=limit,
            pages=1 if total == 0 else 1,
        )

    def get_for_owner(
        self, owner_id: uuid.UUID, scenario_id: uuid.UUID
    ) -> ScenarioDetail:
        scenario = self.scenarios.get_for_owner(scenario_id, owner_id)
        if scenario is None:
            raise NotFoundError("Scenario not found")
        return self._detail(scenario)

    def delete_for_owner(self, owner_id: uuid.UUID, scenario_id: uuid.UUID) -> None:
        scenario = self.scenarios.get_for_owner(scenario_id, owner_id)
        if scenario is None:
            raise NotFoundError("Scenario not found")
        self.scenarios.delete(scenario)
        self.session.commit()

    def compare(
        self, owner_id: uuid.UUID, scenario_id: uuid.UUID
    ) -> ScenarioComparison:
        scenario = self.scenarios.get_for_owner(scenario_id, owner_id)
        if scenario is None:
            raise NotFoundError("Scenario not found")
        assumptions = scenario.assumptions_json or {}
        baseline_points = self.points.list_for_run(scenario.run_id)
        if not baseline_points:
            raise NotFoundError("Forecast run has no points")

        differences: list[ScenarioDifferencePoint] = []
        absolute_diffs: list[float] = []
        percentage_diffs: list[float] = []
        for point in baseline_points:
            scenario_value = _apply_assumptions(point.predicted, assumptions)
            absolute = scenario_value - point.predicted
            percentage = (
                (absolute / point.predicted) * 100 if point.predicted != 0 else None
            )
            absolute_diffs.append(absolute)
            if percentage is not None:
                percentage_diffs.append(percentage)
            differences.append(
                ScenarioDifferencePoint(
                    timestamp=point.timestamp,
                    baseline=point.predicted,
                    scenario=scenario_value,
                    absolute_diff=absolute,
                    percentage_diff=percentage,
                )
            )

        mean_absolute = (
            sum(absolute_diffs) / len(absolute_diffs) if absolute_diffs else None
        )
        mean_percentage = (
            sum(percentage_diffs) / len(percentage_diffs) if percentage_diffs else None
        )
        return ScenarioComparison(
            baseline_run_id=scenario.run_id,
            scenario_id=scenario.id,
            points=differences,
            mean_absolute_diff=mean_absolute,
            mean_percentage_diff=mean_percentage,
        )

    def _detail(self, scenario: Scenario) -> ScenarioDetail:
        return ScenarioDetail.model_validate(scenario)