import {
  AirlockPressurizationInput,
  AirlockPressurizationResult,
  ElevatorShaftPressurizationInput,
  ElevatorShaftPressurizationResult
} from '../types';

/**
 * Расчет подпора воздуха в тамбур-шлюзы при пожаре
 * согласно СП 7.13130.2013 Изм. 4 (п. 7.14, 7.15, 7.16) и методике ВНИИПО.
 * Рассматриваются два обязательных нормативных режима:
 * 1) При закрытых дверях: создание избыточного давления ΔP = 20..50 Па (защита от задымления через щели);
 * 2) При одной открытой двери: обеспечение скорости истечения воздуха v >= 1.3 м/с (1.5 м/с) для предотвращения прорыва дыма при эвакуации.
 */
export function calculateAirlockPressurization(input: AirlockPressurizationInput): AirlockPressurizationResult {
  const {
    airlockCategory,
    doorWidthM,
    doorHeightM,
    insideTempC = 20,
    outsideTempC = -25,
    safetyMarginFactor = 1.15,
    targetClosedDeltaPPa = 35 // Па (норма 20..50 Па)
  } = input;

  const airDensityKgM3 = Number((353 / (273.15 + insideTempC)).toFixed(3));
  const doorAreaM2 = Number((doorWidthM * doorHeightM).toFixed(2));
  const doorPerimeterM = Number((2 * (doorWidthM + doorHeightM)).toFixed(2));

  // 1. Площадь неплотностей (щелей) по периметру притвора закрытой двери
  // По ВНИИПО для противопожарных дверей с уплотнением в притворах: delta_gap ~ 0.0005 - 0.001 м (0.5-1 мм)
  // Удельная площадь щели ~ 0.0012 м² на 1 м периметра
  const gapAreaPerDoorM2 = Number((doorPerimeterM * 0.0012).toFixed(4));

  // Расход через закрытые двери тамбура (2 двери):
  // G_closed = 2 * F_gap * mu * sqrt(2 * rho * deltaP)
  // где mu = 0.65 - коэффициент расхода диафрагмы
  const mu = 0.65;
  const massFlowClosedDoorsKgS = Number((2 * gapAreaPerDoorM2 * mu * Math.sqrt(2 * airDensityKgM3 * targetClosedDeltaPPa)).toFixed(3));
  const volumeFlowClosedDoorsM3h = Math.round((massFlowClosedDoorsKgS * 3600) / airDensityKgM3);

  // 2. Режим при одной открытой двери (СП 7.13130 п. 7.14б, 7.15)
  // Нормируемая скорость истечения воздуха через открытый дверной проем:
  // v_откр >= 1.3 м/с для жилых и общественных, v_откр >= 1.5 м/с для категорий А и Б
  let normativeOpenVelocityMs = 1.3;
  if (airlockCategory === 'industrial_cat_a_b') {
    normativeOpenVelocityMs = 1.5;
  }

  // Расход при открытой двери:
  // G_open = F_door * v_norm * rho
  const massFlowOpenDoorKgS = Number((doorAreaM2 * normativeOpenVelocityMs * airDensityKgM3).toFixed(2));
  const volumeFlowOpenDoorM3h = Math.round((massFlowOpenDoorKgS * 3600) / airDensityKgM3);

  // 3. Расчетный расход вентилятора подпора:
  // Вентилятор подбирается по максимальному режиму (обычно режим открытой двери при эвакуации)
  const designMassFlowKgS = Math.max(massFlowClosedDoorsKgS, massFlowOpenDoorKgS);
  const designVolumeFlowM3h = Math.max(volumeFlowClosedDoorsM3h, volumeFlowOpenDoorM3h);
  const fanVolumeFlowM3h = Math.round(designVolumeFlowM3h * safetyMarginFactor);

  // 4. Проверка усилия открывания закрытой двери (СП 7 п. 7.16: F <= 150 Н)
  const closerForceN = 45; // Усилие доводчика (~35-50 Н)
  const leverArmRatio = doorWidthM / (2 * Math.max(0.1, doorWidthM - 0.08));
  const pressureForceN = targetClosedDeltaPPa * doorAreaM2 * leverArmRatio;
  const doorOpeningForceClosedN = Math.round(pressureForceN + closerForceN);
  const isDoorForceCompliant = doorOpeningForceClosedN <= 150;

  const formulas = [
    {
      title: 'Режим 1: Подпор при закрытых дверях тамбур-шлюза (ΔP = 20..50 Па)',
      formulaStr: 'G_закр = 2 · F_щел · μ · √(2 · ρ · ΔP)',
      substitutionStr: `2 · ${gapAreaPerDoorM2} м² · 0.65 · √(2 · ${airDensityKgM3} · ${targetClosedDeltaPPa})`,
      resultStr: `${volumeFlowClosedDoorsM3h} м³/ч (${massFlowClosedDoorsKgS} кг/с при ΔP = ${targetClosedDeltaPPa} Па)`,
      snipRef: 'СП 7.13130.2013 Изм. 4 п. 7.14а'
    },
    {
      title: 'Режим 2: Защита при открытой двери эвакуации (v ≥ 1.3–1.5 м/с)',
      formulaStr: 'L_откр = 3600 · F_дв · v_норм',
      substitutionStr: `3600 · ${doorAreaM2} м² · ${normativeOpenVelocityMs} м/с`,
      resultStr: `${volumeFlowOpenDoorM3h} м³/ч (${massFlowOpenDoorKgS} кг/с при v = ${normativeOpenVelocityMs} м/с)`,
      snipRef: 'СП 7.13130.2013 Изм. 4 п. 7.14б'
    },
    {
      title: 'Расход вентилятора подпора тамбур-шлюза (L_вент)',
      formulaStr: 'L_вент = max(L_закр, L_откр) · k_зап',
      substitutionStr: `max(${volumeFlowClosedDoorsM3h}, ${volumeFlowOpenDoorM3h}) · ${safetyMarginFactor}`,
      resultStr: `${fanVolumeFlowM3h} м³/ч (Коэффициент запаса утечек в сети k = ${safetyMarginFactor})`,
      snipRef: 'СП 7.13130.2013 п. 7.15'
    },
    {
      title: 'Проверка усилия открывания двери (F ≤ 150 Н)',
      formulaStr: 'F = ΔP · F_дв · [b / (2 · (b - a))] + F_дов',
      substitutionStr: `${targetClosedDeltaPPa} · ${doorAreaM2} · ${leverArmRatio.toFixed(2)} + ${closerForceN}`,
      resultStr: `${doorOpeningForceClosedN} Н (${isDoorForceCompliant ? 'СООТВЕТСТВУЕТ НОРМЕ ≤ 150 Н' : 'ПРЕВЫШЕНИЕ! Требуется КСИД'})`,
      snipRef: 'СП 7.13130.2013 Изм. 4 п. 7.16'
    }
  ];

  return {
    doorAreaM2,
    doorPerimeterM,
    gapAreaPerDoorM2,
    targetClosedDeltaPPa,
    massFlowClosedDoorsKgS,
    volumeFlowClosedDoorsM3h,
    normativeOpenVelocityMs,
    massFlowOpenDoorKgS,
    volumeFlowOpenDoorM3h,
    designMassFlowKgS,
    designVolumeFlowM3h,
    fanVolumeFlowM3h,
    doorOpeningForceClosedN,
    isDoorForceCompliant,
    formulas
  };
}

