from fastapi import APIRouter
from ..schemas.ventilation import (
    AirExchangeRequest, AirExchangeResponse,
    AerodynamicsRequest, AerodynamicsResponse,
    RamzinPointRequest, RamzinPointResponse
)
from ..services.ventilation_service import (
    calculate_air_exchange,
    calculate_aerodynamics,
    calculate_ramzin_point
)

router = APIRouter(prefix="/ventilation", tags=["Вентиляция и психрометрия (СП 60.13330)"])

@router.post("/air-exchange", response_model=AirExchangeResponse, summary="Расчет воздухообмена по людям и кратностям (СП 60.13330 Табл. В.1)")
def post_air_exchange(req: AirExchangeRequest):
    return calculate_air_exchange(req)

@router.post("/aerodynamics", response_model=AerodynamicsResponse, summary="Аэродинамический расчет сети воздуховодов (СП 60.13330 Приложение И)")
def post_aerodynamics(req: AerodynamicsRequest):
    return calculate_aerodynamics(req)

@router.post("/ramzin-point", response_model=RamzinPointResponse, summary="Термодинамические свойства влажного воздуха (I-d диаграмма Рамзина)")
def post_ramzin_point(req: RamzinPointRequest):
    return calculate_ramzin_point(req)
