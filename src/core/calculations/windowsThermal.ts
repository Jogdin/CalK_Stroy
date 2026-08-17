import {
  WindowsThermalInput,
  WindowsThermalResult,
  WindowProfileType,
  WindowGlazingType,
  WindowSpacerType
} from '../types';
import { calculateDewPoint } from './thermal';

export interface ProfileMetadata {
  id: WindowProfileType;
  name: string;
  r0Frame: number;
  frameWidthMm: number;
}

export interface GlazingMetadata {
  id: WindowGlazingType;
  name: string;
  r0Glazing: number;
  solarHeatGainG: number;
  lightTransmittanceT: number;
  thicknessMm: number;
}

export const WINDOW_PROFILES_DATA: Record<string, ProfileMetadata> = {
  pvc_3cam: {
    id: 'pvc_3cam',
    name: 'ПВХ 3-камерный (монтажная глубина 58-60 мм)',
    r0Frame: 0.55,
    frameWidthMm: 110
  },
  pvc_5cam: {
    id: 'pvc_5cam',
    name: 'ПВХ 5-камерный (монтажная глубина 70 мм)',
    r0Frame: 0.78,
    frameWidthMm: 115
  },
  pvc_6cam: {
    id: 'pvc_6cam',
    name: 'ПВХ 6-камерный премиум (глубина 80-86 мм)',
    r0Frame: 0.95,
    frameWidthMm: 120
  },
  alu_cold: {
    id: 'alu_cold',
    name: 'Холодный алюминиевый профиль (без термомоста)',
    r0Frame: 0.18,
    frameWidthMm: 80
  },
  alu_warm_24: {
    id: 'alu_warm_24',
    name: 'Теплый алюминий с полиамидным термомостом 24 мм',
    r0Frame: 0.48,
    frameWidthMm: 105
  },
  alu_warm_34: {
    id: 'alu_warm_34',
    name: 'Теплый алюминий с термомостом 34 мм + вспененные вставки',
    r0Frame: 0.68,
    frameWidthMm: 115
  },
  wood_pine_68: {
    id: 'wood_pine_68',
    name: 'Клееный брус сосна/лиственница 68 мм (евробрус)',
    r0Frame: 0.65,
    frameWidthMm: 110
  },
  wood_oak_78: {
    id: 'wood_oak_78',
    name: 'Клееный брус дуб/ясень 78 мм премиум',
    r0Frame: 0.75,
    frameWidthMm: 115
  },
  // Backward-compatibility aliases:
  pvc_single_cam: {
    id: 'pvc_single_cam',
    name: 'ПВХ 3-камерный стандарт',
    r0Frame: 0.55,
    frameWidthMm: 110
  },
  pvc_double_cam: {
    id: 'pvc_double_cam',
    name: 'ПВХ 5-камерный 70 мм',
    r0Frame: 0.78,
    frameWidthMm: 115
  },
  pvc_double_i_glass: {
    id: 'pvc_double_i_glass',
    name: 'ПВХ 6-камерный премиум',
    r0Frame: 0.95,
    frameWidthMm: 120
  },
  alu_thermal_break: {
    id: 'alu_thermal_break',
    name: 'Теплый алюминиевый профиль 24 мм',
    r0Frame: 0.48,
    frameWidthMm: 105
  },
  wood_double_i_glass: {
    id: 'wood_double_i_glass',
    name: 'Деревянный клееный брус 78 мм',
    r0Frame: 0.75,
    frameWidthMm: 115
  }
};

