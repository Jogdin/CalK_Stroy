import math
from typing import List
from ..schemas.heating import (
    HydraulicsRequest, HydraulicsResponse,
    RadiatorRequest, RadiatorResponse,
    ExpansionTankRequest, ExpansionTankResponse
)
from ..schemas.common import NormativeReference

def calculate_hydraulics(req: HydraulicsRequest) -> HydraulicsResponse:
    # 1. Расход теплоносителя: G = Q / (c * delta_t) если задана мощность Q
    c_water = 4.187 # кДж/(кг·°C)
    density = 971.8 # кг/м³ при 80°C
    
    if req.flow_rate_m3_h is not None and req.flow_rate_m3_h > 0:
        flow_m3_h = req.flow_rate_m3_h
    elif req.heat_load_kw is not None and req.heat_load_kw > 0:
        # G (кг/ч) = 3600 * Q(кВт) / (4.187 * dT)
        mass_flow_kg_h = (3600.0 * req.heat_load_kw) / (c_water * req.delta_t)
        flow_m3_h = mass_flow_kg_h / density
    else:
        flow_m3_h = 1.0

    flow_m3_s = flow_m3_h / 3600.0
    d_m = req.pipe_diameter_mm / 1000.0
    area_m2 = (math.pi * d_m ** 2) / 4.0

    # Скорость v = Q / A
    velocity = flow_m3_s / area_m2

    # Число Рейнольдса Re = (v * d) / nu
    # Кинематическая вязкость воды при 80°C ~ 0.365e-6 м²/с
    nu = 0.365e-6
    reynolds = (velocity * d_m) / nu

    # Коэффициент гидравлического трения лямбда (формула Альтшуля)
    k_e = req.roughness_mm / 1000.0
    if reynolds < 2320:
        friction_factor = 64.0 / max(reynolds, 1.0)
    else:
        friction_factor = 0.11 * ((k_e / d_m) + (68.0 / reynolds)) ** 0.25

    # Удельные линейные потери: R = lambda/d * (rho * v^2 / 2) [Па/м]
    dyn_p = (density * velocity ** 2) / 2.0
    r_pa_m = (friction_factor / d_m) * dyn_p
    linear_loss_pa = r_pa_m * req.pipe_length_m

    # Местные потери: Z = sum(xi) * dyn_p
    local_loss_pa = req.local_loss_coef_sum * dyn_p
    total_loss_pa = linear_loss_pa + local_loss_pa
    total_loss_kpa = total_loss_pa / 1000.0

    # Проверка скорости по СП 60 (для жилья 0.3-0.7 м/с, для магистралей 0.8-1.5 м/с)
    is_optimal = 0.25 <= velocity <= 1.5
    if velocity < 0.25:
        guideline = "Скорость занижена (< 0.25 м/с): риск завоздушивания и заиливания труб."
    elif velocity > 1.5:
        guideline = "Скорость превышает 1.5 м/с: высокий гидравлический шум и эрозия фитингов."
    else:
        guideline = "Скорость потока находится в оптимальном диапазоне по СП 60.13330."

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Раздел 6 (п. 6.3.3 - 6.3.6), Приложение И",
            title="Гидравлический расчет трубопроводов систем водяного отопления",
            quote="Потери давления на трение и местные сопротивления определяются с учетом характеристик шероховатости труб и допустимых скоростей теплоносителя."
        )
    ]

    steps = [
        f"Расход теплоносителя: G = {flow_m3_h:.3f} м³/ч",
        f"Внутренний диаметр: d = {req.pipe_diameter_mm} мм, Скорость потока: v = {velocity:.2f} м/с",
        f"Число Рейнольдса Re = {int(reynolds)}, коэффициент гидравлического трения λ = {friction_factor:.4f}",
        f"Удельные линейные потери: R = {r_pa_m:.1f} Па/м, потери по длине L={req.pipe_length_m}м: {linear_loss_pa:.0f} Па",
        f"Местные сопротивления (Σζ={req.local_loss_coef_sum}): Z = {local_loss_pa:.0f} Па",
        f"Суммарные потери давления участка: ΔP_общ = {total_loss_pa:.0f} Па ({total_loss_kpa:.2f} кПа)"
    ]

    return HydraulicsResponse(
        success=True,
        flow_rate_m3_h=round(flow_m3_h, 3),
        flow_velocity_m_s=round(velocity, 2),
        linear_pressure_drop_pa_m=round(r_pa_m, 1),
        total_linear_loss_pa=round(linear_loss_pa, 1),
        local_pressure_drop_pa=round(local_loss_pa, 1),
        total_pressure_drop_pa=round(total_loss_pa, 1),
        total_pressure_drop_kpa=round(total_loss_kpa, 2),
        reynolds_number=round(reynolds, 0),
        is_velocity_optimal=is_optimal,
        velocity_recommendation=guideline,
        references=references,
        step_by_step=steps,
        warnings=[] if is_optimal else [guideline]
    )

