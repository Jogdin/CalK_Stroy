from fastapi import APIRouter
from ..schemas.cooling import (
    ChillerCoolingRequest, ChillerCoolingResponse,
    RefrigerantSafetyRequest, RefrigerantSafetyResponse
)
from ..services.cooling_service import (
    calculate_chiller_cooling,
    calculate_refrigerant_safety
)

router = APIRouter(prefix="/cooling", tags=["Кондиционирование и холодоснабжение (СП 60 / ГОСТ EN 378)"])

@router.post("/chiller-capacity", response_model=ChillerCoolingResponse, summary="Расчет холодопроизводительности чиллера (СП 60.13330 Раздел 8)")
def post_chiller_capacity(req: ChillerCoolingRequest):
    return calculate_chiller_cooling(req)

@router.post("/refrigerant-safety", response_model=RefrigerantSafetyResponse, summary="Проверка концентрации хладагента на безопасность (ГОСТ EN 378 / СП 60)")
def post_refrigerant_safety(req: RefrigerantSafetyRequest):
    return calculate_refrigerant_safety(req)
