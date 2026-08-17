/**
 * Модуль расчета трассировки фреонопроводов VRF-систем, подбора рефнетов и дозаправки
 * СП 60.13330.2020 (Раздел 9), методики Daikin VRV / Mitsubishi Electric City Multi / Midea V6 / TICA
 */

export type RefrigerantType = 'R410A' | 'R32' | 'R134a' | 'R407C';

export interface RefrigerantInfo {
  type: RefrigerantType;
  name: string;
  chemicalClass: string; // Safety group (A1, A2L, etc.)
  gwp: number; // Global Warming Potential
  limitConcentrationKgM3: number; // ПДК / Предельно допустимая концентрация в помещении (кг/м³)
  liquidChargeGramsPerMeter: Record<string, number>; // г/м для стандартных диаметров жидкостной трубы
}

export const REFRIGERANT_DATABASE: Record<RefrigerantType, RefrigerantInfo> = {
  R410A: {
    type: 'R410A',
    name: 'R410A (ГФУ смесь)',
    chemicalClass: 'A1 (Негорючий, нетоксичный)',
    gwp: 2088,
    limitConcentrationKgM3: 0.44, // СП 60 / ГОСТ EN 378-1
    liquidChargeGramsPerMeter: {
      '6.35': 20, // 1/4" -> 20-22 г/м
      '9.52': 60, // 3/8" -> 57-60 г/м
      '12.7': 110, // 1/2" -> 110-115 г/м
      '15.88': 170, // 5/8" -> 170-180 г/м
      '19.05': 260, // 3/4" -> 250-260 г/м
      '22.22': 360  // 7/8" -> 350-360 г/м
    }
  },
  R32: {
    type: 'R32',
    name: 'R32 (Дифторметан)',
    chemicalClass: 'A2L (Трудновоспламеняемый, низкий GWP)',
    gwp: 675,
    limitConcentrationKgM3: 0.061, // СП 60 / ГОСТ EN 378-1 (жесткий лимит LFL/4)
    liquidChargeGramsPerMeter: {
      '6.35': 15,
      '9.52': 45,
      '12.7': 85,
      '15.88': 130,
      '19.05': 200,
      '22.22': 280
    }
  },
  R134a: {
    type: 'R134a',
    name: 'R134a (Тетрафторэтан)',
    chemicalClass: 'A1 (Негорючий)',
    gwp: 1430,
    limitConcentrationKgM3: 0.25,
    liquidChargeGramsPerMeter: {
      '6.35': 22,
      '9.52': 65,
      '12.7': 120,
      '15.88': 185,
      '19.05': 280,
      '22.22': 390
    }
  },
  R407C: {
    type: 'R407C',
    name: 'R407C (ГФУ смесь)',
    chemicalClass: 'A1 (Негорючий)',
    gwp: 1774,
    limitConcentrationKgM3: 0.31,
    liquidChargeGramsPerMeter: {
      '6.35': 20,
      '9.52': 58,
      '12.7': 105,
      '15.88': 165,
      '19.05': 250,
      '22.22': 350
    }
  }
};

export interface PipeDiameterPair {
  liquidMm: string; // мм (строка с диаметром, напр. '9.52')
  liquidInch: string; // напр. '3/8"'
  gasMm: string; // напр. '19.05'
  gasInch: string; // напр. '3/4"'
}

export interface RefnetModel {
  code: string;
  name: string;
  maxDownstreamCapacityKw: number;
}

export const REFNET_SERIES: RefnetModel[] = [
  { code: 'REF-22', name: 'Y-разветвитель Тип 1 (до 22.4 кВт)', maxDownstreamCapacityKw: 22.4 },
  { code: 'REF-33', name: 'Y-разветвитель Тип 2 (22.5 – 33.5 кВт)', maxDownstreamCapacityKw: 33.5 },
  { code: 'REF-72', name: 'Y-разветвитель Тип 3 (33.6 – 71.0 кВт)', maxDownstreamCapacityKw: 71.0 },
  { code: 'REF-90', name: 'Y-разветвитель Тип 4 (> 71.0 кВт)', maxDownstreamCapacityKw: 999.0 }
];

