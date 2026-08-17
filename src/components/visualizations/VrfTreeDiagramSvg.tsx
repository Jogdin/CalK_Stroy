import React from 'react';
import { VrfPipingResult } from '../../core/calculations/vrfPiping';

interface VrfTreeDiagramSvgProps {
  result: VrfPipingResult;
  outdoorCapacityKw: number;
}

export const VrfTreeDiagramSvg: React.FC<VrfTreeDiagramSvgProps> = ({
  result,
  outdoorCapacityKw
}) => {
  return (
    <div
      style={{
        background: 'linear-gradient(145deg, #090d16, #131d2e)',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid rgba(168, 85, 247, 0.25)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
        color: '#e2e8f0',
        fontFamily: 'var(--font-sans)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🌀</span>
          <span style={{ fontWeight: 700, fontSize: '14px', color: '#c084fc' }}>
            Структурная схема трассировки VRF и рефнетов
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span
            style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '6px',
              background: result.allGeometryPassed ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: result.allGeometryPassed ? '#4ade80' : '#f87171',
              fontWeight: 700,
              border: `1px solid ${result.allGeometryPassed ? '#22c55e' : '#ef4444'}`
            }}
          >
            {result.allGeometryPassed ? '✓ Геометрия в норме' : '⚠️ Превышение лимитов'}
          </span>
          <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
            {result.refrigerant.name}
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 760 300"
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="outdoorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#3b0764" />
          </linearGradient>
          <linearGradient id="indoorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <filter id="refnetGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Сетка фона */}
        <pattern id="vrfGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
        </pattern>
        <rect width="760" height="300" fill="url(#vrfGrid)" rx="8" />

        {/* 1. Наружный блок VRF (Outdoor Unit) */}
        <g transform="translate(30, 60)">
          <rect
            x="0"
            y="0"
            width="130"
            height="150"
            rx="12"
            fill="url(#outdoorGrad)"
            stroke="#c084fc"
            strokeWidth="2"
          />
          {/* Сдвоенный вентилятор наружного блока */}
          <circle cx="65" cy="40" r="24" fill="#1e1b4b" stroke="#a855f7" strokeWidth="1.5" />
          <circle cx="65" cy="40" r="5" fill="#e9d5ff" />
          <circle cx="65" cy="95" r="24" fill="#1e1b4b" stroke="#a855f7" strokeWidth="1.5" />
          <circle cx="65" cy="95" r="5" fill="#e9d5ff" />

          <text x="65" y="132" fill="#ffffff" fontSize="11" fontWeight="800" textAnchor="middle">
            VRF НАРУЖНЫЙ
          </text>
          <text x="65" y="145" fill="#e9d5ff" fontSize="9.5" fontWeight="700" textAnchor="middle" fontFamily="var(--font-mono)">
            Q = {outdoorCapacityKw.toFixed(1)} кВт
          </text>
        </g>

        {/* 2. Главная магистраль (Газ + Жидкость) */}
        {/* Газовая линия (толстая фиолетовая) */}
        <path
          d="M 160 110 L 260 110"
          fill="none"
          stroke="#a855f7"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Жидкостная линия (тонкая синяя) */}
        <path
          d="M 160 130 L 260 130"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Инфо-блок главной магистрали */}
        <g transform="translate(165, 55)">
          <rect x="0" y="0" width="90" height="42" rx="6" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          <text x="45" y="14" fill="#c084fc" fontSize="9" fontWeight="800" textAnchor="middle">
            Газ: {result.mainLineDiameters.gasInch}
          </text>
          <text x="45" y="26" fill="#38bdf8" fontSize="9" fontWeight="800" textAnchor="middle">
            Жидк: {result.mainLineDiameters.liquidInch}
          </text>
          <text x="45" y="37" fill="#94a3b8" fontSize="8" textAnchor="middle">
            L_маг = {result.longestActualLengthM - (result.branches[0]?.pipeLengthM || 0)} м
          </text>
        </g>

        {/* 3. Отрисовка каскада рефнетов и внутренних блоков */}
        {result.branches.map((branch, idx) => {
          const xRefnet = 260 + idx * 115;
          const yRefnet = 120;
          const xIndoor = 290 + idx * 115;
          const yIndoor = 40 + (idx % 3) * 85;

          return (
            <g key={branch.unitId}>
              {/* Горизонтальный участок магистрали к следующему рефнету */}
              {idx < result.branches.length - 1 && (
                <>
                  <path
                    d={`M ${xRefnet} 110 L ${xRefnet + 115} 110`}
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="5"
                  />
                  <path
                    d={`M ${xRefnet} 130 L ${xRefnet + 115} 130`}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="3"
                  />
                </>
              )}

              {/* Узел Y-Рефнета */}
              {idx < result.branches.length - 1 ? (
                <g transform={`translate(${xRefnet}, ${yRefnet})`} filter="url(#refnetGlow)">
                  <circle cx="0" cy="0" r="10" fill="#a855f7" stroke="#f3e8ff" strokeWidth="1.5" />
                  <text x="0" y="3.5" fill="#fff" fontSize="8" fontWeight="900" textAnchor="middle">
                    Y
                  </text>
                  <text x="0" y="-14" fill="#e9d5ff" fontSize="7.5" fontWeight="700" textAnchor="middle">
                    {result.selectedRefnets[idx]?.model.code || 'REF'}
                  </text>
                </g>
              ) : null}

              {/* Отвод от магистрали/рефнета к внутреннему блоку */}
              <path
                d={`M ${xRefnet} 120 C ${xRefnet + 20} 120, ${xIndoor - 30} ${yIndoor + 25}, ${xIndoor} ${yIndoor + 25}`}
                fill="none"
                stroke="#c084fc"
                strokeWidth="2.5"
                strokeDasharray={branch.pipeLengthM > 30 ? '4 2' : 'none'}
              />

              {/* Внутренний блок (Indoor Unit) */}
              <g transform={`translate(${xIndoor}, ${yIndoor})`}>
                <rect
                  x="0"
                  y="0"
                  width="100"
                  height="50"
                  rx="8"
                  fill="url(#indoorGrad)"
                  stroke={branch.coolingCapacityKw > 5 ? '#38bdf8' : '#64748b'}
                  strokeWidth="1.5"
                />
                <text x="8" y="16" fill="#f8fafc" fontSize="10" fontWeight="700">
                  {branch.unitName}
                </text>
                <text x="8" y="29" fill="#38bdf8" fontSize="9.5" fontWeight="800" fontFamily="var(--font-mono)">
                  Q = {branch.coolingCapacityKw.toFixed(1)} кВт
                </text>
                <text x="8" y="42" fill="#94a3b8" fontSize="8">
                  L = {branch.pipeLengthM} м | {branch.liquidDiameter}
                </text>
              </g>
            </g>
          );
        })}

        {/* 4. Информационные плашки результатов внизу */}
        <g transform="translate(30, 240)">
          {/* Плашка заправки */}
          <rect x="0" y="0" width="220" height="42" rx="8" fill="rgba(30, 41, 59, 0.8)" stroke="#a855f7" strokeWidth="1" />
          <text x="12" y="16" fill="#e2e8f0" fontSize="10" fontWeight="700">
            Сервисная дозаправка хладагента:
          </text>
          <text x="12" y="32" fill="#c084fc" fontSize="12" fontWeight="800" fontFamily="var(--font-mono)">
            +{result.additionalChargeKg.toFixed(2)} кг (Всего: {result.totalSystemChargeKg.toFixed(2)} кг)
          </text>

          {/* Плашка геометрии */}
          <rect x="235" y="0" width="240" height="42" rx="8" fill="rgba(30, 41, 59, 0.8)" stroke="#38bdf8" strokeWidth="1" />
          <text x="247" y="16" fill="#e2e8f0" fontSize="10" fontWeight="700">
            Длина трассы до дальнего блока:
          </text>
          <text x="247" y="32" fill="#38bdf8" fontSize="12" fontWeight="800" fontFamily="var(--font-mono)">
            Факт: {result.longestActualLengthM.toFixed(1)} м (Эквив: {result.longestEquivalentLengthM.toFixed(1)} м)
          </text>

          {/* Плашка загрузки системы */}
          <rect x="490" y="0" width="210" height="42" rx="8" fill="rgba(30, 41, 59, 0.8)" stroke="#34d399" strokeWidth="1" />
          <text x="502" y="16" fill="#e2e8f0" fontSize="10" fontWeight="700">
            Суммарная мощность / Индекс:
          </text>
          <text x="502" y="32" fill="#34d399" fontSize="12" fontWeight="800" fontFamily="var(--font-mono)">
            {result.totalIndoorCapacityKw.toFixed(1)} кВт ({result.diversityRatioPercent.toFixed(0)}%)
          </text>
        </g>
      </svg>
    </div>
  );
};
