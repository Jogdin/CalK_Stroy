import math
from typing import List
from ..schemas.thermal import (
    HeatLossRequest, HeatLossResponse,
    GroundZonesRequest, GroundZonesResponse, GroundZoneResult,
    WindowResistanceRequest, WindowResistanceResponse,
    BuildingEfficiencyRequest, BuildingEfficiencyResponse
)
from ..schemas.common import NormativeReference

def calculate_heat_loss(req: HeatLossRequest) -> HeatLossResponse:
    # СП 60.13330.2020 Приложение Г: Q = A * U * (t_in - t_out) * n * (1 + sum(beta))
    delta_t = req.t_inside - req.t_outside
    q_watts = req.area * req.u_value * delta_t * req.n_coef * req.orientation_coef
    q_watts = round(q_watts, 1)
    q_gcal = round(q_watts * 0.859845e-6, 6)

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Приложение Г (формула Г.1)",
            title="Расчет основных и добавочных теплопотерь через ограждающие конструкции",
            quote="Q = A · K · (tв - tн) · n · (1 + Σβ)"
        ),
        NormativeReference(
            document="СП 50.13330.2024",
            clause="Раздел 5",
            title="Теплозащитная оболочка здания и коэффициент теплопередачи U",
            quote="U = 1 / R_0_пр"
        )
    ]

    steps = [
        f"Разность расчетных температур: ΔT = t_в ({req.t_inside} °C) - t_н ({req.t_outside} °C) = {delta_t:.1f} °C",
        f"Коэффициент теплопередачи: U = {req.u_value} Вт/(м²·°C)",
        f"Площадь конструкции A = {req.area} м², коэфф. ориентации β_общ = {req.orientation_coef}, коэфф. положения n = {req.n_coef}",
        f"Теплопотери Q = {req.area} × {req.u_value} × {delta_t:.1f} × {req.n_coef} × {req.orientation_coef} = {q_watts} Вт ({q_gcal} Гкал/ч)"
    ]

    return HeatLossResponse(
        success=True,
        heat_loss_watts=q_watts,
        heat_loss_gcal_hr=q_gcal,
        delta_t=round(delta_t, 2),
        references=references,
        step_by_step=steps,
        warnings=[]
    )

def calculate_ground_floor_zones(req: GroundZonesRequest) -> GroundZonesResponse:
    # СП 60.13330.2020: Методика разбивки пола на 4 зоны по 2 метра
    width = min(req.building_width, req.building_length)
    length = max(req.building_width, req.building_length)
    total_area = round(width * length, 2)
    delta_t = req.t_inside - req.t_outside

    # Базовые сопротивления зон по СП 60: I=2.1, II=4.3, III=8.6, IV=14.2 (м²·°C/Вт)
    base_r = [2.1, 4.3, 8.6, 14.2]
    insulation_r = 0.0
    if req.is_insulated and req.insulation_lambda > 0:
        insulation_r = req.insulation_thickness_m / req.insulation_lambda

    r_zones = [round(r + insulation_r, 2) for r in base_r]

    # Геометрический расчет площадей зон (полосы шириной 2 м вдоль наружных стен)
    # Зона 1: полоса 0..2 м
    p_outer = 2 * (length + width)
    area_1 = min(total_area, max(0.0, 2.0 * p_outer - 4 * 4))
    
    # Зона 2: полоса 2..4 м
    w2 = max(0.0, width - 4.0)
    l2 = max(0.0, length - 4.0)
    rem_area_1 = w2 * l2
    area_2 = max(0.0, (total_area - area_1) - rem_area_1)

    # Зона 3: полоса 4..6 м
    w3 = max(0.0, width - 8.0)
    l3 = max(0.0, length - 8.0)
    rem_area_2 = w3 * l3
    area_3 = max(0.0, rem_area_1 - rem_area_2)

    # Зона 4: оставшаяся центральная часть
    area_4 = max(0.0, total_area - (area_1 + area_2 + area_3))

    areas = [round(area_1, 2), round(area_2, 2), round(area_3, 2), round(area_4, 2)]
    zone_names = ["Зона I (0 - 2 м)", "Зона II (2 - 4 м)", "Зона III (4 - 6 м)", "Зона IV (центр)"]

    zones_res: List[GroundZoneResult] = []
    total_watts = 0.0

    for i in range(4):
        q_z = round((areas[i] / r_zones[i]) * delta_t, 1) if areas[i] > 0 else 0.0
        total_watts += q_z
        zones_res.append(GroundZoneResult(
            zone_index=i + 1,
            zone_name=zone_names[i],
            area=areas[i],
            resistance=r_zones[i],
            heat_loss_watts=q_z
        ))

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Приложение Г (п. Г.3)",
            title="Расчет теплопотерь полов на грунте и стен, соприкасающихся с грунтом",
            quote="Полы на грунте делятся на полосы шириной 2 м, параллельные наружным стенам (зоны I, II, III и IV с базовыми сопротивлениями R1=2.1, R2=4.3, R3=8.6, R4=14.2 м²·°C/Вт)."
        )
    ]

    steps = [
        f"Размеры здания в плане: {length} м × {width} м, общая площадь S = {total_area} м²",
        f"Температурный напор: ΔT = {req.t_inside} - ({req.t_outside}) = {delta_t:.1f} °C",
        f"Сопротивление утеплителя: R_ут = {insulation_r:.2f} м²·°C/Вт" if req.is_insulated else "Пол неутепленный",
        f"Суммарные теплопотери пола на грунте: Q_пол = {round(total_watts, 1)} Вт"
    ]

    return GroundZonesResponse(
        success=True,
        total_area=total_area,
        total_heat_loss_watts=round(total_watts, 1),
        zones=zones_res,
        references=references,
        step_by_step=steps,
        warnings=[]
    )

