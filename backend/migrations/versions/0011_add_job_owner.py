"""add owner to jobs

Revision ID: 0011_add_job_owner
Revises: 0010
Create Date: 2026-11-28
"""

import sqlalchemy as sa
from alembic import op

revision = "0011_add_job_owner"
down_revision = "0010"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("jobs", sa.Column("owner_id", sa.Uuid(), nullable=True))

    # Jobs created before ownership existed have no valid owner. They are
    # transient background work, so remove them before enforcing NOT NULL.
    op.execute("DELETE FROM jobs WHERE owner_id IS NULL")

    op.alter_column(
        "jobs",
        "owner_id",
        existing_type=sa.Uuid(),
        nullable=False,
    )
    op.create_foreign_key(
        "fk_jobs_owner_id_users",
        "jobs",
        "users",
        ["owner_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index("ix_jobs_owner_id", "jobs", ["owner_id"])


def downgrade() -> None:
    op.drop_index("ix_jobs_owner_id", table_name="jobs")
    op.drop_constraint("fk_jobs_owner_id_users", "jobs", type_="foreignkey")
    op.drop_column("jobs", "owner_id")