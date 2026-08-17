import React from 'react';
import { BuildingEfficiencyResult, EnergyEfficiencyClass } from '../../core/types';

interface EnergyClassScaleSvgProps {
  result: BuildingEfficiencyResult;
}

interface ClassBarInfo {
  code: EnergyEfficiencyClass;
  title: string;
  range: string;
  color: string;
  bgRgba: string;
  isAllowedNew: boolean;
}

const CLASSES_LIST: ClassBarInfo[] = [
  { code: 'A++', title: 'Высочайший', range: '≤ -60%', color: '#059669', bgRgba: 'rgba(5, 150, 105, 0.25)', isAllowedNew: true },
  { code: 'A+', title: 'Очень высокий', range: '-60%...-50%', color: '#10b981', bgRgba: 'rgba(16, 185, 129, 0.25)', isAllowedNew: true },
  { code: 'A', title: 'Высокий', range: '-50%...-40%', color: '#34d399', bgRgba: 'rgba(52, 211, 153, 0.25)', isAllowedNew: true },
  { code: 'B+', title: 'Повышенный+', range: '-40%...-30%', color: '#84cc16', bgRgba: 'rgba(132, 204, 22, 0.25)', isAllowedNew: true },
  { code: 'B', title: 'Повышенный', range: '-30%...-15%', color: '#a3e635', bgRgba: 'rgba(163, 230, 53, 0.25)', isAllowedNew: true },
  { code: 'C+', title: 'Нормальный+', range: '-15%...-5%', color: '#eab308', bgRgba: 'rgba(234, 179, 8, 0.25)', isAllowedNew: true },
  { code: 'C', title: 'Нормальный', range: '-5%...+5%', color: '#f59e0b', bgRgba: 'rgba(245, 158, 11, 0.25)', isAllowedNew: true },
  { code: 'C-', title: 'Пониженный', range: '+5%...+15%', color: '#f97316', bgRgba: 'rgba(249, 115, 22, 0.25)', isAllowedNew: false },
  { code: 'D', title: 'Пониженный-', range: '+15%...+25%', color: '#ea580c', bgRgba: 'rgba(234, 88, 12, 0.25)', isAllowedNew: false },
  { code: 'E', title: 'Низкий', range: '+25%...+50%', color: '#ef4444', bgRgba: 'rgba(239, 68, 68, 0.25)', isAllowedNew: false },
  { code: 'F', title: 'Очень низкий', range: '+50%...+75%', color: '#dc2626', bgRgba: 'rgba(220, 38, 38, 0.25)', isAllowedNew: false },
  { code: 'G', title: 'Критически низкий', range: '> +75%', color: '#991b1b', bgRgba: 'rgba(153, 27, 27, 0.25)', isAllowedNew: false }
];

