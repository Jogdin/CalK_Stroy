from typing import List, Optional
from pydantic import BaseModel, Field
from .common import CalculationBaseResponse

class HeatLossRequest(BaseModel):
    area: float = Field(..., gt=0, description="Площадь ограждения, м²")
    u_value: float = Field(..., gt=0, description="Коэффициент теплопередачи U, Вт/(м²·°C)")
    t_inside: float = Field(..., description="Расчетная внутренняя температура, °C")
    t_outside: float = Field(..., description="Расчетная наружная температура, °C")
    orientation_coef: float = Field(default=1.0, ge=0.8, le=1.3, description="Коэффициент ориентации по сторонам света (СП 60)")
    n_coef: float = Field(default=1.0, ge=0.4, le=1.0, description="Коэффициент положения ограждения n")

class HeatLossResponse(CalculationBaseResponse):
    heat_loss_watts: float = Field(..., description="Основные и добавочные теплопотери через ограждение, Вт")
    heat_loss_gcal_hr: float = Field(..., description="Теплопотери, Гкал/ч")
    delta_t: float = Field(..., description="Разность температур, °C")

class GroundZoneResult(BaseModel):
    zone_index: int
    zone_name: str
    area: float
    resistance: float
    heat_loss_watts: float

class GroundZonesRequest(BaseModel):
    building_width: float = Field(..., gt=0, description="Ширина здания, м")
    building_length: float = Field(..., gt=0, description="Длина здания, м")
    t_inside: float = Field(default=20.0, description="Внутренняя температура, °C")
    t_outside: float = Field(default=-26.0, description="Наружная расчетная температура, °C")
    is_insulated: bool = Field(default=False, description="Утепленный пол на грунте")
    insulation_thickness_m: float = Field(default=0.05, ge=0, description="Толщина утеплителя, м")
    insulation_lambda: float = Field(default=0.04, gt=0, description="Теплопроводность утеплителя, Вт/(м·°C)")

class GroundZonesResponse(CalculationBaseResponse):
    total_area: float
    total_heat_loss_watts: float
    zones: List[GroundZoneResult]

class WindowResistanceRequest(BaseModel):
    profile_type: str = Field(default="pvc_5chamber", description="Тип профиля окна")
    glazing_type: str = Field(default="double_low_e_argon", description="Тип стеклопакета")
    window_area: float = Field(default=2.5, gt=0, description="Площадь окна, м²")
    city_gsop: float = Field(default=4500, gt=0, description="ГСОП (градусо-сутки отопительного периода)")

class WindowResistanceResponse(CalculationBaseResponse):
    r_actual: float = Field(..., description="Фактическое приведенное сопротивление теплопередаче, м²·°C/Вт")
    r_required: float = Field(..., description="Требуемое по СП 50 сопротивление, м²·°C/Вт")
    is_compliant: bool = Field(..., description="Соответствует ли нормативу СП 50")
    reserve_percent: float = Field(..., description="Запас / дефицит, %")

class BuildingEfficiencyRequest(BaseModel):
    building_type: str = Field(default="residential", description="Тип здания")
    gsop: float = Field(..., gt=0, description="Градусо-сутки отопительного периода")
    actual_specific_energy: float = Field(..., gt=0, description="Фактический удельный расход энергии, кВт·ч/(м²·год)")

class BuildingEfficiencyResponse(CalculationBaseResponse):
    energy_class: str = Field(..., description="Класс энергоэффективности (A++, A+, A, B, C, D, E)")
    deviation_percent: float = Field(..., description="Отклонение от базового уровня, %")
    normative_specific_energy: float = Field(..., description="Нормируемый удельный расход энергии, кВт·ч/(м²·год)")
    description: str
