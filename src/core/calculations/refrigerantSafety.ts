/**
 * Модуль расчета безопасности при утечке хладагента и аварийной вентиляции
 * СП 60.13330.2020 (п. 9.14, 9.15), ГОСТ EN 378-1,2,3,4 «Системы холодильные и тепловые насосы. Требования безопасности»
 * ISO 5149 «Refrigerating systems and heat pumps — Safety and environmental requirements»
 */

import { RefrigerantType, REFRIGERANT_DATABASE, RefrigerantInfo } from './vrfPiping';

export interface RoomSafetyInput {
  roomId: string;
  roomName: string;
  roomAreaM2: number;
  roomHeightM: number;
  indoorUnitCapacityKw: number;
}

export interface RefrigerantSafetyInput {
  refrigerant: RefrigerantType;
  totalSystemChargeKg: number; // Полная масса хладагента в контуре (кг)
  rooms: RoomSafetyInput[];
  emergencyAirChangeRate: number; // Кратность аварийной вентиляции (по норме не менее 8...12 1/ч)
}

export interface RoomSafetyCheckResult {
  roomId: string;
  roomName: string;
  roomAreaM2: number;
  roomHeightM: number;
  roomVolumeM3: number;
  concentrationKgM3: number; // Фактическая концентрация фреона при полной утечке (кг/м³)
  limitConcentrationKgM3: number; // ПДК (кг/м³)
  percentOfLimit: number; // % от ПДК
  isSafe: boolean; // true если концентрация <= ПДК
  emergencyExhaustFlowRateM3h: number; // Требуемый расход аварийной вытяжки для данного помещения (м³/ч)
}

export interface RefrigerantSafetyResult {
  refrigerant: RefrigerantInfo;
  totalSystemChargeKg: number;
  criticalRoom: RoomSafetyCheckResult; // Помещение с наименьшим объемом / максимальной опасностью
  roomResults: RoomSafetyCheckResult[];
  overallPassed: boolean; // true если во всех помещениях концентрация безопасна
  emergencyVentilationRequired: boolean; // true если хотя бы в одном помещении превышен лимит
  safetyRecommendations: string[];
  steps: string[];
}

export function calculateRefrigerantSafety(input: RefrigerantSafetyInput): RefrigerantSafetyResult {
  const steps: string[] = [];
  const refInfo = REFRIGERANT_DATABASE[input.refrigerant] || REFRIGERANT_DATABASE.R410A;

  steps.push(
    `1. Параметры хладагента ${refInfo.name}: Класс безопасности по ISO 817 / ГОСТ EN 378: [${refInfo.chemicalClass}], Предельная допустимая концентрация (ПДК) = ${refInfo.limitConcentrationKgM3} кг/м³. Полная масса заправки контура M_общ = ${input.totalSystemChargeKg.toFixed(2)} кг.`
  );

  const roomResults: RoomSafetyCheckResult[] = [];

  input.rooms.forEach((room) => {
    const volume = Math.max(1, room.roomAreaM2 * room.roomHeightM);
    // Концентрация при полной мгновенной утечке всей заправки VRF контура: C = M_общ / V_пом (кг/м³)
    const concentration = input.totalSystemChargeKg / volume;
    const percentOfLimit = (concentration / refInfo.limitConcentrationKgM3) * 100;
    const isSafe = concentration <= refInfo.limitConcentrationKgM3;

    // Расход аварийной вытяжной вентиляции по СП 60.13330 (не менее 8-12 крат/ч):
    const emergencyAirChange = Math.max(8, input.emergencyAirChangeRate || 8);
    const emergencyExhaustFlowRateM3h = volume * emergencyAirChange;

    roomResults.push({
      roomId: room.roomId,
      roomName: room.roomName || 'Помещение',
      roomAreaM2: room.roomAreaM2,
      roomHeightM: room.roomHeightM,
      roomVolumeM3: volume,
      concentrationKgM3: concentration,
      limitConcentrationKgM3: refInfo.limitConcentrationKgM3,
      percentOfLimit,
      isSafe,
      emergencyExhaustFlowRateM3h
    });
  });

  // Находим критическое помещение (с максимальной концентрацией / наименьшим объемом)
  let criticalRoom = roomResults[0];
  roomResults.forEach(r => {
    if (r.concentrationKgM3 > criticalRoom.concentrationKgM3) {
      criticalRoom = r;
    }
  });

  const overallPassed = roomResults.every(r => r.isSafe);
  const emergencyVentilationRequired = !overallPassed;

  steps.push(
    `2. Критическое помещение по наименьшему объему: «${criticalRoom.roomName}» (V = ${criticalRoom.roomVolumeM3.toFixed(1)} м³).`
  );
  steps.push(
    `3. Расчетная концентрация при аварийной утечке: C = ${input.totalSystemChargeKg.toFixed(2)} кг / ${criticalRoom.roomVolumeM3.toFixed(1)} м³ = ${criticalRoom.concentrationKgM3.toFixed(4)} кг/м³ (${criticalRoom.percentOfLimit.toFixed(1)}% от ПДК ${refInfo.limitConcentrationKgM3} кг/м³).`
  );
  steps.push(
    `4. Статус безопасности: ${overallPassed ? '✅ СООТВЕТСТВУЕТ НОРМЕ (Концентрация ниже ПДК во всех помещениях).' : '⚠️ ПРЕВЫШЕНИЕ ПДК! Требуется аварийная защита по СП 60.13330.'}`
  );

  const safetyRecommendations: string[] = [];

  if (overallPassed) {
    safetyRecommendations.push('Концентрация хладагента безопасна для людей. Установка аварийной вентиляции не требуется.');
  } else {
    safetyRecommendations.push(
      `Обязательно предусмотреть аварийную механическую вытяжную вентиляцию с расходом не менее ${criticalRoom.emergencyExhaustFlowRateM3h.toFixed(0)} м³/ч (кратность ${Math.max(8, input.emergencyAirChangeRate || 8)} 1/ч).`
    );
    safetyRecommendations.push(
      'Вытяжные решетки аварийной вентиляции размещать в нижней зоне (на высоте 0.2–0.3 м от пола), так как фреон тяжелее воздуха.'
    );
    safetyRecommendations.push(
      'Установить стационарные оптико-акустические датчики утечки фреона с автоматическим перекрытием электромагнитных отсечных клапанов на магистрали.'
    );
    if (refInfo.type === 'R32') {
      safetyRecommendations.push(
        'Для хладагента R32 (класс A2L) исключить источники открытого огня и искрообразования, использовать взрывозащищенные вентиляторы.'
      );
    }
  }

  return {
    refrigerant: refInfo,
    totalSystemChargeKg: input.totalSystemChargeKg,
    criticalRoom,
    roomResults,
    overallPassed,
    emergencyVentilationRequired,
    safetyRecommendations,
    steps
  };
}
