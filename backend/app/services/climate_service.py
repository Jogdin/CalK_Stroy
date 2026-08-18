import math
from typing import List
from ..schemas.climate import HeightGradientRequest, HeightGradientResponse, FloorHeightData, ClimateCityData
from ..schemas.common import NormativeReference

CITIES_DB: List[ClimateCityData] = [
    ClimateCityData(
        id="moscow",
        region="Центральный ФО",
        city="Москва",
        t_cold_092=-26.0,
        t_cold_098=-29.0,
        t_warm_095=28.5,
        i_warm_095=54.0,
        ht_period_temp=-2.2,
        ht_period_days=205,
        wind_winter=4.4,
        wind_summer=2.1,
    ),
    ClimateCityData(
        id="spb",
        region="Северо-Западный ФО",
        city="Санкт-Петербург",
        t_cold_092=-24.0,
        t_cold_098=-28.0,
        t_warm_095=26.0,
        i_warm_095=51.5,
        ht_period_temp=-1.3,
        ht_period_days=211,
        wind_winter=4.2,
        wind_summer=2.5,
    ),
    ClimateCityData(
        id="novosibirsk",
        region="Сибирский ФО",
        city="Новосибирск",
        t_cold_092=-37.0,
        t_cold_098=-41.0,
        t_warm_095=30.0,
        i_warm_095=56.0,
        ht_period_temp=-8.1,
        ht_period_days=221,
        wind_winter=4.5,
        wind_summer=2.8,
    ),
    ClimateCityData(
        id="ekaterinburg",
        region="Уральский ФО",
        city="Екатеринбург",
        t_cold_092=-32.0,
        t_cold_098=-36.0,
        t_warm_095=29.0,
        i_warm_095=53.5,
        ht_period_temp=-5.4,
        ht_period_days=218,
        wind_winter=3.8,
        wind_summer=2.2,
    ),
    ClimateCityData(
        id="sochi",
        region="Южный ФО",
        city="Сочи",
        t_cold_092=0.0,
        t_cold_098=-3.0,
        t_warm_095=31.5,
        i_warm_095=62.0,
        ht_period_temp=7.8,
        ht_period_days=118,
        wind_winter=3.0,
        wind_summer=1.9,
    ),
    ClimateCityData(
        id="yakutsk",
        region="Дальневосточный ФО",
        city="Якутск",
        t_cold_092=-52.0,
        t_cold_098=-55.0,
        t_warm_095=31.0,
        i_warm_095=55.0,
        ht_period_temp=-20.6,
        ht_period_days=252,
        wind_winter=1.5,
        wind_summer=2.7,
    ),
]

def get_climate_cities() -> List[ClimateCityData]:
    return CITIES_DB

def calculate_height_gradient(req: HeightGradientRequest) -> HeightGradientResponse:
    # СП 60.13330.2020: Градиент наружной температуры и высотная стратификация
    # Delta T = (H / 100) * Grad
    delta_t = round((req.building_height / 100.0) * req.gradient, 2)
    t_top = round(req.t_base - delta_t, 2)

    floors_data = []
    floor_height = req.building_height / req.floors_count
    for i in range(1, req.floors_count + 1):
        h = round(i * floor_height, 1)
        t_fl = round(req.t_base - (h / 100.0) * req.gradient, 2)
        floors_data.append(FloorHeightData(floor=i, height=h, temperature=t_fl))

    references = [
        NormativeReference(
            document="СП 131.13330.2025",
            clause="Таблица 3.1 / 4.1",
            title="Строительная климатология РФ",
            quote="Климатические параметры холодного и теплого периодов года для городов РФ.",
        ),
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Приложение Г (п. Г.2)",
            title="Высотный градиент температуры наружного воздуха",
            quote="Для высотных зданий изменение температуры по высоте принимается с градиентом от 0.5 до 0.65 °C на каждые 100 м высоты.",
        )
    ]

    steps = [
        f"Базовая температура на отметке 0.000 м: T_0 = {req.t_base} °C",
        f"Высота здания H = {req.building_height} м, градиент G = {req.gradient} °C/100м",
        f"Температурный перепад ΔT = (H / 100) × G = ({req.building_height} / 100) × {req.gradient} = {delta_t} °C",
        f"Температура на кровле: T_top = T_0 - ΔT = {req.t_base} - {delta_t} = {t_top} °C"
    ]

    return HeightGradientResponse(
        success=True,
        t_top=t_top,
        delta_t=delta_t,
        floors=floors_data,
        references=references,
        step_by_step=steps,
        warnings=[]
    )
