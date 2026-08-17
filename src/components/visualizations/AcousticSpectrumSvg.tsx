import React, { useState } from 'react';
import { AcousticsResult } from '../../core/types';
import { Volume2, VolumeX, ShieldCheck, AlertTriangle } from 'lucide-react';

interface AcousticSpectrumSvgProps {
  acousticsResult: AcousticsResult;
}

export const AcousticSpectrumSvg: React.FC<AcousticSpectrumSvgProps> = ({ acousticsResult }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const octaves = acousticsResult.octaveFrequencies;
  const fanLw = acousticsResult.fanSoundPowerOctaves;
  const netLp = acousticsResult.netSoundPressureOctaves;
  const limits = acousticsResult.sp51LimitOctaves;
  const silencer = acousticsResult.silencerAttenuationOctaves;

  const width = 640;
  const height = 340;
  const padLeft = 45;
  const padRight = 25;
  const padTop = 30;
  const padBottom = 45;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const dbMin = 0;
  const dbMax = 100;

  const getX = (index: number) => padLeft + (index / (octaves.length - 1)) * plotW;
  const getY = (db: number) => padTop + plotH - ((Math.min(dbMax, Math.max(dbMin, db)) - dbMin) / (dbMax - dbMin)) * plotH;

  // Построение полилиний
  const makeLinePath = (data: number[]) => {
    return data.map((val, idx) => `${getX(idx).toFixed(1)},${getY(val).toFixed(1)}`).join(' L ');
  };

  return (
    <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Header with Compliance Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Октавный спектр шума вентилятора и расчетной точки
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            СП 51.13330.2011 · {acousticsResult.roomCategoryName}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: acousticsResult.isCompliant ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${acousticsResult.isCompliant ? '#10b981' : '#ef4444'}`,
              color: acousticsResult.isCompliant ? '#10b981' : '#ef4444',
              fontWeight: 700,
              fontSize: '13px'
            }}
          >
            {acousticsResult.isCompliant ? <ShieldCheck size={18} /> : <AlertTriangle size={18} />}
            <span>
              {acousticsResult.totalRoomNoiseDba} дБА (Норма: ≤ {acousticsResult.noiseLimitDba} дБА)
            </span>
          </div>
        </div>
      </div>

      {/* SVG Chart */}
      <div style={{ width: '100%', overflowX: 'auto', position: 'relative' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', background: 'var(--bg-input)', borderRadius: '12px' }}
        >
          {/* Сетка уровней дБ */}
          {[20, 40, 60, 80, 100].map((db) => {
            const y = getY(db);
            return (
              <g key={`grid-db-${db}`}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3,3"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 6}
                  y={y + 4}
                  fill="var(--text-muted)"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="var(--font-mono)"
                >
                  {db}
                </text>
              </g>
            );
          })}

          {/* Вертикальные линии частот */}
          {octaves.map((freq, idx) => {
            const x = getX(idx);
            return (
              <g key={`grid-freq-${freq}`}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={height - padBottom}
                  stroke="var(--border-subtle)"
                  strokeOpacity="0.5"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={height - padBottom + 16}
                  fill="var(--text-muted)"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontWeight={hoveredIndex === idx ? '800' : '500'}
                >
                  {freq} Гц
                </text>
              </g>
            );
          })}

          {/* Столбики затухания шумоглушителя */}
          {octaves.map((_, idx) => {
            const x = getX(idx);
            const silVal = silencer[idx] || 0;
            const barH = (silVal / dbMax) * plotH;
            return (
              <g key={`sil-bar-${idx}`}>
                <rect
                  x={x - 10}
                  y={height - padBottom - barH}
                  width={20}
                  height={barH}
                  fill="#10b981"
                  fillOpacity="0.3"
                  rx="2"
                />
              </g>
            );
          })}

          {/* Линия предельно допустимого шума СП 51 (Красный пунктир) */}
          <path
            d={`M ${makeLinePath(limits)}`}
            fill="none"
            stroke="#ef4444"
            strokeWidth="2.5"
            strokeDasharray="6,4"
          />

          {/* Линия звуковой мощности вентилятора Lw (Оранжевая) */}
          <path
            d={`M ${makeLinePath(fanLw)}`}
            fill="none"
            stroke="#f97316"
            strokeWidth="2.5"
          />

          {/* Линия звукового давления в помещении Lp (Синяя/Изумрудная) */}
          <path
            d={`M ${makeLinePath(netLp)}`}
            fill="none"
            stroke={acousticsResult.isCompliant ? '#3b82f6' : '#ec4899'}
            strokeWidth="3"
          />

          {/* Точки на графике с интерактивным фокусом */}
          {octaves.map((freq, idx) => {
            const x = getX(idx);
            const yLp = getY(netLp[idx]);
            const yLw = getY(fanLw[idx]);
            const yLim = getY(limits[idx]);
            const isHovered = hoveredIndex === idx;

            return (
              <g
                key={`pts-${idx}`}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Невидимая широкая полоса для легкого hover */}
                <rect
                  x={x - 20}
                  y={padTop}
                  width={40}
                  height={plotH}
                  fill="transparent"
                />

                {/* Точка нормы СП 51 */}
                <circle cx={x} cy={yLim} r="4" fill="#ef4444" />

                {/* Точка вентилятора */}
                <circle cx={x} cy={yLw} r="4" fill="#f97316" stroke="#fff" strokeWidth="1" />

                {/* Точка расчетная в помещении */}
                <circle
                  cx={x}
                  cy={yLp}
                  r={isHovered ? 7 : 5}
                  fill={acousticsResult.isCompliant ? '#3b82f6' : '#ec4899'}
                  stroke="#fff"
                  strokeWidth="2"
                />

                {isHovered && (
                  <g>
                    <line x1={x} y1={padTop} x2={x} y2={height - padBottom} stroke="#3b82f6" strokeWidth="1.5" />
                    <rect
                      x={Math.min(x - 60, width - 135)}
                      y={Math.max(10, yLp - 60)}
                      width="130"
                      height="54"
                      rx="6"
                      fill="rgba(15, 23, 42, 0.95)"
                      stroke="var(--border-subtle)"
                    />
                    <text
                      x={Math.min(x - 55, width - 130)}
                      y={Math.max(25, yLp - 45)}
                      fill="#fff"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      {freq} Гц: {netLp[idx]} дБ
                    </text>
                    <text
                      x={Math.min(x - 55, width - 130)}
                      y={Math.max(38, yLp - 32)}
                      fill="#f97316"
                      fontSize="9"
                      fontFamily="var(--font-mono)"
                    >
                      Вент Lw: {fanLw[idx]} дБ
                    </text>
                    <text
                      x={Math.min(x - 55, width - 130)}
                      y={Math.max(51, yLp - 19)}
                      fill="#ef4444"
                      fontSize="9"
                      fontFamily="var(--font-mono)"
                    >
                      Норма СП: ≤ {limits[idx]} дБ
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Подпись вертикальной оси */}
          <text
            x={14}
            y={height / 2}
            fill="var(--text-secondary)"
            fontSize="11"
            fontWeight="700"
            textAnchor="middle"
            transform={`rotate(-90, 14, ${height / 2})`}
          >
            Уровень звука L, дБ
          </text>
        </svg>
      </div>

      {/* Легенда графика */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', flexWrap: 'wrap', fontSize: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '12px', height: '3px', background: '#f97316', borderRadius: '2px' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Шум вентилятора (Lw)</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '12px', height: '12px', background: '#10b981', opacity: 0.5, borderRadius: '2px' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Глушитель (ΔL)</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '12px', height: '3px', background: acousticsResult.isCompliant ? '#3b82f6' : '#ec4899', borderRadius: '2px' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Уровень в помещении (Lp)</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '14px', height: '0px', borderTop: '2px dashed #ef4444' }} />
          <span style={{ color: 'var(--text-secondary)' }}>Предел СП 51.13330</span>
        </div>
      </div>
    </div>
  );
};
