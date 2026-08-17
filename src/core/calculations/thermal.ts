import { MaterialLayer, WallThermalResult } from '../types';

export function calculateDewPoint(tempC: number, humidityPercent: number): number {
  // Формула Магнуса для расчета точки росы
  const a = 17.27;
  const b = 237.7;
  const alpha = ((a * tempC) / (b + tempC)) + Math.log(humidityPercent / 100);
  return Number(((b * alpha) / (a - alpha)).toFixed(1));
}

export function calcWallThermal(
  layers: MaterialLayer[],
  tInt: number = 20,
  tExt: number = -25,
  rReq: number = 3.15,
  humidityIntPercent: number = 55,
  alphaInt: number = 8.7, // Вт/(м²·°C) по СП 50 табл. 4
  alphaExt: number = 23.0 // Вт/(м²·°C) по СП 50 табл. 6
): WallThermalResult {
  // Термическое сопротивление внутренних и наружных поверхностей:
  const rInt = 1 / alphaInt; // 0.115 (м²·°C)/Вт
  const rExt = 1 / alphaExt; // 0.043 (м²·°C)/Вт

  // Суммарное сопротивление слоев: Rк = sum(delta_i / lambda_i)
  let rLayers = 0;
  const layerRValues: number[] = [];

  for (const layer of layers) {
    const dMeters = layer.thicknessMm / 1000;
    const rLayer = layer.lambda > 0 ? dMeters / layer.lambda : 0;
    layerRValues.push(rLayer);
    rLayers += rLayer;
  }

  // Общее приведенное сопротивление R0 = 1/alphaInt + Rк + 1/alphaExt
  const r0 = Number((rInt + rLayers + rExt).toFixed(3));
  const isPassed = r0 >= rReq;

  // Плотность теплового потока q = (tInt - tExt) / R0, Вт/м²
  const deltaTTotal = tInt - tExt;
  const heatFluxQ = deltaTTotal / r0;

  // Температура внутренней поверхности tau_int = tInt - q * (1 / alphaInt)
  const tIntSurface = Number((tInt - heatFluxQ * rInt).toFixed(2));
  const deltaTActual = Number((tInt - tIntSurface).toFixed(2));
  const deltaTNorm = 4.0; // Для наружных стен жилых зданий по СП 50 табл. 5
  const isDeltaTPassed = deltaTActual <= deltaTNorm;

  // Точка росы внутреннего воздуха
  const dewPointInt = calculateDewPoint(tInt, humidityIntPercent);
  const isCondensationSurfaceRisk = tIntSurface <= dewPointInt;

  // Расчет температур на границах каждого слоя
  let currentTemp = tIntSurface;
  const layerTemperatures: WallThermalResult['layerTemperatures'] = [];

  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    const rL = layerRValues[i];
    const tIn = currentTemp;
    const tOut = Number((tIn - heatFluxQ * rL).toFixed(2));
    currentTemp = tOut;

    layerTemperatures.push({
      layerIndex: i,
      name: layer.name,
      thicknessMm: layer.thicknessMm,
      tIn,
      tOut
    });
  }

  const layersFormulaSub = layers
    .map((l) => `${(l.thicknessMm / 1000).toFixed(3)}/${l.lambda.toFixed(3)}`)
    .join(' + ');

  return {
    rLayers: Number(rLayers.toFixed(3)),
    r0,
    rReq,
    isPassed,
    deltaT: deltaTActual,
    deltaTNorm,
    isDeltaTPassed,
    tIntSurface,
    dewPointInt,
    isCondensationSurfaceRisk,
    layerTemperatures,
    formulas: [
      {
        title: 'Приведенное сопротивление теплопередаче (R₀)',
        formulaStr: 'R₀ = 1/α_int + Σ(δ_i / λ_i) + 1/α_ext',
        substitutionStr: `1/${alphaInt} + (${layersFormulaSub}) + 1/${alphaExt}`,
        resultStr: `${r0} (м²·°C)/Вт ${isPassed ? '≥ R_req (Норма выполнена)' : '< R_req (Требуется доп. утеплитель)'}`,
        snipRef: 'СП 50.13330.2024 Формула (5.1)'
      },
      {
        title: 'Температурный перепад на внутренней поверхности (Δt)',
        formulaStr: 'Δt = t_в - τ_int = (t_в - t_н) / (R₀ · α_int)',
        substitutionStr: `(${tInt} - (${tExt})) / (${r0} · ${alphaInt})`,
        resultStr: `${deltaTActual} °C (Норма ≤ ${deltaTNorm} °C)`,
        snipRef: 'СП 50.13330.2024 п. 5.2, Таблица 5'
      },
      {
        title: 'Точка росы внутреннего воздуха (t_d)',
        formulaStr: 't_d = f(t_в, φ_в)',
        substitutionStr: `f(${tInt} °C, ${humidityIntPercent} %)`,
        resultStr: `${dewPointInt} °C (τ_int = ${tIntSurface} °C ${tIntSurface > dewPointInt ? '> t_d, конденсат исключен' : '≤ t_d, РИСК ВЫПАДЕНИЯ КОНДЕНСАТА'})`,
        snipRef: 'СП 50.13330.2024 Приложение В'
      }
    ]
  };
}
