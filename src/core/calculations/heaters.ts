export interface HeaterCalcInput {
  airFlowM3h: number;
  tInC: number;
  tOutC: number;
  mode: 'heating' | 'cooling';
  recoveryEfficiencyPercent?: number; // КПД рекуператора (например 65%)
  tExhaustRoomC?: number; // 22°C
  humidityExhaustPercent?: number; // 45%
}

export interface HeaterCalcResult {
  heatCapacityWatts: number;
  heatCapacityKW: number;
  airDensityKgM3: number;
  massFlowKgH: number;
  // С рекуператором:
  tAfterRecoveryC?: number;
  heatRecoveredWatts?: number;
  heatPowerAfterRecoveryWatts?: number;
  frostRisk: boolean;
  frostExhaustTempC?: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export function calcHeaters(input: HeaterCalcInput): HeaterCalcResult {
  const {
    airFlowM3h,
    tInC,
    tOutC,
    mode,
    recoveryEfficiencyPercent = 0,
    tExhaustRoomC = 22,
    humidityExhaustPercent = 45
  } = input;

  const cAir = 1.005; // кДж/(кг·°C)
  const airDensityKgM3 = Number((353 / (273.15 + tInC)).toFixed(3));
  const massFlowKgH = Number((airFlowM3h * airDensityKgM3).toFixed(1));

  const deltaT = Math.abs(tOutC - tInC);
  // Q = L * rho * c * deltaT / 3600 (кВт)
  const heatCapacityKW = Number(((massFlowKgH * cAir * deltaT) / 3600).toFixed(2));
  const heatCapacityWatts = Math.round(heatCapacityKW * 1000);

  let tAfterRecoveryC: number | undefined;
  let heatRecoveredWatts: number | undefined;
  let heatPowerAfterRecoveryWatts: number | undefined;
  let frostRisk = false;
  let frostExhaustTempC: number | undefined;

  if (mode === 'heating' && recoveryEfficiencyPercent > 0) {
    const eta = recoveryEfficiencyPercent / 100;
    // Температура после рекуператора: t_рек = t_нар + eta * (t_вых - t_нар)
    tAfterRecoveryC = Number((tInC + eta * (tExhaustRoomC - tInC)).toFixed(1));
    const deltaTRecovered = tAfterRecoveryC - tInC;
    heatRecoveredWatts = Math.round((massFlowKgH * cAir * deltaTRecovered) / 3.6);

    const deltaTRemaining = Math.max(0, tOutC - tAfterRecoveryC);
    heatPowerAfterRecoveryWatts = Math.round((massFlowKgH * cAir * deltaTRemaining) / 3.6);

    // Температура вытяжного воздуха после теплообменника:
    // t_вых.после = t_вых - eta * (t_вых - t_нар)
    frostExhaustTempC = Number((tExhaustRoomC - eta * (tExhaustRoomC - tInC)).toFixed(1));
    // Если температура вытяжки ниже 0°C - риск обмерзания конденсата
    if (frostExhaustTempC <= 0) {
      frostRisk = true;
    }
  }

  return {
    heatCapacityWatts,
    heatCapacityKW,
    airDensityKgM3,
    massFlowKgH,
    tAfterRecoveryC,
    heatRecoveredWatts,
    heatPowerAfterRecoveryWatts,
    frostRisk,
    frostExhaustTempC,
    formulas: [
      {
        title: mode === 'heating' ? 'Тепловая мощность калорифера (Q_нагр)' : 'Холодильная мощность охладителя (Q_охл)',
        formulaStr: 'Q = G · c · |t_кон - t_нач| / 3600',
        substitutionStr: `${massFlowKgH} кг/ч · 1.005 · |${tOutC} - (${tInC})| / 3600`,
        resultStr: `${heatCapacityKW} кВт (${heatCapacityWatts} Вт)`,
        snipRef: 'СП 60.13330.2020 п. 7.9'
      },
      ...(tAfterRecoveryC !== undefined
        ? [
            {
              title: 'Температура притока после рекуператора (t_рек)',
              formulaStr: 't_рек = t_н + η_рек · (t_ух - t_н)',
              substitutionStr: `${tInC} + ${(recoveryEfficiencyPercent / 100).toFixed(2)} · (${tExhaustRoomC} - (${tInC}))`,
              resultStr: `${tAfterRecoveryC} °C (Экономия мощности: ${(
                (heatRecoveredWatts || 0) / 1000
              ).toFixed(2)} кВт, остаточная мощность догрева: ${(
                (heatPowerAfterRecoveryWatts || 0) / 1000
              ).toFixed(2)} кВт)`,
              snipRef: 'СП 60.13330.2020 п. 7.4.4'
            },
            {
              title: 'Проверка вытяжки на риск обмерзания рекуператора',
              formulaStr: 't_ух.вых = t_ух - η_рек · (t_ух - t_н)',
              substitutionStr: `${tExhaustRoomC} - ${(recoveryEfficiencyPercent / 100).toFixed(2)} · (${tExhaustRoomC} - (${tInC}))`,
              resultStr: `${frostExhaustTempC} °C (${frostRisk ? 'ВНИМАНИЕ: РИСК ОБМЕРЗАНИЯ! Требуется преднагрев или байпас' : 'В норме: обмерзание отсутствует'})`,
              snipRef: 'СП 60.13330.2020 п. 7.4.5'
            }
          ]
        : [])
    ]
  };
}
