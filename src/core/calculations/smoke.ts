export * from './smokeAtrium';
export * from './smokeCompensation';
export * from './smokePressurization';
import { SmokeExhaustInput, SmokeExhaustResult, PressurizationInput, PressurizationResult } from '../types';

// Расчет параметров дымоудаления из коридоров по СП 7.13130.2013 Изм. 4 и методике ВНИИПО
export function calcSmokeExhaust(input: SmokeExhaustInput): SmokeExhaustResult {
  const {
    corridorAreaM2,
    corridorLengthM,
    doorWidthM,
    doorHeightM,
    peopleEvacTimeMin = 3,
    smokeTempC = 300,
    airTempC = 20
  } = input;

  // Плотность дымовых газов: rho_sm = 353 / (273.15 + t_sm), кг/м³
  const smokeDensityKgM3 = Number((353 / (273.15 + smokeTempC)).toFixed(3));
  const airDensityKgM3 = Number((353 / (273.15 + airTempC)).toFixed(3));

  // Толщина дымового слоя (СП 7 п. 7.4): h_sm = 0.5 - 0.6 от высоты двери
  const smokeLayerThicknessM = Number((0.55 * doorHeightM).toFixed(2));

  // Расчет массового расхода удаляемого дыма по формуле ВНИИПО:
  // G_sm = k_d * A_дв * sqrt(h_sm) * k_sm
  const doorAreaM2 = doorWidthM * doorHeightM;
  const massFlowKgS = Number((1.2 * doorAreaM2 * Math.sqrt(smokeLayerThicknessM) * 1.05).toFixed(2));
  const massFlowKgH = Math.round(massFlowKgS * 3600);

  // Объемный расход при расчетной температуре дыма:
  // L_sm = G_sm * 3600 / rho_sm (м³/ч)
  const volumeFlowM3h = Math.round(massFlowKgH / smokeDensityKgM3);

  // Рекомендуемая площадь клапана дымоудаления (скорость v <= 11-12 м/с по СП 7):
  const smokeDamperAreaM2 = Number(((volumeFlowM3h / 3600) / 11.0).toFixed(2));

  const formulas = [
    {
      title: 'Плотность продуктов горения (дыма)',
      formulaStr: 'ρ_sm = 353 / (273.15 + T_sm)',
      substitutionStr: `353 / (273.15 + ${smokeTempC})`,
      resultStr: `${smokeDensityKgM3} кг/м³`,
      snipRef: 'СП 7.13130.2013 п. 7.4'
    },
    {
      title: 'Массовый расход дымоудаления из коридора (G_sm)',
      formulaStr: 'G_sm = k_d · A_дв · √h_sm · 3600',
      substitutionStr: `1.2 · (${doorAreaM2.toFixed(2)}) · √${smokeLayerThicknessM} · 3600`,
      resultStr: `${massFlowKgS} кг/с (${massFlowKgH} кг/ч)`,
      snipRef: 'СП 7.13130.2013 Изм. 4 / МР ВНИИПО'
    },
    {
      title: 'Объемный расход вентилятора дымоудаления (L_sm)',
      formulaStr: 'L_sm = G_sm / ρ_sm',
      substitutionStr: `${massFlowKgH} / ${smokeDensityKgM3}`,
      resultStr: `${volumeFlowM3h} м³/ч`,
      snipRef: 'СП 7.13130.2013 п. 7.5'
    }
  ];

  return {
    massFlowKgS,
    massFlowKgH,
    volumeFlowM3h,
    smokeDensityKgM3,
    smokeDamperAreaM2,
    smokeLayerThicknessM,
    formulas
  };
}

