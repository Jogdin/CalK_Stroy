import React, { useState } from 'react';
import { calcDuctAerodynamics } from '../../../core/calculations/aerodynamics';
import { DUCT_ROUGHNESS_VALUES, COMMON_KMS_ELEMENTS } from '../../../core/data/ductData';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { DuctSectionSvg } from '../../visualizations/DuctSectionSvg';
import { Wind, Gauge, Layers, Plus, Trash2 } from 'lucide-react';

export const DuctCalculator: React.FC = () => {
  const [airFlowM3h, setAirFlowM3h] = useState<number>(1800);
  const [shape, setShape] = useState<'round' | 'rectangular'>('round');
  const [targetVelocity, setTargetVelocity] = useState<number>(4.5);
  const [lengthM, setLengthM] = useState<number>(25);
  const [roughnessMm, setRoughnessMm] = useState<number>(0.1);
  const [airTempC, setAirTempC] = useState<number>(20);
  const [rectRatio, setRectRatio] = useState<number>(1.5);

  // Список выбранных КМС
  const [kmsList, setKmsList] = useState<{ id: string; name: string; zeta: number; count: number }[]>([
    { id: '1', name: 'Отвод круглый 90° (R = D)', zeta: 0.35, count: 2 },
    { id: '2', name: 'Решетка приточная регулируемая', zeta: 1.8, count: 1 }
  ]);

  const result = calcDuctAerodynamics({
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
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
              'Рекомендуемое сечение': result.recommendedStandardSize,
              'Фактическая скорость, м/с': result.actualVelocityMs,
              'Динамическое давление, Па': result.dynamicPressurePa,
              'Удельные потери на трение (R), Па/м': result.frictionLossPaPerM,
              'Потери на трение (R·l), Па': result.totalFrictionLossPa,
              'Суммарный КМС (Σζ)': result.kmsTotalZeta,
              'Местные потери (Z), Па': result.localLossPa,
              'Полные потери давления (ΔP), Па': result.totalPressureLossPa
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
        <DuctSectionSvg ductResult={result} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {/* Velocity KPI */}
          <div className="glass-card">
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Фактическая скорость (v):
            </div>
            <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: result.actualVelocityMs <= 6.0 ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>
              {result.actualVelocityMs} м/с
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Площадь: {result.areaM2} м² (d_экв = {result.equivalentDiameterMm} мм)
            </div>
          </div>

          {/* Dynamic Pressure KPI */}
          <div className="glass-card">
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Динамическое давление (Pдин):
            </div>
            <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
              {result.dynamicPressurePa} Па
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Плотность воздуха ρ = {result.airDensityKgM3} кг/м³
            </div>
          </div>

          {/* Total Loss KPI */}
          <div className="glass-card" style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Полное падение давления (ΔP):
            </div>
            <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
              {result.totalPressureLossPa} Па
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Трение: {result.totalFrictionLossPa} Па ({result.frictionLossPaPerM} Па/м) + КМС: {result.localLossPa} Па
            </div>
          </div>
        </div>
      </div>

      {/* Local Resistances (KMS) Builder */}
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
                Z = {(item.zeta * item.count * result.dynamicPressurePa).toFixed(1)} Па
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

      {/* Step-by-step Formulas */}
      <FormulaCard
        formulas={result.formulas}
        isPassed={result.actualVelocityMs <= 7.0}
        passMessage="Скорость и аэродинамические параметры соответствуют нормам СП 60"
        failMessage="Внимание: скорость превышает 7.0 м/с, рекомендуется увеличить сечение для снижения шума"
      />
    </div>
  );
};
