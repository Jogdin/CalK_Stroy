import React from 'react';
import { WallThermalResult } from '../../core/types';

interface WallThermalGradientSvgProps {
  thermalResult: WallThermalResult;
  tInt: number;
  tExt: number;
}

export const WallThermalGradientSvg: React.FC<WallThermalGradientSvgProps> = ({
  thermalResult,
  tInt,
  tExt
}) => {
  const { layerTemperatures, tIntSurface, dewPointInt, isCondensationSurfaceRisk } = thermalResult;

  if (!layerTemperatures || layerTemperatures.length === 0) {
    return null;
  }

  const svgWidth = 600;
  const svgHeight = 260;
  const paddingLeft = 70;
  const paddingRight = 70;
  const paddingTop = 40;
  const paddingBottom = 40;

  const totalWallThicknessMm = layerTemperatures.reduce((sum, l) => sum + l.thicknessMm, 0);
  const wallWidthPx = svgWidth - paddingLeft - paddingRight;

  const minTemp = Math.min(tExt, -30);
  const maxTemp = Math.max(tInt, 25);
  const tempRange = maxTemp - minTemp || 1;

  const getYForTemp = (temp: number) => {
    const ratio = (temp - minTemp) / tempRange;
    return svgHeight - paddingBottom - ratio * (svgHeight - paddingTop - paddingBottom);
  };

  // Цвета слоев
  const layerColors = [
    '#3b82f6', // Синий
    '#f59e0b', // Желто-оранжевый (утеплитель)
    '#10b981', // Зеленый
    '#8b5cf6', // Фиолетовый
    '#64748b'  // Серый
  ];

  let currentXPx = paddingLeft;
  const points: { x: number; y: number; t: number }[] = [];

  // Внутренняя поверхность
  points.push({ x: currentXPx, y: getYForTemp(tIntSurface), t: tIntSurface });

  const renderedLayers = layerTemperatures.map((layer, idx) => {
    const layerWidthPx = (layer.thicknessMm / totalWallThicknessMm) * wallWidthPx;
    const xStart = currentXPx;
    const xEnd = currentXPx + layerWidthPx;
    currentXPx = xEnd;

    points.push({ x: xEnd, y: getYForTemp(layer.tOut), t: layer.tOut });

    return (
      <g key={idx}>
        {/* Прямоугольник слоя */}
        <rect
          x={xStart}
          y={paddingTop}
          width={layerWidthPx}
          height={svgHeight - paddingTop - paddingBottom}
          fill={layerColors[idx % layerColors.length]}
          fillOpacity={0.18}
          stroke="var(--border-strong)"
          strokeWidth={1}
        />
        {/* Подпись слоя */}
        <text
          x={xStart + layerWidthPx / 2}
          y={paddingTop - 12}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="10"
          fontFamily="var(--font-sans)"
          fontWeight={500}
        >
          {layer.name.length > 18 ? layer.name.substring(0, 16) + '...' : layer.name}
        </text>
        <text
          x={xStart + layerWidthPx / 2}
          y={svgHeight - paddingBottom + 16}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          {layer.thicknessMm} мм
        </text>
      </g>
    );
  });

  // Построение полилинии графика температур
  const pointsPathStr = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Точка росы линия
  const dewPointY = getYForTemp(dewPointInt);

  return (
    <div className="glass-card" style={{ marginTop: '16px', overflowX: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: 600 }}>
          Температурное поле и градиент пирога стены (СП 50.13330)
        </h4>
        <div style={{ display: 'flex', gap: '14px', fontSize: '11px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ef4444' }}>
            <span style={{ width: '12px', height: '3px', background: '#ef4444', display: 'inline-block' }}></span>
            Кривая температуры T(x)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#06b6d4' }}>
            <span style={{ width: '12px', height: '2px', background: '#06b6d4', borderTop: '2px dashed #06b6d4', display: 'inline-block' }}></span>
            Точка росы Td = {dewPointInt} °C
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '100%', maxHeight: '280px' }}>
        {/* Фон и сетка */}
        <line x1={paddingLeft} y1={getYForTemp(0)} x2={svgWidth - paddingRight} y2={getYForTemp(0)} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
        <text x={paddingLeft - 8} y={getYForTemp(0) + 4} textAnchor="end" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">
          0 °C
        </text>

        {/* Слои стены */}
        {renderedLayers}

        {/* Линия точки росы */}
        {dewPointY >= paddingTop && dewPointY <= svgHeight - paddingBottom && (
          <>
            <line
              x1={paddingLeft}
              y1={dewPointY}
              x2={svgWidth - paddingRight}
              y2={dewPointY}
              stroke="#06b6d4"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
            <text x={paddingLeft - 8} y={dewPointY + 4} textAnchor="end" fill="#06b6d4" fontSize="10" fontFamily="var(--font-mono)">
              {dewPointInt} °C (Td)
            </text>
          </>
        )}

        {/* Кривая распределения температур */}
        <path d={pointsPathStr} fill="none" stroke="#ef4444" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

        {/* Точки температур */}
        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r={4} fill="#ef4444" stroke="#ffffff" strokeWidth={1.5} />
            <text
              x={p.x}
              y={p.y - 8}
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight={700}
            >
              {p.t} °C
            </text>
          </g>
        ))}

        {/* Внутренний и наружный воздух подписи */}
        <text x={paddingLeft / 2} y={svgHeight / 2} textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight={600}>
          Внутри ({tInt}°C)
        </text>
        <text x={svgWidth - paddingRight / 2} y={svgHeight / 2} textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight={600}>
          Снаружи ({tExt}°C)
        </text>
      </svg>
    </div>
  );
};
