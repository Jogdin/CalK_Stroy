import React from 'react';
import { PipeExpansionResult, PipeExpansionMaterial, CompensatorType } from '../../core/types';

interface PipeCompensatorSvgProps {
  result: PipeExpansionResult;
  pipeLengthM: number;
  material: PipeExpansionMaterial;
  outerDiameterMm: number;
  tMaxC: number;
  tInstallC: number;
  compensatorType: CompensatorType;
}

export const PipeCompensatorSvg: React.FC<PipeCompensatorSvgProps> = ({
  result,
  pipeLengthM,
  material,
  outerDiameterMm,
  tMaxC,
  tInstallC,
  compensatorType
}) => {
  const {
    deltaLTotalMm,
    flexibleArmLengthMm,
    uShapeOutreachMm,
    uShapeWidthMm,
    bellowsRecommendedTravelMm,
    firstGuideDistanceM,
    secondGuideDistanceM,
    materialName
  } = result;

  return (
    <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Схема температурного расширения и компенсатора удлинений
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Труба {outerDiameterMm} мм, L = {pipeLengthM} м ({materialName}, нагрев от {tInstallC}°C до {tMaxC}°C)
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="snip-badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
            Удлинение ΔL = {deltaLTotalMm} мм
          </span>
          <span className="snip-badge">СП 60.13330 / СП 124</span>
        </div>
      </div>

      <div style={{ width: '100%', overflowX: 'auto', display: 'flex', justifyContent: 'center' }}>
        <svg
          viewBox="0 0 580 340"
          style={{ width: '100%', maxWidth: '580px', height: 'auto', background: 'var(--bg-canvas)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}
        >
          <defs>
            <marker id="compArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
            </marker>
          </defs>

          {/* Фоновая координатная разметка */}
          <rect x="20" y="20" width="540" height="300" rx="10" fill="rgba(148, 163, 184, 0.03)" stroke="var(--border-subtle)" />

          {/* 1. Г-ОБРАЗНЫЙ КОМПЕНСАТОР (УГОЛ САМОКОМПЕНСАЦИИ) */}
          {compensatorType === 'l_shaped' && (
            <g>
              {/* Холодное исходное состояние (синий пунктир) */}
              <path
                d="M 60 170 L 420 170 L 420 70"
                fill="none"
                stroke="#0284c7"
                strokeWidth="4"
                strokeDasharray="6 4"
              />

              {/* Горячее изогнутое состояние (красная линия) */}
              <path
                d="M 60 170 L 440 170 Q 450 170 445 130 L 420 70"
                fill="none"
                stroke="#ef4444"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Неподвижная опора НО №1 (слева) */}
              <g transform="translate(60, 170)">
                <polygon points="-12,-15 0,0 -12,15" fill="#475569" />
                <polygon points="12,-15 0,0 12,15" fill="#475569" />
                <circle cx="0" cy="0" r="5" fill="#ffffff" />
                <text x="0" y="32" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">НО-1</text>
              </g>

              {/* Неподвижная опора НО №2 (вверху плеча) */}
              <g transform="translate(420, 70)">
                <polygon points="-15,-12 0,0 15,-12" fill="#475569" />
                <polygon points="-15,12 0,0 15,12" fill="#475569" />
                <circle cx="0" cy="0" r="5" fill="#ffffff" />
                <text x="35" y="4" fill="#475569" fontSize="10" fontWeight="700">НО-2</text>
              </g>

              {/* Направляющая опора (СПО) перед поворотом */}
              <g transform="translate(350, 170)">
                <rect x="-8" y="-12" width="16" height="24" rx="2" fill="none" stroke="#0284c7" strokeWidth="2" />
                <text x="0" y="28" fill="#0284c7" fontSize="9" fontWeight="600" textAnchor="middle">СПО</text>
              </g>

              {/* Стрелка теплового удлинения ΔL */}
              <line x1="420" y1="195" x2="445" y2="195" stroke="#ef4444" strokeWidth="3" markerEnd="url(#compArrow)" />
              <text x="432" y="215" fill="#ef4444" fontSize="11" fontWeight="700" textAnchor="middle">ΔL = {deltaLTotalMm} мм</text>

              {/* Размер плеча самокомпенсации Lгиб */}
              <line x1="475" y1="70" x2="475" y2="170" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="470" y1="70" x2="480" y2="70" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="470" y1="170" x2="480" y2="170" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="490" y="125" fill="#10b981" fontSize="12" fontWeight="700">L_гиб = {flexibleArmLengthMm} мм</text>

              {/* Длина участка L */}
              <line x1="60" y1="240" x2="420" y2="240" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="60" y1="235" x2="60" y2="245" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="420" y1="235" x2="420" y2="245" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="240" y="255" fill="var(--text-primary)" fontSize="11" fontWeight="700" textAnchor="middle">Длина прямого участка L = {pipeLengthM} м</text>
            </g>
          )}

          {/* 2. П-ОБРАЗНЫЙ КОМПЕНСАТОР */}
          {compensatorType === 'u_shaped' && (
            <g>
              {/* Холодный контур */}
              <path
                d="M 50 200 L 230 200 L 230 110 L 330 110 L 330 200 L 510 200"
                fill="none"
                stroke="#0284c7"
                strokeWidth="4"
                strokeDasharray="6 4"
              />

              {/* Горячий контур с прогибом */}
              <path
                d="M 50 200 L 245 200 L 245 100 L 315 100 L 315 200 L 510 200"
                fill="none"
                stroke="#ef4444"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Опоры НО */}
              <g transform="translate(50, 200)">
                <polygon points="-12,-15 0,0 -12,15" fill="#475569" />
                <polygon points="12,-15 0,0 12,15" fill="#475569" />
                <circle cx="0" cy="0" r="5" fill="#ffffff" />
                <text x="0" y="30" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">НО-1</text>
              </g>
              <g transform="translate(510, 200)">
                <polygon points="-12,-15 0,0 -12,15" fill="#475569" />
                <polygon points="12,-15 0,0 12,15" fill="#475569" />
                <circle cx="0" cy="0" r="5" fill="#ffffff" />
                <text x="0" y="30" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">НО-2</text>
              </g>

              {/* Размеры П-компенсатора */}
              {/* Вылет H */}
              <line x1="200" y1="110" x2="200" y2="200" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="195" y1="110" x2="205" y2="110" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="195" y1="200" x2="205" y2="200" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="185" y="160" fill="#10b981" fontSize="11" fontWeight="700" textAnchor="end">H = {uShapeOutreachMm} мм</text>

              {/* Ширина спинки W */}
              <line x1="230" y1="80" x2="330" y2="80" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="230" y1="75" x2="230" y2="85" stroke="#94a3b8" strokeWidth="1.5" />
              <line x1="330" y1="75" x2="330" y2="85" stroke="#94a3b8" strokeWidth="1.5" />
              <text x="280" y="70" fill="#10b981" fontSize="11" fontWeight="700" textAnchor="middle">W = {uShapeWidthMm} мм</text>

              {/* Удлинение */}
              <text x="280" y="270" fill="#ef4444" fontSize="12" fontWeight="700" textAnchor="middle">
                Суммарное удлинение ΔL = {deltaLTotalMm} мм
              </text>
            </g>
          )}

          {/* 3. ОСЕВОЙ СИЛЬФОННЫЙ КОМПЕНСАТОР (КСО) */}
          {(compensatorType === 'bellows' || compensatorType === 'z_shaped') && (
            <g>
              {/* Трубопровод */}
              <line x1="50" y1="160" x2="240" y2="160" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
              
              {/* Сильфон (гофрированный блок) */}
              <g transform="translate(240, 140)">
                <rect x="0" y="0" width="80" height="40" rx="4" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
                {/* Гофры сильфона */}
                {Array.from({ length: 6 }).map((_, i) => (
                  <path
                    key={`bellow-${i}`}
                    d={`M ${12 + i * 10} 0 Q ${16 + i * 10} 20 ${12 + i * 10} 40`}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="3"
                  />
                ))}
                <text x="40" y="55" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">КСО</text>
              </g>

              <line x1="320" y1="160" x2="510" y2="160" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />

              {/* Неподвижные опоры (НО) */}
              <g transform="translate(50, 160)">
                <polygon points="-12,-15 0,0 -12,15" fill="#475569" />
                <polygon points="12,-15 0,0 12,15" fill="#475569" />
                <circle cx="0" cy="0" r="5" fill="#ffffff" />
                <text x="0" y="32" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">НО-1</text>
              </g>
              <g transform="translate(510, 160)">
                <polygon points="-12,-15 0,0 -12,15" fill="#475569" />
                <polygon points="12,-15 0,0 12,15" fill="#475569" />
                <circle cx="0" cy="0" r="5" fill="#ffffff" />
                <text x="0" y="32" fill="#475569" fontSize="10" fontWeight="700" textAnchor="middle">НО-2</text>
              </g>

              {/* 1-я направляющая опора (СПО-1) */}
              <g transform="translate(200, 160)">
                <rect x="-8" y="-14" width="16" height="28" rx="2" fill="none" stroke="#0284c7" strokeWidth="2.5" />
                <text x="0" y="30" fill="#0284c7" fontSize="9" fontWeight="600" textAnchor="middle">СПО-1</text>
                <text x="0" y="42" fill="#64748b" fontSize="8" textAnchor="middle">{firstGuideDistanceM} м</text>
              </g>

              {/* 2-я направляющая опора (СПО-2) */}
              <g transform="translate(130, 160)">
                <rect x="-8" y="-14" width="16" height="28" rx="2" fill="none" stroke="#0284c7" strokeWidth="2.5" />
                <text x="0" y="30" fill="#0284c7" fontSize="9" fontWeight="600" textAnchor="middle">СПО-2</text>
                <text x="0" y="42" fill="#64748b" fontSize="8" textAnchor="middle">{secondGuideDistanceM} м</text>
              </g>

              {/* Стрелка осевого сжатия */}
              <line x1="220" y1="100" x2="260" y2="100" stroke="#ef4444" strokeWidth="2" markerEnd="url(#compArrow)" />
              <line x1="340" y1="100" x2="300" y2="100" stroke="#ef4444" strokeWidth="2" markerEnd="url(#compArrow)" />
              <text x="280" y="90" fill="#ef4444" fontSize="11" fontWeight="700" textAnchor="middle">
                Ход сильфона ≥ {bellowsRecommendedTravelMm} мм
              </text>
            </g>
          )}

          {/* Информационная плашка свойств материала внизу */}
          <g transform="translate(30, 275)">
            <rect x="0" y="0" width="520" height="35" rx="6" fill="rgba(15, 23, 42, 0.04)" stroke="var(--border-subtle)" />
            <text x="14" y="22" fill="var(--text-secondary)" fontSize="11">
              Коэфф. расширения α = <tspan fill="#ef4444" fontWeight="700">{result.expansionCoeffMmPerMC} мм/(м·°C)</tspan>
            </text>
            <text x="260" y="22" fill="var(--text-secondary)" fontSize="11">
              Макс. шаг опор: <tspan fill="#10b981" fontWeight="700">{result.guideSupportSpacingM} м</tspan>
            </text>
            <text x="430" y="22" fill="var(--text-secondary)" fontSize="11">
              Запас СП: <tspan fill="var(--text-brand)" fontWeight="700">+10%</tspan>
            </text>
          </g>
        </svg>
      </div>

      {/* Поясняющая легенда */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', fontSize: '11.5px', color: 'var(--text-secondary)', background: 'var(--bg-subtle)', padding: '12px', borderRadius: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#475569' }} />
          <span>НО — Неподвижная опора</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#0284c7' }} />
          <span>СПО — Направляющая опора</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: '#ef4444' }} />
          <span>ΔL — Температурное расширение</span>
        </div>
      </div>
    </div>
  );
};
