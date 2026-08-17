import React from 'react';
import { AtriumSmokeResult, SmokeCompensationResult } from '../../core/types';

interface SmokeAtriumVisualSvgProps {
  atriumResult: AtriumSmokeResult;
  compResult?: SmokeCompensationResult;
}

export const SmokeAtriumVisualSvg: React.FC<SmokeAtriumVisualSvgProps> = ({
  atriumResult,
  compResult
}) => {
  const {
    roomHeightM,
    smokeFreeHeightM,
    smokeLayerThicknessM,
    fireHeatPowerKW,
    convectivePowerKW,
    flameHeightM,
    smokeTempC,
    smokeVolumeFlowM3h,
    smokeMassFlowKgS,
    actualDampersCount,
    minDampersCount,
    isPlugholingPrevented
  } = atriumResult;

  const svgWidth = 600;
  const svgHeight = 360;

  // Scaling
  const padLeft = 70;
  const padRight = 50;
  const padTop = 40;
  const padBottom = 40;

  const bldgWidth = svgWidth - padLeft - padRight;
  const bldgHeight = svgHeight - padTop - padBottom;

  const scaleY = bldgHeight / Math.max(3.0, roomHeightM);

  // Pixel coordinates
  const floorY = padTop + bldgHeight;
  const ceilingY = padTop;
  const smokeInterfaceY = floorY - smokeFreeHeightM * scaleY;
  const flameTopY = floorY - flameHeightM * scaleY;

  const fireCenterX = padLeft + bldgWidth / 2;
  const fireWidthPx = 44;

  const compVelocity = compResult ? compResult.designVelocityMs : 0.8;
  const isCompSafe = compResult ? compResult.isVelocitySafe : true;

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h4 style={{ fontSize: '15px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
            Динамический разрез атриума / зала: Дымовой слой и Компенсация
          </h4>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            СП 7.13130.2013 Изм. 4 / МР ВНИИПО (Метод двухзонной термодинамической модели)
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className={`badge ${isPlugholingPrevented ? 'badge-emerald' : 'badge-rose'}`} style={{ fontSize: '11px' }}>
            {isPlugholingPrevented ? '✓ Защита от срыва слоя (Plugholing OK)' : '⚠ Опасность подсоса чистого воздуха'}
          </span>
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', background: 'var(--bg-secondary)', borderRadius: '12px', padding: '8px' }}>
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '100%', minWidth: '520px', height: 'auto' }}>
          <defs>
            {/* Градиент дымового слоя */}
            <linearGradient id="smokeLayerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1e24" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#374151" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#4b5563" stopOpacity="0.75" />
            </linearGradient>

            {/* Градиент конвективной струи (Plume) */}
            <linearGradient id="plumeGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
              <stop offset="30%" stopColor="#ef4444" stopOpacity="0.7" />
              <stop offset="70%" stopColor="#6b7280" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#374151" stopOpacity="0.85" />
            </linearGradient>

            {/* Градиент пламени */}
            <linearGradient id="flameGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>

            {/* Градиент приточной компенсации */}
            <linearGradient id="compAirGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1" />
            </linearGradient>

            {/* Стрелки */}
            <marker id="arrow-cyan" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#06b6d4" />
            </marker>
            <marker id="arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
          </defs>

          {/* Несущие стены помещения */}
          <rect x={padLeft - 14} y={padTop - 10} width="14" height={bldgHeight + 20} fill="var(--border-strong)" rx="2" />
          <rect x={padLeft + bldgWidth} y={padTop - 10} width="14" height={bldgHeight + 20} fill="var(--border-strong)" rx="2" />
          <rect x={padLeft - 14} y={floorY} width={bldgWidth + 28} height="12" fill="var(--border-strong)" rx="2" />
          <rect x={padLeft - 14} y={padTop - 12} width={bldgWidth + 28} height="12" fill="var(--border-strong)" rx="2" />

          {/* Воздух чистый в незадымляемой зоне */}
          <rect
            x={padLeft}
            y={smokeInterfaceY}
            width={bldgWidth}
            height={floorY - smokeInterfaceY}
            fill="var(--bg-card)"
            opacity="0.6"
          />

          {/* Горячий дымовой слой в верхней зоне */}
          <rect
            x={padLeft}
            y={ceilingY}
            width={bldgWidth}
            height={smokeInterfaceY - ceilingY}
            fill="url(#smokeLayerGrad)"
          />

          {/* Граница раздела сред (Дымовой слой / Незадымляемая зона) */}
          <line
            x1={padLeft}
            y1={smokeInterfaceY}
            x2={padLeft + bldgWidth}
            y2={smokeInterfaceY}
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="5,3"
          />
          <text
            x={padLeft + 12}
            y={smokeInterfaceY - 6}
            fill="#f59e0b"
            fontSize="10"
            fontWeight="700"
            fontFamily="var(--font-mono)"
          >
            Граница дыма y = {smokeFreeHeightM} м (Слой h_sm = {smokeLayerThicknessM} м)
          </text>

          {/* Конвективная струя дыма (Факел / Plume) */}
          <path
            d={`M ${fireCenterX - fireWidthPx / 2} ${floorY}
                L ${fireCenterX - fireWidthPx * 1.8} ${smokeInterfaceY}
                L ${fireCenterX + fireWidthPx * 1.8} ${smokeInterfaceY}
                L ${fireCenterX + fireWidthPx / 2} ${floorY} Z`}
            fill="url(#plumeGrad)"
            opacity="0.85"
          />

          {/* Очаг пожара и пламя */}
          <ellipse cx={fireCenterX} cy={floorY - 2} rx={fireWidthPx / 2} ry="5" fill="#b91c1c" />
          <path
            d={`M ${fireCenterX - 18} ${floorY}
                Q ${fireCenterX - 12} ${flameTopY + 15} ${fireCenterX} ${flameTopY}
                Q ${fireCenterX + 12} ${flameTopY + 15} ${fireCenterX + 18} ${floorY} Z`}
            fill="url(#flameGrad)"
          />
          <text
            x={fireCenterX}
            y={flameTopY - 6}
            fill="#f59e0b"
            fontSize="10"
            fontWeight="700"
            textAnchor="middle"
            fontFamily="var(--font-mono)"
          >
            Очаг Q_k = {fireHeatPowerKW} кВт (z_flame = {flameHeightM} м)
          </text>

          {/* Дымоприемные клапаны на кровле / потолке */}
          {Array.from({ length: actualDampersCount }).map((_, idx) => {
            const step = bldgWidth / (actualDampersCount + 1);
            const damperX = padLeft + step * (idx + 1);
            return (
              <g key={idx}>
                {/* Шахта ДУ */}
                <rect x={damperX - 16} y={padTop - 24} width="32" height="14" fill="#374151" stroke="#ef4444" strokeWidth="2" rx="2" />
                <line x1={damperX} y1={padTop - 8} x2={damperX} y2={padTop - 22} stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow-red)" />
                <text x={damperX} y={padTop - 28} fill="#ef4444" fontSize="9" fontWeight="700" textAnchor="middle" fontFamily="var(--font-mono)">
                  ДУ #{idx + 1}
                </text>
              </g>
            );
          })}

          {/* Приточные проемы компенсации в нижней зоне (СП 7 п. 8.8) */}
          <g>
            {/* Левый приточный клапан */}
            <rect x={padLeft - 10} y={floorY - 45} width="10" height="35" fill="#06b6d4" rx="2" />
            <line x1={padLeft} y1={floorY - 28} x2={padLeft + 45} y2={floorY - 28} stroke="#06b6d4" strokeWidth="3" markerEnd="url(#arrow-cyan)" />
            <line x1={padLeft} y1={floorY - 14} x2={padLeft + 35} y2={floorY - 14} stroke="#06b6d4" strokeWidth="3" markerEnd="url(#arrow-cyan)" />
            <text x={padLeft + 8} y={floorY - 48} fill="#06b6d4" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)">
              Приток v = {compVelocity.toFixed(1)} м/с
            </text>
          </g>

          {/* Человек в безопасной незадымляемой зоне */}
          <g transform={`translate(${padLeft + 70}, ${floorY - 36})`}>
            {/* Голова */}
            <circle cx="8" cy="6" r="5" fill="#10b981" />
            {/* Тело */}
            <line x1="8" y1="11" x2="8" y2="24" stroke="#10b981" strokeWidth="2" />
            {/* Руки */}
            <line x1="2" y1="16" x2="14" y2="16" stroke="#10b981" strokeWidth="1.5" />
            {/* Ноги */}
            <line x1="8" y1="24" x2="3" y2="36" stroke="#10b981" strokeWidth="2" />
            <line x1="8" y1="24" x2="13" y2="36" stroke="#10b981" strokeWidth="2" />
            <text x="20" y="20" fill="#10b981" fontSize="9" fontWeight="700">
              Эвакуация h = 1.8м
            </text>
          </g>

          {/* Информационные плашки внутри графика */}
          {/* Плашка дыма */}
          <g transform={`translate(${padLeft + bldgWidth - 165}, ${ceilingY + 12})`}>
            <rect width="155" height="48" rx="6" fill="#111827" opacity="0.88" stroke="#ef4444" strokeWidth="1.5" />
            <text x="8" y="16" fill="#ef4444" fontSize="11" fontWeight="800" fontFamily="var(--font-mono)">
              L_sm = {smokeVolumeFlowM3h} м³/ч
            </text>
            <text x="8" y="30" fill="#f59e0b" fontSize="10" fontFamily="var(--font-mono)">
              T_sm = {smokeTempC} °C (G = {smokeMassFlowKgS} кг/с)
            </text>
            <text x="8" y="42" fill="#9ca3af" fontSize="9">
              Клапанов: {actualDampersCount} шт. (мин. {minDampersCount})
            </text>
          </g>

          {/* Размерные линии высоты */}
          {/* Полная высота H */}
          <g transform={`translate(${padLeft - 34}, 0)`}>
            <line x1="0" y1={ceilingY} x2="0" y2={floorY} stroke="var(--text-muted)" strokeWidth="1.5" />
            <line x1="-5" y1={ceilingY} x2="5" y2={ceilingY} stroke="var(--text-muted)" strokeWidth="1.5" />
            <line x1="-5" y1={floorY} x2="5" y2={floorY} stroke="var(--text-muted)" strokeWidth="1.5" />
            <text x="-8" y={(ceilingY + floorY) / 2} fill="var(--text-primary)" fontSize="10" fontWeight="700" textAnchor="end" dominantBaseline="middle" fontFamily="var(--font-mono)">
              H = {roomHeightM}м
            </text>
          </g>

          {/* Незадымляемая зона y */}
          <g transform={`translate(${padLeft + bldgWidth + 24}, 0)`}>
            <line x1="0" y1={smokeInterfaceY} x2="0" y2={floorY} stroke="#10b981" strokeWidth="1.5" />
            <line x1="-4" y1={smokeInterfaceY} x2="4" y2={smokeInterfaceY} stroke="#10b981" strokeWidth="1.5" />
            <line x1="-4" y1={floorY} x2="4" y2={floorY} stroke="#10b981" strokeWidth="1.5" />
            <text x="8" y={(smokeInterfaceY + floorY) / 2} fill="#10b981" fontSize="10" fontWeight="700" dominantBaseline="middle" fontFamily="var(--font-mono)">
              y = {smokeFreeHeightM}м
            </text>
          </g>
        </svg>
      </div>

      {/* Быстрые статусные метрики внизу */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
        <div style={{ padding: '10px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Расход дымоудаления (L_sm):</div>
          <div className="font-mono" style={{ fontSize: '16px', fontWeight: 800, color: '#ef4444' }}>
            {smokeVolumeFlowM3h} м³/ч
          </div>
          <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
            G = {smokeMassFlowKgS} кг/с | T = {smokeTempC} °C
          </div>
        </div>

        <div style={{ padding: '10px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: '3px solid #06b6d4' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Скорость притока компенсации:</div>
          <div className="font-mono" style={{ fontSize: '16px', fontWeight: 800, color: isCompSafe ? '#06b6d4' : '#ef4444' }}>
            {compVelocity.toFixed(2)} м/с
          </div>
          <div style={{ fontSize: '10px', color: isCompSafe ? '#10b981' : '#ef4444' }}>
            {isCompSafe ? '✓ Норма СП 7 выполнена (v ≤ 1.0 м/с)' : '⚠ ПРЕВЫШЕНИЕ: Риск срыва дыма'}
          </div>
        </div>

        <div style={{ padding: '10px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: '3px solid #f59e0b' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Проверка срыва слоя (Plugholing):</div>
          <div className="font-mono" style={{ fontSize: '16px', fontWeight: 800, color: isPlugholingPrevented ? '#10b981' : '#ef4444' }}>
            {actualDampersCount} / {minDampersCount} шт.
          </div>
          <div style={{ fontSize: '10px', color: isPlugholingPrevented ? '#10b981' : '#ef4444' }}>
            {isPlugholingPrevented ? '✓ Подсос воздуха исключен' : '⚠ Добавьте дымоприемные клапаны'}
          </div>
        </div>
      </div>
    </div>
  );
};
