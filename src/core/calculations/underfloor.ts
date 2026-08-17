import { UnderfloorInput, UnderfloorResult } from '../types';

export function calcUnderfloor(input: UnderfloorInput): UnderfloorResult {
  const {
    roomAreaM2,
    heatRequirementWatts,
    pipeStepMm,
    floorCovering,
    pipeDiameterMm,
    tempSupplyC,
    tempReturnC,
    tAirRoomC,
    isBorderZone = false
  } = input;

  // Средняя температура теплоносителя:
  const tMeanWater = (tempSupplyC + tempReturnC) / 2;

  // Термическое сопротивление покрытий R_пок (м²·°C/Вт):
  const coveringR: Record<string, number> = {
    tiles: 0.02,
    laminate: 0.07,
    parquet: 0.12,
    linoleum: 0.05,
    carpet: 0.15
  };
  const rFloor = coveringR[floorCovering] || 0.05;

  // Коэффициент теплоотдачи теплого пола (Вт/м²·°C) в зависимости от шага и покрытия (методика СП 60 / EN 1264):
  const stepFactors: Record<number, number> = {
    100: 7.2,
    150: 6.0,
    200: 5.0,
    250: 4.2,
    300: 3.5
  };
  const baseFactor = stepFactors[pipeStepMm] || 5.0;
  const kFloor = baseFactor / (1 + baseFactor * rFloor);

  // Удельный тепловой поток с 1 м² пола (Вт/м²):
  const specificHeatFluxWattsPerM2 = Number((kFloor * (tMeanWater - tAirRoomC)).toFixed(1));
  const totalHeatOutputWatts = Math.round(specificHeatFluxWattsPerM2 * roomAreaM2);
  const specificHeatDemandWPerM2 = Number((heatRequirementWatts / roomAreaM2).toFixed(1));

  // Температура поверхности пола: t_пол = t_возд + q / 10.8 (СП 60 п. 6.4.7)
  const surfaceTemperatureC = Number((tAirRoomC + specificHeatFluxWattsPerM2 / 10.8).toFixed(1));

  // Нормативные ограничения СП 60.13330 п. 6.4.7:
  // Помещения с постоянным пребыванием: <= 26°C (или 29°C по новым изм. СП 60)
  // Помещения с временным пребыванием / санузлы: <= 31°C
  // Граничные зоны у стен: <= 35°C
  const maxAllowedSurfaceTempC = isBorderZone ? 35 : 29;
  const isSurfaceTempPassed = surfaceTemperatureC <= maxAllowedSurfaceTempC;

  // Длина трубы: L = (F / (шаг/1000)) + подводящие участки (СП 60)
  const stepM = pipeStepMm / 1000;
  const totalPipeLengthM = Math.round(roomAreaM2 / stepM + 10);

  // Максимальная длина петли для трубы 16мм <= 90м, для 20мм <= 120м
  const maxAllowedLoopLen = pipeDiameterMm === 20 ? 110 : 80;
  const loopCount = Math.max(1, Math.ceil(totalPipeLengthM / maxAllowedLoopLen));
  const maxLoopLengthM = Math.round(totalPipeLengthM / loopCount);

  // Расход воды G = (Q_Вт * 3.6) / (c * deltaT)
  const cWater = 4.187;
  const deltaTWater = Math.max(1, tempSupplyC - tempReturnC);
  const waterFlowKgH = Number(((totalHeatOutputWatts * 3.6) / (cWater * deltaTWater)).toFixed(1));

  // Гидравлические потери в одной петле:
  const flowPerLoopKgH = Number((waterFlowKgH / loopCount).toFixed(1));
  const pressureDropPerLoopKPa = Number(((flowPerLoopKgH * 0.08 * maxLoopLengthM) / 100).toFixed(1));

  const formulas = [
    {
      title: 'Удельный тепловой поток теплого пола (q_пол)',
      formulaStr: 'q = K_пол · (t_ср.вод - t_возд)',
      substitutionStr: `${kFloor.toFixed(2)} · (${tMeanWater} - ${tAirRoomC})`,
      resultStr: `${specificHeatFluxWattsPerM2} Вт/м² (Суммарная теплоотдача: ${totalHeatOutputWatts} Вт)`,
      snipRef: 'СП 60.13330.2020 п. 6.4.7'
    },
    {
      title: 'Температура поверхности пола (t_пол)',
      formulaStr: 't_пол = t_возд + q / 10.8',
      substitutionStr: `${tAirRoomC} + ${specificHeatFluxWattsPerM2} / 10.8`,
      resultStr: `${surfaceTemperatureC} °C (${isSurfaceTempPassed ? `В норме: ≤ ${maxAllowedSurfaceTempC} °C` : `ПРЕВЫШЕНИЕ нормы ${maxAllowedSurfaceTempC} °C!`})`,
      snipRef: 'СП 60.13330.2020 п. 6.4.7, Табл. 6.3'
    },
    {
      title: 'Общая длина трубы и раскладка петель',
      formulaStr: 'L_общ = F / h_шаг + L_подв',
      substitutionStr: `${roomAreaM2} / ${stepM} + 10`,
      resultStr: `${totalPipeLengthM} м (Разбивка: ${loopCount} петель по ~${maxLoopLengthM} м)`,
      snipRef: 'ГОСТ Р 55656-2013'
    },
    {
      title: 'Гидравлические потери в петле теплого пола',
      formulaStr: 'ΔP_петли = R · L_петли',
      substitutionStr: `Расход на петлю: ${flowPerLoopKgH} кг/ч`,
      resultStr: `${pressureDropPerLoopKPa} кПа`,
      snipRef: 'СП 60.13330.2020 п. 6.4.8'
    }
  ];

  return {
    specificHeatDemandWPerM2,
    specificHeatFluxWattsPerM2,
    totalHeatOutputWatts,
    surfaceTemperatureC,
    maxAllowedSurfaceTempC,
    isSurfaceTempPassed,
    totalPipeLengthM,
    loopCount,
    maxLoopLengthM,
    flowPerLoopKgH,
    pressureDropPerLoopKPa,
    formulas
  };
}
