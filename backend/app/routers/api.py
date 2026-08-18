from fastapi import APIRouter
from .climate import router as climate_router
from .thermal import router as thermal_router
from .heating import router as heating_router
from .ventilation import router as ventilation_router
from .cooling import router as cooling_router
from .smoke import router as smoke_router

api_router = APIRouter()

api_router.include_router(climate_router)
api_router.include_router(thermal_router)
api_router.include_router(heating_router)
api_router.include_router(ventilation_router)
api_router.include_router(cooling_router)
api_router.include_router(smoke_router)

@api_router.get("/health", tags=["Системные проверки"])
def health_check():
    return {
        "status": "healthy",
        "service": "CalK_Stroy Python Engineering Backend",
        "normative_base": "СП 131.13330.2025, СП 50.13330.2024, СП 60.13330.2020, СП 7.13130.2013, ГОСТ EN 378",
        "docs_url": "/docs"
    }
