/**
 * Модуль расчета чиллерных систем и подбора бака-аккумулятора (буферной емкости)
 * СП 60.13330.2020 «Отопление, вентиляция и кондиционирование воздуха» (Раздел 9)
 * Рекомендации Eurovent / Daikin / Carrier / Trane по защите компрессоров от тактования
 */

export interface CoolingZone {
  id: string;
  name: string;
  heatLoadKw: number; // Теплоизбытки (кВт)
}

export type CoolantType = 'water' | 'ethylene_20' | 'ethylene_30' | 'ethylene_40' | 'propylene_30' | 'propylene_40';

export interface CoolantProperties {
  name: string;
  density: number; // кг/м³ (при ~10°C)
  specificHeat: number; // кДж/(кг·°C)
  freezingPoint: number; // °C
}

export const COOLANT_DATABASE: Record<CoolantType, CoolantProperties> = {
  water: {
    name: 'Вода (100%)',
    density: 999.7,
    specificHeat: 4.186,
    freezingPoint: 0
  },
  ethylene_20: {
    name: 'Этиленгликоль 20% (водный р-р)',
    density: 1028,
    specificHeat: 3.98,
    freezingPoint: -8.5
  },
  ethylene_30: {
    name: 'Этиленгликоль 30% (водный р-р)',
    density: 1045,
    specificHeat: 3.82,
    freezingPoint: -15
  },
  ethylene_40: {
    name: 'Этиленгликоль 40% (водный р-р)',
    density: 1060,
    specificHeat: 3.65,
    freezingPoint: -24
  },
  propylene_30: {
    name: 'Пропиленгликоль 30% (пищевой р-р)',
    density: 1032,
    specificHeat: 3.91,
    freezingPoint: -13
  },
  propylene_40: {
    name: 'Пропиленгликоль 40% (пищевой р-р)',
    density: 1042,
    specificHeat: 3.75,
    freezingPoint: -21
  }
};

export interface ChillerInput {
  zones: CoolingZone[];
  simultaneityFactor: number; // Коэффициент одновременности k_одн (0.7 - 1.0)
  safetyMarginFactor: number; // Коэффициент запаса / потерь в трассах (обычно 1.05 - 1.10)
  coolantType: CoolantType;
  tempSupply: number; // Температура подачи хладоносителя (°C, обычно 7)
  tempReturn: number; // Температура обратки хладоносителя (°C, обычно 12)
  minUnloadingStepPercent: number; // Минимальная ступень регулирования компрессора (12.5%, 25%, 33%, 50%)
  minCompressorRunTimeSec: number; // Минимальное время непрерывной работы/паузы компрессора τ_min (сек, станд. 300-360с)
  allowedTempDifferential: number; // Допустимый дифференциал включения/выключения ΔT_доп (°C, обычно 1.5 - 2.0)
  pipeNetworkVolumeLiters: number; // Суммарный объем хладоносителя в трубах и теплообменниках фанкойлов (л)
}

export interface ChillerResult {
  totalRawLoadKw: number; // Сумма номинальных нагрузок зон (кВт)
  designCoolingLoadKw: number; // Расчетная требуемая мощность чиллера с учетом k_одн и запаса (кВт)
  coolantDeltaT: number; // Перепад температур хладоносителя ΔT (°C)
  coolantFlowRateM3h: number; // Расход хладоносителя (м³/ч)
  coolantFlowRateLps: number; // Расход хладоносителя (л/с)
  coolantProps: CoolantProperties;
  minStepLoadKw: number; // Мощность минимальной ступени чиллера Q_step (кВт)
  minRequiredSystemVolumeLiters: number; // Требуемый минимальный объем системы для исключения тактования (л)
  bufferTankVolumeLiters: number; // Расчетный объем бака-аккумулятора (л)
  recommendedNominalTankLiters: number; // Рекомендуемый стандартный типоразмер бака (л)
  specificVolumeLitersPerKw: number; // Удельный объем системы (л/кВт)
  steps: string[];
}

/**
 * Стандартные типоразмеры буферных баков (л)
 */
const STANDARD_BUFFER_TANK_SIZES = [100, 200, 300, 500, 800, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 8000, 10000];

