from typing import List, Optional
from pydantic import BaseModel, Field
from .common import CalculationBaseResponse

class CorridorSmokeRequest(BaseModel):
    corridor_length_m: float = Field(..., gt=0, description="Длина коридора, м")
    corridor_width_m: float = Field(..., gt=0, description="Ширина коридора, м")
    corridor_height_m: float = Field(..., gt=0, description="Высота коридора, м")
    door_height_m: float = Field(default=2.0, gt=0, description="Высота эвакуационной двери, м")
    door_width_m: float = Field(default=0.9, gt=0, description="Ширина эвакуационной двери, м")
    people_count: int = Field(default=50, gt=0, description="Количество эвакуирующихся людей")
    t_outside_summer: float = Field(default=28.0, description="Температура наружного воздуха летом, °C")

class CorridorSmokeResponse(CalculationBaseResponse):
    smoke_layer_thickness_m: float
    smoke_temp_c: float
    smoke_density_kg_m3: float
    smoke_mass_flow_kg_s: float
    smoke_volumetric_flow_m3_h: float
    smoke_temperature_kelvin: float

class AtriumSmokeRequest(BaseModel):
    atrium_area_m2: float = Field(..., gt=0, description="Площадь атриума в плане, м²")
    atrium_height_m: float = Field(..., gt=0, description="Полная высота атриума, м")
    perimeter_of_fire_m: float = Field(default=12.0, gt=0, description="Периметр очага пожара P, м")
    smoke_free_height_m: float = Field(default=4.0, gt=0, description="Высота незадымляемой зоны Y, м")
    fire_heat_release_kw: float = Field(default=2500.0, gt=0, description="Конвективная мощность очага пожара, кВт")

class AtriumSmokeResponse(CalculationBaseResponse):
    smoke_mass_flow_kg_s: float
    smoke_temp_c: float
    smoke_density_kg_m3: float
    smoke_volumetric_flow_m3_h: float
    minimum_exhaust_vents_area_m2: float

class PressurizationRequest(BaseModel):
    shaft_type: str = Field(default="staircase_n2", description="Тип защищаемого объема (staircase_n2, elevator_shaft)")
    building_height_m: float = Field(..., gt=0, description="Высота здания / шахты, м")
    floors_count: int = Field(..., gt=0, description="Количество этажей")
    doors_area_per_floor_m2: float = Field(default=2.0, gt=0, description="Площадь дверного проема этажа, м²")
    t_outside_winter: float = Field(default=-26.0, description="Расчетная зимняя температура, °C")
    wind_velocity_m_s: float = Field(default=4.0, ge=0, description="Скорость ветра, м/с")

class PressurizationResponse(CalculationBaseResponse):
    required_pressure_bottom_pa: float
    required_pressure_top_pa: float
    air_leakage_flow_m3_h: float
    open_door_flow_m3_h: float
    total_air_flow_m3_h: float
    is_pressure_compliant: bool
