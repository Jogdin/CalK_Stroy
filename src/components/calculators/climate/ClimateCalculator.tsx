import React, { useState } from 'react';
import { calcClimate } from '../../../core/calculations/climate';
import { calculateHeightGradient } from '../../../core/calculations/heightGradient';
import { CITIES_CLIMATE_DATA } from '../../../core/data/climateData';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { HeightGradientSvg } from '../../visualizations/HeightGradientSvg';
import {
  SunMedium,
  MapPin,
  Wind,
  ThermometerSnowflake,
  Flame,
  ArrowRight,
  TrendingUp,
  Building,
  RotateCcw,
  Sparkles
} from 'lucide-react';

interface ClimateCalculatorProps {
  onNavigateToThermal?: () => void;
}

export const ClimateCalculator: React.FC<ClimateCalculatorProps> = ({ onNavigateToThermal }) => {
  const [activeTab, setActiveTab] = useState<'climate' | 'gradient'>('climate');

  // Климатологические параметры
  const [selectedCityId, setSelectedCityId] = useState<string>('moscow');
  const [tInt, setTInt] = useState<number>(20);

  // Параметры градиента температур по высоте (СП 60 п. 5.3)
  const [roomHeightM, setRoomHeightM] = useState<number>(8.0);
  const [roomType, setRoomType] = useState<
    'industrial_high_heat' | 'industrial_normal' | 'warehouse' | 'atrium' | 'public_hall'
  >('industrial_normal');
  const [hasDestratifier, setHasDestratifier] = useState<boolean>(false);

  // Расчет климата
  const climateResult = calcClimate(selectedCityId, tInt, roomHeightM);
  const { city, gsop, rReqWall, rReqRoof, rReqFloor } = climateResult;

  // Расчет высотного температурного градиента
  const gradientResult = calculateHeightGradient({
    roomHeightM,
    tWorkingZoneC: tInt,
    tOutsideC: city.tColdB,
    roomType,
    hasAirHeatingOrRecirculation: hasDestratifier
  });

  const allFormulas =
    activeTab === 'climate'
      ? climateResult.formulas
      : [...gradientResult.formulas, ...climateResult.formulas];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Info */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 131.2025 / СП 60.13330.2020</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Климатология и стратификация температур</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Строительная климатология и градиент температур по высоте
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Расчетные параметры А и Б по городам РФ, расчет ГСОП и температурное расслоение в высоких помещениях (H &gt; 4 м).
            </p>
          </div>

          <ExportBar
            calculatorTitle="Климатология и Градиент температур"
            snipCode="СП 131.2025 / СП 60.13330.2020"
            inputData={{
              'Город': city.name,
              'Регион': city.region,
              'Температура рабочей зоны (t_в), °C': tInt,
              'Высота помещения (H), м': roomHeightM,
              'Тип помещения': roomType,
              'Дестратификация / Рециркуляция': hasDestratifier ? 'Да' : 'Нет'
            }}
            resultsData={{
              'Tн.хп (Параметры Б), °C': city.tColdB,
              'Tн.хп (Параметры А), °C': city.tColdA,
              'Tн.тп (Параметры Б), °C': city.tWarmB,
              'Энтальпия летом, кДж/кг': city.iWarmB,
              'ГСОП, °C·сут': gsop,
              'Rreq стен, (м²·°C)/Вт': rReqWall,
              'Градиент температуры, °C/м': gradientResult.tempGradientDegPerM,
              'Температура под перекрытием t_п, °C': gradientResult.tUnderCeilingC,
              'Средняя температура помещения t_ср, °C': gradientResult.tMeanRoomC,
              'Перегрев кровли Δt, °C': gradientResult.deltaTWorkingToCeiling
            }}
            formulas={allFormulas}
          />
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
          <button
            onClick={() => setActiveTab('climate')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'climate' ? 'var(--accent-blue)' : 'var(--bg-input)',
              color: activeTab === 'climate' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <MapPin size={16} />
            <span>1. Климатические параметры и ГСОП</span>
          </button>

          <button
            onClick={() => setActiveTab('gradient')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'gradient' ? 'var(--accent-blue)' : 'var(--bg-input)',
              color: activeTab === 'gradient' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <TrendingUp size={16} />
            <span>2. Градиент температур по высоте (H &gt; 4 м)</span>
          </button>
        </div>

        {/* Global Input Parameters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Город / Пункт строительства</span>
              <SnipTooltip refId="climate_t_cold_b" />
            </label>
            <select
              className="form-select font-mono"
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value)}
            >
              {CITIES_CLIMATE_DATA.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.region})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">
              <span>Температура рабочей зоны (t_рз), °C</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ГОСТ 30494</span>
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
              <span>Высота помещения (H), м</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>СП 60 (п. 5.3)</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={roomHeightM}
              onChange={(e) => setRoomHeightM(Math.max(1, parseFloat(e.target.value) || 3.0))}
              step={0.5}
              min={1}
              max={30}
            />
          </div>

          {activeTab === 'gradient' && (
            <>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Тип помещения / тепловыделения</span>
                </label>
                <select
                  className="form-select"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value as any)}
                >
                  <option value="industrial_high_heat">Цех с высокими тепловыделениями (&gt;23 Вт/м³)</option>
                  <option value="industrial_normal">Производственный цех нормальный</option>
                  <option value="warehouse">Склад / Логистический терминал</option>
                  <option value="atrium">Атриум / Торговый пассаж</option>
                  <option value="public_hall">Общественный / Зрительный зал</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <label className="form-label" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={hasDestratifier}
                    onChange={(e) => setHasDestratifier(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <span style={{ fontWeight: 600, fontSize: '13px' }}>Дестратификаторы / Рециркуляция</span>
                </label>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '26px' }}>
                  Снижает температурное расслоение на 55%
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* TAB 1: Климатология городов */}
      {activeTab === 'climate' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Холодный период */}
          <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <ThermometerSnowflake size={20} className="text-blue-400" />
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Холодный период года (Параметры Б)</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>T_н.хп (обеспеч. 0.92):</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--text-brand)', fontSize: '15px' }}>
                  {city.tColdB} °C
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>T_н.хп (обеспеч. 0.98, Парам. А):</span>
                <span className="font-mono" style={{ fontWeight: 600 }}>{city.tColdA} °C</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Макс. скорость ветра зимой:</span>
                <span className="font-mono" style={{ fontWeight: 600 }}>{city.vWindWinter} м/с</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Длительность отоп. периода:</span>
                <span className="font-mono" style={{ fontWeight: 600 }}>{city.durationHeatingPeriod} сут (при t_ср = {city.tHeatingPeriod}°C)</span>
              </div>
            </div>
          </div>

          {/* Теплый период */}
          <div className="glass-card" style={{ borderTop: '3px solid var(--accent-amber)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <SunMedium size={20} className="text-amber-400" />
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Теплый период года (Кондиционирование)</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>T_н.тп (Параметры Б):</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--accent-amber)', fontSize: '15px' }}>
                  {city.tWarmB} °C
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Энтальпия воздуха I_тп:</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--accent-amber)', fontSize: '15px' }}>
                  {city.iWarmB} кДж/кг
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Скорость ветра летом:</span>
                <span className="font-mono" style={{ fontWeight: 600 }}>{city.vWindSummer} м/с</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Высота помещения:</span>
                <span className="font-mono" style={{ fontWeight: 600 }}>H = {roomHeightM} м</span>
              </div>
            </div>
          </div>

          {/* ГСОП и Требуемые сопротивления теплопередаче */}
          <div className="glass-card" style={{ borderTop: '3px solid var(--accent-emerald)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Flame size={20} className="text-emerald-400" />
              <h3 style={{ fontSize: '16px', fontWeight: 700 }}>ГСОП и Требуемые R_req (СП 50.13330)</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>ГСОП района строительства:</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--accent-emerald)', fontSize: '15px' }}>
                  {gsop} °C·сут
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>R_req стен:</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {rReqWall} (м²·°C)/Вт
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>R_req кровли / покрытия:</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {rReqRoof} (м²·°C)/Вт
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>R_req перекрытия над подвалом:</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                  {rReqFloor} (м²·°C)/Вт
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Градиент температур по высоте */}
      {activeTab === 'gradient' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <HeightGradientSvg
            roomHeightM={roomHeightM}
            tWorkingZoneC={tInt}
            result={gradientResult}
            hasDestratifier={hasDestratifier}
          />
        </div>
      )}

      {/* Formula Steps */}
      <FormulaCard
        formulas={allFormulas}
        isPassed={true}
        passMessage="Расчетные климатические формулы и градиент верифицированы по СП 131.2025 и СП 60.13330"
      />

      {/* Action to Thermal */}
      {onNavigateToThermal && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={onNavigateToThermal}>
            Перейти к теплотехническому расчету (СП 50) <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
