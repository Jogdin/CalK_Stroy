import React from 'react';
import { ChillerResult, CoolantProperties } from '../../core/calculations/chillerCooling';

interface ChillerHydronicDiagramSvgProps {
  result: ChillerResult;
  tempSupply: number;
  tempReturn: number;
  coolantProps: CoolantProperties;
}

export const ChillerHydronicDiagramSvg: React.FC<ChillerHydronicDiagramSvgProps> = ({
  result,
  tempSupply,
  tempReturn,
  coolantProps
}) => {
  return (
    <div
      style={{
        background: 'linear-gradient(145deg, #0f172a, #1e293b)',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid rgba(56, 189, 248, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        color: '#e2e8f0',
        fontFamily: 'var(--font-sans)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>❄️</span>
          <span style={{ fontWeight: 700, fontSize: '14px', color: '#38bdf8' }}>
            Технологическая схема чиллера с буферной емкостью
          </span>
        </div>
        <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
          СП 60.13330 / Eurovent
        </span>
      </div>

      <svg
        viewBox="0 0 740 280"
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
      >
        <defs>
          <linearGradient id="chillerBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="tankBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <linearGradient id="fanCoilBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <filter id="glowBlue" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Сетка / Фоновые линии */}
        <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
        </pattern>
        <rect width="740" height="280" fill="url(#gridPattern)" rx="8" />

        {/* 1. Блок Чиллера */}
        <g transform="translate(40, 40)">
          <rect
            x="0"
            y="0"
            width="140"
            height="180"
            rx="10"
            fill="url(#chillerBody)"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          {/* Решетка вентилятора чиллера */}
          <circle cx="70" cy="55" r="35" fill="#0f172a" stroke="#60a5fa" strokeWidth="1.5" />
          <path d="M 45 55 Q 70 35 95 55 Q 70 75 45 55" fill="#38bdf8" opacity="0.8" />
          <path d="M 70 30 Q 90 55 70 80 Q 50 55 70 30" fill="#38bdf8" opacity="0.8" />
          <circle cx="70" cy="55" r="8" fill="#e0f2fe" />

          {/* Лейбл чиллера */}
          <text x="70" y="115" fill="#e0f2fe" fontSize="13" fontWeight="800" textAnchor="middle">
            ЧИЛЛЕР
          </text>
          <text x="70" y="135" fill="#38bdf8" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-mono)">
            {result.designCoolingLoadKw.toFixed(1)} кВт
          </text>
          <text x="70" y="152" fill="#94a3b8" fontSize="9.5" textAnchor="middle">
            Мин. ступень: {result.minStepLoadKw.toFixed(1)} кВт
          </text>
        </g>

        {/* 2. Трубопроводы первичного контура */}
        {/* Подача (синяя линия 7°C) */}
        <path
          d="M 180 80 L 260 80 L 260 80 L 290 80"
          fill="none"
          stroke="#0284c7"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Обратка (голубая линия 12°C) */}
        <path
          d="M 290 180 L 180 180"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Стрелки направления потока */}
        <polygon points="230,76 240,80 230,84" fill="#fff" />
        <polygon points="240,184 230,180 240,176" fill="#fff" />

        {/* Насос первичного контура */}
        <g transform="translate(210, 160)">
          <circle cx="20" cy="20" r="16" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <polygon points="12,12 28,20 12,28" fill="#38bdf8" />
          <text x="20" y="48" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
            Насос Чиллера
          </text>
        </g>

        {/* 3. Буферный бак-аккумулятор */}
        <g transform="translate(290, 45)">
          <rect
            x="0"
            y="0"
            width="90"
            height="170"
            rx="20"
            fill="url(#tankBody)"
            stroke="#e0f2fe"
            strokeWidth="2"
            filter="url(#glowBlue)"
            opacity="0.9"
          />
          {/* Волновой уровень хладоносителя */}
          <path
            d="M 10 70 Q 25 60 45 70 T 80 70 L 80 155 Q 80 160 70 160 L 20 160 Q 10 160 10 155 Z"
            fill="rgba(15, 23, 42, 0.4)"
          />
          <text x="45" y="35" fill="#0f172a" fontSize="10" fontWeight="900" textAnchor="middle">
            БУФЕР
          </text>
          <text x="45" y="50" fill="#082f49" fontSize="10" fontWeight="800" textAnchor="middle">
            V = {result.recommendedNominalTankLiters} л
          </text>
          <text x="45" y="105" fill="#ffffff" fontSize="9" fontWeight="700" textAnchor="middle">
            Расчетный:
          </text>
          <text x="45" y="120" fill="#ffffff" fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="var(--font-mono)">
            {result.bufferTankVolumeLiters.toFixed(0)} л
          </text>
          <text x="45" y="145" fill="#f0fdf4" fontSize="8" textAnchor="middle">
            Уд: {result.specificVolumeLitersPerKw.toFixed(1)} л/кВт
          </text>
        </g>

        {/* 4. Трубопроводы вторичного контура к потребителям */}
        {/* Подача 7°C от бака к фанкойлам */}
        <path
          d="M 380 80 L 480 80 L 540 80"
          fill="none"
          stroke="#0284c7"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Обратка 12°C от фанкойлов к баку */}
        <path
          d="M 540 180 L 450 180 L 380 180"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Стрелки вторичного контура */}
        <polygon points="430,76 440,80 430,84" fill="#fff" />
        <polygon points="440,184 430,180 440,176" fill="#fff" />

        {/* Насос вторичного контура (сети фанкойлов) */}
        <g transform="translate(430, 60)">
          <circle cx="20" cy="20" r="16" fill="#1e293b" stroke="#0284c7" strokeWidth="2" />
          <polygon points="12,12 28,20 12,28" fill="#0284c7" />
          <text x="20" y="-8" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
            Насос Сети
          </text>
        </g>

        {/* 5. Потребители (Фанкойлы / Приточные установки) */}
        <g transform="translate(540, 40)">
          {/* Фанкойл 1 */}
          <g transform="translate(0, 0)">
            <rect x="0" y="0" width="150" height="42" rx="6" fill="url(#fanCoilBody)" stroke="#475569" strokeWidth="1.5" />
            <text x="12" y="22" fill="#e2e8f0" fontSize="10.5" fontWeight="700">Фанкойлы / AHU</text>
            <text x="12" y="34" fill="#38bdf8" fontSize="9" fontFamily="var(--font-mono)">Q = {result.totalRawLoadKw.toFixed(1)} кВт</text>
            <circle cx="130" cy="21" r="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
            <text x="130" y="25" fill="#38bdf8" fontSize="9" textAnchor="middle">FCU</text>
          </g>
          {/* Фанкойл 2 */}
          <g transform="translate(0, 56)">
            <rect x="0" y="0" width="150" height="42" rx="6" fill="url(#fanCoilBody)" stroke="#475569" strokeWidth="1.5" />
            <text x="12" y="22" fill="#e2e8f0" fontSize="10.5" fontWeight="700">Приточные установки</text>
            <text x="12" y="34" fill="#a78bfa" fontSize="9" fontFamily="var(--font-mono)">Расход: {result.coolantFlowRateM3h.toFixed(1)} м³/ч</text>
            <circle cx="130" cy="21" r="12" fill="#0f172a" stroke="#a78bfa" strokeWidth="1" />
            <text x="130" y="25" fill="#a78bfa" fontSize="9" textAnchor="middle">AHU</text>
          </g>
          {/* Фанкойл 3 */}
          <g transform="translate(0, 112)">
            <rect x="0" y="0" width="150" height="42" rx="6" fill="url(#fanCoilBody)" stroke="#475569" strokeWidth="1.5" />
            <text x="12" y="22" fill="#e2e8f0" fontSize="10.5" fontWeight="700">Хладоноситель</text>
            <text x="12" y="34" fill="#34d399" fontSize="9" fontFamily="var(--font-mono)">{coolantProps.name}</text>
            <circle cx="130" cy="21" r="12" fill="#0f172a" stroke="#34d399" strokeWidth="1" />
            <text x="130" y="25" fill="#34d399" fontSize="9" textAnchor="middle">H₂O</text>
          </g>
        </g>

        {/* Маркеры температур */}
        {/* Подача 7°C */}
        <g transform="translate(200, 48)">
          <rect x="0" y="0" width="75" height="22" rx="4" fill="#0284c7" />
          <text x="37" y="15" fill="#ffffff" fontSize="10" fontWeight="800" textAnchor="middle">
            Подача: {tempSupply}°C
          </text>
        </g>

        {/* Обратка 12°C */}
        <g transform="translate(200, 205)">
          <rect x="0" y="0" width="80" height="22" rx="4" fill="#0369a1" />
          <text x="40" y="15" fill="#38bdf8" fontSize="10" fontWeight="800" textAnchor="middle">
            Обратка: {tempReturn}°C
          </text>
        </g>

        {/* Индикатор ΔT */}
        <g transform="translate(390, 215)">
          <rect x="0" y="0" width="115" height="24" rx="6" fill="rgba(15, 23, 42, 0.8)" stroke="#38bdf8" strokeWidth="1" />
          <text x="57" y="16" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">
            ΔT = {result.coolantDeltaT.toFixed(1)} °C | {result.coolantFlowRateLps.toFixed(2)} л/с
          </text>
        </g>
      </svg>
    </div>
  );
};
