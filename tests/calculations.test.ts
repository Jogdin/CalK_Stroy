import { describe, it, expect } from 'vitest';
import {
  calcClimate,
  calcWallThermal,
  calculateHeightGradient,
  calculateBuildingEfficiency,
  calculateWindowsThermal,
  calcDuctAerodynamics,
  calcAirExchange,
  calcHeatLoss,
  calculateGroundFloorZones,
  calculateHeatGains,
  calculateHeatMoistureBalance,
  calcHydraulics,
  calcUnderfloor,
  calcSmokeExhaust,
  calcPressurization,
  calcHeaters,
  calcExpansionTank,
  calcRadiatorSelection,
  calcHydraulicBalancing,
  calcPipeExpansion,
  calcAirStatePoint,
  calcRamzinProcess,
  calcAcoustics,
  calcAirJet,
  calculateChillerAndBufferTank,
  calculateVrfPiping,
  calculateRefrigerantSafety,
  calculateAtriumSmokeExhaust,
  calculateSmokeCompensation,
  calculateAirlockPressurization,
  calculateElevatorShaftPressurization
} from '../src/core/calculations';

describe('Calculation Engine - СП & СНиП Verification Suite', () => {
  it('calcClimate: returns correct parameters for Moscow', () => {
    const res = calcClimate('moscow', 20, 3);
    expect(res.city.name).toBe('Москва');
    expect(res.city.tColdB).toBe(-25);
    expect(res.gsop).toBe(4551); // (20 - (-2.2)) * 205
    expect(res.rReqWall).toBeGreaterThan(2.5);
  });

  it('calcWallThermal: calculates R0 and verifies Rreq compliance', () => {
    const layers = [
      {
        id: '1',
        materialId: 'gas_concrete_d500',
        name: 'Газобетон D500',
        thicknessMm: 300,
        lambda: 0.16,
        density: 500,
        mu: 0.20
      },
      {
        id: '2',
        materialId: 'mineral_wool_rigid',
        name: 'Минеральная вата',
        thicknessMm: 100,
        lambda: 0.045,
        density: 140,
        mu: 0.49
      }
    ];

    const res = calcWallThermal(layers, 20, -25, 3.15, 55);
    // R_layers = 0.3 / 0.16 + 0.1 / 0.045 = 1.875 + 2.222 = 4.097
    // R0 = 0.115 + 4.097 + 0.043 = 4.255
    expect(res.r0).toBeGreaterThanOrEqual(4.2);
    expect(res.isPassed).toBe(true);
    expect(res.deltaT).toBeLessThanOrEqual(res.deltaTNorm);
    expect(res.isCondensationSurfaceRisk).toBe(false);
  });

  it('calcDuctAerodynamics: computes velocity, equivalent diameter and pressure loss', () => {
    const res = calcDuctAerodynamics({
      airFlowM3h: 1500,
      targetVelocityMs: 5.0,
      shape: 'round',
      roughnessMm: 0.1,
      airTempC: 20,
      lengthM: 20
    });

    expect(res.diameterMm).toBeDefined();
    expect(res.actualVelocityMs).toBeGreaterThan(3);
    expect(res.actualVelocityMs).toBeLessThan(7);
    expect(res.totalPressureLossPa).toBeGreaterThan(0);
    expect(res.frictionFactor).toBeGreaterThan(0.01);
  });

  it('calcAirExchange: evaluates all 4 methods and selects dominant flow', () => {
    const res = calcAirExchange({
      areaM2: 50,
      heightM: 3,
      peopleCount: 10,
      sanitaryNormPerPersonM3h: 60,
      airChangeRatePerHour: 2,
      excessHeatWatts: 2000,
      tSupplyC: 18,
      tExhaustC: 24
    });

    expect(res.byPeopleM3h).toBe(600); // 10 * 60
    expect(res.byRateM3h).toBe(300); // 150 * 2
    expect(res.byHeatM3h).toBe(995); // 3.6 * 2000 / (1.206 * 6)
    expect(res.requiredMaxFlowM3h).toBe(995);
    expect(res.dominantReason).toContain('По избыткам явного тепла');
  });

  it('calcHeatLoss: computes transmission and infiltration losses', () => {
    const res = calcHeatLoss({
      areaWallM2: 80,
      r0Wall: 3.5,
      areaWindowM2: 15,
      r0Window: 0.65,
      areaRoofM2: 50,
      r0Roof: 4.2,
      areaFloorM2: 50,
      r0Floor: 3.8,
      orientation: 'N',
      tInt: 20,
      tExt: -25,
      buildingHeightM: 10,
      windSpeedMs: 4.4
    });

    expect(res.qTransmissionTotalWatts).toBeGreaterThan(1500);
    expect(res.qTotalWatts).toBeGreaterThan(res.qTransmissionTotalWatts);
    expect(res.specificHeatLossWattsPerM2).toBeGreaterThan(0);
  });

  it('calcHydraulics: sizes heating pipe and calculates resistance', () => {
    const res = calcHydraulics({
      heatLoadWatts: 15000,
      tempSupplyC: 80,
      tempReturnC: 60,
      pipeLengthM: 30,
      pipeMaterial: 'steel'
    });

    expect(res.massFlowKgH).toBeGreaterThan(500);
    expect(res.recommendedDiameterMm).toBeGreaterThan(10);
    expect(res.actualVelocityMs).toBeGreaterThan(0.2);
    expect(res.totalPressureDropKPa).toBeGreaterThan(0);
  });

  it('calcUnderfloor: verifies surface temperature limit against standard', () => {
    const res = calcUnderfloor({
      roomAreaM2: 25,
      heatRequirementWatts: 1500,
      pipeStepMm: 150,
      floorCovering: 'tiles',
      pipeDiameterMm: 16,
      tempSupplyC: 40,
      tempReturnC: 35,
      tAirRoomC: 20,
      isBorderZone: false
    });

    expect(res.totalPipeLengthM).toBeGreaterThan(150);
    expect(res.surfaceTemperatureC).toBeGreaterThan(20);
    expect(res.loopCount).toBeGreaterThanOrEqual(2);
  });

  it('calcSmokeExhaust & calcPressurization: validates smoke volume and door force <= 150N', () => {
    const smoke = calcSmokeExhaust({
      corridorAreaM2: 60,
      corridorLengthM: 30,
      doorWidthM: 0.9,
      doorHeightM: 2.0,
      peopleEvacTimeMin: 3,
      smokeTempC: 300,
      airTempC: 20
    });
    expect(smoke.volumeFlowM3h).toBeGreaterThan(10000);

    const press = calcPressurization({
      staircaseType: 'H2',
      floorCount: 10,
      doorWidthM: 0.9,
      doorHeightM: 2.0,
      doorsOpenCount: 1,
      windSpeedMs: 4.4,
      outsideTempC: -25,
      insideTempC: 20
    });
    expect(press.doorOpeningForceN).toBeLessThanOrEqual(150);
    expect(press.isDoorForcePassed).toBe(true);
  });

  it('calcHeaters: computes heater/cooler power and frost risk for recovery', () => {
    const res = calcHeaters({
      airFlowM3h: 1000,
      tInC: -25,
      tOutC: 20,
      mode: 'heating',
      recoveryEfficiencyPercent: 70,
      tExhaustRoomC: 22
    });

    expect(res.heatCapacityKW).toBeGreaterThan(10);
    expect(res.tAfterRecoveryC).toBeGreaterThan(0);
    expect(res.frostRisk).toBe(true); // -25C inlet with 70% efficiency causes exhaust to drop below 0
  });

  it('calculateHeightGradient (ЭТАП 1): calculates stratification for H > 4m and destratification effect', () => {
    const withoutDestrat = calculateHeightGradient({
      roomHeightM: 8.0,
      tWorkingZoneC: 18.0,
      tOutsideC: -25.0,
      roomType: 'industrial_normal',
      hasAirHeatingOrRecirculation: false
    });

    expect(withoutDestrat.tempGradientDegPerM).toBe(0.8);
    expect(withoutDestrat.deltaTWorkingToCeiling).toBe(4.8); // 0.8 * (8 - 2)
    expect(withoutDestrat.tUnderCeilingC).toBe(22.8); // 18 + 4.8
    expect(withoutDestrat.tMeanRoomC).toBe(20.4);
    expect(withoutDestrat.points.length).toBeGreaterThan(5);

    const withDestrat = calculateHeightGradient({
      roomHeightM: 8.0,
      tWorkingZoneC: 18.0,
      tOutsideC: -25.0,
      roomType: 'industrial_normal',
      hasAirHeatingOrRecirculation: true
    });

    expect(withDestrat.tempGradientDegPerM).toBeLessThan(withoutDestrat.tempGradientDegPerM);
    expect(withDestrat.tUnderCeilingC).toBeLessThan(withoutDestrat.tUnderCeilingC);
  });

  it('calculateBuildingEfficiency (ЭТАП 1): computes specific heat characteristics and energy class', () => {
    const res = calculateBuildingEfficiency({
      buildingCategory: 'residential',
      heatedVolumeM3: 4000,
      heatedFloorAreaM2: 1200,
      areaWallsM2: 1000,
      r0Walls: 3.5,
      areaWindowsM2: 200,
      r0Windows: 0.65,
      areaRoofM2: 400,
      r0Roof: 4.2,
      areaGroundFloorM2: 400,
      r0GroundFloor: 3.8,
      gsop: 4550
    });

    expect(res.totalEnvelopeAreaM2).toBe(2000);
    expect(res.compactnessFactor).toBe(0.5);
    expect(res.qDesignSpecificWPerM3K).toBeGreaterThan(0.15);
    expect(res.qNormSpecificWPerM3K).toBeGreaterThan(0.2);
    expect(['A++', 'A+', 'A', 'B+', 'B', 'C+', 'C', 'C-', 'D', 'E', 'F', 'G']).toContain(res.energyClass);
    expect(res.formulas.length).toBeGreaterThanOrEqual(4);
  });

  it('calculateWindowsThermal (ЭТАП 1): sizes window and checks condensation risk in edge zone', () => {
    const res = calculateWindowsThermal({
      widthM: 1.5,
      heightM: 1.8,
      profileType: 'pvc_5cam',
      glazingType: 'triple_4_14Ar_4_14Ar_4i',
      spacerType: 'warm_edge',
      tIntC: 20,
      tExtC: -25,
      humidityIntPercent: 55,
      rReq: 0.60
    });

    expect(res.totalAreaM2).toBe(2.7);
    expect(res.glazingAreaM2).toBeGreaterThan(1.8);
    expect(res.r0Glazing).toBe(0.78);
    expect(res.r0Frame).toBe(0.78);
    expect(res.r0TotalWindow).toBeGreaterThan(0.65);
    expect(res.isPassedReq).toBe(true);
    expect(res.tEdgeSurfaceC).toBeGreaterThan(0);
  });

  it('calculateGroundFloorZones (ЭТАП 2): verifies 4-zone ground heat loss and in-ground wall depths', () => {
    const uninsulated = calculateGroundFloorZones({
      lengthM: 12,
      widthM: 10,
      wallDepthInGroundM: 0,
      isInsulated: false,
      isOnJoists: false,
      tIntC: 20,
      tExtC: -25
    });

    expect(uninsulated.floorAreaM2).toBe(120);
    expect(uninsulated.zones.length).toBe(4);
    expect(uninsulated.zones[0].rActual).toBe(2.1);
    expect(uninsulated.zones[1].rActual).toBe(4.3);
    expect(uninsulated.zones[2].rActual).toBe(8.6);
    expect(uninsulated.zones[3].rActual).toBe(14.2);
    expect(uninsulated.totalHeatLossWatts).toBeGreaterThan(1000);

    // Утепленный пол с XPS 100 мм (R_ут = 0.1 / 0.038 ≈ 2.632)
    const insulated = calculateGroundFloorZones({
      lengthM: 12,
      widthM: 10,
      wallDepthInGroundM: 0,
      isInsulated: true,
      insulationThicknessMm: 100,
      insulationLambda: 0.038,
      isOnJoists: false,
      tIntC: 20,
      tExtC: -25
    });

    expect(insulated.zones[0].rActual).toBeGreaterThan(4.5);
    expect(insulated.totalHeatLossWatts).toBeLessThan(uninsulated.totalHeatLossWatts);

    // Заглубленный подвал (2 м в грунте)
    const basement = calculateGroundFloorZones({
      lengthM: 12,
      widthM: 10,
      wallDepthInGroundM: 2.0,
      isInsulated: true,
      insulationThicknessMm: 100,
      insulationLambda: 0.038,
      isOnJoists: false,
      tIntC: 20,
      tExtC: -25
    });

    expect(basement.wallInGroundAreaM2).toBe(88); // 2 * (12+10) * 2 = 88 м²
    expect(basement.zones[0].wallAreaM2).toBe(88);
  });

  it('calculateHeatGains (ЭТАП 2): computes solar radiation, sensible/latent people heat and equipment', () => {
    const gains = calculateHeatGains({
      solarWindows: [
        { id: '1', name: 'Южное окно', orientation: 'S', areaM2: 10, glazingType: 'double_standard', shadingType: 'internal_light_blinds' },
        { id: '2', name: 'Восточное окно', orientation: 'E', areaM2: 5, glazingType: 'double_standard', shadingType: 'none' }
      ],
      peopleCount: 5,
      workCategory: 'light_sitting',
      peopleCoincidenceFactor: 1.0,
      tIntC: 23,
      lightingType: 'led',
      lightingPowerWatts: 300,
      floorAreaM2: 60,
      lightingCoincidenceFactor: 0.8,
      lightingHeatFraction: 0.9,
      equipmentList: [
        { id: '1', name: 'ПК', count: 5, nominalPowerWatts: 200, loadingFactor: 0.7, coincidenceFactor: 0.8 }
      ]
    });

    expect(gains.qSolarWatts).toBeGreaterThan(500);
    expect(gains.qPeopleSensibleWatts).toBeGreaterThan(300);
    expect(gains.qPeopleLatentWatts).toBeGreaterThan(200);
    expect(gains.moisturePeopleGH).toBeGreaterThan(200);
    expect(gains.qLightingWatts).toBeGreaterThan(150);
    expect(gains.qEquipmentWatts).toBeGreaterThan(400);
    expect(gains.qTotalKW).toBeGreaterThan(2.0);
  });

  it('calculateHeatMoistureBalance (ЭТАП 2): evaluates summer cooling/air assimilation & winter humidification', () => {
    const gains = calculateHeatGains({
      solarWindows: [{ id: '1', name: 'Окно', orientation: 'S', areaM2: 8, glazingType: 'double_standard', shadingType: 'none' }],
      peopleCount: 4,
      workCategory: 'light_sitting',
      peopleCoincidenceFactor: 1.0,
      tIntC: 23,
      lightingType: 'led',
      lightingPowerWatts: 200,
      floorAreaM2: 50,
      lightingCoincidenceFactor: 1.0,
      lightingHeatFraction: 0.95,
      equipmentList: []
    });

    const balance = calculateHeatMoistureBalance({
      tIntWinterC: 21,
      tExtWinterC: -25,
      humidityIntWinterPercent: 45,
      tIntSummerC: 23,
      tExtSummerC: 28,
      humidityExtSummerPercent: 50,
      humidityIntSummerPercent: 55,
      ventilationAirFlowM3h: 300,
      transmissionLossWatts: 3500,
      groundLossWatts: 1000,
      infiltrationLossWatts: 800,
      summerGains: gains,
      winterPeopleSensibleWatts: 250,
      winterLightingWatts: 150,
      winterEquipmentWatts: 200
    });

    expect(balance.summer.qCoolingRequiredTotalKW).toBeGreaterThan(1.5);
    expect(balance.summer.epsilonProcessKjKg).toBeGreaterThan(5000);
    expect(balance.summer.requiredAirFlowForHeatM3h).toBeGreaterThan(200);

    expect(balance.winter.qHeatingRequiredKW).toBeGreaterThan(4.0);
    expect(balance.winter.requiredHumidificationKgH).toBeGreaterThan(1.0); // Зимнее увлажнение
    expect(balance.transitional.modeDescription).toBeDefined();
  });

  // =========================================================================
  // ЭТАП 3: Водяное отопление, арматура и балансировка (СП 60, СП 41, СП 124)
  // =========================================================================

  it('calcExpansionTank: verifies membrane tank sizing, precharge pressure and glycol expansion', () => {
    // 1. Расчет для водяной системы 25 кВт (объем ~300 л)
    const waterTank = calcExpansionTank({
      heatLoadKW: 25,
      specificSystemVolumeLitersPerKW: 12,
      fluidType: 'water',
      tMaxC: 85,
      tMinC: 10,
      staticHeightM: 6.0,
      safetyValvePressureBar: 3.0
    });

    expect(waterTank.systemVolumeLiters).toBe(300);
    expect(waterTank.expansionFactorPercent).toBeGreaterThan(2.5);
    expect(waterTank.expansionVolumeLiters).toBeGreaterThan(8);
    expect(waterTank.reserveVolumeLiters).toBeGreaterThanOrEqual(3.0);
    expect(waterTank.staticPressureBar).toBeCloseTo(0.59, 1);
    expect(waterTank.initialPrechargePressureBar).toBeGreaterThanOrEqual(0.8);
    expect(waterTank.fillEfficiencyFactor).toBeGreaterThan(0.35);
    expect(waterTank.recommendedStandardVolumeLiters).toBeGreaterThanOrEqual(waterTank.requiredTankVolumeLiters);
    expect(waterTank.isVolumeSufficient).toBe(true);

    // 2. Расчет для 40% раствора этиленгликоля (повышенное расширение)
    const glycolTank = calcExpansionTank({
      heatLoadKW: 25,
      specificSystemVolumeLitersPerKW: 12,
      fluidType: 'ethylene_40',
      tMaxC: 85,
      tMinC: 10,
      staticHeightM: 6.0,
      safetyValvePressureBar: 3.0
    });

    expect(glycolTank.expansionVolumeLiters).toBeGreaterThan(waterTank.expansionVolumeLiters);
    expect(glycolTank.requiredTankVolumeLiters).toBeGreaterThan(waterTank.requiredTankVolumeLiters);
  });

  it('calcRadiatorSelection: converts nominal power to actual deltaT (LMTD) and connection schemes', () => {
    // 1. Номинал при стандартном графике 80/60/20 (LMTD ~ 49.3°C против ГОСТ 70°C)
    const bimetal = calcRadiatorSelection({
      requiredHeatWatts: 1800,
      radiatorType: 'bimetal_500',
      tSupplyC: 80,
      tReturnC: 60,
      tRoomC: 20,
      connectionScheme: 'top_bottom_same_side',
      installationPlacement: 'under_window_sill'
    });

    expect(bimetal.lmtdDeltaTC).toBeCloseTo(49.3, 0);
    expect(bimetal.nominalPowerPerUnitWatts).toBe(175);
    expect(bimetal.actualPowerPerUnitWatts).toBeLessThan(175);
    expect(bimetal.actualPowerPerUnitWatts).toBeGreaterThan(100);
    expect(bimetal.requiredUnitsCount).toBeGreaterThanOrEqual(14);
    expect(bimetal.totalActualHeatWatts).toBeGreaterThanOrEqual(1800);
    expect(bimetal.waterFlowKgH).toBeGreaterThan(70);

    // 2. Проверка влияния схемы «седло» и декоративного экрана
    const saddleRad = calcRadiatorSelection({
      requiredHeatWatts: 1800,
      radiatorType: 'bimetal_500',
      tSupplyC: 80,
      tReturnC: 60,
      tRoomC: 20,
      connectionScheme: 'bottom_bottom_saddle', // k_сх = 0.90
      installationPlacement: 'with_front_screen' // k_уст = 0.85
    });

    expect(saddleRad.schemeCorrectionFactor).toBe(0.90);
    expect(saddleRad.placementCorrectionFactor).toBe(0.85);
    expect(saddleRad.actualPowerPerUnitWatts).toBeLessThan(bimetal.actualPowerPerUnitWatts);
    expect(saddleRad.requiredUnitsCount).toBeGreaterThan(bimetal.requiredUnitsCount);
  });

  it('calcHydraulicBalancing: computes Kv, valve authority and identifies optimal dial presetting', () => {
    const bal = calcHydraulicBalancing({
      branchFlowKgH: 180,
      availablePressureKPa: 25,
      circuitLossKPa: 7,
      valveType: 'thermostatic_valve_15'
    });

    expect(bal.excessPressureKPa).toBe(18);
    expect(bal.targetValveDropKPa).toBe(18);
    expect(bal.requiredKvM3h).toBeGreaterThan(0.3);
    expect(bal.requiredKvM3h).toBeLessThan(0.6);
    expect(bal.valveAuthority).toBeCloseTo(0.72, 1);
    expect(bal.presetSetting).toBeDefined();
    expect(bal.isAcceptableBalance).toBe(true);

    // Проверка расчета дроссельной шайбы
    const orifice = calcHydraulicBalancing({
      branchFlowKgH: 500,
      availablePressureKPa: 40,
      circuitLossKPa: 10,
      valveType: 'orifice_plate'
    });

    expect(orifice.orificeDiameterMm).toBeDefined();
    expect(orifice.orificeDiameterMm).toBeGreaterThan(2);
    expect(orifice.orificeDiameterMm).toBeLessThan(15);
  });

  it('calcPipeExpansion: calculates thermal elongation ΔL and sizes L-bend, U-loop and bellows compensators', () => {
    // 1. Полипропилен со стекловолокном PPR-FB (L = 24 м, dT = 65°C)
    const pprExpansion = calcPipeExpansion({
      pipeLengthM: 24,
      material: 'ppr_fiberglass',
      outerDiameterMm: 32,
      tMaxC: 80,
      tInstallC: 15,
      compensatorType: 'l_shaped'
    });

    expect(pprExpansion.expansionCoeffMmPerMC).toBe(0.035);
    expect(pprExpansion.deltaLTotalMm).toBeGreaterThan(50); // ~60 мм
    expect(pprExpansion.flexibleArmLengthMm).toBeGreaterThan(1000); // Lгиб > 1 м
    expect(pprExpansion.guideSupportSpacingM).toBeGreaterThanOrEqual(1.8);

    // 2. П-образный компенсатор для стальной трубы
    const steelU = calcPipeExpansion({
      pipeLengthM: 50,
      material: 'steel',
      outerDiameterMm: 57,
      tMaxC: 95,
      tInstallC: 15,
      compensatorType: 'u_shaped'
    });

    expect(steelU.expansionCoeffMmPerMC).toBe(0.012);
    expect(steelU.uShapeOutreachMm).toBeDefined();
    expect(steelU.uShapeWidthMm).toBeDefined();
    expect(steelU.uShapeOutreachMm).toBeGreaterThan(500);

    // 3. Неармированный PPR расширяется значительно сильнее армированного
    const pprStd = calcPipeExpansion({
      pipeLengthM: 24,
      material: 'ppr_standard',
      outerDiameterMm: 32,
      tMaxC: 80,
      tInstallC: 15,
      compensatorType: 'l_shaped'
    });

    expect(pprStd.deltaLTotalMm).toBeGreaterThan(pprExpansion.deltaLTotalMm * 3.5);
  });

  // =========================================================================
  // ЭТАП 4: Вентиляция, термодинамика и акустика (СП 60.13330, СП 51.13330)
  // =========================================================================

  it('calcAirStatePoint & calcRamzinProcess: computes psychrometric points and thermodynamic processes', () => {
    // 1. Психрометрическая точка: t=20°C, phi=50%
    const pt1 = calcAirStatePoint({ tempC: 20, humidityPercent: 50 });
    expect(pt1.moistureContentGKg).toBeCloseTo(7.26, 1); // ~7.3 г/кг
    expect(pt1.enthalpyKjKg).toBeGreaterThan(35); // ~38.6 кДж/кг
    expect(pt1.dewPointC).toBeCloseTo(9.3, 1);
    expect(pt1.densityKgM3).toBeGreaterThan(1.15);

    // 2. Процесс нагрева в калорифере (d = const)
    const heatProcess = calcRamzinProcess({
      processType: 'heating',
      airFlowM3h: 2000,
      point1: { tempC: -15, humidityPercent: 85 },
      targetTempC: 22
    });
    expect(heatProcess.finalPoint.moistureContentGKg).toBe(heatProcess.initialPoint.moistureContentGKg);
    expect(heatProcess.finalPoint.tempC).toBe(22);
    expect(heatProcess.heatPowerKW).toBeGreaterThan(20);
    expect(heatProcess.processRayEpsilon).toBe(Infinity);

    // 3. Процесс охлаждения с осушением (t2 < t_росы)
    const coolProcess = calcRamzinProcess({
      processType: 'cooling',
      airFlowM3h: 3000,
      point1: { tempC: 28, humidityPercent: 60 },
      targetTempC: 14,
      targetHumidityPercent: 90
    });
    expect(coolProcess.coolingPowerKW).toBeGreaterThan(15);
    expect(coolProcess.condensateKgH).toBeGreaterThan(5); // Конденсат
    expect(coolProcess.sensibleCoolingKW).toBeDefined();
    expect(coolProcess.latentCoolingKW).toBeDefined();

    // 4. Адиабатное увлажнение (I = const)
    const adiaProcess = calcRamzinProcess({
      processType: 'adiabatic_humidification',
      airFlowM3h: 2000,
      point1: { tempC: 25, humidityPercent: 20 },
      targetHumidityPercent: 70
    });
    expect(adiaProcess.finalPoint.tempC).toBeLessThan(25); // Воздух охлаждается
    expect(adiaProcess.moistureChangeKgH).toBeGreaterThan(5);
    expect(Math.abs(adiaProcess.finalPoint.enthalpyKjKg - adiaProcess.initialPoint.enthalpyKjKg)).toBeLessThan(1.0);

    // 5. Смешение двух потоков
    const mixProcess = calcRamzinProcess({
      processType: 'mixing',
      airFlowM3h: 2000,
      point1: { tempC: -20, humidityPercent: 80 },
      mixPoint2: { tempC: 20, humidityPercent: 50 },
      mixRatio1: 0.3 // 30% наружного, 70% рециркуляции
    });
    expect(mixProcess.finalPoint.tempC).toBeCloseTo(8.0, 0); // 0.3*(-20) + 0.7*20 = -6 + 14 = 8°C
  });

  it('calcAcoustics: calculates fan noise octave spectrum, duct attenuation, and verifies SP 51 compliance', () => {
    // 1. Расчет без глушителя для тихого офиса (кабинет руководителя 35 дБА)
    const unattenuated = calcAcoustics({
      airFlowM3h: 3000,
      totalPressurePa: 500,
      fanType: 'duct_rectangular',
      ductSegments: [
        { id: '1', name: 'Магистраль', lengthM: 10, shape: 'rectangular', diameterOrWidthMm: 400, isInsulated: false }
      ],
      bendsCount90: 1,
      branchesCount: 1,
      silencerType: 'none',
      roomCategory: 'office_exec',
      distanceFromDiffuserM: 2.0,
      diffusersCountInRoom: 1,
      roomVolumeM3: 90
    });

    expect(unattenuated.totalFanPowerDba).toBeGreaterThan(65);
    expect(unattenuated.totalRoomNoiseDba).toBeGreaterThan(unattenuated.noiseLimitDba);
    expect(unattenuated.isCompliant).toBe(false);
    expect(unattenuated.requiredAttenuationDba).toBeGreaterThan(5);

    // 2. Расчет с эффективным пластинчатым глушителем
    const attenuated = calcAcoustics({
      airFlowM3h: 3000,
      totalPressurePa: 500,
      fanType: 'duct_rectangular',
      ductSegments: [
        { id: '1', name: 'Магистраль', lengthM: 10, shape: 'rectangular', diameterOrWidthMm: 400, isInsulated: true }
      ],
      bendsCount90: 2,
      branchesCount: 2,
      silencerType: 'splitter_200_1000',
      roomCategory: 'office_exec',
      distanceFromDiffuserM: 2.0,
      diffusersCountInRoom: 2,
      roomVolumeM3: 90
    });

    expect(attenuated.totalRoomNoiseDba).toBeLessThan(unattenuated.totalRoomNoiseDba);
    expect(attenuated.totalRoomNoiseDba).toBeLessThanOrEqual(35); // Норма соблюдена
    expect(attenuated.isCompliant).toBe(true);
  });

  it('calcAirJet: calculates air jet throw distance, Archimedes number, Coanda effect and working zone velocities', () => {
    // 1. Потолочный диффузор 4-сторонний с настиланием на потолок
    const ceilingJet = calcAirJet({
      diffuserType: 'ceiling_4way',
      airFlowM3h: 450,
      supplyTempC: 16, // охлаждение dt = -6°C
      roomTempC: 22,
      roomLengthM: 6.0,
      roomHeightM: 3.0,
      diffuserMountHeightM: 2.9,
      isCeilingAttached: true,
      targetDistanceM: 3.0
    });

    expect(ceilingJet.initialVelocityMs).toBeGreaterThan(2.5);
    expect(ceilingJet.archimedesNumber).toBeGreaterThan(0.001);
    expect(ceilingJet.throwDistanceTo02Ms).toBeGreaterThan(2.0);
    expect(ceilingJet.throwDistanceTo02Ms).toBeLessThan(8.0);
    expect(ceilingJet.axialVelocityAtDistanceMs).toBeLessThan(ceilingJet.initialVelocityMs);
    expect(ceilingJet.trajectoryPoints.length).toBeGreaterThan(15);
    expect(ceilingJet.isVelocityCompliant).toBe(true);

    // 2. Сравнение ненастилающейся струи (свободная струя затухает быстрее, дальнобойность меньше)
    const freeJet = calcAirJet({
      diffuserType: 'ceiling_4way',
      airFlowM3h: 450,
      supplyTempC: 16,
      roomTempC: 22,
      roomLengthM: 6.0,
      roomHeightM: 3.0,
      diffuserMountHeightM: 2.9,
      isCeilingAttached: false,
      targetDistanceM: 3.0
    });

    expect(freeJet.throwDistanceTo02Ms).toBeLessThan(ceilingJet.throwDistanceTo02Ms);
  });

  // =========================================================================
  // ЭТАП 5: Холодоснабжение, мультизональные VRF и безопасность хладагентов
  // =========================================================================

  it('calculateChillerAndBufferTank (ЭТАП 5): computes chiller loads, glycol flow rate and anti-cycling buffer tank', () => {
    // 1. Чиллер для офисного здания (4 зоны, 72 кВт, k_одн = 0.85, k_зап = 1.10)
    const chillerWater = calculateChillerAndBufferTank({
      zones: [
        { id: '1', name: 'OpenSpace', heatLoadKw: 25.0 },
        { id: '2', name: 'Конференц', heatLoadKw: 15.0 },
        { id: '3', name: 'Серверная', heatLoadKw: 12.0 },
        { id: '4', name: 'Кабинеты', heatLoadKw: 20.0 }
      ],
      simultaneityFactor: 0.85,
      safetyMarginFactor: 1.10,
      coolantType: 'water',
      tempSupply: 7,
      tempReturn: 12,
      minUnloadingStepPercent: 25,
      minCompressorRunTimeSec: 360,
      allowedTempDifferential: 1.5,
      pipeNetworkVolumeLiters: 350
    });

    expect(chillerWater.totalRawLoadKw).toBe(72.0);
    expect(chillerWater.designCoolingLoadKw).toBeCloseTo(67.32, 1); // 72 * 0.85 * 1.10
    expect(chillerWater.coolantDeltaT).toBe(5.0);
    expect(chillerWater.coolantFlowRateM3h).toBeGreaterThan(11.0);
    expect(chillerWater.coolantFlowRateLps).toBeGreaterThan(3.0);
    expect(chillerWater.minStepLoadKw).toBeCloseTo(16.83, 1); // 67.32 * 0.25
    expect(chillerWater.minRequiredSystemVolumeLiters).toBeGreaterThan(900);
    expect(chillerWater.bufferTankVolumeLiters).toBeGreaterThan(550);
    expect(chillerWater.recommendedNominalTankLiters).toBeGreaterThanOrEqual(chillerWater.bufferTankVolumeLiters);
    expect(chillerWater.specificVolumeLitersPerKw).toBeGreaterThan(10); // норма 10-25 л/кВт

    // 2. Сравнение с раствором этиленгликоля 30% (меньшая теплоемкость c_p=3.82 -> больший расход хладоносителя)
    const chillerGlycol = calculateChillerAndBufferTank({
      zones: [{ id: '1', name: 'Нагрузка', heatLoadKw: 60.0 }],
      simultaneityFactor: 1.0,
      safetyMarginFactor: 1.0,
      coolantType: 'ethylene_30',
      tempSupply: 7,
      tempReturn: 12,
      minUnloadingStepPercent: 33,
      minCompressorRunTimeSec: 300,
      allowedTempDifferential: 1.5,
      pipeNetworkVolumeLiters: 200
    });

    expect(chillerGlycol.coolantProps.density).toBe(1045);
    expect(chillerGlycol.coolantFlowRateM3h).toBeGreaterThan(chillerWater.coolantFlowRateM3h * 0.8);
    expect(chillerGlycol.bufferTankVolumeLiters).toBeGreaterThan(0);
  });

  it('calculateVrfPiping (ЭТАП 5): selects pipe diameters, Y-refnets, checks geometry and calculates additional charge', () => {
    const vrf = calculateVrfPiping({
      outdoorCapacityKw: 45.0,
      refrigerant: 'R410A',
      factoryChargeKg: 8.5,
      mainLineLengthM: 25,
      equivalentLengthAllowancePercent: 15,
      indoorUnits: [
        { id: 'u1', name: 'Блок 1', coolingCapacityKw: 7.1, branchPipeLengthM: 12, elevationDiffFromOutdoorM: 8, roomAreaM2: 28, roomHeightM: 3.0 },
        { id: 'u2', name: 'Блок 2', coolingCapacityKw: 5.6, branchPipeLengthM: 15, elevationDiffFromOutdoorM: 8, roomAreaM2: 20, roomHeightM: 3.0 },
        { id: 'u3', name: 'Блок 3', coolingCapacityKw: 14.0, branchPipeLengthM: 22, elevationDiffFromOutdoorM: 4, roomAreaM2: 60, roomHeightM: 3.0 },
        { id: 'u4', name: 'Блок 4', coolingCapacityKw: 4.5, branchPipeLengthM: 18, elevationDiffFromOutdoorM: 0, roomAreaM2: 12, roomHeightM: 2.8 },
        { id: 'u5', name: 'Блок 5', coolingCapacityKw: 8.0, branchPipeLengthM: 10, elevationDiffFromOutdoorM: 4, roomAreaM2: 35, roomHeightM: 3.0 }
      ]
    });

    expect(vrf.totalIndoorCapacityKw).toBe(39.2);
    expect(vrf.diversityRatioPercent).toBeCloseTo(87.1, 1);
    expect(vrf.mainLineDiameters.liquidInch).toBe('1/2"');
    expect(vrf.mainLineDiameters.gasInch).toBe('1-1/8"');
    expect(vrf.selectedRefnets.length).toBe(4); // n-1 рефнетов
    expect(vrf.branches.length).toBe(5);
    expect(vrf.totalPipeLengthM).toBe(102); // 25 + 12 + 15 + 22 + 18 + 10 = 102 м
    expect(vrf.longestActualLengthM).toBe(47); // 25 + 22 = 47 м
    expect(vrf.longestEquivalentLengthM).toBeCloseTo(54.05, 1);
    expect(vrf.allGeometryPassed).toBe(true);
    expect(vrf.additionalChargeKg).toBeGreaterThan(4.0); // дозаправка
    expect(vrf.totalSystemChargeKg).toBeGreaterThan(12.5); // 8.5 + дозаправка
  });

  it('calculateRefrigerantSafety (ЭТАП 5): tests critical room limit concentration (MAC/LEL) and sizes emergency ventilation', () => {
    // 1. Проверка безопасного помещения
    const safeCheck = calculateRefrigerantSafety({
      refrigerant: 'R410A',
      totalSystemChargeKg: 10.0,
      rooms: [
        { roomId: 'r1', roomName: 'Большой зал', roomAreaM2: 80, roomHeightM: 3.0, indoorUnitCapacityKw: 16.0 }, // V = 240 м³, C = 10/240 = 0.042 кг/м³ << 0.44
        { roomId: 'r2', roomName: 'Офис', roomAreaM2: 40, roomHeightM: 3.0, indoorUnitCapacityKw: 8.0 } // V = 120 м³, C = 10/120 = 0.083 кг/м³
      ],
      emergencyAirChangeRate: 8
    });

    expect(safeCheck.overallPassed).toBe(true);
    expect(safeCheck.emergencyVentilationRequired).toBe(false);
    expect(safeCheck.criticalRoom.isSafe).toBe(true);
    expect(safeCheck.criticalRoom.concentrationKgM3).toBeCloseTo(0.0833, 3);

    // 2. Проверка опасного маленького помещения (серверная/каморка 8 м² x 2.5 м = 20 м³ при заправке 15 кг -> C = 0.75 кг/м³ > 0.44)
    const dangerousCheck = calculateRefrigerantSafety({
      refrigerant: 'R410A',
      totalSystemChargeKg: 15.0,
      rooms: [
        { roomId: 'r1', roomName: 'Зал', roomAreaM2: 100, roomHeightM: 3.0, indoorUnitCapacityKw: 20.0 },
        { roomId: 'r2', roomName: 'Маленькая серверная', roomAreaM2: 8, roomHeightM: 2.5, indoorUnitCapacityKw: 4.0 } // V = 20 м³
      ],
      emergencyAirChangeRate: 10
    });

    expect(dangerousCheck.overallPassed).toBe(false);
    expect(dangerousCheck.emergencyVentilationRequired).toBe(true);
    expect(dangerousCheck.criticalRoom.roomId).toBe('r2');
    expect(dangerousCheck.criticalRoom.concentrationKgM3).toBe(0.75);
    expect(dangerousCheck.criticalRoom.percentOfLimit).toBeGreaterThan(150);
    expect(dangerousCheck.criticalRoom.emergencyExhaustFlowRateM3h).toBe(200); // 20 м³ * 10 крат/ч
    expect(dangerousCheck.safetyRecommendations.length).toBeGreaterThan(2);

    // 3. Проверка для хладагента R32 (жесткий ПДК = 0.061 кг/м³)
    const r32Check = calculateRefrigerantSafety({
      refrigerant: 'R32',
      totalSystemChargeKg: 8.0,
      rooms: [
        { roomId: 'r1', roomName: 'Кабинет', roomAreaM2: 25, roomHeightM: 3.0, indoorUnitCapacityKw: 5.0 } // V = 75 м³, C = 8/75 = 0.106 > 0.061
      ],
      emergencyAirChangeRate: 8
    });

    expect(r32Check.overallPassed).toBe(false);
    expect(r32Check.refrigerant.limitConcentrationKgM3).toBe(0.061);
  });

  // =========================================================================
  // ЭТАП 6: Расширенная противодымная защита (СП 7.13130 Изм. 4, МР ВНИИПО)
  // =========================================================================

  it('calculateAtriumSmokeExhaust: calculates smoke plume, temperature, flow and verifies plugholing', () => {
    // Атриум высотой H=12м, незадымляемая зона y=7.5м, мощность очага Qk=2500 кВт, спринклеры
    const res = calculateAtriumSmokeExhaust({
      roomType: 'atrium',
      roomAreaM2: 500,
      roomHeightM: 12.0,
      smokeFreeHeightM: 7.5,
      fireAreaM2: 9.0,
      firePerimeterM: 12.0,
      fireHeatPowerKW: 2500,
      convectiveFraction: 0.75,
      roomTempC: 20,
      hasSprinklers: true,
      dampersCount: 4
    });

    expect(res.smokeLayerThicknessM).toBe(4.5); // 12 - 7.5 = 4.5м
    expect(res.convectivePowerKW).toBe(1875); // 2500 * 0.75
    expect(res.flameHeightM).toBeGreaterThan(3.0);
    expect(res.flameHeightM).toBeLessThan(7.5);
    expect(res.isPlumeAxisymmetric).toBe(true);
    expect(res.smokeMassFlowKgS).toBeGreaterThan(15);
    expect(res.smokeMassFlowKgS).toBeLessThan(40);
    expect(res.smokeTempC).toBeGreaterThan(50);
    expect(res.smokeTempC).toBeLessThan(250);
    expect(res.smokeDensityKgM3).toBeGreaterThan(0.6);
    expect(res.smokeVolumeFlowM3h).toBeGreaterThan(30000);
    expect(res.criticalMaxFlowPerDamperM3h).toBeGreaterThan(5000);
    expect(res.minDampersCount).toBeGreaterThanOrEqual(1);
    expect(res.isPlugholingPrevented).toBe(true);
    expect(res.totalDamperAreaM2).toBeGreaterThan(0.5);
    expect(res.formulas.length).toBeGreaterThanOrEqual(6);
  });

  it('calculateSmokeCompensation: computes compensation air flow and checks velocity limit v <= 1.0 m/s', () => {
    // Удаление дыма L_sm = 45 000 м³/ч при T_sm = 280 °C, t_нар = -25 °C, дисбаланс 0.80
    const res = calculateSmokeCompensation({
      smokeExhaustVolumeM3h: 45000,
      smokeTempC: 280,
      outsideTempC: -25,
      compensationSupplyType: 'mechanical',
      imbalanceFactor: 0.80,
      maxAirVelocityMs: 1.0,
      grilleEffectiveAreaCoeff: 0.70,
      openingsCount: 2
    });

    expect(res.smokeMassFlowKgS).toBeGreaterThan(7.0);
    expect(res.compensationMassFlowKgS).toBeCloseTo(res.smokeMassFlowKgS * 0.80, 1);
    expect(res.outsideAirDensityKgM3).toBeGreaterThan(1.4); // 353 / (273.15 - 25) = 1.422
    expect(res.compensationVolumeFlowM3h).toBeGreaterThan(10000);
    expect(res.compensationVolumeFlowM3h).toBeLessThan(45000);
    expect(res.isVelocitySafe).toBe(true);
    expect(res.designVelocityMs).toBe(1.0);
    expect(res.totalRequiredFreeAreaM2).toBeGreaterThan(3.0);
    expect(res.totalRequiredGrossAreaM2).toBeGreaterThan(res.totalRequiredFreeAreaM2);
    expect(res.areaPerOpeningM2).toBe(Number((res.totalRequiredGrossAreaM2 / 2).toFixed(2)));
    expect(res.isPressureDeficitSafe).toBe(true);
    expect(res.formulas.length).toBeGreaterThanOrEqual(5);
  });

  it('calculateAirlockPressurization: calculates closed doors leaks and open door flow with door force check', () => {
    // Тамбур-шлюз при эвакуации, дверь 1.0 x 2.1 м, ΔP закрытых = 35 Па
    const res = calculateAirlockPressurization({
      airlockCategory: 'residential_public',
      doorWidthM: 1.0,
      doorHeightM: 2.1,
      insideTempC: 20,
      targetClosedDeltaPPa: 35,
      safetyMarginFactor: 1.15
    });

    expect(res.doorAreaM2).toBe(2.1);
    expect(res.doorPerimeterM).toBe(6.2);
    expect(res.volumeFlowClosedDoorsM3h).toBeGreaterThan(30);
    expect(res.volumeFlowClosedDoorsM3h).toBeLessThan(500);
    expect(res.normativeOpenVelocityMs).toBe(1.3);
    // При открытой двери: L = 3600 * 2.1 * 1.3 = 9828 м³/ч
    expect(res.volumeFlowOpenDoorM3h).toBeGreaterThan(9000);
    expect(res.fanVolumeFlowM3h).toBe(Math.round(res.volumeFlowOpenDoorM3h * 1.15));
    expect(res.doorOpeningForceClosedN).toBeGreaterThan(45);
    expect(res.doorOpeningForceClosedN).toBeLessThan(150);
    expect(res.isDoorForceCompliant).toBe(true);
    expect(res.formulas.length).toBeGreaterThanOrEqual(4);
  });

  it('calculateElevatorShaftPressurization: verifies firefighter lift pressurization in multi-storey building', () => {
    // Шахта лифта для пожарных, 16 этажей, дверь лифта 1.0 x 2.1 м
    const res = calculateElevatorShaftPressurization({
      floorCount: 16,
      isFirefightersLift: true,
      liftDoorWidthM: 1.0,
      liftDoorHeightM: 2.1,
      insideTempC: 20,
      outsideTempC: -25
    });

    expect(res.targetPressureAtBottomPa).toBe(40);
    expect(res.totalShaftLeakAreaM2).toBe(0.075); // 15 закрытых дверей * 0.005
    expect(res.volumeFlowClosedShaftM3h).toBeGreaterThan(500);
    expect(res.openDoorVolumeFlowM3h).toBeGreaterThan(8000);
    expect(res.totalFanVolumeFlowM3h).toBeGreaterThan(9000);
    expect(res.isCompliant).toBe(true);
    expect(res.formulas.length).toBeGreaterThanOrEqual(3);
  });
});



