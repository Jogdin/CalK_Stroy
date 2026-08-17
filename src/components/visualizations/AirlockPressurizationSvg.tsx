import React, { useState } from 'react';
import { AirlockPressurizationResult, ElevatorShaftPressurizationResult } from '../../core/types';

interface AirlockPressurizationSvgProps {
  airlockResult: AirlockPressurizationResult;
  elevatorResult?: ElevatorShaftPressurizationResult;
}

export const AirlockPressurizationSvg: React.FC<AirlockPressurizationSvgProps> = ({
  airlockResult,
  elevatorResult
}) => {
  const [activeVisualTab, setActiveVisualTab] = useState<'airlock_open' | 'airlock_closed' | 'elevator'>('airlock_open');

  const {
    targetClosedDeltaPPa,
    volumeFlowClosedDoorsM3h,
    normativeOpenVelocityMs,
    volumeFlowOpenDoorM3h,
    fanVolumeFlowM3h,
    doorOpeningForceClosedN,
    isDoorForceCompliant
  } = airlockResult;

  const svgWidth = 520;
  const svgHeight = 280;

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h4 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>
            Схема подпора: Тамбур-шлюз и Шахта лифта (СП 7.13130)
          </h4>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Аэродинамический расчет режимов эвакуации и проверка усилия на дверь
          </span>
        </div>

        {/* Переключатель схем визуализации */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            className={`btn ${activeVisualTab === 'airlock_open' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '11px', padding: '4px 8px' }}
            onClick={() => setActiveVisualTab('airlock_open')}
          >
            Дверь открыта (v ≥ 1.3 м/с)
          </button>
          <button
            className={`btn ${activeVisualTab === 'airlock_closed' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '11px', padding: '4px 8px' }}
            onClick={() => setActiveVisualTab('airlock_closed')}
          >
            Двери закрыты (ΔP ≥ 20 Па)
          </button>
          {elevatorResult && (
            <button
              className={`btn ${activeVisualTab === 'elevator' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '11px', padding: '4px 8px' }}
              onClick={() => setActiveVisualTab('elevator')}
            >
              Шахта лифта
            </button>
          )}
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', background: 'var(--bg-secondary)', borderRadius: '12px', padding: '8px' }}>
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '100%', minWidth: '460px', height: 'auto' }}>
          <defs>
            <marker id="arr-airlock-cyan" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#06b6d4" />
            </marker>
            <marker id="arr-airlock-amber" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
            </marker>
          </defs>

          {activeVisualTab === 'airlock_open' && (
            <g>
              {/* Зона Пожара / Коридор (Слева) */}
              <rect x="20" y="30" width="130" height="220" fill="#374151" opacity="0.3" rx="6" />
              <text x="85" y="55" fill="#ef4444" fontSize="12" fontWeight="800" textAnchor="middle">
                ЗАДЫМЛЕННАЯ ЗОНА
              </text>
              <text x="85" y="75" fill="#9ca3af" fontSize="10" textAnchor="middle">
                (Помещение / Коридор)
              </text>

              {/* Облака дыма */}
              <circle cx="60" cy="140" r="28" fill="#4b5563" opacity="0.6" />
              <circle cx="95" cy="160" r="32" fill="#374151" opacity="0.7" />
              <circle cx="70" cy="185" r="25" fill="#4b5563" opacity="0.5" />
              <text x="85" y="165" fill="#fca5a5" fontSize="11" fontWeight="700" textAnchor="middle">
                ДЫМ
              </text>

              {/* Тамбур-шлюз (По центру) */}
              <rect x="180" y="30" width="160" height="220" fill="#0284c7" opacity="0.12" stroke="#0284c7" strokeWidth="2" rx="6" />
              <text x="260" y="55" fill="#0284c7" fontSize="13" fontWeight="800" textAnchor="middle">
                ТАМБУР-ШЛЮЗ
              </text>
              <text x="260" y="75" fill="#06b6d4" fontSize="10" textAnchor="middle">
                Подпор L = {volumeFlowOpenDoorM3h} м³/ч
              </text>

              {/* Подача воздуха от вентилятора подпора сверху */}
              <rect x="245" y="10" width="30" height="20" fill="#0284c7" rx="3" />
              <line x1="260" y1="30" x2="260" y2="90" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#arr-airlock-cyan)" />
              <text x="290" y="24" fill="#06b6d4" fontSize="9" fontWeight="700">
                Вентилятор подпора
              </text>

              {/* Дверь 1 (Слева, открытая при эвакуации) */}
              <line x1="180" y1="90" x2="180" y2="120" stroke="var(--border-strong)" strokeWidth="6" />
              <line x1="180" y1="210" x2="180" y2="250" stroke="var(--border-strong)" strokeWidth="6" />
              {/* Полотно открытой двери */}
              <line x1="180" y1="120" x2="140" y2="165" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
              
              {/* Силовой защитный поток воздуха через открытый проем */}
              <line x1="230" y1="150" x2="155" y2="150" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#arr-airlock-cyan)" />
              <line x1="230" y1="175" x2="155" y2="175" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#arr-airlock-cyan)" />
              <line x1="230" y1="195" x2="155" y2="195" stroke="#06b6d4" strokeWidth="4" markerEnd="url(#arr-airlock-cyan)" />
              <rect x="130" y="118" width="90" height="20" fill="#0891b2" rx="4" opacity="0.9" />
              <text x="175" y="132" fill="#ffffff" fontSize="10" fontWeight="800" textAnchor="middle">
                v = {normativeOpenVelocityMs} м/с
              </text>

              {/* Дверь 2 (Справа, закрытая в лестничную клетку) */}
              <line x1="340" y1="90" x2="340" y2="250" stroke="#10b981" strokeWidth="5" />
              <circle cx="340" cy="170" r="4" fill="#f59e0b" />
              <text x="348" y="174" fill="#10b981" fontSize="9" fontWeight="700">
                Закрыто
              </text>

              {/* Безопасная лестничная клетка / выход (Справа) */}
              <rect x="370" y="30" width="130" height="220" fill="#10b981" opacity="0.15" rx="6" />
              <text x="435" y="55" fill="#10b981" fontSize="12" fontWeight="800" textAnchor="middle">
                НЕЗАДЫМЛЯЕМАЯ ЗОНА
              </text>
              <text x="435" y="75" fill="#10b981" fontSize="10" textAnchor="middle">
                (Лестница Н2/Н3 / Лифт)
              </text>
              <text x="435" y="150" fill="#10b981" fontSize="11" fontWeight="700" textAnchor="middle">
                ✓ Чистый воздух
              </text>
              <text x="435" y="170" fill="#10b981" fontSize="10" textAnchor="middle">
                Дым заблокирован
              </text>
            </g>
          )}

          {activeVisualTab === 'airlock_closed' && (
            <g>
              {/* Зона Коридора (Слева) */}
              <rect x="20" y="30" width="130" height="220" fill="#374151" opacity="0.2" rx="6" />
              <text x="85" y="55" fill="#9ca3af" fontSize="12" fontWeight="700" textAnchor="middle">
                ПОМЕЩЕНИЕ
              </text>
              <text x="85" y="150" fill="#9ca3af" fontSize="11" textAnchor="middle">
                P_пом = 0 Па
              </text>

              {/* Тамбур-шлюз с избыточным давлением */}
              <rect x="180" y="30" width="160" height="220" fill="#0284c7" opacity="0.18" stroke="#0284c7" strokeWidth="2" rx="6" />
              <text x="260" y="55" fill="#0284c7" fontSize="13" fontWeight="800" textAnchor="middle">
                ТАМБУР ПОД ДАВЛЕНИЕМ
              </text>
              
              {/* Манометр давления в тамбуре */}
              <circle cx="260" cy="130" r="36" fill="var(--bg-primary)" stroke="#06b6d4" strokeWidth="3" />
              <text x="260" y="126" fill="#06b6d4" fontSize="16" fontWeight="800" textAnchor="middle" fontFamily="var(--font-mono)">
                +{targetClosedDeltaPPa} Па
              </text>
              <text x="260" y="142" fill="var(--text-muted)" fontSize="9" textAnchor="middle">
                (норма 20..50 Па)
              </text>

              {/* Обе двери закрыты */}
              <line x1="180" y1="90" x2="180" y2="250" stroke="var(--border-strong)" strokeWidth="6" />
              <line x1="340" y1="90" x2="340" y2="250" stroke="var(--border-strong)" strokeWidth="6" />

              {/* Утечки через уплотнители */}
              <line x1="190" y1="170" x2="160" y2="170" stroke="#06b6d4" strokeWidth="2" strokeDasharray="3,3" markerEnd="url(#arr-airlock-cyan)" />
              <line x1="330" y1="170" x2="360" y2="170" stroke="#06b6d4" strokeWidth="2" strokeDasharray="3,3" markerEnd="url(#arr-airlock-cyan)" />

              {/* Индикатор усилия на дверь */}
              <rect x="195" y="195" width="130" height="42" rx="6" fill="var(--bg-card)" stroke={isDoorForceCompliant ? '#10b981' : '#ef4444'} strokeWidth="1.5" />
              <text x="260" y="212" fill={isDoorForceCompliant ? '#10b981' : '#ef4444'} fontSize="11" fontWeight="800" textAnchor="middle">
                Усилие F = {doorOpeningForceClosedN} Н
              </text>
              <text x="260" y="228" fill="var(--text-muted)" fontSize="9" textAnchor="middle">
                {isDoorForceCompliant ? '✓ Норма ≤ 150 Н выполнена' : '⚠ Превышение 150 Н!'}
              </text>

              {/* Правая зона */}
              <rect x="370" y="30" width="130" height="220" fill="#10b981" opacity="0.1" rx="6" />
              <text x="435" y="55" fill="#10b981" fontSize="12" fontWeight="700" textAnchor="middle">
                ЛЕСТНИЧНАЯ КЛЕТКА
              </text>
              <text x="435" y="150" fill="#10b981" fontSize="11" textAnchor="middle">
                P_лк = 0..20 Па
              </text>
            </g>
          )}

          {activeVisualTab === 'elevator' && elevatorResult && (
            <g>
              {/* Шахта лифта по вертикали */}
              <rect x="200" y="20" width="120" height="240" fill="#0284c7" opacity="0.15" stroke="#0284c7" strokeWidth="2" rx="4" />
              <text x="260" y="45" fill="#0284c7" fontSize="12" fontWeight="800" textAnchor="middle">
                ШАХТА ЛИФТА
              </text>

              {/* Подпор сверху */}
              <rect x="245" y="5" width="30" height="15" fill="#0284c7" rx="2" />
              <line x1="260" y1="20" x2="260" y2="60" stroke="#06b6d4" strokeWidth="3" markerEnd="url(#arr-airlock-cyan)" />
              <text x="325" y="18" fill="#06b6d4" fontSize="9" fontWeight="700">
                L_вент = {elevatorResult.totalFanVolumeFlowM3h} м³/ч
              </text>

              {/* Этажи 1..N */}
              <line x1="160" y1="80" x2="200" y2="80" stroke="var(--border-strong)" strokeWidth="3" />
              <line x1="160" y1="140" x2="200" y2="140" stroke="var(--border-strong)" strokeWidth="3" />
              <line x1="160" y1="200" x2="200" y2="200" stroke="var(--border-strong)" strokeWidth="3" />

              {/* Двери шахты закрытые на верхних этажах */}
              <rect x="196" y="85" width="8" height="45" fill="#9ca3af" />
              <rect x="196" y="145" width="8" height="45" fill="#9ca3af" />

              {/* Дверь открытая на посадочном 1 этаже */}
              <line x1="200" y1="205" x2="165" y2="245" stroke="#f59e0b" strokeWidth="4" />
              <line x1="240" y1="230" x2="175" y2="230" stroke="#06b6d4" strokeWidth="3" markerEnd="url(#arr-airlock-cyan)" />
              <text x="120" y="235" fill="#06b6d4" fontSize="9" fontWeight="700">
                v = 1.3 м/с
              </text>

              <text x="340" y="100" fill="var(--text-muted)" fontSize="9">
                N этаж (закрыто)
              </text>
              <text x="340" y="160" fill="var(--text-muted)" fontSize="9">
                2 этаж (закрыто)
              </text>
              <text x="340" y="225" fill="#10b981" fontSize="9" fontWeight="700">
                1 посадочный этаж
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Быстрые показатели */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
        <div style={{ padding: '8px', background: 'var(--bg-input)', borderRadius: '6px' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Расход при открытой двери:</div>
          <div className="font-mono" style={{ fontSize: '15px', fontWeight: 800, color: '#06b6d4' }}>
            {volumeFlowOpenDoorM3h} м³/ч
          </div>
        </div>
        <div style={{ padding: '8px', background: 'var(--bg-input)', borderRadius: '6px' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Расход при закрытых дверях:</div>
          <div className="font-mono" style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {volumeFlowClosedDoorsM3h} м³/ч
          </div>
        </div>
        <div style={{ padding: '8px', background: 'var(--bg-input)', borderRadius: '6px' }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Вентилятор с запасом (k=1.15):</div>
          <div className="font-mono" style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-brand)' }}>
            {fanVolumeFlowM3h} м³/ч
          </div>
        </div>
      </div>
    </div>
  );
};
