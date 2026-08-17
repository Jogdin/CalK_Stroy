import React, { useState } from 'react';
import { HeatMoistureBalanceResult } from '../../core/types';
import { Sun, Snowflake, Wind, Droplets, ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface HeatBalanceSummarySvgProps {
  balance: HeatMoistureBalanceResult;
  tIntWinter: number;
  tExtWinter: number;
  tIntSummer: number;
  tExtSummer: number;
}

export const HeatBalanceSummarySvg: React.FC<HeatBalanceSummarySvgProps> = ({
  balance,
  tIntWinter,
  tExtWinter,
  tIntSummer,
  tExtSummer
}) => {
  const [activeSeason, setActiveSeason] = useState<'summer' | 'winter' | 'transitional'>('summer');

  const { summer, winter, transitional } = balance;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        background: 'var(--bg-canvas, rgba(15, 23, 42, 0.6))',
        border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))',
        borderRadius: '16px',
        padding: '20px',
        color: 'var(--text-primary)'
      }}
    >
      {/* Шапка и переключатель сезонов */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>
            Сводный тепловлажностный баланс помещения
          </div>
          <div style={{ fontSize: '12.5px', color: '#94a3b8' }}>
            СП 60.13330.2020: расчет нагрузок систем кондиционирования, отопления и вентиляции
          </div>
        </div>

        {/* Табы сезонов */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(255, 255, 255, 0.05)', padding: '4px', borderRadius: '10px' }}>
          <button
            type="button"
            onClick={() => setActiveSeason('summer')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: activeSeason === 'summer' ? 'linear-gradient(135deg, #f59e0b, #ef4444)' : 'transparent',
              color: '#fff',
              transition: 'all 0.15s ease'
            }}
          >
            <Sun size={15} />
            <span>Лето (Теплый)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSeason('winter')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: activeSeason === 'winter' ? 'linear-gradient(135deg, #2563eb, #38bdf8)' : 'transparent',
              color: '#fff',
              transition: 'all 0.15s ease'
            }}
          >
            <Snowflake size={15} />
            <span>Зима (Холодный)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSeason('transitional')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: activeSeason === 'transitional' ? 'linear-gradient(135deg, #10b981, #06b6d4)' : 'transparent',
              color: '#fff',
              transition: 'all 0.15s ease'
            }}
          >
            <Wind size={15} />
            <span>Межсезонье</span>
          </button>
        </div>
      </div>

      {/* Содержимое в зависимости от сезона */}
      {activeSeason === 'summer' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Главная карточка результата Лета */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(245, 158, 11, 0.15))',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px'
            }}
          >
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#fca5a5', textTransform: 'uppercase' }}>
                Полная холодильная мощность
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {summer.qCoolingRequiredTotalKW} <span style={{ fontSize: '16px', fontWeight: 600 }}>кВт</span>
              </div>
              <div style={{ fontSize: '12px', color: '#cbd5e1', fontFamily: 'var(--font-mono)' }}>
                ({summer.qTotalGainsWatts.toLocaleString('ru-RU')} Вт)
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#fcd34d', textTransform: 'uppercase' }}>
                Явные теплоизбытки (Sensible)
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {summer.qCoolingRequiredSensibleKW} <span style={{ fontSize: '16px', fontWeight: 600 }}>кВт</span>
              </div>
              <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
                Вентиляция: +{summer.qVentilationSensibleWatts} Вт
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#67e8f9', textTransform: 'uppercase' }}>
                Избытки влаги & Луч ε
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {summer.moistureExcessGH} <span style={{ fontSize: '14px', fontWeight: 600 }}>г/ч</span>
              </div>
              <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 600 }}>
                ε = {summer.epsilonProcessKjKg} кДж/кг (I-d диаграмма)
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase' }}>
                Расход воздуха (ассимиляция)
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {summer.requiredAirFlowForHeatM3h} <span style={{ fontSize: '14px', fontWeight: 600 }}>м³/ч</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                При Δt = 6°C охлаждения
              </div>
            </div>
          </div>

          {/* SVG Диаграмма баланса теплопоступлений */}
          <div style={{ borderRadius: '12px', background: 'rgba(10, 15, 29, 0.7)', padding: '16px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '10px', color: '#f8fafc' }}>
              Структура теплоизбытков теплого периода (tн = +{tExtSummer}°C, tв = +{tIntSummer}°C)
            </div>
            <svg viewBox="0 0 540 100" style={{ width: '100%', height: 'auto' }}>
              {/* Полоса баланса */}
              <defs>
                <linearGradient id="gSolar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ef4444" /><stop offset="100%" stopColor="#f97316" />
                </linearGradient>
                <linearGradient id="gPeople" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f59e0b" /><stop offset="100%" stopColor="#eab308" />
                </linearGradient>
                <linearGradient id="gLight" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#60a5fa" />
                </linearGradient>
                <linearGradient id="gVent" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#06b6d4" /><stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>

              <rect x="0" y="20" width="540" height="30" rx="6" fill="#1e293b" />
              <rect x="2" y="22" width="220" height="26" rx="4" fill="url(#gSolar)" />
              <rect x="224" y="22" width="130" height="26" rx="4" fill="url(#gPeople)" />
              <rect x="356" y="22" width="100" height="26" rx="4" fill="url(#gLight)" />
              <rect x="458" y="22" width="80" height="26" rx="4" fill="url(#gVent)" />

              {/* Легенда */}
              <circle cx="10" cy="75" r="5" fill="#ef4444" />
              <text x="20" y="79" fill="#cbd5e1" fontSize="11">Инсоляция</text>

              <circle cx="140" cy="75" r="5" fill="#f59e0b" />
              <text x="150" y="79" fill="#cbd5e1" fontSize="11">Люди (явн+скр)</text>

              <circle cx="270" cy="75" r="5" fill="#3b82f6" />
              <text x="280" y="79" fill="#cbd5e1" fontSize="11">Свет & Техника</text>

              <circle cx="410" cy="75" r="5" fill="#06b6d4" />
              <text x="420" y="79" fill="#cbd5e1" fontSize="11">Вентиляция</text>
            </svg>
          </div>
        </div>
      )}

      {activeSeason === 'winter' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Главная карточка результата Зимы */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.15), rgba(56, 189, 248, 0.15))',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '12px',
              padding: '16px 20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px'
            }}
          >
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#93c5fd', textTransform: 'uppercase' }}>
                Требуемая мощность отопления (Qот)
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {winter.qHeatingRequiredKW} <span style={{ fontSize: '16px', fontWeight: 600 }}>кВт</span>
              </div>
              <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
                С учетом бытовых теплопритоков
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#f87171', textTransform: 'uppercase' }}>
                Суммарные теплопотери (Qпот)
              </div>
              <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {(winter.qTotalLossesWatts / 1000).toFixed(2)} <span style={{ fontSize: '16px', fontWeight: 600 }}>кВт</span>
              </div>
              <div style={{ fontSize: '12px', color: '#cbd5e1', fontFamily: 'var(--font-mono)' }}>
                ({winter.qTotalLossesWatts.toLocaleString('ru-RU')} Вт)
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#34d399', textTransform: 'uppercase' }}>
                Постоянные тепловыделения
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {winter.qInternalGainsCreditedWatts} <span style={{ fontSize: '14px', fontWeight: 600 }}>Вт</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                СП 60: люди 80%, свет 50%, техника 70%
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase' }}>
                Зимнее пароувлажнение
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                {winter.requiredHumidificationKgH} <span style={{ fontSize: '14px', fontWeight: 600 }}>кг/ч</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#67e8f9' }}>
                Дефицит: {winter.moistureDeficitGH} г/ч
              </div>
            </div>
          </div>

          <div style={{ padding: '12px 16px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '10px', fontSize: '12.5px', color: '#cbd5e1' }}>
            ❄️ <strong>Зимний режим (tн = {tExtWinter}°C, tв = +{tIntWinter}°C):</strong> Наружный воздух при отрицательной температуре обладает крайне малым влагосодержанием (d ≈ 0.8 г/кг). При нагреве в вентиляции относительная влажность падает до 10-15%, поэтому требуется увлажнитель производительностью <strong>{winter.requiredHumidificationKgH} кг/ч</strong> для поддержания комфортных 45%.
          </div>
        </div>
      )}

      {activeSeason === 'transitional' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(6, 182, 212, 0.15))',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '12px',
              padding: '16px 20px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} />
              <span style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                Режим межсезонья (tн = +10°C)
              </span>
              <span className="snip-badge" style={{ marginLeft: 'auto' }}>
                {transitional.isFreeCoolingViable ? 'FREE COOLING ВОЗМОЖЕН' : 'ОТОПЛЕНИЕ НА MIN'}
              </span>
            </div>

            <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.5' }}>
              {transitional.modeDescription}
            </p>

            <div style={{ display: 'flex', gap: '20px', marginTop: '14px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Результирующий баланс:</span>
                <div style={{ fontSize: '18px', fontWeight: 800, color: transitional.qNetWatts > 0 ? '#f59e0b' : '#38bdf8' }}>
                  {transitional.qNetWatts > 0 ? `+${transitional.qNetWatts} Вт (избыток)` : `${transitional.qNetWatts} Вт (дефицит)`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
