import math
from typing import List
from ..schemas.cooling import (
    ChillerCoolingRequest, ChillerCoolingResponse,
    RefrigerantSafetyRequest, RefrigerantSafetyResponse
)
from ..schemas.common import NormativeReference

def calculate_chiller_cooling(req: ChillerCoolingRequest) -> ChillerCoolingResponse:
    # 1. Холодовая нагрузка помещений (явное и скрытое тепло)
    room_load_kw = (req.area_m2 * req.specific_load_w_m2) / 1000.0

    # 2. Нагрузка на охлаждение наружного приточного воздуха
    # Q_vent (кВт) = L (м³/ч) * rho * (I_нар - I_внутр) / 3600
    rho_air = 1.2
    if req.fresh_air_flow_m3_h > 0 and req.i_outdoor_summer > req.i_indoor_comfort:
        delta_i = req.i_outdoor_summer - req.i_indoor_comfort
        vent_load_kw = (req.fresh_air_flow_m3_h * rho_air * delta_i) / 3600.0
    else:
        vent_load_kw = 0.0

    total_load_kw = room_load_kw + vent_load_kw
    margin_factor = 1.0 + (req.safety_margin_percent / 100.0)
    design_capacity = total_load_kw * margin_factor

    # Рекомендованный типоразмер чиллера (округление вверх с шагом 5-10 кВт)
    if design_capacity <= 50:
        recommended_kw = math.ceil(design_capacity / 5.0) * 5.0
    else:
        recommended_kw = math.ceil(design_capacity / 10.0) * 10.0

    references = [
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Раздел 8 (п. 8.1 - 8.4)",
            title="Холодоснабжение систем кондиционирования воздуха",
            quote="Холодопроизводительность холодильных машин выбирается по сумме расчетных теплопритоков в помещения и нагрузки на обработку приточного воздуха с учетом коэффициента неодновременности."
        )
    ]

    steps = [
        f"Холодовая нагрузка помещений (S = {req.area_m2} м² × {req.specific_load_w_m2} Вт/м²): Q_пом = {room_load_kw:.2f} кВт",
        f"Нагрузка вентиляции (L = {req.fresh_air_flow_m3_h} м³/ч, ΔI = {req.i_outdoor_summer - req.i_indoor_comfort:.1f} кДж/кг): Q_вент = {vent_load_kw:.2f} кВт",
        f"Суммарная тепловая нагрузка: Q_сумм = {total_load_kw:.2f} кВт",
        f"Расчетная мощность чиллера с коэффициентом запаса {req.safety_margin_percent}%: Q_расч = {design_capacity:.2f} кВт",
        f"Рекомендованная номинальная холодопроизводительность чиллера: {recommended_kw:.0f} кВт"
    ]

    return ChillerCoolingResponse(
        success=True,
        room_cooling_load_kw=round(room_load_kw, 2),
        ventilation_cooling_load_kw=round(vent_load_kw, 2),
        total_cooling_load_kw=round(total_load_kw, 2),
        design_chiller_capacity_kw=round(design_capacity, 2),
        recommended_chiller_kw=recommended_kw,
        references=references,
        step_by_step=steps,
        warnings=[]
    )

def calculate_refrigerant_safety(req: RefrigerantSafetyRequest) -> RefrigerantSafetyResponse:
    # ГОСТ EN 378-1-2014 / СП 60.13330.2020 (Приложение Б): Безопасность холодильных систем
    # Практический предел концентрации (Practical Limit) в кг/м³
    refrigerant_data = {
        "R410A": {"limit": 0.44, "group": "A1 (нетоксичный, негорючий)"},
        "R32": {"limit": 0.061, "group": "A2L (слабогорючий, малотоксичный)"},
        "R134a": {"limit": 0.25, "group": "A1 (нетоксичный, негорючий)"},
        "R407C": {"limit": 0.31, "group": "A1 (нетоксичный, негорючий)"},
        "R290": {"limit": 0.008, "group": "A3 (горючий пропан)"}
    }

    info = refrigerant_data.get(req.refrigerant.upper(), {"limit": 0.44, "group": "A1"})
    limit = info["limit"]
    safety_group = info["group"]

    # Фактическая концентрация при полной утечке в наименьшее помещение: C = M / V
    actual_concentration = req.total_refrigerant_charge_kg / req.room_volume_m3
    max_safe_charge = limit * req.room_volume_m3

    is_safe = actual_concentration <= limit

    if is_safe:
        status_msg = f"Концентрация {actual_concentration:.3f} кг/м³ не превышает нормативный предел {limit} кг/м³. Безопасно."
    else:
        status_msg = f"ОПАСНО: Концентрация {actual_concentration:.3f} кг/м³ превышает ПДК ({limit} кг/м³)! Требуется разбивка VRF контуров, клапаны безопасности или аварийная вентиляция."

    references = [
        NormativeReference(
            document="ГОСТ EN 378-1-2014",
            clause="Раздел 5 / Приложение С",
            title="Требования к предельной концентрации хладагента в помещениях с постоянным пребыванием людей",
            quote="Практический предел концентрации хладагента (кг/м³) рассчитывается для наименьшего обслуживаемого помещения при полной утечке всей массы заправки."
        ),
        NormativeReference(
            document="СП 60.13330.2020",
            clause="Пункт 8.11",
            title="Требования к размещению холодильных установок и фреонопроводов VRF систем",
            quote="При превышении практического предела концентрации хладагента обязательно применение систем контроля загазованности и аварийной вентиляции."
        )
    ]

    steps = [
        f"Хладагент: {req.refrigerant.upper()} (Класс {safety_group}), ПДК = {limit} кг/м³",
        f"Объем наименьшего помещения: V = {req.room_volume_m3} м³, Полная заправка: M = {req.total_refrigerant_charge_kg} кг",
        f"Фактическая концентрация при разгерметизации: C = {req.total_refrigerant_charge_kg} / {req.room_volume_m3} = {actual_concentration:.4f} кг/м³",
        f"Максимально допустимая безопасная заправка для данного объема: M_max = {max_safe_charge:.2f} кг",
        f"Вердикт: {'БЕЗОПАСНО' if is_safe else 'ПРЕВЫШЕНИЕ ПДК (ТРЕБУЮТСЯ МЕРЫ ЗАЩИТЫ)'}"
    ]

    return RefrigerantSafetyResponse(
        success=True,
        refrigerant=req.refrigerant.upper(),
        safety_group=safety_group,
        practical_limit_kg_m3=limit,
        actual_concentration_kg_m3=round(actual_concentration, 4),
        max_safe_charge_kg=round(max_safe_charge, 2),
        is_safe=is_safe,
        status_message=status_msg,
        references=references,
        step_by_step=steps,
        warnings=[] if is_safe else [status_msg]
    )
