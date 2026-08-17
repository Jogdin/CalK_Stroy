import { GroundFloorZonesInput, GroundFloorZonesResult, GroundZoneDetail } from '../types';

/**
 * Расчет теплопотерь через полы по грунту и стены в грунте по 4 зонам (СП 60.13330.2020 Приложение Е)
 * 
 * Зоны:
 * 1. Зона I (0 - 2 м от наружной границы): R1 = 2.1 м²·°C/Вт
 * 2. Зона II (2 - 4 м): R2 = 4.3 м²·°C/Вт
 * 3. Зона III (4 - 6 м): R3 = 8.6 м²·°C/Вт
 * 4. Зона IV (> 6 м, оставшаяся часть): R4 = 14.2 м²·°C/Вт
 */
export function calculateGroundFloorZones(input: GroundFloorZonesInput): GroundFloorZonesResult {
  const {
    lengthM,
    widthM,
    wallDepthInGroundM = 0,
    isInsulated = false,
    insulationThicknessMm = 50,
    insulationLambda = 0.038,
    isOnJoists = false,
    tIntC,
    tExtC
  } = input;

  const deltaT = tIntC - tExtC;
  const floorAreaM2 = Number((lengthM * widthM).toFixed(2));
  const perimeterM = Number((2 * (lengthM + widthM)).toFixed(2));
  const wallInGroundAreaM2 = Number((perimeterM * wallDepthInGroundM).toFixed(2));
  const totalEnvelopeAreaM2 = Number((floorAreaM2 + wallInGroundAreaM2).toFixed(2));

  // Сопротивление слоя утепления
  let rInsulation = 0;
  if (isInsulated && insulationThicknessMm > 0 && insulationLambda > 0) {
    rInsulation = Number(((insulationThicknessMm / 1000) / insulationLambda).toFixed(3));
  }

  // Базовые сопротивления неутепленных зон (СП 60.13330.2020 Таблица Е.1)
  const baseR = [2.1, 4.3, 8.6, 14.2];
  const joistFactor = isOnJoists ? 1.18 : 1.0;

  // Расчет площадей стен и пола по 4 зонам
  // Зоны отсчитываются от планировочной отметки земли вниз по стене (шаг 2 м), затем переходят на пол
  const zoneWidth = 2.0;

  // Вспомогательная функция для площади пола на расстоянии от внешнего периметра
  const getFloorInnerArea = (distM: number): number => {
    const effL = Math.max(0, lengthM - 2 * distM);
    const effW = Math.max(0, widthM - 2 * distM);
    return effL * effW;
  };

  const zones: GroundZoneDetail[] = [];

  for (let i = 0; i < 4; i++) {
    const zStart = i * zoneWidth;
    const zEnd = (i + 1) * zoneWidth;
    const zoneIdx = (i + 1) as 1 | 2 | 3 | 4;

    let wallArea = 0;
    let floorArea = 0;

    if (wallDepthInGroundM > 0) {
      // Стена заглублена
      if (wallDepthInGroundM >= zEnd) {
        // Вся зона занята стеной
        wallArea = perimeterM * (zEnd - zStart);
        floorArea = 0;
      } else if (wallDepthInGroundM > zStart && wallDepthInGroundM < zEnd) {
        // Часть зоны на стене, остаток переходит на пол
        wallArea = perimeterM * (wallDepthInGroundM - zStart);
        const floorDistStart = 0;
        const floorDistEnd = zEnd - wallDepthInGroundM;
        floorArea = getFloorInnerArea(floorDistStart) - getFloorInnerArea(floorDistEnd);
      } else {
        // Вся зона на полу
        const floorDistStart = zStart - wallDepthInGroundM;
        const floorDistEnd = i === 3 ? Math.max(lengthM, widthM) : (zEnd - wallDepthInGroundM);
        floorArea = getFloorInnerArea(floorDistStart) - (i === 3 ? 0 : getFloorInnerArea(floorDistEnd));
      }
    } else {
      // Пол на грунте без заглубления стен
      wallArea = 0;
      if (i < 3) {
        floorArea = getFloorInnerArea(zStart) - getFloorInnerArea(zEnd);
      } else {
        floorArea = getFloorInnerArea(zStart);
      }
    }

    wallArea = Number(Math.max(0, wallArea).toFixed(2));
    floorArea = Number(Math.max(0, floorArea).toFixed(2));
    const totalZoneArea = Number((wallArea + floorArea).toFixed(2));

    const rUninsulated = baseR[i];
    let rActual = rUninsulated + rInsulation;
    if (isOnJoists) {
      rActual = Number((rActual * joistFactor).toFixed(3));
    } else {
      rActual = Number(rActual.toFixed(3));
    }

    const heatLossWatts = totalZoneArea > 0 ? Number(((totalZoneArea * deltaT) / rActual).toFixed(1)) : 0;

    const zoneNames = [
      'Зона I (0 - 2 м от наружного контура)',
      'Зона II (2 - 4 м от наружного контура)',
      'Зона III (4 - 6 м от наружного контура)',
      'Зона IV (внутренняя часть > 6 м)'
    ];

    const zoneRanges = ['0 — 2 м', '2 — 4 м', '4 — 6 м', '> 6 м'];

    zones.push({
      zoneIndex: zoneIdx,
      zoneName: zoneNames[i],
      zoneRangeM: zoneRanges[i],
      rUninsulated,
      rActual,
      wallAreaM2: wallArea,
      floorAreaM2: floorArea,
      totalAreaM2: totalZoneArea,
      heatLossWatts,
      heatLossPercent: 0 // рассчитаем после суммы
    });
  }

  const totalHeatLossWatts = Number(zones.reduce((sum, z) => sum + z.heatLossWatts, 0).toFixed(1));
  const totalHeatLossKW = Number((totalHeatLossWatts / 1000).toFixed(2));
  const specificHeatLossWPerM2 = floorAreaM2 > 0 ? Number((totalHeatLossWatts / floorAreaM2).toFixed(1)) : 0;

  // Проценты по зонам
  zones.forEach((z) => {
    z.heatLossPercent = totalHeatLossWatts > 0 ? Number(((z.heatLossWatts / totalHeatLossWatts) * 100).toFixed(1)) : 0;
  });

  const formulas = [
    {
      title: 'Термическое сопротивление утепленного пола/стены зоны i',
      formulaStr: 'R_{h,i} = (R_{c,i} + \\sum \\frac{\\delta_{ут}}{\\lambda_{ут}}) \\cdot k_{лаг}',
      substitutionStr: `R_{h,1} = (${baseR[0]} + ${rInsulation}) ${isOnJoists ? '× 1.18' : ''} = ${zones[0].rActual} м²·°C/Вт`,
      resultStr: `R₁=${zones[0].rActual}, R₂=${zones[1].rActual}, R₃=${zones[2].rActual}, R₄=${zones[3].rActual} м²·°C/Вт`,
      snipRef: 'СП 60.13330.2020 Приложение Е'
    },
    {
      title: 'Теплопотери через зоны полов и стен в грунте',
      formulaStr: 'Q_{пол} = \\sum_{i=1}^4 \\frac{A_i \\cdot (t_в - t_н)}{R_{h,i}}',
      substitutionStr: `Q = ${zones.map((z) => `(${z.totalAreaM2}×${deltaT}/${z.rActual})`).join(' + ')}`,
      resultStr: `${totalHeatLossWatts} Вт (${totalHeatLossKW} кВт)`,
      snipRef: 'СП 60.13330.2020 п. Е.2'
    },
    {
      title: 'Удельные теплопотери пола по грунту на 1 м²',
      formulaStr: 'q_{уд} = \\frac{Q_{пол}}{F_{пол}}',
      substitutionStr: `q_{уд} = ${totalHeatLossWatts} / ${floorAreaM2}`,
      resultStr: `${specificHeatLossWPerM2} Вт/м²`,
      snipRef: 'СП 50.13330.2024'
    }
  ];

  return {
    lengthM,
    widthM,
    wallDepthInGroundM,
    totalEnvelopeAreaM2,
    wallInGroundAreaM2,
    floorAreaM2,
    rInsulation,
    zones,
    totalHeatLossWatts,
    totalHeatLossKW,
    specificHeatLossWPerM2,
    formulas
  };
}