// Расчет подпора воздуха в лестничные клетки / лифтовые шахты с проверкой усилия открывания дверей <= 150 Н
export function calcPressurization(input: PressurizationInput): PressurizationResult {
  const {
    staircaseType,
    floorCount,
    doorWidthM,
    doorHeightM,
    doorsOpenCount,
    windSpeedMs,
    outsideTempC,
    insideTempC
  } = input;

  const airDensityKgM3 = Number((353 / (273.15 + insideTempC)).toFixed(3));
  const doorAreaM2 = doorWidthM * doorHeightM;

  // Избыточное статическое давление подпора на закрытых дверях лестничной клетки (СП 7 п. 7.15: 20-50 Па, макс 150 Па)
  const deltaPDoorPa = 35; // Па

  // Расход через открытую дверь при выходе людей (v ~ 1.3 - 1.5 м/с):
  const massFlowOpenDoorsKgS = doorsOpenCount * doorAreaM2 * 1.3 * airDensityKgM3;

  // Утечки через щели закрытых дверей этажей (S_непл ~ 0.003 м² на дверь):
  const leakAreaPerDoor = 0.003;
  const closedDoorsCount = Math.max(0, floorCount - doorsOpenCount);
  const totalLeakArea = closedDoorsCount * leakAreaPerDoor;
  const massFlowLeaksKgS = totalLeakArea * Math.sqrt(2 * deltaPDoorPa * airDensityKgM3) * 0.65;

  const totalMassFlowKgS = Number((massFlowOpenDoorsKgS + massFlowLeaksKgS).toFixed(2));
  const fanMassFlowKgS = totalMassFlowKgS;
  const totalVolumeFlowM3h = Math.round((totalMassFlowKgS * 3600) / airDensityKgM3);
  const fanVolumeFlowM3h = totalVolumeFlowM3h;

  // Проверка усилия открывания двери по формуле СП 7.13130.2013 Изм. 4 (Приложение Д):
  // F = ΔP · A_дв · [b / (2 · (b - a))] + F_доводчика
  // где a - расстояние от ручки до края двери (~0.08м), b - ширина двери
  const closerForceN = 45; // Усилие доводчика (~35-50 Н)
  const leverArmRatio = doorWidthM / (2 * (doorWidthM - 0.08));
  const pressureForceN = deltaPDoorPa * doorAreaM2 * leverArmRatio;
  const doorOpeningForceN = Math.round(pressureForceN + closerForceN);

  // Норматив СП 7.13130.2013 Изм. 4 п. 7.16: Усилие на ручке двери должно быть не более 150 Н
  const isDoorForcePassed = doorOpeningForceN <= 150;

  const formulas = [
    {
      title: 'Расход воздуха вентилятора подпора (L_подп)',
      formulaStr: 'L_подп = 3600 · (G_откр + G_непл) / ρ',
      substitutionStr: `3600 · (${massFlowOpenDoorsKgS.toFixed(2)} + ${massFlowLeaksKgS.toFixed(2)}) / ${airDensityKgM3}`,
      resultStr: `${totalVolumeFlowM3h} м³/ч (${totalMassFlowKgS} кг/с)`,
      snipRef: 'СП 7.13130.2013 п. 7.15'
    },
    {
      title: 'Усилие открывания двери эвакуационного выхода (F_дв)',
      formulaStr: 'F = ΔP · A_дв · [b / (2 · (b - a))] + F_дов',
      substitutionStr: `${deltaPDoorPa} Па · ${doorAreaM2.toFixed(2)} м² · ${leverArmRatio.toFixed(2)} + ${closerForceN} Н`,
      resultStr: `${doorOpeningForceN} Н (${isDoorForcePassed ? 'В НОРМЕ: ≤ 150 Н' : 'ПРЕВЫШЕНИЕ! Блокировка эвакуации'})`,
      snipRef: 'СП 7.13130.2013 Изм. 4 п. 7.16'
    }
  ];

  return {
    airFlowM3h: totalVolumeFlowM3h,
    fanVolumeFlowM3h,
    fanMassFlowKgS,
    deltaPDoorPa,
    doorOpeningForceN,
    isDoorForcePassed,
    formulas
  };
}
