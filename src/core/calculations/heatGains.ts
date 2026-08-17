import {
  HeatGainsInput,
  HeatGainsResult,
  SolarOrientation,
  GlazingSolarType,
  ShadingSolarType,
  WorkCategoryType,
  LightingTechType
} from '../types';

// Нормативная максимальная удельная плотность потока солнечной радиации для 55° с.ш. (Вт/м²) в июле
const SOLAR_RADIATION_FLUX: Record<SolarOrientation, number> = {
  N: 120,
  NE: 310,
  E: 480,
  SE: 450,
  S: 350, // летом солнце в зените, косой угол падения
  SW: 470,
  W: 520,
  NW: 310,
  HOR: 720
};

// Коэффициент пропускания солнечной радиации остеклением
const GLAZING_SOLAR_COEFF: Record<GlazingSolarType, number> = {
  single: 0.85,
  double_standard: 0.72,
  triple_standard: 0.65,
  solar_control: 0.40
};

// Коэффициент затенения солнцезащитными устройствами
const SHADING_SOLAR_COEFF: Record<ShadingSolarType, number> = {
  none: 1.0,
  internal_light_blinds: 0.60,
  internal_dark_blinds: 0.75,
  between_glass_blinds: 0.45,
  external_louvers: 0.20
};

// Базовые параметры тепло- и влаговыделений от 1 человека при t = 20°C (СП 60.13330 / Справочник ОВиК)
const PEOPLE_BASE_VALUES: Record<WorkCategoryType, { qSensible20: number; qTotal: number; deltaQPerDeg: number }> = {
  rest: { qSensible20: 70, qTotal: 100, deltaQPerDeg: 3.5 },
  light_sitting: { qSensible20: 85, qTotal: 130, deltaQPerDeg: 4.0 },
  light_standing: { qSensible20: 95, qTotal: 160, deltaQPerDeg: 4.5 },
  medium: { qSensible20: 115, qTotal: 220, deltaQPerDeg: 5.0 },
  heavy: { qSensible20: 140, qTotal: 320, deltaQPerDeg: 6.0 }
};

// Удельная мощность освещения по типам ламп (Вт/м²)
const LIGHTING_DEFAULTS: Record<LightingTechType, { specificWPerM2: number; heatFraction: number }> = {
  led: { specificWPerM2: 10, heatFraction: 0.90 },
  fluorescent: { specificWPerM2: 18, heatFraction: 0.95 },
  incandescent: { specificWPerM2: 35, heatFraction: 1.00 }
};

/**
 * Расчет тепло- и влагопоступлений в помещение (СП 60.13330.2020)
 */
