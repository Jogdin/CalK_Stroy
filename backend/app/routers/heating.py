from fastapi import APIRouter
from ..schemas.heating import (
    HydraulicsRequest, HydraulicsResponse,
    RadiatorRequest, RadiatorResponse,
    ExpansionTankRequest, ExpansionTankResponse
)
from ..services.heating_service import (
    calculate_hydraulics,
    calculate_radiators,
    calculate_expansion_tank
)

router = APIRouter(prefix="/heating", tags=["Отопление и гидравлика (СП 60.13330)"])

@router.post("/hydraulics", response_model=HydraulicsResponse, summary="Гидравлический расчет трубопроводов (СП 60.13330 Раздел 6)")
def post_hydraulics(req: HydraulicsRequest):
    return calculate_hydraulics(req)

@router.post("/radiators", response_model=RadiatorResponse, summary="Пересчет секций отопительных приборов (СП 60.13330 п. 6.5.4)")
def post_radiators(req: RadiatorRequest):
    return calculate_radiators(req)

@router.post("/expansion-tank", response_model=ExpansionTankResponse, summary="Подбор мембранного расширительного бака (СП 60.13330 п. 6.3.11)")
def post_expansion_tank(req: ExpansionTankRequest):
    return calculate_expansion_tank(req)
