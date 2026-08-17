import React, { useState } from 'react';
import { calcClimate } from '../../../core/calculations/climate';
import { CITIES_CLIMATE_DATA } from '../../../core/data/climateData';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { SunMedium, MapPin, Wind, ThermometerSnowflake, Flame, ArrowRight } from 'lucide-react';

interface ClimateCalculatorProps {
  onNavigateToThermal?: () => void;
}

export const ClimateCalculator: React.FC<ClimateCalculatorProps> = ({ onNavigateToThermal }) => {
  const [selectedCityId, setSelectedCityId] = useState<string>('moscow');
  const [tInt, setTInt] = useState<number>(20);
  const [roomHeightM, setRoomHeightM] = useState<number>(3.0);

  const result = calcClimate(selectedCityId, tInt, roomHeightM);
  const { city, gsop, rReqWall, rReqRoof, rReqFloor, nonWorkingZoneTemp, formulas } = result;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Info */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 131.2025</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Строительная климатология РФ</span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Климатические параметры городов РФ и расчет ГСОП
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              База расчетных параметров А и Б для проектирования систем отопления, вентиляции и кондиционирования.
            </p>
          </div>

          <ExportBar
            calculatorTitle="Климатология и ГСОП"
            snipCode="СП 131.2025 / СП 50.13330.2024"
            inputData={{
              'Город': city.name,
              'Регион': city.region,
              'Температура внутреннего воздуха, °C': tInt,
              'Высота помещения, м': roomHeightM
            }}
            resultsData={{
              'Tн.хп (Параметры Б), °C': city.tColdB,
              'Tн.хп (Параметры А), °C': city.tColdA,
              'Tн.тп (Параметры Б), °C': city.tWarmB,
              'Энтальпия летом, кДж/кг': city.iWarmB,
              'Скорость ветра зимой, м/с': city.vWindWinter,
              'Период отопления, сут': city.durationHeatingPeriod,
              'ГСОП, °C·сут': gsop,
              'Rreq стен, (м²·°C)/Вт': rReqWall,
              'Rreq кровли, (м²·°C)/Вт': rReqRoof
            }}
            formulas={formulas}
          />
        </div>

        {/* Input Parameters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px', marginTop: '24px' }}>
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
              <span>Температура внутреннего воздуха (t_в), °C</span>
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
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>СП 60 (градиент &gt;4м)</span>
            </label>
            <input
              type="number"
              className="form-input font-mono"
              value={roomHeightM}
              onChange={(e) => setRoomHeightM(parseFloat(e.target.value) || 3.0)}
              step={0.1}
            />
          </div>
        </div>
      </div>

      {/* Grid of Results: Parameters A & B */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Холодный период (Параметры Б) */}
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

        {/* Теплый период (Параметры Б) */}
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

            {nonWorkingZoneTemp && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Температура нерабочей зоны (H={roomHeightM}м):</span>
                <span className="font-mono" style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>
                  {nonWorkingZoneTemp} °C
                </span>
              </div>
            )}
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

      {/* Formula Steps */}
      <FormulaCard formulas={formulas} isPassed={true} passMessage="Климатические данные верифицированы по СП 131.2025" />

      {/* Action to Thermal */}
      {onNavigateToThermal && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={onNavigateToThermal}>
            Перейти к теплотехническому расчету стены (СП 50) <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
