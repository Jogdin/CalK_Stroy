import React, { useState } from 'react';
import { calcWallThermal } from '../../../core/calculations/thermal';
import { calculateWindowsThermal, WINDOW_PROFILES_DATA, GLAZINGS_DATA } from '../../../core/calculations/windowsThermal';
import { calculateBuildingEfficiency } from '../../../core/calculations/buildingEfficiency';
import { MATERIALS_DATABASE } from '../../../core/data/materialsData';
import {
  MaterialLayer,
  WindowProfileType,
  WindowGlazingType,
  WindowSpacerType,
  BuildingCategory
} from '../../../core/types';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { WallThermalGradientSvg } from '../../visualizations/WallThermalGradientSvg';
import { WindowThermalSvg } from '../../visualizations/WindowThermalSvg';
import { EnergyClassScaleSvg } from '../../visualizations/EnergyClassScaleSvg';
import {
  Plus,
  Trash2,
  Layers,
  CheckCircle,
  AlertTriangle,
  Thermometer,
  AppWindow,
  Building2,
  ShieldCheck,
  Zap
} from 'lucide-react';

export const ThermalCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'wall' | 'window' | 'building'>('wall');

  // ----------------------------------------------------
  // МОДУЛЬ 1: Многослойные ограждения (Стена / Покрытие)
  // ----------------------------------------------------
  const [tInt, setTInt] = useState<number>(20);
  const [tExt, setTExt] = useState<number>(-25);
  const [rReq, setRReq] = useState<number>(3.15);
  const [humidityInt, setHumidityInt] = useState<number>(55);
  const [operatingZone, setOperatingZone] = useState<'A' | 'B'>('B');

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

  const wallResult = calcWallThermal(layers, tInt, tExt, rReq, humidityInt);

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

  // ----------------------------------------------------
  // МОДУЛЬ 2: Светопрозрачные конструкции (Окна / Витражи)
  // ----------------------------------------------------
  const [windowWidthM, setWindowWidthM] = useState<number>(1.5);
  const [windowHeightM, setWindowHeightM] = useState<number>(1.8);
  const [selectedProfile, setSelectedProfile] = useState<WindowProfileType>('pvc_5cam');
  const [selectedGlazing, setSelectedGlazing] = useState<WindowGlazingType>('triple_4_14Ar_4_14Ar_4i');
  const [selectedSpacer, setSelectedSpacer] = useState<WindowSpacerType>('warm_edge');
  const [windowRReq, setWindowRReq] = useState<number>(0.60);

  const windowResult = calculateWindowsThermal({
    widthM: windowWidthM,
    heightM: windowHeightM,
    profileType: selectedProfile,
    glazingType: selectedGlazing,
    spacerType: selectedSpacer,
    tIntC: tInt,
    tExtC: tExt,
    humidityIntPercent: humidityInt,
    rReq: windowRReq
  });

  // ----------------------------------------------------
  // МОДУЛЬ 3: Удельная теплозащитная характеристика здания (СП 50 Раздел 10)
  // ----------------------------------------------------
  const [buildingCategory, setBuildingCategory] = useState<BuildingCategory>('residential');
  const [heatedVolumeM3, setHeatedVolumeM3] = useState<number>(4200);
  const [heatedFloorAreaM2, setHeatedFloorAreaM2] = useState<number>(1200);
  const [areaWallsM2, setAreaWallsM2] = useState<number>(1100);
  const [r0Walls, setR0Walls] = useState<number>(wallResult.r0);
  const [areaWindowsM2, setAreaWindowsM2] = useState<number>(240);
  const [r0Windows, setR0Windows] = useState<number>(windowResult.r0TotalWindow);
  const [areaRoofM2, setAreaRoofM2] = useState<number>(400);
  const [r0Roof, setR0Roof] = useState<number>(4.2);
  const [areaGroundFloorM2, setAreaGroundFloorM2] = useState<number>(400);
  const [r0GroundFloor, setR0GroundFloor] = useState<number>(3.8);
  const [gsop, setGsop] = useState<number>(4550);

  const buildingResult = calculateBuildingEfficiency({
    buildingCategory,
    heatedVolumeM3,
    heatedFloorAreaM2,
    areaWallsM2,
    r0Walls,
    areaWindowsM2,
    r0Windows,
    areaRoofM2,
    r0Roof,
    areaGroundFloorM2,
    r0GroundFloor,
    gsop
  });

  // Экспорт данных
  const getExportData = () => {
    if (activeTab === 'wall') {
      return {
        title: 'Теплотехнический расчет стены R0 и точка росы',
        snip: 'СП 50.13330.2024',
        inputs: {
          'Температура внутри, °C': tInt,
          'Температура снаружи, °C': tExt,
          'Влажность внутри, %': humidityInt,
          'Требуемое Rreq, (м²·°C)/Вт': rReq,
          'Количество слоев': layers.length
        },
        results: {
          'Приведенное R0, (м²·°C)/Вт': wallResult.r0,
          'Требуемое Rreq, (м²·°C)/Вт': wallResult.rReq,
          'Соответствие по R0': wallResult.isPassed ? 'СООТВЕТСТВУЕТ' : 'НЕ СООТВЕТСТВУЕТ',
          'Температура внутр. поверхности, °C': wallResult.tIntSurface,
          'Температурный перепад Δt, °C': wallResult.deltaT,
          'Точка росы, °C': wallResult.dewPointInt,
          'Риск конденсата': wallResult.isCondensationSurfaceRisk ? 'ЕСТЬ' : 'НЕТ'
        },
        formulas: wallResult.formulas
      };
    } else if (activeTab === 'window') {
      return {
        title: 'Расчет светопрозрачных конструкций (Оконный блок)',
        snip: 'СП 50.13330.2024 / ГОСТ 24866',
        inputs: {
          'Ширина, м': windowWidthM,
          'Высота, м': windowHeightM,
          'Профиль': WINDOW_PROFILES_DATA[selectedProfile]?.name,
          'Стеклопакет': GLAZINGS_DATA[selectedGlazing]?.name,
          'Дистанционная рамка': selectedSpacer === 'warm_edge' ? 'Теплая композитная' : 'Алюминиевая'
        },
        results: {
          'R0 окна, (м²·°C)/Вт': windowResult.r0TotalWindow,
          'R0 стеклопакета, (м²·°C)/Вт': windowResult.r0Glazing,
          'R0 рамы, (м²·°C)/Вт': windowResult.r0Frame,
          'Температура кромки, °C': windowResult.tEdgeSurfaceC,
          'Точка росы, °C': windowResult.dewPointC,
          'Риск конденсата на кромке': windowResult.isCondensationEdgeRisk ? 'ЕСТЬ' : 'НЕТ'
        },
        formulas: windowResult.formulas
      };
    } else {
      return {
        title: 'Удельная теплозащитная характеристика и класс энергоэффективности',
        snip: 'СП 50.13330.2024 Раздел 10 / Приказ № 399/пр',
        inputs: {
          'Назначение': buildingCategory,
          'Отапливаемый объем, м³': heatedVolumeM3,
          'Отапливаемая площадь, м²': heatedFloorAreaM2,
          'Площадь стен, м²': areaWallsM2,
          'Площадь окон, м²': areaWindowsM2,
          'Площадь кровли, м²': areaRoofM2,
          'ГСОП, °C·сут': gsop
        },
        results: {
          'Коэф. компактности k_комп, м⁻¹': buildingResult.compactnessFactor,
          'Удельная х-ка q_от^р, Вт/(м³·°C)': buildingResult.qDesignSpecificWPerM3K,
          'Нормируемая q_от^тр, Вт/(м³·°C)': buildingResult.qNormSpecificWPerM3K,
          'Отклонение δq, %': `${buildingResult.energyDeviationPercent}%`,
          'Класс энергоэффективности': buildingResult.energyClass,
          'Наименование класса': buildingResult.energyClassLabel
        },
        formulas: buildingResult.formulas
      };
    }
  };

  const exportInfo = getExportData();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Info */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 50.13330.2024</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Тепловая защита зданий</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Комплексный теплотехнический расчет ограждающих конструкций и энергопаспорт здания
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Послойные стены, светопрозрачные конструкции (окна/витражи) и удельная теплозащитная характеристика с классом энергоэффективности.
            </p>
          </div>

          <ExportBar
            calculatorTitle={exportInfo.title}
            snipCode={exportInfo.snip}
            inputData={exportInfo.inputs}
            resultsData={exportInfo.results}
            formulas={exportInfo.formulas}
          />
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('wall')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'wall' ? 'var(--accent-blue)' : 'var(--bg-input)',
              color: activeTab === 'wall' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Layers size={16} />
            <span>1. Многослойная стена / перекрытие</span>
          </button>

          <button
            onClick={() => setActiveTab('window')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'window' ? 'var(--accent-blue)' : 'var(--bg-input)',
              color: activeTab === 'window' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <AppWindow size={16} />
            <span>2. Оконные блоки и витражи</span>
          </button>

          <button
            onClick={() => setActiveTab('building')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'building' ? 'var(--accent-blue)' : 'var(--bg-input)',
              color: activeTab === 'building' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Building2 size={16} />
            <span>3. Удельная теплозащита и класс здания (СП 50)</span>
          </button>
        </div>

        {/* Global Climatic Conditions Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginTop: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Внутренняя температура (t_в), °C</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={tInt}
              onChange={(e) => setTInt(parseFloat(e.target.value) || 20)}
              step={0.5}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Наружная температура (t_н), °C</span>
              <SnipTooltip refId="climate_t_cold_b" />
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={tExt}
              onChange={(e) => setTExt(parseFloat(e.target.value) || -25)}
              step={0.5}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Влажность воздуха (φ_в), %</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={humidityInt}
              onChange={(e) => setHumidityInt(Math.max(10, Math.min(100, parseFloat(e.target.value) || 55)))}
              step={1}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Зона влажности</span>
            </label>
            <select
              className="form-select"
              value={operatingZone}
              onChange={(e) => setOperatingZone(e.target.value as 'A' | 'B')}
            >
              <option value="A">Зона А (Сухая / Нормальная)</option>
              <option value="B">Зона Б (Влажная / Расчетная)</option>
            </select>
          </div>
        </div>
      </div>

      {/* ==================================================== */}
      {/* TAB 1: МНОГОСЛОЙНЫЕ ОГРАЖДЕНИЯ (СТЕНЫ / ПОКРЫТИЯ)     */}
      {/* ==================================================== */}
      {activeTab === 'wall' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {/* Конструктор слоев стены */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={18} className="text-amber-400" />
                  <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Слои конструкции (изнутри наружу)</h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>R_req:</span>
                  <input
                    type="number"
                    className="form-input font-mono"
                    style={{ width: '80px', padding: '4px 8px', fontSize: '13px' }}
                    value={rReq}
                    onChange={(e) => setRReq(parseFloat(e.target.value) || 3.15)}
                    step={0.05}
                  />
                </div>
              </div>

              {/* Список слоев */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {layers.map((layer, index) => (
                  <div
                    key={layer.id}
                    style={{
                      padding: '12px',
                      background: 'var(--bg-input)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>
                        Слой #{index + 1}
                      </span>
                      {layers.length > 1 && (
                        <button
                          onClick={() => handleRemoveLayer(layer.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            padding: '2px'
                          }}
                          title="Удалить слой"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                          Материал слоя
                        </label>
                        <select
                          className="form-select"
                          style={{ fontSize: '12px', padding: '6px 8px' }}
                          value={layer.materialId}
                          onChange={(e) => handleUpdateMaterial(layer.id, e.target.value)}
                        >
                          {MATERIALS_DATABASE.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} (λ={operatingZone === 'A' ? m.lambdaA : m.lambdaB})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                          Толщина, мм
                        </label>
                        <input
                          type="number"
                          className="form-input font-mono"
                          style={{ fontSize: '12px', padding: '6px 8px' }}
                          value={layer.thicknessMm}
                          onChange={(e) => handleUpdateThickness(layer.id, parseFloat(e.target.value) || 0)}
                          step={5}
                          min={1}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Добавление слоя */}
              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                <select
                  id="add-mat-select"
                  className="form-select"
                  style={{ fontSize: '13px' }}
                  defaultValue={MATERIALS_DATABASE[2]?.id}
                >
                  {MATERIALS_DATABASE.map((m) => (
                    <option key={m.id} value={m.id}>
                      + {m.name}
                    </option>
                  ))}
                </select>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    const el = document.getElementById('add-mat-select') as HTMLSelectElement;
                    if (el) handleAddLayer(el.value);
                  }}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  <Plus size={16} /> Добавить слой
                </button>
              </div>
            </div>

            {/* Результаты и проверки */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="glass-card" style={{ borderTop: `3px solid ${wallResult.isPassed ? 'var(--accent-emerald)' : '#ef4444'}` }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '14px' }}>
                  Результаты теплотехнического расчета
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Приведенное R₀:</span>
                    <span className="font-mono" style={{ fontWeight: 800, color: wallResult.isPassed ? '#10b981' : '#ef4444', fontSize: '16px' }}>
                      {wallResult.r0} (м²·°C)/Вт
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Нормируемое R_req:</span>
                    <span className="font-mono" style={{ fontWeight: 700 }}>{wallResult.rReq} (м²·°C)/Вт</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Температура внутр. поверхности τ_int:</span>
                    <span className="font-mono" style={{ fontWeight: 700, color: '#38bdf8' }}>{wallResult.tIntSurface} °C</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Перепад Δt = t_в - τ_int:</span>
                    <span className="font-mono" style={{ fontWeight: 700, color: wallResult.isDeltaTPassed ? '#10b981' : '#ef4444' }}>
                      {wallResult.deltaT} °C (Норма ≤ {wallResult.deltaTNorm}°C)
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Точка росы t_d:</span>
                    <span className="font-mono" style={{ fontWeight: 700 }}>{wallResult.dewPointInt} °C</span>
                  </div>
                </div>

                <div style={{ marginTop: '14px', padding: '10px 14px', borderRadius: '8px', background: wallResult.isPassed ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {wallResult.isPassed ? <CheckCircle size={18} color="#10b981" /> : <AlertTriangle size={18} color="#ef4444" />}
                  <span style={{ fontSize: '13px', fontWeight: 600, color: wallResult.isPassed ? '#10b981' : '#ef4444' }}>
                    {wallResult.isPassed ? 'Теплозащита соответствует нормам СП 50.13330' : 'Требуется увеличение слоя утеплителя'}
                  </span>
                </div>
              </div>

              {/* Визуализация градиента стены */}
              <WallThermalGradientSvg
                thermalResult={wallResult}
                tInt={tInt}
                tExt={tExt}
              />
            </div>
          </div>

          <FormulaCard
            formulas={wallResult.formulas}
            isPassed={wallResult.isPassed}
            passMessage="Послойный теплотехнический расчет выполнен по СП 50.13330.2024"
          />
        </>
      )}

      {/* ==================================================== */}
      {/* TAB 2: СВЕТОПРОЗРАЧНЫЕ КОНСТРУКЦИИ (ОКНА И ВИТРАЖИ)    */}
      {/* ==================================================== */}
      {activeTab === 'window' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {/* Параметры оконного блока */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AppWindow size={18} className="text-cyan-400" />
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Параметры оконного блока и профиля</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Ширина окна (W), м</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={windowWidthM}
                    onChange={(e) => setWindowWidthM(Math.max(0.3, parseFloat(e.target.value) || 1.5))}
                    step={0.1}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Высота окна (H), м</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={windowHeightM}
                    onChange={(e) => setWindowHeightM(Math.max(0.3, parseFloat(e.target.value) || 1.8))}
                    step={0.1}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Тип оконного профиля (Рама/Створка)</span>
                  <SnipTooltip refId="windows_profile" />
                </label>
                <select
                  className="form-select"
                  value={selectedProfile}
                  onChange={(e) => setSelectedProfile(e.target.value as any)}
                >
                  <option value="pvc_3cam">ПВХ 3-камерный 58 мм (R_fr = 0.55)</option>
                  <option value="pvc_5cam">ПВХ 5-камерный 70 мм (R_fr = 0.78)</option>
                  <option value="pvc_6cam">ПВХ 6-камерный 82 мм премиум (R_fr = 0.95)</option>
                  <option value="alu_cold">Холодный алюминий без термомоста (R_fr = 0.18)</option>
                  <option value="alu_warm_24">Теплый алюминий термомост 24 мм (R_fr = 0.48)</option>
                  <option value="alu_warm_34">Теплый алюминий термомост 34 мм (R_fr = 0.68)</option>
                  <option value="wood_pine_68">Деревянный клееный брус сосна 68 мм (R_fr = 0.65)</option>
                  <option value="wood_oak_78">Деревянный клееный брус дуб 78 мм (R_fr = 0.75)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Формула стеклопакета</span>
                  <SnipTooltip refId="windows_glazing" />
                </label>
                <select
                  className="form-select"
                  value={selectedGlazing}
                  onChange={(e) => setSelectedGlazing(e.target.value as any)}
                >
                  <option value="single">Одинарное стекло 4 мм (R_gl = 0.17)</option>
                  <option value="double_4_16_4">Однокамерный СПО 24 мм (4-16-4, R_gl = 0.34)</option>
                  <option value="double_4_16Ar_4i">Однокамерный энергосберегающий 24 мм (4-16Ar-И4, R_gl = 0.62)</option>
                  <option value="triple_4_10_4_10_4">Двухкамерный СПД 32 мм (4-10-4-10-4, R_gl = 0.49)</option>
                  <option value="triple_4_14Ar_4_14Ar_4i">Двухкамерный СПД 40 мм (4-14Ar-4-14Ar-И4, R_gl = 0.78)</option>
                  <option value="triple_4i_14Ar_4_14Ar_4i">Двухкамерный мультифункционал (4И-14Ar-4-14Ar-И4, R_gl = 1.05)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Дистанционная рамка стеклопакета</span>
                </label>
                <select
                  className="form-select"
                  value={selectedSpacer}
                  onChange={(e) => setSelectedSpacer(e.target.value as any)}
                >
                  <option value="warm_edge">Теплая композитная рамка (TGI/Swisspacer, Ψ = 0.038)</option>
                  <option value="aluminum">Стандартная алюминиевая рамка (Ψ = 0.070)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Требуемое R_req для светопрозрачных конструкций</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={windowRReq}
                  onChange={(e) => setWindowRReq(parseFloat(e.target.value) || 0.6)}
                  step={0.05}
                />
              </div>
            </div>

            {/* Визуализация сечения окна */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <WindowThermalSvg
                result={windowResult}
                profileType={selectedProfile}
                glazingType={selectedGlazing}
                spacerType={selectedSpacer}
              />
            </div>
          </div>

          <FormulaCard
            formulas={windowResult.formulas}
            isPassed={windowResult.isPassedReq}
            passMessage="Расчет светопрозрачной конструкции выполнен по СП 50.13330.2024 и ГОСТ 24866"
          />
        </>
      )}

      {/* ==================================================== */}
      {/* TAB 3: УДЕЛЬНАЯ ТЕПЛОЗАЩИТА И КЛАСС ЗДАНИЯ (СП 50)    */}
      {/* ==================================================== */}
      {activeTab === 'building' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {/* Ввод геометрии и ограждений здания */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building2 size={18} className="text-emerald-400" />
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Геометрические параметры и оболочка здания</h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Отапливаемый объем (V_от), м³</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={heatedVolumeM3}
                    onChange={(e) => setHeatedVolumeM3(Math.max(10, parseFloat(e.target.value) || 1000))}
                    step={100}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Полезная площадь (A_жил/общ), м²</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={heatedFloorAreaM2}
                    onChange={(e) => setHeatedFloorAreaM2(Math.max(10, parseFloat(e.target.value) || 100))}
                    step={50}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Площадь наружных стен, м²</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={areaWallsM2}
                    onChange={(e) => setAreaWallsM2(parseFloat(e.target.value) || 0)}
                    step={20}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>R₀ стен, (м²·°C)/Вт</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={r0Walls}
                    onChange={(e) => setR0Walls(parseFloat(e.target.value) || 3.0)}
                    step={0.1}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Площадь окон/витражей, м²</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={areaWindowsM2}
                    onChange={(e) => setAreaWindowsM2(parseFloat(e.target.value) || 0)}
                    step={10}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>R₀ окон, (м²·°C)/Вт</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={r0Windows}
                    onChange={(e) => setR0Windows(parseFloat(e.target.value) || 0.6)}
                    step={0.05}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Площадь покрытия/кровли, м²</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={areaRoofM2}
                    onChange={(e) => setAreaRoofM2(parseFloat(e.target.value) || 0)}
                    step={20}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>R₀ кровли, (м²·°C)/Вт</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={r0Roof}
                    onChange={(e) => setR0Roof(parseFloat(e.target.value) || 4.0)}
                    step={0.1}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>Площадь пола по грунту, м²</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={areaGroundFloorM2}
                    onChange={(e) => setAreaGroundFloorM2(parseFloat(e.target.value) || 0)}
                    step={20}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">
                    <span>R₀ пола, (м²·°C)/Вт</span>
                  </label>
                  <input
                    type="number"
                    className="form-input font-mono"
                    value={r0GroundFloor}
                    onChange={(e) => setR0GroundFloor(parseFloat(e.target.value) || 3.5)}
                    step={0.1}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>ГСОП района строительства (°C·сут)</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={gsop}
                  onChange={(e) => setGsop(parseFloat(e.target.value) || 4500)}
                  step={100}
                />
              </div>
            </div>

            {/* Визуализация шкалы энергоэффективности */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <EnergyClassScaleSvg result={buildingResult} />
            </div>
          </div>

          <FormulaCard
            formulas={buildingResult.formulas}
            isPassed={buildingResult.isPassed}
            passMessage="Удельная теплозащитная характеристика здания и класс рассчитаны по СП 50.13330.2024 Раздел 10"
          />
        </>
      )}
    </div>
  );
};
