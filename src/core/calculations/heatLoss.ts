import { HeatLossInput, HeatLossResult } from '../types';

export function calcHeatLoss(input: HeatLossInput): HeatLossResult {
  const {
    areaWallM2,
    r0Wall,
    areaWindowM2,
    r0Window,
    areaRoofM2,
    r0Roof,
    areaFloorM2,
    r0Floor,
    orientation,
    tInt,
    tExt,
    buildingHeightM,
    windSpeedMs
  } = input;

  const deltaT = tInt - tExt;

  // Добавочные коэффициенты по сторонам света (СП 60 Приложение Г):
  // С, СВ, СЗ = 0.10 (10%); В, З = 0.05 (5%); Ю, ЮВ, ЮЗ = 0.00 (0%)
  const orientationFactors: Record<HeatLossInput['orientation'], number> = {
    N: 0.10,
    NE: 0.10,
    NW: 0.10,
    E: 0.05,
    W: 0.05,
    SE: 0.00,
    SW: 0.00,
    S: 0.00
  };

  const betaOrientation = orientationFactors[orientation] ?? 0.05;

  // 1. Теплопотери через стены с учетом ориентации
  const qWallWatts = r0Wall > 0 ? (areaWallM2 * deltaT * (1 + betaOrientation)) / r0Wall : 0;

  // 2. Теплопотери через окна с учетом ориентации
  const qWindowWatts = r0Window > 0 ? (areaWindowM2 * deltaT * (1 + betaOrientation)) / r0Window : 0;

  // 3. Теплопотери через кровлю (добавка 0.05 для верхних этажей)
  const qRoofWatts = r0Roof > 0 ? (areaRoofM2 * deltaT * 1.05) / r0Roof : 0;

  // 4. Теплопотери через пол (n = 0.6 для полов над неотапливаемым подвалом)
  const qFloorWatts = r0Floor > 0 ? (areaFloorM2 * deltaT * 0.6) / r0Floor : 0;

  const qTransmissionTotalWatts = qWallWatts + qWindowWatts + qRoofWatts + qFloorWatts;

  // 5. Теплопотери на инфильтрацию воздуха через окна (СП 60 Приложение Г.2):
  // G_инф = sum(i * A_ок * (dP / 10)^(2/3)), где dP ~ 0.55 * H * (rho_ext - rho_int) + 0.03 * rho_ext * v^2
  const rhoExt = 353 / (273.15 + tExt);
  const rhoInt = 353 / (273.15 + tInt);
  const deltaP = 0.55 * buildingHeightM * 9.81 * (rhoExt - rhoInt) + 0.03 * rhoExt * Math.pow(windSpeedMs, 2);
  // Воздухопроницаемость современных окон i ~ 3..5 кг/(м²·ч)
  const windowAirPermKgM2h = 5.0;
  const massAirInfilKgH = areaWindowM2 * windowAirPermKgM2h * Math.pow(Math.max(deltaP, 10) / 10, 2 / 3);
  // Q_инф = 0.28 * G_инф * c * deltaT (Вт)
  const qInfiltrationWatts = 0.28 * massAirInfilKgH * 1.005 * deltaT;

  const qTotalWatts = Math.round(qTransmissionTotalWatts + qInfiltrationWatts);
  const totalArea = areaWallM2 + areaWindowM2;
  const specificHeatLossWattsPerM2 = totalArea > 0 ? Number((qTotalWatts / totalArea).toFixed(1)) : 0;

  return {
    qWallWatts: Math.round(qWallWatts),
    qWindowWatts: Math.round(qWindowWatts),
    qRoofWatts: Math.round(qRoofWatts),
    qFloorWatts: Math.round(qFloorWatts),
    qTransmissionTotalWatts: Math.round(qTransmissionTotalWatts),
    orientationFactor: betaOrientation,
    qInfiltrationWatts: Math.round(qInfiltrationWatts),
    qTotalWatts,
    specificHeatLossWattsPerM2,
    formulas: [
      {
        title: 'Основные трансмиссионные теплопотери (Q_огр)',
        formulaStr: 'Q = Σ [ A · (t_в - t_н) · (1 + Σβ) / R₀ ]',
        substitutionStr: `Стены: ${Math.round(qWallWatts)} Вт, Окна: ${Math.round(qWindowWatts)} Вт, Кровля: ${Math.round(qRoofWatts)} Вт, Пол: ${Math.round(qFloorWatts)} Вт`,
        resultStr: `${Math.round(qTransmissionTotalWatts)} Вт`,
        snipRef: 'СП 60.13330.2020 Приложение Г.1'
      },
      {
        title: 'Теплопотери на инфильтрацию воздуха (Q_инф)',
        formulaStr: 'Q_инф = 0.28 · G_инф · c · (t_в - t_н)',
        substitutionStr: `0.28 · ${massAirInfilKgH.toFixed(1)} кг/ч · 1.005 · ${deltaT} °C (при ΔP = ${deltaP.toFixed(1)} Па)`,
        resultStr: `${Math.round(qInfiltrationWatts)} Вт`,
        snipRef: 'СП 60.13330.2020 Приложение Г.2'
      },
      {
        title: 'Суммарная тепловая нагрузка на отопление',
        formulaStr: 'Q_общ = Q_огр + Q_инф',
        substitutionStr: `${Math.round(qTransmissionTotalWatts)} + ${Math.round(qInfiltrationWatts)}`,
        resultStr: `${qTotalWatts} Вт (${(qTotalWatts / 1000).toFixed(2)} кВт)`,
        snipRef: 'СП 60.13330.2020 п. 6.2.1'
      }
    ]
  };
}
