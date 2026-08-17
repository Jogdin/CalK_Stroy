import { SmokeCompensationInput, SmokeCompensationResult } from '../types';

/**
 * Расчет параметров систем приточной компенсации дымоудаления
 * согласно СП 7.13130.2013 Изм. 4 (п. 7.14, 8.8) и рекомендациям ВНИИПО.
 * Ограничение скорости истечения в нижней незадымляемой зоне (v <= 1.0 м/с, макс 1.5 м/с)
 * для исключения завихрения и опускания дымового слоя.
 */
export function calculateSmokeCompensation(input: SmokeCompensationInput): SmokeCompensationResult {
  const {
    smokeExhaustVolumeM3h,
    smokeExhaustMassKgS: userSmokeMassKgS,
    smokeTempC = 300,
    outsideTempC = -20,
    compensationSupplyType,
    imbalanceFactor = 0.80, // СП 7 допускает 70-100% (нормативно ~75-85%)
    maxAirVelocityMs: userMaxVelocity,
    grilleEffectiveAreaCoeff = 0.70, // живое сечение решетки ~70%
    openingsCount = 2
  } = input;

  // 1. Плотность наружного (приточного) воздуха и дымовых газов
  const outsideAirDensityKgM3 = Number((353 / (273.15 + outsideTempC)).toFixed(3));
  const smokeDensityKgM3 = Number((353 / (273.15 + smokeTempC)).toFixed(3));

  // Массовый расход удаляемого дыма
  const smokeMassFlowKgS = userSmokeMassKgS && userSmokeMassKgS > 0
    ? userSmokeMassKgS
    : Number(((smokeExhaustVolumeM3h / 3600) * smokeDensityKgM3).toFixed(2));

  // 2. Расчет массового и объемного расхода компенсирующего воздуха
  // СП 7.13130 п. 8.8: G_comp = k_imbal * G_sm
  const effectiveImbalanceFactor = Math.min(1.0, Math.max(0.6, imbalanceFactor));
  const compensationMassFlowKgS = Number((smokeMassFlowKgS * effectiveImbalanceFactor).toFixed(2));
  
  // Объемный расход при наружной температуре воздуха
  const compensationVolumeFlowM3h = Math.round((compensationMassFlowKgS * 3600) / outsideAirDensityKgM3);
  const imbalancePercent = Math.round((1 - effectiveImbalanceFactor) * 100);

  // 3. Нормируемая скорость истечения в нижней незадымляемой зоне (СП 7 п. 8.8)
  // v_доп <= 1.0 м/с (для решеток в нижней зоне) во избежание вихревого срыва дыма
  const maxAllowedVelocityMs = userMaxVelocity && userMaxVelocity > 0 ? userMaxVelocity : 1.0;
  const designVelocityMs = maxAllowedVelocityMs;
  const isVelocitySafe = designVelocityMs <= 1.0;

  // 4. Требуемая площадь живого и габаритного сечения приточных проемов
  // F_своб = L_comp / (3600 * v_доп)
  const totalRequiredFreeAreaM2 = Number(((compensationVolumeFlowM3h / 3600) / designVelocityMs).toFixed(2));
  const totalRequiredGrossAreaM2 = Number((totalRequiredFreeAreaM2 / Math.max(0.3, grilleEffectiveAreaCoeff)).toFixed(2));

  const effectiveOpeningsCount = Math.max(1, openingsCount);
  const areaPerOpeningM2 = Number((totalRequiredGrossAreaM2 / effectiveOpeningsCount).toFixed(2));

  // 5. Оценка перепада разрежения в помещении (СП 7 п. 7.14 / 8.8)
  // Разрежение ΔP_вак = xi * (rho * v² / 2) при естественном подсосе или дисбалансе
  const pressureDeficitPa = Math.round(1.5 * (outsideAirDensityKgM3 * Math.pow(designVelocityMs, 2) / 2) * (1 / Math.max(0.1, effectiveImbalanceFactor)));
  const isPressureDeficitSafe = pressureDeficitPa <= 50; // не более 50 Па (чтобы не блокировало открытие эвакуационных дверей)

  const formulas = [
    {
      title: 'Массовый расход компенсирующего притока (G_комп)',
      formulaStr: 'G_комп = k_дисб · G_дым',
      substitutionStr: `${effectiveImbalanceFactor.toFixed(2)} · ${smokeMassFlowKgS} кг/с`,
      resultStr: `${compensationMassFlowKgS} кг/с (Дисбаланс ${imbalancePercent}% естественный подсос)`,
      snipRef: 'СП 7.13130.2013 п. 8.8'
    },
    {
      title: 'Объемный расход приточного воздуха компенсации (L_комп)',
      formulaStr: 'L_комп = 3600 · G_комп / ρ_нар',
      substitutionStr: `3600 · ${compensationMassFlowKgS} / ${outsideAirDensityKgM3}`,
      resultStr: `${compensationVolumeFlowM3h} м³/ч (при t_нар = ${outsideTempC} °C, ρ_нар = ${outsideAirDensityKgM3} кг/м³)`,
      snipRef: 'СП 7.13130.2013 п. 8.8'
    },
    {
      title: 'Свободное живое сечение приточных проемов (F_своб)',
      formulaStr: 'F_своб = (L_комп / 3600) / v_доп',
      substitutionStr: `(${compensationVolumeFlowM3h} / 3600) / ${designVelocityMs} м/с`,
      resultStr: `${totalRequiredFreeAreaM2} м² (Норма СП 7: v ≤ 1.0 м/с для защиты от вихревого срыва дыма)`,
      snipRef: 'СП 7.13130.2013 п. 8.8'
    },
    {
      title: 'Габаритная площадь решеток/клапанов компенсации (F_габ)',
      formulaStr: 'F_габ = F_своб / k_ж.с.',
      substitutionStr: `${totalRequiredFreeAreaM2} / ${grilleEffectiveAreaCoeff}`,
      resultStr: `${totalRequiredGrossAreaM2} м² (на ${effectiveOpeningsCount} шт. по ${areaPerOpeningM2} м²)`,
      snipRef: 'СП 7.13130.2013 п. 8.8'
    },
    {
      title: 'Проверка разрежения в защищаемом помещении (ΔP_разр)',
      formulaStr: 'ΔP_разр ≤ 50 Па (критерий свободного открывания эвакуационных дверей)',
      substitutionStr: `ΔP = ${pressureDeficitPa} Па`,
      resultStr: `${pressureDeficitPa} Па (${isPressureDeficitSafe ? 'В НОРМЕ: ≤ 50 Па' : 'ПРЕВЫШЕНИЕ: Риск заклинивания дверей'})`,
      snipRef: 'СП 7.13130.2013 п. 7.16'
    }
  ];

  return {
    smokeMassFlowKgS,
    compensationMassFlowKgS,
    compensationVolumeFlowM3h,
    outsideAirDensityKgM3,
    imbalancePercent,
    maxAllowedVelocityMs,
    designVelocityMs,
    isVelocitySafe,
    totalRequiredFreeAreaM2,
    totalRequiredGrossAreaM2,
    areaPerOpeningM2,
    openingsCount: effectiveOpeningsCount,
    pressureDeficitPa,
    isPressureDeficitSafe,
    formulas
  };
}
