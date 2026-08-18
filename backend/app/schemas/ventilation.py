from typing import List, Optional
from pydantic import BaseModel, Field
from .common import CalculationBaseResponse

class AirExchangeRequest(BaseModel):
    area_m2: float = Field(..., gt=0, description="Площадь помещения, м²")
    height_m: float = Field(..., gt=0, description="Высота помещения, м")
    room_type: str = Field(default="office", description="Назначение помещения (office, residential, kitchen, bathroom, gym)")
    people_count: Optional[int] = Field(None, ge=0, description="Количество людей в помещении")
    rate_per_person_m3_h: float = Field(default=60.0, gt=0, description="Норма свежего воздуха на человека, м³/ч")
    multiplicity_ach: Optional[float] = Field(None, gt=0, description="Кратность воздухообмена, 1/ч")

class AirExchangeResponse(CalculationBaseResponse):
    room_volume_m3: float
    flow_by_people_m3_h: float
    flow_by_rate_m3_h: float
    design_airflow_m3_h: float
    actual_ach: float

class AerodynamicsRequest(BaseModel):
    flow_rate_m3_h: float = Field(..., gt=0, description="Расход воздуха, м³/ч")
    duct_shape: str = Field(default="round", description="Форма воздуховода (round, rectangular)")
    diameter_mm: Optional[float] = Field(None, gt=0, description="Диаметр круглого воздуховода, мм")
    width_mm: Optional[float] = Field(None, gt=0, description="Ширина прямоугольного воздуховода, мм")
    height_mm: Optional[float] = Field(None, gt=0, description="Высота прямоугольного воздуховода, мм")
    length_m: float = Field(..., gt=0, description="Длина участка воздуховода, м")
    roughness_mm: float = Field(default=0.1, gt=0, description="Абсолютная шероховатость (оцинкованная сталь 0.1 мм), мм")
    local_resistance_sum: float = Field(default=2.5, ge=0, description="Сумма коэффициентов местных сопротивлений")
    air_temp_c: float = Field(default=20.0, description="Температура воздуха, °C")

class AerodynamicsResponse(CalculationBaseResponse):
    air_velocity_m_s: float
    equivalent_diameter_mm: float
    friction_pressure_loss_pa: float
    dynamic_pressure_pa: float
    local_pressure_loss_pa: float
    total_pressure_loss_pa: float
    is_velocity_recommended: bool
    velocity_guideline: str

class RamzinPointRequest(BaseModel):
    t_db: float = Field(..., description="Температура сухого термометра, °C")
    relative_humidity_percent: float = Field(..., ge=0, le=100, description="Относительная влажность, %")
    barometric_pressure_kpa: float = Field(default=101.325, gt=0, description="Барометрическое давление, кПа")

class RamzinPointResponse(CalculationBaseResponse):
    temperature_c: float
    relative_humidity_percent: float
    moisture_content_g_kg: float
    enthalpy_kj_kg: float
    dew_point_c: float
    wet_bulb_temp_c: float
    density_kg_m3: float
    partial_vapor_pressure_kpa: float
