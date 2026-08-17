import React from 'react';
import { PressurizationResult } from '../../core/types';

interface DoorForceDiagramSvgProps {
  pressResult: PressurizationResult;
}

export const DoorForceDiagramSvg: React.FC<DoorForceDiagramSvgProps> = ({ pressResult }) => {
  const { deltaPDoorPa, doorOpeningForceN, isDoorForcePassed } = pressResult;

  const svgWidth = 280;
  const svgHeight = 220;

  // Цвет индикатора усилия:
  const forceColor = isDoorForcePassed ? '#10b981' : '#ef4444';
  const forceRatio = Math.min(1.0, doorOpeningForceN / 150);

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>
        Усилие открывания двери эвакуации
      </h4>
      <span className="snip-badge" style={{ marginBottom: '14px' }}>
        СП 7.13130.2013 Изм. 4 (≤ 150 Н)
      </span>

      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '220px', height: '180px' }}>
        {/* Стенка и дверной проем */}
        <rect x="20" y="20" width="30" height="180" fill="var(--bg-input)" stroke="var(--border-strong)" strokeWidth="2" rx="4" />
        <rect x="230" y="20" width="30" height="180" fill="var(--bg-input)" stroke="var(--border-strong)" strokeWidth="2" rx="4" />

        {/* Дверное полотно приоткрытое */}
        <line x1="50" y1="50" x2="190" y2="100" stroke="var(--accent-blue)" strokeWidth="6" strokeLinecap="round" />

        {/* Петли */}
        <circle cx="50" cy="50" r="5" fill="#f59e0b" />

        {/* Стрелка перепада давления воздуха (подпор) */}
        <g opacity="0.85">
          <line x1="70" y1="140" x2="130" y2="140" stroke="#38bdf8" strokeWidth="3" markerEnd="url(#arrow-cyan)" />
          <line x1="70" y1="160" x2="140" y2="160" stroke="#38bdf8" strokeWidth="3" />
          <text x="100" y="185" fill="#38bdf8" fontSize="10" fontFamily="var(--font-mono)" textAnchor="middle">
            ΔP = {deltaPDoorPa} Па
          </text>
        </g>

        {/* Индикатор усилия F в ньютонах */}
        <circle cx="140" cy="55" r="32" fill="var(--bg-secondary)" stroke={forceColor} strokeWidth="3" />
        <text x="140" y="52" fill={forceColor} fontSize="16" fontFamily="var(--font-mono)" fontWeight={800} textAnchor="middle">
          {doorOpeningForceN} Н
        </text>
        <text x="140" y="66" fill="var(--text-muted)" fontSize="9" textAnchor="middle">
          макс 150 Н
        </text>
      </svg>

      {/* Шкала заполнения усилия */}
      <div style={{ width: '100%', marginTop: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
          <span>0 Н</span>
          <span>Норма: ≤ 150 Н</span>
        </div>
        <div style={{ height: '6px', background: 'var(--bg-input)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${forceRatio * 100}%`,
              height: '100%',
              background: forceColor,
              borderRadius: 'var(--radius-full)',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>
    </div>
  );
};
