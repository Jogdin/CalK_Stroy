# Границы и интерфейсы (CalK_Stroy)

## 1. Стек и правила проекта
- **Стек:** React 18, TypeScript, Vite, Vanilla CSS Design System, Vitest.
- **Расчетное ядро:** Чистые типизированные функции без DOM-зависимостей (`src/core/`).
- **Справочники:** Оцифрованные JSON/TS-объекты со строгой типизацией (`src/core/data/`).
- **Команды:**
  - `npm test` — запуск тестов расчетного ядра
  - `npm run build` — сборка проекта
  - `npm run dev` — запуск локального сервера

## 2. Границы модулей

### `core/types`
Строгие интерфейсы:
- `ClimateData`, `CityClimate` (СП 131.2025)
- `MaterialLayer`, `WallThermalResult`, `CondensationCheck` (СП 50.13330.2024)
- `DuctCalculationInput`, `DuctCalculationResult`, `KmsItem` (СП 60.13330.2020)
- `AirExchangeInput`, `AirExchangeResult`
- `HeatLossInput`, `HeatLossResult`
- `PipeHydraulicsInput`, `PipeHydraulicsResult`, `UnderfloorInput`, `UnderfloorResult`
- `SmokeExhaustInput`, `SmokeExhaustResult`, `PressurizationInput`, `PressurizationResult` (СП 7.13130.2013)
- `CalculationReport`

### `core/data`
- `CITIES_CLIMATE_DATA`: база городов РФ по СП 131.2025
- `MATERIALS_DATABASE`: база строительных материалов по СП 50.13330.2024 (плотность, $\lambda_A$, $\lambda_B$, $\mu$)
- `DUCT_ROUGHNESS_DATA`: эквивалентные шероховатости по СП 60.13330
- `MICROCLIMATE_NORMS`: нормы по ГОСТ 30494-2011 / СП 60.13330
- `SNIP_TOOLTIPS`: база выносок с пунктами и формулами СП

### `core/calculations`
Чистые функции с возвратом пошаговых формул и результатов:
- `calcClimate(cityId: string, customParams?: Partial<CityClimate>): ClimateResult`
- `calcWallThermal(layers: MaterialLayer[], tInt: number, tExt: number, zone: 'A' | 'B'): WallThermalResult`
- `calcDuctAerodynamics(flowRateM3h: number, velocityMs: number, shape: 'round' | 'rect', rectRatio?: number, roughnessMm?: number, kmsList?: KmsItem[]): DuctResult`
- `calcAirExchange(input: AirExchangeInput): AirExchangeResult`
- `calcHeatLoss(input: HeatLossInput): HeatLossResult`
- `calcHydraulics(flowKgH: number, tempDrop: number, roughnessMm: number, pipeType: string): PipeHydraulicsResult`
- `calcUnderfloor(input: UnderfloorInput): UnderfloorResult`
- `calcHeaters(airFlowM3h: number, tIn: number, tOut: number): HeaterResult`
- `calcSmokeExhaust(input: SmokeExhaustInput): SmokeExhaustResult`
- `calcPressurization(input: PressurizationInput): PressurizationResult`

### `components/common`
- `SnipTooltip`: интерактивная выноска с цитатой из СП
- `UnitInput`: ввод с автоконвертацией единиц
- `FormulaCard`: пошаговый вывод формул с подстановкой
- `ThemeToggle`: переключатель темы (dark/light)
- `ExportBar`: экспорт в PDF и Excel

### `components/visualizations`
- `DuctSectionSvg`: визуализация круглого/прямоугольного воздуховода с размерами и вектором скорости
- `WallThermalGradientSvg`: интерактивный разрез пирога стены с кривой температуры и точкой росы
- `PressureLossChartSvg`: график потерь давления по длине/скорости
