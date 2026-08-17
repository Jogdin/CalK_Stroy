import React from 'react';
import { ExpansionTankResult, FluidType } from '../../core/types';

interface ExpansionTankSvgProps {
  result: ExpansionTankResult;
  fluidType: FluidType;
  tMaxC: number;
  safetyValvePressureBar: number;
}

export const ExpansionTankSvg: React.FC<ExpansionTankSvgProps> = ({
  result,
  fluidType,
  tMaxC,
  safetyValvePressureBar
}) => {
  const {
    systemVolumeLiters,
    expansionVolumeLiters,
    reserveVolumeLiters,
    requiredTankVolumeLiters,
    recommendedStandardVolumeLiters,
    initialPrechargePressureBar,
    maxOperatingPressureBar,
    fillEfficiencyFactor,
    isVolumeSufficient
  } = result;

  // Рассчитываем процент заполнения жидкостью в баке
  const totalWaterInTank = expansionVolumeLiters + reserveVolumeLiters;
  const tankNominal = recommendedStandardVolumeLiters || 50;
  const fillRatioPercent = Math.min(Math.max((totalWaterInTank / tankNominal) * 100, 15), 85);

  // SVG координаты для вертикального бака
  // Размеры холста: 540 x 380
  const tankX = 140;
  const tankY = 50;
  const tankWidth = 140;
  const tankHeight = 240;
  const borderRadius = 40;

  // Высота диафрагмы: мембрана крепится на стенках, прогибается вниз/вверх
  // Чем больше воды (fillRatioPercent), тем выше поднимается мембрана
  const diaphragmY = tankY + tankHeight - (tankHeight * (fillRatioPercent / 100));

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Схема мембранного экспанзомата (в разрезе)
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Состояние при максимальной рабочей температуре {tMaxC}°C и давлении {maxOperatingPressureBar} бар
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="snip-badge" style={{ background: isVolumeSufficient ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)', color: isVolumeSufficient ? '#10b981' : '#ef4444' }}>
            {isVolumeSufficient ? `Бак ${recommendedStandardVolumeLiters} л (достаточен)` : `Дефицит объема!`}
          </span>
          <span className="snip-badge">СП 41-101-95</span>
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
        <svg
          viewBox="0 0 560 380"
          style={{ width: '100%', maxWidth: '560px', height: 'auto', background: 'var(--bg-canvas)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}
        >
          <defs>
            {/* Градиент для корпуса бака (красный/терракотовый отопительный бак) */}
            <linearGradient id="tankShellGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b91c1c" />
              <stop offset="25%" stopColor="#ef4444" />
              <stop offset="70%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>

            {/* Градиент для воздушной камеры */}
            <linearGradient id="gasChamberGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(241, 245, 249, 0.9)" />
              <stop offset="100%" stopColor="rgba(203, 213, 225, 0.6)" />
            </linearGradient>

            {/* Градиент для водяной камеры */}
            <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#075985" />
            </linearGradient>

            {/* Тень */}
            <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
              <feDropShadow dx="2" dy="4" stdDeviation="4" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Фоновая сетка */}
          <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148, 163, 184, 0.08)" strokeWidth="1" />
          </pattern>
          <rect width="560" height="380" fill="url(#gridPattern)" />

          {/* Ножки бака */}
          <rect x={tankX + 15} y={tankY + tankHeight - 10} width="16" height="42" rx="4" fill="#64748b" />
          <rect x={tankX + tankWidth - 31} y={tankY + tankHeight - 10} width="16" height="42" rx="4" fill="#64748b" />
          <path d={`M ${tankX + 10} ${tankY + tankHeight + 32} L ${tankX + 36} ${tankY + tankHeight + 32}`} stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <path d={`M ${tankX + tankWidth - 36} ${tankY + tankHeight + 32} L ${tankX + tankWidth - 10} ${tankY + tankHeight + 32}`} stroke="#475569" strokeWidth="4" strokeLinecap="round" />

          {/* Верхний воздушный ниппель */}
          <rect x={tankX + tankWidth / 2 - 6} y={tankY - 22} width="12" height="24" rx="2" fill="#d97706" />
          <circle cx={tankX + tankWidth / 2} cy={tankY - 22} r="4" fill="#b45309" />

          {/* Нижний водяной патрубок и кран */}
          <rect x={tankX + tankWidth / 2 - 8} y={tankY + tankHeight} width="16" height="35" fill="#475569" />
          <path d={`M ${tankX + tankWidth / 2} ${tankY + tankHeight + 35} L ${tankX + tankWidth / 2} ${tankY + tankHeight + 60} L 50 ${tankY + tankHeight + 60}`} fill="none" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" />

          {/* Корпус бака (внешний) */}
          <rect
            x={tankX}
            y={tankY}
            width={tankWidth}
            height={tankHeight}
            rx={borderRadius}
            fill="url(#tankShellGrad)"
            filter="url(#shadow)"
          />

          {/* Внутренняя камера (разрез) */}
          <g clipPath="url(#tankClip)">
            <clipPath id="tankClip">
              <rect x={tankX + 8} y={tankY + 8} width={tankWidth - 16} height={tankHeight - 16} rx={borderRadius - 4} />
            </clipPath>

            {/* Воздушная часть (сверху) */}
            <rect x={tankX + 8} y={tankY + 8} width={tankWidth - 16} height={tankHeight - 16} fill="url(#gasChamberGrad)" />

            {/* Водяная часть (снизу до диафрагмы) */}
            <path
              d={`
                M ${tankX + 8} ${diaphragmY}
                Q ${tankX + tankWidth / 2} ${diaphragmY - 12} ${tankX + tankWidth - 8} ${diaphragmY}
                L ${tankX + tankWidth - 8} ${tankY + tankHeight - 8}
                L ${tankX + 8} ${tankY + tankHeight - 8}
                Z
              `}
              fill="url(#waterGrad)"
            />

            {/* Резиновая диафрагма (мембрана) */}
            <path
              d={`
                M ${tankX + 8} ${diaphragmY}
                Q ${tankX + tankWidth / 2} ${diaphragmY - 12} ${tankX + tankWidth - 8} ${diaphragmY}
              `}
              fill="none"
              stroke="#1e293b"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d={`
                M ${tankX + 8} ${diaphragmY}
                Q ${tankX + tankWidth / 2} ${diaphragmY - 12} ${tankX + tankWidth - 8} ${diaphragmY}
              `}
              fill="none"
              stroke="#475569"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Текстура молекул азота в воздушной подушке */}
            <circle cx={tankX + 40} cy={tankY + 50} r="3" fill="#94a3b8" opacity="0.6" />
            <circle cx={tankX + 90} cy={tankY + 40} r="4" fill="#94a3b8" opacity="0.6" />
            <circle cx={tankX + 65} cy={tankY + 80} r="3.5" fill="#94a3b8" opacity="0.6" />
            <circle cx={tankX + 110} cy={tankY + 75} r="3" fill="#94a3b8" opacity="0.6" />

            {/* Текстура волн в воде */}
            <path
              d={`M ${tankX + 25} ${diaphragmY + 30} Q ${tankX + 70} ${diaphragmY + 20} ${tankX + 115} ${diaphragmY + 30}`}
              fill="none"
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>

          {/* Информационные выноски слева и справа */}

          {/* 1. Воздушная камера */}
          <line x1={tankX + tankWidth / 2} y1={tankY + 45} x2={60} y2={tankY + 45} stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={tankX + tankWidth / 2} cy={tankY + 45} r="3" fill="#64748b" />
          <g transform={`translate(10, ${tankY + 25})`}>
            <text x="0" y="0" fill="var(--text-primary)" fontSize="12" fontWeight="700">Воздушная камера (N₂)</text>
            <text x="0" y="15" fill="#64748b" fontSize="11" fontFamily="var(--font-mono)">P_накачки = {initialPrechargePressureBar} бар</text>
            <text x="0" y="28" fill="#64748b" fontSize="10">Статика: {result.staticPressureBar} бар ({result.staticPressureBar * 10.2} м)</text>
          </g>

          {/* 2. Мембрана */}
          <line x1={tankX + tankWidth - 8} y1={diaphragmY} x2={320} y2={diaphragmY} stroke="#1e293b" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={tankX + tankWidth - 8} cy={diaphragmY} r="3" fill="#1e293b" />
          <g transform={`translate(330, ${diaphragmY - 10})`}>
            <text x="0" y="0" fill="var(--text-primary)" fontSize="12" fontWeight="700">Эластичная диафрагма</text>
            <text x="0" y="14" fill="#0284c7" fontSize="11" fontWeight="600">Коэфф. заполнения η = {(fillEfficiencyFactor * 100).toFixed(0)}%</text>
            <text x="0" y="27" fill="var(--text-secondary)" fontSize="10">Материал: EPDM / Butyl</text>
          </g>

          {/* 3. Водяная камера / Расширение */}
          <line x1={tankX + tankWidth / 2} y1={tankY + tankHeight - 35} x2={320} y2={tankY + tankHeight - 35} stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={tankX + tankWidth / 2} cy={tankY + tankHeight - 35} r="3" fill="#0284c7" />
          <g transform={`translate(330, ${tankY + tankHeight - 55})`}>
            <text x="0" y="0" fill="#0284c7" fontSize="12" fontWeight="700">Водяной объем бака</text>
            <text x="0" y="15" fill="var(--text-primary)" fontSize="11" fontFamily="var(--font-mono)">V_расш (Ve) = {expansionVolumeLiters} л</text>
            <text x="0" y="28" fill="var(--text-secondary)" fontSize="11" fontFamily="var(--font-mono)">V_рез (затвор) = {reserveVolumeLiters} л</text>
            <text x="0" y="42" fill="#10b981" fontSize="11" fontWeight="700">Σ Воды = {totalWaterInTank.toFixed(1)} л</text>
          </g>

          {/* 4. Манометр и предохранительный клапан внизу */}
          <g transform={`translate(60, ${tankY + tankHeight + 40})`}>
            <circle cx="20" cy="20" r="18" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
            <line x1="20" y1="20" x2="28" y2="12" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="20" r="2.5" fill="#334155" />
            <text x="45" y="16" fill="var(--text-primary)" fontSize="11" fontWeight="700">Подключение к системе</text>
            <text x="45" y="30" fill="#ef4444" fontSize="10" fontFamily="var(--font-mono)">P_кл.сброса = {safetyValvePressureBar} бар</text>
          </g>

          {/* Размеры и плашка объема */}
          <rect x="330" y="30" width="210" height="75" rx="8" fill="rgba(59, 130, 246, 0.08)" stroke="rgba(59, 130, 246, 0.25)" />
          <text x="342" y="50" fill="var(--text-primary)" fontSize="12" fontWeight="700">Параметры экспанзомата:</text>
          <text x="342" y="68" fill="var(--text-secondary)" fontSize="11">Расчетный мин. объем: <tspan fill="#3b82f6" fontWeight="700">{requiredTankVolumeLiters} л</tspan></text>
          <text x="342" y="85" fill="var(--text-secondary)" fontSize="11">Стандартный типоразмер: <tspan fill="#10b981" fontWeight="700">{recommendedStandardVolumeLiters} л</tspan></text>
          <text x="342" y="98" fill="#64748b" fontSize="10">Объем системы Vсист: {systemVolumeLiters} л</text>
        </svg>
      </div>

      {/* Легенда */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px', fontSize: '11.5px', color: 'var(--text-secondary)', background: 'var(--bg-subtle)', padding: '12px', borderRadius: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#cbd5e1' }} />
          <span>Камера сжатого газа (N₂)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#0284c7' }} />
          <span>Теплоноситель (Ve + Vрез)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#1e293b' }} />
          <span>Мембрана EPDM / Бутил</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#dc2626' }} />
          <span>Стальной бак PN 6/10</span>
        </div>
      </div>
    </div>
  );
};
