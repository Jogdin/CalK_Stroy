import {
  AirJetInput,
  AirJetResult,
  AirJetTrajectoryPoint,
  DiffuserType
} from '../types';

export const DIFFUSER_SPECS: Record<
  DiffuserType,
  { name: string; m: number; n: number; expansionAngleDeg: number; defaultAreaM2: number }
> = {
  compact_nozzle: {
    name: 'Дальноструйное коническое сопло (компактная струя)',
    m: 6.5,
    n: 5.5,
    expansionAngleDeg: 12,
    defaultAreaM2: 0.03
  },
  grille_deflection_0: {
    name: 'Решетка настенная приточная с углом жалюзи 0°',
    m: 4.8,
    n: 4.0,
    expansionAngleDeg: 18,
    defaultAreaM2: 0.05
  },
  grille_deflection_45: {
    name: 'Решетка настенная с расхождением жалюзи 45° (веерная)',
    m: 2.8,
    n: 2.4,
    expansionAngleDeg: 30,
    defaultAreaM2: 0.05
  },
  slot_linear: {
    name: 'Щелевой диффузор линейный (плоская струя)',
    m: 3.2,
    n: 2.6,
    expansionAngleDeg: 22,
    defaultAreaM2: 0.025
  },
  ceiling_4way: {
    name: 'Потолочный 4-сторонний диффузор (настилающаяся струя)',
    m: 1.5,
    n: 1.2,
    expansionAngleDeg: 45,
    defaultAreaM2: 0.04
  },
  ceiling_swirl: {
    name: 'Вихревой потолочный диффузор (высокая эжекция)',
    m: 1.1,
    n: 0.9,
    expansionAngleDeg: 60,
    defaultAreaM2: 0.035
  }
};

/**
 * Расчет воздухораспределения и траектории приточной струи (СП 60.13330.2020 Приложение К)
 */
