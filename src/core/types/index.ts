// Типы данных для инженерной платформы CalK_Stroy

export type SnipCategory = 'ovik' | 'vk' | 'eom' | 'ar_kr' | 'ss' | 'pos';

export interface SnipReference {
  id: string;
  code: string; // e.g. "СП 60.13330.2020"
  fullTitle: string;
  clause: string; // e.g. "п. 7.1.1, Формула (7.1)"
  excerpt: string; // Текстовая выдержка из СП
  urlPdf?: string;
}

export interface CityClimate {
  id: string;
  name: string;
  region: string;
  // Параметры Б (для проектирования)
  tColdB: number; // Tн.хп (обеспеченность 0.92), °C
  tColdA: number; // Tн.хп (обеспеченность 0.98), °C
  tWarmB: number; // Tн.тп (обеспеченность 0.95), °C
  iWarmB: number; // Энтальпия наружного воздуха летом, кДж/кг
  vWindWinter: number; // Максимальная из средних скоростей ветра зимой, м/с
  vWindSummer: number; // Скорость ветра летом, м/с
  tHeatingPeriod: number; // Средняя температура отопительного периода (t <= 8°C), °C
  durationHeatingPeriod: number; // Продолжительность отопительного периода, сут
  gsop?: number; // Градусо-сутки отопительного периода
}

export interface MaterialData {
  id: string;
  category: string;
  name: string;
  density: number; // Плотность, кг/м³
  lambdaA: number; // Теплопроводность для условий эксплуатации А, Вт/(м·°C)
  lambdaB: number; // Теплопроводность для условий эксплуатации Б, Вт/(м·°C)
  mu: number; // Коэффициент паропроницаемости, мг/(м·ч·Па)
  heatCapacity: number; // Удельная теплоемкость, кДж/(кг·°C)
}

export interface MaterialLayer {
  id: string;
  materialId: string;
  name: string;
  thicknessMm: number; // Толщина слоя, мм
  lambda: number; // Выбранная теплопроводность, Вт/(м·°C)
  density: number;
  mu: number;
}

