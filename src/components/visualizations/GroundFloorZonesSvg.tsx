import React, { useState } from 'react';
import { GroundFloorZonesResult } from '../../core/types';

interface GroundFloorZonesSvgProps {
  result: GroundFloorZonesResult;
  tIntC: number;
  tExtC: number;
}

const ZONE_COLORS = [
  { fill: 'rgba(239, 68, 68, 0.25)', stroke: '#ef4444', text: '#fca5a5', name: 'Зона I' },
  { fill: 'rgba(245, 158, 11, 0.25)', stroke: '#f59e0b', text: '#fcd34d', name: 'Зона II' },
  { fill: 'rgba(6, 182, 212, 0.25)', stroke: '#06b6d4', text: '#67e8f9', name: 'Зона III' },
  { fill: 'rgba(59, 130, 246, 0.25)', stroke: '#3b82f6', text: '#93c5fd', name: 'Зона IV' }
];

export const GroundFloorZonesSvg: React.FC<GroundFloorZonesSvgProps> = ({
  result,
  tIntC,
  tExtC
}) => {
  const [activeZone, setActiveZone] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'plan' | 'section'>('plan');

  const {
    lengthM,
    widthM,
    wallDepthInGroundM,
    zones,
    totalHeatLossWatts,
    totalHeatLossKW,
    rInsulation
  } = result;

  // Размеры SVG
  const svgWidth = 600;
  const svgHeight = 360;

  // Масштаб для плана
  const maxDim = Math.max(lengthM, widthM, 1);
  const planScale = Math.min(360 / maxDim, 200 / maxDim);
  const planW = lengthM * planScale;
  const planH = widthM * planScale;
  const planOffsetX = (svgWidth - planW) / 2;
  const planOffsetY = (svgHeight - planH) / 2;

  // Расчет прямоугольников зон для плана
  const zoneRects = [0, 1, 2, 3].map((i) => {
    // Внешняя граница зоны i
    const distOuter = Math.max(0, i * 2.0 - wallDepthInGroundM);
    const distInner = Math.max(0, (i + 1) * 2.0 - wallDepthInGroundM);

    const outerW = Math.max(0, lengthM - 2 * distOuter) * planScale;
    const outerH = Math.max(0, widthM - 2 * distOuter) * planScale;
    const outerX = planOffsetX + (planW - outerW) / 2;
    const outerY = planOffsetY + (planH - outerH) / 2;

    const innerW = Math.max(0, lengthM - 2 * distInner) * planScale;
    const innerH = Math.max(0, widthM - 2 * distInner) * planScale;
    const innerX = planOffsetX + (planW - innerW) / 2;
    const innerY = planOffsetY + (planH - innerH) / 2;

    return {
      index: i + 1,
      outer: { x: outerX, y: outerY, w: outerW, h: outerH },
      inner: { x: innerX, y: innerY, w: innerW, h: innerH },
      detail: zones[i]
    };
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: 'var(--bg-canvas, rgba(15, 23, 42, 0.6))',
        border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))',
        borderRadius: '16px',
        padding: '20px',
        color: 'var(--text-primary)'
      }}
    >
      {/* Верхний бар переключения вида */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc' }}>
            {viewMode === 'plan' ? 'План 4 зон пола по грунту' : 'Разрез фундамента и заглубления в грунт'}
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            СП 60.13330.2020 Приложение Е: полосы по 2 м от наружного контура
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px', background: 'rgba(255, 255, 255, 0.05)', padding: '3px', borderRadius: '8px' }}>
          <button
            type="button"
            onClick={() => setViewMode('plan')}
            style={{
              padding: '5px 12px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              background: viewMode === 'plan' ? '#2563eb' : 'transparent',
              color: '#fff'
            }}
          >
            План зон пола
          </button>
          <button
            type="button"
            onClick={() => setViewMode('section')}
            style={{
              padding: '5px 12px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              background: viewMode === 'section' ? '#2563eb' : 'transparent',
              color: '#fff'
            }}
          >
            Разрез фундамента
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div style={{ position: 'relative', width: '100%', overflow: 'hidden', borderRadius: '12px', background: 'rgba(10, 15, 29, 0.8)' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          <defs>
            <pattern id="groundHatch" width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M0 12 L12 0 M6 18 L18 6 M-6 6 L6 -6" stroke="#475569" strokeWidth="1" strokeOpacity="0.4" />
            </pattern>
            <linearGradient id="heatFlowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {viewMode === 'plan' ? (
            /* --- ВИД В ПЛАНЕ --- */
            <g>
              {/* Фоновая сетка */}
              <rect x="0" y="0" width={svgWidth} height={svgHeight} fill="none" />

              {/* Зоны от IV (самая внутренняя) до I (самая внешняя) */}
              {[3, 2, 1, 0].map((idx) => {
                const z = zoneRects[idx];
                const color = ZONE_COLORS[idx];
                const isHovered = activeZone === idx + 1;

                if (z.outer.w <= 0 || z.outer.h <= 0) return null;

                return (
                  <g
                    key={idx}
                    onMouseEnter={() => setActiveZone(idx + 1)}
                    onMouseLeave={() => setActiveZone(null)}
                    style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    <rect
                      x={z.outer.x}
                      y={z.outer.y}
                      width={z.outer.w}
                      height={z.outer.h}
                      fill={color.fill}
                      stroke={color.stroke}
                      strokeWidth={isHovered ? 3 : 1.5}
                      strokeDasharray={idx === 3 ? 'none' : 'none'}
                      opacity={activeZone && !isHovered ? 0.45 : 1}
                    />
                  </g>
                );
              })}

              {/* Габаритные стрелки и размеры */}
              <line
                x1={planOffsetX}
                y1={planOffsetY - 14}
                x2={planOffsetX + planW}
                y2={planOffsetY - 14}
                stroke="#94a3b8"
                strokeWidth="1.2"
                markerStart="url(#dot)"
                markerEnd="url(#dot)"
              />
              <text
                x={planOffsetX + planW / 2}
                y={planOffsetY - 18}
                fill="#cbd5e1"
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
              >
                Длина L = {lengthM} м
              </text>

              <line
                x1={planOffsetX - 14}
                y1={planOffsetY}
                x2={planOffsetX - 14}
                y2={planOffsetY + planH}
                stroke="#94a3b8"
                strokeWidth="1.2"
              />
              <text
                x={planOffsetX - 20}
                y={planOffsetY + planH / 2}
                fill="#cbd5e1"
                fontSize="12"
                fontWeight="600"
                textAnchor="middle"
                transform={`rotate(-90 ${planOffsetX - 20} ${planOffsetY + planH / 2})`}
              >
                Ширина B = {widthM} м
              </text>

              {/* Маркеры зон на плане */}
              <text
                x={planOffsetX + 12}
                y={planOffsetY + 20}
                fill="#ef4444"
                fontSize="11"
                fontWeight="800"
              >
                ЗОНА I (0-2м)
              </text>
              {zoneRects[1].outer.w > 20 && (
                <text
                  x={zoneRects[1].outer.x + 8}
                  y={zoneRects[1].outer.y + 18}
                  fill="#f59e0b"
                  fontSize="11"
                  fontWeight="700"
                >
                  II (2-4м)
                </text>
              )}
              {zoneRects[2].outer.w > 20 && (
                <text
                  x={zoneRects[2].outer.x + 8}
                  y={zoneRects[2].outer.y + 16}
                  fill="#06b6d4"
                  fontSize="10"
                  fontWeight="700"
                >
                  III (4-6м)
                </text>
              )}
              {zoneRects[3].outer.w > 20 && (
                <text
                  x={planOffsetX + planW / 2}
                  y={planOffsetY + planH / 2 + 4}
                  fill="#60a5fa"
                  fontSize="11"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  IV ({'>'}6м)
                </text>
              )}
            </g>
          ) : (
            /* --- РАЗРЕЗ ФУНДАМЕНТА И ГРУНТА --- */
            <g>
              {/* Грунт вокруг */}
              <rect x="20" y="140" width="120" height="190" fill="url(#groundHatch)" stroke="#475569" strokeWidth="1" />
              <rect x="460" y="140" width="120" height="190" fill="url(#groundHatch)" stroke="#475569" strokeWidth="1" />

              {/* Линия земли */}
              <line x1="20" y1="140" x2="140" y2="140" stroke="#10b981" strokeWidth="2.5" />
              <text x="70" y="132" fill="#10b981" fontSize="11" fontWeight="700" textAnchor="middle">Уровень земли ±0.000</text>
              <line x1="460" y1="140" x2="580" y2="140" stroke="#10b981" strokeWidth="2.5" />

              {/* Наружные стены / заглубление */}
              {wallDepthInGroundM > 0 ? (
                <>
                  {/* Заглубленная часть стены */}
                  <rect x="140" y="140" width="30" height="80" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
                  <rect x="430" y="140" width="30" height="80" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
                  {/* Надземная стена */}
                  <rect x="140" y="60" width="30" height="80" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                  <rect x="430" y="60" width="30" height="80" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                  {/* Пол подвала */}
                  <rect x="140" y="220" width="320" height="24" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                  {/* Метка заглубления */}
                  <text x="126" y="185" fill="#f59e0b" fontSize="11" fontWeight="700" textAnchor="end">Hзагл = {wallDepthInGroundM} м</text>
                </>
              ) : (
                <>
                  {/* Надземная стена */}
                  <rect x="140" y="60" width="30" height="80" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                  <rect x="430" y="60" width="30" height="80" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                  {/* Плита по грунту */}
                  <rect x="140" y="140" width="320" height="24" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                </>
              )}

              {/* Слой утепления (если есть) */}
              {rInsulation > 0 && (
                <rect
                  x="140"
                  y={wallDepthInGroundM > 0 ? 244 : 164}
                  width="320"
                  height="12"
                  fill="#f59e0b"
                  opacity="0.85"
                />
              )}

              {/* Зоны на разрезе */}
              <rect x="140" y={wallDepthInGroundM > 0 ? 220 : 140} width="60" height="24" fill={ZONE_COLORS[0].fill} stroke={ZONE_COLORS[0].stroke} strokeWidth="1.5" />
              <rect x="200" y={wallDepthInGroundM > 0 ? 220 : 140} width="60" height="24" fill={ZONE_COLORS[1].fill} stroke={ZONE_COLORS[1].stroke} strokeWidth="1.5" />
              <rect x="260" y={wallDepthInGroundM > 0 ? 220 : 140} width="80" height="24" fill={ZONE_COLORS[2].fill} stroke={ZONE_COLORS[2].stroke} strokeWidth="1.5" />
              <rect x="340" y={wallDepthInGroundM > 0 ? 220 : 140} width="60" height="24" fill={ZONE_COLORS[1].fill} stroke={ZONE_COLORS[1].stroke} strokeWidth="1.5" />
              <rect x="400" y={wallDepthInGroundM > 0 ? 220 : 140} width="60" height="24" fill={ZONE_COLORS[0].fill} stroke={ZONE_COLORS[0].stroke} strokeWidth="1.5" />

              {/* Подписи температур */}
              <text x="300" y="100" fill="#f8fafc" fontSize="15" fontWeight="800" textAnchor="middle">Внутри: tв = {tIntC} °C</text>
              <text x="80" y="90" fill="#38bdf8" fontSize="13" fontWeight="700" textAnchor="middle">Снаружи: tн = {tExtC} °C</text>
              <text x="300" y="300" fill="#94a3b8" fontSize="12" fontWeight="600" textAnchor="middle">Грунт (массив основания)</text>

              {/* Тепловые стрелки */}
              <path d="M 170 170 Q 150 210 100 210" stroke="#ef4444" strokeWidth="2" fill="none" strokeDasharray="3 3" />
              <path d="M 230 170 Q 210 240 100 240" stroke="#f59e0b" strokeWidth="2" fill="none" strokeDasharray="3 3" />
              <path d="M 300 170 L 300 280" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="3 3" />
            </g>
          )}
        </svg>
      </div>

      {/* Интерактивная сводка по 4 зонам */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
        {zones.map((z, idx) => {
          const color = ZONE_COLORS[idx];
          const isSelected = activeZone === z.zoneIndex;

          return (
            <div
              key={z.zoneIndex}
              onMouseEnter={() => setActiveZone(z.zoneIndex)}
              onMouseLeave={() => setActiveZone(null)}
              style={{
                padding: '12px',
                borderRadius: '10px',
                background: isSelected ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${isSelected ? color.stroke : 'rgba(255, 255, 255, 0.08)'}`,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: color.stroke }}>
                  {color.name}
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                  {z.zoneRangeM}
                </span>
              </div>
              <div style={{ fontSize: '17px', fontWeight: 800, color: '#f8fafc' }}>
                {z.heatLossWatts.toLocaleString('ru-RU')} <span style={{ fontSize: '12px', fontWeight: 500 }}>Вт</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                <span>F = {z.totalAreaM2} м²</span>
                <span style={{ fontWeight: 600, color: color.text }}>{z.heatLossPercent}%</span>
              </div>
              <div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                R = {z.rActual} м²·°C/Вт
              </div>
            </div>
          );
        })}
      </div>

      {/* Итоговая полоса */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          background: 'rgba(37, 99, 235, 0.15)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '10px',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div>
          <span style={{ fontSize: '12px', color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>
            Суммарные теплопотери по грунту:
          </span>
          <span style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff', marginLeft: '10px' }}>
            {totalHeatLossKW} кВт ({totalHeatLossWatts.toLocaleString('ru-RU')} Вт)
          </span>
        </div>
        <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
          Удельные: <strong style={{ color: '#38bdf8' }}>{result.specificHeatLossWPerM2} Вт/м²</strong> пола
        </div>
      </div>
    </div>
  );
};
