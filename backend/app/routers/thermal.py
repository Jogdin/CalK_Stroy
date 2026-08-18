from fastapi import APIRouter
from ..schemas.thermal import (
    HeatLossRequest, HeatLossResponse,
    GroundZonesRequest, GroundZonesResponse,
    WindowResistanceRequest, WindowResistanceResponse,
    BuildingEfficiencyRequest, BuildingEfficiencyResponse
)
from ..services.thermal_service import (
    calculate_heat_loss,
    calculate_ground_floor_zones,
    calculate_window_resistance,
    calculate_building_efficiency
)

router = APIRouter(prefix="/thermal", tags=["Теплотехника и теплопотери (СП 50 / СП 60)"])

@router.post("/heat-loss", response_model=HeatLossResponse, summary="Расчет теплопотерь через ограждение (СП 60.13330 Формула Г.1)")
def post_heat_loss(req: HeatLossRequest):
    return calculate_heat_loss(req)

@router.post("/ground-zones", response_model=GroundZonesResponse, summary="Расчет теплопотерь полов по 4 зонам (СП 60.13330 п. Г.3)")
def post_ground_zones(req: GroundZonesRequest):
    return calculate_ground_floor_zones(req)

@router.post("/window-resistance", response_model=WindowResistanceResponse, summary="Проверка приведенного сопротивления окон по ГСОП (СП 50.13330 Табл. 3)")
def post_window_resistance(req: WindowResistanceRequest):
    return calculate_window_resistance(req)

@router.post("/building-efficiency", response_model=BuildingEfficiencyResponse, summary="Определение класса энергетической эффективности здания (СП 50.13330 Табл. 15)")
def post_building_efficiency(req: BuildingEfficiencyRequest):
    return calculate_building_efficiency(req)
