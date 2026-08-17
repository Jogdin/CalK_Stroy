import { DuctCalculationInput, DuctCalculationResult } from '../types';
import { STANDARD_ROUND_DIAMETERS_MM, STANDARD_RECT_SIZES_MM } from '../data/ductData';

export function calcDuctAerodynamics(input: DuctCalculationInput): DuctCalculationResult {
  const {
    airFlowM3h,
    targetVelocityMs = 4.5,
    shape,
    roughnessMm = 0.1,
    airTempC = 20,
    lengthM = 10,
    rectWidthMm,
    rectHeightMm,
    rectRatio = 1.5,
    kmsList = []
  } = input;

  // Плотность воздуха при рабочей температуре: rho = 353 / (273.15 + t), кг/м³
  const airDensityKgM3 = Number((353 / (273.15 + airTempC)).toFixed(3));
  // Кинематическая вязкость воздуха nu ~ 1.51e-5 м²/с при 20°C
  const kinematicViscosityM2s = 1.51e-5;

  const flowM3s = airFlowM3h / 3600;

  let areaM2 = 0;
  let diameterMm: number | undefined;
  let widthMm: number | undefined;
  let heightMm: number | undefined;
  let equivalentDiameterMm = 0;
  let recommendedStandardSize = '';

  if (shape === 'round') {
    if (input.diameterMm) {
      diameterMm = input.diameterMm;
    } else {
      // Требуемая площадь F = L / (3600 * v)
      const idealArea = flowM3s / targetVelocityMs;
      // Идеальный диаметр D = sqrt(4 * F / pi) * 1000
      const idealDMm = Math.sqrt((4 * idealArea) / Math.PI) * 1000;
      // Подбираем ближайший стандартный
      diameterMm = STANDARD_ROUND_DIAMETERS_MM.reduce((prev, curr) =>
        Math.abs(curr - idealDMm) < Math.abs(prev - idealDMm) ? curr : prev
      );
    }
    areaM2 = (Math.PI * Math.pow(diameterMm / 1000, 2)) / 4;
    equivalentDiameterMm = diameterMm;
    recommendedStandardSize = `⌀${diameterMm} мм`;
  } else {
    // Прямоугольный воздуховод
    if (rectWidthMm && rectHeightMm) {
      widthMm = rectWidthMm;
      heightMm = rectHeightMm;
    } else {
      // Подбор по targetVelocity и соотношению сторон rectRatio (b = a / rectRatio)
      const idealArea = flowM3s / targetVelocityMs;
      // S = a * b = a^2 / ratio => a = sqrt(S * ratio)
      const idealWidthMm = Math.sqrt(idealArea * rectRatio) * 1000;
      const idealHeightMm = idealWidthMm / rectRatio;

      // Ищем ближайший стандартный прямоугольный размер
      let bestDiff = Infinity;
      let bestSize = STANDARD_RECT_SIZES_MM[0];

      for (const size of STANDARD_RECT_SIZES_MM) {
        const diff = Math.abs(size.width - idealWidthMm) + Math.abs(size.height - idealHeightMm);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestSize = size;
        }
      }
      widthMm = bestSize.width;
      heightMm = bestSize.height;
    }

    areaM2 = (widthMm / 1000) * (heightMm / 1000);
    // Эквивалентный по скорости диаметр: deqv = 2 * a * b / (a + b) (СП 60 п. 7.11.8)
    equivalentDiameterMm = Number(((2 * widthMm * heightMm) / (widthMm + heightMm)).toFixed(1));
    recommendedStandardSize = `${widthMm} × ${heightMm} мм`;
  }

  // Фактическая скорость: v = L / (3600 * F), м/с
  const actualVelocityMs = Number((flowM3s / areaM2).toFixed(2));

  // Число Рейнольдса: Re = v * deqv / nu
  const dEqvM = equivalentDiameterMm / 1000;
  const reynolds = Math.round((actualVelocityMs * dEqvM) / kinematicViscosityM2s);

  // Коэффициент гидравлического трения (формула Альтшуля по СП 60.13330 Приложение И):
  // lambda = 0.11 * (68/Re + k/d)^0.25
  const kM = roughnessMm / 1000;
  const frictionFactor = Number(
    (0.11 * Math.pow(68 / Math.max(reynolds, 1000) + kM / dEqvM, 0.25)).toFixed(4)
  );

  // Динамическое давление: Pдин = rho * v^2 / 2, Па
  const dynamicPressurePa = Number(((airDensityKgM3 * Math.pow(actualVelocityMs, 2)) / 2).toFixed(2));

  // Удельные потери на трение: R = (lambda / deqv) * Pдин, Па/м
  const frictionLossPaPerM = Number(((frictionFactor / dEqvM) * dynamicPressurePa).toFixed(2));

  // Общие потери на трение: dP_тр = R * L, Па
  const totalFrictionLossPa = Number((frictionLossPaPerM * lengthM).toFixed(1));

  // Местные сопротивления: Z = sum(zeta_i * count_i) * Pдин, Па
  let kmsTotalZeta = 0;
  for (const item of kmsList) {
    kmsTotalZeta += item.zeta * item.count;
  }
  kmsTotalZeta = Number(kmsTotalZeta.toFixed(2));
  const localLossPa = Number((kmsTotalZeta * dynamicPressurePa).toFixed(1));

  // Полное падение давления: dP = dP_тр + Z, Па
  const totalPressureLossPa = Number((totalFrictionLossPa + localLossPa).toFixed(1));

  return {
    shape,
    diameterMm,
    widthMm,
    heightMm,
    areaM2: Number(areaM2.toFixed(4)),
    actualVelocityMs,
    equivalentDiameterMm,
    reynolds,
    frictionFactor,
    frictionLossPaPerM,
    totalFrictionLossPa,
    dynamicPressurePa,
    kmsTotalZeta,
    localLossPa,
    totalPressureLossPa,
    airDensityKgM3,
    recommendedStandardSize,
    formulas: [
      {
        title: 'Фактическая скорость воздуха (v)',
        formulaStr: 'v = L / (3600 · F)',
        substitutionStr: `${airFlowM3h} / (3600 · ${areaM2.toFixed(4)})`,
        resultStr: `${actualVelocityMs} м/с ${actualVelocityMs > 6.5 ? '(Внимание: повышенная скорость / шум)' : '(В норме по СП 60)'}`,
        snipRef: 'СП 60.13330.2020 Приложение Ж'
      },
      {
        title: 'Эквивалентный диаметр (d_экв)',
        formulaStr: shape === 'round' ? 'd_экв = D' : 'd_экв = 2 · a · b / (a + b)',
        substitutionStr:
          shape === 'round'
            ? `${diameterMm} мм`
            : `2 · ${widthMm} · ${heightMm} / (${widthMm} + ${heightMm})`,
        resultStr: `${equivalentDiameterMm} мм`,
        snipRef: 'СП 60.13330.2020 п. 7.11.8'
      },
      {
        title: 'Коэффициент трения Альтшуля (λ)',
        formulaStr: 'λ = 0.11 · (68/Re + k/d_экв)^0.25',
        substitutionStr: `0.11 · (68/${reynolds} + ${(roughnessMm / 1000).toFixed(4)}/${(
          equivalentDiameterMm / 1000
        ).toFixed(3)})^0.25`,
        resultStr: `${frictionFactor}`,
        snipRef: 'СП 60.13330.2020 Приложение И.1'
      },
      {
        title: 'Суммарные потери давления (ΔP)',
        formulaStr: 'ΔP = R · l + Σζ · P_дин',
        substitutionStr: `${frictionLossPaPerM} · ${lengthM} + ${kmsTotalZeta} · ${dynamicPressurePa}`,
        resultStr: `${totalPressureLossPa} Па (Трение: ${totalFrictionLossPa} Па, КМС: ${localLossPa} Па)`,
        snipRef: 'СП 60.13330.2020 Формула (И.3)'
      }
    ]
  };
}
