from typing import List, Optional
from pydantic import BaseModel, Field
from .common import CalculationBaseResponse

class ChillerCoolingRequest(BaseModel):
    area_m2: float = Field(..., gt=0, description="Общая кондиционируемая площадь, м²")
    specific_load_w_m2: float = Field(default=100.0, gt=0, description="Удельная холодовая нагрузка, Вт/м²")
    fresh_air_flow_m3_h: float = Field(default=0.0, ge=0, description="Расход приточного наружного воздуха, м³/ч")
    t_outdoor_summer: float = Field(default=28.5, description="Расчетная наружная температура лета, °C")
    i_outdoor_summer: float = Field(default=54.0, description="Энтальпия наружного воздуха лета, кДж/кг")
    t_indoor_comfort: float = Field(default=22.0, description="Внутренняя комфортная температура, °C")
    i_indoor_comfort: float = Field(default=44.0, description="Энтальпия внутреннего воздуха, кДж/кг")
    safety_margin_percent: float = Field(default=10.0, ge=0, le=50, description="Инженерный запас мощности, %")

class ChillerCoolingResponse(CalculationBaseResponse):
    room_cooling_load_kw: float
    ventilation_cooling_load_kw: float
    total_cooling_load_kw: float
    design_chiller_capacity_kw: float
    recommended_chiller_kw: float

class RefrigerantSafetyRequest(BaseModel):
    refrigerant: str = Field(default="R410A", description="Марка хладагента (R410A, R32, R134a, R407C)")
    room_volume_m3: float = Field(..., gt=0, description="Объем наименьшего обслуживаемого помещения, м³")
    total_refrigerant_charge_kg: float = Field(..., gt=0, description="Полная заправка хладагента в системе, кг")
    has_mechanical_ventilation: bool = Field(default=False, description="Наличие аварийной механической вентиляции")

class RefrigerantSafetyResponse(CalculationBaseResponse):
    refrigerant: str
    safety_group: str
    practical_limit_kg_m3: float
    actual_concentration_kg_m3: float
    max_safe_charge_kg: float
    is_safe: bool
    status_message: str
