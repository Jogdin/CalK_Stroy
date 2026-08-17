// Единые типы платформы строительных калькуляторов CalK_Stroy

export type BuildingCategory = 'residential' | 'public' | 'administrative' | 'industrial';

export interface SnipReference {
  id: string;
  code: string;
  fullTitle: string;
  clause: string;
  excerpt: string;
}

// 1. Климатология (СП 131.2025)
export interface CityClimateData {
  id: string;
  name: string;
  region: string;
  tColdB: number;
  tColdA: number;
  tWarmB: number;
  iWarmB: number;
  vWindWinter: number;
  vWindSummer: number;
  durationHeatingPeriod: number;
  tHeatingPeriod: number;
}
export type CityClimate = CityClimateData;

export interface ClimateResult {
  city: CityClimateData;
  gsop: number;
  rReqWall: number;
  rReqRoof: number;
  rReqFloor: number;
  nonWorkingZoneTemp?: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 1.3. Градиент температур по высоте (СП 60.13330 п. 5.3)
export interface HeightGradientInput {
  roomHeightM: number;
  tWorkingZoneC: number;
  tOutsideC: number;
  roomType: 'industrial_high_heat' | 'industrial_normal' | 'warehouse' | 'atrium' | 'public_hall';
  hasAirHeatingOrRecirculation?: boolean;
}

export interface HeightGradientResult {
  tempGradientDegPerM: number;
  tUnderCeilingC: number;
  tMeanRoomC: number;
  deltaTWorkingToCeiling: number;
  points: { heightM: number; tempC: number }[];
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 2. Теплотехника (СП 50.13330.2024)
export interface MaterialData {
  id: string;
  name: string;
  category?: 'brick' | 'concrete' | 'insulation' | 'plaster' | 'wood' | 'finish' | string;
  group?: 'brick' | 'concrete' | 'insulation' | 'plaster' | 'wood' | 'finish' | string;
  density: number;
  lambdaA: number;
  lambdaB: number;
  mu: number;
  heatCapacity?: number;
}

export interface MaterialLayer {
  id: string;
  materialId: string;
  name: string;
  thicknessMm: number;
  lambda: number;
  density: number;
  mu: number;
}

export interface WallThermalResult {
  r0: number;
  rLayers?: number;
  rReq: number;
  isPassed: boolean;
  deltaT: number;
  deltaTNorm: number;
  isDeltaTPassed: boolean;
  tIntSurface: number;
  dewPointInt: number;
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

// 2.5. Удельная теплозащитная характеристика здания (СП 50 Раздел 10)
export interface BuildingEfficiencyInput {
  buildingCategory: BuildingCategory;
  heatedVolumeM3: number;
  heatedFloorAreaM2: number;
  areaWallsM2: number;
  r0Walls: number;
  areaWindowsM2: number;
  r0Windows: number;
  areaRoofM2: number;
  r0Roof: number;
  areaGroundFloorM2: number;
  r0GroundFloor: number;
  gsop: number;
}

export type EnergyEfficiencyClass = 'A++' | 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'C-' | 'D' | 'E' | 'F' | 'G';

export interface BuildingEfficiencyResult {
  totalEnvelopeAreaM2: number;
  compactnessFactor: number;
  compactnessNorm: number;
  isCompactnessPassed: boolean;
  qDesignSpecificWPerM3K: number;
  qNormSpecificWPerM3K: number;
  energyDeviationPercent: number;
  energyClass: EnergyEfficiencyClass;
  energyClassLabel: string;
  energyClassDescription: string;
  isPassed: boolean;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 2.6. Расчет светопрозрачных конструкций (СП 50.13330 Таблица 3, Приложение Е, ГОСТ 24866)
export type WindowProfileType =
  | 'pvc_3cam'
  | 'pvc_5cam'
  | 'pvc_6cam'
  | 'alu_cold'
  | 'alu_warm_24'
  | 'alu_warm_34'
  | 'wood_pine_68'
  | 'wood_oak_78'
  | 'pvc_single_cam'
  | 'pvc_double_cam'
  | 'pvc_double_i_glass'
  | 'alu_thermal_break'
  | 'wood_double_i_glass';

export type WindowGlazingType =
  | 'single'
  | 'double_4_16_4'
  | 'double_4_16Ar_4i'
  | 'triple_4_10_4_10_4'
  | 'triple_4_14Ar_4_14Ar_4i'
  | 'triple_4i_14Ar_4_14Ar_4i';

export type WindowSpacerType = 'aluminum' | 'warm_edge';

export interface WindowsThermalInput {
  windowType?: WindowProfileType;
  profileType?: WindowProfileType;
  glazingType?: WindowGlazingType;
  spacerType?: WindowSpacerType;
  widthM: number;
  heightM: number;
  frameAreaFraction?: number; // 0.15 - 0.40
  hasArgonFilling?: boolean;
  hasWarmEdgeSpacer?: boolean;
  tIntC?: number;
  tExtC?: number;
  humidityIntPercent?: number;
  rReq?: number;
}

export interface WindowsThermalResult {
  totalAreaM2: number;
  glazingAreaM2: number;
  frameAreaM2: number;
  perimeterGlazingM: number;
  r0Glazing: number;
  r0Frame: number;
  r0TotalWindow: number;
  psiSpacer: number;
  solarHeatGainCoeffG: number;
  lightTransmittanceT: number;
  tIntSurfaceC: number;
  tEdgeSurfaceC: number;
  dewPointC: number;
  isCondensationEdgeRisk: boolean;
  rReq: number;
  isPassedReq: boolean;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 3. Аэродинамика воздуховодов (СП 60.13330.2020)
export interface DuctCalculationInput {
  airFlowM3h: number;
  targetVelocityMs?: number;
  shape: 'round' | 'rectangular';
  roughnessMm?: number;
  airTempC?: number;
  lengthM?: number;
  rectRatio?: number;
  rectWidthMm?: number;
  rectHeightMm?: number;
  diameterMm?: number;
  widthMm?: number;
  heightMm?: number;
  kmsList?: { id: string; name: string; zeta: number; count: number }[];
}

export interface DuctCalculationResult {
  shape: 'round' | 'rectangular';
  diameterMm?: number;
  widthMm?: number;
  heightMm?: number;
  equivalentDiameterMm: number;
  areaM2: number;
  actualVelocityMs: number;
  reynoldsNumber: number;
  frictionFactor: number;
  dynamicPressurePa: number;
  frictionLossPaPerM: number;
  totalFrictionLossPa: number;
  kmsTotalZeta: number;
  localLossPa: number;
  totalPressureLossPa: number;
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

// 4. Воздухообмен (СП 60 / СанПиН)
export interface AirExchangeInput {
  areaM2: number;
  heightM: number;
  peopleCount?: number;
  sanitaryNormPerPersonM3h?: number;
  airChangeRatePerHour?: number;
  excessHeatWatts?: number;
  excessMoistureGH?: number;
  tSupplyC?: number;
  tExhaustC?: number;
  dSupplyGKg?: number;
  dExhaustGKg?: number;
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

// 5. Теплопотери здания (СП 60.13330.2020)
export interface HeatLossInput {
  areaWallM2: number;
  r0Wall: number;
  areaWindowM2: number;
  r0Window: number;
  areaRoofM2?: number;
  r0Roof?: number;
  areaFloorM2?: number;
  r0Floor?: number;
  orientation: 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW';
  tInt: number;
  tExt: number;
  buildingHeightM?: number;
  windSpeedMs?: number;
}

export interface HeatLossResult {
  qWallWatts: number;
  qWindowWatts: number;
  qRoofWatts: number;
  qFloorWatts: number;
  qTransmissionTotalWatts: number;
  qInfiltrationWatts: number;
  qTotalWatts: number;
  qTotalKW: number;
  specificHeatLossWattsPerM2: number;
  airInfiltrationKgH: number;
  orientationFactor: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 5.1. Теплопотери полов и стен по грунту по 4 зонам (СП 60.13330.2020 Приложение Е)
export interface GroundFloorZonesInput {
  lengthM: number;
  widthM: number;
  wallDepthInGroundM: number; // 0 если пол на грунте без заглубления стен
  isInsulated: boolean;
  insulationThicknessMm?: number;
  insulationLambda?: number;
  isOnJoists?: boolean; // пол на лагах (+18% к сопротивлению)
  tIntC: number;
  tExtC: number;
}

export interface GroundZoneDetail {
  zoneIndex: 1 | 2 | 3 | 4;
  zoneName: string;
  zoneRangeM: string;
  rUninsulated: number;
  rActual: number;
  wallAreaM2: number;
  floorAreaM2: number;
  totalAreaM2: number;
  heatLossWatts: number;
  heatLossPercent: number;
}

export interface GroundFloorZonesResult {
  lengthM: number;
  widthM: number;
  wallDepthInGroundM: number;
  totalEnvelopeAreaM2: number;
  wallInGroundAreaM2: number;
  floorAreaM2: number;
  rInsulation: number;
  zones: GroundZoneDetail[];
  totalHeatLossWatts: number;
  totalHeatLossKW: number;
  specificHeatLossWPerM2: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 5.2. Теплопоступления в помещение (СП 60.13330.2020 / справочники ОВиК)
export type SolarOrientation = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'HOR';
export type GlazingSolarType = 'single' | 'double_standard' | 'triple_standard' | 'solar_control';
export type ShadingSolarType = 'none' | 'internal_light_blinds' | 'internal_dark_blinds' | 'between_glass_blinds' | 'external_louvers';
export type WorkCategoryType = 'rest' | 'light_sitting' | 'light_standing' | 'medium' | 'heavy';
export type LightingTechType = 'led' | 'fluorescent' | 'incandescent';

export interface SolarWindowItem {
  id: string;
  name: string;
  orientation: SolarOrientation;
  areaM2: number;
  glazingType: GlazingSolarType;
  shadingType: ShadingSolarType;
}

export interface EquipmentItem {
  id: string;
  name: string;
  count: number;
  nominalPowerWatts: number;
  loadingFactor: number;
  coincidenceFactor: number;
}

export interface HeatGainsInput {
  solarWindows: SolarWindowItem[];
  peopleCount: number;
  workCategory: WorkCategoryType;
  peopleCoincidenceFactor: number;
  tIntC: number;
  lightingType: LightingTechType;
  lightingPowerWatts?: number;
  lightingSpecificWPerM2?: number;
  floorAreaM2: number;
  lightingCoincidenceFactor: number;
  lightingHeatFraction: number; // 0.85-1.0
  equipmentList: EquipmentItem[];
}

export interface HeatGainsResult {
  qSolarWatts: number;
  solarDetails: {
    id: string;
    name: string;
    orientation: SolarOrientation;
    areaM2: number;
    solarFluxWPerM2: number;
    qSolarWatts: number;
  }[];
  qPeopleSensibleWatts: number;
  qPeopleLatentWatts: number;
  qPeopleTotalWatts: number;
  moisturePeopleGH: number;
  qLightingWatts: number;
  qEquipmentWatts: number;
  qSensibleTotalWatts: number;
  qLatentTotalWatts: number;
  qTotalWatts: number;
  qSensibleTotalKW: number;
  qTotalKW: number;
  totalMoistureGH: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 5.3. Сводный тепловлажностный баланс (СП 60.13330.2020)
export interface HeatMoistureBalanceInput {
  tIntWinterC: number;
  tExtWinterC: number;
  humidityIntWinterPercent: number;
  tIntSummerC: number;
  tExtSummerC: number;
  humidityExtSummerPercent: number;
  humidityIntSummerPercent: number;
  ventilationAirFlowM3h: number;
  
