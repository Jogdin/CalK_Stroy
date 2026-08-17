import React from 'react';
import { DuctCalculationResult } from '../../core/types';

interface DuctSectionSvgProps {
  ductResult: DuctCalculationResult;
}

export const DuctSectionSvg: React.FC<DuctSectionSvgProps> = ({ ductResult }) => {
  const { shape, diameterMm, widthMm, heightMm, actualVelocityMs, recommendedStandardSize } = ductResult;

  const svgSize = 220;
  const center = svgSize / 2;

  // Определение цвета скорости:
  let velocityColor = '#10b981'; // Зеленый (< 5 м/с)
  let velocityLabel = 'Оптимальная скорость (низкий шум)';
  if (actualVelocityMs > 5.0 && actualVelocityMs <= 7.0) {
    velocityColor = '#f59e0b'; // Желтый
    velocityLabel = 'Допустимо для магистралей';
  } else if (actualVelocityMs > 7.0) {
    velocityColor = '#ef4444'; // Красный
    velocityLabel = 'Повышенная скорость (шум / вибрация)';
  }

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>
        Геометрическое сечение воздуховода
      </h4>
      <div className="snip-badge" style={{ marginBottom: '12px' }}>
        Стандартный ряд: {recommendedStandardSize}
      </div>

      <svg viewBox={`0 0 ${svgSize} ${svgSize}`} style={{ width: '180px', height: '180px' }}>
        {/* Сетка фона */}
        <rect x="0" y="0" width={svgSize} height={svgSize} fill="rgba(0,0,0,0.15)" rx="12" />

        {shape === 'round' && diameterMm ? (
          <g>
            <circle
              cx={center}
              cy={center}
              r={65}
              fill="rgba(6, 182, 212, 0.15)"
              stroke="var(--accent-cyan)"
              strokeWidth={3}
            />
            {/* Осевые линии */}
            <line x1={center - 75} y1={center} x2={center + 75} y2={center} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
            <line x1={center} y1={center - 75} x2={center} y2={center + 75} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
            {/* Размерная стрелка */}
            <line x1={center - 65} y1={center + 30} x2={center + 65} y2={center + 30} stroke="var(--text-brand)" strokeWidth={1.5} markerStart="url(#arrow)" markerEnd="url(#arrow)" />
            <text x={center} y={center + 46} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontFamily="var(--font-mono)" fontWeight={700}>
              ⌀{diameterMm} мм
            </text>
          </g>
        ) : (
          <g>
            {/* Прямоугольное сечение */}
            <rect
              x={center - 70}
              y={center - 50}
              width={140}
              height={100}
              fill="rgba(59, 130, 246, 0.15)"
              stroke="var(--accent-blue)"
              strokeWidth={3}
              rx={4}
            />
            {/* Размер по ширине A */}
            <text x={center} y={center - 56} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontFamily="var(--font-mono)" fontWeight={700}>
              a = {widthMm} мм
            </text>
            {/* Размер по высоте B */}
            <text x={center + 82} y={center + 4} textAnchor="start" fill="var(--text-primary)" fontSize="11" fontFamily="var(--font-mono)" fontWeight={700}>
              b = {heightMm}
            </text>
          </g>
        )}

        {/* Индикатор скорости по центру */}
        <circle cx={center} cy={center} r={24} fill="var(--bg-secondary)" stroke={velocityColor} strokeWidth={2} />
        <text x={center} y={center - 2} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontFamily="var(--font-mono)" fontWeight={700}>
          {actualVelocityMs}
        </text>
        <text x={center} y={center + 10} textAnchor="middle" fill="var(--text-muted)" fontSize="8">
          м/с
        </text>
      </svg>

      <div style={{ marginTop: '10px', fontSize: '11px', color: velocityColor, fontWeight: 600, textAlign: 'center' }}>
        {velocityLabel}
      </div>
    </div>
  );
};
