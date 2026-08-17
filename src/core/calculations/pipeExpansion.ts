import {
  PipeExpansionInput,
  PipeExpansionResult,
  PipeExpansionMaterial
} from '../types';

interface MaterialExpansionData {
  name: string;
  alphaMmPerMC: number; // мм/(м·°C)
  cConst: number;       // константа гибкости материала
}

const EXPANSION_MATERIALS: Record<PipeExpansionMaterial, MaterialExpansionData> = {
  steel: {
    name: 'Сталь водогазопроводная / электросварная',
    alphaMmPerMC: 0.012,
    cConst: 30
  },
  copper: {
    name: 'Медь / Нержавеющая сталь',
    alphaMmPerMC: 0.0165,
    cConst: 30
  },
  ppr_standard: {
    name: 'Полипропилен неармированный PPR',
    alphaMmPerMC: 0.150,
    cConst: 30
  },
  ppr_fiberglass: {
    name: 'Полипропилен армированный стекловолокном PPR-FB',
    alphaMmPerMC: 0.035,
    cConst: 30
  },
  ppr_aluminum: {
    name: 'Полипропилен армированный алюминием PPR-AL (Stabi)',
    alphaMmPerMC: 0.030,
    cConst: 30
  },
  pex_pert: {
    name: 'Сшитый полиэтилен PEX / PE-RT',
    alphaMmPerMC: 0.180,
    cConst: 26
  },
  pex_al_pex: {
    name: 'Металлопластик PEX-AL-PEX',
    alphaMmPerMC: 0.026,
    cConst: 30
  }
};

export function calcPipeExpansion(input: PipeExpansionInput): PipeExpansionResult {
  const {
    pipeLengthM,
    material = 'ppr_fiberglass',
    outerDiameterMm = 32,
    tMaxC = 80,
    tInstallC = 15,
    compensatorType = 'l_shaped'
  } = input;

  const matData = EXPANSION_MATERIALS[material] || EXPANSION_MATERIALS.ppr_fiberglass;
  const alpha = matData.alphaMmPerMC;
  const deltaT = Math.max(tMaxC - tInstallC, 1);

  // 1. Абсолютное удлинение трубы с запасом 10%
  // ΔL = α · L · ΔT · 1.1
  const deltaLTotalMm = Number((alpha * pipeLengthM * deltaT * 1.1).toFixed(2));

  // 2. Длина свободного гибкого плеча (Lгиб) для Г-образных и Z-образных поворотов
  // L_гиб = C · sqrt(d_нар · ΔL) (мм)
  const flexibleArmLengthMm = Math.round(matData.cConst * Math.sqrt(outerDiameterMm * deltaLTotalMm));

  // 3. П-образный компенсатор: вылет H и ширина спинки W
  // H = 0.5 * L_гиб, W = 0.6 * H
  const uShapeOutreachMm = Math.round(flexibleArmLengthMm * 0.5);
  const uShapeWidthMm = Math.round(uShapeOutreachMm * 0.6);

  // 4. Осевой сильфонный компенсатор (КСО)
  const bellowsRecommendedTravelMm = Math.ceil(deltaLTotalMm * 1.3);

  // 5. Опоры: расстояния до 1-й и 2-й направляющих опор
  const dOuterM = outerDiameterMm / 1000;
  const firstGuideDistanceM = Number(Math.max(4 * dOuterM, 0.2).toFixed(2));
  const secondGuideDistanceM = Number(Math.max(14 * dOuterM, 0.6).toFixed(2));
  const guideSupportSpacingM = Number((Math.min(1.2 + 0.025 * outerDiameterMm, 3.5)).toFixed(1));

  const formulas = [
    {
      title: 'Температурное удлинение трубопровода (ΔL)',
      formulaStr: 'ΔL = α · L · (t_max - t_монт) · 1.1',
      substitutionStr: `${alpha} · ${pipeLengthM} м · (${tMaxC} - ${tInstallC}) °C · 1.1`,
      resultStr: `${deltaLTotalMm} мм (${(deltaLTotalMm / pipeLengthM).toFixed(2)} мм/м)`,
      snipRef: 'СП 60.13330.2020 п. 6.3.8 / СП 124.13330'
    },
    {
      title: 'Плечо самокомпенсации (L_гиб)',
      formulaStr: 'L_гиб = C · √(d_нар · ΔL)',
      substitutionStr: `${matData.cConst} · √(${outerDiameterMm} мм · ${deltaLTotalMm} мм)`,
      resultStr: `${flexibleArmLengthMm} мм (${(flexibleArmLengthMm / 1000).toFixed(2)} м)`,
      snipRef: 'СП 41-101-95 / Справочник Николаева'
    }
  ];

  if (compensatorType === 'u_shaped') {
    formulas.push({
      title: 'Геометрия П-образного компенсатора (Вылет H и Ширина W)',
      formulaStr: 'H = 0.5 · L_гиб; W = 0.6 · H',
      substitutionStr: `0.5 · ${flexibleArmLengthMm} мм; 0.6 · ${uShapeOutreachMm} мм`,
      resultStr: `Вылет H = ${uShapeOutreachMm} мм, Ширина W = ${uShapeWidthMm} мм`,
      snipRef: 'СП 124.13330.2012'
    });
  } else if (compensatorType === 'bellows') {
    formulas.push({
      title: 'Осевой сильфонный компенсатор (КСО)',
      formulaStr: '2Δ_доп ≥ 1.3 · ΔL; L_напр1 = 4 · d_нар; L_напр2 = 14 · d_нар',
      substitutionStr: `1.3 · ${deltaLTotalMm} мм; 4 · ${outerDiameterMm} мм; 14 · ${outerDiameterMm} мм`,
      resultStr: `Ход сильфона ≥ ${bellowsRecommendedTravelMm} мм, опора №1: ${firstGuideDistanceM} м, опора №2: ${secondGuideDistanceM} м`,
      snipRef: 'СП 124.13330.2012 п. 10.15'
    });
  }

  return {
    expansionCoeffMmPerMC: alpha,
    deltaTC: deltaT,
    deltaLTotalMm,
    flexibleArmLengthMm,
    uShapeOutreachMm,
    uShapeWidthMm,
    bellowsRecommendedTravelMm,
    guideSupportSpacingM,
    firstGuideDistanceM,
    secondGuideDistanceM,
    materialName: matData.name,
    formulas
  };
}
