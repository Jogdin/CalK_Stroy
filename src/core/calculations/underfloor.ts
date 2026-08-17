import { UnderfloorInput, UnderfloorResult } from '../types';

export function calcUnderfloor(input: UnderfloorInput): UnderfloorResult {
  const {
    roomAreaM2,
    heatRequirementWatts,
    pipeStepMm,
    floorCovering,
    pipeDiameterMm,
    tempSupplyC = 40,
    tempReturnC = 35,
    tAirRoomC = 20,
    isBorderZone = false
  } = input;

  const specificHeatDemandWPerM2 = Number((heatRequirementWatts / roomAreaM2).toFixed(1));

  // Тепловое сопротивление покрытия пола (м²·°C)/Вт:
  const coveringRMap = {
    tiles: 0.015, // Керамическая плитка
    laminate: 0.07, // Ламинат под теплый пол
    parquet: 0.12, // Паркетная доска
    carpet: 0.15 // Ковролин
  };
  const rCovering = coveringRMap[floorCovering] || 0.05;

  // Средняя температура теплоносителя:
  const tMeanWater = (tempSupplyC + tempReturnC) / 2;
  const deltaTWaterAir = tMeanWater - tAirRoomC;

  // Коэффициент теплопередачи теплого пола k_floor (Вт/(м²·°C)) в зависимости от шага трубы и покрытия:
  // Приближение по EN 1264 / СП 60:
  const stepFactor = 200 / pipeStepMm; // базовый шаг 200мм
  const baseK = 6.2 * Math.pow(stepFactor, 0.4);
  const kFloor = baseK / (1 + baseK * rCovering);

  // Фактический теплосъем с 1 м²:
  const actualHeatOutputWPerM2 = Number((kFloor * deltaTWaterAir).toFixed(1));
  const totalHeatOutputWatts = Math.round(actualHeatOutputWPerM2 * roomAreaM2);

  // Температура поверхности пола: t_пов = t_возд + q / alpha_floor
  // alpha_floor ~ 10.8 Вт/(м²·°C) (СП 60)
  const alphaFloor = 10.8;
  const surfaceTemperatureC = Number((tAirRoomC + actualHeatOutputWPerM2 / alphaFloor).toFixed(1));

  // Нормируемые пределы по СП 60.13330.2020 п. 6.4.8:
  // Жилые с пост. пребыванием: 26°C (по СП 60 / СанПиН) или 29°C (ванные/коридоры)
  const maxAllowedSurfaceTempC = isBorderZone ? 31.0 : 26.0;
  const isSurfaceTempPassed = surfaceTemperatureC <= maxAllowedSurfaceTempC;

  // Расход трубы на 1 м² = 1000 / pipeStepMm (м/м²) + запас на подводы
  const pipeDensityMPerM2 = 1000 / pipeStepMm;
  const totalPipeLengthM = Math.round(roomAreaM2 * pipeDensityMPerM2 * 1.08);

  // Длина одной петли (не более 100 м для d16, 120 м для d20)
  const maxAllowedLoopLen = pipeDiameterMm === 16 ? 90 : 110;
  const loopCount = Math.max(1, Math.ceil(totalPipeLengthM / maxAllowedLoopLen));
  const maxLoopLengthM = Math.round(totalPipeLengthM / loopCount);

  // Расход воды G = (Q_Вт * 3.6) / (c * deltaT)
  const cWater = 4.187;
  const deltaTWater = tempSupplyC - tempReturnC;
  const waterFlowKgH = Number(((totalHeatOutputWatts * 3.6) / (cWater * deltaTWater)).toFixed(1));

  // Гидравлические потери в одной петле:
  const flowPerLoopKgH = waterFlowKgH / loopCount;
  const vLoopMs = (flowPerLoopKgH / 3600 / 990) / ((Math.PI * Math.pow((pipeDiameterMm - 4) / 1000, 2)) / 4);
  const pressureLossKPa = Number((0.2 * maxLoopLengthM * Math.pow(vLoopMs, 1.75)).toFixed(1));

  return {
    specificHeatDemandWPerM2,
    actualHeatOutputWPerM2,
    totalHeatOutputWatts,
    surfaceTemperatureC,
    maxAllowedSurfaceTempC,
    isSurfaceTempPassed,
    totalPipeLengthM,
    loopCount,
    maxLoopLengthM,
    waterFlowKgH,
    pressureLossKPa,
    formulas: [
      {
        title: 'Удельный теплосъем поверхности пола (q)',
        formulaStr: 'q = K_пола · (t_ср.воды - t_в)',
        substitutionStr: `${kFloor.toFixed(2)} · (${tMeanWater.toFixed(1)} - ${tAirRoomC})`,
        resultStr: `${actualHeatOutputWPerM2} Вт/м² (Суммарно: ${totalHeatOutputWatts} Вт при потребности ${heatRequirementWatts} Вт)`,
        snipRef: 'СП 60.13330.2020 п. 6.4.7'
      },
      {
        title: 'Средняя температура поверхности пола (t_пов)',
        formulaStr: 't_пов = t_в + q / α_пола',
        substitutionStr: `${tAirRoomC} + ${actualHeatOutputWPerM2} / ${alphaFloor}`,
        resultStr: `${surfaceTemperatureC} °C (Норма: ≤ ${maxAllowedSurfaceTempC} °C, ${isSurfaceTempPassed ? 'Норма выполнена' : 'ПРЕВЫШЕНИЕ САН. НОРМЫ'})`,
        snipRef: 'СП 60.13330.2020 п. 6.4.8, Таблица 6.1'
      },
      {
        title: 'Раскладка петель теплого пола',
        formulaStr: 'N_петель = ceil(L_общ / L_макс.петли)',
        substitutionStr: `ceil(${totalPipeLengthM} м / ${maxAllowedLoopLen} м)`,
        resultStr: `${loopCount} петель по ~${maxLoopLengthM} м (Труба ⌀${pipeDiameterMm} мм, шаг ${pipeStepMm} мм)`,
        snipRef: 'СП 60.13330.2020 Приложение Д'
      }
    ]
  };
}
