import React from 'react';
import { HeightGradientResult } from '../../core/types';

interface HeightGradientSvgProps {
  roomHeightM: number;
  tWorkingZoneC: number;
  result: HeightGradientResult;
  hasDestratifier?: boolean;
}

export const HeightGradientSvg: React.FC<HeightGradientSvgProps> = ({
  roomHeightM,
  tWorkingZoneC,
  result,
  hasDestratifier = false
}) => {
  const { tUnderCeilingC, tMeanRoomC, deltaTWorkingToCeiling, tempGradientDegPerM, points } = result;

  // Размеры SVG канваса
  const svgWidth = 560;
  const svgHeight = 360;
  const padding = { top: 35, right: 120, bottom: 45, left: 70 };

  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = svgHeight - padding.top - padding.bottom;

  // Масштабы
  const minTemp = Math.floor(tWorkingZoneC - 1);
  const maxTemp = Math.ceil(Math.max(tUnderCeilingC + 2, tWorkingZoneC + 4));
  const tempRange = Math.max(1, maxTemp - minTemp);

  const scaleY = (h: number) => {
    // Высота 0 внизу графика, roomHeightM вверху
    const ratio = Math.max(0, Math.min(1, h / Math.max(1, roomHeightM)));
    return padding.top + plotHeight - ratio * plotHeight;
  };

  const scaleX = (t: number) => {
    const ratio = Math.max(0, Math.min(1, (t - minTemp) / tempRange));
    return padding.left + ratio * plotWidth;
  };

  // Рабочая зона 2.0 м
  const yWorkingZone = scaleY(Math.min(2.0, roomHeightM));
  const yFloor = scaleY(0);
  const yCeiling = scaleY(roomHeightM);

  // Путь для кривой температурного профиля
  const pathD = points.reduce((acc, pt, idx) => {
    const x = scaleX(pt.tempC);
    const y = scaleY(pt.heightM);
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  // Путь для заливочной области под кривой
  const areaD = `${pathD} L ${padding.left} ${yCeiling} L ${padding.left} ${yFloor} Z`;

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h4 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            Температурный профиль по высоте помещения (СП 60.13330)
          </h4>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Градиент: {tempGradientDegPerM} °C/м {hasDestratifier ? '(с дестратификатором)' : ''}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '11px',
              padding: '4px 8px',
              borderRadius: '6px',
              background: hasDestratifier ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.12)',
              color: hasDestratifier ? '#10b981' : '#f87171',
              fontWeight: 600
            }}
          >
            {hasDestratifier ? '✓ Рециркуляция включена' : '⚠ Естественное расслоение'}
          </span>
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', maxWidth: '600px', height: 'auto', background: 'var(--bg-canvas, rgba(15, 23, 42, 0.6))', borderRadius: '12px' }}
        >
          <defs>
            {/* Градиент заливки профиля тепла */}
            <linearGradient id="heatGradientFill" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
              <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f87171" stopOpacity="0.5" />
            </linearGradient>

            {/* Градиент линии температуры */}
            <linearGradient id="tempLineGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>

            {/* Паттерн для рабочей зоны */}
            <pattern id="workZonePattern" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Сетка по оси Y (Высота помещения) */}
          {[0, 1, 2, Math.round(roomHeightM / 2), Math.round(roomHeightM * 0.75), roomHeightM].map((h, i) => {
            if (h > roomHeightM) return null;
            const y = scaleY(h);
            return (
              <g key={i}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={svgWidth - padding.right}
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  fill="var(--text-muted, #94a3b8)"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="monospace"
                >
                  {h} м
                </text>
              </g>
            );
          })}

          {/* Сетка по оси X (Температура) */}
          {Array.from({ length: 6 }).map((_, idx) => {
            const tempVal = Number((minTemp + (tempRange / 5) * idx).toFixed(1));
            const x = scaleX(tempVal);
            return (
              <g key={idx}>
                <line
                  x1={x}
                  y1={padding.top}
                  x2={x}
                  y2={svgHeight - padding.bottom}
                  stroke="rgba(255, 255, 255, 0.06)"
                />
                <text
                  x={x}
                  y={svgHeight - padding.bottom + 16}
                  fill="var(--text-muted, #94a3b8)"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {tempVal}°C
                </text>
              </g>
            );
          })}

          {/* Область рабочей зоны (h <= 2.0 м) */}
          <rect
            x={padding.left}
            y={yWorkingZone}
            width={plotWidth}
            height={yFloor - yWorkingZone}
            fill="url(#workZonePattern)"
          />
          <line
            x1={padding.left}
            y1={yWorkingZone}
            x2={svgWidth - padding.right}
            y2={yWorkingZone}
            stroke="#38bdf8"
            strokeWidth="1.5"
            strokeDasharray="6 3"
          />
          <text
            x={svgWidth - padding.right - 6}
            y={yWorkingZone - 6}
            fill="#38bdf8"
            fontSize="10.5"
            fontWeight="bold"
            textAnchor="end"
          >
            Рабочая зона (h = 2.0 м)
          </text>

          {/* Заливка под графиком температуры */}
          <path d={areaD} fill="url(#heatGradientFill)" />

          {/* Линия кривой температуры */}
          <path d={pathD} fill="none" stroke="url(#tempLineGrad)" strokeWidth="3.5" strokeLinecap="round" />

          {/* Точки и маркеры */}
          {/* 1. Рабочая зона */}
          <circle cx={scaleX(tWorkingZoneC)} cy={scaleY(1.0)} r="5" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
          <g transform={`translate(${scaleX(tWorkingZoneC) + 10}, ${scaleY(1.0) + 4})`}>
            <rect x="0" y="-12" width="76" height="20" rx="4" fill="rgba(15, 23, 42, 0.85)" stroke="#38bdf8" strokeWidth="1" />
            <text x="6" y="2" fill="#38bdf8" fontSize="11" fontWeight="bold" fontFamily="monospace">
              t_рз: {tWorkingZoneC}°C
            </text>
          </g>

          {/* 2. Под перекрытием */}
          <circle cx={scaleX(tUnderCeilingC)} cy={yCeiling} r="5" fill="#ef4444" stroke="#fff" strokeWidth="2" />
          <g transform={`translate(${scaleX(tUnderCeilingC) - 100}, ${yCeiling + 8})`}>
            <rect x="0" y="-12" width="86" height="20" rx="4" fill="rgba(15, 23, 42, 0.85)" stroke="#ef4444" strokeWidth="1" />
            <text x="6" y="2" fill="#ef4444" fontSize="11" fontWeight="bold" fontFamily="monospace">
              t_п: {tUnderCeilingC}°C
            </text>
          </g>

          {/* 3. Средняя температура */}
          <line
            x1={scaleX(tMeanRoomC)}
            y1={padding.top}
            x2={scaleX(tMeanRoomC)}
            y2={svgHeight - padding.bottom}
            stroke="#fbbf24"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <g transform={`translate(${scaleX(tMeanRoomC) - 40}, ${padding.top - 12})`}>
            <rect x="0" y="0" width="80" height="18" rx="4" fill="rgba(15, 23, 42, 0.9)" stroke="#fbbf24" strokeWidth="1" />
            <text x="40" y="13" fill="#fbbf24" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              t_ср = {tMeanRoomC}°C
            </text>
          </g>

          {/* Дельта Т перекрытия плашка */}
          <g transform={`translate(${svgWidth - padding.right + 12}, ${yCeiling + 20})`}>
            <rect x="0" y="0" width="98" height="48" rx="8" fill="rgba(30, 41, 59, 0.9)" stroke="rgba(255, 255, 255, 0.15)" />
            <text x="8" y="16" fill="var(--text-muted, #94a3b8)" fontSize="9">
              Перегрев кровли:
            </text>
            <text x="8" y="36" fill="#f87171" fontSize="14" fontWeight="bold" fontFamily="monospace">
              +{deltaTWorkingToCeiling} °C
            </text>
          </g>
        </svg>
      </div>

      {/* Информационные карточки снизу */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Темп. рабочей зоны (t_рз)</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
            {tWorkingZoneC} °C
          </div>
        </div>
        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Темп. под кровлей (t_п)</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#f87171', fontFamily: 'var(--font-mono)' }}>
            {tUnderCeilingC} °C
          </div>
        </div>
        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Средняя по объему (t_ср)</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
            {tMeanRoomC} °C
          </div>
        </div>
        <div style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Градиент по высоте</div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {tempGradientDegPerM} °C/м
          </div>
        </div>
      </div>
    </div>
  );
};