export interface WallThermalResult {
  rLayers: number; // Суммарное термическое сопротивление слоев, (м²·°C)/Вт
  r0: number; // Приведенное сопротивление теплопередаче, (м²·°C)/Вт
  rReq: number; // Требуемое сопротивление теплопередаче по ГСОП, (м²·°C)/Вт
  isPassed: boolean;
  deltaT: number; // Расчетный перепад температур внутр. воздух - внутр. поверхность, °C
  deltaTNorm: number; // Нормируемый перепад по СП 50, °C
  isDeltaTPassed: boolean;
  tIntSurface: number; // Температура внутренней поверхности, °C
  dewPointInt: number; // Точка росы внутреннего воздуха, °C
  isCondensationSurfaceRisk: boolean;
  layerTemperatures: {
    layerIndex: number;
    name: string;
    thicknessMm: number;
    tIn: number;
    tOut: number;
  }[];
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface DuctCalculationInput {
  airFlowM3h: number; // Расход воздуха, м³/ч
  targetVelocityMs?: number; // Желаемая скорость, м/с (3..8 м/с)
  shape: 'round' | 'rectangular';
  roughnessMm: number; // Шероховатость, мм (0.1 для стали)
  airTempC: number;
  lengthM: number;
  // Для прямоугольного:
  rectWidthMm?: number;
  rectHeightMm?: number;
  rectRatio?: number; // e.g. 1.5, 2.0
  // КМС:
  kmsList?: { name: string; zeta: number; count: number }[];
}

export interface DuctCalculationResult {
  shape: 'round' | 'rectangular';
  diameterMm?: number;
  widthMm?: number;
  heightMm?: number;
  areaM2: number;
  actualVelocityMs: number;
  equivalentDiameterMm: number;
  reynolds: number;
  frictionFactor: number;
  frictionLossPaPerM: number; // R, Па/м
  totalFrictionLossPa: number; // R * L, Па
  dynamicPressurePa: number; // Pдин = rho * v^2 / 2, Па
  kmsTotalZeta: number;
  localLossPa: number; // Z = zeta * Pдин, Па
  totalPressureLossPa: number; // dP = R*L + Z, Па
  airDensityKgM3: number;
  recommendedStandardSize: string;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface AirExchangeInput {
  areaM2: number;
  heightM: number;
  peopleCount: number;
  sanitaryNormPerPersonM3h: number; // 60, 40, 20
  airChangeRatePerHour?: number; // Кратность воздухообмена, 1/ч
  excessHeatWatts?: number; // Явные теплоизбытки, Вт
  excessMoistureGH?: number; // Влаговыделения, г/ч
  tSupplyC?: number; // Температура притока, °C
  tExhaustC?: number; // Температура вытяжки, °C
  dSupplyGKg?: number; // Влагосодержание притока, г/кг
  dExhaustGKg?: number; // Влагосодержание вытяжки, г/кг
}

export interface AirExchangeResult {
  volumeM3: number;
  byPeopleM3h: number;
  byRateM3h: number;
  byHeatM3h: number;
  byMoistureM3h: number;
  requiredMaxFlowM3h: number;
  dominantReason: string;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface HeatLossInput {
  areaWallM2: number;
  r0Wall: number;
  areaWindowM2: number;
  r0Window: number;
  areaRoofM2: number;
  r0Roof: number;
  areaFloorM2: number;
  r0Floor: number;
  orientation: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
  tInt: number;
  tExt: number;
  buildingHeightM: number;
  windSpeedMs: number;
}

export interface HeatLossResult {
  qWallWatts: number;
  qWindowWatts: number;
  qRoofWatts: number;
  qFloorWatts: number;
  qTransmissionTotalWatts: number;
  orientationFactor: number;
  qInfiltrationWatts: number;
  qTotalWatts: number;
  specificHeatLossWattsPerM2: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface PipeHydraulicsInput {
  heatLoadWatts: number; // Тепловая нагрузка, Вт
  tempSupplyC: number; // 80°C
  tempReturnC: number; // 60°C
  pipeLengthM: number;
  pipeMaterial: 'steel' | 'copper' | 'pex' | 'ppr';
  innerDiameterMm?: number;
  targetLossPaPerM?: number; // 100..200 Па/м
  kmsTotal?: number;
}

export interface PipeHydraulicsResult {
  massFlowKgH: number;
  volumeFlowM3h: number;
  recommendedDiameterMm: number;
  actualVelocityMs: number;
  reynolds: number;
  frictionLossPaPerM: number;
  pipeFrictionLossPa: number;
  localLossPa: number;
  totalPressureDropKPa: number;
  waterDensityKgM3: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface UnderfloorInput {
  roomAreaM2: number;
  heatRequirementWatts: number;
  pipeStepMm: 100 | 150 | 200 | 250 | 300;
  floorCovering: 'tiles' | 'laminate' | 'parquet' | 'carpet';
  pipeDiameterMm: 16 | 20;
  tempSupplyC: number; // e.g. 40°C
  tempReturnC: number; // e.g. 35°C
  tAirRoomC: number; // e.g. 20°C
  isBorderZone: boolean; // Краевая зона (допустимо 31°C) или постоянное пребывание (26..29°C)
}

export interface UnderfloorResult {
  specificHeatDemandWPerM2: number;
  actualHeatOutputWPerM2: number;
  totalHeatOutputWatts: number;
  surfaceTemperatureC: number;
  maxAllowedSurfaceTempC: number;
  isSurfaceTempPassed: boolean;
  totalPipeLengthM: number;
  loopCount: number;
  maxLoopLengthM: number;
  waterFlowKgH: number;
  pressureLossKPa: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface SmokeExhaustInput {
  corridorAreaM2: number;
  corridorLengthM: number;
  doorWidthM: number;
  doorHeightM: number;
  peopleEvacTimeMin: number;
  smokeTempC: number;
  airTempC: number;
}

export interface SmokeExhaustResult {
  massFlowKgS: number;
  massFlowKgH: number;
  volumeFlowM3h: number;
  smokeDensityKgM3: number;
  smokeLayerThicknessM: number;
  recommendedFanCapacityM3h: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface PressurizationInput {
  staircaseType: 'H2' | 'elevator_shaft' | 'airlock';
  floorCount: number;
  doorWidthM: number;
  doorHeightM: number;
  doorsOpenCount: number;
  windSpeedMs: number;
  outsideTempC: number;
  insideTempC: number;
}

export interface PressurizationResult {
  airFlowM3h: number;
  overpressurePa: number; // Должно быть 20..150 Па
  doorOpeningForceN: number; // Не более 150 Н по СП 7
  isDoorForcePassed: boolean;
  isOverpressurePassed: boolean;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}
