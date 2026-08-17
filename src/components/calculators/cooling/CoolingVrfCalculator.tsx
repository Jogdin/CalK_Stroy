import React, { useState } from 'react';
import {
  CoolingZone,
  CoolantType,
  calculateChillerAndBufferTank,
  RefrigerantType,
  IndoorUnitNode,
  calculateVrfPiping,
  calculateRefrigerantSafety
} from '../../../core/calculations';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { SnipTooltip } from '../../common/SnipTooltip';
import { ChillerHydronicDiagramSvg } from '../../visualizations/ChillerHydronicDiagramSvg';
import { VrfTreeDiagramSvg } from '../../visualizations/VrfTreeDiagramSvg';
import {
  ThermometerSnowflake,
  Layers,
  ShieldAlert,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Fan,
  HelpCircle
} from 'lucide-react';

type TabType = 'chiller' | 'vrf' | 'safety';

export const CoolingVrfCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('chiller');

  // ==========================================
  // 1. СОСТОЯНИЕ: ЧИЛЛЕР И БУФЕРНЫЙ БАК
  // ==========================================
  const [zones, setZones] = useState<CoolingZone[]>([
    { id: '1', name: 'Офис OpenSpace (Этаж 1)', heatLoadKw: 25.0 },
    { id: '2', name: 'Конференц-зал', heatLoadKw: 15.0 },
    { id: '3', name: 'Серверная', heatLoadKw: 12.0 },
    { id: '4', name: 'Офисные кабинеты (Этаж 2)', heatLoadKw: 20.0 }
  ]);
  const [simultaneityFactor, setSimultaneityFactor] = useState<number>(0.85);
  const [safetyMarginFactor, setSafetyMarginFactor] = useState<number>(1.10);
  const [coolantType, setCoolantType] = useState<CoolantType>('water');
  const [tempSupply, setTempSupply] = useState<number>(7);
  const [tempReturn, setTempReturn] = useState<number>(12);
  const [minUnloadingStepPercent, setMinUnloadingStepPercent] = useState<number>(25);
  const [minCompressorRunTimeSec, setMinCompressorRunTimeSec] = useState<number>(360);
  const [allowedTempDifferential, setAllowedTempDifferential] = useState<number>(1.5);
  const [pipeNetworkVolumeLiters, setPipeNetworkVolumeLiters] = useState<number>(350);

  const chillerResult = calculateChillerAndBufferTank({
    zones,
    simultaneityFactor,
    safetyMarginFactor,
    coolantType,
    tempSupply,
    tempReturn,
    minUnloadingStepPercent,
    minCompressorRunTimeSec,
    allowedTempDifferential,
    pipeNetworkVolumeLiters
  });

  const handleAddZone = () => {
    const newId = String(Date.now());
    setZones([
      ...zones,
      { id: newId, name: `Помещение #${zones.length + 1}`, heatLoadKw: 10.0 }
    ]);
  };

  const handleRemoveZone = (id: string) => {
    if (zones.length <= 1) return;
    setZones(zones.filter(z => z.id !== id));
  };

  const handleUpdateZone = (id: string, field: 'name' | 'heatLoadKw', value: string | number) => {
    setZones(zones.map(z => {
      if (z.id === id) {
        return { ...z, [field]: value };
      }
      return z;
    }));
  };

  // ==========================================
  // 2. СОСТОЯНИЕ: VRF ТРАССИРОВКА И РЕФНЕТЫ
  // ==========================================
  const [outdoorCapacityKw, setOutdoorCapacityKw] = useState<number>(45.0);
  const [refrigerant, setRefrigerant] = useState<RefrigerantType>('R410A');
  const [factoryChargeKg, setFactoryChargeKg] = useState<number>(8.5);
  const [mainLineLengthM, setMainLineLengthM] = useState<number>(25);
  const [equivalentAllowancePercent, setEquivalentAllowancePercent] = useState<number>(15);

  const [indoorUnits, setIndoorUnits] = useState<IndoorUnitNode[]>([
    { id: 'u1', name: 'Кабинет директора', coolingCapacityKw: 7.1, branchPipeLengthM: 12, elevationDiffFromOutdoorM: 8, roomAreaM2: 28, roomHeightM: 3.0 },
    { id: 'u2', name: 'Переговорная', coolingCapacityKw: 5.6, branchPipeLengthM: 15, elevationDiffFromOutdoorM: 8, roomAreaM2: 20, roomHeightM: 3.0 },
    { id: 'u3', name: 'OpenSpace Зона 1', coolingCapacityKw: 14.0, branchPipeLengthM: 22, elevationDiffFromOutdoorM: 4, roomAreaM2: 60, roomHeightM: 3.0 },
    { id: 'u4', name: 'Серверная узкая', coolingCapacityKw: 4.5, branchPipeLengthM: 18, elevationDiffFromOutdoorM: 0, roomAreaM2: 12, roomHeightM: 2.8 },
    { id: 'u5', name: 'Приемная', coolingCapacityKw: 8.0, branchPipeLengthM: 10, elevationDiffFromOutdoorM: 4, roomAreaM2: 35, roomHeightM: 3.0 }
  ]);

  const handleAddIndoorUnit = () => {
    const newId = `u_${Date.now()}`;
    setIndoorUnits([
      ...indoorUnits,
      {
        id: newId,
        name: `Внутр. блок #${indoorUnits.length + 1}`,
        coolingCapacityKw: 5.6,
        branchPipeLengthM: 10,
        elevationDiffFromOutdoorM: 0,
        roomAreaM2: 25,
        roomHeightM: 3.0
      }
    ]);
  };

  const handleRemoveIndoorUnit = (id: string) => {
    if (indoorUnits.length <= 1) return;
    setIndoorUnits(indoorUnits.filter(u => u.id !== id));
  };

  const handleUpdateIndoorUnit = (id: string, field: keyof IndoorUnitNode, value: string | number) => {
    setIndoorUnits(indoorUnits.map(u => {
      if (u.id === id) {
        return { ...u, [field]: value };
      }
      return u;
    }));
  };

  const vrfResult = calculateVrfPiping({
    outdoorCapacityKw,
    refrigerant,
    factoryChargeKg,
    mainLineLengthM,
    indoorUnits,
    equivalentLengthAllowancePercent: equivalentAllowancePercent
  });

  // ==========================================
  // 3. СОСТОЯНИЕ: ПДК И АВАРИЙНАЯ ВЕНТИЛЯЦИЯ
  // ==========================================
  const [emergencyAirChangeRate, setEmergencyAirChangeRate] = useState<number>(8);

  const safetyResult = calculateRefrigerantSafety({
    refrigerant,
    totalSystemChargeKg: vrfResult.totalSystemChargeKg,
    rooms: indoorUnits.map(u => ({
      roomId: u.id,
      roomName: u.name,
      roomAreaM2: u.roomAreaM2,
      roomHeightM: u.roomHeightM,
      indoorUnitCapacityKw: u.coolingCapacityKw
    })),
    emergencyAirChangeRate
  });

  // Подготовка строк для отчета экспорта
  const exportSteps = activeTab === 'chiller'
    ? chillerResult.steps
    : activeTab === 'vrf'
    ? vrfResult.steps
    : safetyResult.steps;

  return (
    <div className="calculator-layout">
      {/* Шапка калькулятора с табами */}
      <div className="calc-header-tabs" style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('chiller')}
          className={`tab-button ${activeTab === 'chiller' ? 'active' : ''}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            border: activeTab === 'chiller' ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
            background: activeTab === 'chiller' ? 'rgba(56, 189, 248, 0.15)' : 'var(--bg-card)',
            color: activeTab === 'chiller' ? '#0284c7' : 'var(--text-secondary)',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <ThermometerSnowflake size={18} color={activeTab === 'chiller' ? '#0284c7' : '#94a3b8'} />
          <span>❄️ Чиллер и Бак-аккумулятор</span>
        </button>

        <button
          onClick={() => setActiveTab('vrf')}
          className={`tab-button ${activeTab === 'vrf' ? 'active' : ''}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            border: activeTab === 'vrf' ? '1px solid #a855f7' : '1px solid var(--border-subtle)',
            background: activeTab === 'vrf' ? 'rgba(168, 85, 247, 0.15)' : 'var(--bg-card)',
            color: activeTab === 'vrf' ? '#9333ea' : 'var(--text-secondary)',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Layers size={18} color={activeTab === 'vrf' ? '#9333ea' : '#94a3b8'} />
          <span>🌀 VRF трассировка и Рефнеты</span>
        </button>

        <button
          onClick={() => setActiveTab('safety')}
          className={`tab-button ${activeTab === 'safety' ? 'active' : ''}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            border: activeTab === 'safety' ? '1px solid #ef4444' : '1px solid var(--border-subtle)',
            background: activeTab === 'safety' ? 'rgba(239, 68, 68, 0.15)' : 'var(--bg-card)',
            color: activeTab === 'safety' ? '#dc2626' : 'var(--text-secondary)',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <ShieldAlert size={18} color={activeTab === 'safety' ? '#dc2626' : '#94a3b8'} />
          <span>🚨 ПДК и Аварийная вентиляция</span>
        </button>
      </div>

      {/* ========================================== */}
      {/* ВКЛАДКА 1: ЧИЛЛЕР И БУФЕРНЫЙ БАК */}
      {/* ========================================== */}
      {activeTab === 'chiller' && (
        <div className="calc-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '24px' }}>
          {/* Левая колонка: Ввод данных */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Блок списка зон */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Холодильные нагрузки зон / помещений
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Теплоизбытки от фанкойлов и приточных установок (СП 60.13330)
                  </p>
                </div>
                <button
                  onClick={handleAddZone}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: '#0284c7',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <Plus size={14} />
                  <span>Добавить зону</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '220px', overflowY: 'auto' }}>
                {zones.map((zone) => (
                  <div
                    key={zone.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1.8fr 1.2fr auto',
                      gap: '8px',
                      alignItems: 'center',
                      background: 'var(--bg-card-subtle)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      style={{ fontSize: '13px', padding: '6px 10px' }}
                      value={zone.name}
                      onChange={(e) => handleUpdateZone(zone.id, 'name', e.target.value)}
                      placeholder="Название зоны"
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input
                        type="number"
                        className="form-input"
                        style={{ fontSize: '13px', padding: '6px 8px', textAlign: 'right' }}
                        value={zone.heatLoadKw}
                        step="0.5"
                        min="0"
                        onChange={(e) => handleUpdateZone(zone.id, 'heatLoadKw', parseFloat(e.target.value) || 0)}
                      />
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>кВт</span>
                    </div>
                    <button
                      onClick={() => handleRemoveZone(zone.id)}
                      disabled={zones.length <= 1}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: zones.length <= 1 ? 'var(--text-muted)' : '#ef4444',
                        cursor: zones.length <= 1 ? 'not-allowed' : 'pointer',
                        padding: '4px'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Параметры хладоносителя и коэффициенты */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>
                Параметры гидравлического контура и чиллера
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>Хладоноситель:</span>
                    <SnipTooltip refId="chiller_buffer_tank" />
                  </label>
                  <select
                    className="form-input"
                    value={coolantType}
                    onChange={(e) => setCoolantType(e.target.value as CoolantType)}
                  >
                    <option value="water">Вода (100%)</option>
                    <option value="ethylene_20">Этиленгликоль 20% (-8.5°C)</option>
                    <option value="ethylene_30">Этиленгликоль 30% (-15°C)</option>
                    <option value="ethylene_40">Этиленгликоль 40% (-24°C)</option>
                    <option value="propylene_30">Пропиленгликоль 30% (-13°C)</option>
                    <option value="propylene_40">Пропиленгликоль 40% (-21°C)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Коэфф. одновременности (k_одн):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={simultaneityFactor}
                    step="0.05"
                    min="0.5"
                    max="1.0"
                    onChange={(e) => setSimultaneityFactor(parseFloat(e.target.value) || 0.85)}
                  />
                </div>

                <div>
                  <label className="form-label">Температура подачи / обратки (°C):</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="number"
                      className="form-input"
                      value={tempSupply}
                      step="0.5"
                      onChange={(e) => setTempSupply(parseFloat(e.target.value) || 7)}
                    />
                    <span>/</span>
                    <input
                      type="number"
                      className="form-input"
                      value={tempReturn}
                      step="0.5"
                      onChange={(e) => setTempReturn(parseFloat(e.target.value) || 12)}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Запас на потери в трассах (k_зап):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={safetyMarginFactor}
                    step="0.02"
                    min="1.0"
                    max="1.2"
                    onChange={(e) => setSafetyMarginFactor(parseFloat(e.target.value) || 1.10)}
                  />
                </div>

                <div>
                  <label className="form-label">Мин. ступень компрессора (%):</label>
                  <select
                    className="form-input"
                    value={minUnloadingStepPercent}
                    onChange={(e) => setMinUnloadingStepPercent(parseFloat(e.target.value) || 25)}
                  >
                    <option value={12.5}>12.5% (Винтовой / Инвертор)</option>
                    <option value={25}>25% (4-компрессорный)</option>
                    <option value={33}>33% (3-компрессорный)</option>
                    <option value={50}>50% (2-компрессорный)</option>
                    <option value={100}>100% (1-компрессорный on/off)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Мин. время работы компрессора (с):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={minCompressorRunTimeSec}
                    step="30"
                    min="180"
                    max="600"
                    onChange={(e) => setMinCompressorRunTimeSec(parseFloat(e.target.value) || 360)}
                  />
                </div>

                <div>
                  <label className="form-label">Допустимый гистерезис ΔT (°C):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={allowedTempDifferential}
                    step="0.1"
                    min="0.5"
                    max="3.0"
                    onChange={(e) => setAllowedTempDifferential(parseFloat(e.target.value) || 1.5)}
                  />
                </div>

                <div>
                  <label className="form-label">Объем труб и фанкойлов в сети (л):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={pipeNetworkVolumeLiters}
                    step="50"
                    min="0"
                    onChange={(e) => setPipeNetworkVolumeLiters(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Правая колонка: Результаты и Схема */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <ChillerHydronicDiagramSvg
              result={chillerResult}
              tempSupply={tempSupply}
              tempReturn={tempReturn}
              coolantProps={chillerResult.coolantProps}
            />

            {/* Карточки результатов */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>
                Сводные показатели подбора
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
                  <div style={{ fontSize: '11px', color: '#0284c7', fontWeight: 700 }}>ТРЕБУЕМАЯ МОЩНОСТЬ ЧИЛЛЕРА</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#0369a1', fontFamily: 'var(--font-mono)' }}>
                    {chillerResult.designCoolingLoadKw.toFixed(1)} кВт
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Σ нагр: {chillerResult.totalRawLoadKw.toFixed(1)} кВт</div>
                </div>

                <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(168, 85, 247, 0.25)' }}>
                  <div style={{ fontSize: '11px', color: '#9333ea', fontWeight: 700 }}>РАСХОД ХЛАДОНОСИТЕЛЯ</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#7e22ce', fontFamily: 'var(--font-mono)' }}>
                    {chillerResult.coolantFlowRateM3h.toFixed(2)} м³/ч
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>({chillerResult.coolantFlowRateLps.toFixed(2)} л/с)</div>
                </div>

                <div style={{ background: 'rgba(34, 197, 94, 0.1)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(34, 197, 94, 0.25)' }}>
                  <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700 }}>ОБЪЕМ БУФЕРНОГО БАКА</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#15803d', fontFamily: 'var(--font-mono)' }}>
                    {chillerResult.recommendedNominalTankLiters} л
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Расчетный: {chillerResult.bufferTankVolumeLiters.toFixed(0)} л</div>
                </div>

                <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                  <div style={{ fontSize: '11px', color: '#d97706', fontWeight: 700 }}>УДЕЛЬНЫЙ ОБЪЕМ СИСТЕМЫ</div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#b45309', fontFamily: 'var(--font-mono)' }}>
                    {chillerResult.specificVolumeLitersPerKw.toFixed(1)} л/кВт
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Норма: 10–25 л/кВт</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ВКЛАДКА 2: VRF ТРАССИРОВКА И РЕФНЕТЫ */}
      {/* ========================================== */}
      {activeTab === 'vrf' && (
        <div className="calc-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '24px' }}>
          {/* Левая колонка: Ввод параметров VRF */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Параметры наружного блока и хладагента */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Параметры VRF-системы и магистрали
                </h3>
                <SnipTooltip refId="vrf_piping_geometry" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label className="form-label">Тип хладагента:</label>
                  <select
                    className="form-input"
                    value={refrigerant}
                    onChange={(e) => setRefrigerant(e.target.value as RefrigerantType)}
                  >
                    <option value="R410A">R410A (ГФУ смесь, A1)</option>
                    <option value="R32">R32 (Дифторметан, A2L)</option>
                    <option value="R134a">R134a (A1)</option>
                    <option value="R407C">R407C (A1)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Мощность наружного блока (кВт):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={outdoorCapacityKw}
                    step="1"
                    min="10"
                    onChange={(e) => setOutdoorCapacityKw(parseFloat(e.target.value) || 45)}
                  />
                </div>

                <div>
                  <label className="form-label">Заводская заправка НБ (кг):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={factoryChargeKg}
                    step="0.5"
                    min="1"
                    onChange={(e) => setFactoryChargeKg(parseFloat(e.target.value) || 8.5)}
                  />
                </div>

                <div>
                  <label className="form-label">Длина главной магистрали (м):</label>
                  <input
                    type="number"
                    className="form-input"
                    value={mainLineLengthM}
                    step="5"
                    min="1"
                    onChange={(e) => setMainLineLengthM(parseFloat(e.target.value) || 25)}
                  />
                </div>
              </div>
            </div>

            {/* Список внутренних блоков */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Внутренние блоки и трассы ответвлений
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Мощность, длина трубы до рефнета и перепад высоты от НБ
                  </p>
                </div>
                <button
                  onClick={handleAddIndoorUnit}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: '#9333ea',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <Plus size={14} />
                  <span>Добавить блок</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '250px', overflowY: 'auto' }}>
                {indoorUnits.map((unit) => (
                  <div
                    key={unit.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1.5fr 1fr 1fr 1fr auto',
                      gap: '8px',
                      alignItems: 'center',
                      background: 'var(--bg-card-subtle)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      style={{ fontSize: '12px', padding: '6px 8px' }}
                      value={unit.name}
                      onChange={(e) => handleUpdateIndoorUnit(unit.id, 'name', e.target.value)}
                      placeholder="Название блока"
                    />

                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Мощность:</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <input
                          type="number"
                          className="form-input"
                          style={{ fontSize: '12px', padding: '4px 6px', textAlign: 'right' }}
                          value={unit.coolingCapacityKw}
                          step="0.5"
                          min="1"
                          onChange={(e) => handleUpdateIndoorUnit(unit.id, 'coolingCapacityKw', parseFloat(e.target.value) || 0)}
                        />
                        <span style={{ fontSize: '10px' }}>кВт</span>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Длина (L):</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <input
                          type="number"
                          className="form-input"
                          style={{ fontSize: '12px', padding: '4px 6px', textAlign: 'right' }}
                          value={unit.branchPipeLengthM}
                          step="1"
                          min="1"
                          onChange={(e) => handleUpdateIndoorUnit(unit.id, 'branchPipeLengthM', parseFloat(e.target.value) || 0)}
                        />
                        <span style={{ fontSize: '10px' }}>м</span>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Перепад (H):</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <input
                          type="number"
                          className="form-input"
                          style={{ fontSize: '12px', padding: '4px 6px', textAlign: 'right' }}
                          value={unit.elevationDiffFromOutdoorM}
                          step="1"
                          onChange={(e) => handleUpdateIndoorUnit(unit.id, 'elevationDiffFromOutdoorM', parseFloat(e.target.value) || 0)}
                        />
                        <span style={{ fontSize: '10px' }}>м</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveIndoorUnit(unit.id)}
                      disabled={indoorUnits.length <= 1}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: indoorUnits.length <= 1 ? 'var(--text-muted)' : '#ef4444',
                        cursor: indoorUnits.length <= 1 ? 'not-allowed' : 'pointer',
                        padding: '4px'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Правая колонка: Схема VRF и Проверка геометрии */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <VrfTreeDiagramSvg
              result={vrfResult}
              outdoorCapacityKw={outdoorCapacityKw}
            />

            {/* Проверка геометрических ограничений СП */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '14px' }}>
                Проверка геометрических ограничений трассы (СП 60 / Каталоги производителей)
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {vrfResult.geometryChecks.map((check, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: check.passed ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                      border: `1px solid ${check.passed ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {check.passed ? (
                        <CheckCircle2 size={16} color="#16a34a" />
                      ) : (
                        <AlertTriangle size={16} color="#ef4444" />
                      )}
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {check.checkName}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: check.passed ? '#15803d' : '#b91c1c', fontWeight: 700 }}>
                      {check.actualValue.toFixed(1)} {check.unit} / лимит: {check.limitValue} {check.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* ВКЛАДКА 3: ПДК И АВАРИЙНАЯ ВЕНТИЛЯЦИЯ */}
      {/* ========================================== */}
      {activeTab === 'safety' && (
        <div className="calc-grid" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '24px' }}>
          {/* Левая колонка: Параметры помещений для проверки ПДК */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Геометрия обслуживаемых помещений (СП 60 п. 9.14)
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Определение концентрации хладагента при аварийной разгерметизации
                  </p>
                </div>
                <SnipTooltip refId="refrigerant_safety_limit" />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '250px', overflowY: 'auto' }}>
                {indoorUnits.map((unit) => (
                  <div
                    key={unit.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1.5fr 1fr 1fr 1fr',
                      gap: '8px',
                      alignItems: 'center',
                      background: 'var(--bg-card-subtle)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {unit.name}
                    </div>

                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Площадь S:</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <input
                          type="number"
                          className="form-input"
                          style={{ fontSize: '12px', padding: '4px 6px', textAlign: 'right' }}
                          value={unit.roomAreaM2}
                          step="1"
                          min="2"
                          onChange={(e) => handleUpdateIndoorUnit(unit.id, 'roomAreaM2', parseFloat(e.target.value) || 0)}
                        />
                        <span style={{ fontSize: '10px' }}>м²</span>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Высота H:</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <input
                          type="number"
                          className="form-input"
                          style={{ fontSize: '12px', padding: '4px 6px', textAlign: 'right' }}
                          value={unit.roomHeightM}
                          step="0.1"
                          min="2"
                          onChange={(e) => handleUpdateIndoorUnit(unit.id, 'roomHeightM', parseFloat(e.target.value) || 0)}
                        />
                        <span style={{ fontSize: '10px' }}>м</span>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Объем V:</div>
                      <div style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                        {(unit.roomAreaM2 * unit.roomHeightM).toFixed(1)} м³
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Настройка аварийной вентиляции */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Требования к аварийной вентиляции (СП 60 п. 9.15)
                </h3>
                <SnipTooltip refId="refrigerant_emergency_vent" />
              </div>

              <div>
                <label className="form-label">Нормативная кратность аварийной вытяжки (крат/ч, не менее 8):</label>
                <input
                  type="number"
                  className="form-input"
                  value={emergencyAirChangeRate}
                  step="1"
                  min="8"
                  max="20"
                  onChange={(e) => setEmergencyAirChangeRate(parseFloat(e.target.value) || 8)}
                />
              </div>
            </div>
          </div>

          {/* Правая колонка: Статус безопасности и рекомендации */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Статус безопасности карточка */}
            <div
              className="glass-card"
              style={{
                padding: '24px',
                border: `2px solid ${safetyResult.overallPassed ? '#22c55e' : '#ef4444'}`,
                background: safetyResult.overallPassed ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                {safetyResult.overallPassed ? (
                  <CheckCircle2 size={32} color="#16a34a" />
                ) : (
                  <AlertTriangle size={32} color="#ef4444" />
                )}
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: safetyResult.overallPassed ? '#15803d' : '#b91c1c' }}>
                    {safetyResult.overallPassed ? 'СИСТЕМА БЕЗОПАСНА' : 'ПРЕВЫШЕНИЕ ПДК ХЛАДАГЕНТА!'}
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    ГОСТ EN 378-1 / СП 60.13330 (ПДК для {safetyResult.refrigerant.name} = {safetyResult.refrigerant.limitConcentrationKgM3} кг/м³)
                  </p>
                </div>
              </div>

              {/* Критическое помещение */}
              <div style={{ background: 'var(--bg-card)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', marginBottom: '14px' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  Критическое помещение наименьшего объема:
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  «{safetyResult.criticalRoom.roomName}» (V = {safetyResult.criticalRoom.roomVolumeM3.toFixed(1)} м³)
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '13px' }}>
                  <span>Расчетная концентрация:</span>
                  <span style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: safetyResult.criticalRoom.isSafe ? '#16a34a' : '#ef4444' }}>
                    {safetyResult.criticalRoom.concentrationKgM3.toFixed(4)} кг/м³ ({safetyResult.criticalRoom.percentOfLimit.toFixed(1)}% от ПДК)
                  </span>
                </div>
              </div>

              {/* Необходимость аварийной вытяжки */}
              {safetyResult.emergencyVentilationRequired && (
                <div style={{ background: 'rgba(239, 68, 68, 0.15)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b91c1c', fontWeight: 800, fontSize: '13px' }}>
                    <Fan size={18} />
                    <span>ТРЕБУЕТСЯ АВАРИЙНАЯ ВЕНТИЛЯЦИЯ:</span>
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#991b1b', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                    {safetyResult.criticalRoom.emergencyExhaustFlowRateM3h.toFixed(0)} м³/ч
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Кратность: {emergencyAirChangeRate} 1/ч, нижний забор (0.2–0.3 м от пола)
                  </div>
                </div>
              )}
            </div>

            {/* Инженерные рекомендации */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '12px' }}>
                Инженерные предписания СП 60.13330
              </h4>
              <ul style={{ paddingLeft: '20px', fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {safetyResult.safetyRecommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Блок формул и экспорт отчета */}
      <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <FormulaCard
          title="Инженерные формулы и нормативная база (СП 60.13330.2020 / ГОСТ EN 378)"
          formulas={[
            {
              title: 'Холодопроизводительность чиллера',
              formulaStr: 'Q_{чилл} = k_{зап} · k_{одн} · Σ Q_{изб, i}',
              substitutionStr: `${chillerResult.totalRawLoadKw.toFixed(1)} · ${simultaneityFactor} · ${safetyMarginFactor}`,
              resultStr: `${chillerResult.designCoolingLoadKw.toFixed(1)} кВт`,
              snipRef: 'СП 60.13330 Раздел 9'
            },
            {
              title: 'Расход хладоносителя',
              formulaStr: 'G_{хл} = (Q_{чилл} · 3600) / (c_p · ρ · ΔT)',
              substitutionStr: `(${chillerResult.designCoolingLoadKw.toFixed(1)} · 3600) / (${chillerResult.coolantProps.specificHeat} · ${chillerResult.coolantProps.density} · ${chillerResult.coolantDeltaT.toFixed(1)})`,
              resultStr: `${chillerResult.coolantFlowRateM3h.toFixed(2)} м³/ч (${chillerResult.coolantFlowRateLps.toFixed(2)} л/с)`,
              snipRef: 'СП 60.13330 п. 9.3'
            },
            {
              title: 'Объем буферного бака-аккумулятора',
              formulaStr: 'V_{бак} = (Q_{min} · τ_{min}) / (c_p · ρ · ΔT_{доп}) · 1000 - V_{сети}',
              substitutionStr: `(${chillerResult.minStepLoadKw.toFixed(2)} · ${minCompressorRunTimeSec}) / (${chillerResult.coolantProps.specificHeat} · ${chillerResult.coolantProps.density} · ${allowedTempDifferential}) · 1000 - ${pipeNetworkVolumeLiters}`,
              resultStr: `${chillerResult.bufferTankVolumeLiters.toFixed(0)} л (номинал ${chillerResult.recommendedNominalTankLiters} л)`,
              snipRef: 'СП 60.13330 / Eurovent'
            },
            {
              title: 'Концентрация хладагента при аварийной утечке',
              formulaStr: 'C = M_{полн} / V_{пом} ≤ C_{ПДК}',
              substitutionStr: `${vrfResult.totalSystemChargeKg.toFixed(2)} кг / ${safetyResult.criticalRoom.roomVolumeM3.toFixed(1)} м³`,
              resultStr: `${safetyResult.criticalRoom.concentrationKgM3.toFixed(4)} кг/м³ (ПДК = ${safetyResult.refrigerant.limitConcentrationKgM3} кг/м³)`,
              snipRef: 'СП 60.13330 п. 9.14 / ГОСТ EN 378'
            },
            {
              title: 'Расход аварийной механической вытяжки',
              formulaStr: 'L_{авар} = k_{крат} · V_{пом} (≥ 8 крат/ч)',
              substitutionStr: `${emergencyAirChangeRate} · ${safetyResult.criticalRoom.roomVolumeM3.toFixed(1)} м³`,
              resultStr: `${safetyResult.criticalRoom.emergencyExhaustFlowRateM3h.toFixed(0)} м³/ч`,
              snipRef: 'СП 60.13330 п. 9.15'
            }
          ]}
        />

        <ExportBar
          calculatorTitle={`Расчет ${activeTab === 'chiller' ? 'чиллера и буферной емкости' : activeTab === 'vrf' ? 'VRF трассировки' : 'безопасности хладагента и аварийной вентиляции'}`}
          snipCode="СП 60.13330.2020 / ГОСТ EN 378"
          inputs={{
            'Режим': activeTab === 'chiller' ? 'Чиллер и буферный бак' : activeTab === 'vrf' ? 'VRF трассировка' : 'Безопасность хладагента',
            'Хладагент / Хладоноситель': activeTab === 'chiller' ? chillerResult.coolantProps.name : vrfResult.refrigerant.name,
            'Расчетная мощность': `${activeTab === 'chiller' ? chillerResult.designCoolingLoadKw.toFixed(1) : vrfResult.totalIndoorCapacityKw.toFixed(1)} кВт`
          }}
          results={{
            'Холодопроизводительность': `${activeTab === 'chiller' ? chillerResult.designCoolingLoadKw.toFixed(1) : vrfResult.totalIndoorCapacityKw.toFixed(1)} кВт`,
            'Расход хладоносителя': `${chillerResult.coolantFlowRateM3h.toFixed(2)} м³/ч`,
            'Объем бака-аккумулятора': `${chillerResult.recommendedNominalTankLiters} л (расчетный ${chillerResult.bufferTankVolumeLiters.toFixed(0)} л)`,
            'Заправка хладагента': `Завод: ${factoryChargeKg} кг + Дозаправка: ${vrfResult.additionalChargeKg.toFixed(2)} кг = ${vrfResult.totalSystemChargeKg.toFixed(2)} кг`,
            'Безопасность ПДК': safetyResult.overallPassed ? 'В норме (Безопасно)' : `ПРЕВЫШЕНИЕ ПДК в ${safetyResult.criticalRoom.roomName} (${safetyResult.criticalRoom.concentrationKgM3.toFixed(3)} кг/м³)`
          }}
        />
      </div>
    </div>
  );
};