export const GLAZINGS_DATA: Record<WindowGlazingType, GlazingMetadata> = {
  single: {
    id: 'single',
    name: 'Одинарное стекло 4 мм (для неотапливаемых помещений)',
    r0Glazing: 0.17,
    solarHeatGainG: 0.85,
    lightTransmittanceT: 0.88,
    thicknessMm: 4
  },
  double_4_16_4: {
    id: 'double_4_16_4',
    name: 'Однокамерный СПО 24 мм (4М1-16-4М1)',
    r0Glazing: 0.34,
    solarHeatGainG: 0.76,
    lightTransmittanceT: 0.80,
    thicknessMm: 24
  },
  double_4_16Ar_4i: {
    id: 'double_4_16Ar_4i',
    name: 'Однокамерный энергосберегающий СПО 24 мм (4М1-16Ar-И4)',
    r0Glazing: 0.62,
    solarHeatGainG: 0.64,
    lightTransmittanceT: 0.74,
    thicknessMm: 24
  },
  triple_4_10_4_10_4: {
    id: 'triple_4_10_4_10_4',
    name: 'Двухкамерный СПД 32 мм (4М1-10-4М1-10-4М1)',
    r0Glazing: 0.49,
    solarHeatGainG: 0.68,
    lightTransmittanceT: 0.72,
    thicknessMm: 32
  },
  triple_4_14Ar_4_14Ar_4i: {
    id: 'triple_4_14Ar_4_14Ar_4i',
    name: 'Двухкамерный СПД 40 мм с 1 И-стеклом + Ar (4-14Ar-4-14Ar-И4)',
    r0Glazing: 0.78,
    solarHeatGainG: 0.58,
    lightTransmittanceT: 0.68,
    thicknessMm: 40
  },
  triple_4i_14Ar_4_14Ar_4i: {
    id: 'triple_4i_14Ar_4_14Ar_4i',
    name: 'Двухкамерный СПД 40 мм мультифункциональный 2 И-стекла + Ar',
    r0Glazing: 1.05,
    solarHeatGainG: 0.48,
    lightTransmittanceT: 0.62,
    thicknessMm: 40
  }
};

/**
 * Расчет приведенного сопротивления теплопередаче светопрозрачных конструкций (оконных блоков)
 * по СП 50.13330.2024 (Таблица 3, Приложение Е) и ГОСТ 24866.
 */
