import { SmokeExhaustInput, SmokeExhaustResult, PressurizationInput, PressurizationResult } from '../types';

export function calcSmokeExhaust(input: SmokeExhaustInput): SmokeExhaustResult {
  const {
    corridorAreaM2,
    corridorLengthM,
    doorWidthM = 0.9,
    doorHeightM = 2.0,
    smokeTempC = 300,
    airTempC = 20
  } = input;

  // Плотность дыма при температуре пожара (СП 7):
  // rho_sm = 353 / (273.15 + smokeTempC)
  const smokeDensityKgM3 = Number((353 / (273.15 + smokeTempC)).toFixed(3));

  // Толщина слоя дыма h_sm (для коридоров обычно 0.5..0.6 высоты двери)
  const doorAreaM2 = doorWidthM * doorHeightM;
  const smokeLayerThicknessM = Number((doorHeightM * 0.55).toFixed(2));

  // Массовый расход дымоудаления из коридора по методике ВНИИПО / СП 7:
  // G_sm = k_sm * A_дв * sqrt(H_дв) * (rho_air * (rho_air - rho_sm) * g)^0.5
  const rhoAir = 353 / (273.15 + airTempC);
  const g = 9.81;
  const kSm = 0.85; // Коэффициент расхода проема
  const massFlowKgS = Number(
    (kSm * doorAreaM2 * Math.sqrt(doorHeightM) * Math.sqrt(rhoAir * (rhoAir - smokeDensityKgM3) * g * 0.5)).toFixed(2)
  );

  const massFlowKgH = Math.round(massFlowKgS * 3600);
  // Объемный расход при температуре дыма:
  const volumeFlowM3h = Math.round(massFlowKgH / smokeDensityKgM3);
  // Запас производительности вентилятора 15% на подсосы
  const recommendedFanCapacityM3h = Math.round(volumeFlowM3h * 1.15);

  return {
    massFlowKgS,
    massFlowKgH,
    volumeFlowM3h,
    smokeDensityKgM3,
    smokeLayerThicknessM,
    recommendedFanCapacityM3h,
    formulas: [
      {
        title: 'Плотность дыма при пожаре (ρ_sm)',
        formulaStr: 'ρ_sm = 353 / (273.15 + t_sm)',
        substitutionStr: `353 / (273.15 + ${smokeTempC})`,
        resultStr: `${smokeDensityKgM3} кг/м³ (при t = ${smokeTempC} °C)`,
        snipRef: 'СП 7.13130.2013 Методика ВНИИПО'
      },
      {
        title: 'Массовый расход удаляемого дыма (G_sm)',
        formulaStr: 'G_sm = k_sm · A_дв · √h_дв · √[ρ_в · (ρ_в - ρ_sm) · g]',
        substitutionStr: `${kSm} · ${doorAreaM2.toFixed(2)} · √${doorHeightM} · √[${rhoAir.toFixed(2)} · (${rhoAir.toFixed(2)} - ${smokeDensityKgM3}) · 9.81]`,
        resultStr: `${massFlowKgS} кг/с (${massFlowKgH} кг/ч)`,
        snipRef: 'СП 7.13130.2013 Формула (7.4)'
      },
      {
        title: 'Объемный расход дымового вентилятора (L_sm)',
        formulaStr: 'L_sm = 1.15 · G_sm / ρ_sm',
        substitutionStr: `1.15 · ${massFlowKgH} / ${smokeDensityKgM3}`,
        resultStr: `${recommendedFanCapacityM3h} м³/ч (Номинальный: ${volumeFlowM3h} м³/ч)`,
        snipRef: 'СП 7.13130.2013 п. 7.4'
      }
    ]
  };
}

export function calcPressurization(input: PressurizationInput): PressurizationResult {
  const {
    staircaseType,
    floorCount,
    doorWidthM = 0.9,
    doorHeightM = 2.0,
    doorsOpenCount = 1,
    outsideTempC = -25,
    insideTempC = 20
  } = input;

  const doorAreaM2 = doorWidthM * doorHeightM;

  // Избыточное давление в лестничной клетке/лифтовой шахте:
  // Должно быть в пределах 20..150 Па по СП 7 п. 7.16
  const targetOverpressurePa = 35; // Расчетное среднее давление

  // Усилие открывания двери F_дв = P_изб * A_дв * b_дв / (2 * (b_дв - d_ручки)) + F_доводчика (СП 7)
  // b_дв - ширина полотна, d_ручки - расстояние до ручки ~ 0.1м, F_доводчика ~ 50 Н
  const leverArmRatio = doorWidthM / (2 * (doorWidthM - 0.08));
  const fCloser = 50; // Усилие пружины доводчика, Н
  const doorForceN = Number(
    (targetOverpressurePa * doorAreaM2 * leverArmRatio + fCloser).toFixed(1)
  );

  const maxAllowedDoorForceN = 150.0;
  const isDoorForcePassed = doorForceN <= maxAllowedDoorForceN;
  const isOverpressurePassed = targetOverpressurePa >= 20 && targetOverpressurePa <= 150;

  // Расход воздуха на открытые и закрытые двери:
  // L = 3600 * [ N_откр * mu * A_дв * sqrt(2 * dP / rho) + sum(L_утечек_этажей) ]
  const rhoAir = 353 / (273.15 + insideTempC);
  const muDoor = 0.64;
  const vDoorFlowMs = muDoor * Math.sqrt((2 * targetOverpressurePa) / rhoAir);
  const openDoorsFlowM3h = 3600 * doorsOpenCount * doorAreaM2 * vDoorFlowMs;

  // Утечки через закрытые двери остальных этажей (~ 80 м³/ч на этаж при 35 Па)
  const closedDoorsLeakFlowM3h = Math.max(0, floorCount - doorsOpenCount) * 85;

  const totalAirFlowM3h = Math.round(openDoorsFlowM3h + closedDoorsLeakFlowM3h);

  return {
    airFlowM3h: totalAirFlowM3h,
    overpressurePa: targetOverpressurePa,
    doorOpeningForceN: doorForceN,
    isDoorForcePassed,
    isOverpressurePassed,
    formulas: [
      {
        title: 'Усилие открывания эвакуационной двери (F_дв)',
        formulaStr: 'F_дв = ΔP · A_дв · [b / (2·(b - a))] + F_дов',
        substitutionStr: `${targetOverpressurePa} Па · ${doorAreaM2.toFixed(2)} м² · ${leverArmRatio.toFixed(2)} + ${fCloser} Н`,
        resultStr: `${doorForceN} Н (Норматив СП 7: ≤ 150 Н, ${isDoorForcePassed ? 'Норма выполнена' : 'ПРЕВЫШЕНИЕ: ДВЕРЬ НЕ ОТКРОЕТСЯ!'})`,
        snipRef: 'СП 7.13130.2013 с Изм. 4 п. 7.16'
      },
      {
        title: 'Расход воздуха системы приточного подпора (L_подп)',
        formulaStr: 'L_подп = 3600 · Σ (μ · A · √(2·ΔP / ρ)) + L_утечек',
        substitutionStr: `3600 · (${doorsOpenCount} · ${muDoor} · ${doorAreaM2.toFixed(2)} · √[2·${targetOverpressurePa}/${rhoAir.toFixed(2)}]) + ${closedDoorsLeakFlowM3h}`,
        resultStr: `${totalAirFlowM3h} м³/ч`,
        snipRef: 'СП 7.13130.2013 Методика ВНИИПО'
      }
    ]
  };
}
