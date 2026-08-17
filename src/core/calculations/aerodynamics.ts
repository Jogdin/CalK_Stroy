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
    rectRatio = 1.5,
    diameterMm: inputDiameterMm,
    widthMm: inputWidthMm,
    heightMm: inputHeightMm,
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
    if (inputDiameterMm) {
      diameterMm = inputDiameterMm;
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
    areaM2 = Number(((Math.PI * Math.pow(diameterMm / 1000, 2)) / 4).toFixed(4));
    equivalentDiameterMm = diameterMm;
    recommendedStandardSize = `⌀${diameterMm} мм (СП 60 Табл. К.1)`;
  } else {
    // Прямоугольный воздуховод
    if (inputWidthMm && inputHeightMm) {
      widthMm = inputWidthMm;
      heightMm = inputHeightMm;
    } else {
      // Подбор по targetVelocity и соотношению сторон rectRatio
      const idealArea = flowM3s / targetVelocityMs;
      const idealWidthMm = Math.sqrt(idealArea * rectRatio) * 1000;
      const idealHeightMm = idealWidthMm / rectRatio;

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

    areaM2 = Number(((widthMm / 1000) * (heightMm / 1000)).toFixed(4));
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

  // Местные сопротивления КМС: Z = sum(zeta) * Pдин, Па
  const kmsTotalZeta = Number(kmsList.reduce((sum, item) => sum + item.zeta * item.count, 0).toFixed(2));
  const localLossPa = Number((kmsTotalZeta * dynamicPressurePa).toFixed(1));

  // Полные потери давления в воздуховоде: dP_полн = dP_тр + Z, Па
  const totalPressureLossPa = Number((totalFrictionLossPa + localLossPa).toFixed(1));

  const formulas = [
    {
      title: 'Площадь сечения воздуховода (F)',
      formulaStr: shape === 'round' ? 'F = π · D² / 4' : 'F = A · B',
      substitutionStr: shape === 'round' ? `π · (${diameterMm}/1000)² / 4` : `(${widthMm}/1000) · (${heightMm}/1000)`,
      resultStr: `${areaM2} м²`,
      snipRef: 'СП 60.13330.2020 Приложение К'
    },
    {
      title: 'Фактическая скорость воздуха в сечении (v)',
      formulaStr: 'v = L / (3600 · F)',
      substitutionStr: `${airFlowM3h} / (3600 · ${areaM2})`,
      resultStr: `${actualVelocityMs} м/с`,
      snipRef: 'СП 60.13330.2020 п. 7.11.8'
    },
    {
      title: 'Коэффициент трения по формуле Альтшуля (λ)',
      formulaStr: 'λ = 0.11 · (68/Re + k/d_экв)^0.25',
      substitutionStr: `0.11 · (68/${reynolds} + ${roughnessMm}/${equivalentDiameterMm})^0.25`,
      resultStr: `${frictionFactor}`,
      snipRef: 'СП 60.13330.2020 п. И.1'
    },
    {
      title: 'Динамическое давление воздуха (P_дин)',
      formulaStr: 'P_дин = ρ · v² / 2',
      substitutionStr: `${airDensityKgM3} · ${actualVelocityMs}² / 2`,
      resultStr: `${dynamicPressurePa} Па`,
      snipRef: 'СП 60.13330.2020 п. И.2'
    },
    {
      title: 'Потери давления на трение по длине (ΔP_тр)',
      formulaStr: 'ΔP_тр = (λ / d_экв) · P_дин · L = R · L',
      substitutionStr: `${frictionLossPaPerM} Па/м · ${lengthM} м`,
      resultStr: `${totalFrictionLossPa} Па`,
      snipRef: 'СП 60.13330.2020 п. И.3'
    },
    {
      title: 'Потери давления в местных сопротивлениях (Z)',
      formulaStr: 'Z = Σζ · P_дин',
      substitutionStr: `${kmsTotalZeta} · ${dynamicPressurePa}`,
      resultStr: `${localLossPa} Па`,
      snipRef: 'СП 60.13330.2020 п. И.4'
    },
    {
      title: 'Полные потери давления на участке (ΔP_полн)',
      formulaStr: 'ΔP_полн = ΔP_тр + Z',
      substitutionStr: `${totalFrictionLossPa} + ${localLossPa}`,
      resultStr: `${totalPressureLossPa} Па`,
      snipRef: 'СП 60.13330.2020 п. И.5'
    }
  ];

  return {
    shape,
    diameterMm,
    widthMm,
    heightMm,
    equivalentDiameterMm,
    areaM2,
    actualVelocityMs,
    reynoldsNumber: reynolds,
    frictionFactor,
    dynamicPressurePa,
    frictionLossPaPerM,
    totalFrictionLossPa,
    kmsTotalZeta,
    localLossPa,
    totalPressureLossPa,
    airDensityKgM3,
    recommendedStandardSize,
    formulas
  };
}
