"""create forecast points

Revision ID: 0007
Revises: 0006
Create Date: 2026-11-28
"""

import sqlalchemy as sa
from alembic import op

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "forecast_points",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("run_id", sa.Uuid(), nullable=False),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False),
        sa.Column("actual", sa.Float(), nullable=True),
        sa.Column("predicted", sa.Float(), nullable=False),
        sa.Column("lower_bound", sa.Float(), nullable=True),
        sa.Column("upper_bound", sa.Float(), nullable=True),
        sa.ForeignKeyConstraint(
            ["run_id"], ["forecast_runs.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_forecast_points_run_id", "forecast_points", ["run_id"])
    op.create_index(
        "ix_forecast_points_run_timestamp",
        "forecast_points",
        ["run_id", "timestamp"],
    )


def downgrade() -> None:
    op.drop_index("ix_forecast_points_run_timestamp", table_name="forecast_points")
    op.drop_index("ix_forecast_points_run_id", table_name="forecast_points")
    op.drop_table("forecast_points")