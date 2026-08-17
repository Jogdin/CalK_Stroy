import { BuildingEfficiencyInput, BuildingEfficiencyResult, EnergyEfficiencyClass } from '../types';

/**
 * Расчет удельной теплозащитной характеристики здания и класса энергоэффективности
 * в соответствии с СП 50.13330.2024 (Раздел 10, Таблицы 13, 14, 15).
 */
export function calculateBuildingEfficiency(input: BuildingEfficiencyInput): BuildingEfficiencyResult {
  const {
    buildingCategory,
    heatedVolumeM3,
    heatedFloorAreaM2,
    areaWallsM2,
    r0Walls,
    areaWindowsM2,
    r0Windows,
    areaRoofM2,
    r0Roof,
    areaGroundFloorM2,
    r0GroundFloor,
    gsop
  } = input;

  // 1. Суммарная площадь наружных ограждающих конструкций здания: A_общ^от (м²)
  const totalEnvelopeAreaM2 = Number(
    (areaWallsM2 + areaWindowsM2 + areaRoofM2 + areaGroundFloorM2).toFixed(2)
  );

  // 2. Коэффициент компактности здания: k_комп = A_общ / V_от (м⁻¹)
  const compactnessFactor = Number((totalEnvelopeAreaM2 / Math.max(1, heatedVolumeM3)).toFixed(3));

  // Нормируемый коэффициент компактности по СП 50 Табл. 13
  let compactnessNorm = 0.40;
  if (heatedVolumeM3 > 30000) {
    compactnessNorm = 0.25;
  } else if (heatedVolumeM3 > 10000) {
    compactnessNorm = 0.30;
  } else if (heatedVolumeM3 > 3000) {
    compactnessNorm = 0.36;
  } else {
    compactnessNorm = 0.45;
  }
  const isCompactnessPassed = compactnessFactor <= compactnessNorm;

  // 3. Коэффициенты учета положения ограждения n_i по СП 50
  const nWall = 1.0;
  const nWin = 1.0;
  const nRoof = 1.0;
  const nFloor = 0.6; // Полы по грунту / над техподпольем
  const betaV = 1.13; // Коэффициент учета теплотехнических неоднородностей и вентиляции

  // 4. Фактическая удельная теплозащитная характеристика здания q_от^р, Вт/(м³·°C)
  // Формула (10.1) СП 50.13330.2024:
  // q_от^р = (1 / V_от) * Σ(A_i * n_i / R_0,i) * beta_v
  const sumTransmittance =
    (areaWallsM2 * nWall) / Math.max(0.01, r0Walls) +
    (areaWindowsM2 * nWin) / Math.max(0.01, r0Windows) +
    (areaRoofM2 * nRoof) / Math.max(0.01, r0Roof) +
    (areaGroundFloorM2 * nFloor) / Math.max(0.01, r0GroundFloor);

  const qDesignSpecificWPerM3K = Number(
    ((sumTransmittance / Math.max(1, heatedVolumeM3)) * betaV).toFixed(4)
  );

  // 5. Нормируемая удельная теплозащитная характеристика q_от^тр, Вт/(м³·°C)
  // по Таблице 14 СП 50.13330.2024 с коррекцией по ГСОП
  let qBase = 0.35;
  if (heatedVolumeM3 <= 500) {
    qBase = 0.54;
  } else if (heatedVolumeM3 <= 1000) {
    qBase = 0.49;
  } else if (heatedVolumeM3 <= 2500) {
    qBase = 0.41;
  } else if (heatedVolumeM3 <= 5000) {
    qBase = 0.35;
  } else if (heatedVolumeM3 <= 10000) {
    qBase = 0.29;
  } else if (heatedVolumeM3 <= 25000) {
    qBase = 0.23;
  } else if (heatedVolumeM3 <= 50000) {
    qBase = 0.19;
  } else {
    qBase = 0.16;
  }

  // Коррекция на ГСОП: (GSOP / 5000)^0.02
  const gsopRatio = Math.pow(Math.max(100, gsop) / 5000, 0.02);
  const qNormSpecificWPerM3K = Number((qBase * gsopRatio).toFixed(4));

  // 6. Отклонение фактической характеристики от нормируемой: δq (%)
  const energyDeviationPercent = Number(
    (((qDesignSpecificWPerM3K - qNormSpecificWPerM3K) / qNormSpecificWPerM3K) * 100).toFixed(1)
  );

  // 7. Определение класса энергоэффективности по СП 50 Таблица 15
  let energyClass: EnergyEfficiencyClass = 'C';
  let energyClassLabel = 'Нормальный (C)';
  let energyClassDescription = 'Соответствует проектным нормативам СП 50.13330';

  if (energyDeviationPercent <= -60) {
    energyClass = 'A++';
    energyClassLabel = 'Высочайший (A++)';
    energyClassDescription = 'Экономия расхода тепловой энергии свыше 60%';
  } else if (energyDeviationPercent <= -50) {
    energyClass = 'A+';
    energyClassLabel = 'Очень высокий (A+)';
    energyClassDescription = 'Экономия расхода тепловой энергии от 50% до 60%';
  } else if (energyDeviationPercent <= -40) {
    energyClass = 'A';
    energyClassLabel = 'Высокий (A)';
    energyClassDescription = 'Экономия расхода тепловой энергии от 40% до 50%';
  } else if (energyDeviationPercent <= -30) {
    energyClass = 'B+';
    energyClassLabel = 'Повышенный+ (B+)';
    energyClassDescription = 'Экономия расхода тепловой энергии от 30% до 40%';
  } else if (energyDeviationPercent <= -15) {
    energyClass = 'B';
    energyClassLabel = 'Повышенный (B)';
    energyClassDescription = 'Экономия расхода тепловой энергии от 15% до 30%';
  } else if (energyDeviationPercent <= -5) {
    energyClass = 'C+';
    energyClassLabel = 'Нормальный+ (C+)';
    energyClassDescription = 'Экономия от 5% до 15% относительно базового уровня';
  } else if (energyDeviationPercent <= 5) {
    energyClass = 'C';
    energyClassLabel = 'Нормальный (C)';
    energyClassDescription = 'Соответствует базовому уровню требований норм';
  } else if (energyDeviationPercent <= 15) {
    energyClass = 'C-';
    energyClassLabel = 'Пониженный (C-)';
    energyClassDescription = 'Превышение норматива до 15% (допустимо для реконструируемых зданий)';
  } else if (energyDeviationPercent <= 25) {
    energyClass = 'D';
    energyClassLabel = 'Пониженный (D)';
    energyClassDescription = 'Превышение норматива от 15% до 25%. Требуются меры по повышению теплозащиты';
  } else if (energyDeviationPercent <= 50) {
    energyClass = 'E';
    energyClassLabel = 'Низкий (E)';
    energyClassDescription = 'Превышение от 25% до 50%. Запрещено для нового проектирования и строительства!';
  } else if (energyDeviationPercent <= 75) {
    energyClass = 'F';
    energyClassLabel = 'Очень низкий (F)';
    energyClassDescription = 'Превышение от 50% до 75%. Критические потери тепла';
  } else {
    energyClass = 'G';
    energyClassLabel = 'Критически низкий (G)';
    energyClassDescription = 'Превышение свыше 75%. Недопустимый класс энергопотребления';
  }

  const isPassed = qDesignSpecificWPerM3K <= qNormSpecificWPerM3K;

  const formulas = [
    {
      title: 'Коэффициент компактности здания (k_комп)',
      formulaStr: 'k_комп = A_общ^от / V_от',
      substitutionStr: `${totalEnvelopeAreaM2} / ${heatedVolumeM3}`,
      resultStr: `${compactnessFactor} м⁻¹ ${isCompactnessPassed ? '≤ ' + compactnessNorm + ' (Норма выполнена)' : '> ' + compactnessNorm + ' (Превышение)'}`,
      snipRef: 'СП 50.13330.2024 п. 10.1, Таблица 13'
    },
    {
      title: 'Фактическая удельная теплозащитная характеристика (q_от^р)',
      formulaStr: 'q_от^р = (1 / V_от) · Σ(A_i · n_i / R₀,i) · β_v',
      substitutionStr: `(1 / ${heatedVolumeM3}) · (${areaWallsM2}·1/${r0Walls} + ${areaWindowsM2}·1/${r0Windows} + ${areaRoofM2}·1/${r0Roof} + ${areaGroundFloorM2}·0.6/${r0GroundFloor}) · ${betaV}`,
      resultStr: `${qDesignSpecificWPerM3K} Вт/(м³·°C)`,
      snipRef: 'СП 50.13330.2024 Формула (10.1)'
    },
    {
      title: 'Нормируемая удельная теплозащитная характеристика (q_от^тр)',
      formulaStr: 'q_от^тр = q_баз · (ГСОП / 5000)^0.02',
      substitutionStr: `${qBase} · (${Math.round(gsop)} / 5000)^0.02`,
      resultStr: `${qNormSpecificWPerM3K} Вт/(м³·°C) [Отклонение: ${energyDeviationPercent > 0 ? '+' : ''}${energyDeviationPercent}%]`,
      snipRef: 'СП 50.13330.2024 Таблица 14'
    },
    {
      title: 'Класс энергетической эффективности здания',
      formulaStr: 'Класс = f(δq) по Таблице 15',
      substitutionStr: `δq = ${energyDeviationPercent > 0 ? '+' : ''}${energyDeviationPercent}%`,
      resultStr: `Класс [${energyClass}] — ${energyClassLabel}`,
      snipRef: 'СП 50.13330.2024 Таблица 15, Приказ Минстроя РФ № 399/пр'
    }
  ];

  return {
    totalEnvelopeAreaM2,
    compactnessFactor,
    compactnessNorm,
    isCompactnessPassed,
    qDesignSpecificWPerM3K,
    qNormSpecificWPerM3K,
    energyDeviationPercent,
    energyClass,
    energyClassLabel,
    energyClassDescription,
    isPassed,
    formulas
  };
}
