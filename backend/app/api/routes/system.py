
import psutil

from fastapi import APIRouter

router = APIRouter(
    prefix="/system",
    tags=["System Monitoring"]
)


@router.get("/metrics")
async def get_system_metrics():

    cpu_usage = psutil.cpu_percent(interval=0.5)

    memory = psutil.virtual_memory()

    disk = psutil.disk_usage("/")

    return {
        "status": "success",
        "metrics": {
            "cpu": {
                "usage_percent": cpu_usage
            },
            "memory": {
                "total_gb": round(memory.total / (1024 ** 3), 2),
                "used_gb": round(memory.used / (1024 ** 3), 2),
                "usage_percent": memory.percent
            },
            "disk": {
                "total_gb": round(disk.total / (1024 ** 3), 2),
                "used_gb": round(disk.used / (1024 ** 3), 2),
                "usage_percent": disk.percent
            }
        }
    }
