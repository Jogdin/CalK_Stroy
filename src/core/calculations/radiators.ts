import {
  RadiatorSelectionInput,
  RadiatorSelectionResult,
  RadiatorType,
  RadiatorConnectionScheme,
  RadiatorInstallationPlacement
} from '../types';

interface RadiatorPreset {
  name: string;
  nominalPowerWatts: number;
  tempExponentN: number;
  nominalDeltaT: number;
  waterVolumeLiters: number;
  unitLabel: 'секций' | 'метров длины' | 'блоков';
}

const RADIATOR_PRESETS: Record<RadiatorType, RadiatorPreset> = {
  bimetal_500: {
    name: 'Биметаллический секционный 500 мм (межосевое)',
    nominalPowerWatts: 175,
    tempExponentN: 1.31,
    nominalDeltaT: 70,
    waterVolumeLiters: 0.20,
    unitLabel: 'секций'
  },
  bimetal_350: {
    name: 'Биметаллический секционный 350 мм (межосевое)',
    nominalPowerWatts: 135,
    tempExponentN: 1.30,
    nominalDeltaT: 70,
    waterVolumeLiters: 0.16,
    unitLabel: 'секций'
  },
  aluminum_500: {
    name: 'Алюминиевый секционный 500 мм (межосевое)',
    nominalPowerWatts: 185,
    tempExponentN: 1.30,
    nominalDeltaT: 70,
    waterVolumeLiters: 0.35,
    unitLabel: 'секций'
  },
  aluminum_350: {
    name: 'Алюминиевый секционный 350 мм (межосевое)',
    nominalPowerWatts: 140,
    tempExponentN: 1.29,
    nominalDeltaT: 70,
    waterVolumeLiters: 0.28,
    unitLabel: 'секций'
  },
  cast_iron_mc140: {
    name: 'Чугунный секционный МС-140-500',
    nominalPowerWatts: 160,
    tempExponentN: 1.30,
    nominalDeltaT: 70,
    waterVolumeLiters: 1.45,
    unitLabel: 'секций'
  },
  panel_type_11: {
    name: 'Стальной панельный Тип 11 (H=500 мм)',
    nominalPowerWatts: 1100, // Вт на 1 пог. м
    tempExponentN: 1.28,
    nominalDeltaT: 70,
    waterVolumeLiters: 3.1,
    unitLabel: 'метров длины'
  },
  panel_type_21: {
    name: 'Стальной панельный Тип 21 (H=500 мм)',
    nominalPowerWatts: 1600, // Вт на 1 пог. м
    tempExponentN: 1.30,
    nominalDeltaT: 70,
    waterVolumeLiters: 6.2,
    unitLabel: 'метров длины'
  },
  panel_type_22: {
    name: 'Стальной панельный Тип 22 (H=500 мм)',
    nominalPowerWatts: 2100, // Вт на 1 пог. м
    tempExponentN: 1.30,
    nominalDeltaT: 70,
    waterVolumeLiters: 6.5,
    unitLabel: 'метров длины'
  },
  panel_type_33: {
    name: 'Стальной панельный Тип 33 (H=500 мм)',
    nominalPowerWatts: 3000, // Вт на 1 пог. м
    tempExponentN: 1.32,
    nominalDeltaT: 70,
    waterVolumeLiters: 9.8,
    unitLabel: 'метров длины'
  },
  floor_convector: {
    name: 'Внутрипольный конвектор с естественной конвекцией',
    nominalPowerWatts: 750, // Вт на 1 пог. м
    tempExponentN: 1.42,
    nominalDeltaT: 70,
    waterVolumeLiters: 1.5,
    unitLabel: 'метров длины'
  },
  steel_smooth_pipes: {
    name: 'Регистр из стальных гладких труб ⌀89 мм (4 ряда)',
    nominalPowerWatts: 350, // Вт на 1 пог. м
    tempExponentN: 1.22,
    nominalDeltaT: 70,
    waterVolumeLiters: 5.5,
    unitLabel: 'метров длины'
  }
};

