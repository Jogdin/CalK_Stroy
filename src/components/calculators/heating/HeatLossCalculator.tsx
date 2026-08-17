import React, { useState } from 'react';
import { UnitInput } from '../../common/UnitInput';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import {
  calcHeatLoss,
  calculateGroundFloorZones,
  calculateHeatGains,
  calculateHeatMoistureBalance
} from '../../../core/calculations';
import {
  HeatLossInput,
  SolarWindowItem,
  EquipmentItem,
  SolarOrientation,
  GlazingSolarType,
  ShadingSolarType,
  WorkCategoryType,
  LightingTechType
} from '../../../core/types';
import { IsoHouseDimensions, IsoStoreys, IsoFoundation } from '../../common/IsometricIcons';
import { GroundFloorZonesSvg } from '../../visualizations/GroundFloorZonesSvg';
import { HeatBalanceSummarySvg } from '../../visualizations/HeatBalanceSummarySvg';
import {
  Flame,
  Home,
  Layers,
  Sun,
  Scale,
  Users,
  Lightbulb,
  Tv,
  Plus,
  Trash2,
  ShieldCheck,
  Snowflake,
  Wind
} from 'lucide-react';

export const HeatLossCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'zones' | 'gains' | 'balance' | 'envelope'>('zones');
  const [activeSnipId, setActiveSnipId] = useState<string | null>(null);

  // ----------------------------------------------------
  // БАЗОВЫЕ КЛИМАТИЧЕСКИЕ И ОБЩИЕ ПАРАМЕТРЫ
  // ----------------------------------------------------
  const [tIntWinter, setTIntWinter] = useState<number>(21);
  const [tExtWinter, setTExtWinter] = useState<number>(-25); // Москва СП 131
  const [humidityIntWinter, setHumidityIntWinter] = useState<number>(45);

  const [tIntSummer, setTIntSummer] = useState<number>(23);
  const [tExtSummer, setTExtSummer] = useState<number>(28);
  const [humidityExtSummer, setHumidityExtSummer] = useState<number>(50);
  const [humidityIntSummer, setHumidityIntSummer] = useState<number>(55);
  const [ventilationFlowM3h, setVentilationFlowM3h] = useState<number>(350);

  // ----------------------------------------------------
  // МОДУЛЬ 1: Полы и стены по грунту (4 зоны)
  // ----------------------------------------------------
  const [groundLengthM, setGroundLengthM] = useState<number>(12);
  const [groundWidthM, setGroundWidthM] = useState<number>(10);
  const [wallDepthM, setWallDepthM] = useState<number>(0); // 0 = плита по грунту
  const [isGroundInsulated, setIsGroundInsulated] = useState<boolean>(true);
  const [groundInsulationThickMm, setGroundInsulationThickMm] = useState<number>(100);
  const [groundInsulationLambda, setGroundInsulationLambda] = useState<number>(0.036); // XPS
  const [isOnJoists, setIsOnJoists] = useState<boolean>(false);

  const groundZonesResult = calculateGroundFloorZones({
    lengthM: groundLengthM,
    widthM: groundWidthM,
    wallDepthInGroundM: wallDepthM,
    isInsulated: isGroundInsulated,
    insulationThicknessMm: groundInsulationThickMm,
    insulationLambda: groundInsulationLambda,
    isOnJoists,
    tIntC: tIntWinter,
    tExtC: tExtWinter
  });

  // ----------------------------------------------------
  // МОДУЛЬ 2: Теплопоступления (Инсоляция, Люди, Освещение, Оборудование)
  // ----------------------------------------------------
  const [solarWindows, setSolarWindows] = useState<SolarWindowItem[]>([
    {
      id: '1',
      name: 'Витраж гостиной (Юг)',
      orientation: 'S',
      areaM2: 12.0,
      glazingType: 'double_standard',
      shadingType: 'internal_light_blinds'
    },
    {
      id: '2',
      name: 'Окна спален (Восток)',
      orientation: 'E',
      areaM2: 6.5,
      glazingType: 'double_standard',
      shadingType: 'none'
    },
    {
      id: '3',
      name: 'Окно кухни (Запад)',
      orientation: 'W',
      areaM2: 4.0,
      glazingType: 'solar_control',
      shadingType: 'between_glass_blinds'
    }
  ]);

  const [peopleCount, setPeopleCount] = useState<number>(4);
  const [workCategory, setWorkCategory] = useState<WorkCategoryType>('light_sitting');
  const [peopleCoincidence, setPeopleCoincidence] = useState<number>(0.9);

  const [lightingType, setLightingType] = useState<LightingTechType>('led');
  const [lightingPowerW, setLightingPowerW] = useState<number>(250);
  const [lightingCoincidence, setLightingCoincidence] = useState<number>(0.8);

  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([
    { id: '1', name: 'Компьютеры / Рабочие станции', count: 3, nominalPowerWatts: 200, loadingFactor: 0.7, coincidenceFactor: 0.8 },
    { id: '2', name: 'Телевизор / Мультимедиа', count: 2, nominalPowerWatts: 150, loadingFactor: 0.8, coincidenceFactor: 0.5 },
    { id: '3', name: 'Холодильник и бытовая техника', count: 1, nominalPowerWatts: 300, loadingFactor: 0.5, coincidenceFactor: 1.0 }
  ]);

  const heatGainsResult = calculateHeatGains({
    solarWindows,
    peopleCount,
    workCategory,
    peopleCoincidenceFactor: peopleCoincidence,
    tIntC: tIntSummer,
    lightingType,
    lightingPowerWatts: lightingPowerW,
    floorAreaM2: groundLengthM * groundWidthM,
    lightingCoincidenceFactor: lightingCoincidence,
    lightingHeatFraction: 0.95,
    equipmentList
  });

  // ----------------------------------------------------
  // МОДУЛЬ 3: Сводный тепловлажностный баланс
  // ----------------------------------------------------
  // Теплопотери ограждающих конструкций здания для баланса
  const [envelopeWallAreaM2, setEnvelopeWallAreaM2] = useState<number>(140);
  const [envelopeR0Wall, setEnvelopeR0Wall] = useState<number>(3.2);
  const [envelopeWindowAreaM2, setEnvelopeWindowAreaM2] = useState<number>(22.5);
  const [envelopeR0Window, setEnvelopeR0Window] = useState<number>(0.65);
  const [envelopeRoofAreaM2, setEnvelopeRoofAreaM2] = useState<number>(120);
  const [envelopeR0Roof, setEnvelopeR0Roof] = useState<number>(4.2);

  const deltaTWinter = tIntWinter - tExtWinter;
  const transLossWalls = Number(((envelopeWallAreaM2 * deltaTWinter) / envelopeR0Wall).toFixed(1));
  const transLossWindows = Number(((envelopeWindowAreaM2 * deltaTWinter) / envelopeR0Window).toFixed(1));
  const transLossRoof = Number(((envelopeRoofAreaM2 * deltaTWinter) / envelopeR0Roof).toFixed(1));
  const transLossTotal = transLossWalls + transLossWindows + transLossRoof;

  // Инфильтрация
  const infiltrationLossWatts = Number((ventilationFlowM3h * 0.335 * deltaTWinter).toFixed(1));

  const heatBalanceResult = calculateHeatMoistureBalance({
    tIntWinterC: tIntWinter,
    tExtWinterC: tExtWinter,
    humidityIntWinterPercent: humidityIntWinter,
    tIntSummerC: tIntSummer,
    tExtSummerC: tExtSummer,
    humidityExtSummerPercent: humidityExtSummer,
    humidityIntSummerPercent: humidityIntSummer,
    ventilationAirFlowM3h: ventilationFlowM3h,
    transmissionLossWatts: transLossTotal,
    groundLossWatts: groundZonesResult.totalHeatLossWatts,
    infiltrationLossWatts,
    summerGains: heatGainsResult,
    winterPeopleSensibleWatts: Number((peopleCount * 80 * peopleCoincidence).toFixed(1)),
    winterLightingWatts: Number((lightingPowerW * 0.85 * lightingCoincidence).toFixed(1)),
    winterEquipmentWatts: Number(equipmentList.reduce((s, e) => s + e.count * e.nominalPowerWatts * e.loadingFactor * e.coincidenceFactor, 0).toFixed(1))
  });

  // ----------------------------------------------------
  // МОДУЛЬ 4: Экспресс-расчет теплопотерь здания (СП 60)
  // ----------------------------------------------------
  const [envelopeOrientation, setEnvelopeOrientation] = useState<'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW'>('N');
  const [envelopeBuildingHeight, setEnvelopeBuildingHeight] = useState<number>(6.0);

  const envelopeLossResult = calcHeatLoss({
    areaWallM2: envelopeWallAreaM2,
    r0Wall: envelopeR0Wall,
    areaWindowM2: envelopeWindowAreaM2,
    r0Window: envelopeR0Window,
    areaRoofM2: envelopeRoofAreaM2,
    r0Roof: envelopeR0Roof,
    areaFloorM2: groundZonesResult.floorAreaM2,
    r0Floor: groundZonesResult.zones[0]?.rActual || 3.5,
    orientation: envelopeOrientation,
    tInt: tIntWinter,
    tExt: tExtWinter,
    buildingHeightM: envelopeBuildingHeight,
    windSpeedMs: 4.4
  });

  // Добавление окна инсоляции
  const addSolarWindow = () => {
    const newWin: SolarWindowItem = {
      id: Date.now().toString(),
      name: `Окно ${solarWindows.length + 1}`,
      orientation: 'S',
      areaM2: 3.0,
      glazingType: 'double_standard',
      shadingType: 'none'
    };
    setSolarWindows([...solarWindows, newWin]);
  };

  const removeSolarWindow = (id: string) => {
    setSolarWindows(solarWindows.filter((w) => w.id !== id));
  };

  const updateSolarWindow = (id: string, field: keyof SolarWindowItem, val: any) => {
    setSolarWindows(solarWindows.map((w) => (w.id === id ? { ...w, [field]: val } : w)));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Главный заголовок и Экспорт */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
              Теплопотери, Инсоляция и Сводный Баланс
            </h1>
            <span className="snip-badge">СП 60.13330.2020</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Полы по 4 зонам (Приложение Е), расчет солнечной радиации и круглогодичный баланс тепла и влаги
          </p>
        </div>

        <ExportBar
          calculatorTitle="Теплопотери по зонам, Инсоляция и Баланс СП 60.13330"
          inputs={{
            'Габариты пола': `${groundLengthM} × ${groundWidthM} м`,
            'Заглубление стен': `${wallDepthM} м`,
            'Утепление пола': isGroundInsulated ? `${groundInsulationThickMm} мм (λ=${groundInsulationLambda})` : 'Без утепления',
            'Температура зима (внутр / наруж)': `${tIntWinter} / ${tExtWinter} °C`,
            'Температура лето (внутр / наруж)': `${tIntSummer} / ${tExtSummer} °C`,
            'Люди': `${peopleCount} чел.`,
            'Освещение': `${lightingPowerW} Вт`,
            'Вентиляция': `${ventilationFlowM3h} м³/ч`
          }}
          results={{
            'Теплопотери по грунту (4 зоны)': `${groundZonesResult.totalHeatLossKW} кВт (${groundZonesResult.totalHeatLossWatts} Вт)`,
            'Теплоизбытки лето (инсоляция+внутр)': `${heatGainsResult.qSensibleTotalKW} кВт явных, ${heatGainsResult.qTotalKW} кВт полных`,
            'Холодильная мощность лето': `${heatBalanceResult.summer.qCoolingRequiredTotalKW} кВт`,
            'Отопительная мощность зима': `${heatBalanceResult.winter.qHeatingRequiredKW} кВт`,
            'Зимнее пароувлажнение': `${heatBalanceResult.winter.requiredHumidificationKgH} кг/ч`,
            'Угловой луч ε (I-d диаграмма)': `${heatBalanceResult.summer.epsilonProcessKjKg} кДж/кг`
          }}
          formulas={[
            ...groundZonesResult.formulas,
            ...heatGainsResult.formulas,
            ...heatBalanceResult.formulas
          ]}
        />
      </div>

      {/* Навигационные табы ЭТАПА 2 */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle, rgba(255,255,255,0.1))', paddingBottom: '12px', overflowX: 'auto' }}>
        <button
          type="button"
          onClick={() => setActiveTab('zones')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: activeTab === 'zones' ? '1px solid #3b82f6' : '1px solid transparent',
            background: activeTab === 'zones' ? 'rgba(37, 99, 235, 0.18)' : 'rgba(255, 255, 255, 0.04)',
            color: activeTab === 'zones' ? '#60a5fa' : 'var(--text-secondary)',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          <Layers size={17} />
          <span>1. Полы по грунту (4 зоны)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('gains')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: activeTab === 'gains' ? '1px solid #f59e0b' : '1px solid transparent',
            background: activeTab === 'gains' ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255, 255, 255, 0.04)',
            color: activeTab === 'gains' ? '#fbbf24' : 'var(--text-secondary)',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          <Sun size={17} />
          <span>2. Теплопоступления & Инсоляция</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('balance')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: activeTab === 'balance' ? '1px solid #10b981' : '1px solid transparent',
            background: activeTab === 'balance' ? 'rgba(16, 185, 129, 0.18)' : 'rgba(255, 255, 255, 0.04)',
            color: activeTab === 'balance' ? '#34d399' : 'var(--text-secondary)',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          <Scale size={17} />
          <span>3. Сводный тепловлажностный баланс</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('envelope')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: activeTab === 'envelope' ? '1px solid #a78bfa' : '1px solid transparent',
            background: activeTab === 'envelope' ? 'rgba(167, 139, 250, 0.18)' : 'rgba(255, 255, 255, 0.04)',
            color: activeTab === 'envelope' ? '#c4b5fd' : 'var(--text-secondary)',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          <Home size={17} />
          <span>4. Теплопотери здания (ограждения)</span>
        </button>
      </div>

      {/* ==================================================== */}
      {/* ВКЛАДКА 1: ПОЛЫ И СТЕНЫ ПО ГРУНТУ (4 ЗОНЫ)           */}
      {/* ==================================================== */}
      {activeTab === 'zones' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1.25fr)', gap: '24px' }}>
          {/* Левая колонка: параметры фундамента */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '15.5px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <IsoFoundation size={32} />
                <span>Геометрия пола и заглубления подвала</span>
              </h3>

              <div className="param-card-grid">
                <UnitInput
                  label="Длина пола (L)"
                  value={groundLengthM}
                  onChange={setGroundLengthM}
                  unit="м"
                  min={2}
                  max={100}
                />
                <UnitInput
                  label="Ширина пола (B)"
                  value={groundWidthM}
                  onChange={setGroundWidthM}
                  unit="м"
                  min={2}
                  max={80}
                />
                <UnitInput
                  label="Заглубление стены (Hзагл)"
                  value={wallDepthM}
                  onChange={setWallDepthM}
                  unit="м"
                  min={0}
                  max={10}
                  step={0.5}
                />
                <UnitInput
                  label="Температура снаружи (tн)"
                  value={tExtWinter}
                  onChange={setTExtWinter}
                  unit="°C"
                  snipRef="СП 131.2025"
                  onSnipClick={() => setActiveSnipId('sp131_table3_1')}
                />
                <UnitInput
                  label="Температура внутри (tв)"
                  value={tIntWinter}
                  onChange={setTIntWinter}
                  unit="°C"
                  snipRef="ГОСТ 30494"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
                <div className="param-item-card">
                  <div className="param-input-content">
                    <div className="form-label" style={{ marginBottom: '6px' }}>Утепление конструкции</div>
                    <div className="radio-chips-group">
                      <div
                        className={`radio-chip ${isGroundInsulated ? 'active' : ''}`}
                        onClick={() => setIsGroundInsulated(true)}
                      >
                        <div className="radio-dot" />
                        <span>Утепленный</span>
                      </div>
                      <div
                        className={`radio-chip ${!isGroundInsulated ? 'active' : ''}`}
                        onClick={() => setIsGroundInsulated(false)}
                      >
                        <div className="radio-dot" />
                        <span>Неутепленный</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="param-item-card">
                  <div className="param-input-content">
                    <div className="form-label" style={{ marginBottom: '6px' }}>Конструкция пола</div>
                    <div className="radio-chips-group">
                      <div
                        className={`radio-chip ${!isOnJoists ? 'active' : ''}`}
                        onClick={() => setIsOnJoists(false)}
                      >
                        <div className="radio-dot" />
                        <span>По грунту</span>
                      </div>
                      <div
                        className={`radio-chip ${isOnJoists ? 'active' : ''}`}
                        onClick={() => setIsOnJoists(true)}
                      >
                        <div className="radio-dot" />
                        <span>На лагах (k=1.18)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {isGroundInsulated && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
                  <UnitInput
                    label="Толщина утеплителя (XPS/PIR)"
                    value={groundInsulationThickMm}
                    onChange={setGroundInsulationThickMm}
                    unit="мм"
                    min={20}
                    max={400}
                    step={10}
                  />
                  <UnitInput
                    label="Теплопроводность λут"
                    value={groundInsulationLambda}
                    onChange={setGroundInsulationLambda}
                    unit="Вт/(м·°C)"
                    step={0.002}
                  />
                </div>
              )}
            </div>

            {/* Пояснение СП */}
            <div className="glass-card" style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.5' }}>
              📘 <strong>Методика СП 60.13330.2020 (Приложение Е):</strong>
              Поверхность пола и заглубленных стен разбивается на полосы шириной 2 м, параллельные наружным стенам.
              Базовые сопротивления теплопередаче для неутепленных зон:
              Зона I: <strong>2.1</strong> м²·°C/Вт; Зона II: <strong>4.3</strong>; Зона III: <strong>8.6</strong>; Зона IV: <strong>14.2</strong> м²·°C/Вт.
              Для утепленных конструкций к R зоны добавляется термическое сопротивление утеплителя.
            </div>
          </div>

          {/* Правая колонка: SVG визуализация 4 зон */}
          <div>
            <GroundFloorZonesSvg
              result={groundZonesResult}
              tIntC={tIntWinter}
              tExtC={tExtWinter}
            />
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* ВКЛАДКА 2: ТЕПЛОПОСТУПЛЕНИЯ И ИНСОЛЯЦИЯ              */}
      {/* ==================================================== */}
      {activeTab === 'gains' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Солнечная радиация через светопроемы */}
            <div className="glass-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sun size={20} className="text-amber-500" />
                  <span>1. Инсоляция через световые проемы (Окна/Витражи)</span>
                </h3>
                <button
                  type="button"
                  onClick={addSolarWindow}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: '#2563eb',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Plus size={14} />
                  <span>Добавить окно</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {solarWindows.map((win, idx) => (
                  <div
                    key={win.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1.2fr 0.8fr 0.8fr 1fr 1fr 36px',
                      gap: '8px',
                      alignItems: 'center',
                      padding: '10px 12px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '10px'
                    }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      value={win.name}
                      onChange={(e) => updateSolarWindow(win.id, 'name', e.target.value)}
                      placeholder="Название проема"
                    />

                    <div>
                      <select
                        className="form-select"
                        value={win.orientation}
                        onChange={(e) => updateSolarWindow(win.id, 'orientation', e.target.value as SolarOrientation)}
                      >
                        <option value="S">Юг (S)</option>
                        <option value="SE">Юго-Восток (SE)</option>
                        <option value="SW">Юго-Запад (SW)</option>
                        <option value="E">Восток (E)</option>
                        <option value="W">Запад (W)</option>
                        <option value="NE">Северо-Восток</option>
                        <option value="NW">Северо-Запад</option>
                        <option value="N">Север (N)</option>
                        <option value="HOR">Зенитный фонарь</option>
                      </select>
                    </div>

                    <input
                      type="number"
                      className="form-input"
                      value={win.areaM2}
                      onChange={(e) => updateSolarWindow(win.id, 'areaM2', parseFloat(e.target.value) || 0)}
                      step={0.5}
                      min={0.1}
                      title="Площадь м²"
                    />

                    <div>
                      <select
                        className="form-select"
                        value={win.glazingType}
                        onChange={(e) => updateSolarWindow(win.id, 'glazingType', e.target.value as GlazingSolarType)}
                      >
                        <option value="double_standard">2-кам. обычный</option>
                        <option value="solar_control">Мультифункционал</option>
                        <option value="single">1-кам. обычный</option>
                        <option value="triple_standard">3-кам. энергосбер.</option>
                      </select>
                    </div>

                    <div>
                      <select
                        className="form-select"
                        value={win.shadingType}
                        onChange={(e) => updateSolarWindow(win.id, 'shadingType', e.target.value as ShadingSolarType)}
                      >
                        <option value="none">Без жалюзи</option>
                        <option value="internal_light_blinds">Светлые жалюзи</option>
                        <option value="internal_dark_blinds">Темные шторы</option>
                        <option value="between_glass_blinds">Межстекольные</option>
                        <option value="external_louvers">Наружные ламели</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeSolarWindow(win.id)}
                      style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        borderRadius: '8px',
                        color: '#ef4444',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Люди, Освещение, Оборудование */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {/* Люди */}
              <div className="glass-card">
                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={18} className="text-pink-500" />
                  <span>2. Поступления от людей</span>
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <UnitInput
                    label="Количество людей (n)"
                    value={peopleCount}
                    onChange={setPeopleCount}
                    unit="чел."
                    min={0}
                    max={500}
                  />
                  <div>
                    <div className="form-label" style={{ marginBottom: '6px' }}>Характер работы</div>
                    <select
                      className="form-select"
                      value={workCategory}
                      onChange={(e) => setWorkCategory(e.target.value as WorkCategoryType)}
                    >
                      <option value="rest">Покой / Отдых (100 Вт полн.)</option>
                      <option value="light_sitting">Легкая сидя / Офис (130 Вт)</option>
                      <option value="light_standing">Легкая стоя / Торговля (160 Вт)</option>
                      <option value="medium">Средняя тяжесть / Цех (220 Вт)</option>
                      <option value="heavy">Тяжелый труд / Фитнес (320 Вт)</option>
                    </select>
                  </div>
                  <UnitInput
                    label="Коэффициент одновременности"
                    value={peopleCoincidence}
                    onChange={setPeopleCoincidence}
                    unit="доли"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                  />
                </div>
              </div>

              {/* Освещение и техника */}
              <div className="glass-card">
                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Lightbulb size={18} className="text-yellow-400" />
                  <span>3. Освещение и техника</span>
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <div className="form-label" style={{ marginBottom: '6px' }}>Тип светильников</div>
                    <select
                      className="form-select"
                      value={lightingType}
                      onChange={(e) => setLightingType(e.target.value as LightingTechType)}
                    >
                      <option value="led">Светодиодные LED (η = 0.90)</option>
                      <option value="fluorescent">Люминесцентные (η = 0.95)</option>
                      <option value="incandescent">Лампы накаливания (η = 1.00)</option>
                    </select>
                  </div>
                  <UnitInput
                    label="Мощность освещения"
                    value={lightingPowerW}
                    onChange={setLightingPowerW}
                    unit="Вт"
                    min={0}
                    max={10000}
                    step={50}
                  />
                  <UnitInput
                    label="Одновременность освещения"
                    value={lightingCoincidence}
                    onChange={setLightingCoincidence}
                    unit="доли"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Правая колонка: Итоги теплопоступлений */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div
              className="glass-card"
              style={{
                background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                color: '#ffffff',
                border: 'none',
                boxShadow: '0 10px 25px rgba(245, 158, 11, 0.3)'
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                Суммарные теплоизбытки помещения (Лето)
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', margin: '10px 0 4px' }}>
                <span style={{ fontSize: '38px', fontWeight: 800 }}>
                  {heatGainsResult.qTotalKW}
                </span>
                <span style={{ fontSize: '18px', fontWeight: 600 }}>кВт полных</span>
                <span style={{ fontSize: '14px', opacity: 0.85, marginLeft: 'auto', fontFamily: 'var(--font-mono)' }}>
                  ({heatGainsResult.qTotalWatts.toLocaleString('ru-RU')} Вт)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.25)', paddingTop: '10px', marginTop: '10px' }}>
                <div>
                  <div style={{ fontSize: '11px', opacity: 0.85 }}>Явное тепло (Sensible):</div>
                  <div style={{ fontSize: '17px', fontWeight: 700 }}>{heatGainsResult.qSensibleTotalWatts} Вт ({heatGainsResult.qSensibleTotalKW} кВт)</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', opacity: 0.85 }}>Влаговыделения:</div>
                  <div style={{ fontSize: '17px', fontWeight: 700 }}>{heatGainsResult.totalMoistureGH} г/ч</div>
                </div>
              </div>
            </div>

            {/* Карточка структуры притоков */}
            <div className="glass-card">
              <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>
                Структура теплоизбытков
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span>☀️ Инсоляция (окна)</span>
                    <span style={{ fontWeight: 700 }}>{heatGainsResult.qSolarWatts} Вт ({Math.round((heatGainsResult.qSolarWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (heatGainsResult.qSolarWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%`, background: '#ef4444', borderRadius: '4px' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span>👥 Люди (явное + скрытое)</span>
                    <span style={{ fontWeight: 700 }}>{heatGainsResult.qPeopleTotalWatts} Вт ({Math.round((heatGainsResult.qPeopleTotalWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (heatGainsResult.qPeopleTotalWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%`, background: '#f59e0b', borderRadius: '4px' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span>💡 Освещение</span>
                    <span style={{ fontWeight: 700 }}>{heatGainsResult.qLightingWatts} Вт ({Math.round((heatGainsResult.qLightingWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (heatGainsResult.qLightingWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%`, background: '#3b82f6', borderRadius: '4px' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span>💻 Оборудование</span>
                    <span style={{ fontWeight: 700 }}>{heatGainsResult.qEquipmentWatts} Вт ({Math.round((heatGainsResult.qEquipmentWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (heatGainsResult.qEquipmentWatts / (heatGainsResult.qTotalWatts || 1)) * 100)}%`, background: '#10b981', borderRadius: '4px' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* ВКЛАДКА 3: СВОДНЫЙ ТЕПЛОВЛАЖНОСТНЫЙ БАЛАНС           */}
      {/* ==================================================== */}
      {activeTab === 'balance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <HeatBalanceSummarySvg
            balance={heatBalanceResult}
            tIntWinter={tIntWinter}
            tExtWinter={tExtWinter}
            tIntSummer={tIntSummer}
            tExtSummer={tExtSummer}
          />

          {/* Параметры климата и вентиляции для баланса */}
          <div className="glass-card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>
              Климатические и вентиляционные параметры баланса
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
              <UnitInput
                label="Расход приточной вентиляции"
                value={ventilationFlowM3h}
                onChange={setVentilationFlowM3h}
                unit="м³/ч"
                min={50}
                max={5000}
                step={50}
              />
              <UnitInput
                label="Температура снаружи (Лето)"
                value={tExtSummer}
                onChange={setTExtSummer}
                unit="°C"
                step={0.5}
              />
              <UnitInput
                label="Влажность снаружи (Лето)"
                value={humidityExtSummer}
                onChange={setHumidityExtSummer}
                unit="%"
                min={10}
                max={100}
              />
              <UnitInput
                label="Температура внутри (Лето)"
                value={tIntSummer}
                onChange={setTIntSummer}
                unit="°C"
                step={0.5}
              />
              <UnitInput
                label="Влажность внутри (Лето)"
                value={humidityIntSummer}
                onChange={setHumidityIntSummer}
                unit="%"
                min={20}
                max={80}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* ВКЛАДКА 4: ТЕПЛОПОТЕРИ ОГРАЖДАЮЩИХ КОНСТРУКЦИЙ       */}
      {/* ==================================================== */}
      {activeTab === 'envelope' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '15.5px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Home size={18} className="text-purple-400" />
                <span>Площади и сопротивления R₀ наружных ограждений</span>
              </h3>

              <div className="param-card-grid">
                <UnitInput
                  label="Площадь наружных стен"
                  value={envelopeWallAreaM2}
                  onChange={setEnvelopeWallAreaM2}
                  unit="м²"
                />
                <UnitInput
                  label="Сопротивление R₀ стен"
                  value={envelopeR0Wall}
                  onChange={setEnvelopeR0Wall}
                  unit="м²·°C/Вт"
                  step={0.1}
                />
                <UnitInput
                  label="Площадь окон и витражей"
                  value={envelopeWindowAreaM2}
                  onChange={setEnvelopeWindowAreaM2}
                  unit="м²"
                />
                <UnitInput
                  label="Сопротивление R₀ окон"
                  value={envelopeR0Window}
                  onChange={setEnvelopeR0Window}
                  unit="м²·°C/Вт"
                  step={0.05}
                />
                <UnitInput
                  label="Площадь кровли / покрытия"
                  value={envelopeRoofAreaM2}
                  onChange={setEnvelopeRoofAreaM2}
                  unit="м²"
                />
                <UnitInput
                  label="Сопротивление R₀ кровли"
                  value={envelopeR0Roof}
                  onChange={setEnvelopeR0Roof}
                  unit="м²·°C/Вт"
                  step={0.1}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginTop: '16px' }}>
                <div>
                  <div className="form-label" style={{ marginBottom: '6px' }}>Ориентация фасада (надбавка)</div>
                  <select
                    className="form-select"
                    value={envelopeOrientation}
                    onChange={(e) => setEnvelopeOrientation(e.target.value as any)}
                  >
                    <option value="N">Север (N, +10%)</option>
                    <option value="NE">Северо-Восток (NE, +10%)</option>
                    <option value="NW">Северо-Запад (NW, +10%)</option>
                    <option value="E">Восток (E, +5%)</option>
                    <option value="W">Запад (W, +5%)</option>
                    <option value="SE">Юго-Восток (SE, 0%)</option>
                    <option value="SW">Юго-Запад (SW, 0%)</option>
                    <option value="S">Юг (S, 0%)</option>
                  </select>
                </div>

                <UnitInput
                  label="Высота здания"
                  value={envelopeBuildingHeight}
                  onChange={setEnvelopeBuildingHeight}
                  unit="м"
                  step={0.5}
                />
              </div>
            </div>
          </div>

          {/* Итоги ограждений */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              className="glass-card"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
                color: '#ffffff',
                border: 'none',
                boxShadow: '0 10px 25px rgba(139, 92, 246, 0.3)'
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 700, opacity: 0.9, textTransform: 'uppercase' }}>
                Теплопотери через ограждающие конструкции
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', margin: '10px 0 4px' }}>
                <span style={{ fontSize: '38px', fontWeight: 800 }}>
                  {envelopeLossResult.qTotalKW}
                </span>
                <span style={{ fontSize: '18px', fontWeight: 600 }}>кВт</span>
                <span style={{ fontSize: '14px', opacity: 0.85, marginLeft: 'auto', fontFamily: 'var(--font-mono)' }}>
                  ({envelopeLossResult.qTotalWatts.toLocaleString('ru-RU')} Вт)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.25)', paddingTop: '10px', marginTop: '10px' }}>
                <div>
                  <div style={{ fontSize: '11px', opacity: 0.85 }}>Удельные:</div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>{envelopeLossResult.specificHeatLossWattsPerM2} Вт/м²</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', opacity: 0.85 }}>Инфильтрация:</div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>{envelopeLossResult.qInfiltrationWatts} Вт</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Пошаговые формулы СП */}
      <div className="glass-card">
        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
          Пошаговый расчет и нормативные ссылки СП 60.13330.2020
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(activeTab === 'zones'
            ? groundZonesResult.formulas
            : activeTab === 'gains'
            ? heatGainsResult.formulas
            : activeTab === 'balance'
            ? heatBalanceResult.formulas
            : envelopeLossResult.formulas
          ).map((f, i) => (
            <FormulaCard
              key={i}
              title={f.title}
              formulaStr={f.formulaStr}
              substitutionStr={f.substitutionStr}
              resultStr={f.resultStr}
              snipRef={f.snipRef}
              onSnipClick={() => setActiveSnipId('sp60_section6')}
            />
          ))}
        </div>
      </div>

      {/* Модальное окно цитат СП */}
      {activeSnipId && (
        <SnipTooltip
          snipId={activeSnipId}
          isOpen={true}
          onClose={() => setActiveSnipId(null)}
        />
      )}
    </div>
  );
};
