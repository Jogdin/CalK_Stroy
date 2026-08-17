import { PipeHydraulicsInput, PipeHydraulicsResult } from '../types';

export function calcHydraulics(input: PipeHydraulicsInput): PipeHydraulicsResult {
  const {
    heatLoadWatts,
    tempSupplyC,
    tempReturnC,
    pipeLengthM,
    pipeMaterial,
    innerDiameterMm,
    targetVelocityMs = 0.5,
    targetLossPaPerM = 100,
    kmsTotal = 15
  } = input;

  const deltaT = Math.max(1, tempSupplyC - tempReturnC);
  const cWater = 4.187; // кДж/(кг·°C)
  const waterDensityKgM3 = 975; // при средней температуре 70°C

  // Массовый расход теплоносителя: G = (Q_кВт * 3600) / (c * deltaT) = (Q_Вт * 3.6) / (c * deltaT) (кг/ч)
  const massFlowKgH = Number(((heatLoadWatts * 3.6) / (cWater * deltaT)).toFixed(1));
  const massFlowKgS = massFlowKgH / 3600;
  const volumeFlowM3h = Number((massFlowKgH / waterDensityKgM3).toFixed(3));
  const volumeFlowM3s = volumeFlowM3h / 3600;

  // Эквивалентная шероховатость труб:
  const roughnessMm: Record<string, number> = {
    steel: 0.1,
    ppr: 0.01,
    copper: 0.002,
    pex: 0.007
  };
  const k = roughnessMm[pipeMaterial] || 0.01;

  // Стандартные внутренние диаметры труб отопления (мм)
  const standardDiametersMm = [10, 12, 15, 20, 25, 32, 40, 50, 65, 80, 100];

  let selectedDiameterMm = innerDiameterMm;
  if (!selectedDiameterMm) {
    // Подбор диаметра по целевой скорости v ~ 0.4 - 0.7 м/с
    // d = sqrt(4 * V / (pi * v))
    const idealDMm = Math.sqrt((4 * volumeFlowM3s) / (Math.PI * targetVelocityMs)) * 1000;
    selectedDiameterMm = standardDiametersMm.reduce((prev, curr) =>
      Math.abs(curr - idealDMm) < Math.abs(prev - idealDMm) ? curr : prev
    );
  }

  const dM = selectedDiameterMm / 1000;
  const areaM2 = (Math.PI * Math.pow(dM, 2)) / 4;
  const actualVelocityMs = Number((volumeFlowM3s / areaM2).toFixed(2));

  // Число Рейнольдса для воды при 70°C (вязкость ~ 0.414e-6 м²/с)
  const nuWater = 0.414e-6;
  const reynolds = Math.round((actualVelocityMs * dM) / nuWater);

  // Коэффициент трения λ по формуле Альтшуля:
  const lambda = Number((0.11 * Math.pow(68 / Math.max(reynolds, 1000) + (k / 1000) / dM, 0.25)).toFixed(4));

  // Динамическое давление воды:
  const dynPressurePa = (waterDensityKgM3 * Math.pow(actualVelocityMs, 2)) / 2;

  // Удельные потери на трение R (Па/м):
  const frictionLossPaPerM = Math.round((lambda / dM) * dynPressurePa);

  // Линейные потери по длине:
  const linearLossPa = Math.round(frictionLossPaPerM * pipeLengthM);
  const linearLossKPa = Number((linearLossPa / 1000).toFixed(2));

  // Местные сопротивления (арматура, повороты, радиаторы):
  const localLossPa = Math.round(kmsTotal * dynPressurePa);
  const localLossKPa = Number((localLossPa / 1000).toFixed(2));

  // Суммарные потери:
  const totalPressureDropPa = linearLossPa + localLossPa;
  const totalPressureDropKPa = Number((totalPressureDropPa / 1000).toFixed(2));

  // Требуемый напор циркуляционного насоса: H = dP / (rho * g) ~ dP (кПа) * 0.102 (м вод. ст.)
  const pumpHeadMeters = Number((totalPressureDropKPa * 0.102).toFixed(2));

  const isVelocityOk = actualVelocityMs >= 0.15 && actualVelocityMs <= 0.85;

  const formulas = [
    {
      title: 'Массовый расход теплоносителя (G)',
      formulaStr: 'G = 3.6 · Q / (c · Δt)',
      substitutionStr: `3.6 · ${heatLoadWatts} / (4.187 · (${tempSupplyC} - ${tempReturnC}))`,
      resultStr: `${massFlowKgH} кг/ч (${volumeFlowM3h} м³/ч)`,
      snipRef: 'СП 60.13330.2020 п. 6.4'
    },
    {
      title: 'Фактическая скорость теплоносителя (v)',
      formulaStr: 'v = G_об / (3600 · F_тр)',
      substitutionStr: `${volumeFlowM3h} / (3600 · ${areaM2.toFixed(6)})`,
      resultStr: `${actualVelocityMs} м/с (${isVelocityOk ? 'В норме 0.2–0.8 м/с' : 'Требуется корректировка диаметра'})`,
      snipRef: 'СП 60.13330.2020 п. 6.4.3'
    },
    {
      title: 'Удельные линейные потери давления на трение (R)',
      formulaStr: 'R = (λ / d) · (ρ · v² / 2)',
      substitutionStr: `(${lambda} / ${dM}) · (${waterDensityKgM3} · ${actualVelocityMs}² / 2)`,
      resultStr: `${frictionLossPaPerM} Па/м`,
      snipRef: 'СП 60.13330.2020 п. 6.4.4'
    },
    {
      title: 'Суммарные потери давления в контуре (ΔP_общ)',
      formulaStr: 'ΔP_общ = R · L + ΣZ',
      substitutionStr: `${linearLossPa} Па + ${localLossPa} Па`,
      resultStr: `${totalPressureDropKPa} кПа (Требуемый напор насоса: ${pumpHeadMeters} м вод. ст.)`,
      snipRef: 'СП 60.13330.2020 п. 6.4.5'
    }
  ];

  return {
    massFlowKgH,
    volumeFlowM3h,
    recommendedDiameterMm: selectedDiameterMm,
    actualVelocityMs,
    isVelocityOk,
    reynolds,
    frictionLossPaPerM,
    linearLossKPa,
    localLossPa,
    localLossKPa,
    totalPressureDropKPa,
    pumpHeadMeters,
    formulas
  };
}