export function calcAirJet(input: AirJetInput): AirJetResult {
  const diffuserInfo = DIFFUSER_SPECS[input.diffuserType] || DIFFUSER_SPECS.grille_deflection_0;
  const airFlowM3h = Math.max(10, input.airFlowM3h);
  const supplyTempC = input.supplyTempC;
  const roomTempC = input.roomTempC;
  const supplyTempDiffC = Math.round((supplyTempC - roomTempC) * 10) / 10;

  // Площадь живого сечения F0 (м²)
  let f0 = input.effectiveAreaM2 || diffuserInfo.defaultAreaM2;
  if (input.diffuserWidthMm && input.diffuserHeightMm) {
    f0 = ((input.diffuserWidthMm / 1000) * (input.diffuserHeightMm / 1000)) * 0.7; // коэффициент живого сечения ~0.7
  }
  f0 = Math.max(0.005, f0);

  // Для 4-стороннего потолочного диффузора расход делится на 4 струи
  const flowPerJetM3h = input.diffuserType === 'ceiling_4way' ? airFlowM3h / 4 : airFlowM3h;
  const areaPerJetM2 = input.diffuserType === 'ceiling_4way' ? f0 / 4 : f0;

  // Начальная скорость истечения v0 (м/с)
  const initialVelocityMs = Math.round((flowPerJetM3h / (3600 * areaPerJetM2)) * 100) / 100;

  // Эффект настилания на потолок (эффект Коанда)
  const isCeilingAttached = input.isCeilingAttached !== undefined ? input.isCeilingAttached : true;
  const attachmentFactor = isCeilingAttached ? 1.41 : 1.0;
  const velocityCoeffM = Math.round(diffuserInfo.m * attachmentFactor * 100) / 100;
  const tempCoeffN = Math.round(diffuserInfo.n * attachmentFactor * 100) / 100;

  // Число Архимеда (характеризует всплывание/опускание неизотермической струи)
  const g = 9.81;
  const tRoomK = 273.15 + roomTempC;
  const sqrtF0 = Math.sqrt(areaPerJetM2);
  const archimedesNumber = Math.max(
    0.0001,
    Math.round(((g * sqrtF0 * Math.abs(supplyTempDiffC)) / (tRoomK * Math.max(0.1, Math.pow(initialVelocityMs, 2)))) * 10000) / 10000
  );

  // Дальнобойность струи до скоростей 0.2 м/с и 0.5 м/с
  const throwDistanceTo02Ms = Math.round(((initialVelocityMs * velocityCoeffM * sqrtF0) / 0.2) * 10) / 10;
  const throwDistanceTo05Ms = Math.round(((initialVelocityMs * velocityCoeffM * sqrtF0) / 0.5) * 10) / 10;

  // Расчет параметров в заданной точке / на расстоянии (targetDistanceM)
  const roomLength = Math.max(2, input.roomLengthM || 6);
  const targetDist = Math.max(0.2, input.targetDistanceM || Math.min(roomLength - 0.5, throwDistanceTo02Ms * 0.7));

  // Затухание осевой скорости на расстоянии targetDist
  const axialVelocityAtDistanceMs =
    targetDist <= sqrtF0 * 2.5
      ? initialVelocityMs
      : Math.round(((initialVelocityMs * velocityCoeffM * sqrtF0) / targetDist) * 100) / 100;

  // Затухание избыточной температуры на расстоянии targetDist
  const tempDiffAtDistanceC =
    targetDist <= sqrtF0 * 2.5
      ? supplyTempDiffC
      : Math.round(((supplyTempDiffC * tempCoeffN * sqrtF0) / targetDist) * 10) / 10;
  const tempActualAtDistanceC = Math.round((roomTempC + tempDiffAtDistanceC) * 10) / 10;

  // Отклонение оси струи по вертикали y(x) из-за неизотермичности (СП 60 Приложение К)
  // При охлаждении (dt < 0) струя опускается вниз (+), при нагреве (dt > 0) всплывает вверх (-)
  const isColdJet = supplyTempDiffC < 0;
  const verticalDeviationCoeff = isColdJet ? 1 : -1;
  const jetDropOrRiseAtDistanceM = Math.round(
    verticalDeviationCoeff * 0.08 * archimedesNumber * velocityCoeffM * Math.pow(targetDist / sqrtF0, 2) * sqrtF0 * 100
  ) / 100;

  // Построение точек траектории струи по длине помещения
  const trajectoryPoints: AirJetTrajectoryPoint[] = [];
  const stepCount = 20;
  const xMax = Math.min(roomLength, Math.max(targetDist * 1.3, 6));

  for (let i = 0; i <= stepCount; i++) {
    const x = (i / stepCount) * xMax;
    if (x === 0) {
      trajectoryPoints.push({
        xM: 0,
        yM: 0,
        widthM: Math.round(sqrtF0 * 100) / 100,
        axialVelocityMs: initialVelocityMs,
        tempDiffC: supplyTempDiffC,
        tempActualC: supplyTempC
      });
    } else {
      const v = x <= sqrtF0 * 2.5 ? initialVelocityMs : Math.round(((initialVelocityMs * velocityCoeffM * sqrtF0) / x) * 100) / 100;
      const dt = x <= sqrtF0 * 2.5 ? supplyTempDiffC : Math.round(((supplyTempDiffC * tempCoeffN * sqrtF0) / x) * 10) / 10;
      const yDev = verticalDeviationCoeff * 0.08 * archimedesNumber * velocityCoeffM * Math.pow(x / sqrtF0, 2) * sqrtF0;
      const width = Math.round((sqrtF0 + 2 * x * Math.tan(((diffuserInfo.expansionAngleDeg / 2) * Math.PI) / 180)) * 100) / 100;

      trajectoryPoints.push({
        xM: Math.round(x * 100) / 100,
        yM: Math.round(yDev * 100) / 100,
        widthM: width,
        axialVelocityMs: v,
        tempDiffC: dt,
        tempActualC: Math.round((roomTempC + dt) * 10) / 10
      });
    }
  }

  // Проверка параметров при входе в рабочую зону (h <= 2.0 м от пола)
  const roomHeight = Math.max(2.5, input.roomHeightM || 3.0);
  const mountHeight = Math.max(1.8, input.diffuserMountHeightM || roomHeight - 0.2);
  const workingZoneHeight = 2.0; // верхняя граница рабочей зоны по СП 60
  const heightToWorkingZone = mountHeight - workingZoneHeight;

  // Ищем точку, где струя опускается до рабочей зоны
  let workingZoneEntryVelocityMs = Math.round(axialVelocityAtDistanceMs * 0.35 * 100) / 100;
  let workingZoneEntryTempDiffC = Math.round(tempDiffAtDistanceC * 0.5 * 10) / 10;

  if (isColdJet) {
    const entryPt = trajectoryPoints.find((p) => p.yM >= heightToWorkingZone);
    if (entryPt) {
      workingZoneEntryVelocityMs = entryPt.axialVelocityMs;
      workingZoneEntryTempDiffC = entryPt.tempDiffC;
    }
  }

  const maxAllowedVel = input.maxVelocityInWorkingZoneMs || 0.25; // 0.2-0.25 м/с для офисов и жилья
  const isVelocityCompliant = workingZoneEntryVelocityMs <= maxAllowedVel;
  const isTempCompliant = Math.abs(workingZoneEntryTempDiffC) <= 1.5;

  const formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[] = [];

  formulas.push({
    title: 'Скорость истечения и число Архимеда приточной струи',
    formulaStr: 'v_0 = \\frac{L}{3600 \\cdot F_0}, \\quad Ar = \\frac{g \\cdot \\sqrt{F_0} \\cdot |\\Delta t_0|}{T_{пом} \\cdot v_0^2}',
    substitutionStr: `v_0 = \\frac{${airFlowM3h}}{3600 \\cdot ${f0.toFixed(3)}}, \\quad Ar = \\frac{9.81 \\cdot ${sqrtF0.toFixed(3)} \\cdot ${Math.abs(supplyTempDiffC)}}{${tRoomK.toFixed(1)} \\cdot ${initialVelocityMs.toFixed(2)}^2}`,
    resultStr: `v_0 = ${initialVelocityMs} м/с, \\quad Ar = ${archimedesNumber.toFixed(4)}`,
    snipRef: 'СП 60.13330.2020 Приложение К'
  });

  formulas.push({
    title: 'Дальнобойность и затухание скорости струи',
    formulaStr: 'x_{0.2} = \\frac{v_0 \\cdot m \\cdot \\sqrt{F_0}}{0.2}, \\quad v_x = \\frac{v_0 \\cdot m \\cdot \\sqrt{F_0}}{x}',
    substitutionStr: `x_{0.2} = \\frac{${initialVelocityMs} \\cdot ${velocityCoeffM} \\cdot ${sqrtF0.toFixed(3)}}{0.2}, \\quad v_{${targetDist}} = \\frac{${initialVelocityMs} \\cdot ${velocityCoeffM} \\cdot ${sqrtF0.toFixed(3)}}{${targetDist}}`,
    resultStr: `Дальнобойность (до 0.2 м/с): ${throwDistanceTo02Ms} м, Скорость на x=${targetDist}м: ${axialVelocityAtDistanceMs} м/с (t = ${tempActualAtDistanceC} °C)`,
    snipRef: 'СП 60.13330.2020 п. К.2'
  });

  return {
    diffuserName: diffuserInfo.name,
    initialVelocityMs,
    supplyTempDiffC,
    velocityCoeffM,
    tempCoeffN,
    effectiveAreaM2: Math.round(f0 * 1000) / 1000,
    isCeilingAttached,
    attachmentFactor,
    archimedesNumber,
    throwDistanceTo02Ms,
    throwDistanceTo05Ms,
    axialVelocityAtDistanceMs,
    tempDiffAtDistanceC,
    tempActualAtDistanceC,
    jetDropOrRiseAtDistanceM,
    workingZoneEntryVelocityMs,
    workingZoneEntryTempDiffC,
    isVelocityCompliant,
    isTempCompliant,
    trajectoryPoints,
    formulas
  };
}
