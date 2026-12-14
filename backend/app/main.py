
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from app.core.config import settings
from app.api.routes import system as system_router
from app.api.routes import aws as aws_router


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description="CloudPilot - Self-Service Cloud Infrastructure & DevOps Platform"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Prometheus Metrics
Instrumentator().instrument(app).expose(app)


# API Routes
app.include_router(system_router.router)
app.include_router(aws_router.router)


@app.get("/")
def root():
    return {
        "project": "CloudPilot",
        "status": "running",
        "message": "CloudPilot API is running successfully"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "CloudPilot Backend",
        "message": "API is running successfully"
    }
