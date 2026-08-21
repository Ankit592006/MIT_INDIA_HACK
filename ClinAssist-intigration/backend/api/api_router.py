from fastapi import APIRouter
from api.endpoints import transcribe, health_companion

api_router = APIRouter(prefix="/api")
api_router.include_router(transcribe.router, tags=["transcribe"])
api_router.include_router(health_companion.router, prefix="/health-companion", tags=["health-companion"])
