import React, { useState } from 'react';
import { UnitInput } from '../../common/UnitInput';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { calcHeatLoss } from '../../../core/calculations/heatLoss';
import { HeatLossInput } from '../../../core/types';
import { IsoHouseDimensions, IsoStoreys, IsoFoundation } from '../../common/IsometricIcons';
import { Flame, ShieldCheck, TrendingDown, Home, Layers } from 'lucide-react';

export const HeatLossCalculator: React.FC = () => {
  const [activeSnipId, setActiveSnipId] = useState<string | null>(null);

  // Параметры дома
  const [widthM, setWidthM] = useState<number>(10);
  const [lengthM, setLengthM] = useState<number>(12);
  const [wallHeightM, setWallHeightM] = useState<number>(3.0);
  const [storeys, setStoreys] = useState<number>(1);
  const [livingRegime, setLivingRegime] = useState<'permanent' | 'seasonal'>('permanent');
  const [hasMonolithicStairs, setHasMonolithicStairs] = useState<boolean>(false);

  // Теплотехнические параметры
  const [r0Wall, setR0Wall] = useState<number>(3.2);
  const [r0Window, setR0Window] = useState<number>(0.65);
  const [r0Roof, setR0Roof] = useState<number>(4.2);
  const [r0Floor, setR0Floor] = useState<number>(3.6);
  const [windowAreaPercent, setWindowAreaPercent] = useState<number>(18);
  const [orientation, setOrientation] = useState<'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW'>('N');
  const [tInt, setTInt] = useState<number>(21);
  const [tExt, setTExt] = useState<number>(-28); // СП 131 для Москвы/МО

  // Геометрический расчет площадей
  const perimeterM = 2 * (widthM + lengthM);
  const grossWallAreaM2 = perimeterM * wallHeightM * storeys;
  const areaWindowM2 = Number(((grossWallAreaM2 * windowAreaPercent) / 100).toFixed(1));
  const areaWallM2 = Number((grossWallAreaM2 - areaWindowM2).toFixed(1));
  const areaRoofM2 = Number((widthM * lengthM).toFixed(1));
  const areaFloorM2 = areaRoofM2;
  const buildingHeightM = wallHeightM * storeys;

  const input: HeatLossInput = {
    areaWallM2,
    r0Wall,
    areaWindowM2,
    r0Window,
    areaRoofM2,
    r0Roof,
    areaFloorM2,
    r0Floor,
    orientation,
    tInt,
    tExt,
    buildingHeightM,
    windSpeedMs: 4.4
  };

  const result = calcHeatLoss(input);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Верхний заголовок и экспорт */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Теплопотери и инфильтрация здания
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Расчет трансмиссионных теплопотерь ограждающих конструкций и расхода тепла на инфильтрацию по СП 60.13330.2020 (Приложение Г)
          </p>
        </div>
        <ExportBar
          calculatorTitle="Расчет теплопотерь здания по СП 60.13330.2020"
          inputs={{
            'Ширина дома': `${widthM} м`,
            'Длина дома': `${lengthM} м`,
            'Высота стен': `${wallHeightM} м`,
            'Этажность': `${storeys} эт.`,
            'Режим проживания': livingRegime === 'permanent' ? 'Постоянное' : 'Сезонное',
            'R0 стен': `${r0Wall} м²·°C/Вт`,
            'R0 окон': `${r0Window} м²·°C/Вт`,
            'Температура внутри': `${tInt} °C`,
            'Температура снаружи': `${tExt} °C`
          }}
          results={{
            'Суммарные теплопотери': `${result.qTotalWatts} Вт (${result.qTotalKW} кВт)`,
            'Удельные теплопотери': `${result.specificHeatLossWattsPerM2} Вт/м²`,
            'Потери через стены': `${result.qWallWatts} Вт`,
            'Потери через окна': `${result.qWindowWatts} Вт`,
            'Инфильтрация воздуха': `${result.qInfiltrationWatts} Вт (${result.airInfiltrationKgH} кг/ч)`
          }}
          formulas={result.formulas}
        />
      </div>

      {/* Основная сетка параметров и визуализации */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '28px' }}>
        {/* Левая колонка: Визуальные карточки параметров (как в референсе) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Home size={18} className="text-amber-500" />
              <span>1. Геометрия здания и планировка</span>
            </h3>

            <div className="param-card-grid">
              <UnitInput
                label="Ширина дома (B)"
                value={widthM}
                onChange={setWidthM}
                unit="м"
                min={2}
                max={50}
                icon={<IsoHouseDimensions size={44} />}
              />
              <UnitInput
                label="Длина дома (L)"
                value={lengthM}
                onChange={setLengthM}
                unit="м"
                min={2}
                max={60}
                icon={<IsoHouseDimensions size={44} />}
              />
              <UnitInput
                label="Высота этажа (h)"
                value={wallHeightM}
                onChange={setWallHeightM}
                unit="м"
                min={2.0}
                max={8.0}
                step={0.1}
                icon={<IsoHouseDimensions size={44} />}
              />
              <div className="param-item-card">
                <div className="param-icon-box">
                  <IsoStoreys size={44} />
                </div>
                <div className="param-input-content">
                  <div className="form-label" style={{ marginBottom: '6px' }}>Этажность дома</div>
                  <select
                    className="form-select"
                    value={storeys}
                    onChange={(e) => setStoreys(parseInt(e.target.value) || 1)}
                  >
                    <option value="1">1 этаж</option>
                    <option value="2">2 этажа</option>
                    <option value="3">3 этажа</option>
                    <option value="4">4 этажа</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Дополнительные параметры проживания как в референсе */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div className="param-item-card">
                <div className="param-input-content">
                  <div className="form-label" style={{ marginBottom: '8px' }}>Режим проживания</div>
                  <div className="radio-chips-group">
                    <div
                      className={`radio-chip ${livingRegime === 'permanent' ? 'active' : ''}`}
                      onClick={() => setLivingRegime('permanent')}
                    >
                      <div className="radio-dot" />
                      <span>Постоянное</span>
                    </div>
                    <div
                      className={`radio-chip ${livingRegime === 'seasonal' ? 'active' : ''}`}
                      onClick={() => setLivingRegime('seasonal')}
                    >
                      <div className="radio-dot" />
                      <span>Сезонное</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="param-item-card">
                <div className="param-input-content">
                  <div className="form-label" style={{ marginBottom: '8px' }}>Монолитная лестница</div>
                  <div className="radio-chips-group">
                    <div
                      className={`radio-chip ${hasMonolithicStairs ? 'active' : ''}`}
                      onClick={() => setHasMonolithicStairs(true)}
                    >
                      <div className="radio-dot" />
                      <span>Да</span>
                    </div>
                    <div
                      className={`radio-chip ${!hasMonolithicStairs ? 'active' : ''}`}
                      onClick={() => setHasMonolithicStairs(false)}
                    >
                      <div className="radio-dot" />
                      <span>Нет</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={18} className="text-blue-500" />
              <span>2. Ограждающие конструкции и климат</span>
            </h3>

            <div className="param-card-grid">
              <UnitInput
                label="Сопротивление теплопередаче стен R₀"
                value={r0Wall}
                onChange={setR0Wall}
                unit="м²·°C/Вт"
                step={0.1}
                snipRef="СП 50.13330"
                onSnipClick={() => setActiveSnipId('sp50_table3')}
                icon={<IsoFoundation size={44} />}
              />
              <UnitInput
                label="Сопротивление теплопередаче окон R₀"
                value={r0Window}
                onChange={setR0Window}
                unit="м²·°C/Вт"
                step={0.05}
                snipRef="СП 50.13330"
                onSnipClick={() => setActiveSnipId('sp50_table3')}
                icon={<IsoFoundation size={44} />}
              />
              <UnitInput
                label="Температура наружного воздуха (t_н)"
                value={tExt}
                onChange={setTExt}
                unit="°C"
                snipRef="СП 131.2025"
                onSnipClick={() => setActiveSnipId('sp131_table3_1')}
              />
              <UnitInput
                label="Температура внутри помещения (t_в)"
                value={tInt}
                onChange={setTInt}
                unit="°C"
                snipRef="ГОСТ 30494"
                onSnipClick={() => setActiveSnipId('gost30494_microclimate')}
              />
            </div>
          </div>
        </div>

        {/* Правая колонка: Ключевые результаты и структура теплопотерь */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Главная карточка итога */}
          <div
            className="glass-card"
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              border: 'none',
              boxShadow: '0 10px 25px rgba(16, 185, 129, 0.3)'
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 600, opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Требуемая тепловая мощность системы отопления
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', margin: '12px 0 6px' }}>
              <span style={{ fontSize: '42px', fontWeight: 800, letterSpacing: '-1px' }}>
                {result.qTotalKW}
              </span>
              <span style={{ fontSize: '20px', fontWeight: 600 }}>кВт</span>
              <span style={{ fontSize: '15px', opacity: 0.85, marginLeft: 'auto', fontFamily: 'var(--font-mono)' }}>
                ({result.qTotalWatts.toLocaleString('ru-RU')} Вт)
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '12px', marginTop: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>Удельные потери:</div>
                <div style={{ fontSize: '18px', fontWeight: 700 }}>{result.specificHeatLossWattsPerM2} Вт/м²</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', opacity: 0.8 }}>Инфильтрация:</div>
                <div style={{ fontSize: '18px', fontWeight: 700 }}>{result.qInfiltrationWatts} Вт</div>
              </div>
            </div>
          </div>

          {/* Структура теплопотерь */}
          <div className="glass-card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>
              Структура тепловых потерь здания
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>Стены ({areaWallM2} м²)</span>
                  <span style={{ fontWeight: 700 }}>{result.qWallWatts} Вт ({Math.round((result.qWallWatts / result.qTotalWatts) * 100)}%)</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, (result.qWallWatts / result.qTotalWatts) * 100)}%`, background: '#f59e0b', borderRadius: '4px' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>Окна и остекление ({areaWindowM2} м²)</span>
                  <span style={{ fontWeight: 700 }}>{result.qWindowWatts} Вт ({Math.round((result.qWindowWatts / result.qTotalWatts) * 100)}%)</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, (result.qWindowWatts / result.qTotalWatts) * 100)}%`, background: '#3b82f6', borderRadius: '4px' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>Инфильтрация и вентиляция</span>
                  <span style={{ fontWeight: 700 }}>{result.qInfiltrationWatts} Вт ({Math.round((result.qInfiltrationWatts / result.qTotalWatts) * 100)}%)</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, (result.qInfiltrationWatts / result.qTotalWatts) * 100)}%`, background: '#06b6d4', borderRadius: '4px' }} />
                </div>
              </div>

              {result.qRoofWatts > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span>Кровля / Покрытие ({areaRoofM2} м²)</span>
                    <span style={{ fontWeight: 700 }}>{result.qRoofWatts} Вт ({Math.round((result.qRoofWatts / result.qTotalWatts) * 100)}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-pill)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (result.qRoofWatts / result.qTotalWatts) * 100)}%`, background: '#8b5cf6', borderRadius: '4px' }} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Пошаговые формулы СП */}
      <div className="glass-card">
        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
          Пошаговый расчет и нормативные ссылки СП 60.13330.2020
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {result.formulas.map((f, i) => (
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
