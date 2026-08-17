import { HeatMoistureBalanceInput, HeatMoistureBalanceResult } from '../types';

/**
 * Расчет давления насыщенного водяного пара по формуле Магнуса-Тетенса (Па)
 */
function getSaturationPressurePa(tempC: number): number {
  return 611.2 * Math.exp((17.67 * tempC) / (tempC + 243.5));
}

/**
 * Расчет влагосодержания воздуха d (г влаги на кг сухого воздуха)
 * @param tempC Температура воздуха (°C)
 * @param relativeHumidityPercent Относительная влажность (%)
 * @param barometricPressurePa Барометрическое давление (Па), по умолчанию 101325 Па
 */
export function calcMoistureContentGKg(
  tempC: number,
  relativeHumidityPercent: number,
  barometricPressurePa = 101325
): number {
  const phi = Math.min(100, Math.max(0, relativeHumidityPercent)) / 100;
  const pSat = getSaturationPressurePa(tempC);
  const pVapor = phi * pSat;
  if (barometricPressurePa <= pVapor) return 100;
  const d = 622 * (pVapor / (barometricPressurePa - pVapor));
  return Number(d.toFixed(2));
}

/**
 * Сводный тепловлажностный баланс помещения для 3 сезонов (СП 60.13330.2020)
 */
