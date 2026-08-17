import React from 'react';
import {
  RadiatorSelectionResult,
  RadiatorType,
  RadiatorConnectionScheme,
  RadiatorInstallationPlacement
} from '../../core/types';

interface RadiatorThermalSvgProps {
  result: RadiatorSelectionResult;
  radiatorType: RadiatorType;
  tSupplyC: number;
  tReturnC: number;
  tRoomC: number;
  connectionScheme: RadiatorConnectionScheme;
  installationPlacement: RadiatorInstallationPlacement;
}

export const RadiatorThermalSvg: React.FC<RadiatorThermalSvgProps> = ({
  result,
  radiatorType,
  tSupplyC,
  tReturnC,
  tRoomC,
  connectionScheme,
  installationPlacement
}) => {
  const {
    requiredUnitsCount,
    actualPowerPerUnitWatts,
    totalActualHeatWatts,
    heatReservePercent,
    lmtdDeltaTC,
    waterFlowKgH,
    unitLabel
  } = result;

  // Количество отображаемых секций (от 4 до 12 для визуального удобства)
  const isSectional = unitLabel === 'секций';
  const displaySectionsCount = isSectional
    ? Math.min(Math.max(requiredUnitsCount, 4), 10)
    : 8;

  // Определение позиций входа и выхода в зависимости от схемы подключения
  let supplySide: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' = 'top-left';
  let returnSide: 'bottom-left' | 'bottom-right' | 'top-right' = 'bottom-left';

  if (connectionScheme === 'diagonal_top_bottom') {
    supplySide = 'top-left';
    returnSide = 'bottom-right';
  } else if (connectionScheme === 'bottom_bottom_saddle') {
    supplySide = 'bottom-left';
    returnSide = 'bottom-right';
  } else if (connectionScheme === 'bottom_top_same_side') {
    supplySide = 'bottom-left';
    returnSide = 'top-right';
  } else {
    // top_bottom_same_side
    supplySide = 'top-left';
    returnSide = 'bottom-left';
  }

  // Координаты радиатора
  const startX = 90;
  const startY = 85;
  const sectionWidth = 32;
  const sectionGap = 6;
  const totalRadWidth = displaySectionsCount * (sectionWidth + sectionGap) - sectionGap;
  const radHeight = 170;

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Тепловизионная карта и схема циркуляции отопительного прибора
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            График: {tSupplyC}/{tReturnC}°C (Помещение: {tRoomC}°C, Напор Δt = {lmtdDeltaTC}°C)
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="snip-badge" style={{ background: 'rgba(249, 115, 22, 0.15)', color: '#f97316' }}>
            Q = {totalActualHeatWatts} Вт (+{heatReservePercent}%)
          </span>
          <span className="snip-badge">ГОСТ 31311-2005</span>
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
        <svg
          viewBox="0 0 580 340"
          style={{ width: '100%', maxWidth: '580px', height: 'auto', background: 'var(--bg-canvas)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}
        >
          <defs>
            {/* Тепловой градиент: от подачи (красный 80°C) к обратке (голубой 60°C) */}
            <linearGradient id="radThermalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="35%" stopColor="#f97316" />
              <stop offset="70%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>

            <linearGradient id="saddleGrad" x1="0%" y1="100%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>

            {/* Конвективный поток */}
            <linearGradient id="convectionGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="rgba(239, 68, 68, 0.35)" />
              <stop offset="100%" stopColor="rgba(239, 68, 68, 0.0)" />
            </linearGradient>

            <marker id="arrowRed" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
            </marker>
            <marker id="arrowBlue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
            </marker>
          </defs>

          {/* Фоновая стена и подоконник */}
          <rect x="30" y="35" width="520" height="270" rx="8" fill="rgba(148, 163, 184, 0.04)" />
          
          {/* Подоконник сверху */}
          <rect x="50" y="35" width="480" height="12" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
          <text x="56" y="44" fill="#64748b" fontSize="8.5" fontWeight="600">ПОДОКОННИК (Зазор ≥ 100 мм)</text>

          {/* Тепловые волны конвекции вверх */}
          {Array.from({ length: displaySectionsCount }).map((_, i) => {
            const cx = startX + i * (sectionWidth + sectionGap) + sectionWidth / 2;
            return (
              <g key={`wave-${i}`} opacity="0.75">
                <path
                  d={`M ${cx} ${startY} Q ${cx - 6} ${startY - 18} ${cx} ${startY - 32} Q ${cx + 6} ${startY - 45} ${cx} ${startY - 55}`}
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  opacity={0.6 - i * 0.04}
                />
              </g>
            );
          })}

          {/* Коллекторные трубы радиатора (верхняя и нижняя) */}
          <rect x={startX - 10} y={startY + 15} width={totalRadWidth + 20} height="18" rx="4" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />
          <rect x={startX - 10} y={startY + radHeight - 33} width={totalRadWidth + 20} height="18" rx="4" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />

          {/* Секции радиатора */}
          {Array.from({ length: displaySectionsCount }).map((_, i) => {
            const sx = startX + i * (sectionWidth + sectionGap);
            const ratio = i / Math.max(displaySectionsCount - 1, 1);
            
            // Цвет секции в зависимости от удаления от подачи
            let secFill = connectionScheme === 'bottom_bottom_saddle' ? 'url(#saddleGrad)' : 'url(#radThermalGrad)';

            return (
              <g key={`sec-${i}`}>
                {/* Корпус секции */}
                <rect
                  x={sx}
                  y={startY}
                  width={sectionWidth}
                  height={radHeight}
                  rx="6"
                  fill={secFill}
                  stroke="rgba(255, 255, 255, 0.4)"
                  strokeWidth="1.5"
                  opacity="0.92"
                />

                {/* Внутреннее ребро конвекции */}
                <rect
                  x={sx + 10}
                  y={startY + 35}
                  width={sectionWidth - 20}
                  height={radHeight - 70}
                  rx="3"
                  fill="rgba(0, 0, 0, 0.12)"
                />

                {/* Номер секции */}
                {isSectional && (
                  <text x={sx + sectionWidth / 2} y={startY + radHeight / 2} fill="#ffffff" fontSize="10" fontWeight="700" textAnchor="middle" opacity="0.9">
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}

          {/* Подводящие трубы и краны */}
          {/* Подача (Красная труба) */}
          {supplySide === 'top-left' && (
            <g>
              <line x1="30" y1={startY + 24} x2={startX - 10} y2={startY + 24} stroke="#ef4444" strokeWidth="6" strokeLinecap="round" markerEnd="url(#arrowRed)" />
              <rect x="42" y={startY + 15} width="16" height="18" rx="3" fill="#ef4444" />
              <circle cx="50" cy={startY + 12} r="5" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
              <text x="30" y={startY + 10} fill="#ef4444" fontSize="11" fontWeight="700">Т1 {tSupplyC}°C</text>
            </g>
          )}

          {supplySide === 'bottom-left' && (
            <g>
              <line x1="30" y1={startY + radHeight - 24} x2={startX - 10} y2={startY + radHeight - 24} stroke="#ef4444" strokeWidth="6" strokeLinecap="round" markerEnd="url(#arrowRed)" />
              <text x="30" y={startY + radHeight - 32} fill="#ef4444" fontSize="11" fontWeight="700">Т1 {tSupplyC}°C</text>
            </g>
          )}

          {/* Обратка (Синяя труба) */}
          {returnSide === 'bottom-left' && (
            <g>
              <line x1={startX - 10} y1={startY + radHeight - 24} x2="30" y2={startY + radHeight - 24} stroke="#0284c7" strokeWidth="6" strokeLinecap="round" markerEnd="url(#arrowBlue)" />
              <text x="30" y={startY + radHeight - 8} fill="#0284c7" fontSize="11" fontWeight="700">Т2 {tReturnC}°C</text>
            </g>
          )}

          {returnSide === 'bottom-right' && (
            <g>
              <line x1={startX + totalRadWidth + 10} y1={startY + radHeight - 24} x2={startX + totalRadWidth + 60} y2={startY + radHeight - 24} stroke="#0284c7" strokeWidth="6" strokeLinecap="round" markerEnd="url(#arrowBlue)" />
              <text x={startX + totalRadWidth + 12} y={startY + radHeight - 32} fill="#0284c7" fontSize="11" fontWeight="700">Т2 {tReturnC}°C</text>
            </g>
          )}

          {returnSide === 'top-right' && (
            <g>
              <line x1={startX + totalRadWidth + 10} y1={startY + 24} x2={startX + totalRadWidth + 60} y2={startY + 24} stroke="#0284c7" strokeWidth="6" strokeLinecap="round" markerEnd="url(#arrowBlue)" />
              <text x={startX + totalRadWidth + 12} y={startY + 10} fill="#0284c7" fontSize="11" fontWeight="700">Т2 {tReturnC}°C</text>
            </g>
          )}

          {/* Воздухоотводчик (Кран Маевского) в верхнем правом углу */}
          {supplySide === 'top-left' && returnSide !== 'top-right' && (
            <g transform={`translate(${startX + totalRadWidth + 10}, ${startY + 18})`}>
              <circle cx="6" cy="6" r="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
              <rect x="4" y="2" width="4" height="8" fill="#475569" />
              <text x="18" y="10" fill="#64748b" fontSize="9">Кран Маевского</text>
            </g>
          )}

          {/* Размерные линии */}
          {/* Межосевое расстояние (слева) */}
          <line x1="72" y1={startY + 24} x2="72" y2={startY + radHeight - 24} stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="66" y1={startY + 24} x2="78" y2={startY + 24} stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="66" y1={startY + radHeight - 24} x2="78" y2={startY + radHeight - 24} stroke="#94a3b8" strokeWidth="1.5" />
          <text x="65" y={startY + radHeight / 2 + 4} fill="#64748b" fontSize="10" fontWeight="600" textAnchor="end">H = 500 мм</text>

          {/* Длина прибора (снизу) */}
          <line x1={startX} y1={startY + radHeight + 25} x2={startX + totalRadWidth} y2={startY + radHeight + 25} stroke="#94a3b8" strokeWidth="1.5" />
          <line x1={startX} y1={startY + radHeight + 20} x2={startX} y2={startY + radHeight + 30} stroke="#94a3b8" strokeWidth="1.5" />
          <line x1={startX + totalRadWidth} y1={startY + radHeight + 20} x2={startX + totalRadWidth} y2={startY + radHeight + 30} stroke="#94a3b8" strokeWidth="1.5" />
          <text x={startX + totalRadWidth / 2} y={startY + radHeight + 40} fill="var(--text-primary)" fontSize="11" fontWeight="700" textAnchor="middle">
            L = {isSectional ? `${requiredUnitsCount * 80} мм (${requiredUnitsCount} секц.)` : `${requiredUnitsCount} м длины`}
          </text>

          {/* Информационная панель справа внизу */}
          <g transform="translate(370, 240)">
            <rect x="0" y="0" width="190" height="75" rx="8" fill="rgba(15, 23, 42, 0.05)" stroke="var(--border-subtle)" />
            <text x="12" y="18" fill="var(--text-primary)" fontSize="11" fontWeight="700">Итоги подбора:</text>
            <text x="12" y="34" fill="var(--text-secondary)" fontSize="10.5">Ед. прибора: <tspan fill="#f97316" fontWeight="700">{actualPowerPerUnitWatts} Вт/{isSectional ? 'секц' : 'м'}</tspan></text>
            <text x="12" y="50" fill="var(--text-secondary)" fontSize="10.5">Расход воды: <tspan fill="#0284c7" fontWeight="700">{waterFlowKgH} кг/ч</tspan></text>
            <text x="12" y="66" fill="var(--text-secondary)" fontSize="10">Коэфф. схемы k_сх: <tspan fill="#10b981" fontWeight="600">{result.schemeCorrectionFactor}</tspan></text>
          </g>
        </svg>
      </div>

      {/* Поясняющая плашка */}
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', background: 'var(--bg-subtle)', padding: '10px 14px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          🔥 <strong>Тепловой напор:</strong> Δt_лн = {lmtdDeltaTC}°C (номинальный ГОСТ 70°C, EN 442 50°C)
        </div>
        <div>
          📊 <strong>Схема подключения:</strong> {result.schemeCorrectionFactor >= 1.0 ? 'Эффективная (100–102%)' : `Потери напора (${((1 - result.schemeCorrectionFactor) * 100).toFixed(0)}%)`}
        </div>
      </div>
    </div>
  );
};