export interface IndoorUnitNode {
  id: string;
  name: string;
  coolingCapacityKw: number;
  branchPipeLengthM: number; // Длина ответвления от рефнета до блока (м)
  elevationDiffFromOutdoorM: number; // Перепад высоты относительно НБ (м, + если ВБ выше НБ, - если ВБ ниже НБ)
  roomAreaM2: number; // Площадь помещения (м²)
  roomHeightM: number; // Высота помещения (м)
}

export interface VrfPipingInput {
  outdoorCapacityKw: number; // Мощность наружного блока (кВт)
  refrigerant: RefrigerantType;
  factoryChargeKg: number; // Заводская заправка наружного блока (кг)
  mainLineLengthM: number; // Длина главной магистрали от НБ до 1-го рефнета (м)
  indoorUnits: IndoorUnitNode[];
  equivalentLengthAllowancePercent: number; // Запас на эквивалентную длину из-за отводов/рефнетов (15-20%)
}

export interface VrfBranchResult {
  unitId: string;
  unitName: string;
  coolingCapacityKw: number;
  liquidDiameter: string;
  gasDiameter: string;
  pipeLengthM: number;
  refrigerantChargeGrams: number;
}

export interface VrfPipingResult {
  refrigerant: RefrigerantInfo;
  totalIndoorCapacityKw: number; // Суммарная мощность внутренних блоков
  diversityRatioPercent: number; // Индекс загрузки НБ (ΣQ_внутр / Q_наруж * 100%)
  mainLineDiameters: PipeDiameterPair; // Диаметры главной магистрали
  mainLineChargeGrams: number;
  selectedRefnets: { position: string; capacityKw: number; model: RefnetModel }[];
  branches: VrfBranchResult[];
  totalPipeLengthM: number;
  longestActualLengthM: number;
  longestEquivalentLengthM: number;
  maxHeightDiffOutdoorIndoorM: number;
  maxHeightDiffBetweenIndoorsM: number;
  geometryChecks: {
    checkName: string;
    actualValue: number;
    limitValue: number;
    unit: string;
    passed: boolean;
  }[];
  allGeometryPassed: boolean;
  additionalChargeKg: number; // Масса сервисной дозаправки фреона (кг)
  totalSystemChargeKg: number; // Полная масса хладагента в системе (кг)
  steps: string[];
}

/**
 * Подбор диаметров медных труб VRF по холодопроизводительности (кВт)
 */
export function getVrfPipeDiameters(capacityKw: number): PipeDiameterPair {
  if (capacityKw <= 5.6) {
    return { liquidMm: '6.35', liquidInch: '1/4"', gasMm: '12.7', gasInch: '1/2"' };
  } else if (capacityKw <= 16.0) {
    return { liquidMm: '9.52', liquidInch: '3/8"', gasMm: '15.88', gasInch: '5/8"' };
  } else if (capacityKw <= 22.4) {
    return { liquidMm: '9.52', liquidInch: '3/8"', gasMm: '19.05', gasInch: '3/4"' };
  } else if (capacityKw <= 33.5) {
    return { liquidMm: '9.52', liquidInch: '3/8"', gasMm: '22.22', gasInch: '7/8"' };
  } else if (capacityKw <= 45.0) {
    return { liquidMm: '12.7', liquidInch: '1/2"', gasMm: '28.58', gasInch: '1-1/8"' };
  } else if (capacityKw <= 70.0) {
    return { liquidMm: '15.88', liquidInch: '5/8"', gasMm: '31.75', gasInch: '1-1/4"' };
  } else {
    return { liquidMm: '19.05', liquidInch: '3/4"', gasMm: '38.1', gasInch: '1-1/2"' };
  }
}

export function selectRefnet(downstreamCapacityKw: number): RefnetModel {
  const found = REFNET_SERIES.find(r => downstreamCapacityKw <= r.maxDownstreamCapacityKw);
  return found || REFNET_SERIES[REFNET_SERIES.length - 1];
}

