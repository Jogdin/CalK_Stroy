import math
from typing import List
from ..schemas.smoke import (
    CorridorSmokeRequest, CorridorSmokeResponse,
    AtriumSmokeRequest, AtriumSmokeResponse,
    PressurizationRequest, PressurizationResponse
)
from ..schemas.common import NormativeReference

def calculate_corridor_smoke(req: CorridorSmokeRequest) -> CorridorSmokeResponse:
    # СП 7.13130.2013 / Методика ВНИИПО МЧС России:
    # Удаление дыма из коридоров при пожаре в смежном помещении
    # Высота нижней границы незадымляемой зоны: h_sm = 0.5 * H_corridor or 2.0 m
    smoke_free_h = min(max(2.0, 0.55 * req.corridor_height_m), req.corridor_height_m - 0.5)
    smoke_layer_thickness = req.corridor_height_m - smoke_free_h

    # Температура дыма в коридоре T_sm по методике ВНИИПО (обычно 300..450 °C)
    t_sm_c = 320.0
    t_sm_k = t_sm_c + 273.15
    smoke_density = 353.0 / t_sm_k

    # Массовый расход дыма G_sm = k * A_door * sqrt(H_door) * ...
    # По ВНИИПО: G = k_d * B_d * H_d^1.5 * sqrt(rho_sm * (rho_out - rho_sm) * g)
    rho_out = 353.0 / (273.15 + req.t_outside_summer)
    g = 9.81

    # Коэффициент расхода проема
    mu = 0.64
    mass_flow = mu * req.door_width_m * (req.door_height_m ** 1.5) * math.sqrt(2.0 * g * (rho_out - smoke_density) * smoke_density / max(rho_out, 0.01))
    mass_flow = max(mass_flow, 2.5) # минимальный инженерный расход по нормативу

    # Объемный расход при температуре дыма: L = G / rho_sm * 3600
    vol_flow = (mass_flow / smoke_density) * 3600.0

    references = [
        NormativeReference(
            document="СП 7.13130.2013",
            clause="Раздел 7 (п. 7.4 - 7.9)",
            title="Противодымная вентиляция. Вытяжная противодымная вентиляция коридоров",
            quote="Расход продуктов горения, удаляемых системами вытяжной противодымной вентиляции, рассчитывается с учетом температуры дыма, параметров дверей и подсосов воздуха через неплотности клапанов."
        ),
        NormativeReference(
            document="Методические рекомендации ВНИИПО МЧС РФ (2013)",
            clause="Формула 1 - 5",
            title="Расчет параметров систем противодымной защиты зданий",
            quote="Определение массового и объемного расхода дыма при эвакуации людей через дверной проем горящего помещения."
        )
    ]

    steps = [
        f"Геометрия коридора: {req.corridor_length_m}×{req.corridor_width_m}×{req.corridor_height_m} м",
        f"Высота незадымляемой зоны: h_нз = {smoke_free_h:.2f} м, толщина дымового слоя h_см = {smoke_layer_thickness:.2f} м",
        f"Температура продуктов горения T_см = {t_sm_c} °C ({t_sm_k:.1f} K), плотность дыма ρ_см = {smoke_density:.3f} кг/м³",
        f"Массовый расход удаляемого дыма: G_см = {mass_flow:.2f} кг/с",
        f"Объемный расход дымоудаления: L_см = ({mass_flow:.2f} / {smoke_density:.3f}) × 3600 = {vol_flow:.0f} м³/ч"
    ]

    return CorridorSmokeResponse(
        success=True,
        smoke_layer_thickness_m=round(smoke_layer_thickness, 2),
        smoke_temp_c=t_sm_c,
        smoke_density_kg_m3=round(smoke_density, 3),
        smoke_mass_flow_kg_s=round(mass_flow, 2),
        smoke_volumetric_flow_m3_h=round(vol_flow, 0),
        smoke_temperature_kelvin=round(t_sm_k, 1),
        references=references,
        step_by_step=steps,
        warnings=[]
    )

