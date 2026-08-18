import math
from typing import List
from ..schemas.ventilation import (
    AirExchangeRequest, AirExchangeResponse,
    AerodynamicsRequest, AerodynamicsResponse,
    RamzinPointRequest, RamzinPointResponse
)
from ..schemas.common import NormativeReference

def calculate_air_exchange(req: AirExchangeRequest) -> AirExchangeResponse:
    volume = req.area_m2 * req.height_m

    # Расчет по людям (СП 60: 60 м3/ч при отсутствии естественного проветривания, 40 м3/ч при проветривании)
    flow_people = 0.0
    if req.people_count is not None and req.people_count > 0:
        flow_people = req.people_count * req.rate_per_person_m3_h

    # Расчет по кратности
    flow_rate = 0.0
    if req.multiplicity_ach is not None and req.multiplicity_ach > 0:
        flow_rate = volume * req.multiplicity_ach
    else:
        # Стандартные минимальные кратности по СП 60 / СанПиН
        default_ach = {"office": 2.5, "residential": 1.0, "kitchen": 3.0, "bathroom": 4.0, "gym": 4.0}.get(req.room_type, 1.5)
        flow_rate = volume * default_ach

    design_flow = max(flow_people, flow_rate)
    actual_ach = round(design_flow / volume, 2)

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Приложение В / Таблица В.1",
            title="Нормы расхода наружного воздуха для помещений",
            quote="Расход наружного воздуха в помещениях следует принимать по наибольшему из расходов, требуемых по санитарно-гигиеническим нормам, кратности или расчету на ассимиляцию вредностей."
        )
    ]

    steps = [
        f"Объем обслуживаемого помещения: V = {req.area_m2} м² × {req.height_m} м = {volume:.1f} м³",
        f"Расход по нормам на человека: L_чел = {req.people_count or 0} чел × {req.rate_per_person_m3_h} м³/ч = {flow_people:.1f} м³/ч",
        f"Расход по кратности воздухообмена: L_кратн = {flow_rate:.1f} м³/ч",
        f"Итоговый расчетный расход приточного воздуха (по максимуму): L = {design_flow:.1f} м³/ч (фактическая кратность {actual_ach} 1/ч)"
    ]

    return AirExchangeResponse(
        success=True,
        room_volume_m3=round(volume, 1),
        flow_by_people_m3_h=round(flow_people, 1),
        flow_by_rate_m3_h=round(flow_rate, 1),
        design_airflow_m3_h=round(design_flow, 1),
        actual_ach=actual_ach,
        references=references,
        step_by_step=steps,
        warnings=[]
    )

def calculate_aerodynamics(req: AerodynamicsRequest) -> AerodynamicsResponse:
    # Плотность воздуха при T: rho = 353 / (273.15 + T)
    rho = 353.0 / (273.15 + req.air_temp_c)

    # Площадь сечения и эквивалентный диаметр
    if req.duct_shape == "rectangular" and req.width_mm and req.height_mm:
        w_m = req.width_mm / 1000.0
        h_m = req.height_mm / 1000.0
        area_m2 = w_m * h_m
        # Эквивалентный гидравлический диаметр d_eq = 2*a*b / (a + b)
        d_eq_mm = (2.0 * req.width_mm * req.height_mm) / (req.width_mm + req.height_mm)
    else:
        d_mm = req.diameter_mm if req.diameter_mm else 200.0
        d_m = d_mm / 1000.0
        area_m2 = (math.pi * d_m ** 2) / 4.0
        d_eq_mm = d_mm

    flow_m3_s = req.flow_rate_m3_h / 3600.0
    velocity = flow_m3_s / max(area_m2, 0.0001)

    # Динамическое давление: Pd = rho * v^2 / 2
    dyn_p = (rho * velocity ** 2) / 2.0

    # Потери на трение (коэффициент трения lambda по Альтшулю)
    d_eq_m = d_eq_mm / 1000.0
    k_e = req.roughness_mm / 1000.0
    nu_air = 15.06e-6 # вязкость воздуха
    reynolds = (velocity * d_eq_m) / nu_air
    friction_lambda = 0.11 * ((k_e / d_eq_m) + (68.0 / max(reynolds, 1000.0))) ** 0.25

    # R = (lambda / d) * Pd
    r_pa_m = (friction_lambda / d_eq_m) * dyn_p
    friction_loss = r_pa_m * req.length_m

    # Местные потери: Z = sum(xi) * Pd
    local_loss = req.local_resistance_sum * dyn_p
    total_loss = friction_loss + local_loss

    # Рекомендации по скорости СП 60
    is_rec = 2.0 <= velocity <= 8.0
    if velocity < 2.0:
        guide = "Скорость занижена (< 2.0 м/с) - неоправданно увеличен размер и стоимость воздуховода."
    elif velocity > 8.0:
        guide = "Скорость превышает 8.0 м/с - высокий аэродинамический шум, требуется шумоглушение."
    else:
        guide = "Скорость воздуха оптимальна для магистральных и ответвительных воздуховодов."

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Приложение И (п. И.1 - И.4)",
            title="Аэродинамический расчет систем вентиляции и кондиционирования воздуха",
            quote="Потери давления в воздуховоде состоят из потерь на трение по длине и местных сопротивлений в фасонных элементах."
        )
    ]

    steps = [
        f"Расход воздуха: L = {req.flow_rate_m3_h} м³/ч, Эквивалентный диаметр: d_экв = {d_eq_mm:.1f} мм",
        f"Скорость воздуха: v = {velocity:.2f} м/с, Динамическое давление: P_дин = {dyn_p:.1f} Па",
        f"Линейные потери давления на трение: ΔP_тр = {friction_loss:.1f} Па (R = {r_pa_m:.2f} Па/м)",
        f"Местные сопротивления (Σζ = {req.local_resistance_sum}): ΔP_местн = {local_loss:.1f} Па",
        f"Полные потери давления на участке: ΔP_полн = {total_loss:.1f} Па"
    ]

    return AerodynamicsResponse(
        success=True,
        air_velocity_m_s=round(velocity, 2),
        equivalent_diameter_mm=round(d_eq_mm, 1),
        friction_pressure_loss_pa=round(friction_loss, 1),
        dynamic_pressure_pa=round(dyn_p, 1),
        local_pressure_loss_pa=round(local_loss, 1),
        total_pressure_loss_pa=round(total_loss, 1),
        is_velocity_recommended=is_rec,
        velocity_guideline=guide,
        references=references,
        step_by_step=steps,
        warnings=[] if is_rec else [guide]
    )

