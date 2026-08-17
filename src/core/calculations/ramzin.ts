import {
  AirStatePoint,
  RamzinProcessInput,
  RamzinProcessResult,
  RamzinProcessType
} from '../types';

export const STANDARD_BAROMETRIC_PRESSURE_PA = 101325; // 101.325 кПа (760 мм рт. ст.)

/**
 * Давление насыщенного водяного пара (Па) по формуле Магнуса-Тетенса
 * @param tempC Температура сухого термометра, °C
 */
export function calcSaturationVaporPressure(tempC: number): number {
  if (tempC >= 0) {
    return 611.2 * Math.exp((17.62 * tempC) / (243.12 + tempC));
  } else {
    // Над поверхностью льда
    return 611.2 * Math.exp((22.46 * tempC) / (272.62 + tempC));
  }
}

/**
 * Температура точки росы (°C) по парциальному давлению пара
 */
export function calcDewPoint(partialPressurePa: number): number {
  if (partialPressurePa <= 0) return -50;
  const pSafe = Math.max(1, partialPressurePa);
  const alpha = Math.log(pSafe / 611.2);
  if (alpha >= 0) {
    return (243.12 * alpha) / (17.62 - alpha);
  } else {
    return (272.62 * alpha) / (22.46 - alpha);
  }
}

/**
 * Плотность влажного воздуха (кг/м³)
 */
export function calcAirDensity(tempC: number, partialPressurePa: number, baroPa: number = STANDARD_BAROMETRIC_PRESSURE_PA): number {
  const tK = 273.15 + tempC;
  const rDryAir = 287.058; // Дж/(кг·К)
  // rho = (baroPa - 0.378 * partialPressurePa) / (rDryAir * tK)
  return Math.round(((baroPa - 0.378 * partialPressurePa) / (rDryAir * tK)) * 1000) / 1000;
}

/**
 * Температура мокрого термометра (°C) по формуле Сталла (Stull)
 */
export function calcWetBulbTemp(tempC: number, humidityPercent: number): number {
  const rh = Math.min(100, Math.max(0, humidityPercent));
  const t = tempC;
  const tw =
    t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) +
    Math.atan(t + rh) -
    Math.atan(rh - 1.676331) +
    0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) -
    4.686035;
  return Math.round(tw * 10) / 10;
}

/**
 * Расчет всех параметров точки влажного воздуха
 */
export function calcAirStatePoint(
  params: {
    tempC: number;
    humidityPercent?: number;
    moistureContentGKg?: number;
    enthalpyKjKg?: number;
  },
  baroPa: number = STANDARD_BAROMETRIC_PRESSURE_PA
): AirStatePoint {
  const tempC = params.tempC;
  const pSat = calcSaturationVaporPressure(tempC);

  let pVapor = 0;
  let humidity = 0;
  let dGKg = 0;

  if (params.humidityPercent !== undefined) {
    humidity = Math.max(0, Math.min(100, params.humidityPercent));
    pVapor = (humidity / 100) * pSat;
    // d = 622 * pVapor / (baroPa - pVapor)
    dGKg = (622 * pVapor) / Math.max(1, baroPa - pVapor);
  } else if (params.moistureContentGKg !== undefined) {
    dGKg = Math.max(0, params.moistureContentGKg);
    // pVapor = (d * baroPa) / (622 + d)
    pVapor = (dGKg * baroPa) / (622 + dGKg);
    humidity = Math.min(100, (pVapor / pSat) * 100);
  } else if (params.enthalpyKjKg !== undefined) {
    // I = 1.006 * t + (d / 1000) * (2501 + 1.805 * t)
    // d = 1000 * (I - 1.006 * t) / (2501 + 1.805 * t)
    const numerator = params.enthalpyKjKg - 1.006 * tempC;
    const denominator = 2501 + 1.805 * tempC;
    dGKg = Math.max(0, (1000 * numerator) / denominator);
    pVapor = (dGKg * baroPa) / (622 + dGKg);
    humidity = Math.min(100, (pVapor / pSat) * 100);
  } else {
    // default 50%
    humidity = 50;
    pVapor = 0.5 * pSat;
    dGKg = (622 * pVapor) / Math.max(1, baroPa - pVapor);
  }

  // Удельная энтальпия I = 1.006 * t + (d / 1000) * (2501 + 1.805 * t)
  const enthalpyKjKg = 1.006 * tempC + (dGKg / 1000) * (2501 + 1.805 * tempC);
  const dewPointC = calcDewPoint(pVapor);
  const wetBulbTempC = calcWetBulbTemp(tempC, humidity);
  const densityKgM3 = calcAirDensity(tempC, pVapor, baroPa);

  return {
    tempC: Math.round(tempC * 10) / 10,
    humidityPercent: Math.round(humidity * 10) / 10,
    moistureContentGKg: Math.round(dGKg * 100) / 100,
    enthalpyKjKg: Math.round(enthalpyKjKg * 10) / 10,
    dewPointC: Math.round(dewPointC * 10) / 10,
    wetBulbTempC: Math.round(wetBulbTempC * 10) / 10,
    densityKgM3: Math.round(densityKgM3 * 1000) / 1000,
    partialPressurePa: Math.round(pVapor),
    saturationPressurePa: Math.round(pSat)
  };
}

