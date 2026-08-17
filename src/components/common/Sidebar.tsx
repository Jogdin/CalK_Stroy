import React from 'react';
import {
  Wind,
  Thermometer,
  Flame,
  Droplets,
  ShieldAlert,
  SunMedium,
  Grid,
  Zap,
  Building,
  Radio,
  FileText,
  CheckCircle2,
  Lock
} from 'lucide-react';

export type CalculatorId =
  | 'catalog'
  | 'climate'
  | 'thermal'
  | 'duct'
  | 'air_exchange'
  | 'heat_loss'
  | 'hydraulics'
  | 'underfloor'
  | 'smoke'
  | 'heaters';

interface SidebarProps {
  activeCalc: CalculatorId;
  onSelectCalc: (id: CalculatorId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeCalc, onSelectCalc }) => {
  const ovikCalculators = [
    {
      id: 'climate' as CalculatorId,
      title: 'Климатология РФ (А и Б)',
      snip: 'СП 131.2025',
      icon: <SunMedium size={18} />
    },
    {
      id: 'thermal' as CalculatorId,
      title: 'Теплотехника: R₀ и точка росы',
      snip: 'СП 50.13330.2024',
      icon: <Thermometer size={18} />
    },
    {
      id: 'duct' as CalculatorId,
      title: 'Аэродинамика воздуховодов',
      snip: 'СП 60.13330.2020',
      icon: <Wind size={18} />
    },
    {
      id: 'air_exchange' as CalculatorId,
      title: 'Воздухообмен помещений',
      snip: 'СП 60 / СанПиН',
      icon: <Grid size={18} />
    },
    {
      id: 'heat_loss' as CalculatorId,
      title: 'Теплопотери и инфильтрация',
      snip: 'СП 60.13330.2020',
      icon: <Flame size={18} />
    },
    {
      id: 'hydraulics' as CalculatorId,
      title: 'Гидравлика отопления',
      snip: 'СП 60.13330.2020',
      icon: <Droplets size={18} />
    },
    {
      id: 'underfloor' as CalculatorId,
      title: 'Водяной теплый пол',
      snip: 'СП 60.13330.2020',
      icon: <Thermometer size={18} />
    },
    {
      id: 'heaters' as CalculatorId,
      title: 'Калориферы и рекуператоры',
      snip: 'СП 60.13330.2020',
      icon: <SunMedium size={18} />
    },
    {
      id: 'smoke' as CalculatorId,
      title: 'Противодымная защита (СП 7)',
      snip: 'СП 7.13130.2013',
      icon: <ShieldAlert size={18} />
    }
  ];

  const roadmapSections = [
    { title: 'ВК (Водоснабжение)', icon: <Droplets size={16} />, snip: 'СП 30.13330' },
    { title: 'ЭОМ (Электроснабжение)', icon: <Zap size={16} />, snip: 'СП 256 / ПУЭ' },
    { title: 'АР / КР (Конструктив)', icon: <Building size={16} />, snip: 'СП 63 / СП 16' },
    { title: 'СС (Слаботочные сети)', icon: <Radio size={16} />, snip: 'СП 134' },
    { title: 'ПОС и Сметы', icon: <FileText size={16} />, snip: 'ГЭСН / ФЕР' }
  ];

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, #3b82f6, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '18px', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)' }}>
          C
        </div>
        <div>
          <h2 style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #60a5fa, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            CalK_Stroy
          </h2>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
            Single Source of Truth (СП РФ)
          </p>
        </div>
      </div>

      {/* Nav List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
        {/* Section 1: ОВиК (MVP Active) */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-brand)' }}>
              1. Раздел ОВиК (MVP)
            </span>
            <span className="status-pill pass" style={{ padding: '1px 6px', fontSize: '10px' }}>
              Активен
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {ovikCalculators.map((calc) => {
              const isActive = activeCalc === calc.id;
              return (
                <button
                  key={calc.id}
                  onClick={() => onSelectCalc(calc.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: 'none',
                    background: isActive ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(6, 182, 212, 0.15))' : 'transparent',
                    color: isActive ? 'var(--text-brand)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '13px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    boxShadow: isActive ? '0 0 0 1px rgba(59, 130, 246, 0.3)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'var(--bg-input)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ color: isActive ? 'var(--accent-blue)' : 'var(--text-muted)' }}>
                      {calc.icon}
                    </span>
                    <span>{calc.title}</span>
                  </div>
                  <span className="snip-badge" style={{ fontSize: '10px', padding: '2px 6px' }}>
                    {calc.snip}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Дорожная карта разделов */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
              Дорожная карта (Roadmap)
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {roadmapSections.map((sec, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-muted)',
                  fontSize: '12px',
                  opacity: 0.7
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {sec.icon}
                  <span>{sec.title}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Lock size={10} />
                  <span style={{ fontSize: '10px' }}>Этап {idx + 2}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.1)' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Верифицировано по актуальным СП:
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
            СП 131.2025 · СП 50.2024 · СП 60.2020
          </div>
        </div>
      </div>
    </aside>
  );
};
