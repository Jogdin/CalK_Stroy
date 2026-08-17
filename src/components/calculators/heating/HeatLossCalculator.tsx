import React, { useState } from 'react';
import { calcHeatLoss } from '../../../core/calculations/heatLoss';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { Flame, Compass, Wind, ShieldAlert } from 'lucide-react';

export const HeatLossCalculator: React.FC = () => {
  const [areaWallM2, setAreaWallM2] = useState<number>(75);
  const [r0Wall, setR0Wall] = useState<number>(3.2);
  const [areaWindowM2, setAreaWindowM2] = useState<number>(12);
  const [r0Window, setR0Window] = useState<number>(0.65);
  const [areaRoofM2, setAreaRoofM2] = useState<number>(50);
  const [r0Roof, setR0Roof] = useState<number>(4.2);
  const [areaFloorM2, setAreaFloorM2] = useState<number>(50);
  const [r0Floor, setR0Floor] = useState<number>(3.6);
  const [orientation, setOrientation] = useState<'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW'>('N');
  const [tInt, setTInt] = useState<number>(20);
  const [tExt, setTExt] = useState<number>(-25);
  const [buildingHeightM, setBuildingHeightM] = useState<number>(10);
  const [windSpeedMs, setWindSpeedMs] = useState<number>(4.4);

  const result = calcHeatLoss({
    areaWallM2,
    r0Wall,
    areaWindowM2,
    r0Window,
    areaRoofM2,
    r0Roof,
    areaFloorM2,
    r0Floor,
    orientation,
    tInt,
    tExt,
    buildingHeightM,
    windSpeedMs
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 60.13330.2020 Приложение Г</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Тепловой баланс зданий</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Теплопотери помещения через ограждения и инфильтрация
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Расчет трансмиссионных потерь по сторонам света с учетом коэффициентов ориентации и подогрева инфильтрующегося воздуха.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Теплопотери помещения и инфильтрация"
            snipCode="СП 60.13330.2020 Приложение Г"
            inputData={{
              'Площадь стен, м²': areaWallM2,
              'R0 стен, (м²·°C)/Вт': r0Wall,
              'Площадь окон, м²': areaWindowM2,
              'R0 окон, (м²·°C)/Вт': r0Window,
              'Ориентация фасада': orientation,
              't внутр., °C': tInt,
              't наружн., °C': tExt,
              'Высота здания, м': buildingHeightM,
              'Скорость ветра зимой, м/с': windSpeedMs
            }}
            resultsData={{
              'Трансмиссионные потери стен, Вт': result.qWallWatts,
              'Трансмиссионные потери окон, Вт': result.qWindowWatts,
              'Трансмиссионные потери кровли, Вт': result.qRoofWatts,
              'Трансмиссионные потери пола, Вт': result.qFloorWatts,
              'Суммарные трансмиссионные потери, Вт': result.qTransmissionTotalWatts,
              'Потери на инфильтрацию через окна, Вт': result.qInfiltrationWatts,
              'ПОЛНЫЕ ТЕПЛОПОТЕРИ ПОМЕЩЕНИЯ, Вт': result.qTotalWatts,
              'ПОЛНЫЕ ТЕПЛОПОТЕРИ ПОМЕЩЕНИЯ, кВт': result.qTotalKW,
              'Удельные теплопотери, Вт/м²': result.specificHeatLossWattsPerM2
            }}
            formulas={result.formulas}
          />
        </div>

        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Стены: Площадь F, м² / R₀</span>
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="number"
                className="form-input font-mono"
                placeholder="F, м²"
                value={areaWallM2}
                onChange={(e) => setAreaWallM2(parseFloat(e.target.value) || 0)}
              />
              <input
                type="number"
                className="form-input font-mono"
                placeholder="R0"
                value={r0Wall}
                onChange={(e) => setR0Wall(parseFloat(e.target.value) || 1)}
                step={0.1}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Окна: Площадь F, м² / R₀</span>
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="number"
                className="form-input font-mono"
                placeholder="F, м²"
                value={areaWindowM2}
                onChange={(e) => setAreaWindowM2(parseFloat(e.target.value) || 0)}
              />
              <input
                type="number"
                className="form-input font-mono"
                placeholder="R0"
                value={r0Window}
                onChange={(e) => setR0Window(parseFloat(e.target.value) || 0.5)}
                step={0.05}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Ориентация фасада (СП 60)</span>
            </label>
            <select
              className="form-select font-mono"
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as any)}
            >
              <option value="N">Север (N, надбавка +10%)</option>
              <option value="NE">Северо-Восток (NE, +10%)</option>
              <option value="NW">Северо-Запад (NW, +10%)</option>
              <option value="E">Восток (E, +5%)</option>
              <option value="W">Запад (W, +5%)</option>
              <option value="S">Юг (S, без надбавки 0%)</option>
              <option value="SE">Юго-Восток (SE, 0%)</option>
              <option value="SW">Юго-Запад (SW, 0%)</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Температуры (t_в / t_н), °C</span>
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="number"
                className="form-input font-mono"
                value={tInt}
                onChange={(e) => setTInt(parseFloat(e.target.value) || 20)}
              />
              <input
                type="number"
                className="form-input font-mono"
                value={tExt}
                onChange={(e) => setTExt(parseFloat(e.target.value) || -25)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
        <div className="glass-card">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Трансмиссия через стены:
          </div>
          <div className="font-mono" style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.qWallWatts} Вт
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Коэффициент ориентации β = {result.orientationFactor}
          </div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Трансмиссия через окна:
          </div>
          <div className="font-mono" style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.qWindowWatts} Вт
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            F_ок = {areaWindowM2} м², R0 = {r0Window}
          </div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Инфильтрация наружного воздуха:
          </div>
          <div className="font-mono" style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent-amber)' }}>
            {result.qInfiltrationWatts} Вт
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Расход инфильтрации G_инф = {result.airInfiltrationKgH} кг/ч
          </div>
        </div>
      </div>

      {/* Summary Heat Balance Banner */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.15), rgba(239, 68, 68, 0.15))',
          border: '1px solid rgba(249, 115, 22, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div>
          <span style={{ fontSize: '12px', color: '#fb923c', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Полная расчетная тепловая нагрузка на систему отопления
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '4px' }}>
            <span className="font-mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
              {result.qTotalWatts} Вт
            </span>
            <span className="font-mono" style={{ fontSize: '20px', fontWeight: 700, color: '#fb923c' }}>
              ({result.qTotalKW} кВт)
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Удельная тепловая нагрузка помещения: <strong>{result.specificHeatLossWattsPerM2} Вт/м²</strong> (по площади пола {areaFloorM2} м²)
          </p>
        </div>
      </div>

      {/* Formulas */}
      <FormulaCard formulas={result.formulas} isPassed={true} passMessage="Теплопотери и инфильтрация рассчитаны по методике СП 60.13330" />
    </div>
  );
};
