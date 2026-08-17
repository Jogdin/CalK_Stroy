import { ExpansionTankInput, ExpansionTankResult, FluidType } from '../types';

// Расчет плотности воды по температуре (°C)
function getWaterDensity(tC: number): number {
  // Формула приближения плотности воды при 0..110°C (кг/м³)
  return 1000 * (1 - (tC + 288.9414) / (508929.2 * (tC + 68.12963)) * Math.pow(tC - 3.9863, 2));
}

// Поправочный коэффициент на расширение гликолевых смесей
function getGlycolExpansionMultiplier(fluidType: FluidType): { factor: number; name: string } {
  switch (fluidType) {
    case 'ethylene_20':
      return { factor: 1.12, name: 'Этиленгликоль 20%' };
    case 'ethylene_30':
      return { factor: 1.18, name: 'Этиленгликоль 30%' };
    case 'ethylene_40':
      return { factor: 1.25, name: 'Этиленгликоль 40%' };
    case 'ethylene_50':
      return { factor: 1.32, name: 'Этиленгликоль 50%' };
    case 'propylene_20':
      return { factor: 1.10, name: 'Пропиленгликоль 20%' };
    case 'propylene_30':
      return { factor: 1.15, name: 'Пропиленгликоль 30%' };
    case 'propylene_40':
      return { factor: 1.22, name: 'Пропиленгликоль 40%' };
    case 'propylene_50':
      return { factor: 1.30, name: 'Пропиленгликоль 50%' };
    case 'water':
    default:
      return { factor: 1.0, name: 'Вода (100%)' };
  }
}

// Стандартный ряд мембранных баков (л)
const STANDARD_TANK_VOLUMES = [8, 12, 18, 24, 35, 50, 80, 100, 140, 200, 250, 300, 400, 500, 600, 800, 1000, 1500, 2000];