export function calculateHeatGains(input: HeatGainsInput): HeatGainsResult {
  const {
    solarWindows = [],
    peopleCount = 0,
    workCategory = 'light_sitting',
    peopleCoincidenceFactor = 1.0,
    tIntC = 22,
    lightingType = 'led',
    lightingPowerWatts,
    lightingSpecificWPerM2,
    floorAreaM2 = 50,
    lightingCoincidenceFactor = 1.0,
    lightingHeatFraction = 0.95,
    equipmentList = []
  } = input;

  // 1. Солнечная радиация через окна (инсоляция)
  const windowFrameFraction = 0.80; // 80% стекло, 20% переплеты
  const solarDetails = solarWindows.map((win) => {
    const flux = SOLAR_RADIATION_FLUX[win.orientation] || 350;
    const kGlazing = GLAZING_SOLAR_COEFF[win.glazingType] ?? 0.72;
    const kShading = SHADING_SOLAR_COEFF[win.shadingType] ?? 1.0;
    const qWin = Number((win.areaM2 * flux * kGlazing * kShading * windowFrameFraction).toFixed(1));
    return {
      id: win.id,
      name: win.name,
      orientation: win.orientation,
      areaM2: win.areaM2,
      solarFluxWPerM2: flux,
      qSolarWatts: qWin
    };
  });

  const qSolarWatts = Number(solarDetails.reduce((sum, item) => sum + item.qSolarWatts, 0).toFixed(1));

  // 2. Поступления от людей
  const personBase = PEOPLE_BASE_VALUES[workCategory] || PEOPLE_BASE_VALUES.light_sitting;
  // Явное тепло падает с ростом температуры, переходя в скрытое (испарение пота)
  const qSensiblePerPerson = Math.max(20, personBase.qSensible20 - (tIntC - 20) * personBase.deltaQPerDeg);
  const qTotalPerPerson = personBase.qTotal;
  const qLatentPerPerson = Math.max(0, qTotalPerPerson - qSensiblePerPerson);
  // Влаговыделения: W = Qскр / r * 3600 (где r ≈ 2450 кДж/кг = 0.68 Вт·ч/г)
  const moisturePerPersonGH = Number((qLatentPerPerson / 0.68).toFixed(1));

  const effPeople = peopleCount * peopleCoincidenceFactor;
  const qPeopleSensibleWatts = Number((effPeople * qSensiblePerPerson).toFixed(1));
  const qPeopleLatentWatts = Number((effPeople * qLatentPerPerson).toFixed(1));
  const qPeopleTotalWatts = Number((effPeople * qTotalPerPerson).toFixed(1));
  const moisturePeopleGH = Number((effPeople * moisturePerPersonGH).toFixed(1));

  // 3. Искусственное освещение
  let totalLightingPower = 0;
  if (lightingPowerWatts !== undefined && lightingPowerWatts > 0) {
    totalLightingPower = lightingPowerWatts;
  } else {
    const specPower = lightingSpecificWPerM2 !== undefined ? lightingSpecificWPerM2 : LIGHTING_DEFAULTS[lightingType].specificWPerM2;
    totalLightingPower = floorAreaM2 * specPower;
  }
  const lightingEfficiency = LIGHTING_DEFAULTS[lightingType]?.heatFraction ?? lightingHeatFraction;
  const qLightingWatts = Number((totalLightingPower * lightingEfficiency * lightingCoincidenceFactor).toFixed(1));

  // 4. Оборудование и компьютеры
  let qEquipmentWatts = 0;
  equipmentList.forEach((eq) => {
    const eqQ = eq.count * eq.nominalPowerWatts * eq.loadingFactor * eq.coincidenceFactor;
    qEquipmentWatts += eqQ;
  });
  qEquipmentWatts = Number(qEquipmentWatts.toFixed(1));

  // 5. Итоговые балансы
  const qSensibleTotalWatts = Number((qSolarWatts + qPeopleSensibleWatts + qLightingWatts + qEquipmentWatts).toFixed(1));
  const qLatentTotalWatts = qPeopleLatentWatts;
  const qTotalWatts = Number((qSensibleTotalWatts + qLatentTotalWatts).toFixed(1));

  const qSensibleTotalKW = Number((qSensibleTotalWatts / 1000).toFixed(2));
  const qTotalKW = Number((qTotalWatts / 1000).toFixed(2));
  const totalMoistureGH = moisturePeopleGH;

  const formulas = [
    {
      title: 'Теплопоступления от солнечной радиации через световые проемы',
      formulaStr: 'Q_{солн} = \\sum F_i \\cdot q_{солн,i} \\cdot k_{ост} \\cdot \\beta_{защ} \\cdot k_{обл}',
      substitutionStr: `Q_{солн} = ${solarDetails.length > 0 ? solarDetails.map((d) => `${d.areaM2}м²×${d.solarFluxWPerM2}Вт/м²`).join(' + ') : '0 Вт'}`,
      resultStr: `${qSolarWatts} Вт`,
      snipRef: 'СП 60.13330.2020 Приложение Г'
    },
    {
      title: 'Тепловыделения и влаговыделения от людей',
      formulaStr: 'Q_{люди} = n \\cdot k_{одн} \\cdot (q_{явн}(t_в) + q_{скр}(t_в)), \\quad W = n \\cdot k_{одн} \\cdot w_{чел}',
      substitutionStr: `${peopleCount} чел. × ${peopleCoincidenceFactor} × (${qSensiblePerPerson.toFixed(1)} Вт явн. + ${qLatentPerPerson.toFixed(1)} Вт скр.)`,
      resultStr: `Явное: ${qPeopleSensibleWatts} Вт, Полное: ${qPeopleTotalWatts} Вт, Влага: ${moisturePeopleGH} г/ч`,
      snipRef: 'СП 60.13330.2020 Раздел 5'
    },
    {
      title: 'Теплопоступления от искусственного освещения и оборудования',
      formulaStr: 'Q_{осв+обор} = (N_{осв} \\cdot \\eta_{осв} \\cdot k_{одн}) + \\sum (N_{ном} \\cdot k_{загр} \\cdot k_{одн})',
      substitutionStr: `(${totalLightingPower.toFixed(0)} × ${lightingEfficiency} × ${lightingCoincidenceFactor}) + ${qEquipmentWatts} Вт`,
      resultStr: `Освещение: ${qLightingWatts} Вт, Оборудование: ${qEquipmentWatts} Вт`,
      snipRef: 'СП 60.13330.2020 п. 5.10'
    },
    {
      title: 'Суммарные теплоизбытки (явные и полные)',
      formulaStr: 'Q_{изб.явн} = Q_{солн} + Q_{люди.явн} + Q_{осв} + Q_{обор}, \\quad Q_{изб.полн} = Q_{изб.явн} + Q_{люди.скр}',
      substitutionStr: `${qSolarWatts} + ${qPeopleSensibleWatts} + ${qLightingWatts} + ${qEquipmentWatts} (+ ${qLatentTotalWatts} скр.)`,
      resultStr: `Явные: ${qSensibleTotalWatts} Вт (${qSensibleTotalKW} кВт), Полные: ${qTotalWatts} Вт (${qTotalKW} кВт)`,
      snipRef: 'СП 60.13330.2020 п. 5.2'
    }
  ];

  return {
    qSolarWatts,
    solarDetails,
    qPeopleSensibleWatts,
    qPeopleLatentWatts,
    qPeopleTotalWatts,
    moisturePeopleGH,
    qLightingWatts,
    qEquipmentWatts,
    qSensibleTotalWatts,
    qLatentTotalWatts,
    qTotalWatts,
    qSensibleTotalKW,
    qTotalKW,
    totalMoistureGH,
    formulas
  };
}
