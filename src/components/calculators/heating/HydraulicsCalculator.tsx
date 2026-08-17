import React, { useState } from 'react';
import {
  calcHydraulics,
  calcExpansionTank,
  calcRadiatorSelection,
  calcHydraulicBalancing,
  calcPipeExpansion
} from '../../../core/calculations';
import {
  FluidType,
  RadiatorType,
  RadiatorConnectionScheme,
  RadiatorInstallationPlacement,
  BalancingValveType,
  PipeExpansionMaterial,
  CompensatorType
} from '../../../core/types';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';

// Визуализации ЭТАПА 3
import { ExpansionTankSvg } from '../../visualizations/ExpansionTankSvg';
import { RadiatorThermalSvg } from '../../visualizations/RadiatorThermalSvg';
import { BalancingPiezometerSvg } from '../../visualizations/BalancingPiezometerSvg';
import { PipeCompensatorSvg } from '../../visualizations/PipeCompensatorSvg';

import {
  Droplets,
  Gauge,
  Flame,
  Scale,
  Maximize2
} from 'lucide-react';

type TabType = 'pipes' | 'tank' | 'radiators' | 'balancing' | 'compensators';

export const HydraulicsCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('pipes');

  // ==========================================
  // 1. СОСТОЯНИЕ: ГИДРАВЛИКА ТРУБОПРОВОДОВ
  // ==========================================
  const [pipeHeatLoadWatts, setPipeHeatLoadWatts] = useState<number>(12000);
  const [pipeTempSupplyC, setPipeTempSupplyC] = useState<number>(80);
  const [pipeTempReturnC, setPipeTempReturnC] = useState<number>(60);
  const [pipeLengthM, setPipeLengthM] = useState<number>(35);
  const [pipeMaterial, setPipeMaterial] = useState<'steel' | 'copper' | 'ppr' | 'pex'>('pex');
  const [pipeTargetVelocity, setPipeTargetVelocity] = useState<number>(0.5);

  const pipeResult = calcHydraulics({
    heatLoadWatts: pipeHeatLoadWatts,
    tempSupplyC: pipeTempSupplyC,
    tempReturnC: pipeTempReturnC,
    pipeLengthM,
    pipeMaterial,
    targetVelocityMs: pipeTargetVelocity
  });

  // ==========================================
  // 2. СОСТОЯНИЕ: МЕМБРАННЫЙ БАК (ЭКСПАНЗОМАТ)
  // ==========================================
  const [tankHeatLoadKW, setTankHeatLoadKW] = useState<number>(25);
  const [tankSpecificVolume, setTankSpecificVolume] = useState<number>(12);
  const [tankCustomVolume, setTankCustomVolume] = useState<number>(0);
  const [tankFluidType, setTankFluidType] = useState<FluidType>('water');
  const [tankTMaxC, setTankTMaxC] = useState<number>(85);
  const [tankTMinC, setTankTMinC] = useState<number>(10);
  const [tankStaticHeightM, setTankStaticHeightM] = useState<number>(7);
  const [tankSafetyValveBar, setTankSafetyValveBar] = useState<number>(3.0);

  const tankResult = calcExpansionTank({
    heatLoadKW: tankHeatLoadKW,
    specificSystemVolumeLitersPerKW: tankSpecificVolume,
    systemVolumeLiters: tankCustomVolume > 0 ? tankCustomVolume : undefined,
    fluidType: tankFluidType,
    tMaxC: tankTMaxC,
    tMinC: tankTMinC,
    staticHeightM: tankStaticHeightM,
    safetyValvePressureBar: tankSafetyValveBar
  });

  // ==========================================
  // 3. СОСТОЯНИЕ: ОТОПИТЕЛЬНЫЕ ПРИБОРЫ
  // ==========================================
  const [radHeatWatts, setRadHeatWatts] = useState<number>(1800);
  const [radType, setRadType] = useState<RadiatorType>('bimetal_500');
  const [radTSupplyC, setRadTSupplyC] = useState<number>(80);
  const [radTReturnC, setRadTReturnC] = useState<number>(60);
  const [radTRoomC, setRadTRoomC] = useState<number>(20);
  const [radScheme, setRadScheme] = useState<RadiatorConnectionScheme>('top_bottom_same_side');
  const [radPlacement, setRadPlacement] = useState<RadiatorInstallationPlacement>('under_window_sill');

  const radResult = calcRadiatorSelection({
    requiredHeatWatts: radHeatWatts,
    radiatorType: radType,
    tSupplyC: radTSupplyC,
    tReturnC: radTReturnC,
    tRoomC: radTRoomC,
    connectionScheme: radScheme,
    installationPlacement: radPlacement
  });

  // ==========================================
  // 4. СОСТОЯНИЕ: БАЛАНСИРОВКА И КЛАПАНЫ
  // ==========================================
  const [balFlowKgH, setBalFlowKgH] = useState<number>(180);
  const [balAvailableKPa, setBalAvailableKPa] = useState<number>(25);
  const [balCircuitLossKPa, setBalCircuitLossKPa] = useState<number>(7);
  const [balValveType, setBalValveType] = useState<BalancingValveType>('thermostatic_valve_15');

  const balResult = calcHydraulicBalancing({
    branchFlowKgH: balFlowKgH,
    availablePressureKPa: balAvailableKPa,
    circuitLossKPa: balCircuitLossKPa,
    valveType: balValveType
  });

  // ==========================================
  // 5. СОСТОЯНИЕ: КОМПЕНСАТОРЫ УДЛИНЕНИЙ
  // ==========================================
  const [expPipeLengthM, setExpPipeLengthM] = useState<number>(24);
  const [expMaterial, setExpMaterial] = useState<PipeExpansionMaterial>('ppr_fiberglass');
  const [expOuterDiameterMm, setExpOuterDiameterMm] = useState<number>(32);
  const [expTMaxC, setExpTMaxC] = useState<number>(80);
  const [expTInstallC, setExpTInstallC] = useState<number>(15);
  const [expCompensatorType, setExpCompensatorType] = useState<CompensatorType>('l_shaped');

  const expResult = calcPipeExpansion({
    pipeLengthM: expPipeLengthM,
    material: expMaterial,
    outerDiameterMm: expOuterDiameterMm,
    tMaxC: expTMaxC,
    tInstallC: expTInstallC,
    compensatorType: expCompensatorType
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Главная шапка калькулятора */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 60.13330.2020</span>
              <span className="snip-badge">СП 41-101-95</span>
              <span className="snip-badge">СП 124.13330</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Этап 3: Водяное отопление, арматура и балансировка</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Водяное отопление: Гидравлика, Экспанзомат, Приборы, Kv и Компенсаторы
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Комплексный инженерный расчет по нормам СП РФ: потери давления в трубах, подбор расширительного бака, температурный пересчет радиаторов, гидравлическая увязка колец и компенсация тепловых удлинений.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Водяное отопление и гидравлика (СП 60.13330)"
            snipCode="СП 60.13330.2020 / СП 41-101-95"
            inputData={{
              'Вкладка': activeTab,
              'Гидравлика (Q, Вт)': pipeHeatLoadWatts,
              'Радиаторы (Q, Вт)': radHeatWatts,
              'Экспанзомат (N, кВт)': tankHeatLoadKW,
              'Балансировка (G, кг/ч)': balFlowKgH,
              'Удлинение (L, м)': expPipeLengthM
            }}
            resultsData={{
              'Ду трубы, мм': pipeResult.recommendedDiameterMm,
              'Напор насоса, м вод.ст.': pipeResult.pumpHeadMeters,
              'Объем бака, л': tankResult.recommendedStandardVolumeLiters,
              'Размер радиатора': `${radResult.requiredUnitsCount} ${radResult.unitLabel}`,
              'Настройка клапана': balResult.presetSetting,
              'Тепловое удлинение ΔL, мм': expResult.deltaLTotalMm
            }}
            formulas={
              activeTab === 'pipes' ? pipeResult.formulas :
              activeTab === 'tank' ? tankResult.formulas :
              activeTab === 'radiators' ? radResult.formulas :
              activeTab === 'balancing' ? balResult.formulas :
              expResult.formulas
            }
          />
        </div>

        {/* Навигационные табы 5 модулей ЭТАПА 3 */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', overflowX: 'auto', paddingBottom: '4px' }}>
          <button
            className={`btn ${activeTab === 'pipes' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('pipes')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
          >
            <Droplets size={16} />
            <span>1. Трубопроводы и Насос</span>
          </button>

          <button
            className={`btn ${activeTab === 'tank' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('tank')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
          >
            <Gauge size={16} />
            <span>2. Расширительный бак (экспанзомат)</span>
          </button>

          <button
            className={`btn ${activeTab === 'radiators' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('radiators')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
          >
            <Flame size={16} />
            <span>3. Подбор и пересчет радиаторов</span>
          </button>

          <button
            className={`btn ${activeTab === 'balancing' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('balancing')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
          >
            <Scale size={16} />
            <span>4. Балансировка и Kv арматуры</span>
          </button>

          <button
            className={`btn ${activeTab === 'compensators' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('compensators')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
          >
            <Maximize2 size={16} />
            <span>5. Компенсаторы удлинений</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* ВКЛАДКА 1: ТРУБОПРОВОДЫ И НАСОС                         */}
      {/* ======================================================== */}
      {activeTab === 'pipes' && (
        <>
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
              Параметры гидравлического расчета участка отопления
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Тепловая нагрузка (Q), Вт</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={pipeHeatLoadWatts}
                  onChange={(e) => setPipeHeatLoadWatts(parseFloat(e.target.value) || 1000)}
                  step={500}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">График температур (T1 / T2), °C</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={pipeTempSupplyC}
                    onChange={(e) => setPipeTempSupplyC(parseFloat(e.target.value) || 80)}
                  />
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={pipeTempReturnC}
                    onChange={(e) => setPipeTempReturnC(parseFloat(e.target.value) || 60)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Длина участка трубы (l), м</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={pipeLengthM}
                  onChange={(e) => setPipeLengthM(parseFloat(e.target.value) || 10)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Материал трубопровода</label>
                <select
                  className="form-select font-mono"
                  value={pipeMaterial}
                  onChange={(e) => setPipeMaterial(e.target.value as any)}
                >
                  <option value="pex">PEX / Сшитый полиэтилен (k = 0.007 мм)</option>
                  <option value="ppr">PPR / Полипропилен (k = 0.01 мм)</option>
                  <option value="copper">Медь / Нержавейка (k = 0.002 мм)</option>
                  <option value="steel">Сталь ВГП (k = 0.1 мм)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Целевая скорость v, м/с</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={pipeTargetVelocity}
                  onChange={(e) => setPipeTargetVelocity(parseFloat(e.target.value) || 0.5)}
                  step={0.1}
                />
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Рекомендуемый диаметр Ду:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-brand)' }}>
                ⌀ {pipeResult.recommendedDiameterMm} мм
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Массовый расход: {pipeResult.massFlowKgH} кг/ч ({pipeResult.volumeFlowM3h} м³/ч)
              </div>
            </div>

            <div className={`glass-card ${pipeResult.isVelocityOk ? 'border-emerald-500' : 'border-rose-500'}`}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Скорость теплоносителя (v):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: pipeResult.isVelocityOk ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                {pipeResult.actualVelocityMs} м/с
              </div>
              <div style={{ fontSize: '11px', color: pipeResult.isVelocityOk ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
                {pipeResult.isVelocityOk ? 'Норма СП 60 (0.2–0.8 м/с)' : 'Превышение скорости!'}
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Потери давления (ΔP_общ):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {pipeResult.totalPressureDropKPa} кПа
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Трение R={pipeResult.frictionLossPaPerM} Па/м + Местные Z={pipeResult.localLossKPa} кПа
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-amber)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Требуемый напор насоса (H):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: '#f59e0b' }}>
                {pipeResult.pumpHeadMeters} м вод. ст.
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Для преодоления гидравлического сопротивления
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={pipeResult.formulas}
            isPassed={pipeResult.isVelocityOk}
            passMessage="Гидравлический режим соответствует нормам СП 60.13330"
            failMessage="Рекомендуется скорректировать диаметр трубы для оптимизации скорости"
          />
        </>
      )}

      {/* ======================================================== */}
      {/* ВКЛАДКА 2: МЕМБРАННЫЙ РАСШИРИТЕЛЬНЫЙ БАК (ЭКСПАНЗОМАТ)  */}
      {/* ======================================================== */}
      {activeTab === 'tank' && (
        <>
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
              Параметры системы отопления для подбора экспанзомата (СП 41-101-95 / EN 12828)
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Тепловая мощность котла / ИТП, кВт</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={tankHeatLoadKW}
                  onChange={(e) => setTankHeatLoadKW(parseFloat(e.target.value) || 10)}
                  step={5}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Удельная емкость системы, л/кВт</label>
                <select
                  className="form-select font-mono"
                  value={tankSpecificVolume}
                  onChange={(e) => setTankSpecificVolume(parseFloat(e.target.value))}
                >
                  <option value={10}>Панельные радиаторы (~10 л/кВт)</option>
                  <option value={12}>Алюминий / Биметалл (~12-14 л/кВт)</option>
                  <option value={18}>Чугунные радиаторы (~18-20 л/кВт)</option>
                  <option value={24}>Водяной теплый пол (~22-25 л/кВт)</option>
                  <option value={7}>Конвекторы / Фанкойлы (~7 л/кВт)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Тип теплоносителя</label>
                <select
                  className="form-select font-mono"
                  value={tankFluidType}
                  onChange={(e) => setTankFluidType(e.target.value as FluidType)}
                >
                  <option value="water">Вода (100%)</option>
                  <option value="ethylene_20">Этиленгликоль 20%</option>
                  <option value="ethylene_30">Этиленгликоль 30%</option>
                  <option value="ethylene_40">Этиленгликоль 40%</option>
                  <option value="ethylene_50">Этиленгликоль 50%</option>
                  <option value="propylene_20">Пропиленгликоль 20%</option>
                  <option value="propylene_30">Пропиленгликоль 30%</option>
                  <option value="propylene_40">Пропиленгликоль 40%</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Температурный диапазон (Tmin / Tmax), °C</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={tankTMinC}
                    onChange={(e) => setTankTMinC(parseFloat(e.target.value) || 10)}
                    placeholder="Tmin"
                  />
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={tankTMaxC}
                    onChange={(e) => setTankTMaxC(parseFloat(e.target.value) || 85)}
                    placeholder="Tmax"
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Статическая высота системы (H_ст), м</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={tankStaticHeightM}
                  onChange={(e) => setTankStaticHeightM(parseFloat(e.target.value) || 5)}
                  step={1}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Клапан сброса (P_сброса), бар</label>
                <select
                  className="form-select font-mono"
                  value={tankSafetyValveBar}
                  onChange={(e) => setTankSafetyValveBar(parseFloat(e.target.value))}
                >
                  <option value={2.5}>2.5 бар (частный дом)</option>
                  <option value={3.0}>3.0 бар (стандарт)</option>
                  <option value={4.0}>4.0 бар</option>
                  <option value={6.0}>6.0 бар (многоэтажное здание)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Интерактивная SVG визуализация бака */}
          <ExpansionTankSvg
            result={tankResult}
            fluidType={tankFluidType}
            tMaxC={tankTMaxC}
            safetyValvePressureBar={tankSafetyValveBar}
          />

          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Подобранный типоразмер бака:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                {tankResult.recommendedStandardVolumeLiters} л
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Минимальный расчетный: {tankResult.requiredTankVolumeLiters} л
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Объем расширения (V_e):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-brand)' }}>
                {tankResult.expansionVolumeLiters} л
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Коэфф. расширения β = {tankResult.expansionFactorPercent}% (Vсист = {tankResult.systemVolumeLiters} л)
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Давление накачки газа (P_pre):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {tankResult.initialPrechargePressureBar} бар
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                P_стат = {tankResult.staticPressureBar} бар + 0.3 бар запаса
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-amber)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Полезный КПД диафрагмы (η):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: '#f59e0b' }}>
                {(tankResult.fillEfficiencyFactor * 100).toFixed(1)} %
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Резервный водяной затвор: {tankResult.reserveVolumeLiters} л
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={tankResult.formulas}
            isPassed={tankResult.isVolumeSufficient}
            passMessage="Объем расширительного бака достаточен для компенсации температурного расширения"
            failMessage="Необходимо выбрать бак большего объема!"
          />
        </>
      )}

      {/* ======================================================== */}
      {/* ВКЛАДКА 3: ПОДБОР И ПЕРЕСЧЕТ РАДИАТОРОВ                  */}
      {/* ======================================================== */}
      {activeTab === 'radiators' && (
        <>
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
              Параметры теплоотдачи отопительных приборов (ГОСТ 31311-2005 / СП 60.13330)
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Требуемая мощность (Q_тр), Вт</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={radHeatWatts}
                  onChange={(e) => setRadHeatWatts(parseFloat(e.target.value) || 500)}
                  step={100}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Тип отопительного прибора</label>
                <select
                  className="form-select font-mono"
                  value={radType}
                  onChange={(e) => setRadType(e.target.value as RadiatorType)}
                >
                  <option value="bimetal_500">Биметалл 500 мм (175 Вт/секц)</option>
                  <option value="bimetal_350">Биметалл 350 мм (135 Вт/секц)</option>
                  <option value="aluminum_500">Алюминий 500 мм (185 Вт/секц)</option>
                  <option value="cast_iron_mc140">Чугун МС-140-500 (160 Вт/секц)</option>
                  <option value="panel_type_11">Стальная панель Тип 11 (1.1 кВт/м)</option>
                  <option value="panel_type_22">Стальная панель Тип 22 (2.1 кВт/м)</option>
                  <option value="panel_type_33">Стальная панель Тип 33 (3.0 кВт/м)</option>
                  <option value="floor_convector">Внутрипольный конвектор (750 Вт/м)</option>
                  <option value="steel_smooth_pipes">Регистр стальных труб ⌀89 (350 Вт/м)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">График подачи/обратки (T1/T2), °C</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={radTSupplyC}
                    onChange={(e) => setRadTSupplyC(parseFloat(e.target.value) || 75)}
                  />
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={radTReturnC}
                    onChange={(e) => setRadTReturnC(parseFloat(e.target.value) || 55)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Температура в помещении (Tпом), °C</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={radTRoomC}
                  onChange={(e) => setRadTRoomC(parseFloat(e.target.value) || 20)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Схема подключения прибора</label>
                <select
                  className="form-select font-mono"
                  value={radScheme}
                  onChange={(e) => setRadScheme(e.target.value as RadiatorConnectionScheme)}
                >
                  <option value="top_bottom_same_side">Сверху-вниз одностороннее (100%)</option>
                  <option value="diagonal_top_bottom">Диагональное (102%)</option>
                  <option value="bottom_bottom_saddle">Снизу-вниз "Седло" (90%)</option>
                  <option value="bottom_top_same_side">Снизу-вверх одностороннее (80%)</option>
                  <option value="single_pipe_bypass">Однотрубная с байпасом (86%)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Способ установки</label>
                <select
                  className="form-select font-mono"
                  value={radPlacement}
                  onChange={(e) => setRadPlacement(e.target.value as RadiatorInstallationPlacement)}
                >
                  <option value="under_window_sill">Под подоконником (95%)</option>
                  <option value="open_wall">Открыто у стены (100%)</option>
                  <option value="in_niche">В нише наружной стены (90%)</option>
                  <option value="with_front_screen">С экраном-решеткой (85%)</option>
                  <option value="enclosed_grille">В коробе с жалюзи (75%)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Интерактивная SVG визуализация радиатора */}
          <RadiatorThermalSvg
            result={radResult}
            radiatorType={radType}
            tSupplyC={radTSupplyC}
            tReturnC={radTReturnC}
            tRoomC={radTRoomC}
            connectionScheme={radScheme}
            installationPlacement={radPlacement}
          />

          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-orange)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Подобранный размер прибора:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: '#f97316' }}>
                {radResult.requiredUnitsCount} {radResult.unitLabel}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Фактическая мощность: {radResult.totalActualHeatWatts} Вт (запас +{radResult.heatReservePercent}%)
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Тепловой напор:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {radResult.lmtdDeltaTC} °C
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Коэфф. пересчета K_Δt = {(radResult.totalCorrectionFactor * 100).toFixed(1)}% от паспорта
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Теплоотдача 1 секции / метра:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-brand)' }}>
                {radResult.actualPowerPerUnitWatts} Вт
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Номинал при Δt=70°C: {radResult.nominalPowerPerUnitWatts} Вт
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Расход теплоносителя:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                {radResult.waterFlowKgH} кг/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                При перепаде T1-T2 = {radTSupplyC - radTReturnC} °C
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={radResult.formulas}
            isPassed={radResult.isHeatSufficient}
            passMessage="Тепловая мощность отопительного прибора полностью покрывает теплопотери"
            failMessage="Недостаточная мощность прибора"
          />
        </>
      )}

      {/* ======================================================== */}
      {/* ВКЛАДКА 4: БАЛАНСИРОВКА И KV АРМАТУРЫ                    */}
      {/* ======================================================== */}
      {activeTab === 'balancing' && (
        <>
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
              Параметры гидравлической увязки и подбора балансировочной арматуры (СП 510.1325800)
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Расход теплоносителя ветки (G), кг/ч</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={balFlowKgH}
                  onChange={(e) => setBalFlowKgH(parseFloat(e.target.value) || 50)}
                  step={20}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Располагаемый напор в узле (ΔP_расп), кПа</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={balAvailableKPa}
                  onChange={(e) => setBalAvailableKPa(parseFloat(e.target.value) || 10)}
                  step={5}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Потери ветки без клапана (ΔP_ветки), кПа</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={balCircuitLossKPa}
                  onChange={(e) => setBalCircuitLossKPa(parseFloat(e.target.value) || 2)}
                  step={1}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Тип регулирующего элемента</label>
                <select
                  className="form-select font-mono"
                  value={balValveType}
                  onChange={(e) => setBalValveType(e.target.value as BalancingValveType)}
                >
                  <option value="thermostatic_valve_15">Термоклапан Ду 15 (Danfoss RA-N / Valtec)</option>
                  <option value="thermostatic_valve_20">Термоклапан Ду 20 (Danfoss RA-N)</option>
                  <option value="manual_msv_bd_15">Ручной балансировочный MSV-BD Ду 15</option>
                  <option value="manual_msv_bd_20">Ручной балансировочный MSV-BD Ду 20</option>
                  <option value="manual_msv_bd_25">Ручной балансировочный MSV-BD Ду 25</option>
                  <option value="dpcv_regulator">Автоматический регулятор перепада (АРПД)</option>
                  <option value="orifice_plate">Дроссельная шайба (диафрагма)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Интерактивная SVG визуализация эпюры давлений */}
          <BalancingPiezometerSvg
            result={balResult}
            branchFlowKgH={balFlowKgH}
            availablePressureKPa={balAvailableKPa}
            circuitLossKPa={balCircuitLossKPa}
            valveType={balValveType}
          />

          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Требуемый Kv клапана:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-brand)' }}>
                {balResult.requiredKvM3h} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Дросселируемый напор: {balResult.targetValveDropKPa} кПа
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Рекомендуемая преднастройка:</div>
              <div className="font-mono" style={{ fontSize: '22px', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                {balResult.presetSetting}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Положение шкалы регулировочного лимба
              </div>
            </div>

            <div className={`glass-card ${balResult.isAuthorityOptimal ? 'border-emerald-500' : 'border-amber-500'}`}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Авторитет клапана (a):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: balResult.isAuthorityOptimal ? 'var(--accent-emerald)' : '#f59e0b' }}>
                {balResult.valveAuthority}
              </div>
              <div style={{ fontSize: '11px', color: balResult.isAuthorityOptimal ? 'var(--accent-emerald)' : '#f59e0b', marginTop: '4px' }}>
                {balResult.isAuthorityOptimal ? 'Оптимально (0.30 – 0.70)' : 'Вне оптимального диапазона'}
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={balResult.formulas}
            isPassed={balResult.isAcceptableBalance}
            passMessage="Гидравлическая увязка ветки выполнена корректно"
            failMessage="Требуется скорректировать типоразмер балансировочной арматуры"
          />
        </>
      )}

      {/* ======================================================== */}
      {/* ВКЛАДКА 5: КОМПЕНСАТОРЫ ТЕПЛОВЫХ УДЛИНЕНИЙ               */}
      {/* ======================================================== */}
      {activeTab === 'compensators' && (
        <>
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
              Параметры расчета температурного удлинения труб (СП 60.13330 / СП 124.13330)
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Длина прямого участка (L), м</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={expPipeLengthM}
                  onChange={(e) => setExpPipeLengthM(parseFloat(e.target.value) || 5)}
                  step={2}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Материал трубопровода</label>
                <select
                  className="form-select font-mono"
                  value={expMaterial}
                  onChange={(e) => setExpMaterial(e.target.value as PipeExpansionMaterial)}
                >
                  <option value="ppr_fiberglass">PPR со стекловолокном (α = 0.035 мм/м°C)</option>
                  <option value="ppr_aluminum">PPR с алюминием Stabi (α = 0.030 мм/м°C)</option>
                  <option value="ppr_standard">PPR неармированный (α = 0.150 мм/м°C)</option>
                  <option value="pex_pert">PEX / PE-RT сшитый полиэтилен (α = 0.180 мм/м°C)</option>
                  <option value="pex_al_pex">Металлопластик (α = 0.026 мм/м°C)</option>
                  <option value="steel">Сталь водогазопроводная (α = 0.012 мм/м°C)</option>
                  <option value="copper">Медь / Нержавеющая сталь (α = 0.0165 мм/м°C)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Наружный диаметр (d_нар), мм</label>
                <select
                  className="form-select font-mono"
                  value={expOuterDiameterMm}
                  onChange={(e) => setExpOuterDiameterMm(parseFloat(e.target.value))}
                >
                  <option value={16}>16 мм</option>
                  <option value={20}>20 мм</option>
                  <option value={25}>25 мм</option>
                  <option value={32}>32 мм</option>
                  <option value={40}>40 мм</option>
                  <option value={50}>50 мм</option>
                  <option value={63}>63 мм</option>
                  <option value={75}>75 мм</option>
                  <option value={90}>90 мм</option>
                  <option value={110}>110 мм</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Температура теплоносителя (Tmax), °C</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={expTMaxC}
                  onChange={(e) => setExpTMaxC(parseFloat(e.target.value) || 80)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Температура монтажа (Tмонт), °C</label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={expTInstallC}
                  onChange={(e) => setExpTInstallC(parseFloat(e.target.value) || 15)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Тип компенсатора</label>
                <select
                  className="form-select font-mono"
                  value={expCompensatorType}
                  onChange={(e) => setExpCompensatorType(e.target.value as CompensatorType)}
                >
                  <option value="l_shaped">Г-образный поворот (угол)</option>
                  <option value="u_shaped">П-образный компенсатор (петля)</option>
                  <option value="bellows">Осевой сильфонный компенсатор (КСО)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Интерактивная SVG визуализация компенсатора */}
          <PipeCompensatorSvg
            result={expResult}
            pipeLengthM={expPipeLengthM}
            material={expMaterial}
            outerDiameterMm={expOuterDiameterMm}
            tMaxC={expTMaxC}
            tInstallC={expTInstallC}
            compensatorType={expCompensatorType}
          />

          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-rose)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Температурное удлинение (ΔL):</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-rose)' }}>
                {expResult.deltaLTotalMm} мм
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Перепад: {expResult.deltaTC} °C (α = {expResult.expansionCoeffMmPerMC} мм/(м·°C))
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                {expCompensatorType === 'u_shaped' ? 'Вылет П-компенсатора (H):' :
                 expCompensatorType === 'bellows' ? 'Ход сильфона КСО:' :
                 'Плечо самокомпенсации (L_гиб):'}
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                {expCompensatorType === 'u_shaped' ? `${expResult.uShapeOutreachMm} мм` :
                 expCompensatorType === 'bellows' ? `≥ ${expResult.bellowsRecommendedTravelMm} мм` :
                 `${expResult.flexibleArmLengthMm} мм`}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                {expCompensatorType === 'u_shaped' ? `Ширина спинки W = ${expResult.uShapeWidthMm} мм` :
                 expCompensatorType === 'bellows' ? `Опора №1: ${expResult.firstGuideDistanceM} м, №2: ${expResult.secondGuideDistanceM} м` :
                 `Длина свободного гибкого участка`}
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Максимальный шаг опор:</div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {expResult.guideSupportSpacingM} м
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Для предотвращения провисания трубы
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={expResult.formulas}
            isPassed={true}
            passMessage="Расчет компенсации тепловых удлинений выполнен по СП 60.13330 и СП 124.13330"
          />
        </>
      )}
    </div>
  );
};
