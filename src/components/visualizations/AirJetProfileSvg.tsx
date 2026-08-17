import React, { useState } from 'react';
import { AirJetResult } from '../../core/types';
import { User, Wind, CheckCircle2, AlertCircle } from 'lucide-react';

interface AirJetProfileSvgProps {
  jetResult: AirJetResult;
  roomLengthM?: number;
  roomHeightM?: number;
  diffuserMountHeightM?: number;
}

export const AirJetProfileSvg: React.FC<AirJetProfileSvgProps> = ({
  jetResult,
  roomLengthM = 6.0,
  roomHeightM = 3.0,
  diffuserMountHeightM = 2.8
}) => {
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  const width = 640;
  const height = 340;
  const padLeft = 45;
  const padRight = 30;
  const padTop = 30;
  const padBottom = 40;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Координаты: x от 0 до roomLengthM, y от 0 (пол) до roomHeightM (потолок)
  const roomXToSvg = (xM: number) => padLeft + (xM / roomLengthM) * plotW;
  const roomYToSvg = (yM: number) => padTop + plotH - (yM / roomHeightM) * plotH;

  // Диффузор
  const diffSvgX = roomXToSvg(0);
  const diffSvgY = roomYToSvg(diffuserMountHeightM);

  // Границы струи (верхний и нижний край факела)
  const topBoundaryPoints: string[] = [];
  const bottomBoundaryPoints: string[] = [];
  const centerTrajectoryPoints: string[] = [];

  jetResult.trajectoryPoints.forEach((pt) => {
    const cx = roomXToSvg(pt.xM);
    // pt.yM - отклонение от оси диффузора (+ вниз, - вверх)
    const actualY = diffuserMountHeightM - pt.yM;
    const cy = roomYToSvg(Math.max(0, Math.min(roomHeightM, actualY)));

    const halfW = pt.widthM / 2;
    const topY = roomYToSvg(Math.min(roomHeightM, actualY + halfW));
    const botY = roomYToSvg(Math.max(0, actualY - halfW));

    topBoundaryPoints.push(`${cx.toFixed(1)},${topY.toFixed(1)}`);
    bottomBoundaryPoints.push(`${cx.toFixed(1)},${botY.toFixed(1)}`);
    centerTrajectoryPoints.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
  });

  const jetPolygon = `M ${topBoundaryPoints.join(' L ')} L ${bottomBoundaryPoints.reverse().join(' L ')} Z`;

  // Рабочая зона: y от 0 до 2.0 м
  const workingZoneSvgY = roomYToSvg(2.0);

  // Цвет струи в зависимости от температуры притока
  const isCold = jetResult.supplyTempDiffC < 0;
  const jetColor = isCold ? '#06b6d4' : jetResult.supplyTempDiffC > 0 ? '#f59e0b' : '#38bdf8';

  return (
    <div className="glass-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Профиль и траектория приточной струи в помещении
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            СП 60.13330.2020 Приложение К · {jetResult.diffuserName}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: jetResult.isVelocityCompliant ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: jetResult.isVelocityCompliant ? '#10b981' : '#ef4444',
              border: `1px solid ${jetResult.isVelocityCompliant ? '#10b981' : '#ef4444'}`
            }}
          >
            {jetResult.isVelocityCompliant ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            В рабочей зоне: {jetResult.workingZoneEntryVelocityMs} м/с
          </span>
        </div>
      </div>

      <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', background: 'var(--bg-input)', borderRadius: '12px' }}
        >
          <defs>
            <linearGradient id="jetGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={jetColor} stopOpacity="0.45" />
              <stop offset="60%" stopColor={jetColor} stopOpacity="0.2" />
              <stop offset="100%" stopColor={jetColor} stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Контур помещения (Стены, пол, потолок) */}
          <rect
            x={padLeft}
            y={padTop}
            width={plotW}
            height={plotH}
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="2"
          />

          {/* Рабочая зона (высота 0 - 2.0 м) */}
          <rect
            x={padLeft}
            y={workingZoneSvgY}
            width={plotW}
            height={roomYToSvg(0) - workingZoneSvgY}
            fill="rgba(16, 185, 129, 0.05)"
            stroke="#10b981"
            strokeWidth="1.2"
            strokeDasharray="4,4"
          />
          <text
            x={padLeft + 10}
            y={workingZoneSvgY + 16}
            fill="#10b981"
            fontSize="10"
            fontWeight="700"
          >
            Рабочая зона (h ≤ 2.0 м, v ≤ 0.25 м/с)
          </text>

          {/* Человек в рабочей зоне (силуэт) */}
          <g transform={`translate(${roomXToSvg(roomLengthM * 0.65)}, ${roomYToSvg(1.75)}) scale(1.1)`}>
            {/* Голова */}
            <circle cx="0" cy="0" r="5" fill="#94a3b8" />
            {/* Туловище */}
            <line x1="0" y1="5" x2="0" y2="28" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
            {/* Руки */}
            <line x1="-8" y1="12" x2="8" y2="12" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            {/* Ноги */}
            <line x1="0" y1="28" x2="-6" y2="48" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="0" y1="28" x2="6" y2="48" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <text x="12" y="16" fill="var(--text-muted)" fontSize="9" fontWeight="600">
              Человек (1.75 м)
            </text>
          </g>

          {/* Факел приточной струи (Полигон расширения) */}
          <path d={jetPolygon} fill="url(#jetGradient)" />

          {/* Траектория центральной оси струи */}
          <path
            d={`M ${centerTrajectoryPoints.join(' L ')}`}
            fill="none"
            stroke={jetColor}
            strokeWidth="2.5"
          />

          {/* Воздухораспределитель на стене */}
          <rect
            x={diffSvgX}
            y={diffSvgY - 14}
            width="8"
            height="28"
            fill="#3b82f6"
            stroke="#fff"
            strokeWidth="1.5"
            rx="2"
          />
          {/* Стрелки истечения */}
          <line
            x1={diffSvgX + 10}
            y1={diffSvgY}
            x2={diffSvgX + 28}
            y2={diffSvgY}
            stroke="#3b82f6"
            strokeWidth="2"
            markerEnd="url(#arrow-process)"
          />

          {/* Маркер дальнобойности до 0.2 м/с */}
          {jetResult.throwDistanceTo02Ms < roomLengthM && (
            <g>
              <line
                x1={roomXToSvg(jetResult.throwDistanceTo02Ms)}
                y1={padTop}
                x2={roomXToSvg(jetResult.throwDistanceTo02Ms)}
                y2={roomYToSvg(0)}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="3,3"
              />
              <text
                x={roomXToSvg(jetResult.throwDistanceTo02Ms)}
                y={padTop + 14}
                fill="#f59e0b"
                fontSize="10"
                fontWeight="700"
                textAnchor="middle"
              >
                x(0.2) = {jetResult.throwDistanceTo02Ms} м
              </text>
            </g>
          )}

          {/* Интерактивные контрольные точки на оси */}
          {jetResult.trajectoryPoints.map((pt, idx) => {
            if (idx % 3 !== 0 && idx !== jetResult.trajectoryPoints.length - 1) return null;
            const cx = roomXToSvg(pt.xM);
            const cy = roomYToSvg(Math.max(0, Math.min(roomHeightM, diffuserMountHeightM - pt.yM)));
            const isHovered = hoveredPointIdx === idx;

            return (
              <g
                key={`traj-pt-${idx}`}
                onMouseEnter={() => setHoveredPointIdx(idx)}
                onMouseLeave={() => setHoveredPointIdx(null)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 6 : 4}
                  fill={isHovered ? '#fff' : jetColor}
                  stroke={jetColor}
                  strokeWidth="2"
                />

                {isHovered && (
                  <g>
                    <rect
                      x={Math.min(cx - 50, width - 130)}
                      y={Math.max(10, cy - 50)}
                      width="120"
                      height="44"
                      rx="6"
                      fill="rgba(15, 23, 42, 0.95)"
                      stroke={jetColor}
                    />
                    <text
                      x={Math.min(cx - 45, width - 125)}
                      y={Math.max(25, cy - 35)}
                      fill="#fff"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      v = {pt.axialVelocityMs} м/с
                    </text>
                    <text
                      x={Math.min(cx - 45, width - 125)}
                      y={Math.max(38, cy - 22)}
                      fill="#38bdf8"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      t = {pt.tempActualC} °C (Δt={pt.tempDiffC > 0 ? `+${pt.tempDiffC}` : pt.tempDiffC}°)
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Подписи осей */}
          <text
            x={width / 2}
            y={height - 10}
            fill="var(--text-secondary)"
            fontSize="11"
            fontWeight="700"
            textAnchor="middle"
          >
            Длина помещения L = {roomLengthM} м
          </text>

          <text
            x={15}
            y={height / 2}
            fill="var(--text-secondary)"
            fontSize="11"
            fontWeight="700"
            textAnchor="middle"
            transform={`rotate(-90, 15, ${height / 2})`}
          >
            Высота H = {roomHeightM} м
          </text>
        </svg>
      </div>

      {/* Инфо-панель ключевых параметров струи */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '10px',
          background: 'var(--bg-input)',
          padding: '12px',
          borderRadius: '8px'
        }}
      >
        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Скорость истечения v₀:</div>
          <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700 }}>
            {jetResult.initialVelocityMs} м/с
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Число Архимеда Ar:</div>
          <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700 }}>
            {jetResult.archimedesNumber.toFixed(4)}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Дальнобойность x(0.2):</div>
          <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: '#f59e0b' }}>
            {jetResult.throwDistanceTo02Ms} м
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Настилание на потолок:</div>
          <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: jetResult.isCeilingAttached ? '#10b981' : 'var(--text-secondary)' }}>
            {jetResult.isCeilingAttached ? 'Да (k=1.41)' : 'Нет (свободная)'}
          </div>
        </div>
      </div>
    </div>
  );
};
