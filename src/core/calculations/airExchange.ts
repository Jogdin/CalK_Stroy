import { AirExchangeInput, AirExchangeResult } from '../types';

export function calcAirExchange(input: AirExchangeInput): AirExchangeResult {
  const {
    areaM2,
    heightM,
    peopleCount = 1,
    sanitaryNormPerPersonM3h = 60,
    airChangeRatePerHour = 1.0,
    excessHeatWatts = 0,
    excessMoistureGH = 0,
    tSupplyC = 18,
    tExhaustC = 24,
    dSupplyGKg = 7.0,
    dExhaustGKg = 11.0
  } = input;

  const volumeM3 = Number((areaM2 * heightM).toFixed(1));

  // 1. По людям (санитарная норма): L = N * m
  const byPeopleM3h = peopleCount * sanitaryNormPerPersonM3h;

  // 2. По кратности воздухообмена: L = V * k
  const byRateM3h = Math.round(volumeM3 * airChangeRatePerHour);

  // 3. По избыткам явного тепла: L_q = 3.6 * Q_яв / (c * rho * (t_ух - t_пр))
  // c ~ 1.005 кДж/(кг·°C), rho ~ 1.20 кг/м³ -> c * rho ~ 1.206 кДж/(м³·°C)
  const deltaT = Math.max(1, tExhaustC - tSupplyC);
  const byHeatM3h = excessHeatWatts > 0
    ? Math.round((3.6 * excessHeatWatts) / (1.206 * deltaT))
    : 0;

  // 4. По избыткам влаги: L_w = W / (rho * (d_ух - d_пр))
  // W в г/ч, d в г/кг -> L_w = W / (1.20 * (d_ух - d_пр)) (м³/ч)
  const deltaD = Math.max(0.5, dExhaustGKg - dSupplyGKg);
  const byMoistureM3h = excessMoistureGH > 0
    ? Math.round(excessMoistureGH / (1.20 * (deltaD / 1000) * 1000))
    : 0;

  // Итоговый расчетный расход - максимум из 4 методик
  const maxFlow = Math.max(byPeopleM3h, byRateM3h, byHeatM3h, byMoistureM3h);

  let dominantReason = 'По санитарной норме на человека';
  if (maxFlow === byHeatM3h && byHeatM3h > 0) {
    dominantReason = 'По избыткам явного тепла (ассимиляция тепловыделений)';
  } else if (maxFlow === byMoistureM3h && byMoistureM3h > 0) {
    dominantReason = 'По избыткам влаги (ассимиляция влаговыделений)';
  } else if (maxFlow === byRateM3h) {
    dominantReason = 'По нормативной кратности воздухообмена';
  }

  const formulas = [
    {
      title: 'Расход воздуха по людям (санитарная норма)',
      formulaStr: 'L_люд = N_чел · m_сан',
      substitutionStr: `${peopleCount} чел · ${sanitaryNormPerPersonM3h} м³/ч`,
      resultStr: `${byPeopleM3h} м³/ч`,
      snipRef: 'СП 60.13330.2020 Приложение И'
    },
    {
      title: 'Расход воздуха по кратности (L_кратн)',
      formulaStr: 'L_кратн = V_пом · k_обм',
      substitutionStr: `${volumeM3} м³ · ${airChangeRatePerHour} 1/ч`,
      resultStr: `${byRateM3h} м³/ч`,
      snipRef: 'СП 60.13330.2020 п. 7.1.3'
    },
    ...(excessHeatWatts > 0
      ? [
          {
            title: 'Расход воздуха по избыткам тепла (L_тепл)',
            formulaStr: 'L_тепл = 3.6 · Q_яв / (c · ρ · (t_ух - t_пр))',
            substitutionStr: `3.6 · ${excessHeatWatts} / (1.005 · 1.20 · (${tExhaustC} - ${tSupplyC}))`,
            resultStr: `${byHeatM3h} м³/ч`,
            snipRef: 'СП 60.13330.2020 п. И.1'
          }
        ]
      : []),
    ...(excessMoistureGH > 0
      ? [
          {
            title: 'Расход воздуха по избыткам влаги (L_влаг)',
            formulaStr: 'L_влаг = W / (ρ · (d_ух - d_пр))',
            substitutionStr: `${excessMoistureGH} / (1.20 · (${dExhaustGKg} - ${dSupplyGKg}))`,
            resultStr: `${byMoistureM3h} м³/ч`,
            snipRef: 'СП 60.13330.2020 п. И.2'
          }
        ]
      : []),
    {
      title: 'Итоговый расчетный воздухообмен помещения (L_расч)',
      formulaStr: 'L_расч = max(L_люд, L_кратн, L_тепл, L_влаг)',
      substitutionStr: `max(${byPeopleM3h}, ${byRateM3h}, ${byHeatM3h}, ${byMoistureM3h})`,
      resultStr: `${maxFlow} м³/ч (${dominantReason})`,
      snipRef: 'СП 60.13330.2020 п. 7.1.2'
    }
  ];

  return {
    volumeM3,
    byPeopleM3h,
    byRateM3h,
    byHeatM3h,
    byMoistureM3h,
    requiredMaxFlowM3h: maxFlow,
    dominantReason,
    formulas
  };
}