export function calculateHeatMoistureBalance(input: HeatMoistureBalanceInput): HeatMoistureBalanceResult {
  const {
    tIntWinterC = 21,
    tExtWinterC = -25,
    humidityIntWinterPercent = 45,
    tIntSummerC = 23,
    tExtSummerC = 28,
    humidityExtSummerPercent = 50,
    humidityIntSummerPercent = 55,
    ventilationAirFlowM3h = 300,
    transmissionLossWatts = 3500,
    groundLossWatts = 1200,
    infiltrationLossWatts = 800,
    summerGains,
    winterPeopleSensibleWatts = 160,
    winterLightingWatts = 200,
    winterEquipmentWatts = 300
  } = input;

  const rhoAir = 1.20; // плотность воздуха кг/м³
  const cpAir = 1.005; // удельная теплоемкость кДж/(кг·°C)
  const heatCapacityVolumetric = (rhoAir * cpAir * 1000) / 3600; // ≈ 0.335 Вт·ч/(м³·°C)
  const rVaporization = 2450; // кДж/кг скрытая теплота испарения

  // ---------------------------------------------------------
  // 1. ТЕПЛЫЙ ПЕРИОД (ЛЕТО) - Охлаждение и осушение
  // ---------------------------------------------------------
  const dExtSummer = calcMoistureContentGKg(tExtSummerC, humidityExtSummerPercent);
  const dIntSummer = calcMoistureContentGKg(tIntSummerC, humidityIntSummerPercent);

  // Вентиляционные теплопритоки летом
  const deltaTSummerVent = Math.max(0, tExtSummerC - tIntSummerC);
  const qVentilationSensibleWatts = Number((ventilationAirFlowM3h * heatCapacityVolumetric * deltaTSummerVent).toFixed(1));

  const deltaDSummerVent = Math.max(0, dExtSummer - dIntSummer);
  // Qскр = L * rho * (d_н - d_в)/1000 * r / 3.6
  const qVentilationLatentWatts = Number(((ventilationAirFlowM3h * rhoAir * (deltaDSummerVent / 1000) * rVaporization) / 3.6).toFixed(1));

  const qSensibleGainsWatts = Number((summerGains.qSensibleTotalWatts + qVentilationSensibleWatts).toFixed(1));
  const qLatentGainsWatts = Number((summerGains.qLatentTotalWatts + qVentilationLatentWatts).toFixed(1));
  const qTotalGainsWatts = Number((qSensibleGainsWatts + qLatentGainsWatts).toFixed(1));

  const qCoolingRequiredSensibleKW = Number((qSensibleGainsWatts / 1000).toFixed(2));
  const qCoolingRequiredTotalKW = Number((qTotalGainsWatts / 1000).toFixed(2));

  // Избытки влаги (г/ч)
  const moistureExcessGH = Number((summerGains.totalMoistureGH + (ventilationAirFlowM3h * rhoAir * deltaDSummerVent)).toFixed(1));

  // Угловой коэффициент луча процесса ассимиляции тепла и влаги: ε = 3600 * Qявн / W [кДж/кг]
  let epsilonProcessKjKg = 0;
  if (moistureExcessGH > 0) {
    epsilonProcessKjKg = Number(((3600 * qSensibleGainsWatts) / moistureExcessGH).toFixed(0));
  } else {
    epsilonProcessKjKg = 99999;
  }

  // Требуемый расход приточного воздуха для ассимиляции тепла (при перепаде 6°C)
  const deltaTSupply = 6.0;
  const requiredAirFlowForHeatM3h = Number(((3.6 * qSensibleGainsWatts) / (rhoAir * cpAir * deltaTSupply)).toFixed(0));

  // Требуемый расход для ассимиляции влаги (при перепаде влагосодержания 2.0 г/кг)
  const deltaDSupply = 2.0;
  const requiredAirFlowForMoistureM3h = Number((moistureExcessGH / (rhoAir * deltaDSupply)).toFixed(0));

  // ---------------------------------------------------------
  // 2. ХОЛОДНЫЙ ПЕРИОД (ЗИМА) - Отопление и увлажнение
  // ---------------------------------------------------------
  const qTotalLossesWatts = Number((transmissionLossWatts + groundLossWatts + infiltrationLossWatts).toFixed(1));
  
  // Постоянные внутренние тепловыделения, учитываемые в зимнем балансе (СП 60 п. 5.2)
  const qInternalGainsCreditedWatts = Number((
    winterPeopleSensibleWatts * 0.8 +
    winterLightingWatts * 0.5 +
    winterEquipmentWatts * 0.7
  ).toFixed(1));

  const netHeatingWatts = Math.max(0, qTotalLossesWatts - qInternalGainsCreditedWatts);
  const qHeatingRequiredKW = Number((netHeatingWatts / 1000).toFixed(2));

  // Влагобаланс зимой: приток сухого воздуха
  const dExtWinter = calcMoistureContentGKg(tExtWinterC, 85); // 85% при морозе
  const dIntWinter = calcMoistureContentGKg(tIntWinterC, humidityIntWinterPercent);
  const moistureRemovalByVentGH = ventilationAirFlowM3h * rhoAir * Math.max(0, dIntWinter - dExtWinter);
  const moisturePeopleWinterGH = (winterPeopleSensibleWatts / 75) * 45; // приблизительно от людей
  const moistureDeficitGH = Number(Math.max(0, moistureRemovalByVentGH - moisturePeopleWinterGH).toFixed(1));
  const requiredHumidificationKgH = Number((moistureDeficitGH / 1000).toFixed(2));

  // ---------------------------------------------------------
  // 3. ПЕРЕХОДНЫЙ ПЕРИОД (МЕЖСЕЗОНЬЕ)
  // ---------------------------------------------------------
  const tTransitionalExtC = 10;
  const deltaTTransitional = tIntWinterC - tTransitionalExtC;
  const baseLossesTransitional = (transmissionLossWatts + groundLossWatts) * (deltaTTransitional / (tIntWinterC - tExtWinterC));
  const gainsTransitional = winterPeopleSensibleWatts + winterLightingWatts * 0.7 + winterEquipmentWatts * 0.8;
  const qNetTransitionalWatts = Number((gainsTransitional - baseLossesTransitional).toFixed(1));

  const isFreeCoolingViable = qNetTransitionalWatts > 0;
  const modeDescription = isFreeCoolingViable
    ? 'Избытки тепла компенсируются режимом Free Cooling (естественное или механическое проветривание наружным воздухом без работы компрессоров).'
    : 'Требуется поддерживающий подогрев на сниженной мощности отопления.';

  const formulas = [
    {
      title: 'Холодильная мощность в теплый период (Лето)',
      formulaStr: 'Q_{хол} = Q_{изб.внутр} + Q_{вент.явн} + Q_{люди.скр} + Q_{вент.скр}',
      substitutionStr: `Q_{хол} = ${summerGains.qSensibleTotalWatts} + ${qVentilationSensibleWatts} + ${summerGains.qLatentTotalWatts} + ${qVentilationLatentWatts} Вт`,
      resultStr: `${qTotalGainsWatts} Вт (${qCoolingRequiredTotalKW} кВт)`,
      snipRef: 'СП 60.13330.2020 п. 5.2'
    },
    {
      title: 'Угловой коэффициент луча процесса на I-d диаграмме',
      formulaStr: '\\varepsilon = \\frac{3600 \\cdot Q_{явн}}{W_{вл}}',
      substitutionStr: `\\varepsilon = (3600 × ${qSensibleGainsWatts}) / ${moistureExcessGH}`,
      resultStr: `${epsilonProcessKjKg} кДж/кг`,
      snipRef: 'СП 60.13330.2020 Приложение Л'
    },
    {
      title: 'Отопительная нагрузка в холодный период (Зима)',
      formulaStr: 'Q_{от} = Q_{трансм} + Q_{пол} + Q_{инф} - Q_{быт.учтен}',
      substitutionStr: `Q_{от} = ${transmissionLossWatts} + ${groundLossWatts} + ${infiltrationLossWatts} - ${qInternalGainsCreditedWatts}`,
      resultStr: `${netHeatingWatts.toFixed(0)} Вт (${qHeatingRequiredKW} кВт)`,
      snipRef: 'СП 60.13330.2020 п. 6.1.2'
    },
    {
      title: 'Зимний дефицит влаги и требуемая производительность пароувлажнения',
      formulaStr: 'G_{увлажн} = \\frac{L_{вент} \\cdot \\rho \\cdot (d_в - d_н) - W_{люди}}{1000}',
      substitutionStr: `(${ventilationAirFlowM3h} × 1.2 × (${dIntWinter} - ${dExtWinter}) - ${moisturePeopleWinterGH.toFixed(0)}) / 1000`,
      resultStr: `${moistureDeficitGH} г/ч (${requiredHumidificationKgH} кг/ч)`,
      snipRef: 'СП 60.13330.2020 Раздел 7'
    }
  ];

  return {
    summer: {
      qSensibleGainsWatts,
      qLatentGainsWatts,
      qTotalGainsWatts,
      qVentilationSensibleWatts,
      qVentilationLatentWatts,
      qCoolingRequiredSensibleKW,
      qCoolingRequiredTotalKW,
      moistureExcessGH,
      epsilonProcessKjKg,
      requiredAirFlowForHeatM3h,
      requiredAirFlowForMoistureM3h
    },
    winter: {
      qTotalLossesWatts,
      qInternalGainsCreditedWatts,
      qHeatingRequiredKW,
      moistureDeficitGH,
      requiredHumidificationKgH
    },
    transitional: {
      modeDescription,
      qNetWatts: qNetTransitionalWatts,
      isFreeCoolingViable
    },
    formulas
  };
}
