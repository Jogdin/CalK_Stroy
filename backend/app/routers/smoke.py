from fastapi import APIRouter
from ..schemas.smoke import (
    CorridorSmokeRequest, CorridorSmokeResponse,
    AtriumSmokeRequest, AtriumSmokeResponse,
    PressurizationRequest, PressurizationResponse
)
from ..services.smoke_service import (
    calculate_corridor_smoke,
    calculate_atrium_smoke,
    calculate_pressurization
)

router = APIRouter(prefix="/smoke", tags=["Противодымная защита и подпор воздуха (СП 7.13130 / ВНИИПО)"])

@router.post("/corridor", response_model=CorridorSmokeResponse, summary="Дымоудаление из коридоров при пожаре (СП 7.13130 Раздел 7)")
def post_corridor_smoke(req: CorridorSmokeRequest):
    return calculate_corridor_smoke(req)

@router.post("/atrium", response_model=AtriumSmokeResponse, summary="Дымоудаление из атриумов и пассажей (СП 7.13130 п. 7.5)")
def post_atrium_smoke(req: AtriumSmokeRequest):
    return calculate_atrium_smoke(req)

@router.post("/pressurization", response_model=PressurizationResponse, summary="Подпор воздуха в лестничные клетки и шахты лифтов (СП 7.13130 п. 7.14)")
def post_pressurization(req: PressurizationRequest):
    return calculate_pressurization(req)