function getSchemeFactor(scheme: RadiatorConnectionScheme): { factor: number; label: string } {
  switch (scheme) {
    case 'diagonal_top_bottom':
      return { factor: 1.02, label: 'Диагональное сверху-вниз (k_сх = 1.02)' };
    case 'bottom_bottom_saddle':
      return { factor: 0.90, label: 'Двухстороннее снизу-вниз "Седло" (k_сх = 0.90)' };
    case 'bottom_top_same_side':
      return { factor: 0.80, label: 'Одностороннее снизу-вверх (k_сх = 0.80)' };
    case 'single_pipe_bypass':
      return { factor: 0.86, label: 'Однотрубная схема с байпасом (k_сх = 0.86)' };
    case 'top_bottom_same_side':
    default:
      return { factor: 1.00, label: 'Одностороннее сверху-вниз (эталон k_сх = 1.00)' };
  }
}

function getPlacementFactor(placement: RadiatorInstallationPlacement): { factor: number; label: string } {
  switch (placement) {
    case 'under_window_sill':
      return { factor: 0.95, label: 'Под подоконником с зазором ≥ 100 мм (k_уст = 0.95)' };
    case 'in_niche':
      return { factor: 0.90, label: 'В нише наружной стены (k_уст = 0.90)' };
    case 'with_front_screen':
      return { factor: 0.85, label: 'С декоративным экраном-решеткой (k_уст = 0.85)' };
    case 'enclosed_grille':
      return { factor: 0.75, label: 'В глухом коробе с жалюзи (k_уст = 0.75)' };
    case 'open_wall':
    default:
      return { factor: 1.00, label: 'Открыто на гладкой стене (k_уст = 1.00)' };
  }
}

