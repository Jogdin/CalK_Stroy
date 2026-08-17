import { PipeHydraulicsInput, PipeHydraulicsResult } from '../types';

export function calcHydraulics(input: PipeHydraulicsInput): PipeHydraulicsResult {
  const {
    heatLoadWatts,
    tempSupplyC = 80,
    tempReturnC = 60,
    pipeLengthM = 20,
    pipeMaterial = 'steel',
    innerDiameterMm,
    targetLossPaPerM = 120,
    kmsTotal = 15
  } = input;

  const deltaT = tempSupplyC - tempReturnC;
  const cWater = 4.187; // кДж/(кг·°C)
  const waterDensityKgM3 = 975; // при средней температуре 70°C

  // Массовый расход теплоносителя: G = (Q_кВт * 3600) / (c * deltaT) = (Q_Вт * 3.6) / (c * deltaT) (кг/ч)
  const massFlowKgH = Number(((heatLoadWatts * 3.6) / (cWater * deltaT)).toFixed(1));
  const massFlowKgS = massFlowKgH / 3600;
  const volumeFlowM3h = Number((massFlowKgH / waterDensityKgM3).toFixed(3));
  const volumeFlowM3s = volumeFlowM3h / 3600;

  // Эквивалентная шероховатость труб:
  const roughnessMap = {
    steel: 0.1, // сталь водогазопроводная
    copper: 0.005,
    pex: 0.007,
    ppr: 0.01
  };
  const kRoughnessMm = roughnessMap[pipeMaterial] || 0.05;

  let dMm = innerDiameterMm;
  if (!dMm) {
    // Подбор диаметра по оптимальной скорости (0.3..0.7 м/с)
    const targetVel = 0.5; // м/с
    const idealArea = volumeFlowM3s / targetVel;
    const idealDMm = Math.sqrt((4 * idealArea) / Math.PI) * 1000;

    // Стандартные внутренние диаметры труб (Ду 15..100)
    const standardDN = [12, 15, 20, 25, 32, 40, 50, 65, 80, 100];
    dMm = standardDN.reduce((prev, curr) =>
      Math.abs(curr - idealDMm) < Math.abs(prev - idealDMm) ? curr : prev
    );
  }

  const areaM2 = (Math.PI * Math.pow(dMm / 1000, 2)) / 4;
  const actualVelocityMs = Number((volumeFlowM3s / areaM2).toFixed(2));

  // Число Рейнольдса для воды (nu ~ 0.413e-6 м²/с при 70°C):
  const nuWater = 0.413e-6;
  const dM = dMm / 1000;
  const reynolds = Math.round((actualVelocityMs * dM) / nuWater);

  // Коэффициент трения Альтшуля:
  const kM = kRoughnessMm / 1000;
  const frictionFactor = Number(
    (0.11 * Math.pow(68 / Math.max(reynolds, 1000) + kM / dM, 0.25)).toFixed(4)
  );

  // Динамическое давление: Pдин = rho * v^2 / 2, Па
  const dynamicPressurePa = (waterDensityKgM3 * Math.pow(actualVelocityMs, 2)) / 2;

  // Удельные потери на трение: R = (lambda / d) * Pдин, Па/м
  const frictionLossPaPerM = Number(((frictionFactor / dM) * dynamicPressurePa).toFixed(1));
  const pipeFrictionLossPa = Number((frictionLossPaPerM * pipeLengthM).toFixed(1));

  // Местные потери давления: Z = kmsTotal * Pдин, Па
  const localLossPa = Number((kmsTotal * dynamicPressurePa).toFixed(1));

  // Полное сопротивление участка: dP = dP_тр + Z, кПа
  const totalPressureDropKPa = Number(((pipeFrictionLossPa + localLossPa) / 1000).toFixed(2));

  return {
    massFlowKgH,
    volumeFlowM3h,
    recommendedDiameterMm: dMm,
    actualVelocityMs,
    reynolds,
    frictionLossPaPerM,
    pipeFrictionLossPa,
    localLossPa,
    totalPressureDropKPa,
    waterDensityKgM3,
    formulas: [
      {
        title: 'Массовый расход теплоносителя (G)',
        formulaStr: 'G = 3.6 · Q / (c · (t_1 - t_2))',
        substitutionStr: `3.6 · ${heatLoadWatts} / (4.187 · (${tempSupplyC} - ${tempReturnC}))`,
        resultStr: `${massFlowKgH} кг/ч (${volumeFlowM3h} м³/ч)`,
        snipRef: 'СП 60.13330.2020 Приложение Д'
      },
      {
        title: 'Скорость теплоносителя в трубе (v)',
        formulaStr: 'v = 4 · V_сек / (π · d²)',
        substitutionStr: `4 · ${(volumeFlowM3s * 1000).toFixed(4)}·10⁻³ / (π · ${(dMm / 1000).toFixed(3)}²)`,
        resultStr: `${actualVelocityMs} м/с (Рекомендуемый диапазон 0.3–0.8 м/с)`,
        snipRef: 'СП 60.13330.2020 п. 6.3.3'
      },
      {
        title: 'Суммарные гидравлические потери давления (ΔP)',
        formulaStr: 'ΔP = R · l + Σζ · (ρ · v² / 2)',
        substitutionStr: `${frictionLossPaPerM} · ${pipeLengthM} + ${kmsTotal} · ${dynamicPressurePa.toFixed(1)}`,
        resultStr: `${totalPressureDropKPa} кПа (${(totalPressureDropKPa * 1000).toFixed(0)} Па)`,
        snipRef: 'СП 60.13330.2020 Приложение Д.1'
      }
    ]
  };
}