export function calcExpansionTank(input: ExpansionTankInput): ExpansionTankResult {
  const {
    systemVolumeLiters,
    heatLoadKW = 25,
    specificSystemVolumeLitersPerKW = 12,
    fluidType = 'water',
    tMaxC = 85,
    tMinC = 10,
    staticHeightM = 6,
    safetyValvePressureBar = 3.0,
    extraTopPressureBar = 0.3,
    nominalTankVolumeCustom
  } = input;

  // 1. Общий объем системы
  const vSystem = systemVolumeLiters !== undefined && systemVolumeLiters > 0
    ? systemVolumeLiters
    : Number((heatLoadKW * specificSystemVolumeLitersPerKW).toFixed(1));

  // 2. Коэффициент температурного расширения
  const rhoMin = getWaterDensity(tMinC);
  const rhoMax = getWaterDensity(tMaxC);
  const waterBeta = (rhoMin - rhoMax) / rhoMax;
  const { factor: glycolFactor, name: fluidName } = getGlycolExpansionMultiplier(fluidType);
  const beta = waterBeta * glycolFactor;
  const betaPercent = Number((beta * 100).toFixed(2));

  // 3. Объем теплового расширения жидкости
  const expansionVolumeLiters = Number((vSystem * beta).toFixed(2));

  // 4. Резервный объем (водяной затвор)
  // По СП 41-101-95 и EN 12828: минимум 0.5% объема системы, но не менее 3 л
  const reserveVolumeLiters = Number(Math.max(vSystem * 0.005, 3.0).toFixed(1));

  // 5. Давления:
  // Статическое давление столба жидкости (избыточное, бар)
  const staticPressureBar = Number((staticHeightM / 10.2).toFixed(2));

  // Начальное давление накачки воздушной камеры (P_pre)
  const initialPrechargePressureBar = Number(Math.max(staticPressureBar + extraTopPressureBar, 0.5).toFixed(2));

  // Максимальное расчетное давление в баке при расширении (P_max)
  // Не должно превышать порог открытия предохранительного клапана с запасом 10% или 0.5 бар
  const maxOperatingPressureBar = Number(
    safetyValvePressureBar <= 5.0
      ? Math.max(safetyValvePressureBar - 0.5, initialPrechargePressureBar + 0.5)
      : Math.max(safetyValvePressureBar * 0.9, initialPrechargePressureBar + 0.5)
  ).toFixed(2);
  const pMax = Number(maxOperatingPressureBar);

  // 6. Коэффициент полезного использования объема бака (эффективность диафрагмы η)
  // η = (P_max,abs - P_pre,abs) / P_max,abs = (P_max - P_pre) / (P_max + 1.0)
  const pMaxAbs = pMax + 1.0;
  const pPreAbs = initialPrechargePressureBar + 1.0;
  const fillEfficiencyFactor = Number(((pMaxAbs - pPreAbs) / pMaxAbs).toFixed(3));

  // 7. Минимально необходимый номинальный объем расширительного бака
  const safeEta = Math.max(fillEfficiencyFactor, 0.05);
  const requiredTankVolumeLiters = Number(((expansionVolumeLiters + reserveVolumeLiters) / safeEta).toFixed(1));

  // 8. Подбор стандартного типоразмера
  let recommendedStandardVolumeLiters = STANDARD_TANK_VOLUMES.find((v) => v >= requiredTankVolumeLiters) || STANDARD_TANK_VOLUMES[STANDARD_TANK_VOLUMES.length - 1];
  if (nominalTankVolumeCustom && nominalTankVolumeCustom > 0) {
    recommendedStandardVolumeLiters = nominalTankVolumeCustom;
  }

  const isVolumeSufficient = recommendedStandardVolumeLiters >= requiredTankVolumeLiters;
  const recommendedModelName = `Экспанзомат ${recommendedStandardVolumeLiters} л (Мембранный бак PN ${Math.ceil(safetyValvePressureBar + 1)} / ${pMax} бар)`;

  // Формирование формул и обоснований
  const formulas = [
    {
      title: 'Полный объем теплоносителя в системе (V_сист)',
      formulaStr: 'V_сист = Q_уст · v_уд',
      substitutionStr: `${heatLoadKW} кВт · ${specificSystemVolumeLitersPerKW} л/кВт`,
      resultStr: `${vSystem} л`,
      snipRef: 'СП 60.13330.2020 п. 6.4'
    },
    {
      title: 'Объем температурного расширения жидкости (V_e)',
      formulaStr: 'V_e = V_сист · β(t_max)',
      substitutionStr: `${vSystem} · (${betaPercent}% для ${fluidName} при ${tMinC} → ${tMaxC} °C)`,
      resultStr: `${expansionVolumeLiters} л`,
      snipRef: 'СП 41-101-95 п. 4.18'
    },
    {
      title: 'Водяной затвор / резервный объем (V_рез)',
      formulaStr: 'V_рез = max(0.005 · V_сист, 3.0 л)',
      substitutionStr: `max(0.005 · ${vSystem}, 3.0)`,
      resultStr: `${reserveVolumeLiters} л`,
      snipRef: 'EN 12828 / СП 41-101'
    },
    {
      title: 'Начальное давление накачки воздушной камеры (P_pre)',
      formulaStr: 'P_pre = P_stat + ΔP_зап = H_stat / 10.2 + 0.3',
      substitutionStr: `${staticHeightM} / 10.2 + ${extraTopPressureBar}`,
      resultStr: `${initialPrechargePressureBar} бар (изб.) [${(initialPrechargePressureBar + 1.0).toFixed(2)} бар абс.]`,
      snipRef: 'СП 41-101-95 п. 4.20'
    },
    {
      title: 'Коэффициент заполнения мембранного бака (η)',
      formulaStr: 'η = (P_max,abs - P_pre,abs) / P_max,abs',
      substitutionStr: `((${pMax} + 1.0) - (${initialPrechargePressureBar} + 1.0)) / (${pMax} + 1.0)`,
      resultStr: `${fillEfficiencyFactor} (${(fillEfficiencyFactor * 100).toFixed(1)}% полезного объема)`,
      snipRef: 'СП 41-101-95 п. 4.21'
    },
    {
      title: 'Минимальный расчетный объем экспанзомата (V_ном)',
      formulaStr: 'V_ном = (V_e + V_рез) / η',
      substitutionStr: `(${expansionVolumeLiters} + ${reserveVolumeLiters}) / ${fillEfficiencyFactor}`,
      resultStr: `${requiredTankVolumeLiters} л (Подобран бак: ${recommendedStandardVolumeLiters} л)`,
      snipRef: 'СП 60.13330.2020 / EN 12828'
    }
  ];

  return {
    systemVolumeLiters: vSystem,
    expansionVolumeLiters,
    expansionFactorPercent: betaPercent,
    reserveVolumeLiters,
    staticPressureBar,
    initialPrechargePressureBar,
    maxOperatingPressureBar: pMax,
    fillEfficiencyFactor,
    requiredTankVolumeLiters,
    recommendedStandardVolumeLiters,
    recommendedModelName,
    isVolumeSufficient,
    formulas
  };
}
