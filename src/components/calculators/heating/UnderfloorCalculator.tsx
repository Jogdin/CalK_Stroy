import React, { useState } from 'react';
import { calcUnderfloor } from '../../../core/calculations/underfloor';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { Thermometer, Layers, AlertTriangle, CheckCircle } from 'lucide-react';

export const UnderfloorCalculator: React.FC = () => {
  const [roomAreaM2, setRoomAreaM2] = useState<number>(20);
  const [heatRequirementWatts, setHeatRequirementWatts] = useState<number>(1400);
  const [pipeStepMm, setPipeStepMm] = useState<number>(150);
  const [floorCovering, setFloorCovering] = useState<'tiles' | 'laminate' | 'parquet' | 'linoleum'>('tiles');
  const [pipeDiameterMm, setPipeDiameterMm] = useState<number>(16);
  const [tempSupplyC, setTempSupplyC] = useState<number>(40);
  const [tempReturnC, setTempReturnC] = useState<number>(35);
  const [tAirRoomC, setTAirRoomC] = useState<number>(20);
  const [isBorderZone, setIsBorderZone] = useState<boolean>(false);

  const result = calcUnderfloor({
    roomAreaM2,
    heatRequirementWatts,
    pipeStepMm,
    floorCovering,
    pipeDiameterMm,
    tempSupplyC,
    tempReturnC,
    tAirRoomC,
    isBorderZone
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 60.13330.2020 п. 6.4.7</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Отопление теплыми полами</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Водяной теплый пол: шаг укладки, температура поверхности и петли
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Расчет теплового потока (Вт/м²), санитарной температуры пола (≤26°C / ≤29°C / ≤31°C), длины и количества петель.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Расчет водяного теплого пола"
            snipCode="СП 60.13330.2020 / ГОСТ Р 55656"
            inputData={{
              'Площадь контура, м²': roomAreaM2,
              'Требуемая теплоотдача, Вт': heatRequirementWatts,
              'Шаг укладки трубы, мм': pipeStepMm,
              'Финишное покрытие': floorCovering,
              'Диаметр трубы, мм': pipeDiameterMm,
              'Температурный график': `${tempSupplyC}/${tempReturnC} °C`,
              'Тип зоны': isBorderZone ? 'Граничная зона (вдоль наружных стен)' : 'Зона постоянного пребывания'
            }}
            resultsData={{
              'Удельный тепловой поток, Вт/м²': result.specificHeatFluxWattsPerM2,
              'Суммарная теплоотдача пола, Вт': result.totalHeatOutputWatts,
              'Температура поверхности пола, °C': result.surfaceTemperatureC,
              'Норма температуры поверхности, °C': `≤ ${result.maxAllowedSurfaceTempC} °C`,
              'Соответствие санитарной норме': result.isSurfaceTempPassed ? 'СООТВЕТСТВУЕТ' : 'ПРЕВЫШЕНИЕ',
              'Общая длина трубы, м': result.totalPipeLengthM,
              'Количество петель': result.loopCount,
              'Длина одной петли, м': result.maxLoopLengthM,
              'Расход теплоносителя на петлю, кг/ч': result.flowPerLoopKgH,
              'Потери давления в петле, кПа': result.pressureDropPerLoopKPa
            }}
            formulas={result.formulas}
          />
        </div>

        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Площадь пола (F), м²</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={roomAreaM2}
              onChange={(e) => setRoomAreaM2(parseFloat(e.target.value) || 5)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Требуемое тепло (Q), Вт</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={heatRequirementWatts}
              onChange={(e) => setHeatRequirementWatts(parseFloat(e.target.value) || 500)}
              step={100}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Шаг укладки трубы</span>
            </label>
            <select
              className="form-select font-mono"
              value={pipeStepMm}
              onChange={(e) => setPipeStepMm(parseInt(e.target.value))}
            >
              <option value={100}>100 мм (краевые зоны / высокая мощность)</option>
              <option value={150}>150 мм (стандартный комфортный шаг)</option>
              <option value={200}>200 мм (энергоэффективные здания)</option>
              <option value={250}>250 мм (большие залы / склады)</option>
              <option value={300}>300 мм (максимальный шаг)</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Покрытие пола</span>
            </label>
            <select
              className="form-select font-mono"
              value={floorCovering}
              onChange={(e) => setFloorCovering(e.target.value as any)}
            >
              <option value="tiles">Керамическая плитка / Керамогранит</option>
              <option value="laminate">Ламинат для теплых полов</option>
              <option value="linoleum">Линолеум</option>
              <option value="parquet">Паркетная доска</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>График подачи (T1/T2), °C</span>
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="number"
                className="form-input font-mono"
                value={tempSupplyC}
                onChange={(e) => setTempSupplyC(parseFloat(e.target.value) || 40)}
              />
              <input
                type="number"
                className="form-input font-mono"
                value={tempReturnC}
                onChange={(e) => setTempReturnC(parseFloat(e.target.value) || 35)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
        {/* Surface Temp KPI */}
        <div className={`glass-card ${result.isSurfaceTempPassed ? 'border-emerald-500' : 'border-rose-500'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Температура поверхности пола:</span>
            <SnipTooltip refId="climate_t_cold_b" label="СП 60" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: result.isSurfaceTempPassed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
              {result.surfaceTemperatureC} °C
            </span>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>(Норма ≤ {result.maxAllowedSurfaceTempC} °C)</span>
          </div>
          <div style={{ marginTop: '6px', fontSize: '12px', color: result.isSurfaceTempPassed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {result.isSurfaceTempPassed ? 'Комфортная санитарная норма соблюдена' : 'ВНИМАНИЕ: Перегрев пола! Уменьшите температуру подачи'}
          </div>
        </div>

        {/* Heat Output KPI */}
        <div className="glass-card" style={{ borderTop: '3px solid var(--accent-amber)' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Тепловой поток с поверхности:
          </div>
          <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-amber)' }}>
            {result.specificHeatFluxWattsPerM2} Вт/м²
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Суммарная мощность пола: {result.totalHeatOutputWatts} Вт
          </div>
        </div>

        {/* Loops & Pipe Length KPI */}
        <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Количество петель / Длина:
          </div>
          <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
            {result.loopCount} петли × {result.maxLoopLengthM} м
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Всего трубы: {result.totalPipeLengthM} м · Потери в петле: {result.pressureDropPerLoopKPa} кПа
          </div>
        </div>
      </div>

      {/* Formulas */}
      <FormulaCard formulas={result.formulas} isPassed={result.isSurfaceTempPassed} passMessage="Теплый пол соответствует санитарным нормам СП 60.13330" failMessage="Температура пола превышает 26°C / 29°C — необходимо снизить теплоноситель или добавить радиаторы" />
    </div>
  );
};
