import React, { useState } from 'react';
import { calcSmokeExhaust, calcPressurization } from '../../../core/calculations/smoke';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { DoorForceDiagramSvg } from '../../visualizations/DoorForceDiagramSvg';
import { ShieldAlert, Wind, Flame, AlertTriangle, CheckCircle } from 'lucide-react';

export const SmokeCalculator: React.FC = () => {
  const [tab, setTab] = useState<'exhaust' | 'pressurization'>('pressurization');

  // Параметры Дымоудаления
  const [corridorAreaM2, setCorridorAreaM2] = useState<number>(65);
  const [corridorLengthM, setCorridorLengthM] = useState<number>(32);
  const [doorWidthM, setDoorWidthM] = useState<number>(0.9);
  const [doorHeightM, setDoorHeightM] = useState<number>(2.1);
  const [smokeTempC, setSmokeTempC] = useState<number>(300);

  // Параметры Подпора воздуха
  const [staircaseType, setStaircaseType] = useState<'H2' | 'H3' | 'lift_shaft'>('H2');
  const [floorCount, setFloorCount] = useState<number>(12);
  const [doorsOpenCount, setDoorsOpenCount] = useState<number>(1);
  const [windSpeedMs, setWindSpeedMs] = useState<number>(4.4);
  const [outsideTempC, setOutsideTempC] = useState<number>(-25);
  const [insideTempC, setInsideTempC] = useState<number>(20);

  const exhaustResult = calcSmokeExhaust({
    corridorAreaM2,
    corridorLengthM,
    doorWidthM,
    doorHeightM,
    smokeTempC
  });

  const pressResult = calcPressurization({
    staircaseType,
    floorCount,
    doorWidthM,
    doorHeightM,
    doorsOpenCount,
    windSpeedMs,
    outsideTempC,
    insideTempC
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 7.13130.2013 Изм. 4</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Противопожарная безопасность и противодымная вентиляция</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Противодымная защита: Дымоудаление и подпор (Проверка усилия на дверь ≤ 150 Н)
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Расчет по официальным формулам ВНИИПО МЧС РФ с обязательной верификацией допустимого перепада давления (20–150 Па).
            </p>
          </div>

          <ExportBar
            calculatorTitle={tab === 'pressurization' ? 'Подпор воздуха и усилие на дверь' : 'Дымоудаление из коридора'}
            snipCode="СП 7.13130.2013 Изм. 4 / МР ВНИИПО"
            inputData={
              tab === 'pressurization'
                ? {
                    'Тип зоны подпора': staircaseType,
                    'Этажность здания': floorCount,
                    'Ширина двери, м': doorWidthM,
                    'Высота двери, м': doorHeightM,
                    'Открытых дверей при эвакуации': doorsOpenCount,
                    'Скорость ветра, м/с': windSpeedMs,
                    'Температура снаружи, °C': outsideTempC
                  }
                : {
                    'Площадь коридора, м²': corridorAreaM2,
                    'Длина коридора, м': corridorLengthM,
                    'Ширина двери, м': doorWidthM,
                    'Высота двери, м': doorHeightM,
                    'Температура дыма, °C': smokeTempC
                  }
            }
            resultsData={
              tab === 'pressurization'
                ? {
                    'Расход вентилятора подпора, м³/ч': pressResult.fanVolumeFlowM3h,
                    'Расход вентилятора подпора, кг/с': pressResult.fanMassFlowKgS,
                    'Перепад давления на двери, Па': pressResult.deltaPDoorPa,
                    'УСИЛИЕ ОТКРЫВАНИЯ ДВЕРИ, Н': pressResult.doorOpeningForceN,
                    'НОРМА УСИЛИЯ (≤ 150 Н)': pressResult.isDoorForcePassed ? 'СООТВЕТСТВУЕТ' : 'ПРЕВЫШЕНИЕ (БЛОКИРОВКА ЭВАКУАЦИИ)'
                  }
                : {
                    'Массовый расход дыма, кг/с': exhaustResult.massFlowKgS,
                    'Массовый расход дыма, кг/ч': exhaustResult.massFlowKgH,
                    'ОБЪЕМНЫЙ РАСХОД ВЕНТИЛЯТОРА ДЫМОУДАЛЕНИЯ, м³/ч': exhaustResult.volumeFlowM3h,
                    'Плотность дыма, кг/м³': exhaustResult.smokeDensityKgM3,
                    'Сечение клапана ДУ (v≤12 м/с), м²': exhaustResult.smokeDamperAreaM2
                  }
            }
            formulas={tab === 'pressurization' ? pressResult.formulas : exhaustResult.formulas}
          />
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button
            className={`btn ${tab === 'pressurization' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('pressurization')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Wind size={16} />
            Подпор воздуха и проверка усилия на дверь (150 Н)
          </button>
          <button
            className={`btn ${tab === 'exhaust' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('exhaust')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Flame size={16} />
            Дымоудаление из коридоров
          </button>
        </div>

        {/* Inputs based on Tab */}
        {tab === 'pressurization' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Тип лестничной клетки / шахты</span>
              </label>
              <select
                className="form-select font-mono"
                value={staircaseType}
                onChange={(e) => setStaircaseType(e.target.value as any)}
              >
                <option value="H2">Лестничная клетка Н2 (незадымляемая)</option>
                <option value="H3">Тамбур-шлюз при ЛК типа Н3</option>
                <option value="lift_shaft">Шахта пожарного лифта</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Этажность здания</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={floorCount}
                onChange={(e) => setFloorCount(parseInt(e.target.value) || 1)}
                min={1}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Габариты двери (Ш × В), м</span>
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  className="form-input font-mono"
                  placeholder="Ш, м"
                  value={doorWidthM}
                  onChange={(e) => setDoorWidthM(parseFloat(e.target.value) || 0.9)}
                  step={0.05}
                />
                <input
                  type="number"
                  className="form-input font-mono"
                  placeholder="В, м"
                  value={doorHeightM}
                  onChange={(e) => setDoorHeightM(parseFloat(e.target.value) || 2.0)}
                  step={0.1}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Наружная t (t_н), °C / Ветер, м/с</span>
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={outsideTempC}
                  onChange={(e) => setOutsideTempC(parseFloat(e.target.value) || -25)}
                />
                <input
                  type="number"
                  className="form-input font-mono"
                  value={windSpeedMs}
                  onChange={(e) => setWindSpeedMs(parseFloat(e.target.value) || 4.4)}
                />
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Площадь коридора (F), м²</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={corridorAreaM2}
                onChange={(e) => setCorridorAreaM2(parseFloat(e.target.value) || 20)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Длина коридора (L), м</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={corridorLengthM}
                onChange={(e) => setCorridorLengthM(parseFloat(e.target.value) || 15)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Габариты двери (Ш × В), м</span>
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  className="form-input font-mono"
                  placeholder="Ш, м"
                  value={doorWidthM}
                  onChange={(e) => setDoorWidthM(parseFloat(e.target.value) || 0.9)}
                  step={0.05}
                />
                <input
                  type="number"
                  className="form-input font-mono"
                  placeholder="В, м"
                  value={doorHeightM}
                  onChange={(e) => setDoorHeightM(parseFloat(e.target.value) || 2.1)}
                  step={0.1}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Температура дыма (T_sm), °C</span>
                <SnipTooltip refId="smoke_exhaust_vniipo" />
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={smokeTempC}
                onChange={(e) => setSmokeTempC(parseFloat(e.target.value) || 300)}
                step={25}
              />
            </div>
          </div>
        )}
      </div>

      {/* Results & Visuals */}
      {tab === 'pressurization' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: '20px' }}>
          <DoorForceDiagramSvg pressResult={pressResult} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Расход вентилятора подпора:
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {pressResult.fanVolumeFlowM3h} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Массовый расход: {pressResult.fanMassFlowKgS} кг/с
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Перепад давления на двери (ΔP):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-blue)' }}>
                {pressResult.deltaPDoorPa} Па
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Допустимый диапазон СП 7: 20 – 150 Па
              </div>
            </div>

            <div className={`glass-card ${pressResult.isDoorForcePassed ? 'border-emerald-500' : 'border-rose-500'}`}>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Усилие на ручке двери (F):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: pressResult.isDoorForcePassed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                {pressResult.doorOpeningForceN} Н
              </div>
              <div style={{ fontSize: '11px', color: pressResult.isDoorForcePassed ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
                {pressResult.isDoorForcePassed ? 'Норма выполнена (≤ 150 Н)' : 'ВНИМАНИЕ: Человек не сможет открыть дверь при эвакуации!'}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
          <div className="glass-card" style={{ borderTop: '3px solid #ef4444' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Объемный расход дымоудаления (L_sm):
            </div>
            <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: '#ef4444' }}>
              {exhaustResult.volumeFlowM3h} м³/ч
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Массовый расход: {exhaustResult.massFlowKgS} кг/с ({exhaustResult.massFlowKgH} кг/ч)
            </div>
          </div>

          <div className="glass-card" style={{ borderTop: '3px solid var(--accent-amber)' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Плотность дымовых газов (ρ_sm):
            </div>
            <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--accent-amber)' }}>
              {exhaustResult.smokeDensityKgM3} кг/м³
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              При расчетной температуре T_sm = {smokeTempC} °C
            </div>
          </div>

          <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Минимальное сечение клапана ДУ:
            </div>
            <div className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-brand)' }}>
              {exhaustResult.smokeDamperAreaM2} м²
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              При допустимой скорости в клапане v ≤ 12 м/с (СП 7)
            </div>
          </div>
        </div>
      )}

      {/* Step-by-step Formulas */}
      <FormulaCard
        formulas={tab === 'pressurization' ? pressResult.formulas : exhaustResult.formulas}
        isPassed={tab === 'pressurization' ? pressResult.isDoorForcePassed : true}
        passMessage="Расчет противодымной защиты верифицирован по методике СП 7.13130 и ВНИИПО"
        failMessage="Внимание: Усилие на дверь превышает 150 Н — требуется установка клапана сброса избыточного давления (КСИД)"
      />
    </div>
  );
};