/**
 * Расчет термодинамических процессов на диаграмме Рамзина (СП 60.13330.2020)
 */
export function calcRamzinProcess(input: RamzinProcessInput): RamzinProcessResult {
  const baroPa = input.barometricPressurePa || STANDARD_BAROMETRIC_PRESSURE_PA;
  const initialPoint = calcAirStatePoint(input.point1, baroPa);
  const airFlowM3h = Math.max(1, input.airFlowM3h);
  const massFlowKgH = Math.round(airFlowM3h * initialPoint.densityKgM3 * 10) / 10;

  let finalPoint: AirStatePoint;
  let mixPoint2: AirStatePoint | undefined = undefined;
  let processName = '';
  let heatPowerKW = 0;
  let coolingPowerKW = 0;
  let sensibleCoolingKW: number | undefined = undefined;
  let latentCoolingKW: number | undefined = undefined;
  let moistureChangeKgH = 0;
  let condensateKgH = 0;
  let processRayEpsilon = 0;

  const formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[] = [];

  switch (input.processType) {
    case 'heating': {
      processName = 'Нагрев в калорифере (d = const)';
      const targetT = input.targetTempC !== undefined ? input.targetTempC : initialPoint.tempC + 20;
      // В калорифере влагосодержание не меняется (d2 = d1)
      finalPoint = calcAirStatePoint({ tempC: targetT, moistureContentGKg: initialPoint.moistureContentGKg }, baroPa);
      const deltaI = finalPoint.enthalpyKjKg - initialPoint.enthalpyKjKg;
      heatPowerKW = Math.round(((massFlowKgH * deltaI) / 3600) * 100) / 100;
      processRayEpsilon = Infinity; // луч вертикально вверх

      formulas.push({
        title: 'Уравнение нагрева в калорифере (изосодержание влаги)',
        formulaStr: 'd₂ = d₁, \\quad Q_{нагр} = \\frac{G_{возд} \\cdot (I₂ - I₁)}{3600}',
        substitutionStr: `d₂ = ${initialPoint.moistureContentGKg} г/кг, \\quad Q = \\frac{${massFlowKgH} \\cdot (${finalPoint.enthalpyKjKg} - ${initialPoint.enthalpyKjKg})}{3600}`,
        resultStr: `Q_{нагр} = ${heatPowerKW} кВт (t₂ = ${finalPoint.tempC} °C, \\phi₂ = ${finalPoint.humidityPercent} %)`,
        snipRef: 'СП 60.13330.2020 п. 7.9.1'
      });
      break;
    }

    case 'cooling': {
      processName = 'Охлаждение и осушение в воздухоохладителе';
      const targetT = input.targetTempC !== undefined ? input.targetTempC : Math.max(5, initialPoint.tempC - 12);
      const targetRH = input.targetHumidityPercent !== undefined ? input.targetHumidityPercent : 90;

      // Если охлаждение ниже точки росы, воздух выходит близким к насыщению (phi ~ 90-95%)
      if (targetT < initialPoint.dewPointC) {
        // Охлаждение с конденсацией
        finalPoint = calcAirStatePoint({ tempC: targetT, humidityPercent: targetRH }, baroPa);
        const deltaD = Math.max(0, initialPoint.moistureContentGKg - finalPoint.moistureContentGKg);
        condensateKgH = Math.round(((massFlowKgH * deltaD) / 1000) * 100) / 100;
        moistureChangeKgH = -condensateKgH;
      } else {
        // Сухое охлаждение
        finalPoint = calcAirStatePoint({ tempC: targetT, moistureContentGKg: initialPoint.moistureContentGKg }, baroPa);
      }

      const deltaI = initialPoint.enthalpyKjKg - finalPoint.enthalpyKjKg;
      coolingPowerKW = Math.round(((massFlowKgH * Math.max(0, deltaI)) / 3600) * 100) / 100;
      
      // Разделение на явный и скрытый холод
      const sensibleDeltaI = 1.006 * (initialPoint.tempC - finalPoint.tempC);
      sensibleCoolingKW = Math.round(((massFlowKgH * sensibleDeltaI) / 3600) * 100) / 100;
      latentCoolingKW = Math.max(0, Math.round((coolingPowerKW - sensibleCoolingKW) * 100) / 100);

      const deltaDVal = finalPoint.moistureContentGKg - initialPoint.moistureContentGKg;
      processRayEpsilon = deltaDVal !== 0 ? Math.round(((finalPoint.enthalpyKjKg - initialPoint.enthalpyKjKg) / deltaDVal) * 1000) : -Infinity;

      formulas.push({
        title: 'Холодильная мощность и выпадение конденсата',
        formulaStr: 'Q_{охл} = \\frac{G \\cdot (I₁ - I₂)}{3600}, \\quad W_{конд} = \\frac{G \\cdot (d₁ - d₂)}{1000}',
        substitutionStr: `Q = \\frac{${massFlowKgH} \\cdot (${initialPoint.enthalpyKjKg} - ${finalPoint.enthalpyKjKg})}{3600}, \\quad W = \\frac{${massFlowKgH} \\cdot (${initialPoint.moistureContentGKg} - ${finalPoint.moistureContentGKg})}{1000}`,
        resultStr: `Q_{полн} = ${coolingPowerKW} кВт (Явный: ${sensibleCoolingKW} кВт, Скрытый: ${latentCoolingKW} кВт), Конденсат: ${condensateKgH} кг/ч`,
        snipRef: 'СП 60.13330.2020 п. 7.9.2'
      });
      break;
    }

    case 'adiabatic_humidification': {
      processName = 'Адиабатное (сотовое/форсуночное) увлажнение (I ≈ const)';
      const targetRH = input.targetHumidityPercent !== undefined ? input.targetHumidityPercent : 85;
      
      // При адиабатном увлажнении I2 = I1, температура падает, влажность растет
      let tEst = initialPoint.tempC;
      for (let step = 0; step < 25; step++) {
        const pt = calcAirStatePoint({ tempC: tEst, humidityPercent: targetRH }, baroPa);
        const err = pt.enthalpyKjKg - initialPoint.enthalpyKjKg;
        if (Math.abs(err) < 0.05) {
          finalPoint = pt;
          break;
        }
        tEst -= err / 2.5;
      }
      finalPoint = finalPoint! || calcAirStatePoint({ tempC: tEst, humidityPercent: targetRH }, baroPa);
      
      const deltaD = Math.max(0, finalPoint.moistureContentGKg - initialPoint.moistureContentGKg);
      moistureChangeKgH = Math.round(((massFlowKgH * deltaD) / 1000) * 100) / 100;
      processRayEpsilon = 0;

      formulas.push({
        title: 'Уравнение адиабатного процесса увлажнения',
        formulaStr: 'I₂ \\approx I₁, \\quad W_{исп} = \\frac{G_{возд} \\cdot (d₂ - d₁)}{1000}',
        substitutionStr: `I₂ = ${finalPoint.enthalpyKjKg} кДж/кг, \\quad W = \\frac{${massFlowKgH} \\cdot (${finalPoint.moistureContentGKg} - ${initialPoint.moistureContentGKg})}{1000}`,
        resultStr: `Расход воды на увлажнение: ${moistureChangeKgH} кг/ч (Охлаждение воздуха: ${initialPoint.tempC} °C \\to ${finalPoint.tempC} °C)`,
        snipRef: 'СП 60.13330.2020 п. 7.9'
      });
      break;
    }

    case 'steam_humidification': {
      processName = 'Изотермическое (паровое) увлажнение (t ≈ const)';
      const targetRH = input.targetHumidityPercent !== undefined ? input.targetHumidityPercent : 55;
      const targetD = input.targetMoistureContentGKg;

      if (targetD !== undefined) {
        finalPoint = calcAirStatePoint({ tempC: initialPoint.tempC, moistureContentGKg: targetD }, baroPa);
      } else {
        finalPoint = calcAirStatePoint({ tempC: initialPoint.tempC, humidityPercent: targetRH }, baroPa);
      }

      const deltaD = Math.max(0, finalPoint.moistureContentGKg - initialPoint.moistureContentGKg);
      moistureChangeKgH = Math.round(((massFlowKgH * deltaD) / 1000) * 100) / 100;
      processRayEpsilon = 2675;
      heatPowerKW = Math.round(((moistureChangeKgH * 2675) / 3600) * 100) / 100;

      formulas.push({
        title: 'Паровое изотермическое увлажнение воздуха',
        formulaStr: 't₂ \\approx t₁, \\quad W_{пара} = \\frac{G_{возд} \\cdot (d₂ - d₁)}{1000}, \\quad Q_{пар} = \\frac{W \\cdot r_{пар}}{3600}',
        substitutionStr: `W = \\frac{${massFlowKgH} \\cdot (${finalPoint.moistureContentGKg} - ${initialPoint.moistureContentGKg})}{1000}, \\quad Q = \\frac{${moistureChangeKgH} \\cdot 2675}{3600}`,
        resultStr: `Расход пара: ${moistureChangeKgH} кг/ч (Тепловая мощность парогенератора: ${heatPowerKW} кВт)`,
        snipRef: 'СП 60.13330.2020 п. 7.9.4'
      });
      break;
    }

    case 'mixing': {
      processName = 'Смешение двух потоков воздуха (Рециркуляция)';
      const p2Raw = input.mixPoint2 || { tempC: 22, humidityPercent: 50 };
      mixPoint2 = calcAirStatePoint(p2Raw, baroPa);
      const ratio1 = Math.min(1, Math.max(0, input.mixRatio1 !== undefined ? input.mixRatio1 : 0.3));
      const ratio2 = 1 - ratio1;

      const tMix = ratio1 * initialPoint.tempC + ratio2 * mixPoint2.tempC;
      const dMix = ratio1 * initialPoint.moistureContentGKg + ratio2 * mixPoint2.moistureContentGKg;
      finalPoint = calcAirStatePoint({ tempC: tMix, moistureContentGKg: dMix }, baroPa);

      const deltaDVal = finalPoint.moistureContentGKg - initialPoint.moistureContentGKg;
      processRayEpsilon = deltaDVal !== 0 ? Math.round(((finalPoint.enthalpyKjKg - initialPoint.enthalpyKjKg) / deltaDVal) * 1000) : 0;

      formulas.push({
        title: 'Параметры смеси потоков (правило рычага на диаграмме)',
        formulaStr: 't_{см} = \\frac{G₁ t₁ + G₂ t₂}{G₁ + G₂}, \\quad d_{см} = \\frac{G₁ d₁ + G₂ d₂}{G₁ + G₂}',
        substitutionStr: `t_{см} = ${ratio1.toFixed(2)} \\cdot (${initialPoint.tempC}) + ${ratio2.toFixed(2)} \\cdot (${mixPoint2.tempC}), \\quad d_{см} = ${ratio1.toFixed(2)} \\cdot ${initialPoint.moistureContentGKg} + ${ratio2.toFixed(2)} \\cdot ${mixPoint2.moistureContentGKg}`,
        resultStr: `Смесь C: t = ${finalPoint.tempC} °C, d = ${finalPoint.moistureContentGKg} г/кг, \\phi = ${finalPoint.humidityPercent} %, I = ${finalPoint.enthalpyKjKg} кДж/кг`,
        snipRef: 'СП 60.13330.2020 п. 7.1'
      });
      break;
    }
  }

  return {
    processType: input.processType,
    processName,
    initialPoint,
    finalPoint,
    mixPoint2,
    heatPowerKW,
    coolingPowerKW,
    sensibleCoolingKW,
    latentCoolingKW,
    moistureChangeKgH,
    condensateKgH,
    processRayEpsilon,
    massFlowKgH,
    barometricPressurePa: baroPa,
    formulas
  };
}
