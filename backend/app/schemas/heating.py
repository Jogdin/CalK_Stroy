from typing import List, Optional
from pydantic import BaseModel, Field
from .common import CalculationBaseResponse

class HydraulicsRequest(BaseModel):
    flow_rate_m3_h: Optional[float] = Field(None, gt=0, description="Расход теплоносителя, м³/ч")
    heat_load_kw: Optional[float] = Field(None, gt=0, description="Тепловая нагрузка, кВт")
    delta_t: float = Field(default=20.0, gt=0, description="Температурный перепад подача/обратка, °C")
    pipe_diameter_mm: float = Field(..., gt=0, description="Внутренний диаметр трубы, мм")
    pipe_length_m: float = Field(..., gt=0, description="Длина участка трубы, м")
    roughness_mm: float = Field(default=0.01, gt=0, description="Шероховатость стенки трубы, мм")
    local_loss_coef_sum: float = Field(default=5.0, ge=0, description="Сумма коэффициентов местных сопротивлений (КМС)")
    water_temp_c: float = Field(default=80.0, description="Средняя температура воды, °C")

class HydraulicsResponse(CalculationBaseResponse):
    flow_rate_m3_h: float
    flow_velocity_m_s: float
    linear_pressure_drop_pa_m: float
    total_linear_loss_pa: float
    local_pressure_drop_pa: float
    total_pressure_drop_pa: float
    total_pressure_drop_kpa: float
    reynolds_number: float
    is_velocity_optimal: bool
    velocity_recommendation: str

class RadiatorRequest(BaseModel):
    heat_loss_watt: float = Field(..., gt=0, description="Требуемая теплоотдача прибора, Вт")
    t_inlet: float = Field(default=80.0, gt=20, description="Температура теплоносителя на входе, °C")
    t_outlet: float = Field(default=60.0, gt=20, description="Температура теплоносителя на выходе, °C")
    t_room: float = Field(default=20.0, description="Температура воздуха в помещении, °C")
    nominal_section_power_watt: float = Field(default=180.0, gt=0, description="Номинальная мощность 1 секции при dT=70°C, Вт")
    exponent_n: float = Field(default=1.3, gt=0, description="Степень температурного напора n (по СП 60)")
    connection_type: str = Field(default="side", description="Схема подключения (side, bottom, diagonal)")

class RadiatorResponse(CalculationBaseResponse):
    dt_actual: float
    correction_factor: float
    actual_section_power_watt: float
    required_sections_count: int
    total_power_watt: float

class ExpansionTankRequest(BaseModel):
    system_volume_liters: float = Field(..., gt=0, description="Полный объем системы отопления, л")
    t_max: float = Field(default=90.0, gt=20, description="Максимальная температура теплоносителя, °C")
    t_fill: float = Field(default=10.0, ge=0, description="Начальная температура заполнения, °C")
    static_height_m: float = Field(..., gt=0, description="Статическая высота системы (от бака до верхней точки), м")
    safety_valve_pressure_bar: float = Field(default=3.0, gt=0, description="Давление срабатывания предохранительного клапана, бар")
    glycol_percent: float = Field(default=0.0, ge=0, le=60, description="Процент содержания гликоля, %")

class ExpansionTankResponse(CalculationBaseResponse):
    expansion_volume_liters: float
    initial_tank_pressure_bar: float
    final_tank_pressure_bar: float
    tank_utilization_factor: float
    nominal_tank_volume_liters: float
    recommended_standard_size_liters: int
