import React, { useState } from 'react';
import { calcWallThermal } from '../../../core/calculations/thermal';
import { MATERIALS_DATABASE } from '../../../core/data/materialsData';
import { MaterialLayer } from '../../../core/types';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { WallThermalGradientSvg } from '../../visualizations/WallThermalGradientSvg';
import { Plus, Trash2, Layers, CheckCircle, AlertTriangle, Thermometer } from 'lucide-react';

export const ThermalCalculator: React.FC = () => {
  const [tInt, setTInt] = useState<number>(20);
  const [tExt, setTExt] = useState<number>(-25);
  const [rReq, setRReq] = useState<number>(3.15);
  const [humidityInt, setHumidityInt] = useState<number>(55);
  const [operatingZone, setOperatingZone] = useState<'A' | 'B'>('B');

  // Начальный пирог стены (Штукатурка + Газобетон D500 + Минвата + Штукатурка)
  const [layers, setLayers] = useState<MaterialLayer[]>([
    {
      id: '1',
      materialId: 'lime_plaster',
      name: 'Штукатурка известково-песчаная (внутр.)',
      thicknessMm: 20,
      lambda: 0.81,
      density: 1600,
      mu: 0.12
    },
    {
      id: '2',
      materialId: 'gas_concrete_d500',
      name: 'Газобетон автоклавный D500',
      thicknessMm: 300,
      lambda: 0.16,
      density: 500,
      mu: 0.20
    },
    {
      id: '3',
      materialId: 'mineral_wool_rigid',
      name: 'Минераловатные плиты фасадные (ρ=140)',
      thicknessMm: 100,
      lambda: 0.045,
      density: 140,
      mu: 0.49
    },
    {
      id: '4',
      materialId: 'cement_mortar',
      name: 'Защитно-декоративная штукатурка',
      thicknessMm: 10,
      lambda: 0.93,
      density: 1800,
      mu: 0.09
    }
  ]);

  const result = calcWallThermal(layers, tInt, tExt, rReq, humidityInt);

  const handleAddLayer = (materialId: string) => {
    const mat = MATERIALS_DATABASE.find((m) => m.id === materialId) || MATERIALS_DATABASE[0];
    const newLayer: MaterialLayer = {
      id: Date.now().toString(),
      materialId: mat.id,
      name: mat.name,
      thicknessMm: 50,
      lambda: operatingZone === 'A' ? mat.lambdaA : mat.lambdaB,
      density: mat.density,
      mu: mat.mu
    };
    setLayers([...layers, newLayer]);
  };

  const handleRemoveLayer = (id: string) => {
    if (layers.length <= 1) return;
    setLayers(layers.filter((l) => l.id !== id));
  };

  const handleUpdateThickness = (id: string, thicknessMm: number) => {
    setLayers(
      layers.map((l) => (l.id === id ? { ...l, thicknessMm: Math.max(1, thicknessMm) } : l))
    );
  };

  const handleUpdateMaterial = (id: string, matId: string) => {
    const mat = MATERIALS_DATABASE.find((m) => m.id === matId);
    if (!mat) return;
    setLayers(
      layers.map((l) =>
        l.id === id
          ? {
              ...l,
              materialId: mat.id,
              name: mat.name,
              lambda: operatingZone === 'A' ? mat.lambdaA : mat.lambdaB,
              density: mat.density,
              mu: mat.mu
            }
          : l
      )
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 50.13330.2024</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Тепловая защита зданий</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Теплотехнический расчет стены: R₀, точка росы и температурный перепад
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Послойный конструктор многослойной ограждающей конструкции с проверкой по нормам СП 50.13330.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Теплотехнический расчет R0 и точка росы"
            snipCode="СП 50.13330.2024"
            inputData={{
              'Внутренняя температура (tв), °C': tInt,
              'Наружная температура (tн), °C': tExt,
              'Относительная влажность внутри, %': humidityInt,
              'Требуемое Rreq, (м²·°C)/Вт': rReq,
              'Условия эксплуатации': operatingZone,
              'Количество слоев': layers.length
            }}
            resultsData={{
              'Фактическое R0, (м²·°C)/Вт': result.r0,
              'Требуемое Rreq, (м²·°C)/Вт': result.rReq,
              'Соответствие по R0': result.isPassed ? 'СООТВЕТСТВУЕТ' : 'НЕ СООТВЕТСТВУЕТ',
              'Температура внутр. поверхности, °C': result.tIntSurface,
              'Температурный перепад Δt, °C': result.deltaT,
              'Нормируемый перепад Δtn, °C': result.deltaTNorm,
              'Точка росы внутри, °C': result.dewPointInt,
              'Риск конденсата на поверхности': result.isCondensationSurfaceRisk ? 'ЕСТЬ' : 'НЕТ'
            }}
            formulas={result.formulas}
          />
        </div>

        {/* Global Parameters Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginTop: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>t внутр. (t_в), °C</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={tInt}
              onChange={(e) => setTInt(parseFloat(e.target.value) || 20)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>t наружн. (t_н), °C</span>
              <SnipTooltip refId="climate_t_cold_b" />
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={tExt}
              onChange={(e) => setTExt(parseFloat(e.target.value) || -25)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Влажность φ_в, %</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={humidityInt}
              onChange={(e) => setHumidityInt(parseFloat(e.target.value) || 55)}
              min={10}
              max={95}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>R_req, (м²·°C)/Вт</span>
              <SnipTooltip refId="thermal_r_req" />
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={rReq}
              onChange={(e) => setRReq(parseFloat(e.target.value) || 3.15)}
              step={0.05}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Зона влажности</span>
            </label>
            <select
              className="form-select font-mono"
              value={operatingZone}
              onChange={(e) => setOperatingZone(e.target.value as 'A' | 'B')}
            >
              <option value="B">Условия Б (Влажная / Нормальная)</option>
              <option value="A">Условия А (Сухая)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Layer Constructor & Thermal Diagram */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
        {/* Layers Table */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={20} className="text-blue-400" />
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>
                Послойный пирог конструкции (изнутри наружу)
              </h3>
            </div>

            <button
              className="btn btn-primary"
              style={{ padding: '6px 14px', fontSize: '13px' }}
              onClick={() => handleAddLayer(MATERIALS_DATABASE[0].id)}
            >
              <Plus size={16} />
              Добавить слой
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {layers.map((layer, idx) => (
              <div
                key={layer.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '36px minmax(200px, 2fr) 140px 140px 40px',
                  gap: '12px',
                  alignItems: 'center',
                  padding: '12px',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--text-brand)', textAlign: 'center' }}>
                  {idx + 1}
                </span>

                <div>
                  <select
                    className="form-select"
                    style={{ fontSize: '13px' }}
                    value={layer.materialId}
                    onChange={(e) => handleUpdateMaterial(layer.id, e.target.value)}
                  >
                    {MATERIALS_DATABASE.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (λ={operatingZone === 'A' ? m.lambdaA : m.lambdaB} Вт/м·°C, ρ={m.density})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      type="number"
                      className="form-input font-mono"
                      style={{ padding: '6px 10px' }}
                      value={layer.thicknessMm}
                      onChange={(e) => handleUpdateThickness(layer.id, parseFloat(e.target.value) || 10)}
                      step={5}
                      min={1}
                    />
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>мм</span>
                  </div>
                </div>

                <div className="font-mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  R = {(layer.thicknessMm / 1000 / (layer.lambda || 1)).toFixed(3)} м²·°C/Вт
                </div>

                <div>
                  <button
                    className="btn btn-outline"
                    style={{ padding: '6px', color: '#ef4444' }}
                    onClick={() => handleRemoveLayer(layer.id)}
                    title="Удалить слой"
                    disabled={layers.length <= 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Gradient SVG */}
        <WallThermalGradientSvg thermalResult={result} tInt={tInt} tExt={tExt} />
      </div>

      {/* Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
        {/* R0 KPI */}
        <div className={`glass-card ${result.isPassed ? 'border-emerald-500' : 'border-rose-500'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Приведенное R₀:</span>
            <SnipTooltip refId="thermal_r0" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: result.isPassed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
              {result.r0}
            </span>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>(м²·°C)/Вт</span>
          </div>
          <div style={{ marginTop: '6px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', color: result.isPassed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {result.isPassed ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
            <span>Требуемое R_req: {result.rReq} ({result.isPassed ? 'Норма выполнена' : 'Недостаточно утепления'})</span>
          </div>
        </div>

        {/* Delta T KPI */}
        <div className={`glass-card ${result.isDeltaTPassed ? 'border-emerald-500' : 'border-rose-500'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Температурный перепад Δt:</span>
            <SnipTooltip refId="thermal_temp_drop" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: result.isDeltaTPassed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
              {result.deltaT} °C
            </span>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>на поверхности</span>
          </div>
          <div style={{ marginTop: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            τ_int = {result.tIntSurface} °C (Нормируемый перепад ≤ {result.deltaTNorm} °C)
          </div>
        </div>

        {/* Dew Point Risk KPI */}
        <div className={`glass-card ${!result.isCondensationSurfaceRisk ? 'border-emerald-500' : 'border-rose-500'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Точка росы воздуха:</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: !result.isCondensationSurfaceRisk ? 'var(--accent-cyan)' : 'var(--accent-rose)' }}>
              {result.dewPointInt} °C
            </span>
          </div>
          <div style={{ marginTop: '6px', fontSize: '12px', color: !result.isCondensationSurfaceRisk ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {!result.isCondensationSurfaceRisk ? 'Конденсат на стене исключен' : 'ВНИМАНИЕ: Риск выпадения конденсата на поверхности!'}
          </div>
        </div>
      </div>

      {/* Step-by-step Formulas */}
      <FormulaCard
        formulas={result.formulas}
        isPassed={result.isPassed && result.isDeltaTPassed && !result.isCondensationSurfaceRisk}
        passMessage="Конструкция полностью удовлетворяет требованиям СП 50.13330.2024"
        failMessage="Внимание: требуется увеличить толщину утеплителя для соответствия СП 50"
      />
    </div>
  );
};
