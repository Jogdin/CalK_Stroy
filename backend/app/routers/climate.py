from typing import List
from fastapi import APIRouter
from ..schemas.climate import HeightGradientRequest, HeightGradientResponse, ClimateCityData
from ..services.climate_service import calculate_height_gradient, get_climate_cities

router = APIRouter(prefix="/climate", tags=["Климатология и наружные условия (СП 131 / СП 60)"])

@router.get("/cities", response_model=List[ClimateCityData], summary="Получить базу климатических параметров городов РФ (СП 131.13330)")
def list_cities():
    return get_climate_cities()

@router.post("/height-gradient", response_model=HeightGradientResponse, summary="Расчет высотного градиента температуры (СП 60.13330 Приложение Г)")
def post_height_gradient(req: HeightGradientRequest):
    return calculate_height_gradient(req)
