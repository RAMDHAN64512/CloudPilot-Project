from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from app.api.routes.system import router as system_router
from app.core.config import settings
from app.core.logging import logger

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description="CloudPilot - Self-Service Cloud Infrastructure & DevOps Platform",
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus Instrumentation
Instrumentator(
    should_group_status_codes=False,
).instrument(app).expose(app)

# Routes
app.include_router(system_router)


@app.get("/", tags=["Root"])
async def root():
    return {
        "project": "CloudPilot",
        "status": "running",
        "message": "CloudPilot API is running successfully",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    logger.info("Health check endpoint accessed")

    return {
        "status": "healthy",
        "service": "CloudPilot Backend",
        "message": "API is running successfully",
    }