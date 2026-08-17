import React from 'react';
import {
  Thermometer,
  Layers,
  Wind,
  Fan,
  Flame,
  Droplets,
  Grid,
  ShieldAlert,
  ChevronRight,
  Calculator,
  Compass,
  Snowflake
} from 'lucide-react';

export type CalculatorId = string;

interface SidebarProps {
  activeCalcId: string;
  onSelectCalc: (id: string) => void;
  onOpenCatalog: () => void;
}

const CALCULATORS_MENU = [
  {
    id: 'climate',
    name: 'Климатология РФ',
    snip: 'СП 131.2025',
    icon: Thermometer,
    color: '#38bdf8', // Cyan
    bgIcon: 'rgba(56, 189, 248, 0.15)'
  },
  {
    id: 'thermal',
    name: 'Теплотехника стены R₀',
    snip: 'СП 50.13330',
    icon: Layers,
    color: '#fbbf24', // Amber
    bgIcon: 'rgba(251, 191, 36, 0.15)'
  },
  {
    id: 'duct',
    name: 'Аэродинамика сети',
    snip: 'СП 60.13330',
    icon: Wind,
    color: '#34d399', // Emerald
    bgIcon: 'rgba(52, 211, 153, 0.15)'
  },
  {
    id: 'air-exchange',
    name: 'Воздухообмен (4 метода)',
    snip: 'СП 60 / СанПиН',
    icon: Fan,
    color: '#f472b6', // Pink
    bgIcon: 'rgba(244, 114, 182, 0.15)'
  },
  {
    id: 'heaters',
    name: 'Калориферы и рекуперация',
    snip: 'СП 60.13330',
    icon: Flame,
    color: '#fb923c', // Orange
    bgIcon: 'rgba(251, 146, 60, 0.15)'
  },
  {
    id: 'heat-loss',
    name: 'Теплопотери и баланс',
    snip: 'СП 60.13330 (4 зоны)',
    icon: Thermometer,
    color: '#a78bfa', // Purple
    bgIcon: 'rgba(167, 139, 250, 0.15)'
  },
  {
    id: 'hydraulics',
    name: 'Гидравлика отопления',
    snip: 'СП 60.13330',
    icon: Droplets,
    color: '#60a5fa', // Blue
    bgIcon: 'rgba(96, 165, 250, 0.15)'
  },
  {
    id: 'underfloor',
    name: 'Водяной теплый пол',
    snip: 'СП 60 / EN 1264',
    icon: Grid,
    color: '#f59e0b', // Gold
    bgIcon: 'rgba(245, 158, 11, 0.15)'
  },
  {
    id: 'cooling-vrf',
    name: 'Холодоснабжение и VRF',
    snip: 'СП 60 / EN 378',
    icon: Snowflake,
    color: '#06b6d4', // Cyan/Teal
    bgIcon: 'rgba(6, 182, 212, 0.15)'
  },
  {
    id: 'smoke',
    name: 'Противодымная защита',
    snip: 'СП 7.13130',
    icon: ShieldAlert,
    color: '#f87171', // Red
    bgIcon: 'rgba(248, 113, 113, 0.15)'
  }
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeCalcId,
  onSelectCalc,
  onOpenCatalog
}) => {
  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div
        style={{
          padding: '24px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #2563eb, #38bdf8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)'
          }}
        >
          <Calculator size={22} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '17px', color: '#fff', letterSpacing: '-0.3px' }}>
            CalK_Stroy
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>
            Инженерная платформа ОВиК
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div style={{ flex: 1, padding: '16px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div
          style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
            color: '#64748b',
            padding: '4px 12px 8px'
          }}
        >
          Калькуляторы ОВиК
        </div>

        {CALCULATORS_MENU.map((item) => {
          const Icon = item.icon;
          const isActive = activeCalcId === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectCalc(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '10px 12px',
                borderRadius: '12px',
                border: isActive ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid transparent',
                background: isActive ? 'rgba(37, 99, 235, 0.2)' : 'transparent',
                color: isActive ? '#fff' : '#cbd5e1',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: item.bgIcon,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: item.color,
                  flexShrink: 0
                }}
              >
                <Icon size={18} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: isActive ? 700 : 500,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {item.name}
                </div>
                <div style={{ fontSize: '11px', color: isActive ? '#93c5fd' : '#64748b', fontFamily: 'var(--font-mono)' }}>
                  {item.snip}
                </div>
              </div>
              {isActive && <ChevronRight size={16} color="#60a5fa" />}
            </button>
          );
        })}
      </div>

      {/* Sidebar Footer */}
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <button
          onClick={onOpenCatalog}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#e2e8f0',
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            width: '100%',
            justifyContent: 'center'
          }}
        >
          <Compass size={14} className="text-cyan-400" />
          <span>Все 9 калькуляторов</span>
        </button>
      </div>
    </aside>
  );
};