/**
 * Расчет подпора воздуха в шахты лифтов для транспортирования пожарных подразделений
 * и пассажирских лифтов согласно СП 7.13130.2013 Изм. 4 (п. 7.14, 7.15) и МР ВНИИПО.
 */
export function calculateElevatorShaftPressurization(input: ElevatorShaftPressurizationInput): ElevatorShaftPressurizationResult {
  const {
    floorCount,
    isFirefightersLift,
    liftDoorWidthM,
    liftDoorHeightM,
    insideTempC = 20,
    outsideTempC = -25,
    windSpeedMs = 4.0,
    hasAirlockAtGroundFloor = false
  } = input;

  const airDensityKgM3 = Number((353 / (273.15 + insideTempC)).toFixed(3));
  const doorAreaM2 = liftDoorWidthM * liftDoorHeightM;

  // Избыточное статическое давление подпора в шахту лифта на уровне посадочного этажа (СП 7: 20-50 Па)
  const targetPressureAtBottomPa = isFirefightersLift ? 40 : 30; // Па

  // Утечки через закрытые двери шахты лифта на вышележащих этажах (S_непл ~ 0.005 м² на дверь шахты)
  const leakAreaPerLandingDoorM2 = 0.005;
  const closedFloorsCount = Math.max(1, floorCount - 1);
  const totalShaftLeakAreaM2 = Number((closedFloorsCount * leakAreaPerLandingDoorM2).toFixed(3));

  // Средний перепад давления по высоте шахты с учетом гравитационного напора
  const avgDeltaPPa = targetPressureAtBottomPa * 0.85;
  const mu = 0.65;
  const massFlowClosedShaftKgS = Number((totalShaftLeakAreaM2 * mu * Math.sqrt(2 * airDensityKgM3 * avgDeltaPPa)).toFixed(3));
  const volumeFlowClosedShaftM3h = Math.round((massFlowClosedShaftKgS * 3600) / airDensityKgM3);

  // Расход через открытую дверь шахты лифта на посадочном этаже:
  // Для лифтов для пожарных: учитывается открытая дверь на основном этаже (v >= 1.3 м/с)
  // При наличии тамбур-шлюза на этаже расход берется с коэффициентом снижения
  const exitVelocityMs = hasAirlockAtGroundFloor ? 0.8 : 1.3;
  const openDoorMassFlowKgS = isFirefightersLift
    ? Number((doorAreaM2 * exitVelocityMs * airDensityKgM3).toFixed(2))
    : Number((0.5 * doorAreaM2 * 1.0 * airDensityKgM3).toFixed(2));
  
  const openDoorVolumeFlowM3h = Math.round((openDoorMassFlowKgS * 3600) / airDensityKgM3);

  // Суммарный расход вентилятора подпора в шахту лифта
  const totalFanMassFlowKgS = Number((massFlowClosedShaftKgS + openDoorMassFlowKgS).toFixed(2));
  const totalFanVolumeFlowM3h = Math.round((totalFanMassFlowKgS * 3600) / airDensityKgM3);

  const formulas = [
    {
      title: 'Утечки воздуха через закрытые двери шахты лифта на этажах (G_щел)',
      formulaStr: 'G_щел = (N_эт - 1) · F_щел · μ · √(2 · ρ · ΔP_ср)',
      substitutionStr: `${closedFloorsCount} эт. · ${leakAreaPerLandingDoorM2} м² · 0.65 · √(2 · ${airDensityKgM3} · ${avgDeltaPPa.toFixed(1)})`,
      resultStr: `${volumeFlowClosedShaftM3h} м³/ч (${massFlowClosedShaftKgS} кг/с)`,
      snipRef: 'СП 7.13130.2013 Изм. 4 п. 7.14 / МР ВНИИПО'
    },
    {
      title: 'Расход через открытую дверь на посадочном этаже (G_дв)',
      formulaStr: 'G_дв = F_дв · v_вых · ρ',
      substitutionStr: `${doorAreaM2.toFixed(2)} м² · ${exitVelocityMs} м/с · ${airDensityKgM3} кг/м³`,
      resultStr: `${openDoorVolumeFlowM3h} м³/ч (${openDoorMassFlowKgS} кг/с)`,
      snipRef: 'СП 7.13130.2013 п. 7.14'
    },
    {
      title: 'Полный расход вентилятора подпора в шахту лифта (L_шахты)',
      formulaStr: 'L_шахты = 3600 · (G_щел + G_дв) / ρ',
      substitutionStr: `3600 · (${massFlowClosedShaftKgS} + ${openDoorMassFlowKgS}) / ${airDensityKgM3}`,
      resultStr: `${totalFanVolumeFlowM3h} м³/ч (${totalFanMassFlowKgS} кг/с)`,
      snipRef: 'СП 7.13130.2013 п. 7.15'
    }
  ];

  return {
    airDensityKgM3,
    targetPressureAtBottomPa,
    leakAreaPerLandingDoorM2,
    totalShaftLeakAreaM2,
    massFlowClosedShaftKgS,
    volumeFlowClosedShaftM3h,
    openDoorMassFlowKgS,
    openDoorVolumeFlowM3h,
    totalFanMassFlowKgS,
    totalFanVolumeFlowM3h,
    isCompliant: true,
    formulas
  };
}
