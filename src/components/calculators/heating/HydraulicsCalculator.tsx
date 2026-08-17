import React, { useState } from 'react';
import { calcHydraulics } from '../../../core/calculations/hydraulics';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { Droplets, Gauge, AlertTriangle, CheckCircle } from 'lucide-react';

export const HydraulicsCalculator: React.FC = () => {
  const [heatLoadWatts, setHeatLoadWatts] = useState<number>(12000);
  const [tempSupplyC, setTempSupplyC] = useState<number>(80);
  const [tempReturnC, setTempReturnC] = useState<number>(60);
  const [pipeLengthM, setPipeLengthM] = useState<number>(35);
  const [pipeMaterial, setPipeMaterial] = useState<'steel' | 'copper' | 'ppr' | 'pex'>('pex');
  const [targetVelocity, setTargetVelocity] = useState<number>(0.5);

  const result = calcHydraulics({
    heatLoadWatts,
    tempSupplyC,
    tempReturnC,
    pipeLengthM,
    pipeMaterial,
    targetVelocityMs: targetVelocity
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 60.13330.2020</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Гидравлический расчет трубопроводов водяного отопления</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Гидравлика отопления: подбор диаметра труб и потери давления
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Расчет массового расхода теплоносителя, подбор условного прохода (Ду), проверка оптимальных скоростей и требуемого напора насоса.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Гидравлический расчет трубопроводов"
            snipCode="СП 60.13330.2020 Раздел 6"
            inputData={{
              'Тепловая нагрузка, Вт': heatLoadWatts,
              'Температурный график': `${tempSupplyC}/${tempReturnC} °C`,
              'Длина участка, м': pipeLengthM,
              'Материал трубы': pipeMaterial.toUpperCase(),
              'Целевая скорость, м/с': targetVelocity
            }}
            resultsData={{
              'Массовый расход (G), кг/ч': result.massFlowKgH,
              'Объемный расход, м³/ч': result.volumeFlowM3h,
              'Рекомендуемый диаметр Ду, мм': result.recommendedDiameterMm,
              'Фактическая скорость, м/с': result.actualVelocityMs,
              'Удельные потери на трение (R), Па/м': result.frictionLossPaPerM,
              'Линейные потери (R·l), кПа': result.linearLossKPa,
              'Местные потери (Z), кПа': result.localLossKPa,
              'СУММАРНЫЕ ПОТЕРИ ДАВЛЕНИЯ, кПа': result.totalPressureDropKPa,
              'ТРЕБУЕМЫЙ НАПОР НАСОСА, м вод. ст.': result.pumpHeadMeters
            }}
            formulas={result.formulas}
          />
        </div>

        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Тепловая мощность (Q), Вт</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={heatLoadWatts}
              onChange={(e) => setHeatLoadWatts(parseFloat(e.target.value) || 1000)}
              step={500}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>График температур (T1 / T2), °C</span>
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="number"
                className="form-input font-mono"
                value={tempSupplyC}
                onChange={(e) => setTempSupplyC(parseFloat(e.target.value) || 80)}
              />
              <input
                type="number"
                className="form-input font-mono"
                value={tempReturnC}
                onChange={(e) => setTempReturnC(parseFloat(e.target.value) || 60)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Длина трассы (l), м</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={pipeLengthM}
              onChange={(e) => setPipeLengthM(parseFloat(e.target.value) || 10)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Материал трубы</span>
            </label>
            <select
              className="form-select font-mono"
              value={pipeMaterial}
              onChange={(e) => setPipeMaterial(e.target.value as any)}
            >
              <option value="pex">PEX / Сшитый полиэтилен (k = 0.007 мм)</option>
              <option value="ppr">PPR / Полипропилен (k = 0.01 мм)</option>
              <option value="copper">Медь / Нержавейка (k = 0.002 мм)</option>
              <option value="steel">Сталь водогазопроводная (k = 0.1 мм)</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
        {/* Recommended Diameter */}
        <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Рекомендуемый диаметр Ду:
          </div>
          <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-brand)' }}>
            ⌀ {result.recommendedDiameterMm} мм
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Внутренний диаметр трубы d_вн = {result.recommendedDiameterMm} мм
          </div>
        </div>

        {/* Velocity */}
        <div className={`glass-card ${result.isVelocityOk ? 'border-emerald-500' : 'border-rose-500'}`}>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Скорость теплоносителя (v):
          </div>
          <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: result.isVelocityOk ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {result.actualVelocityMs} м/с
          </div>
          <div style={{ fontSize: '11px', color: result.isVelocityOk ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
            {result.isVelocityOk ? 'В норме (0.2 – 0.8 м/с)' : 'Превышение (риск шума в арматуре)'}
          </div>
        </div>

        {/* Pump Head */}
        <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            Требуемый напор насоса:
          </div>
          <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
            {result.pumpHeadMeters} м вод. ст.
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Полное сопротивление контура: {result.totalPressureDropKPa} кПа
          </div>
        </div>
      </div>

      {/* Formulas */}
      <FormulaCard formulas={result.formulas} isPassed={result.isVelocityOk} passMessage="Гидравлический режим соответствует нормам СП 60.13330" failMessage="Рекомендуется увеличить диаметр трубы для снижения скорости и гидравлических потерь" />
    </div>
  );
};