  // Теплопотери здания зимой
  transmissionLossWatts: number;
  groundLossWatts: number;
  infiltrationLossWatts: number;
  
  // Теплопоступления
  summerGains: HeatGainsResult;
  winterPeopleSensibleWatts: number;
  winterLightingWatts: number;
  winterEquipmentWatts: number;
}

export interface HeatMoistureBalanceResult {
  summer: {
    qSensibleGainsWatts: number;
    qLatentGainsWatts: number;
    qTotalGainsWatts: number;
    qVentilationSensibleWatts: number;
    qVentilationLatentWatts: number;
    qCoolingRequiredSensibleKW: number;
    qCoolingRequiredTotalKW: number;
    moistureExcessGH: number;
    epsilonProcessKjKg: number;
    requiredAirFlowForHeatM3h: number;
    requiredAirFlowForMoistureM3h: number;
  };
  winter: {
    qTotalLossesWatts: number;
    qInternalGainsCreditedWatts: number;
    qHeatingRequiredKW: number;
    moistureDeficitGH: number;
    requiredHumidificationKgH: number;
  };
  transitional: {
    modeDescription: string;
    qNetWatts: number;
    isFreeCoolingViable: boolean;
  };
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 6. Гидравлика (СП 60.13330.2020)
export interface PipeHydraulicsInput {
  heatLoadWatts: number;
  tempSupplyC: number;
  tempReturnC: number;
  pipeLengthM: number;
  pipeMaterial: 'steel' | 'copper' | 'ppr' | 'pex';
  innerDiameterMm?: number;
  targetVelocityMs?: number;
  targetLossPaPerM?: number;
  kmsTotal?: number;
}

export interface PipeHydraulicsResult {
  massFlowKgH: number;
  volumeFlowM3h: number;
  recommendedDiameterMm: number;
  actualVelocityMs: number;
  isVelocityOk: boolean;
  reynolds?: number;
  frictionLossPaPerM: number;
  linearLossKPa: number;
  localLossPa: number;
  localLossKPa: number;
  totalPressureDropKPa: number;
  pumpHeadMeters: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 7. Теплый пол (СП 60.13330.2020)
export interface UnderfloorInput {
  roomAreaM2: number;
  heatRequirementWatts: number;
  pipeStepMm: number;
  floorCovering: string;
  pipeDiameterMm: number;
  tempSupplyC: number;
  tempReturnC: number;
  tAirRoomC: number;
  isBorderZone?: boolean;
}

export interface UnderfloorResult {
  specificHeatDemandWPerM2?: number;
  specificHeatFluxWattsPerM2: number;
  totalHeatOutputWatts: number;
  surfaceTemperatureC: number;
  maxAllowedSurfaceTempC: number;
  isSurfaceTempPassed: boolean;
  totalPipeLengthM: number;
  loopCount: number;
  maxLoopLengthM: number;
  flowPerLoopKgH: number;
  pressureDropPerLoopKPa: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 8. Противодымная защита (СП 7.13130.2013 Изм. 4 / МР ВНИИПО МЧС РФ)
export interface SmokeExhaustInput {
  corridorAreaM2: number;
  corridorLengthM: number;
  doorWidthM: number;
  doorHeightM: number;
  peopleEvacTimeMin?: number;
  smokeTempC?: number;
  airTempC?: number;
}

export interface SmokeExhaustResult {
  massFlowKgS: number;
  massFlowKgH: number;
  volumeFlowM3h: number;
  smokeDensityKgM3: number;
  smokeDamperAreaM2: number;
  smokeLayerThicknessM?: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface PressurizationInput {
  staircaseType: 'H2' | 'H3' | 'lift_shaft' | 'elevator_shaft' | 'airlock';
  floorCount: number;
  doorWidthM: number;
  doorHeightM: number;
  doorsOpenCount: number;
  windSpeedMs: number;
  outsideTempC: number;
  insideTempC: number;
}

export interface PressurizationResult {
  airFlowM3h?: number;
  fanVolumeFlowM3h: number;
  fanMassFlowKgS: number;
  deltaPDoorPa: number;
  doorOpeningForceN: number;
  isDoorForcePassed: boolean;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 8.1. Дымоудаление из помещений большого объема (Атриумы, Торговые залы, Склады, Автостоянки)
export type LargeVolumeRoomType =
  | 'atrium'             // Атриум / Пассаж
  | 'shopping_hall'      // Торговый зал / Супермаркет
  | 'warehouse_rack'     // Склад со стеллажным хранением
  | 'parking_underground'// Подземная автостоянка
  | 'industrial_hall';   // Производственный цех

export interface AtriumSmokeInput {
  roomType: LargeVolumeRoomType;
  roomAreaM2: number;
  roomHeightM: number;
  smokeFreeHeightM: number; // Расчетная высота незадымляемой зоны y (м)
  fireAreaM2?: number;      // Площадь очага пожара Fk (м²)
  firePerimeterM?: number;  // Периметр очага горения Pk (м)
  fireHeatPowerKW?: number; // Тепловая мощность очага Qk (кВт)
  convectiveFraction?: number; // Доля конвективного тепла phi (обычно 0.7-0.8)
  roomTempC?: number;       // Начальная температура в помещении (°C)
  hasSprinklers?: boolean;  // Наличие спринклерного пожаротушения (ограничивает Qk)
  dampersCount?: number;    // Число дымоприемных отверстий/клапанов
}

export interface AtriumSmokeResult {
  roomHeightM: number;
  smokeFreeHeightM: number;
  smokeLayerThicknessM: number;
  fireAreaM2: number;
  firePerimeterM: number;
  fireHeatPowerKW: number;
  convectivePowerKW: number;
  flameHeightM: number;
  isPlumeAxisymmetric: boolean;
  smokeMassFlowKgS: number;
  smokeMassFlowKgH: number;
  smokeTempC: number;
  smokeDensityKgM3: number;
  smokeVolumeFlowM3h: number;
  criticalVelocityPlugholingMs: number;
  criticalMaxFlowPerDamperM3h: number;
  minDampersCount: number;
  isPlugholingPrevented: boolean;
  totalDamperAreaM2: number;
  actualDampersCount: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 8.2. Системы приточной компенсации дымоудаления (СП 7.13130 п. 7.14, 8.8)
export type CompensationAirSupplyType =
  | 'mechanical'          // Механическая приточная система компенсации
  | 'natural_openings'    // Естественный приток через автоматически открываемые проемы/ворота
  | 'combined';           // Комбинированная компенсация

export interface SmokeCompensationInput {
  smokeExhaustVolumeM3h: number;
  smokeExhaustMassKgS?: number;
  smokeTempC?: number;
  outsideTempC?: number;
  compensationSupplyType: CompensationAirSupplyType;
  imbalanceFactor?: number;    // Коэффициент компенсации (0.7 - 1.0, стандарт 0.75 - 0.8)
  maxAirVelocityMs?: number;   // Максимальная допустимая скорость в нижней зоне (≤ 1.0 м/с по СП 7 п. 8.8)
  grilleEffectiveAreaCoeff?: number; // Живое сечение решетки (0.6 - 0.85)
  openingsCount?: number;      // Количество приточных решеток / проемов
}

export interface SmokeCompensationResult {
  smokeMassFlowKgS: number;
  compensationMassFlowKgS: number;
  compensationVolumeFlowM3h: number;
  outsideAirDensityKgM3: number;
  imbalancePercent: number;
  maxAllowedVelocityMs: number;
  designVelocityMs: number;
  isVelocitySafe: boolean; // v <= 1.0 м/с во избежание вихревого срыва дыма
  totalRequiredFreeAreaM2: number;
  totalRequiredGrossAreaM2: number;
  areaPerOpeningM2: number;
  openingsCount: number;
  pressureDeficitPa: number;
  isPressureDeficitSafe: boolean; // разрежение в помещении не препятствует эвакуации (<= 50 Па)
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 8.3. Подпор воздуха в тамбур-шлюзы и шахты лифтов (СП 7.13130 п. 7.14, 7.15, 7.16)
export type AirlockCategory =
  | 'residential_public'   // Жилые и общественные здания (v_откр >= 1.3 м/с)
  | 'industrial_cat_a_b'   // Производственные категории А и Б (v_откр >= 1.5 м/с)
  | 'basement_to_first'    // При выходе из подвальных помещений (v_откр >= 1.3 м/с)
  | 'parking_airlock';     // Тамбур-шлюз при въезде/входе в подземную парковку (v_откр >= 1.3 м/с)

export interface AirlockPressurizationInput {
  airlockCategory: AirlockCategory;
  doorWidthM: number;
  doorHeightM: number;
  insideTempC?: number;
  outsideTempC?: number;
  safetyMarginFactor?: number; // Коэффициент запаса на утечки в воздуховодах (1.1 - 1.2)
  targetClosedDeltaPPa?: number; // Избыточное давление при закрытых дверях (20-50 Па, стандарт 35 Па)
}

export interface AirlockPressurizationResult {
  doorAreaM2: number;
  doorPerimeterM: number;
  gapAreaPerDoorM2: number;
  targetClosedDeltaPPa: number;
  massFlowClosedDoorsKgS: number;
  volumeFlowClosedDoorsM3h: number;
  normativeOpenVelocityMs: number;
  massFlowOpenDoorKgS: number;
  volumeFlowOpenDoorM3h: number;
  designMassFlowKgS: number;
  designVolumeFlowM3h: number;
  fanVolumeFlowM3h: number; // С учетом запаса на утечки
  doorOpeningForceClosedN: number;
  isDoorForceCompliant: boolean; // F <= 150 Н
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export interface ElevatorShaftPressurizationInput {
  floorCount: number;
  isFirefightersLift: boolean; // Лифт для транспортирования пожарных подразделений
  liftDoorWidthM: number;
  liftDoorHeightM: number;
  insideTempC?: number;
  outsideTempC?: number;
  windSpeedMs?: number;
  hasAirlockAtGroundFloor?: boolean;
}

export interface ElevatorShaftPressurizationResult {
  airDensityKgM3: number;
  targetPressureAtBottomPa: number;
  leakAreaPerLandingDoorM2: number;
  totalShaftLeakAreaM2: number;
  massFlowClosedShaftKgS: number;
  volumeFlowClosedShaftM3h: number;
  openDoorMassFlowKgS: number;
  openDoorVolumeFlowM3h: number;
  totalFanMassFlowKgS: number;
  totalFanVolumeFlowM3h: number;
  isCompliant: boolean;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 9. Мембранный расширительный бак (экспанзомат) (СП 60.13330.2020 / СП 41-101-95 / EN 12828)
export type FluidType =
  | 'water'
  | 'ethylene_20'
  | 'ethylene_30'
  | 'ethylene_40'
  | 'ethylene_50'
  | 'propylene_20'
  | 'propylene_30'
  | 'propylene_40'
  | 'propylene_50';

export interface ExpansionTankInput {
  systemVolumeLiters?: number;
  heatLoadKW?: number;
  specificSystemVolumeLitersPerKW?: number;
  fluidType: FluidType;
  tMaxC: number;
  tMinC: number;
  staticHeightM: number;
  safetyValvePressureBar: number;
  extraTopPressureBar?: number;
  nominalTankVolumeCustom?: number;
}

export interface ExpansionTankResult {
  systemVolumeLiters: number;
  expansionVolumeLiters: number;
  expansionFactorPercent: number;
  reserveVolumeLiters: number;
  staticPressureBar: number;
  initialPrechargePressureBar: number;
  maxOperatingPressureBar: number;
  fillEfficiencyFactor: number;
  requiredTankVolumeLiters: number;
  recommendedStandardVolumeLiters: number;
  recommendedModelName: string;
  isVolumeSufficient: boolean;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 10. Подбор и пересчет отопительных приборов (СП 60.13330.2020 / ГОСТ 31311-2005)
export type RadiatorType =
  | 'bimetal_500'
  | 'bimetal_350'
  | 'aluminum_500'
  | 'aluminum_350'
  | 'cast_iron_mc140'
  | 'panel_type_11'
  | 'panel_type_21'
  | 'panel_type_22'
  | 'panel_type_33'
  | 'floor_convector'
  | 'steel_smooth_pipes';

export type RadiatorConnectionScheme =
  | 'top_bottom_same_side' // Сверху-вниз одностороннее (эталон 1.0)
  | 'diagonal_top_bottom'  // Диагональное (1.02)
  | 'bottom_bottom_saddle' // Снизу-вниз двухстороннее «седло» (0.90)
  | 'bottom_top_same_side' // Снизу-вверх одностороннее (0.80)
  | 'single_pipe_bypass';  // Однотрубная с замыкающим участком (0.85)

export type RadiatorInstallationPlacement =
  | 'open_wall'            // Открыто у стены (1.0)
  | 'under_window_sill'    // Под подоконником (0.95)
  | 'in_niche'             // В нише стены (0.90)
  | 'with_front_screen'    // С декоративным экраном (0.85)
  | 'enclosed_grille';     // В закрытом коробе с решеткой (0.75)

export interface RadiatorSelectionInput {
  requiredHeatWatts: number;
  radiatorType: RadiatorType;
  tSupplyC: number;
  tReturnC: number;
  tRoomC: number;
  connectionScheme: RadiatorConnectionScheme;
  installationPlacement: RadiatorInstallationPlacement;
  nominalDeltaTC?: number; // 70°C (ГОСТ) или 50°C (EN 442)
  nominalPowerPerUnitWatts?: number;
}

export interface RadiatorSelectionResult {
  lmtdDeltaTC: number;
  arithmeticDeltaTC: number;
  tempExponentN: number;
  schemeCorrectionFactor: number;
  placementCorrectionFactor: number;
  totalCorrectionFactor: number;
  nominalPowerPerUnitWatts: number;
  actualPowerPerUnitWatts: number;
  requiredUnitsCount: number;
  totalActualHeatWatts: number;
  heatReservePercent: number;
  waterFlowKgH: number;
  isHeatSufficient: boolean;
  unitLabel: 'секций' | 'метров длины' | 'блоков';
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 11. Гидравлическая увязка циркуляционных колец и балансировка (СП 60.13330 / СП 510.1325800)
export type BalancingValveType =
  | 'thermostatic_valve_15' // Термостатический клапан Ду 15
  | 'thermostatic_valve_20' // Термостатический клапан Ду 20
  | 'manual_msv_bd_15'      // Ручной балансировочный клапан Ду 15
  | 'manual_msv_bd_20'      // Ручной балансировочный клапан Ду 20
  | 'manual_msv_bd_25'      // Ручной балансировочный клапан Ду 25
  | 'dpcv_regulator'        // Автоматический регулятор перепада (АРПД)
  | 'orifice_plate';        // Дроссельная шайба (диафрагма)

export interface HydraulicBalancingInput {
  branchFlowKgH: number;
  availablePressureKPa: number;
  circuitLossKPa: number; // потери в трубах и отопительном приборе
  valveType: BalancingValveType;
}

export interface HydraulicBalancingResult {
  excessPressureKPa: number;
  targetValveDropKPa: number;
  requiredKvM3h: number;
  valveAuthority: number;
  isAuthorityOptimal: boolean;
  presetSetting: string;
  orificeDiameterMm?: number;
  isAcceptableBalance: boolean;
  warningNote?: string;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 12. Компенсаторы тепловых удлинений трубопроводов (СП 60.13330 п. 6.3.8 / СП 124.13330)
export type PipeExpansionMaterial =
  | 'steel'           // Сталь (0.012 мм/(м·°C))
  | 'copper'          // Медь / нержавейка (0.0165 мм/(м·°C))
  | 'ppr_standard'    // Полипропилен чистый (0.150 мм/(м·°C))
  | 'ppr_fiberglass'  // PPR со стекловолокном (0.035 мм/(м·°C))
  | 'ppr_aluminum'    // PPR армированный алюминием (0.030 мм/(м·°C))
  | 'pex_pert'        // Сшитый полиэтилен PEX/PE-RT (0.180 мм/(м·°C))
  | 'pex_al_pex';     // Металлопластик (0.026 мм/(м·°C))

export type CompensatorType =
  | 'l_shaped'  // Г-образный угол поворота
  | 'z_shaped'  // Z-образная самокомпенсация
  | 'u_shaped'  // П-образный компенсатор
  | 'bellows';  // Сильфонный осевой компенсатор (КСО)

export interface PipeExpansionInput {
  pipeLengthM: number;
  material: PipeExpansionMaterial;
  outerDiameterMm: number;
  wallThicknessMm?: number;
  tMaxC: number;
  tInstallC: number;
  compensatorType: CompensatorType;
}

export interface PipeExpansionResult {
  expansionCoeffMmPerMC: number;
  deltaTC: number;
  deltaLTotalMm: number;
  flexibleArmLengthMm: number; // плечо самокомпенсации Lгиб
  uShapeOutreachMm?: number;   // вылет П-образного компенсатора H
  uShapeWidthMm?: number;      // ширина спинки W
  bellowsRecommendedTravelMm?: number;
  guideSupportSpacingM: number;
  firstGuideDistanceM: number;
  secondGuideDistanceM: number;
  materialName: string;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 13. Термодинамика влажного воздуха и I-d диаграмма Рамзина (СП 60.13330.2020 / ГОСТ 8.524)
export interface AirStatePoint {
  tempC: number;
  humidityPercent: number;
  moistureContentGKg: number;
  enthalpyKjKg: number;
  dewPointC: number;
  wetBulbTempC: number;
  densityKgM3: number;
  partialPressurePa: number;
  saturationPressurePa: number;
}

export type RamzinProcessType =
  | 'heating'
  | 'cooling'
  | 'adiabatic_humidification'
  | 'steam_humidification'
  | 'mixing';

export interface RamzinProcessInput {
  processType: RamzinProcessType;
  point1: {
    tempC: number;
    humidityPercent?: number;
    moistureContentGKg?: number;
    enthalpyKjKg?: number;
  };
  targetTempC?: number;
  targetHumidityPercent?: number;
  targetMoistureContentGKg?: number;
  airFlowM3h: number;
  barometricPressurePa?: number;
  mixPoint2?: {
    tempC: number;
    humidityPercent?: number;
    moistureContentGKg?: number;
  };
  mixRatio1?: number; // 0.0 - 1.0 (доля потока 1)
}

export interface RamzinProcessResult {
  processType: RamzinProcessType;
  processName: string;
  initialPoint: AirStatePoint;
  finalPoint: AirStatePoint;
  mixPoint2?: AirStatePoint;
  heatPowerKW: number;
  coolingPowerKW: number;
  sensibleCoolingKW?: number;
  latentCoolingKW?: number;
  moistureChangeKgH: number;
  condensateKgH: number;
  processRayEpsilon: number; // кДж/кг влаги
  massFlowKgH: number;
  barometricPressurePa: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 14. Акустический расчет вентиляционных систем (СП 51.13330.2011 / СП 60.13330.2020)
export type FanType =
  | 'radial_backward'
  | 'radial_forward'
  | 'axial'
  | 'duct_rectangular'
  | 'duct_round';

export type RoomCategoryAcoustic =
  | 'residential_night'
  | 'residential_day'
  | 'office_exec'
  | 'office_open'
  | 'classroom'
  | 'conference'
  | 'hospital_ward'
  | 'retail'
  | 'industrial_light'
  | 'industrial_heavy';

export type SilencerType =
  | 'none'
  | 'tubular_circular_600'
  | 'tubular_circular_900'
  | 'tubular_circular_1200'
  | 'splitter_100_1000'
  | 'splitter_200_1000'
  | 'splitter_200_1500';

export interface AcousticDuctSegment {
  id: string;
  name: string;
  lengthM: number;
  shape: 'round' | 'rectangular';
  diameterOrWidthMm: number;
  heightMm?: number;
  isInsulated?: boolean;
}

export interface AcousticsInput {
  airFlowM3h: number;
  totalPressurePa: number;
  fanType: FanType;
  ductSegments: AcousticDuctSegment[];
  bendsCount90: number;
  branchesCount: number;
  silencerType: SilencerType;
  roomCategory: RoomCategoryAcoustic;
  distanceFromDiffuserM: number;
  diffusersCountInRoom: number;
  roomVolumeM3: number;
}

export interface AcousticsResult {
  octaveFrequencies: number[];
  fanSoundPowerOctaves: number[];
  ductAttenuationOctaves: number[];
  bendsAttenuationOctaves: number[];
  branchAttenuationOctaves: number[];
  endReflectionAttenuationOctaves: number[];
  silencerAttenuationOctaves: number[];
  roomAttenuationOctaves: number[];
  netSoundPressureOctaves: number[];
  sp51LimitOctaves: number[];
  totalRoomNoiseDba: number;
  noiseLimitDba: number;
  isCompliant: boolean;
  requiredAttenuationDba: number;
  totalFanPowerDba: number;
  recommendedSilencerName: string;
  roomCategoryName: string;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

// 15. Воздухораспределение и расчет дальнобойности приточных струй (СП 60.13330.2020 Приложение К)
export type DiffuserType =
  | 'compact_nozzle'
  | 'grille_deflection_0'
  | 'grille_deflection_45'
  | 'slot_linear'
  | 'ceiling_4way'
  | 'ceiling_swirl';

export interface AirJetInput {
  diffuserType: DiffuserType;
  airFlowM3h: number;
  supplyTempC: number;
  roomTempC: number;
  effectiveAreaM2?: number;
  diffuserWidthMm?: number;
  diffuserHeightMm?: number;
  roomLengthM: number;
  roomHeightM: number;
  diffuserMountHeightM: number;
  isCeilingAttached?: boolean;
  targetDistanceM?: number;
  maxVelocityInWorkingZoneMs?: number;
}

export interface AirJetTrajectoryPoint {
  xM: number;
  yM: number;
  widthM: number;
  axialVelocityMs: number;
  tempDiffC: number;
  tempActualC: number;
}

export interface AirJetResult {
  diffuserName: string;
  initialVelocityMs: number;
  supplyTempDiffC: number;
  velocityCoeffM: number;
  tempCoeffN: number;
  effectiveAreaM2: number;
  isCeilingAttached: boolean;
  attachmentFactor: number;
  archimedesNumber: number;
  throwDistanceTo02Ms: number;
  throwDistanceTo05Ms: number;
  axialVelocityAtDistanceMs: number;
  tempDiffAtDistanceC: number;
  tempActualAtDistanceC: number;
  jetDropOrRiseAtDistanceM: number;
  workingZoneEntryVelocityMs: number;
  workingZoneEntryTempDiffC: number;
  isVelocityCompliant: boolean;
  isTempCompliant: boolean;
  trajectoryPoints: AirJetTrajectoryPoint[];
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

