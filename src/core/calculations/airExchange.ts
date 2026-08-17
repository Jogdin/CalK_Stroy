import { AirExchangeInput, AirExchangeResult } from '../types';

export function calcAirExchange(input: AirExchangeInput): AirExchangeResult {
  const {
    areaM2,
    heightM,
    peopleCount,
    sanitaryNormPerPersonM3h = 60,
    airChangeRatePerHour,
    excessHeatWatts,
    excessMoistureGH,
    tSupplyC = 18,
    tExhaustC = 24,
    dSupplyGKg = 7.0,
    dExhaustGKg = 10.5
  } = input;

  const volumeM3 = Number((areaM2 * heightM).toFixed(1));

  // 1. По людям: L1 = N * m (м³/ч)
  const byPeopleM3h = Math.round(peopleCount * sanitaryNormPerPersonM3h);

  // 2. По кратности: L2 = V * k (м³/ч)
  let byRateM3h = 0;
  if (airChangeRatePerHour && airChangeRatePerHour > 0) {
    byRateM3h = Math.round(volumeM3 * airChangeRatePerHour);
  }

  // 3. По явным избыткам тепла: L_q = 3.6 * Q_яв / (c * rho * (t_ух - t_пр))
  // c = 1.005 кДж/(кг·°C), rho = 1.2 кг/м³ -> c * rho ~ 1.206
  let byHeatM3h = 0;
  if (excessHeatWatts && excessHeatWatts > 0 && tExhaustC > tSupplyC) {
    const deltaT = tExhaustC - tSupplyC;
    byHeatM3h = Math.round((3.6 * excessHeatWatts) / (1.206 * deltaT));
  }

  // 4. По влаговыделениям: L_w = W / (rho * (d_ух - d_пр))
  let byMoistureM3h = 0;
  if (excessMoistureGH && excessMoistureGH > 0 && dExhaustGKg > dSupplyGKg) {
    const deltaD = dExhaustGKg - dSupplyGKg;
    const rhoAir = 1.2;
    byMoistureM3h = Math.round(excessMoistureGH / (rhoAir * deltaD));
  }

  // Определение доминирующего расхода:
  const flows = [
    { name: 'По людям (санитарная норма)', val: byPeopleM3h },
    { name: 'По кратности воздухообмена', val: byRateM3h },
    { name: 'По избыткам явного тепла', val: byHeatM3h },
    { name: 'По избыткам влаги', val: byMoistureM3h }
  ];

  flows.sort((a, b) => b.val - a.val);
  const requiredMaxFlowM3h = flows[0].val;
  const dominantReason = flows[0].name;

  return {
    volumeM3,
    byPeopleM3h,
    byRateM3h,
    byHeatM3h,
    byMoistureM3h,
    requiredMaxFlowM3h,
    dominantReason,
    formulas: [
      {
        title: 'Расход воздуха по людям (L_чел)',
        formulaStr: 'L_чел = N_чел · m_норм',
        substitutionStr: `${peopleCount} чел · ${sanitaryNormPerPersonM3h} м³/ч`,
        resultStr: `${byPeopleM3h} м³/ч`,
        snipRef: 'СП 60.13330.2020 Приложение И.1'
      },
      {
        title: 'Расход по избыткам явного тепла (L_q)',
        formulaStr: 'L_q = 3.6 · Q_яв / (c · ρ · (t_ух - t_пр))',
        substitutionStr: excessHeatWatts
          ? `3.6 · ${excessHeatWatts} / (1.206 · (${tExhaustC} - ${tSupplyC}))`
          : '—',
        resultStr: `${byHeatM3h} м³/ч`,
        snipRef: 'СП 60.13330.2020 Формула (И.2)'
      },
      {
        title: 'Итоговый расчетный воздухообмен',
        formulaStr: 'L_расч = max(L_чел, L_крат, L_q, L_w)',
        substitutionStr: `max(${byPeopleM3h}, ${byRateM3h}, ${byHeatM3h}, ${byMoistureM3h})`,
        resultStr: `${requiredMaxFlowM3h} м³/ч (${dominantReason})`,
        snipRef: 'СП 60.13330.2020 п. 7.1.3'
      }
    ]
  };
}
