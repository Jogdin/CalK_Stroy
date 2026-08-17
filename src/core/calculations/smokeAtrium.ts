import { AtriumSmokeInput, AtriumSmokeResult } from '../types';

/**
 * Расчет параметров дымоудаления из помещений большого объема
 * (атриумы, торговые залы, склады со стеллажным хранением, подземные автостоянки, цехи)
 * согласно СП 7.13130.2013 Изм. 4 и методическим рекомендациям ВНИИПО МЧС РФ
 * «Расчетное определение основных параметров противодымной вентиляции зданий».
 */
export function calculateAtriumSmokeExhaust(input: AtriumSmokeInput): AtriumSmokeResult {
  const {
    roomType,
    roomAreaM2,
    roomHeightM,
    smokeFreeHeightM,
    fireAreaM2: customFireAreaM2,
    firePerimeterM: customFirePerimeterM,
    fireHeatPowerKW: customFirePowerKW,
    convectiveFraction = 0.75,
    roomTempC = 20,
    hasSprinklers = false,
    dampersCount: userDampersCount
  } = input;

  // 1. Определение характеристик очага пожара в зависимости от назначения помещения (МР ВНИИПО)
  let defaultFireAreaM2 = 9.0; // м²
  let defaultHeatPowerKW = 3000; // кВт (3.0 МВт)
  let perimeterMultiplier = 4; // квадратный/круговой очаг

  switch (roomType) {
    case 'atrium':
      defaultFireAreaM2 = hasSprinklers ? 9.0 : 16.0;
      defaultHeatPowerKW = hasSprinklers ? 2500 : 5000;
      break;
    case 'shopping_hall':
      defaultFireAreaM2 = hasSprinklers ? 12.0 : 25.0;
      defaultHeatPowerKW = hasSprinklers ? 3500 : 7500;
      break;
    case 'warehouse_rack':
      defaultFireAreaM2 = hasSprinklers ? 16.0 : 36.0;
      defaultHeatPowerKW = hasSprinklers ? 6000 : 12000;
      break;
    case 'parking_underground':
      defaultFireAreaM2 = hasSprinklers ? 12.0 : 18.0; // 1-2 автомобиля
      defaultHeatPowerKW = hasSprinklers ? 3000 : 5000; // ~3-5 МВт
      break;
    case 'industrial_hall':
      defaultFireAreaM2 = hasSprinklers ? 15.0 : 30.0;
      defaultHeatPowerKW = hasSprinklers ? 4000 : 9000;
      break;
  }

  const fireAreaM2 = customFireAreaM2 && customFireAreaM2 > 0 ? customFireAreaM2 : defaultFireAreaM2;
  const firePerimeterM = customFirePerimeterM && customFirePerimeterM > 0
    ? customFirePerimeterM
    : Number((perimeterMultiplier * Math.sqrt(fireAreaM2)).toFixed(2));
  
  const rawFirePowerKW = customFirePowerKW && customFirePowerKW > 0 ? customFirePowerKW : defaultHeatPowerKW;
  // При наличии спринклеров мощность ограничивается
  const fireHeatPowerKW = hasSprinklers && (!customFirePowerKW || customFirePowerKW > defaultHeatPowerKW)
    ? defaultHeatPowerKW
    : rawFirePowerKW;

  const convectivePowerKW = Number((fireHeatPowerKW * convectiveFraction).toFixed(1));

  // 2. Геометрия незадымляемой зоны и дымового слоя
  // Толщина дымового слоя h_sm = H - y
  const actualSmokeFreeHeightM = Math.min(roomHeightM - 0.5, Math.max(1.5, smokeFreeHeightM));
  const smokeLayerThicknessM = Number((roomHeightM - actualSmokeFreeHeightM).toFixed(2));

  // Высота пламени по Heskestad (ВНИИПО формула 17):
  // z_flame = 0.166 * (Q_c)^(2/5)
  const flameHeightM = Number((0.166 * Math.pow(convectivePowerKW, 0.4)).toFixed(2));
  const isPlumeAxisymmetric = actualSmokeFreeHeightM >= flameHeightM;

  // 3. Массовый расход дыма конвективной колонки на высоте y (МР ВНИИПО п. 3.2, формулы 16-21)
  // Для осесимметричной струи при y >= z_flame:
  // G_sm = 0.071 * Q_c^(1/3) * y^(5/3) + 0.0018 * Q_c
  // Если y < z_flame (очаг в зоне слоя): G_sm = 0.032 * Q_c^(3/5) * y
  let smokeMassFlowKgS: number;
  if (actualSmokeFreeHeightM >= flameHeightM) {
    smokeMassFlowKgS = 0.071 * Math.pow(convectivePowerKW, 1 / 3) * Math.pow(actualSmokeFreeHeightM, 5 / 3) + 0.0018 * convectivePowerKW;
  } else {
    smokeMassFlowKgS = 0.032 * Math.pow(convectivePowerKW, 3 / 5) * actualSmokeFreeHeightM;
  }

  // Альтернативная верификация по периметру очага (Zukoski / Thomas): G_sm = 0.188 * P_k * y^1.5
  const massFlowByPerimeter = 0.188 * firePerimeterM * Math.pow(actualSmokeFreeHeightM, 1.5);
  // Принимаем расчетное значение по ВНИИПО
  smokeMassFlowKgS = Number(smokeMassFlowKgS.toFixed(2));
  const smokeMassFlowKgH = Math.round(smokeMassFlowKgS * 3600);

  // 4. Среднеобъемная температура дымового слоя (СП 7 / ВНИИПО)
  // T_sm = T_0 + Q_c / (c_p * G_sm), где c_p = 1.005 кДж/(кг·°C)
  const cp = 1.005; // кДж/(кг·°C)
  const deltaTSmoke = convectivePowerKW / (cp * smokeMassFlowKgS);
  const smokeTempC = Math.round(Math.min(600, Math.max(50, roomTempC + deltaTSmoke)));

  // 5. Плотность дымовых газов: rho_sm = 353 / (273.15 + T_sm)
  const smokeDensityKgM3 = Number((353 / (273.15 + smokeTempC)).toFixed(3));

  // 6. Объемный расход вентилятора дымоудаления при температуре дыма:
  // L_sm = G_sm * 3600 / rho_sm
  const smokeVolumeFlowM3h = Math.round(smokeMassFlowKgH / smokeDensityKgM3);

  // 7. Расчет на предотвращение подсоса чистого воздуха («plugholing» / срыв факела) (СП 7 п. 7.4 / NFPA 92)
  // Критический максимальный объемный расход через одно дымоприемное отверстие:
  // V_crit = 4.16 * gamma * h_sm^(2.5) * sqrt((T_sm - T_0) / (T_sm + 273.15)), где gamma = 1.0 (в центре) или 0.5 (у стены)
  const gamma = 1.0;
  const tempRatio = (smokeTempC - roomTempC) / (smokeTempC + 273.15);
  const criticalVolumeFlowM3s = 4.16 * gamma * Math.pow(Math.max(0.5, smokeLayerThicknessM), 2.5) * Math.sqrt(Math.max(0.01, tempRatio));
  const criticalMaxFlowPerDamperM3h = Math.round(criticalVolumeFlowM3s * 3600);
  const criticalVelocityPlugholingMs = Number((criticalVolumeFlowM3s / Math.max(0.2, Math.PI * Math.pow(smokeLayerThicknessM * 0.5, 2))).toFixed(2));

  // Минимальное число дымоприемных отверстий для исключения подсоса
  const minDampersCount = Math.max(1, Math.ceil(smokeVolumeFlowM3h / Math.max(1000, criticalMaxFlowPerDamperM3h)));
  const actualDampersCount = userDampersCount && userDampersCount > 0 ? userDampersCount : minDampersCount;
  const isPlugholingPrevented = actualDampersCount >= minDampersCount;

  // 8. Общая требуемая площадь дымоприемных клапанов (при v <= 11.0 м/с по СП 7)
  const totalDamperAreaM2 = Number(((smokeVolumeFlowM3h / 3600) / 11.0).toFixed(2));

  const formulas = [
    {
      title: 'Конвективная тепловая мощность очага пожара (Q_c)',
      formulaStr: 'Q_c = φ · Q_k',
      substitutionStr: `${convectiveFraction} · ${fireHeatPowerKW} кВт`,
      resultStr: `${convectivePowerKW} кВт (Периметр очага P_k = ${firePerimeterM} м, F_k = ${fireAreaM2} м²)`,
      snipRef: 'СП 7.13130.2013 Изм. 4 / МР ВНИИПО п. 3.2'
    },
    {
      title: 'Высота пламени по Хескестаду (z_flame)',
      formulaStr: 'z_flame = 0.166 · (Q_c)^0.4',
      substitutionStr: `0.166 · (${convectivePowerKW})^0.4`,
      resultStr: `${flameHeightM} м (Незадымляемая зона y = ${actualSmokeFreeHeightM} м — ${isPlumeAxisymmetric ? 'Осесимметричный факел y ≥ z_flame' : 'Факел пересекает дымовой слой'})`,
      snipRef: 'МР ВНИИПО формула (17)'
    },
    {
      title: 'Массовый расход дыма конвективной колонки (G_sm)',
      formulaStr: 'G_sm = 0.071 · Q_c^(1/3) · y^(5/3) + 0.0018 · Q_c',
      substitutionStr: `0.071 · (${convectivePowerKW})^(1/3) · (${actualSmokeFreeHeightM})^(5/3) + 0.0018 · ${convectivePowerKW}`,
      resultStr: `${smokeMassFlowKgS} кг/с (${smokeMassFlowKgH} кг/ч)`,
      snipRef: 'СП 7.13130.2013 Изм. 4 / МР ВНИИПО формула (18)'
    },
    {
      title: 'Среднеобъемная температура дымового слоя (T_sm)',
      formulaStr: 'T_sm = T_0 + Q_c / (c_p · G_sm)',
      substitutionStr: `${roomTempC} + ${convectivePowerKW} / (1.005 · ${smokeMassFlowKgS})`,
      resultStr: `${smokeTempC} °C (ΔT = +${Math.round(deltaTSmoke)} °C)`,
      snipRef: 'СП 7.13130.2013 п. 7.4'
    },
    {
      title: 'Плотность дымовых газов (ρ_sm) и объемный расход (L_sm)',
      formulaStr: 'L_sm = 3600 · G_sm / ρ_sm, где ρ_sm = 353 / (273.15 + T_sm)',
      substitutionStr: `3600 · ${smokeMassFlowKgS} / ${smokeDensityKgM3}`,
      resultStr: `${smokeVolumeFlowM3h} м³/ч (ρ_sm = ${smokeDensityKgM3} кг/м³)`,
      snipRef: 'СП 7.13130.2013 п. 7.5'
    },
    {
      title: 'Критический расход против подсоса воздуха (Plugholing)',
      formulaStr: 'V_crit = 4.16 · γ · h_sm^2.5 · √((T_sm - T_0)/(T_sm + 273.15))',
      substitutionStr: `4.16 · 1.0 · (${smokeLayerThicknessM})^2.5 · √(${smokeTempC - roomTempC}/${smokeTempC + 273.15})`,
      resultStr: `L_max = ${criticalMaxFlowPerDamperM3h} м³/ч на 1 клапан (Мин. клапанов: ${minDampersCount} шт., Задано: ${actualDampersCount} шт. — ${isPlugholingPrevented ? 'НОРМА: Подсос исключен' : 'ОПАСНОСТЬ СРЫВА СЛОЯ'})`,
      snipRef: 'СП 7.13130.2013 п. 7.4 / МР ВНИИПО'
    }
  ];

  return {
    roomHeightM,
    smokeFreeHeightM: actualSmokeFreeHeightM,
    smokeLayerThicknessM,
    fireAreaM2,
    firePerimeterM,
    fireHeatPowerKW,
    convectivePowerKW,
    flameHeightM,
    isPlumeAxisymmetric,
    smokeMassFlowKgS,
    smokeMassFlowKgH,
    smokeTempC,
    smokeDensityKgM3,
    smokeVolumeFlowM3h,
    criticalVelocityPlugholingMs,
    criticalMaxFlowPerDamperM3h,
    minDampersCount,
    isPlugholingPrevented,
    totalDamperAreaM2,
    actualDampersCount,
    formulas
  };
}
