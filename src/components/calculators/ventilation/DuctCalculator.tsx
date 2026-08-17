import React, { useState } from 'react';
import { calcDuctAerodynamics } from '../../../core/calculations/aerodynamics';
import { calcAcoustics, FAN_SPEC_DATA, ROOM_NORMS_DATA, SILENCER_DATA } from '../../../core/calculations/acoustics';
import { calcAirJet, DIFFUSER_SPECS } from '../../../core/calculations/airDistribution';
import { DUCT_ROUGHNESS_VALUES, COMMON_KMS_ELEMENTS } from '../../../core/data/ductData';
import {
  FanType,
  RoomCategoryAcoustic,
  SilencerType,
  DiffuserType,
  AcousticDuctSegment
} from '../../../core/types';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { DuctSectionSvg } from '../../visualizations/DuctSectionSvg';
import { AcousticSpectrumSvg } from '../../visualizations/AcousticSpectrumSvg';
import { AirJetProfileSvg } from '../../visualizations/AirJetProfileSvg';
import {
  Wind,
  Volume2,
  Compass,
  Plus,
  Trash2,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Sparkles
} from 'lucide-react';

export const DuctCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'aerodynamics' | 'acoustics' | 'airDistribution'>('aerodynamics');

  // ==========================================
  // TAB 1: AERODYNAMICS STATE
  // ==========================================
  const [airFlowM3h, setAirFlowM3h] = useState<number>(1800);
  const [shape, setShape] = useState<'round' | 'rectangular'>('round');
  const [targetVelocity, setTargetVelocity] = useState<number>(4.5);
  const [lengthM, setLengthM] = useState<number>(25);
  const [roughnessMm, setRoughnessMm] = useState<number>(0.1);
  const [airTempC, setAirTempC] = useState<number>(20);
  const [rectRatio, setRectRatio] = useState<number>(1.5);

  const [kmsList, setKmsList] = useState<{ id: string; name: string; zeta: number; count: number }[]>([
    { id: '1', name: 'Отвод круглый 90° (R = D)', zeta: 0.35, count: 2 },
    { id: '2', name: 'Решетка приточная регулируемая', zeta: 1.8, count: 1 }
  ]);

  const aeroResult = calcDuctAerodynamics({
    airFlowM3h,
    targetVelocityMs: targetVelocity,
    shape,
    roughnessMm,
    airTempC,
    lengthM,
    rectRatio,
    kmsList
  });

  const handleAddKms = (elementId: string) => {
    const el = COMMON_KMS_ELEMENTS.find((k) => k.id === elementId) || COMMON_KMS_ELEMENTS[0];
    setKmsList([...kmsList, { id: Date.now().toString(), name: el.name, zeta: el.zeta, count: 1 }]);
  };

  const handleRemoveKms = (id: string) => {
    setKmsList(kmsList.filter((k) => k.id !== id));
  };

  const handleUpdateKmsCount = (id: string, count: number) => {
    setKmsList(kmsList.map((k) => (k.id === id ? { ...k, count: Math.max(1, count) } : k)));
  };

  // ==========================================
  // TAB 2: ACOUSTICS STATE (СП 51.13330)
  // ==========================================
  const [acousticsAirFlowM3h, setAcousticsAirFlowM3h] = useState<number>(2500);
  const [acousticsTotalPressurePa, setAcousticsTotalPressurePa] = useState<number>(450);
  const [fanType, setFanType] = useState<FanType>('duct_rectangular');
  const [roomCategory, setRoomCategory] = useState<RoomCategoryAcoustic>('office_exec');
  const [silencerType, setSilencerType] = useState<SilencerType>('splitter_100_1000');
  const [bendsCount90, setBendsCount90] = useState<number>(2);
  const [branchesCount, setBranchesCount] = useState<number>(2);
  const [distanceFromDiffuserM, setDistanceFromDiffuserM] = useState<number>(2.0);
  const [diffusersCountInRoom, setDiffusersCountInRoom] = useState<number>(2);
  const [roomVolumeM3, setRoomVolumeM3] = useState<number>(120);
  const [ductSegments, setDuctSegments] = useState<AcousticDuctSegment[]>([
    { id: '1', name: 'Магистраль оцинкованная', lengthM: 15, shape: 'rectangular', diameterOrWidthMm: 400, heightMm: 250, isInsulated: false },
    { id: '2', name: 'Отвод в помещение (изолированный)', lengthM: 4, shape: 'round', diameterOrWidthMm: 200, isInsulated: true }
  ]);

  const acousticsResult = calcAcoustics({
    airFlowM3h: acousticsAirFlowM3h,
    totalPressurePa: acousticsTotalPressurePa,
    fanType,
    ductSegments,
    bendsCount90,
    branchesCount,
    silencerType,
    roomCategory,
    distanceFromDiffuserM,
    diffusersCountInRoom,
    roomVolumeM3
  });

  // ==========================================
  // TAB 3: AIR DISTRIBUTION STATE (СП 60 Прил. К)
  // ==========================================
  const [diffuserType, setDiffuserType] = useState<DiffuserType>('ceiling_4way');
  const [jetAirFlowM3h, setJetAirFlowM3h] = useState<number>(400);
  const [supplyTempC, setSupplyTempC] = useState<number>(16); // охлаждение притока 16°C
  const [roomTempC, setRoomTempC] = useState<number>(22);
  const [roomLengthM, setRoomLengthM] = useState<number>(6.0);
  const [roomHeightM, setRoomHeightM] = useState<number>(3.0);
  const [diffuserMountHeightM, setDiffuserMountHeightM] = useState<number>(2.8);
  const [isCeilingAttached, setIsCeilingAttached] = useState<boolean>(true);
  const [targetDistanceM, setTargetDistanceM] = useState<number>(3.5);

  const jetResult = calcAirJet({
    diffuserType,
    airFlowM3h: jetAirFlowM3h,
    supplyTempC,
    roomTempC,
    roomLengthM,
    roomHeightM,
    diffuserMountHeightM,
    isCeilingAttached,
    targetDistanceM
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('aerodynamics')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: activeTab === 'aerodynamics' ? '#10b981' : 'var(--bg-card)',
            color: activeTab === 'aerodynamics' ? '#fff' : 'var(--text-secondary)',
            border: '1px solid',
            borderColor: activeTab === 'aerodynamics' ? '#10b981' : 'var(--border-subtle)',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Wind size={16} />
          <span>1. Аэродинамика воздуховодов (СП 60)</span>
        </button>

        <button
          onClick={() => setActiveTab('acoustics')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: activeTab === 'acoustics' ? '#3b82f6' : 'var(--bg-card)',
            color: activeTab === 'acoustics' ? '#fff' : 'var(--text-secondary)',
            border: '1px solid',
            borderColor: activeTab === 'acoustics' ? '#3b82f6' : 'var(--border-subtle)',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Volume2 size={16} />
          <span>2. Акустический расчет сети (СП 51.13330)</span>
        </button>

        <button
          onClick={() => setActiveTab('airDistribution')}
          className="btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: activeTab === 'airDistribution' ? '#06b6d4' : 'var(--bg-card)',
            color: activeTab === 'airDistribution' ? '#fff' : 'var(--text-secondary)',
            border: '1px solid',
            borderColor: activeTab === 'airDistribution' ? '#06b6d4' : 'var(--border-subtle)',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Compass size={16} />
          <span>3. Воздухораспределение и приточные струи</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: AERODYNAMICS */}
      {/* ========================================================================= */}
      {activeTab === 'aerodynamics' && (
        <>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="snip-badge">СП 60.13330.2020</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Отопление, вентиляция и кондиционирование</span>
                </div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
                  Аэродинамический расчет воздуховодов и подбор сечений
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Подбор круглых/прямоугольных сечений из стандартного ряда, расчет трения по формуле Альтшуля и местных сопротивлений.
                </p>
              </div>

              <ExportBar
                calculatorTitle="Аэродинамический расчет воздуховода"
                snipCode="СП 60.13330.2020 Приложение И"
                inputData={{
                  'Расход воздуха (L), м³/ч': airFlowM3h,
                  'Форма сечения': shape === 'round' ? 'Круглое' : 'Прямоугольное',
                  'Целевая скорость, м/с': targetVelocity,
                  'Длина воздуховода, м': lengthM,
                  'Шероховатость k, мм': roughnessMm,
                  'Температура воздуха, °C': airTempC
                }}
                resultsData={{
                  'Рекомендуемое сечение': aeroResult.recommendedStandardSize,
                  'Фактическая скорость, м/с': aeroResult.actualVelocityMs,
                  'Динамическое давление, Па': aeroResult.dynamicPressurePa,
                  'Удельные потери на трение (R), Па/м': aeroResult.frictionLossPaPerM,
                  'Потери на трение (R·l), Па': aeroResult.totalFrictionLossPa,
                  'Суммарный КМС (Σζ)': aeroResult.kmsTotalZeta,
                  'Местные потери (Z), Па': aeroResult.localLossPa,
                  'Полные потери давления (ΔP), Па': aeroResult.totalPressureLossPa
                }}
                formulas={aeroResult.formulas}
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
                  step={50}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Форма сечения</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={shape}
                  onChange={(e) => setShape(e.target.value as 'round' | 'rectangular')}
                >
                  <option value="round">Круглое сечение (⌀ D)</option>
                  <option value="rectangular">Прямоугольное (A × B)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Рекомендуемая скорость, м/с</span>
                  <SnipTooltip refId="duct_velocity" />
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={targetVelocity}
                  onChange={(e) => setTargetVelocity(parseFloat(e.target.value) || 4.5)}
                  step={0.5}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Длина участка (l), м</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={lengthM}
                  onChange={(e) => setLengthM(parseFloat(e.target.value) || 10)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Материал / шероховатость</span>
                </label>
                <select
                  className="form-select"
                  value={roughnessMm}
                  onChange={(e) => setRoughnessMm(parseFloat(e.target.value))}
                >
                  {DUCT_ROUGHNESS_VALUES.map((r) => (
                    <option key={r.id} value={r.kMm}>
                      {r.name} (k={r.kMm} мм)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Visual Section & KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 300px) 1fr', gap: '20px' }}>
            <DuctSectionSvg ductResult={aeroResult} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div className="glass-card">
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Фактическая скорость (v):
                </div>
                <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: aeroResult.actualVelocityMs <= 6.0 ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>
                  {aeroResult.actualVelocityMs} м/с
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Площадь: {aeroResult.areaM2} м² (d_экв = {aeroResult.equivalentDiameterMm} мм)
                </div>
              </div>

              <div className="glass-card">
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Динамическое давление (Pдин):
                </div>
                <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {aeroResult.dynamicPressurePa} Па
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Плотность воздуха ρ = {aeroResult.airDensityKgM3} кг/м³
                </div>
              </div>

              <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Полное падение давления (ΔP):
                </div>
                <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                  {aeroResult.totalPressureLossPa} Па
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Трение: {aeroResult.totalFrictionLossPa} Па ({aeroResult.frictionLossPaPerM} Па/м) + КМС: {aeroResult.localLossPa} Па
                </div>
              </div>
            </div>
          </div>

          {/* KMS Section */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>
                  Местные сопротивления на участке (КМС Σζ)
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Отводы, переходы, клапаны, решетки и шумоглушители по СП 60.13330
                </p>
              </div>

              <button
                className="btn btn-primary"
                style={{ padding: '6px 14px', fontSize: '13px' }}
                onClick={() => handleAddKms(COMMON_KMS_ELEMENTS[0].id)}
              >
                <Plus size={16} /> Добавить элемент КМС
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {kmsList.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(200px, 2fr) 100px 100px 100px 40px',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '10px 14px',
                    background: 'var(--bg-input)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <div>
                    <select
                      className="form-select"
                      value={item.name}
                      onChange={(e) => {
                        const el = COMMON_KMS_ELEMENTS.find((k) => k.name === e.target.value);
                        if (el) {
                          setKmsList(
                            kmsList.map((k) =>
                              k.id === item.id ? { ...k, name: el.name, zeta: el.zeta } : k
                            )
                          );
                        }
                      }}
                    >
                      {COMMON_KMS_ELEMENTS.map((el) => (
                        <option key={el.id} value={el.name}>
                          {el.name} (ζ={el.zeta})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="font-mono" style={{ fontSize: '13px', textAlign: 'center' }}>
                    ζ = {item.zeta}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input
                        type="number"
                        className="form-input font-mono"
                        style={{ padding: '6px' }}
                        value={item.count}
                        onChange={(e) => handleUpdateKmsCount(item.id, parseInt(e.target.value) || 1)}
                        min={1}
                      />
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>шт</span>
                    </div>
                  </div>

                  <div className="font-mono" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-brand)' }}>
                    Z = {(item.zeta * item.count * aeroResult.dynamicPressurePa).toFixed(1)} Па
                  </div>

                  <button
                    className="btn btn-outline"
                    style={{ padding: '6px', color: '#ef4444' }}
                    onClick={() => handleRemoveKms(item.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <FormulaCard
            formulas={aeroResult.formulas}
            isPassed={aeroResult.actualVelocityMs <= 7.0}
            passMessage="Скорость и аэродинамические параметры соответствуют нормам СП 60"
            failMessage="Внимание: скорость превышает 7.0 м/с, рекомендуется увеличить сечение для снижения шума"
          />
        </>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ACOUSTICS (СП 51.13330) */}
      {/* ========================================================================= */}
      {activeTab === 'acoustics' && (
        <>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="snip-badge">СП 51.13330.2011</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Защита от шума вентиляционных систем</span>
                </div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
                  Акустический расчет сети и подбор шумоглушителей
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Определение октавной звуковой мощности вентилятора (63–8000 Гц), расчет затухания в воздуховодах, поворотах, ответвлениях и подбор шумоглушителя до санитарных норм.
                </p>
              </div>

              <ExportBar
                calculatorTitle="Акустический расчет вентиляционной сети"
                snipCode="СП 51.13330.2011"
                inputData={{
                  'Тип вентилятора': FAN_SPEC_DATA[fanType].name,
                  'Расход воздуха, м³/ч': acousticsAirFlowM3h,
                  'Полное давление, Па': acousticsTotalPressurePa,
                  'Категория помещения': ROOM_NORMS_DATA[roomCategory].name,
                  'Шумоглушитель': SILENCER_DATA[silencerType].name,
                  'Расстояние до решетки, м': distanceFromDiffuserM,
                  'Количество диффузоров в комнате': diffusersCountInRoom
                }}
                resultsData={{
                  'Звуковая мощность вентилятора, дБА': acousticsResult.totalFanPowerDba,
                  'Уровень шума в расчетной точке, дБА': acousticsResult.totalRoomNoiseDba,
                  'Предельно допустимый уровень шума, дБА': acousticsResult.noiseLimitDba,
                  'Соответствие СП 51': acousticsResult.isCompliant ? 'СООТВЕТСТВУЕТ НОРМЕ' : 'ПРЕВЫШЕНИЕ (требуется шумоглушитель)',
                  'Требуемое затухание, дБА': acousticsResult.requiredAttenuationDba || 0,
                  'Рекомендованный глушитель': acousticsResult.recommendedSilencerName
                }}
                formulas={acousticsResult.formulas}
              />
            </div>

            {/* Inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Тип вентилятора</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={fanType}
                  onChange={(e) => setFanType(e.target.value as FanType)}
                >
                  {Object.entries(FAN_SPEC_DATA).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name} (Lw,уд = {v.lws} дБ)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Расход вентилятора (L), м³/ч</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={acousticsAirFlowM3h}
                  onChange={(e) => setAcousticsAirFlowM3h(parseFloat(e.target.value) || 100)}
                  step={100}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Полное давление вентилятора, Па</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={acousticsTotalPressurePa}
                  onChange={(e) => setAcousticsTotalPressurePa(parseFloat(e.target.value) || 50)}
                  step={50}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Назначение помещения (СП 51)</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={roomCategory}
                  onChange={(e) => setRoomCategory(e.target.value as RoomCategoryAcoustic)}
                >
                  {Object.entries(ROOM_NORMS_DATA).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name} (≤ {v.limitDba} дБА)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Выбранный шумоглушитель</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={silencerType}
                  onChange={(e) => setSilencerType(e.target.value as SilencerType)}
                >
                  {Object.entries(SILENCER_DATA).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Отводов 90° / Ответвлений</span>
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={bendsCount90}
                    onChange={(e) => setBendsCount90(parseInt(e.target.value) || 0)}
                    placeholder="Отводов"
                    min={0}
                  />
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={branchesCount}
                    onChange={(e) => setBranchesCount(parseInt(e.target.value) || 0)}
                    placeholder="Ветвей"
                    min={0}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SVG Spectrum Graphic */}
          <AcousticSpectrumSvg acousticsResult={acousticsResult} />

          {/* Formula verification */}
          <FormulaCard
            formulas={acousticsResult.formulas}
            isPassed={acousticsResult.isCompliant}
            passMessage="Уровень шума в расчетной точке полностью соответствует санитарным нормам СП 51.13330"
            failMessage={`Внимание: Превышение шума на ${acousticsResult.requiredAttenuationDba} дБА. ${acousticsResult.recommendedSilencerName}`}
          />
        </>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: AIR DISTRIBUTION (СП 60 ПРИЛОЖЕНИЕ К) */}
      {/* ========================================================================= */}
      {activeTab === 'airDistribution' && (
        <>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="snip-badge">СП 60.13330.2020 Приложение К</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Струйные течения и воздухораспределители</span>
                </div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
                  Расчет дальнобойности и траектории приточных струй
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Расчет затухания скорости и температуры, числа Архимеда (всплывание/опускание неизотермической струи), эффекта Коанда и проверка комфорта в рабочей зоне.
                </p>
              </div>

              <ExportBar
                calculatorTitle="Воздухораспределение и приточные струи"
                snipCode="СП 60.13330.2020 Приложение К"
                inputData={{
                  'Тип диффузора': jetResult.diffuserName,
                  'Расход через диффузор, м³/ч': jetAirFlowM3h,
                  'Температура притока, °C': supplyTempC,
                  'Температура помещения, °C': roomTempC,
                  'Длина помещения, м': roomLengthM,
                  'Высота помещения, м': roomHeightM,
                  'Настилание на потолок': isCeilingAttached ? 'Да (k=1.41)' : 'Нет'
                }}
                resultsData={{
                  'Начальная скорость истечения v₀, м/с': jetResult.initialVelocityMs,
                  'Число Архимеда Ar': jetResult.archimedesNumber,
                  'Дальнобойность до 0.2 м/с, м': jetResult.throwDistanceTo02Ms,
                  'Дальнобойность до 0.5 м/с, м': jetResult.throwDistanceTo05Ms,
                  'Скорость в рабочей зоне, м/с': jetResult.workingZoneEntryVelocityMs,
                  'Температурный перепад в рабочей зоне, °C': jetResult.workingZoneEntryTempDiffC,
                  'Проверка по СП 60': jetResult.isVelocityCompliant ? 'СООТВЕТСТВУЕТ (комфортно)' : 'ПРЕВЫШЕНИЕ СКОРОСТИ (сквозняк)'
                }}
                formulas={jetResult.formulas}
              />
            </div>

            {/* Inputs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '20px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Тип воздухораспределителя</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={diffuserType}
                  onChange={(e) => setDiffuserType(e.target.value as DiffuserType)}
                >
                  {Object.entries(DIFFUSER_SPECS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.name} (m = {v.m})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Расход на диффузор (L), м³/ч</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={jetAirFlowM3h}
                  onChange={(e) => setJetAirFlowM3h(parseFloat(e.target.value) || 50)}
                  step={50}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Температура притока t_пр, °C</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={supplyTempC}
                  onChange={(e) => setSupplyTempC(parseFloat(e.target.value) || 16)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Температура в помещении t_пом, °C</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={roomTempC}
                  onChange={(e) => setRoomTempC(parseFloat(e.target.value) || 22)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Длина / Высота комнаты, м</span>
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={roomLengthM}
                    onChange={(e) => setRoomLengthM(parseFloat(e.target.value) || 6)}
                    placeholder="Длина L"
                    step={0.5}
                  />
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={roomHeightM}
                    onChange={(e) => setRoomHeightM(parseFloat(e.target.value) || 3)}
                    placeholder="Высота H"
                    step={0.1}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Настилание струи (эффект Коанда)</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={isCeilingAttached ? 'true' : 'false'}
                  onChange={(e) => setIsCeilingAttached(e.target.value === 'true')}
                >
                  <option value="true">Настилание на потолок (k=1.41)</option>
                  <option value="false">Свободная ненастилающаяся струя</option>
                </select>
              </div>
            </div>
          </div>

          {/* Air Jet SVG Profile */}
          <AirJetProfileSvg
            jetResult={jetResult}
            roomLengthM={roomLengthM}
            roomHeightM={roomHeightM}
            diffuserMountHeightM={diffuserMountHeightM}
          />

          <FormulaCard
            formulas={jetResult.formulas}
            isPassed={jetResult.isVelocityCompliant && jetResult.isTempCompliant}
            passMessage="Подвижность воздуха и температурный перепад в рабочей зоне соответствуют нормам СП 60.13330"
            failMessage="Внимание: В рабочей зоне возможен дискомфорт (сквозняк или температурный градиент). Рекомендуется выбрать диффузор с большим углом рассеивания (m меньшей величины) или увеличить количество решеток"
          />
        </>
      )}
    </div>
  );
};