def calculate_window_resistance(req: WindowResistanceRequest) -> WindowResistanceResponse:
    # СП 50.13330.2024: Таблица 3 (Требуемое сопротивление светопрозрачных конструкций в зависимости от ГСОП)
    # Формула интерполяции СП 50: R_req = a * GSOP + b
    # Для жилых зданий: при ГСОП <= 2000 R_req = 0.3; при ГСОП 4000 R_req = 0.52; при ГСОП 6000 R_req = 0.60
    gsop = req.city_gsop
    r_required = round(0.00005 * gsop + 0.30, 2)
    r_required = max(0.30, min(0.85, r_required))

    profile_r = {
        "pvc_3chamber": 0.55,
        "pvc_5chamber": 0.72,
        "wood_euro": 0.68,
        "aluminum_warm": 0.58
    }.get(req.profile_type, 0.70)

    glazing_r = {
        "single": 0.20,
        "double_clear": 0.35,
        "double_low_e": 0.59,
        "double_low_e_argon": 0.72,
        "triple_low_e_argon": 0.88
    }.get(req.glazing_type, 0.72)

    # Приведенное сопротивление окна (комбинация профиля 25% и остекления 75%)
    r_actual = round(0.25 * profile_r + 0.75 * glazing_r, 2)
    is_compliant = r_actual >= r_required
    reserve_percent = round(((r_actual - r_required) / r_required) * 100.0, 1)

    references = [
        NormativeReference(
            document="СП 50.13330.2024",
            clause="Таблица 3, пункт 5.2",
            title="Нормируемые значения приведенного сопротивления теплопередаче окон",
            quote="R_o_тр для светопрозрачных конструкций определяется в зависимости от градусо-суток отопительного периода (ГСОП)."
        )
    ]

    steps = [
        f"ГСОП района строительства: {gsop} °C·сут",
        f"Требуемое приведенное сопротивление: R_тр = {r_required} м²·°C/Вт",
        f"Фактическое сопротивление стеклопакета и профиля: R_факт = {r_actual} м²·°C/Вт",
        f"Результат проверки по СП 50: {'СООТВЕТСТВУЕТ (Запас ' + str(reserve_percent) + '%)' if is_compliant else 'НЕ СООТВЕТСТВУЕТ (Дефицит ' + str(abs(reserve_percent)) + '%)'}"
    ]

    return WindowResistanceResponse(
        success=True,
        r_actual=r_actual,
        r_required=r_required,
        is_compliant=is_compliant,
        reserve_percent=reserve_percent,
        references=references,
        step_by_step=steps,
        warnings=[] if is_compliant else ["Сопротивление окна ниже нормативного требования СП 50.13330.2024!"]
    )

def calculate_building_efficiency(req: BuildingEfficiencyRequest) -> BuildingEfficiencyResponse:
    # СП 50.13330.2024 Таблица 15: Классы энергетической эффективности зданий
    # Базовый удельный расход q_req зависит от ГСОП
    base_specific = round(120.0 * (req.gsop / 4000.0) ** 0.5, 1)
    dev = round(((req.actual_specific_energy - base_specific) / base_specific) * 100.0, 1)

    if dev <= -50.0:
        energy_class = "A++"
        desc = "Высочайший класс (экономия более 50%)"
    elif dev <= -40.0:
        energy_class = "A+"
        desc = "Повышенный класс (экономия от 40% до 50%)"
    elif dev <= -30.0:
        energy_class = "A"
        desc = "Очень высокий класс (экономия от 30% до 40%)"
    elif dev <= -15.0:
        energy_class = "B"
        desc = "Высокий класс (экономия от 15% до 30%)"
    elif dev <= 5.0:
        energy_class = "C"
        desc = "Нормальный базовый класс (от -15% до +5%)"
    elif dev <= 25.0:
        energy_class = "D"
        desc = "Пониженный класс (перерасход от 5% до 25%)"
    else:
        energy_class = "E"
        desc = "Низкий класс (перерасход более 25% - не допускается для новостроек)"

    references = [
        NormativeReference(
            document="СП 50.13330.2024",
            clause="Таблица 15 (п. 10.1)",
            title="Классы энергетической эффективности жилых и общественных зданий",
            quote="Класс энергетической эффективности присваивается на основе отклонения расчетного удельного годового расхода энергии на отопление и вентиляцию от базового уровня."
        )
    ]

    steps = [
        f"ГСОП: {req.gsop} °C·сут, Базовый удельный норматив: {base_specific} кВт·ч/(м²·год)",
        f"Фактический удельный расход: {req.actual_specific_energy} кВт·ч/(м²·год)",
        f"Отклонение от базового уровня: {dev:+.1f} %",
        f"Присвоенный класс энергоэффективности: {energy_class} ({desc})"
    ]

    return BuildingEfficiencyResponse(
        success=True,
        energy_class=energy_class,
        deviation_percent=dev,
        normative_specific_energy=base_specific,
        description=desc,
        references=references,
        step_by_step=steps,
        warnings=[] if dev <= 5.0 else ["Класс D/E требует разработки энергосберегающих мероприятий по СП 50."]
    )
