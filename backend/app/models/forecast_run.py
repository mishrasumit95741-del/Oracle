import uuid

from sqlalchemy import JSON, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class ForecastRun(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "forecast_runs"

    owner_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    dataset_version_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("dataset_versions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    model_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("ml_models.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    horizon: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="pending", index=True)
    metrics_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    error_details: Mapped[str | None] = mapped_column(Text, nullable=True)

    owner: Mapped["User"] = relationship(back_populates="forecast_runs")
    dataset_version: Mapped["DatasetVersion"] = relationship(back_populates="forecast_runs")
    model: Mapped["MLModel"] = relationship(back_populates="forecast_runs")
    points: Mapped[list["ForecastPoint"]] = relationship(
        back_populates="run", cascade="all, delete-orphan"
    )
    scenarios: Mapped[list["Scenario"]] = relationship(
        back_populates="run", cascade="all, delete-orphan"
    )