def calculate_atrium_smoke(req: AtriumSmokeRequest) -> AtriumSmokeResponse:
    # СП 7.13130 / ВНИИПО: Формула Томаса / Хинкла для дымового факела в высоких помещениях и атриумах
    # Массовый расход дыма в плюме на высоте Y: G = 0.071 * Q_c^(1/3) * Y^(5/3) + 0.0018 * Q_c
    q_c = req.fire_heat_release_kw
    y = req.smoke_free_height_m
    
    mass_flow = 0.071 * (q_c ** (1.0 / 3.0)) * (y ** (5.0 / 3.0)) + 0.0018 * q_c

    # Температура дыма: T_sm = T_0 + Q_c / (c_p * G)
    c_p = 1.005 # кДж/(кг·К)
    t_0 = 20.0
    t_sm = t_0 + (q_c / (c_p * max(mass_flow, 0.1)))
    t_sm_k = t_sm + 273.15
    smoke_density = 353.0 / t_sm_k

    vol_flow = (mass_flow / smoke_density) * 3600.0

    # Площадь дымовых люков (естественное дымоудаление) при скорости истечения 2-3 м/с
    vents_area = (vol_flow / 3600.0) / 2.5

    references = [
        NormativeReference(
            document="СП 7.13130.2013",
            clause="Пункт 7.5",
            title="Дымоудаление из помещений большого объема (атриумов, пассажи, залов)",
            quote="Массовый расход продуктов горения для высоких пространств определяется с учетом вовлечения окружающего воздуха в восходящую конвективную струю (плюм)."
        ),
        NormativeReference(
            document="NFPA 92 / ВНИИПО 2013",
            clause="Формула восходящего факела Томаса-Хинкла",
            title="Моделирование распространения конвективной струи в атриуме",
            quote="M = 0.071 · Qc^(1/3) · Y^(5/3) + 0.0018 · Qc"
        )
    ]

    steps = [
        f"Конвективная мощность очага пожара: Q_c = {q_c} кВт, Периметр очага: P = {req.perimeter_of_fire_m} м",
        f"Высота незадымляемой зоны до нижней кромки дыма: Y = {y} м (высота атриума H = {req.atrium_height_m} м)",
        f"Массовый расход дыма в конвективной струе: G = {mass_flow:.2f} кг/с",
        f"Средняя температура дыма под куполом атриума: T_см = {t_sm:.1f} °C, плотность ρ = {smoke_density:.3f} кг/м³",
        f"Требуемая производительность системы дымоудаления: L = {vol_flow:.0f} м³/ч",
        f"Минимальная площадь дымовых люков (естественная тяга): F_люков = {vents_area:.2f} м²"
    ]

    return AtriumSmokeResponse(
        success=True,
        smoke_mass_flow_kg_s=round(mass_flow, 2),
        smoke_temp_c=round(t_sm, 1),
        smoke_density_kg_m3=round(smoke_density, 3),
        smoke_volumetric_flow_m3_h=round(vol_flow, 0),
        minimum_exhaust_vents_area_m2=round(vents_area, 2),
        references=references,
        step_by_step=steps,
        warnings=[]
    )

def calculate_pressurization(req: PressurizationRequest) -> PressurizationResponse:
    # СП 7.13130.2013: Подпор воздуха в лестничные клетки типа Н2 и лифтовые шахты
    # Требуемое избыточное давление: от 20 до 150 Па (в нижней части не менее 20 Па, в верхней не более 150 Па)
    p_bottom = 20.0
    # Гравитационный перепад давления по высоте здания: delta_P_grav = g * H * (rho_out - rho_in)
    rho_out = 353.0 / (273.15 + req.t_outside_winter)
    rho_in = 353.0 / (273.15 + 20.0)
    delta_p_grav = 9.81 * req.building_height_m * (rho_out - rho_in)
    p_top = round(p_bottom + delta_p_grav, 1)

    is_compliant = 20.0 <= p_bottom <= 150.0 and p_top <= 150.0

    # 1. Расход через закрытые двери и щели (утечки)
    # G_leak = sum(F_gap * sqrt(2 * rho * dP))
    leakage_flow = 150.0 * req.floors_count * math.sqrt(max(p_bottom, 1.0))

    # 2. Расход через открытую дверь на этаже пожара (v >= 1.3 м/с по СП 7)
    v_door = 1.3
    door_flow = req.doors_area_per_floor_m2 * v_door * 3600.0

    total_flow = leakage_flow + door_flow

    references = [
        NormativeReference(
            document="СП 7.13130.2013",
            clause="Раздел 7.14 - 7.16",
            title="Приточная противодымная вентиляция (подпор воздуха)",
            quote="Избыточное давление воздуха в шахтах лифтов и лестничных клетках должно быть не менее 20 Па и не более 150 Па при закрытых дверях. Скорость истечения воздуха через открытую дверь выхода наружу или на этаж пожара принимается не менее 1.3 м/с."
        )
    ]

    steps = [
        f"Тип шахты: {req.shaft_type}, Высота H = {req.building_height_m} м, Этажей: {req.floors_count}",
        f"Расчетное давление: внизу P_низ = {p_bottom:.1f} Па, вверху с учетом гравитации P_верх = {p_top:.1f} Па (норматив 20..150 Па)",
        f"Расход воздуха на компенсацию утечек через закрытые двери: L_ут = {leakage_flow:.0f} м³/ч",
        f"Расход воздуха через открытый дверной проем (v=1.3 м/с, S={req.doors_area_per_floor_m2} м²): L_дв = {door_flow:.0f} м³/ч",
        f"Итоговый требуемый расход вентилятора подпора: L_подп = {total_flow:.0f} м³/ч"
    ]

    return PressurizationResponse(
        success=True,
        required_pressure_bottom_pa=p_bottom,
        required_pressure_top_pa=p_top,
        air_leakage_flow_m3_h=round(leakage_flow, 0),
        open_door_flow_m3_h=round(door_flow, 0),
        total_air_flow_m3_h=round(total_flow, 0),
        is_pressure_compliant=is_compliant,
        references=references,
        step_by_step=steps,
        warnings=[] if is_compliant else [f"Давление на верхнем этаже {p_top} Па превышает предел 150 Па! Требуется рассечка лестничной клетки по высоте по СП 7.13130."]
    )
