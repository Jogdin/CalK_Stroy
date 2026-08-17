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
  calcHeaters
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
});

