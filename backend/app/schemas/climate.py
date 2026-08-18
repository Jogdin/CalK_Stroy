from typing import List, Optional
from pydantic import BaseModel, Field
from .common import CalculationBaseResponse

class ClimateCityData(BaseModel):
    id: str
    region: str
    city: str
    t_cold_092: float = Field(..., description="Температура холодной пятидневки (обесп. 0.92), °C")
    t_cold_098: float = Field(..., description="Температура наиболее холодных суток (обесп. 0.98), °C")
    t_warm_095: float = Field(..., description="Температура теплого периода (обесп. 0.95), °C")
    i_warm_095: float = Field(..., description="Энтальпия наружного воздуха теплого периода, кДж/кг")
    ht_period_temp: float = Field(..., description="Средняя температура отопительного периода, °C")
    ht_period_days: int = Field(..., description="Продолжительность отопительного периода, сут.")
    wind_winter: float = Field(..., description="Максимальная из средних скоростей ветра по румбам за январь, м/с")
    wind_summer: float = Field(..., description="Минимальная из средних скоростей ветра по румбам за июль, м/с")

class HeightGradientRequest(BaseModel):
    building_height: float = Field(..., gt=0, le=500, description="Высота здания, м")
    t_base: float = Field(..., ge=-60, le=50, description="Базовая температура на уровне земли, °C")
    gradient: float = Field(default=0.5, ge=0, le=2.0, description="Температурный градиент, °C / 100 м")
    floors_count: int = Field(default=10, gt=0, le=150, description="Количество этажей")

class FloorHeightData(BaseModel):
    floor: int
    height: float
    temperature: float

class HeightGradientResponse(CalculationBaseResponse):
    t_top: float = Field(..., description="Температура на верхней отметке здания, °C")
    delta_t: float = Field(..., description="Разность температур между землей и верхом здания, °C")
    floors: List[FloorHeightData]