export function calculateWindowsThermal(input: WindowsThermalInput): WindowsThermalResult {
  const {
    widthM,
    heightM,
    windowType = 'pvc_5cam',
    profileType = windowType,
    glazingType = 'triple_4_14Ar_4_14Ar_4i',
    spacerType = 'warm_edge',
    hasArgonFilling,
    hasWarmEdgeSpacer,
    tIntC = 20,
    tExtC = -25,
    humidityIntPercent = 55,
    rReq = 0.55
  } = input;

  const prof = WINDOW_PROFILES_DATA[profileType] || WINDOW_PROFILES_DATA['pvc_5cam'];
  const glz = GLAZINGS_DATA[glazingType] || GLAZINGS_DATA['triple_4_14Ar_4_14Ar_4i'];

  // Общая площадь оконного блока: A_w = W * H
  const totalAreaM2 = Number((widthM * heightM).toFixed(3));

  // Ширина профиля рамы/створки в метрах
  const frameWidthM = prof.frameWidthMm / 1000;

  // Видимые размеры стеклопакета
  const glassWidthM = Math.max(0.1, widthM - 2 * frameWidthM);
  const glassHeightM = Math.max(0.1, heightM - 2 * frameWidthM);

  // Площадь остекления и рамы
  const glazingAreaM2 = Number((glassWidthM * glassHeightM).toFixed(3));
  const frameAreaM2 = Number(Math.max(0.01, totalAreaM2 - glazingAreaM2).toFixed(3));

  // Периметр стеклопакета (линия краевой зоны дистанционной рамки)
  const perimeterGlazingM = Number((2 * (glassWidthM + glassHeightM)).toFixed(2));

  // Линейный коэффициент теплопередачи краевой зоны рамки Psi (Вт/(м·°C))
  const isWarmSpacer = spacerType === 'warm_edge' || hasWarmEdgeSpacer === true;
  const psiSpacer = isWarmSpacer ? 0.038 : 0.070;

  // Базовые сопротивления рамы и стеклопакета
  const r0Frame = prof.r0Frame;
  let r0Glazing = glz.r0Glazing;
  if (hasArgonFilling && !glz.name.includes('Ar')) {
    r0Glazing = Number((r0Glazing * 1.15).toFixed(3));
  }

  // Приведенное сопротивление теплопередаче окна R0_ок по формуле СП 50 Приложение Е:
  // 1 / R0_ок = (A_gl / R0_gl + A_fr / R0_fr + P_gl * Psi) / A_w
  const heatConductanceTotal =
    glazingAreaM2 / r0Glazing + frameAreaM2 / r0Frame + perimeterGlazingM * psiSpacer;

  const r0TotalWindow = Number((totalAreaM2 / heatConductanceTotal).toFixed(3));

  // Температура внутренней поверхности центра стеклопакета:
  // tau_int = t_в - (t_в - t_н) / (R0_ок * alpha_int)
  const alphaInt = 8.0; // Вт/(м²·°C) для окон по СП 50
  const tIntSurfaceC = Number((tIntC - (tIntC - tExtC) / (r0TotalWindow * alphaInt)).toFixed(1));

  // Температура в краевой зоне стеклопакета (вдоль дистанционной рамки):
  // Коэффициент снижения температуры в краевой зоне из-за мостика холода рамки
  const edgeDropFactor = isWarmSpacer ? 1.25 : 1.55;
  const tEdgeSurfaceC = Number(
    (tIntC - ((tIntC - tExtC) / (r0TotalWindow * alphaInt)) * edgeDropFactor).toFixed(1)
  );

  // Точка росы внутреннего воздуха
  const dewPointC = calculateDewPoint(tIntC, humidityIntPercent);
  const isCondensationEdgeRisk = tEdgeSurfaceC <= dewPointC;
  const isPassedReq = r0TotalWindow >= rReq;

  const formulas = [
    {
      title: 'Приведенное сопротивление теплопередаче окна (R₀_ок)',
      formulaStr: 'R₀_ок = A_w / (A_gl / R₀_gl + A_fr / R₀_fr + P_gl · Ψ)',
      substitutionStr: `${totalAreaM2} / (${glazingAreaM2} / ${r0Glazing} + ${frameAreaM2} / ${r0Frame} + ${perimeterGlazingM} · ${psiSpacer})`,
      resultStr: `${r0TotalWindow} (м²·°C)/Вт ${isPassedReq ? '≥ R_req (' + rReq + ')' : '< R_req (' + rReq + ')'}`,
      snipRef: 'СП 50.13330.2024 Приложение Е, Таблица 3'
    },
    {
      title: 'Температура на кромке стеклопакета (краевая зона)',
      formulaStr: 'τ_кромка = t_в - (t_в - t_н) / (R₀_ок · α_int) · k_край',
      substitutionStr: `${tIntC} - (${tIntC} - (${tExtC})) / (${r0TotalWindow} · ${alphaInt}) · ${edgeDropFactor}`,
      resultStr: `${tEdgeSurfaceC} °C (Точка росы t_d = ${dewPointC} °C ${isCondensationEdgeRisk ? '— РИСК ВЫПАДЕНИЯ КОНДЕНСАТА В КРАЕВОЙ ЗОНЕ' : '— Конденсат исключен'})`,
      snipRef: 'ГОСТ 24866-2014, СП 50.13330.2024 п. 5.7'
    },
    {
      title: 'Оптические характеристики остекления',
      formulaStr: 'g (Солнечный фактор) / τ_v (Светопропускание)',
      substitutionStr: `СПД ${glz.thicknessMm} мм`,
      resultStr: `g = ${glz.solarHeatGainG}, τ_v = ${glz.lightTransmittanceT}`,
      snipRef: 'СП 50.13330.2024 Таблица 11'
    }
  ];

  return {
    totalAreaM2,
    glazingAreaM2,
    frameAreaM2,
    perimeterGlazingM,
    r0Glazing,
    r0Frame,
    r0TotalWindow,
    psiSpacer,
    solarHeatGainCoeffG: glz.solarHeatGainG,
    lightTransmittanceT: glz.lightTransmittanceT,
    tIntSurfaceC,
    tEdgeSurfaceC,
    dewPointC,
    isCondensationEdgeRisk,
    rReq,
    isPassedReq,
    formulas
  };
}