def calculate_radiators(req: RadiatorRequest) -> RadiatorResponse:
    # Температурный напор по СП 60: ΔT = (t_вх + t_вых)/2 - t_пом
    t_avg = (req.t_inlet + req.t_outlet) / 2.0
    dt_actual = t_avg - req.t_room

    # Стандартный температурный напор (dT_norm = 70°C)
    dt_norm = 70.0
    correction_factor = (dt_actual / dt_norm) ** req.exponent_n

    # Схема подключения
    conn_k = {"side": 1.0, "diagonal": 1.02, "bottom": 0.90}.get(req.connection_type, 1.0)
    actual_section_power = req.nominal_section_power_watt * correction_factor * conn_k

    sections_count = math.ceil(req.heat_loss_watt / max(actual_section_power, 1.0))
    total_power = round(sections_count * actual_section_power, 1)

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Раздел 6.5 (п. 6.5.4)",
            title="Пересчет теплоотдачи отопительных приборов",
            quote="Тепловой поток отопительного прибора при отличных от нормативных условиях определяется по степени температурного напора."
        )
    ]

    steps = [
        f"Средняя температура прибора: T_ср = ({req.t_inlet} + {req.t_outlet})/2 = {t_avg:.1f} °C",
        f"Фактический температурный напор: Δt_фактич = {t_avg:.1f} - {req.t_room} = {dt_actual:.1f} °C",
        f"Коэффициент пересчета: K = (Δt / 70)^{req.exponent_n} × K_схемы = {correction_factor * conn_k:.3f}",
        f"Фактическая теплоотдача 1 секции: q_секции = {actual_section_power:.1f} Вт",
        f"Требуемое число секций: N = ceil({req.heat_loss_watt} / {actual_section_power:.1f}) = {sections_count} шт. (Итоговая мощность: {total_power} Вт)"
    ]

    return RadiatorResponse(
        success=True,
        dt_actual=round(dt_actual, 1),
        correction_factor=round(correction_factor * conn_k, 3),
        actual_section_power_watt=round(actual_section_power, 1),
        required_sections_count=sections_count,
        total_power_watt=total_power,
        references=references,
        step_by_step=steps,
        warnings=[]
    )

def calculate_expansion_tank(req: ExpansionTankRequest) -> ExpansionTankResponse:
    # СП 60.13330.2020: Методика подбора мембранного расширительного бака
    # Коэффициент температурного расширения воды e:
    delta_t = req.t_max - req.t_fill
    # Базовое расширение воды до 90°C ~ 3.55% + надбавка на гликоль
    e_water = 0.00045 * delta_t + (req.glycol_percent * 0.0003)
    
    # Объем расширения: V_e = V_sys * e
    v_e = req.system_volume_liters * e_water
    # Водяной затвор (минимум 0.5% объема или 3 литра)
    v_wr = max(3.0, req.system_volume_liters * 0.005)

    # Начальное давление P0 (статическое давление столба + 0.2-0.3 бар)
    p_static_bar = req.static_height_m / 10.2
    p0_bar = max(1.0, round(p_static_bar + 0.3, 2))

    # Максимальное давление Pe (на 0.5 бар ниже предохранительного клапана)
    pe_bar = max(p0_bar + 0.5, round(req.safety_valve_pressure_bar - 0.5, 2))

    # Коэффициент заполнения бака (коэффициент использования объема): df = (Pe_abs - P0_abs) / Pe_abs
    pe_abs = pe_bar + 1.0
    p0_abs = p0_bar + 1.0
    df = (pe_abs - p0_abs) / pe_abs

    v_nominal = (v_e + v_wr) / max(df, 0.1)

    # Стандартные типоразмеры баков
    standard_sizes = [8, 12, 18, 24, 35, 50, 80, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000]
    recommended_size = standard_sizes[-1]
    for s in standard_sizes:
        if s >= v_nominal:
            recommended_size = s
            break

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Раздел 6.3 (п. 6.3.11)",
            title="Подбор мембранных расширительных сосудов закрытых систем отопления",
            quote="Объем расширительного бака определяется исходя из температурного расширения объема теплоносителя и коэффициента полезного использования объема мембраны."
        )
    ]

    steps = [
        f"Объем системы V_sys = {req.system_volume_liters} л, нагрев от {req.t_fill}°C до {req.t_max}°C",
        f"Коэффициент расширения e = {e_water:.4f}, объем расширения V_e = {v_e:.1f} л",
        f"Давление предварительной накачки P0 = {p0_bar:.2f} бар, предельное давление Pe = {pe_bar:.2f} бар",
        f"Коэффициент использования мембраны df = ({pe_abs:.2f} - {p0_abs:.2f}) / {pe_abs:.2f} = {df:.3f}",
        f"Расчетный объем бака: V_расч = ({v_e:.1f} + {v_wr:.1f}) / {df:.3f} = {v_nominal:.1f} л",
        f"Рекомендованный типоразмер по стандартному ряду: {recommended_size} л"
    ]

    return ExpansionTankResponse(
        success=True,
        expansion_volume_liters=round(v_e, 2),
        initial_tank_pressure_bar=p0_bar,
        final_tank_pressure_bar=pe_bar,
        tank_utilization_factor=round(df, 3),
        nominal_tank_volume_liters=round(v_nominal, 1),
        recommended_standard_size_liters=recommended_size,
        references=references,
        step_by_step=steps,
        warnings=[]
    )
