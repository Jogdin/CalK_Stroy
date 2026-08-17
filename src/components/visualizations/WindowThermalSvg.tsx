import React from 'react';
import { WindowsThermalResult, WindowProfileType, WindowGlazingType, WindowSpacerType } from '../../core/types';

interface WindowThermalSvgProps {
  result: WindowsThermalResult;
  profileType: WindowProfileType;
  glazingType: WindowGlazingType;
  spacerType: WindowSpacerType;
}

export const WindowThermalSvg: React.FC<WindowThermalSvgProps> = ({
  result,
  profileType,
  glazingType,
  spacerType
}) => {
  const {
    totalAreaM2,
    r0TotalWindow,
    r0Glazing,
    r0Frame,
    psiSpacer,
    tIntSurfaceC,
    tEdgeSurfaceC,
    dewPointC,
    isCondensationEdgeRisk,
    isPassedReq,
    rReq
  } = result;

  const isWarmSpacer = spacerType === 'warm_edge';
  const isTripleGlazing = glazingType.includes('triple');
  const isLowE = glazingType.includes('4i') || glazingType.includes('Ar');

  const svgWidth = 580;
  const svgHeight = 340;

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="snip-badge">СП 50.13330 / ГОСТ 24866</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Тепловой баланс оконного блока</span>
          </div>
          <h4 style={{ fontSize: '17px', fontWeight: 800, margin: '4px 0 0 0', color: 'var(--text-primary)' }}>
            Сечение стеклопакета и температурное поле
          </h4>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span
            style={{
              padding: '5px 12px',
              borderRadius: '8px',
              background: isPassedReq ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${isPassedReq ? '#10b981' : '#ef4444'}`,
              color: isPassedReq ? '#10b981' : '#ef4444',
              fontSize: '12px',
              fontWeight: 700
            }}
          >
            {isPassedReq ? `✓ R₀ (${r0TotalWindow}) ≥ ${rReq}` : `✕ R₀ (${r0TotalWindow}) < ${rReq}`}
          </span>
        </div>
      </div>

      {/* SVG Cross-Section */}
      <div style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', maxWidth: '600px', height: 'auto', background: 'var(--bg-canvas, rgba(15, 23, 42, 0.6))', borderRadius: '12px' }}
        >
          <defs>
            <linearGradient id="glassGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.9" />
            </linearGradient>

            <linearGradient id="gasCavityGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.08)" />
              <stop offset="100%" stopColor="rgba(56, 189, 248, 0.2)" />
            </linearGradient>

            <linearGradient id="frameGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
          </defs>

          {/* Метки сторон: Внутри помещения / Снаружи */}
          <text x="50" y="25" fill="#38bdf8" fontSize="12" fontWeight="bold">
            ВНУТРЕННЕЕ ПОМЕЩЕНИЕ (+20°C)
          </text>
          <text x="400" y="25" fill="#94a3b8" fontSize="12" fontWeight="bold">
            УЛИЦА (-25°C)
          </text>

          {/* Тепловой поток стрелки */}
          <g transform="translate(230, 18)">
            <path d="M 0 0 L 40 0 M 35 -4 L 42 0 L 35 4" stroke="#f59e0b" strokeWidth="2" fill="none" />
            <text x="48" y="4" fill="#f59e0b" fontSize="10" fontWeight="bold">
              Тепловой поток q
            </text>
          </g>

          {/* Рама профиля слева снизу */}
          <g transform="translate(60, 220)">
            <rect x="0" y="0" width="140" height="90" rx="8" fill="url(#frameGrad)" stroke="#475569" strokeWidth="1.5" />
            {/* Воздушные камеры профиля */}
            <rect x="12" y="15" width="30" height="60" rx="4" fill="rgba(15, 23, 42, 0.8)" stroke="#64748b" />
            <rect x="52" y="15" width="36" height="60" rx="4" fill="rgba(15, 23, 42, 0.8)" stroke="#64748b" />
            <rect x="98" y="15" width="30" height="60" rx="4" fill="rgba(15, 23, 42, 0.8)" stroke="#64748b" />
            <text x="70" y="80" fill="#cbd5e1" fontSize="10" textAnchor="middle">
              Профиль R_fr={r0Frame}
            </text>
          </g>

          {/* Стеклопакет */}
          <g transform="translate(220, 50)">
            {/* Общая граница стеклопакета */}
            <rect x="0" y="0" width="220" height="240" rx="4" fill="rgba(15, 23, 42, 0.4)" stroke="rgba(255, 255, 255, 0.1)" />

            {/* Стекло 1 (Внутреннее) */}
            <rect x="10" y="0" width="10" height="230" rx="2" fill="url(#glassGrad)" />

            {isTripleGlazing ? (
              <>
                {/* Камера 1 */}
                <rect x="20" y="0" width="70" height="230" fill="url(#gasCavityGrad)" />
                <text x="55" y="110" fill="#38bdf8" fontSize="10" textAnchor="middle">
                  {isLowE ? 'Газ Ar' : 'Воздух'}
                </text>

                {/* Стекло 2 (Среднее) */}
                <rect x="90" y="0" width="10" height="230" rx="2" fill="url(#glassGrad)" />

                {/* Камера 2 */}
                <rect x="100" y="0" width="70" height="230" fill="url(#gasCavityGrad)" />
                <text x="135" y="110" fill="#38bdf8" fontSize="10" textAnchor="middle">
                  {isLowE ? 'Газ Ar' : 'Воздух'}
                </text>

                {/* Стекло 3 (Наружное) */}
                <rect x="170" y="0" width="10" height="230" rx="2" fill="url(#glassGrad)" />
              </>
            ) : (
              <>
                {/* Камера одинарного СПО */}
                <rect x="20" y="0" width="120" height="230" fill="url(#gasCavityGrad)" />
                <text x="80" y="110" fill="#38bdf8" fontSize="11" textAnchor="middle">
                  {isLowE ? 'Аргон 90%' : 'Воздушная прослойка'}
                </text>

                {/* Стекло 2 (Наружное) */}
                <rect x="140" y="0" width="10" height="230" rx="2" fill="url(#glassGrad)" />
              </>
            )}

            {/* Дистанционная рамка снизу */}
            <rect
              x="12"
              y="225"
              width={isTripleGlazing ? 168 : 138}
              height="15"
              rx="3"
              fill={isWarmSpacer ? '#059669' : '#94a3b8'}
              stroke="#fff"
              strokeWidth="1"
            />
            <text
              x={isTripleGlazing ? 96 : 81}
              y="237"
              fill="#fff"
              fontSize="9"
              fontWeight="bold"
              textAnchor="middle"
            >
              {isWarmSpacer ? 'Теплая рамка (Ψ=0.038)' : 'Алюминиевая (Ψ=0.070)'}
            </text>

            {/* И-покрытие индикатор */}
            {isLowE && (
              <g transform="translate(18, 50)">
                <line x1="0" y1="0" x2="0" y2="130" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="4 2" />
                <text x="-6" y="70" fill="#f59e0b" fontSize="9" fontWeight="bold" transform="rotate(-90 -6 70)">
                  Low-E (И-слой)
                </text>
              </g>
            )}
          </g>

          {/* Плашки температур на элементах */}
          {/* 1. Центр стеклопакета */}
          <g transform="translate(70, 90)">
            <rect x="0" y="0" width="130" height="38" rx="6" fill="rgba(30, 41, 59, 0.9)" stroke="#38bdf8" strokeWidth="1" />
            <text x="8" y="15" fill="var(--text-muted, #94a3b8)" fontSize="9">
              Центр остекления:
            </text>
            <text x="8" y="30" fill="#38bdf8" fontSize="13" fontWeight="bold" fontFamily="monospace">
              τ_в = {tIntSurfaceC} °C
            </text>
          </g>

          {/* 2. Краевая зона у рамки */}
          <g transform="translate(70, 160)">
            <rect
              x="0"
              y="0"
              width="130"
              height="44"
              rx="6"
              fill="rgba(30, 41, 59, 0.9)"
              stroke={isCondensationEdgeRisk ? '#ef4444' : '#10b981'}
              strokeWidth="1.5"
            />
            <text x="8" y="14" fill="var(--text-muted, #94a3b8)" fontSize="9">
              Кромка стеклопакета:
            </text>
            <text
              x="8"
              y="30"
              fill={isCondensationEdgeRisk ? '#f87171' : '#10b981'}
              fontSize="13"
              fontWeight="bold"
              fontFamily="monospace"
            >
              τ_край = {tEdgeSurfaceC} °C
            </text>
            <text x="8" y="40" fill="var(--text-muted, #94a3b8)" fontSize="8">
              (Точка росы t_d = {dewPointC}°C)
            </text>
          </g>

          {/* Конденсат предупреждение если есть */}
          {isCondensationEdgeRisk && (
            <g transform="translate(460, 240)">
              <rect x="0" y="0" width="110" height="50" rx="8" fill="rgba(239, 68, 68, 0.15)" stroke="#ef4444" strokeWidth="1" />
              <text x="8" y="16" fill="#f87171" fontSize="10" fontWeight="bold">
                ⚠ РИСК РОСЫ!
              </text>
              <text x="8" y="32" fill="#fca5a5" fontSize="8.5">
                Конденсат на кромке
              </text>
              <text x="8" y="42" fill="#fca5a5" fontSize="8.5">
                (τ_край &lt; {dewPointC}°C)
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Нижняя сводка */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>R₀ окна приведенное</div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-brand)', fontFamily: 'var(--font-mono)' }}>
            {r0TotalWindow} <span style={{ fontSize: '10px', fontWeight: 500 }}>(м²·°C)/Вт</span>
          </div>
        </div>

        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>R₀ центр стеклопакета</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
            {r0Glazing} <span style={{ fontSize: '10px', fontWeight: 500 }}>(м²·°C)/Вт</span>
          </div>
        </div>

        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>R₀ рамы / створки</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#cbd5e1', fontFamily: 'var(--font-mono)' }}>
            {r0Frame} <span style={{ fontSize: '10px', fontWeight: 500 }}>(м²·°C)/Вт</span>
          </div>
        </div>

        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Кромка / Точка росы</div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: isCondensationEdgeRisk ? '#ef4444' : '#10b981' }}>
            {isCondensationEdgeRisk ? '⚠ Конденсат вероятен' : '✓ Без конденсата'}
          </div>
        </div>
      </div>
    </div>
  );
};