export function calculateChillerAndBufferTank(input: ChillerInput): ChillerResult {
  const steps: string[] = [];

  // 1. Суммирование нагрузок зон
  const totalRawLoadKw = input.zones.reduce((sum, z) => sum + Math.max(0, z.heatLoadKw), 0);
  steps.push(`1. Суммарная нагрузка зон: ΣQ_зоны = ${totalRawLoadKw.toFixed(1)} кВт (по ${input.zones.length} потребителям).`);

  // 2. Расчетная холодопроизводительность
  const designCoolingLoadKw = totalRawLoadKw * input.simultaneityFactor * input.safetyMarginFactor;
  steps.push(
    `2. Расчетная производительность чиллера: Q_расч = ${totalRawLoadKw.toFixed(1)} × ${input.simultaneityFactor.toFixed(2)} (k_одн) × ${input.safetyMarginFactor.toFixed(2)} (k_зап) = ${designCoolingLoadKw.toFixed(2)} кВт.`
  );

  // 3. Расход хладоносителя
  const coolantProps = COOLANT_DATABASE[input.coolantType] || COOLANT_DATABASE.water;
  const coolantDeltaT = Math.max(1.0, input.tempReturn - input.tempSupply);
  
  // G = Q / (c_p * rho * deltaT) в м³/с -> * 3600 в м³/ч
  // Q в кВт = кДж/с, c_p в кДж/(кг·°C), rho в кг/м³
  const coolantFlowRateM3h = (designCoolingLoadKw * 3600) / (coolantProps.specificHeat * coolantProps.density * coolantDeltaT);
  const coolantFlowRateLps = coolantFlowRateM3h / 3.6;

  steps.push(
    `3. Параметры хладоносителя [${coolantProps.name}]: ρ = ${coolantProps.density} кг/м³, c_p = ${coolantProps.specificHeat} кДж/(кг·°C), ΔT = ${input.tempReturn} - ${input.tempSupply} = ${coolantDeltaT.toFixed(1)} °C.`
  );
  steps.push(
    `4. Расход хладоносителя: G = (Q × 3600) / (c_p × ρ × ΔT) = (${designCoolingLoadKw.toFixed(1)} × 3600) / (${coolantProps.specificHeat} × ${coolantProps.density} × ${coolantDeltaT.toFixed(1)}) = ${coolantFlowRateM3h.toFixed(2)} м³/ч (${coolantFlowRateLps.toFixed(2)} л/с).`
  );

  // 4. Расчет объема бака-аккумулятора против тактования компрессора
  // Q_step = designCoolingLoadKw * (minUnloadingStepPercent / 100)
  const minStepLoadKw = designCoolingLoadKw * (Math.max(5, Math.min(100, input.minUnloadingStepPercent)) / 100);
  
  // Минимальный объем жидкости в контуре V_min = (Q_step * tau_min) / (c_p * rho * deltaT_доп) в м³ -> * 1000 в литрах
  const minRequiredSystemVolumeLiters = ((minStepLoadKw * input.minCompressorRunTimeSec) / (coolantProps.specificHeat * coolantProps.density * Math.max(0.5, input.allowedTempDifferential))) * 1000;
  
  const bufferTankVolumeLiters = Math.max(0, minRequiredSystemVolumeLiters - Math.max(0, input.pipeNetworkVolumeLiters));

  // Подбор стандартного типоразмера бака
  const recommendedNominalTankLiters = STANDARD_BUFFER_TANK_SIZES.find(size => size >= bufferTankVolumeLiters) || Math.ceil(bufferTankVolumeLiters / 500) * 500;

  const totalEffectiveSystemVolume = Math.max(0, input.pipeNetworkVolumeLiters) + bufferTankVolumeLiters;
  const specificVolumeLitersPerKw = designCoolingLoadKw > 0 ? totalEffectiveSystemVolume / designCoolingLoadKw : 0;

  steps.push(
    `5. Мощность минимальной ступени компрессора: Q_min = ${designCoolingLoadKw.toFixed(1)} × ${input.minUnloadingStepPercent}% = ${minStepLoadKw.toFixed(2)} кВт.`
  );
  steps.push(
    `6. Минимальный объем системы против тактования (τ_min = ${input.minCompressorRunTimeSec} с, ΔT_доп = ${input.allowedTempDifferential} °C): V_сист_min = (${minStepLoadKw.toFixed(2)} × ${input.minCompressorRunTimeSec}) / (${coolantProps.specificHeat} × ${coolantProps.density} × ${input.allowedTempDifferential}) × 1000 = ${minRequiredSystemVolumeLiters.toFixed(0)} л.`
  );
  steps.push(
    `7. Расчетный объем бака-аккумулятора: V_бак = V_сист_min - V_сети = ${minRequiredSystemVolumeLiters.toFixed(0)} - ${input.pipeNetworkVolumeLiters} = ${bufferTankVolumeLiters.toFixed(0)} л.`
  );
  steps.push(
    `8. Рекомендуемый стандартный бак: ${recommendedNominalTankLiters} л (удельный объем контура: ${specificVolumeLitersPerKw.toFixed(1)} л/кВт, норма: 10–25 л/кВт).`
  );

  return {
    totalRawLoadKw,
    designCoolingLoadKw,
    coolantDeltaT,
    coolantFlowRateM3h,
    coolantFlowRateLps,
    coolantProps,
    minStepLoadKw,
    minRequiredSystemVolumeLiters,
    bufferTankVolumeLiters,
    recommendedNominalTankLiters,
    specificVolumeLitersPerKw,
    steps
  };
}
