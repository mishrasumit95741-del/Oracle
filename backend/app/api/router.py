from fastapi import APIRouter

from app.api.routes import (
    admin,
    auth,
    datasets,
    domains,
    forecasts,
    health,
    jobs,
    models,
    reports,
    scenarios,
    users,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(datasets.router)
api_router.include_router(models.router)
api_router.include_router(forecasts.router)
api_router.include_router(jobs.router)
api_router.include_router(scenarios.router)
api_router.include_router(reports.router)
api_router.include_router(domains.router)
api_router.include_router(admin.router)