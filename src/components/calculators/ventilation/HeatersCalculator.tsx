import React, { useState } from 'react';
import { calcHeaters } from '../../../core/calculations/heaters';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { SunMedium, Snowflake, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';

export const HeatersCalculator: React.FC = () => {
  const [airFlowM3h, setAirFlowM3h] = useState<number>(2000);
  const [tInC, setTInC] = useState<number>(-25);
  const [tOutC, setTOutC] = useState<number>(20);
  const [mode, setMode] = useState<'heating' | 'cooling'>('heating');
  const [recoveryEfficiency, setRecoveryEfficiency] = useState<number>(65);
  const [tExhaustRoomC, setTExhaustRoomC] = useState<number>(22);

  const result = calcHeaters({
    airFlowM3h,
    tInC,
    tOutC,
    mode,
    recoveryEfficiencyPercent: recoveryEfficiency,
    tExhaustRoomC
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 60.13330.2020</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Тепловой расчет воздухонагревателей</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Расчет мощности калориферов, охладителей и рекуператоров
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Расчет тепловой/холодильной мощности приточной установки, температурного КПД рекуператора и проверка обмерзания.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Тепловой расчет калорифера и рекуператора"
            snipCode="СП 60.13330.2020 п. 7.9"
            inputData={{
              'Расход воздуха, м³/ч': airFlowM3h,
              'Режим': mode === 'heating' ? 'Нагрев' : 'Охлаждение',
              'Начальная температура, °C': tInC,
              'Конечная температура, °C': tOutC,
              'КПД рекуператора, %': recoveryEfficiency,
              'Температура вытяжки из помещения, °C': tExhaustRoomC
            }}
            resultsData={{
              'Массовый расход воздуха, кг/ч': result.massFlowKgH,
              'Полная требуемая мощность, кВт': result.heatCapacityKW,
              'Температура после рекуператора, °C': result.tAfterRecoveryC ?? '—',
              'Экономия мощности за счет рекуперации, кВт': result.heatRecoveredWatts ? (result.heatRecoveredWatts / 1000).toFixed(2) : '—',
              'Остаточная мощность догрева, кВт': result.heatPowerAfterRecoveryWatts ? (result.heatPowerAfterRecoveryWatts / 1000).toFixed(2) : '—',
              'Температура вытяжки после рекуператора, °C': result.frostExhaustTempC ?? '—',
              'Риск обмерзания': result.frostRisk ? 'ЕСТЬ (требуется защита)' : 'НЕТ'
            }}
            formulas={result.formulas}
          />
        </div>

        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Расход воздуха (L), м³/ч</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={airFlowM3h}
              onChange={(e) => setAirFlowM3h(parseFloat(e.target.value) || 100)}
              step={100}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Режим работы</span>
            </label>
            <select
              className="form-select font-mono"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'heating' | 'cooling')}
            >
              <option value="heating">Нагрев (Калорифер)</option>
              <option value="cooling">Охлаждение (Охладитель)</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Начальная t (t_нач), °C</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={tInC}
              onChange={(e) => setTInC(parseFloat(e.target.value) || -25)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Целевая t (t_кон), °C</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={tOutC}
              onChange={(e) => setTOutC(parseFloat(e.target.value) || 20)}
            />
          </div>

          {mode === 'heating' && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>КПД рекуператора, %</span>
                <SnipTooltip refId="climate_i_warm_b" label="СП 60" />
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={recoveryEfficiency}
                onChange={(e) => setRecoveryEfficiency(parseFloat(e.target.value) || 0)}
                min={0}
                max={90}
              />
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
        {/* Total Capacity KPI */}
        <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            {mode === 'heating' ? <SunMedium size={20} className="text-amber-400" /> : <Snowflake size={20} className="text-cyan-400" />}
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {mode === 'heating' ? 'Полная тепловая мощность:' : 'Холодильная мощность:'}
            </span>
          </div>
          <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {result.heatCapacityKW} кВт
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Массовый расход: {result.massFlowKgH} кг/ч (ρ = {result.airDensityKgM3} кг/м³)
          </div>
        </div>

        {/* Heat Recovery KPI */}
        {mode === 'heating' && result.tAfterRecoveryC !== undefined && (
          <div className="glass-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <RotateCcw size={20} className="text-emerald-400" />
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Эффект рекуперации ({recoveryEfficiency}%):
              </span>
            </div>
            <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-emerald)' }}>
              +{result.tAfterRecoveryC} °C
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Экономия: {((result.heatRecoveredWatts || 0) / 1000).toFixed(2)} кВт · Догрев калорифером: {((result.heatPowerAfterRecoveryWatts || 0) / 1000).toFixed(2)} кВт
            </div>
          </div>
        )}

        {/* Frost Risk KPI */}
        {mode === 'heating' && recoveryEfficiency > 0 && (
          <div className={`glass-card ${!result.frostRisk ? 'border-emerald-500' : 'border-rose-500'}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              {!result.frostRisk ? <CheckCircle size={20} className="text-emerald-400" /> : <AlertTriangle size={20} className="text-rose-400" />}
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Защита от обмерзания:
              </span>
            </div>
            <div className="font-mono" style={{ fontSize: '24px', fontWeight: 800, color: !result.frostRisk ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
              {result.frostExhaustTempC} °C (вытяжка)
            </div>
            <div style={{ fontSize: '11px', color: !result.frostRisk ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
              {!result.frostRisk ? 'Обмерзание отсутствует' : 'ВНИМАНИЕ: Риск обмерзания рекуператора! Требуется преднагрев или байпас'}
            </div>
          </div>
        )}
      </div>

      {/* Formulas */}
      <FormulaCard formulas={result.formulas} isPassed={!result.frostRisk} passMessage="Параметры теплообменников рассчитаны по СП 60.13330" failMessage="Рекомендуется предусмотреть секцию преднагрева перед рекуператором" />
    </div>
  );
};
