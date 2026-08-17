import { HeatLossInput, HeatLossResult } from '../types';

export function calcHeatLoss(input: HeatLossInput): HeatLossResult {
  const {
    areaWallM2,
    r0Wall,
    areaWindowM2,
    r0Window,
    areaRoofM2 = 0,
    r0Roof = 4.0,
    areaFloorM2 = 0,
    r0Floor = 3.5,
    orientation,
    tInt,
    tExt,
    buildingHeightM = 3.0,
    windSpeedMs = 4.4
  } = input;

  const deltaT = tInt - tExt;

  // Коэффициенты добавочных потерь по ориентации (СП 60.13330 Приложение Г):
  // С, СВ, СЗ = +10% (1.10)
  // В, З = +5% (1.05)
  // Ю, ЮВ, ЮЗ = 0% (1.00)
  let orientationFactor = 1.0;
  if (['N', 'NE', 'NW'].includes(orientation)) {
    orientationFactor = 1.1;
  } else if (['E', 'W'].includes(orientation)) {
    orientationFactor = 1.05;
  }

  // 1. Трансмиссионные потери: Q = (F / R0) * (t_в - t_н) * n * (1 + beta)
  const qWallWatts = Math.round((areaWallM2 / (r0Wall || 1)) * deltaT * orientationFactor);
  const qWindowWatts = Math.round((areaWindowM2 / (r0Window || 1)) * deltaT * orientationFactor);
  const qRoofWatts = areaRoofM2 > 0 ? Math.round((areaRoofM2 / (r0Roof || 1)) * deltaT) : 0;
  const qFloorWatts = areaFloorM2 > 0 ? Math.round((areaFloorM2 / (r0Floor || 1)) * deltaT) : 0;

  const qTransmissionTotalWatts = qWallWatts + qWindowWatts + qRoofWatts + qFloorWatts;

  // 2. Инфильтрация наружного воздуха через неплотности окон (СП 60.13330 п. Г.2):
  // G_инф = 0.28 * sum(I * l * (deltaP / 10)^0.67) ~ упрощенно 1.5 - 3.0 кг/(м² окна·ч)
  const airInfiltrationKgH = Number((areaWindowM2 * Math.min(6, 1.2 + 0.3 * windSpeedMs * (buildingHeightM / 10))).toFixed(1));
  const cAir = 1.005; // кДж/(кг·°C)
  const qInfiltrationWatts = Math.round((airInfiltrationKgH * cAir * deltaT) / 3.6);

  const qTotalWatts = qTransmissionTotalWatts + qInfiltrationWatts;
  const qTotalKW = Number((qTotalWatts / 1000).toFixed(2));

  const totalCalculatedFloorArea = areaFloorM2 > 0 ? areaFloorM2 : (areaWallM2 / 3);
  const specificHeatLossWattsPerM2 = Number((qTotalWatts / totalCalculatedFloorArea).toFixed(1));

  const formulas = [
    {
      title: 'Трансмиссионные потери через наружные стены (Q_ст)',
      formulaStr: 'Q_ст = (F_ст / R0_ст) · (t_в - t_н) · (1 + β)',
      substitutionStr: `(${areaWallM2} / ${r0Wall}) · (${tInt} - (${tExt})) · ${orientationFactor}`,
      resultStr: `${qWallWatts} Вт`,
      snipRef: 'СП 60.13330.2020 Приложение Г'
    },
    {
      title: 'Трансмиссионные потери через окна (Q_ок)',
      formulaStr: 'Q_ок = (F_ок / R0_ок) · (t_в - t_н) · (1 + β)',
      substitutionStr: `(${areaWindowM2} / ${r0Window}) · (${tInt} - (${tExt})) · ${orientationFactor}`,
      resultStr: `${qWindowWatts} Вт`,
      snipRef: 'СП 60.13330.2020 п. Г.1'
    },
    {
      title: 'Потери тепла на подогрев инфильтрующегося воздуха (Q_инф)',
      formulaStr: 'Q_инф = 0.28 · G_инф · c · (t_в - t_н)',
      substitutionStr: `0.28 · ${airInfiltrationKgH} · 1.005 · (${tInt} - (${tExt}))`,
      resultStr: `${qInfiltrationWatts} Вт`,
      snipRef: 'СП 60.13330.2020 п. Г.2'
    },
    {
      title: 'Суммарные теплопотери помещения (Q_общ)',
      formulaStr: 'Q_общ = Q_трансм + Q_инф',
      substitutionStr: `${qTransmissionTotalWatts} + ${qInfiltrationWatts}`,
      resultStr: `${qTotalWatts} Вт (${qTotalKW} кВт)`,
      snipRef: 'СП 60.13330.2020 Раздел 6'
    }
  ];

  return {
    qWallWatts,
    qWindowWatts,
    qRoofWatts,
    qFloorWatts,
    qTransmissionTotalWatts,
    orientationFactor,
    qInfiltrationWatts,
    qTotalWatts,
    qTotalKW,
    specificHeatLossWattsPerM2,
    airInfiltrationKgH,
    formulas
  };
}