export const EnergyClassScaleSvg: React.FC<EnergyClassScaleSvgProps> = ({ result }) => {
  const {
    energyClass,
    energyClassLabel,
    energyDeviationPercent,
    qDesignSpecificWPerM3K,
    qNormSpecificWPerM3K,
    compactnessFactor,
    compactnessNorm,
    isCompactnessPassed,
    isPassed
  } = result;

  const activeIndex = CLASSES_LIST.findIndex((c) => c.code === energyClass);
  const activeClassInfo = CLASSES_LIST[activeIndex] || CLASSES_LIST[6];

  const svgWidth = 620;
  const svgHeight = 440;
  const barHeight = 24;
  const barGap = 6;
  const startY = 30;
  const startX = 65;
  const maxBarWidth = 340;

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="snip-badge">СП 50.13330 / Приказ № 399/пр</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Энергетический паспорт здания</span>
          </div>
          <h4 style={{ fontSize: '17px', fontWeight: 800, margin: '6px 0 0 0', color: 'var(--text-primary)' }}>
            Класс энергоэффективности здания
          </h4>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <div
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              background: activeClassInfo.bgRgba,
              border: `1.5px solid ${activeClassInfo.color}`,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span style={{ fontSize: '18px', fontWeight: 900, color: activeClassInfo.color, fontFamily: 'monospace' }}>
              {energyClass}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {activeClassInfo.title}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                {energyDeviationPercent > 0 ? `+${energyDeviationPercent}%` : `${energyDeviationPercent}%`} к норме
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SVG Canvas Scale */}
      <div style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', maxWidth: '640px', height: 'auto', background: 'var(--bg-canvas, rgba(15, 23, 42, 0.6))', borderRadius: '12px' }}
        >
          <defs>
            <filter id="activeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Заголовок шкалы */}
          <text x={startX} y={18} fill="var(--text-muted, #94a3b8)" fontSize="10.5" fontWeight="600">
            ШКАЛА КЛАССОВ ЭНЕРГОЭФФЕКТИВНОСТИ (СП 50 ТАБЛ. 15)
          </text>
          <text x={startX + maxBarWidth + 10} y={18} fill="var(--text-muted, #94a3b8)" fontSize="10.5" fontWeight="600">
            ОТКЛОНЕНИЕ δq
          </text>

          {CLASSES_LIST.map((item, idx) => {
            const y = startY + idx * (barHeight + barGap);
            const isActive = idx === activeIndex;
            // Увеличиваем ширину плашек для высоких классов (A++ шире, G уже)
            const width = maxBarWidth - idx * 14;

            return (
              <g key={item.code} transform={`translate(0, 0)`}>
                {/* Фоновая подсветка активного класса */}
                {isActive && (
                  <rect
                    x={startX - 10}
                    y={y - 3}
                    width={svgWidth - startX - 30}
                    height={barHeight + 6}
                    rx="6"
                    fill={item.bgRgba}
                    stroke={item.color}
                    strokeWidth="1.5"
                    filter="url(#activeGlow)"
                  />
                )}

                {/* Буквенный код класса слева */}
                <rect
                  x={startX - 48}
                  y={y}
                  width="40"
                  height={barHeight}
                  rx="4"
                  fill={isActive ? item.color : 'rgba(255, 255, 255, 0.05)'}
                />
                <text
                  x={startX - 28}
                  y={y + 16}
                  fill={isActive ? '#ffffff' : item.color}
                  fontSize="12"
                  fontWeight="900"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {item.code}
                </text>

                {/* Градиентная плашка со стрелкой на конце */}
                <path
                  d={`M ${startX} ${y} 
                      L ${startX + width} ${y} 
                      L ${startX + width + 14} ${y + barHeight / 2} 
                      L ${startX + width} ${y + barHeight} 
                      L ${startX} ${y + barHeight} Z`}
                  fill={item.color}
                  opacity={isActive ? 1 : 0.75}
                />

                {/* Название класса внутри плашки */}
                <text
                  x={startX + 10}
                  y={y + 16}
                  fill="#ffffff"
                  fontSize="11"
                  fontWeight="bold"
                  letterSpacing="0.2px"
                >
                  {item.title}
                </text>

                {/* Диапазон отклонения справа */}
                <text
                  x={startX + maxBarWidth + 10}
                  y={y + 16}
                  fill={isActive ? '#ffffff' : 'var(--text-secondary, #cbd5e1)'}
                  fontSize="11"
                  fontWeight={isActive ? 'bold' : 'normal'}
                  fontFamily="monospace"
                >
                  {item.range}
                </text>

                {/* Указатель текущего маркера */}
                {isActive && (
                  <g transform={`translate(${svgWidth - 90}, ${y + barHeight / 2})`}>
                    <circle cx="0" cy="0" r="7" fill={item.color} stroke="#fff" strokeWidth="2" />
                    <text x="14" y="4" fill={item.color} fontSize="11" fontWeight="900">
                      ТЕКУЩИЙ
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Инженерные метрики объекта */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
        <div style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: `3px solid ${isPassed ? '#10b981' : '#ef4444'}` }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Фактическая удельная х-ка (q_от^р)</div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {qDesignSpecificWPerM3K} <span style={{ fontSize: '11px', fontWeight: 500 }}>Вт/(м³·°C)</span>
          </div>
        </div>

        <div style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: '3px solid #38bdf8' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Нормируемая х-ка (q_от^тр)</div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
            {qNormSpecificWPerM3K} <span style={{ fontSize: '11px', fontWeight: 500 }}>Вт/(м³·°C)</span>
          </div>
        </div>

        <div style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: `3px solid ${isCompactnessPassed ? '#10b981' : '#f59e0b'}` }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Коэф. компактности (k_комп)</div>
          <div style={{ fontSize: '16px', fontWeight: 800, color: isCompactnessPassed ? '#10b981' : '#f59e0b', fontFamily: 'var(--font-mono)' }}>
            {compactnessFactor} <span style={{ fontSize: '11px', fontWeight: 500 }}>м⁻¹ (норма ≤ {compactnessNorm})</span>
          </div>
        </div>

        <div style={{ padding: '10px 14px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: `3px solid ${activeClassInfo.isAllowedNew ? '#10b981' : '#ef4444'}` }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Статус для нового строительства</div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: activeClassInfo.isAllowedNew ? '#10b981' : '#ef4444' }}>
            {activeClassInfo.isAllowedNew ? '✓ Разрешено к вводу' : '✕ Запрещено нормами'}
          </div>
        </div>
      </div>
    </div>
  );
};
