import { CityClimate } from '../types';
import { getCityById } from '../data/climateData';

export interface ClimateCalcResult {
  city: CityClimate;
  gsop: number;
  rReqWall: number;
  rReqRoof: number;
  rReqFloor: number;
  nonWorkingZoneTemp?: number;
  formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[];
}

export function calcClimate(
  cityIdOrCustom: string | Partial<CityClimate>,
  tInt: number = 20,
  roomHeightM: number = 3
): ClimateCalcResult {
  let city: CityClimate;

  if (typeof cityIdOrCustom === 'string') {
    const found = getCityById(cityIdOrCustom);
    if (!found) {
      throw new Error(`Город с ID ${cityIdOrCustom} не найден`);
    }
    city = found;
  } else {
    city = {
      id: 'custom',
      name: cityIdOrCustom.name || 'Пользовательский пункт',
      region: cityIdOrCustom.region || 'Пользовательский регион',
      tColdB: cityIdOrCustom.tColdB ?? -25,
      tColdA: cityIdOrCustom.tColdA ?? -28,
      tWarmB: cityIdOrCustom.tWarmB ?? 22,
      iWarmB: cityIdOrCustom.iWarmB ?? 49,
      vWindWinter: cityIdOrCustom.vWindWinter ?? 4.0,
      vWindSummer: cityIdOrCustom.vWindSummer ?? 3.0,
      tHeatingPeriod: cityIdOrCustom.tHeatingPeriod ?? -2.5,
      durationHeatingPeriod: cityIdOrCustom.durationHeatingPeriod ?? 200
    };
  }

  // ГСОП = (tв - tот.пер) * zот.пер (СП 50.13330.2024 п. 5.2)
  const gsop = (tInt - city.tHeatingPeriod) * city.durationHeatingPeriod;

  // Базовые требуемые сопротивления теплопередаче для жилых/общественных зданий:
  // Стена: Rreq = a * ГСОП + b (СП 50 табл. 3: для стен жилых a = 0.00035, b = 1.4)
  const rReqWall = Number((0.00035 * gsop + 1.4).toFixed(2));
  // Покрытие (кровля): a = 0.0005, b = 2.2
  const rReqRoof = Number((0.0005 * gsop + 2.2).toFixed(2));
  // Перекрытие над неотапливаемым подвалом: a = 0.00045, b = 1.9
  const rReqFloor = Number((0.00045 * gsop + 1.9).toFixed(2));

  // Расчет температуры нерабочей зоны для помещений H > 4м (СП 60.13330)
  // tн.з = tр.з + grad_t * (H - 2), где grad_t ~ 0.5..1.5 °C/м
  let nonWorkingZoneTemp: number | undefined;
  if (roomHeightM > 4) {
    const gradT = 0.8; // °C на метр высоты
    nonWorkingZoneTemp = Number((tInt + gradT * (roomHeightM - 2)).toFixed(1));
  }

  return {
    city,
    gsop: Math.round(gsop),
    rReqWall,
    rReqRoof,
    rReqFloor,
    nonWorkingZoneTemp,
    formulas: [
      {
        title: 'Градусо-сутки отопительного периода (ГСОП)',
        formulaStr: 'ГСОП = (t_в - t_от.пер) · z_от.пер',
        substitutionStr: `(${tInt} - (${city.tHeatingPeriod})) · ${city.durationHeatingPeriod}`,
        resultStr: `${Math.round(gsop)} °C·сут`,
        snipRef: 'СП 50.13330.2024 п. 5.2'
      },
      {
        title: 'Требуемое сопротивление теплопередаче стен (R_req)',
        formulaStr: 'R_req = 0.00035 · ГСОП + 1.4',
        substitutionStr: `0.00035 · ${Math.round(gsop)} + 1.4`,
        resultStr: `${rReqWall} (м²·°C)/Вт`,
        snipRef: 'СП 50.13330.2024 Таблица 3'
      }
    ]
  };
}