def calculate_ramzin_point(req: RamzinPointRequest) -> RamzinPointResponse:
    # Термодинамика влажного воздуха (Диаграмма Рамзина / ASHRAE Psychrometrics)
    t = req.t_db
    phi = req.relative_humidity_percent / 100.0
    p_bar = req.barometric_pressure_kpa

    # Давление насыщенного водяного пара P_sat (формула Магнуса-Тетенса) в кПа
    if t >= 0:
        p_sat = 0.61078 * math.exp((17.27 * t) / (t + 237.3))
    else:
        p_sat = 0.61078 * math.exp((21.875 * t) / (t + 265.5))

    # Парциальное давление водяного пара P_v
    p_v = phi * p_sat

    # Влагосодержание d (г/кг сухого воздуха): d = 622 * (p_v / (p_bar - p_v))
    d = 622.0 * (p_v / max(p_bar - p_v, 0.001))

    # Энтальпия I (кДж/кг с.в.): I = 1.006 * t + (d / 1000) * (2501 + 1.805 * t)
    enthalpy = 1.006 * t + (d / 1000.0) * (2501.0 + 1.805 * t)

    # Точка росы T_dp
    alpha = ((17.27 * t) / (t + 237.3)) + math.log(max(phi, 0.0001))
    t_dp = (237.3 * alpha) / (17.27 - alpha)

    # Температура мокрого термометра (аппроксимация Сталла)
    tw = t * math.atan(0.151977 * ((req.relative_humidity_percent + 8.313659) ** 0.5)) + \
         math.atan(t + req.relative_humidity_percent) - \
         math.atan(req.relative_humidity_percent - 1.676331) + \
         0.00391838 * (req.relative_humidity_percent ** 1.5) * math.atan(0.023101 * req.relative_humidity_percent) - \
         4.686035

    # Плотность воздуха: rho = (P_dry / (R_dry * T)) + (P_v / (R_v * T))
    t_kelvin = t + 273.15
    r_dry = 0.287058 # кДж/(кг·К)
    r_vapor = 0.46152 # кДж/(кг·К)
    rho = ((p_bar - p_v) / (r_dry * t_kelvin)) + (p_v / (r_vapor * t_kelvin))

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Приложение Г (п. Г.4)",
            title="I-d диаграмма влажного воздуха Л.К. Рамзина",
            quote="Термодинамические свойства влажного воздуха: энтальпия, влагосодержание, точка росы и температура мокрого термометра."
        )
    ]

    steps = [
        f"Температура сухого термометра: T = {t} °C, Относительная влажность: φ = {req.relative_humidity_percent} %",
        f"Давление насыщения P_нас = {p_sat:.3f} кПа, Парциальное давление пара P_п = {p_v:.3f} кПа",
        f"Влагосодержание d = {d:.2f} г/кг сух.в.",
        f"Удельная энтальпия I = {enthalpy:.2f} кДж/кг",
        f"Точка росы T_росы = {t_dp:.1f} °C, Температура мокрого термометра T_м = {tw:.1f} °C, Плотность ρ = {rho:.3f} кг/м³"
    ]

    return RamzinPointResponse(
        success=True,
        temperature_c=round(t, 2),
        relative_humidity_percent=round(req.relative_humidity_percent, 1),
        moisture_content_g_kg=round(d, 2),
        enthalpy_kj_kg=round(enthalpy, 2),
        dew_point_c=round(t_dp, 2),
        wet_bulb_temp_c=round(tw, 2),
        density_kg_m3=round(rho, 3),
        partial_vapor_pressure_kpa=round(p_v, 3),
        references=references,
        step_by_step=steps,
        warnings=[]
    )