export function calcRadiatorSelection(input: RadiatorSelectionInput): RadiatorSelectionResult {
  const {
    requiredHeatWatts,
    radiatorType = 'bimetal_500',
    tSupplyC = 80,
    tReturnC = 60,
    tRoomC = 20,
    connectionScheme = 'top_bottom_same_side',
    installationPlacement = 'under_window_sill',
    nominalDeltaTC = 70,
    nominalPowerPerUnitWatts: customNominalPower
  } = input;

  const preset = RADIATOR_PRESETS[radiatorType] || RADIATOR_PRESETS.bimetal_500;
  const nominalPower = customNominalPower && customNominalPower > 0 ? customNominalPower : preset.nominalPowerWatts;
  const n = preset.tempExponentN;

  // 1. Температурные напоры
  const deltaT1 = tSupplyC - tRoomC;
  const deltaT2 = tReturnC - tRoomC;
  const deltaTArithmetic = Number((((tSupplyC + tReturnC) / 2) - tRoomC).toFixed(1));

  let deltaTLmtd = deltaTArithmetic;
  if (deltaT1 > 0 && deltaT2 > 0 && Math.abs(deltaT1 - deltaT2) > 0.5) {
    deltaTLmtd = Number(((deltaT1 - deltaT2) / Math.log(deltaT1 / deltaT2)).toFixed(2));
  }

  // 2. Коэффициенты поправки
  const { factor: kScheme, label: schemeLabel } = getSchemeFactor(connectionScheme);
  const { factor: kPlacement, label: placementLabel } = getPlacementFactor(installationPlacement);

  // Температурный коэффициент пересчета мощности
  const kDeltaT = Math.pow(Math.max(deltaTLmtd, 1) / nominalDeltaTC, n);
  const totalCorrectionFactor = Number((kDeltaT * kScheme * kPlacement).toFixed(4));

  // 3. Фактическая теплоотдача 1 секции / 1 метра
  const actualPowerPerUnit = Number((nominalPower * totalCorrectionFactor).toFixed(1));

  // 4. Требуемое количество единиц
  let requiredUnitsCount = 0;
  if (actualPowerPerUnit > 0) {
    if (preset.unitLabel === 'секций') {
      requiredUnitsCount = Math.ceil(requiredHeatWatts / actualPowerPerUnit);
    } else {
      // Для панелей и конвекторов округление до 0.1 м (минимум 0.4 м)
      const rawLength = requiredHeatWatts / actualPowerPerUnit;
      requiredUnitsCount = Number((Math.max(Math.ceil(rawLength * 10) / 10, 0.4)).toFixed(1));
    }
  }

  const totalActualHeatWatts = Number((requiredUnitsCount * actualPowerPerUnit).toFixed(0));
  const heatReservePercent = requiredHeatWatts > 0
    ? Number((((totalActualHeatWatts - requiredHeatWatts) / requiredHeatWatts) * 100).toFixed(1))
    : 0;

  // 5. Расход теплоносителя через прибор (G = Q * 3.6 / (c * deltaT))
  const deltaTWater = Math.max(tSupplyC - tReturnC, 1);
  const cWater = 4.187; // кДж/(кг·°C)
  const waterFlowKgH = Number(((totalActualHeatWatts * 3.6) / (cWater * deltaTWater)).toFixed(1));

  const isHeatSufficient = totalActualHeatWatts >= requiredHeatWatts;

  const formulas = [
    {
      title: 'Среднелогарифмический температурный напор (Δt_лн)',
      formulaStr: 'Δt_лн = (Δt_вх - Δt_вых) / ln(Δt_вх / Δt_вых)',
      substitutionStr: `((${tSupplyC} - ${tRoomC}) - (${tReturnC} - ${tRoomC})) / ln(${deltaT1} / ${deltaT2})`,
      resultStr: `${deltaTLmtd} °C (Среднеарифм: ${deltaTArithmetic} °C)`,
      snipRef: 'ГОСТ 31311-2005 / СП 60.13330'
    },
    {
      title: 'Коэффициент пересчета мощности прибора (K_Δt)',
      formulaStr: 'K_Δt = (Δt_лн / Δt_ном)^n · k_сх · k_уст',
      substitutionStr: `(${deltaTLmtd} / ${nominalDeltaTC})^${n} · ${kScheme} · ${kPlacement}`,
      resultStr: `${totalCorrectionFactor} (${(totalCorrectionFactor * 100).toFixed(1)}% от номинала)`,
      snipRef: 'СП 60.13330.2020 п. 6.5.3'
    },
    {
      title: 'Фактическая мощность единицы прибора (q_факт)',
      formulaStr: 'q_факт = q_ном · K_Δt',
      substitutionStr: `${nominalPower} Вт · ${totalCorrectionFactor}`,
      resultStr: `${actualPowerPerUnit} Вт/${preset.unitLabel === 'секций' ? 'секц.' : 'м'}`,
      snipRef: 'СП 60.13330.2020'
    },
    {
      title: 'Подобранный размер прибора отопления',
      formulaStr: 'N = ⌈Q_тр / q_факт⌉',
      substitutionStr: `${requiredHeatWatts} Вт / ${actualPowerPerUnit} Вт`,
      resultStr: `${requiredUnitsCount} ${preset.unitLabel} (Фактическая мощность: ${totalActualHeatWatts} Вт, запас ${heatReservePercent}%)`,
      snipRef: 'СП 60.13330.2020 п. 6.5.4'
    },
    {
      title: 'Расход теплоносителя через радиатор (G_пр)',
      formulaStr: 'G = 3.6 · Q_факт / (c · (t_вх - t_вых))',
      substitutionStr: `3.6 · ${totalActualHeatWatts} / (4.187 · (${tSupplyC} - ${tReturnC}))`,
      resultStr: `${waterFlowKgH} кг/ч (${(waterFlowKgH / 1000).toFixed(3)} м³/ч)`,
      snipRef: 'СП 60.13330.2020 п. 6.4.2'
    }
  ];

  return {
    lmtdDeltaTC: deltaTLmtd,
    arithmeticDeltaTC: deltaTArithmetic,
    tempExponentN: n,
    schemeCorrectionFactor: kScheme,
    placementCorrectionFactor: kPlacement,
    totalCorrectionFactor,
    nominalPowerPerUnitWatts: nominalPower,
    actualPowerPerUnitWatts: actualPowerPerUnit,
    requiredUnitsCount,
    totalActualHeatWatts,
    heatReservePercent,
    waterFlowKgH,
    isHeatSufficient,
    unitLabel: preset.unitLabel,
    formulas
  };
}
