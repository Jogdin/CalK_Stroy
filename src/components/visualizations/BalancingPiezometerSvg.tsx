import React from 'react';
import { HydraulicBalancingResult, BalancingValveType } from '../../core/types';

interface BalancingPiezometerSvgProps {
  result: HydraulicBalancingResult;
  branchFlowKgH: number;
  availablePressureKPa: number;
  circuitLossKPa: number;
  valveType: BalancingValveType;
}

export const BalancingPiezometerSvg: React.FC<BalancingPiezometerSvgProps> = ({
  result,
  branchFlowKgH,
  availablePressureKPa,
  circuitLossKPa,
  valveType
}) => {
  const {
    targetValveDropKPa,
    requiredKvM3h,
    valveAuthority,
    isAuthorityOptimal,
    presetSetting,
    orificeDiameterMm,
    isAcceptableBalance
  } = result;

  // Расчет пропорций эпюры давлений
  const totalPressure = Math.max(availablePressureKPa, 1);
  const pipeLossPercent = Math.min((circuitLossKPa / totalPressure) * 100, 90);
  const valveDropPercent = 100 - pipeLossPercent;

  // Координаты диаграммы
  const piezometerHeight = 140;
  const piezometerTop = 60;
  const piezometerBottom = piezometerTop + piezometerHeight;

  // Точки пьезометрического графика
  const pSupplyY = piezometerTop;
  const pAfterPipeY = piezometerTop + (piezometerHeight * (circuitLossKPa * 0.5 / totalPressure));
  const pAfterValveY = piezometerTop + (piezometerHeight * ((circuitLossKPa * 0.5 + targetValveDropKPa) / totalPressure));
  const pReturnY = piezometerBottom;

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Гидравлическая эпюра давлений и преднастройка балансировочного клапана
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Расход ветки: {branchFlowKgH} кг/ч (Располагаемый напор: {availablePressureKPa} кПа, потери ветки: {circuitLossKPa} кПа)
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="snip-badge" style={{ background: isAuthorityOptimal ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: isAuthorityOptimal ? '#10b981' : '#f59e0b' }}>
            Авторитет a = {valveAuthority} ({isAuthorityOptimal ? 'Оптимальный 0.3–0.7' : 'Вне оптимума'})
          </span>
          <span className="snip-badge">СП 510.1325800</span>
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
        <svg
          viewBox="0 0 580 340"
          style={{ width: '100%', maxWidth: '580px', height: 'auto', background: 'var(--bg-canvas)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}
        >
          <defs>
            {/* Градиенты */}
            <linearGradient id="pressureFillGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(239, 68, 68, 0.25)" />
              <stop offset="50%" stopColor="rgba(245, 158, 11, 0.2)" />
              <stop offset="100%" stopColor="rgba(2, 132, 199, 0.25)" />
            </linearGradient>

            <linearGradient id="valveDialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
          </defs>

          {/* Фоновая сетка шкалы давления */}
          <line x1="50" y1={piezometerTop} x2="350" y2={piezometerTop} stroke="#e2e8f0" strokeDasharray="3 3" />
          <line x1="50" y1={piezometerBottom} x2="350" y2={piezometerBottom} stroke="#e2e8f0" strokeDasharray="3 3" />
          <text x="42" y={piezometerTop + 4} fill="#ef4444" fontSize="10" fontWeight="700" textAnchor="end">{availablePressureKPa} кПа</text>
          <text x="42" y={piezometerBottom + 4} fill="#0284c7" fontSize="10" fontWeight="700" textAnchor="end">0 кПа</text>

          {/* Пьезометрическая кривая (Эпюра падения давления) */}
          <path
            d={`
              M 60 ${pSupplyY}
              L 120 ${pSupplyY + 6}
              L 180 ${pAfterPipeY}
              L 210 ${pAfterValveY}
              L 300 ${pAfterValveY + 6}
              L 340 ${pReturnY}
            `}
            fill="none"
            stroke="#ef4444"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Заливка под графиком */}
          <path
            d={`
              M 60 ${pSupplyY}
              L 120 ${pSupplyY + 6}
              L 180 ${pAfterPipeY}
              L 210 ${pAfterValveY}
              L 300 ${pAfterValveY + 6}
              L 340 ${pReturnY}
              L 340 ${piezometerBottom}
              L 60 ${piezometerBottom}
              Z
            `}
            fill="url(#pressureFillGrad)"
          />

          {/* Метки элементов на эпюре */}
          <circle cx="60" cy={pSupplyY} r="4" fill="#ef4444" />
          <text x="60" y={pSupplyY - 10} fill="#ef4444" fontSize="9.5" fontWeight="700" textAnchor="middle">Подача</text>

          {/* Балансировочный клапан дросселирует ΔP */}
          <g transform={`translate(195, ${pAfterPipeY - 5})`}>
            <rect x="-15" y="0" width="30" height={pAfterValveY - pAfterPipeY + 10} rx="4" fill="rgba(245, 158, 11, 0.2)" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="0" cy={(pAfterValveY - pAfterPipeY) / 2 + 5} r="5" fill="#f59e0b" />
          </g>
          <text x="195" y={piezometerTop + 30} fill="#d97706" fontSize="10" fontWeight="700" textAnchor="middle">
            ΔP_кл = {targetValveDropKPa} кПа
          </text>

          <circle cx="340" cy={pReturnY} r="4" fill="#0284c7" />
          <text x="340" y={pReturnY + 18} fill="#0284c7" fontSize="9.5" fontWeight="700" textAnchor="middle">Обратка</text>

          {/* Схематичный контур ветки внизу */}
          <g transform="translate(60, 240)">
            <rect x="0" y="0" width="280" height="70" rx="8" fill="rgba(241, 245, 249, 0.6)" stroke="var(--border-subtle)" />
            
            {/* Труба подачи */}
            <line x1="10" y1="20" x2="100" y2="20" stroke="#ef4444" strokeWidth="4" />
            {/* Клапан */}
            <polygon points="100,10 120,30 120,10 100,30" fill="#f59e0b" stroke="#d97706" strokeWidth="1" />
            <circle cx="110" cy="8" r="4" fill="#d97706" />
            <text x="110" y="42" fill="#d97706" fontSize="9" fontWeight="700" textAnchor="middle">Клапан</text>

            <line x1="120" y1="20" x2="190" y2="20" stroke="#ef4444" strokeWidth="4" />

            {/* Радиатор */}
            <rect x="190" y="10" width="45" height="40" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="200" y1="15" x2="200" y2="45" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="212" y1="15" x2="212" y2="45" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="224" y1="15" x2="224" y2="45" stroke="#cbd5e1" strokeWidth="2" />
            <text x="212" y="60" fill="var(--text-secondary)" fontSize="8.5" textAnchor="middle">Прибор</text>

            {/* Труба обратки */}
            <line x1="235" y1="40" x2="270" y2="40" stroke="#0284c7" strokeWidth="4" />
          </g>

          {/* Интерактивный блок преднастройки справа */}
          <g transform="translate(380, 45)">
            <rect x="0" y="0" width="180" height="265" rx="10" fill="rgba(37, 99, 235, 0.05)" stroke="rgba(37, 99, 235, 0.25)" />
            
            <text x="90" y="24" fill="var(--text-primary)" fontSize="12" fontWeight="700" textAnchor="middle">
              Настройка клапана
            </text>

            {/* Круговая шкала/рукоятка преднастройки */}
            <g transform="translate(90, 95)">
              <circle cx="0" cy="0" r="48" fill="#1e293b" stroke="#3b82f6" strokeWidth="3" />
              <circle cx="0" cy="0" r="38" fill="url(#valveDialGrad)" />
              <circle cx="0" cy="0" r="14" fill="#ffffff" />
              <text x="0" y="5" fill="#1e293b" fontSize="13" fontWeight="800" textAnchor="middle">
                {result.orificeDiameterMm ? `⌀${orificeDiameterMm}` : (presetSetting.split(' ')[0] || 'N')}
              </text>

              {/* Деления на лимбе */}
              {Array.from({ length: 8 }).map((_, idx) => {
                const angle = (idx * 45) * (Math.PI / 180);
                const x1 = Math.cos(angle) * 41;
                const y1 = Math.sin(angle) * 41;
                const x2 = Math.cos(angle) * 46;
                const y2 = Math.sin(angle) * 46;
                return <line key={`tick-${idx}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffffff" strokeWidth="2" />;
              })}
            </g>

            {/* Данные расчета */}
            <g transform="translate(15, 165)">
              <text x="0" y="0" fill="var(--text-secondary)" fontSize="11">Требуемый Kv:</text>
              <text x="0" y="16" fill="var(--text-brand)" fontSize="14" fontWeight="800" fontFamily="var(--font-mono)">
                {requiredKvM3h} м³/ч
              </text>

              <text x="0" y="38" fill="var(--text-secondary)" fontSize="11">Уставка / Настройка:</text>
              <text x="0" y="54" fill="#10b981" fontSize="12" fontWeight="700">
                {presetSetting}
              </text>

              <text x="0" y="74" fill="var(--text-secondary)" fontSize="10.5">
                Авторитет: <tspan fill={isAuthorityOptimal ? '#10b981' : '#f59e0b'} fontWeight="700">{valveAuthority}</tspan>
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Предупреждение / Статус */}
      {result.warningNote && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ⚠️ <span>{result.warningNote}</span>
        </div>
      )}
    </div>
  );
};
