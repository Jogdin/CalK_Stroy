import React, { useState } from 'react';
import { calcAirExchange } from '../../../core/calculations/airExchange';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { Users, Grid, Flame, Droplets, ArrowUpRight } from 'lucide-react';

export const AirExchangeCalculator: React.FC = () => {
  const [areaM2, setAreaM2] = useState<number>(60);
  const [heightM, setHeightM] = useState<number>(3.0);
  const [peopleCount, setPeopleCount] = useState<number>(8);
  const [sanitaryNorm, setSanitaryNorm] = useState<number>(60);
  const [airRate, setAirRate] = useState<number>(2.0);
  const [excessHeatWatts, setExcessHeatWatts] = useState<number>(2500);
  const [excessMoistureGH, setExcessMoistureGH] = useState<number>(300);
  const [tSupplyC, setTSupplyC] = useState<number>(18);
  const [tExhaustC, setTExhaustC] = useState<number>(24);
  const [dSupplyGKg, setDSupplyGKg] = useState<number>(7.0);
  const [dExhaustGKg, setDExhaustGKg] = useState<number>(11.0);

  const result = calcAirExchange({
    areaM2,
    heightM,
    peopleCount,
    sanitaryNormPerPersonM3h: sanitaryNorm,
    airChangeRatePerHour: airRate,
    excessHeatWatts,
    excessMoistureGH,
    tSupplyC,
    tExhaustC,
    dSupplyGKg,
    dExhaustGKg
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 60.13330.2020 / СанПиН</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Вентиляция и микроклимат</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Расчет воздухообмена помещений (Сравнение 4 методик)
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Определение расчетного расхода притока по людям, кратностям, избыткам явного тепла и влаги по нормам РФ.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Расчет воздухообмена помещений"
            snipCode="СП 60.13330.2020 Приложение И"
            inputData={{
              'Площадь помещения, м²': areaM2,
              'Высота помещения, м': heightM,
              'Объем помещения, м³': result.volumeM3,
              'Количество людей, чел': peopleCount,
              'Норма на человека, м³/ч': sanitaryNorm,
              'Кратность воздухообмена, 1/ч': airRate,
              'Явные теплоизбытки, Вт': excessHeatWatts,
              'Влаговыделения, г/ч': excessMoistureGH
            }}
            resultsData={{
              'Расход по людям, м³/ч': result.byPeopleM3h,
              'Расход по кратностям, м³/ч': result.byRateM3h,
              'Расход по теплу, м³/ч': result.byHeatM3h,
              'Расход по влаге, м³/ч': result.byMoistureM3h,
              'ИТОГОВЫЙ РАСЧЕТНЫЙ РАСХОД, м³/ч': result.requiredMaxFlowM3h,
              'Определяющий фактор': result.dominantReason
            }}
            formulas={result.formulas}
          />
        </div>

        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Площадь (F), м²</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={areaM2}
              onChange={(e) => setAreaM2(parseFloat(e.target.value) || 10)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Высота (H), м</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={heightM}
              onChange={(e) => setHeightM(parseFloat(e.target.value) || 3.0)}
              step={0.1}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Людей (N_чел)</span>
              <SnipTooltip refId="air_exchange_people" />
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={peopleCount}
              onChange={(e) => setPeopleCount(parseInt(e.target.value) || 1)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Санитарная норма</span>
            </label>
            <select
              className="form-select font-mono"
              value={sanitaryNorm}
              onChange={(e) => setSanitaryNorm(parseInt(e.target.value))}
            >
              <option value={60}>60 м³/ч (без проветривания)</option>
              <option value={40}>40 м³/ч (жилье/офисы с окнами)</option>
              <option value={30}>30 м³/ч (общественные залы)</option>
              <option value={20}>20 м³/ч (кратковременное пребывание)</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Кратность (k), 1/ч</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={airRate}
              onChange={(e) => setAirRate(parseFloat(e.target.value) || 1.0)}
              step={0.5}
            />
          </div>
        </div>

        {/* Heat and Moisture Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Явные теплоизбытки (Q_яв), Вт</span>
              <SnipTooltip refId="air_exchange_heat" />
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={excessHeatWatts}
              onChange={(e) => setExcessHeatWatts(parseFloat(e.target.value) || 0)}
              step={100}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Перепад температур (t_ух - t_пр), °C</span>
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="number"
                className="form-input font-mono"
                placeholder="Приток"
                value={tSupplyC}
                onChange={(e) => setTSupplyC(parseFloat(e.target.value) || 18)}
              />
              <input
                type="number"
                className="form-input font-mono"
                placeholder="Вытяжка"
                value={tExhaustC}
                onChange={(e) => setTExhaustC(parseFloat(e.target.value) || 24)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Влаговыделения (W), г/ч</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={excessMoistureGH}
              onChange={(e) => setExcessMoistureGH(parseFloat(e.target.value) || 0)}
              step={50}
            />
          </div>
        </div>
      </div>

      {/* 4 Methods Comparison Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
        {/* Method 1: People */}
        <div className={`glass-card ${result.dominantReason.includes('людям') ? 'border-blue-500' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Users size={18} className="text-blue-400" />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>1. По людям (санитарная норма):</span>
          </div>
          <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.byPeopleM3h} м³/ч
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {peopleCount} чел × {sanitaryNorm} м³/ч
          </div>
        </div>

        {/* Method 2: Rate */}
        <div className={`glass-card ${result.dominantReason.includes('кратности') ? 'border-blue-500' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Grid size={18} className="text-cyan-400" />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>2. По кратностям (V·k):</span>
          </div>
          <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.byRateM3h} м³/ч
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Объем V = {result.volumeM3} м³ × {airRate} 1/ч
          </div>
        </div>

        {/* Method 3: Heat */}
        <div className={`glass-card ${result.dominantReason.includes('тепла') ? 'border-blue-500' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Flame size={18} className="text-amber-400" />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>3. По избыткам тепла (L_q):</span>
          </div>
          <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.byHeatM3h} м³/ч
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Q = {excessHeatWatts} Вт, Δt = {tExhaustC - tSupplyC} °C
          </div>
        </div>

        {/* Method 4: Moisture */}
        <div className={`glass-card ${result.dominantReason.includes('влаги') ? 'border-blue-500' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Droplets size={18} className="text-emerald-400" />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>4. По избыткам влаги (L_w):</span>
          </div>
          <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.byMoistureM3h} м³/ч
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            W = {excessMoistureGH} г/ч, Δd = {dExhaustGKg - dSupplyGKg} г/кг
          </div>
        </div>
      </div>

      {/* Dominant Result Banner */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(6, 182, 212, 0.15))',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div>
          <span style={{ fontSize: '12px', color: 'var(--text-brand)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Итоговый расчетный расход по СП 60.13330
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '4px' }}>
            <span className="font-mono" style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
              {result.requiredMaxFlowM3h} м³/ч
            </span>
            <span className="font-mono" style={{ fontSize: '16px', color: 'var(--text-muted)' }}>
              ({(result.requiredMaxFlowM3h / 3600).toFixed(3)} м³/с · {(result.requiredMaxFlowM3h / 3.6).toFixed(1)} л/с)
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Определяющая методика: <strong>{result.dominantReason}</strong>
          </p>
        </div>
      </div>

      {/* Formulas */}
      <FormulaCard formulas={result.formulas} isPassed={true} passMessage="Воздухообмен рассчитан в строгом соответствии с СП 60.13330 и СанПиН" />
    </div>
  );
};