export function calculateVrfPiping(input: VrfPipingInput): VrfPipingResult {
  const steps: string[] = [];
  const refInfo = REFRIGERANT_DATABASE[input.refrigerant] || REFRIGERANT_DATABASE.R410A;

  // 1. Сумма мощностей внутренних блоков
  const totalIndoorCapacityKw = input.indoorUnits.reduce((sum, u) => sum + Math.max(0, u.coolingCapacityKw), 0);
  const diversityRatioPercent = input.outdoorCapacityKw > 0 ? (totalIndoorCapacityKw / input.outdoorCapacityKw) * 100 : 100;

  steps.push(
    `1. Суммарная мощность внутренних блоков: ΣQ_вб = ${totalIndoorCapacityKw.toFixed(1)} кВт при мощности НБ = ${input.outdoorCapacityKw.toFixed(1)} кВт (загрузка системы: ${diversityRatioPercent.toFixed(1)}%, норма 50–130%).`
  );

  // 2. Диаметры главной магистрали
  const mainLineDiameters = getVrfPipeDiameters(input.outdoorCapacityKw);
  const mainUnitChargePerM = refInfo.liquidChargeGramsPerMeter[mainLineDiameters.liquidMm] || 60;
  const mainLineChargeGrams = input.mainLineLengthM * mainUnitChargePerM;

  steps.push(
    `2. Главная магистраль (от НБ до 1-го рефнета, L = ${input.mainLineLengthM.toFixed(1)} м): Жидкость Ø${mainLineDiameters.liquidInch} (${mainLineDiameters.liquidMm} мм), Газ Ø${mainLineDiameters.gasInch} (${mainLineDiameters.gasMm} мм). Заправка магистрали: ${input.mainLineLengthM} м × ${mainUnitChargePerM} г/м = ${mainLineChargeGrams.toFixed(0)} г.`
  );

  // 3. Подбор рефнетов и ответвлений к блокам
  const branches: VrfBranchResult[] = [];
  let totalBranchChargeGrams = 0;
  let totalBranchLengthM = 0;
  let maxBranchLengthM = 0;

  input.indoorUnits.forEach((unit, idx) => {
    const pair = getVrfPipeDiameters(unit.coolingCapacityKw);
    const unitChargePerM = refInfo.liquidChargeGramsPerMeter[pair.liquidMm] || 20;
    const branchChargeGrams = unit.branchPipeLengthM * unitChargePerM;
    
    totalBranchChargeGrams += branchChargeGrams;
    totalBranchLengthM += unit.branchPipeLengthM;
    if (unit.branchPipeLengthM > maxBranchLengthM) {
      maxBranchLengthM = unit.branchPipeLengthM;
    }

    branches.push({
      unitId: unit.id,
      unitName: unit.name || `Блок #${idx + 1}`,
      coolingCapacityKw: unit.coolingCapacityKw,
      liquidDiameter: `${pair.liquidInch} (${pair.liquidMm} мм)`,
      gasDiameter: `${pair.gasInch} (${pair.gasMm} мм)`,
      pipeLengthM: unit.branchPipeLengthM,
      refrigerantChargeGrams: branchChargeGrams
    });
  });

  // Подбор рефнетов (дерево)
  const selectedRefnets: { position: string; capacityKw: number; model: RefnetModel }[] = [];
  let remainingCapacity = totalIndoorCapacityKw;

  for (let i = 0; i < input.indoorUnits.length - 1; i++) {
    const model = selectRefnet(remainingCapacity);
    selectedRefnets.push({
      position: `Рефнет #${i + 1}`,
      capacityKw: remainingCapacity,
      model
    });
    // Вычитаем мощность обслуженного блока для следующего рефнета
    remainingCapacity -= input.indoorUnits[i].coolingCapacityKw;
  }

  // 4. Геометрические ограничения трассы
  const totalPipeLengthM = input.mainLineLengthM + totalBranchLengthM;
  const longestActualLengthM = input.mainLineLengthM + maxBranchLengthM;
  const longestEquivalentLengthM = longestActualLengthM * (1 + (input.equivalentLengthAllowancePercent || 15) / 100);

  // Перепады высот
  const elevations = input.indoorUnits.map(u => u.elevationDiffFromOutdoorM || 0);
  const maxHeightDiffOutdoorIndoorM = elevations.length > 0 ? Math.max(...elevations.map(Math.abs)) : 0;
  const maxElev = elevations.length > 0 ? Math.max(...elevations) : 0;
  const minElev = elevations.length > 0 ? Math.min(...elevations) : 0;
  const maxHeightDiffBetweenIndoorsM = maxElev - minElev;

  const geometryChecks = [
    {
      checkName: 'Фактическая длина до дальнего блока',
      actualValue: longestActualLengthM,
      limitValue: 165,
      unit: 'м',
      passed: longestActualLengthM <= 165
    },
    {
      checkName: 'Эквивалентная длина до дальнего блока',
      actualValue: longestEquivalentLengthM,
      limitValue: 190,
      unit: 'м',
      passed: longestEquivalentLengthM <= 190
    },
    {
      checkName: 'Суммарная длина жидкостных трубопроводов',
      actualValue: totalPipeLengthM,
      limitValue: 1000,
      unit: 'м',
      passed: totalPipeLengthM <= 1000
    },
    {
      checkName: 'Перепад высот НБ и ВБ',
      actualValue: maxHeightDiffOutdoorIndoorM,
      limitValue: 50,
      unit: 'м',
      passed: maxHeightDiffOutdoorIndoorM <= 50
    },
    {
      checkName: 'Перепад высот между внутренними блоками',
      actualValue: maxHeightDiffBetweenIndoorsM,
      limitValue: 15,
      unit: 'м',
      passed: maxHeightDiffBetweenIndoorsM <= 15
    },
    {
      checkName: 'Длина от 1-го рефнета до дальнего блока',
      actualValue: maxBranchLengthM,
      limitValue: 40,
      unit: 'м',
      passed: maxBranchLengthM <= 40
    }
  ];

  const allGeometryPassed = geometryChecks.every(c => c.passed);

  // 5. Расчет дополнительной дозаправки
  const totalAdditionalChargeGrams = mainLineChargeGrams + totalBranchChargeGrams;
  const additionalChargeKg = totalAdditionalChargeGrams / 1000;
  const totalSystemChargeKg = input.factoryChargeKg + additionalChargeKg;

  steps.push(
    `3. Суммарная длина жидкостной трассы: L_общ = ${totalPipeLengthM.toFixed(1)} м (максимальная длина до дальнего блока: факт = ${longestActualLengthM.toFixed(1)} м, эквив. = ${longestEquivalentLengthM.toFixed(1)} м).`
  );
  steps.push(
    `4. Дополнительная заправка фреоном ${refInfo.name}: M_дозап = (${mainLineChargeGrams.toFixed(0)} г [магистраль] + ${totalBranchChargeGrams.toFixed(0)} г [ответвления]) / 1000 = ${additionalChargeKg.toFixed(2)} кг.`
  );
  steps.push(
    `5. Полная масса заправки всей системы: M_полн = M_завод (${input.factoryChargeKg.toFixed(2)} кг) + M_дозап (${additionalChargeKg.toFixed(2)} кг) = ${totalSystemChargeKg.toFixed(2)} кг.`
  );

  return {
    refrigerant: refInfo,
    totalIndoorCapacityKw,
    diversityRatioPercent,
    mainLineDiameters,
    mainLineChargeGrams,
    selectedRefnets,
    branches,
    totalPipeLengthM,
    longestActualLengthM,
    longestEquivalentLengthM,
    maxHeightDiffOutdoorIndoorM,
    maxHeightDiffBetweenIndoorsM,
    geometryChecks,
    allGeometryPassed,
    additionalChargeKg,
    totalSystemChargeKg,
    steps
  };
}
