import React, { useState } from 'react';
import { calcHeaters } from '../../../core/calculations/heaters';
import { calcRamzinProcess } from '../../../core/calculations/ramzin';
import { RamzinProcessType } from '../../../core/types';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { RamzinDiagramSvg } from '../../visualizations/RamzinDiagramSvg';
import {
  SunMedium,
  Snowflake,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Activity,
  Flame,
  Droplets,
  Wind
} from 'lucide-react';

export const HeatersCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'heaters' | 'ramzin'>('heaters');

  // --- Tab 1 State (Heaters & Recovery) ---
  const [airFlowM3h, setAirFlowM3h] = useState<number>(2000);
  const [tInC, setTInC] = useState<number>(-25);
  const [tOutC, setTOutC] = useState<number>(20);
  const [mode, setMode] = useState<'heating' | 'cooling'>('heating');
  const [recoveryEfficiency, setRecoveryEfficiency] = useState<number>(65);
  const [tExhaustRoomC, setTExhaustRoomC] = useState<number>(22);

  const heatersResult = calcHeaters({
    airFlowM3h,
    tInC,
    tOutC,
    mode,
    recoveryEfficiencyPercent: recoveryEfficiency,
    tExhaustRoomC
  });

  // --- Tab 2 State (I-d Ramzin Process) ---
  const [ramzinProcessType, setRamzinProcessType] = useState<RamzinProcessType>('heating');
  const [ramzinAirFlowM3h, setRamzinAirFlowM3h] = useState<number>(2500);
  const [p1TempC, setP1TempC] = useState<number>(-10);
  const [p1HumidityPercent, setP1HumidityPercent] = useState<number>(80);
  const [targetTempC, setTargetTempC] = useState<number>(22);
  const [targetHumidityPercent, setTargetHumidityPercent] = useState<number>(50);
  const [mix2TempC, setMix2TempC] = useState<number>(22);
  const [mix2HumidityPercent, setMix2HumidityPercent] = useState<number>(45);
  const [mixRatio1, setMixRatio1] = useState<number>(0.3); // 30% наружный воздух

  const ramzinResult = calcRamzinProcess({
    processType: ramzinProcessType,
    airFlowM3h: ramzinAirFlowM3h,
    point1: {
      tempC: p1TempC,
      humidityPercent: p1HumidityPercent
    },
    targetTempC,
    targetHumidityPercent,
    mixPoint2: {
      tempC: mix2TempC,
      humidityPercent: mix2HumidityPercent
    },
    mixRatio1
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveTab('heaters')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: activeTab === 'heaters' ? '#fb923c' : 'var(--bg-card)',
            color: activeTab === 'heaters' ? '#fff' : 'var(--text-secondary)',
            border: '1px solid',
            borderColor: activeTab === 'heaters' ? '#fb923c' : 'var(--border-subtle)',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Flame size={16} />
          <span>1. Тепловой расчет калориферов и рекуперации</span>
        </button>

        <button
          onClick={() => setActiveTab('ramzin')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: activeTab === 'ramzin' ? '#06b6d4' : 'var(--bg-card)',
            color: activeTab === 'ramzin' ? '#fff' : 'var(--text-secondary)',
            border: '1px solid',
            borderColor: activeTab === 'ramzin' ? '#06b6d4' : 'var(--border-subtle)',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Activity size={16} />
          <span>2. Интерактивная I-d диаграмма Рамзина (СП 60)</span>
        </button>
      </div>

      {/* --- TAB 1: HEATERS & RECOVERY --- */}
      {activeTab === 'heaters' && (
        <>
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
                  'Массовый расход воздуха, кг/ч': heatersResult.massFlowKgH,
                  'Полная требуемая мощность, кВт': heatersResult.heatCapacityKW,
                  'Температура после рекуператора, °C': heatersResult.tAfterRecoveryC ?? '—',
                  'Экономия мощности за счет рекуперации, кВт': heatersResult.heatRecoveredWatts ? (heatersResult.heatRecoveredWatts / 1000).toFixed(2) : '—',
                  'Остаточная мощность догрева, кВт': heatersResult.heatPowerAfterRecoveryWatts ? (heatersResult.heatPowerAfterRecoveryWatts / 1000).toFixed(2) : '—',
                  'Температура вытяжки после рекуператора, °C': heatersResult.frostExhaustTempC ?? '—',
                  'Риск обмерзания': heatersResult.frostRisk ? 'ЕСТЬ (требуется защита)' : 'НЕТ'
                }}
                formulas={heatersResult.formulas}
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
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                {mode === 'heating' ? <SunMedium size={20} className="text-amber-400" /> : <Snowflake size={20} className="text-cyan-400" />}
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {mode === 'heating' ? 'Полная тепловая мощность:' : 'Холодильная мощность:'}
                </span>
              </div>
              <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {heatersResult.heatCapacityKW} кВт
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Массовый расход: {heatersResult.massFlowKgH} кг/ч (ρ = {heatersResult.airDensityKgM3} кг/м³)
              </div>
            </div>

            {mode === 'heating' && heatersResult.tAfterRecoveryC !== undefined && (
              <div className="glass-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <RotateCcw size={20} className="text-emerald-400" />
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    Эффект рекуперации ({recoveryEfficiency}%):
                  </span>
                </div>
                <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                  +{heatersResult.tAfterRecoveryC} °C
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Экономия: {((heatersResult.heatRecoveredWatts || 0) / 1000).toFixed(2)} кВт · Догрев калорифером: {((heatersResult.heatPowerAfterRecoveryWatts || 0) / 1000).toFixed(2)} кВт
                </div>
              </div>
            )}

            {mode === 'heating' && recoveryEfficiency > 0 && (
              <div className={`glass-card ${!heatersResult.frostRisk ? 'border-emerald-500' : 'border-rose-500'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  {!heatersResult.frostRisk ? <CheckCircle size={20} className="text-emerald-400" /> : <AlertTriangle size={20} className="text-rose-400" />}
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    Защита от обмерзания:
                  </span>
                </div>
                <div className="font-mono" style={{ fontSize: '24px', fontWeight: 800, color: !heatersResult.frostRisk ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                  {heatersResult.frostExhaustTempC} °C (вытяжка)
                </div>
                <div style={{ fontSize: '11px', color: !heatersResult.frostRisk ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
                  {!heatersResult.frostRisk ? 'Обмерзание отсутствует' : 'ВНИМАНИЕ: Риск обмерзания рекуператора! Требуется преднагрев или байпас'}
                </div>
              </div>
            )}
          </div>

          <FormulaCard formulas={heatersResult.formulas} isPassed={!heatersResult.frostRisk} passMessage="Параметры теплообменников рассчитаны по СП 60.13330" failMessage="Рекомендуется предусмотреть секцию преднагрева перед рекуператором" />
        </>
      )}

      {/* --- TAB 2: I-D RAMZIN DIAGRAM PROCESSES --- */}
      {activeTab === 'ramzin' && (
        <>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="snip-badge">СП 60.13330.2020</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Термодинамика влажного воздуха</span>
                </div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
                  I-d диаграмма Рамзина: Расчет и построение процессов
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Построение лучей процессов: калориферный нагрев, охлаждение с конденсацией, адиабатное и паровое увлажнение, смешение двух потоков.
                </p>
              </div>

              <ExportBar
                calculatorTitle="I-d диаграмма Рамзина"
                snipCode="СП 60.13330.2020 / ГОСТ 8.524"
                inputData={{
                  'Процесс': ramzinResult.processName,
                  'Расход воздуха, м³/ч': ramzinAirFlowM3h,
                  'Точка 1 (t / φ)': `${p1TempC} °C / ${p1HumidityPercent} %`,
                  'Целевая температура, °C': targetTempC,
                  'Целевая влажность, %': targetHumidityPercent
                }}
                resultsData={{
                  'Массовый расход воздуха, кг/ч': ramzinResult.massFlowKgH,
                  'Точка 1: Влагосодержание d₁, г/кг': ramzinResult.initialPoint.moistureContentGKg,
                  'Точка 1: Энтальпия I₁, кДж/кг': ramzinResult.initialPoint.enthalpyKjKg,
                  'Точка 1: Точка росы, °C': ramzinResult.initialPoint.dewPointC,
                  'Точка 2: Температура t₂, °C': ramzinResult.finalPoint.tempC,
                  'Точка 2: Влажность φ₂, %': ramzinResult.finalPoint.humidityPercent,
                  'Точка 2: Энтальпия I₂, кДж/кг': ramzinResult.finalPoint.enthalpyKjKg,
                  'Тепловая мощность, кВт': ramzinResult.heatPowerKW || '—',
                  'Холодильная мощность, кВт': ramzinResult.coolingPowerKW || '—',
                  'Расход влаги / пара, кг/ч': ramzinResult.moistureChangeKgH || '—',
                  'Конденсат из охладителя, кг/ч': ramzinResult.condensateKgH || '—'
                }}
                formulas={ramzinResult.formulas}
              />
            </div>

            {/* Inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Тип процесса на I-d диаграмме</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={ramzinProcessType}
                  onChange={(e) => setRamzinProcessType(e.target.value as RamzinProcessType)}
                >
                  <option value="heating">1. Нагрев в калорифере (d = const)</option>
                  <option value="cooling">2. Охлаждение и осушение в охладителе</option>
                  <option value="adiabatic_humidification">3. Адиабатное (сотовое) увлажнение (I ≈ const)</option>
                  <option value="steam_humidification">4. Изотермическое (паровое) увлажнение</option>
                  <option value="mixing">5. Смешение двух потоков (Рециркуляция)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Расход воздуха (L), м³/ч</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={ramzinAirFlowM3h}
                  onChange={(e) => setRamzinAirFlowM3h(parseFloat(e.target.value) || 100)}
                  step={100}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Точка 1: Температура t₁, °C</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={p1TempC}
                  onChange={(e) => setP1TempC(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Точка 1: Влажность φ₁, %</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={p1HumidityPercent}
                  onChange={(e) => setP1HumidityPercent(parseFloat(e.target.value) || 10)}
                  min={5}
                  max={100}
                />
              </div>

              {ramzinProcessType !== 'mixing' && (
                <>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      <span>Целевая t₂ (или t_охл), °C</span>
                    </label>
                    <input
                      type="number"
                      className="form-input font-mono"
                      value={targetTempC}
                      onChange={(e) => setTargetTempC(parseFloat(e.target.value) || 0)}
                    />
                  </div>

                  {(ramzinProcessType === 'adiabatic_humidification' || ramzinProcessType === 'steam_humidification' || ramzinProcessType === 'cooling') && (
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">
                        <span>Целевая влажность φ₂, %</span>
                      </label>
                      <input
                        type="number"
                        className="form-input font-mono"
                        value={targetHumidityPercent}
                        onChange={(e) => setTargetHumidityPercent(parseFloat(e.target.value) || 50)}
                        min={10}
                        max={100}
                      />
                    </div>
                  )}
                </>
              )}

              {ramzinProcessType === 'mixing' && (
                <>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      <span>Поток 2: t₂ (рециркуляция), °C</span>
                    </label>
                    <input
                      type="number"
                      className="form-input font-mono"
                      value={mix2TempC}
                      onChange={(e) => setMix2TempC(parseFloat(e.target.value) || 20)}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      <span>Поток 2: φ₂ (рециркуляция), %</span>
                    </label>
                    <input
                      type="number"
                      className="form-input font-mono"
                      value={mix2HumidityPercent}
                      onChange={(e) => setMix2HumidityPercent(parseFloat(e.target.value) || 50)}
                      min={10}
                      max={100}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      <span>Доля свежего воздуха (Поток 1)</span>
                    </label>
                    <input
                      type="number"
                      className="form-input font-mono"
                      value={mixRatio1}
                      onChange={(e) => setMixRatio1(Math.min(1, Math.max(0, parseFloat(e.target.value) || 0.3)))}
                      step={0.05}
                      min={0}
                      max={1}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Ramzin SVG Visualizer */}
          <RamzinDiagramSvg result={ramzinResult} />

          {/* Step-by-step Formulas */}
          <FormulaCard
            formulas={ramzinResult.formulas}
            isPassed={true}
            passMessage="Термодинамический процесс влажного воздуха рассчитан в соответствии с СП 60.13330.2020 и ГОСТ 8.524"
          />
        </>
      )}
    </div>
  );
};
