import React from 'react';

interface UnitInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  unit: string;
  min?: number;
  max?: number;
  step?: number;
  snipRef?: string;
  onSnipClick?: () => void;
  icon?: React.ReactNode;
  placeholder?: string;
}

export const UnitInput: React.FC<UnitInputProps> = ({
  label,
  value,
  onChange,
  unit,
  min,
  max,
  step = 1,
  snipRef,
  onSnipClick,
  icon,
  placeholder = 'Введите число *'
}) => {
  return (
    <div className="param-item-card">
      {icon && <div className="param-icon-box">{icon}</div>}
      <div className="param-input-content">
        <div className="form-label" style={{ marginBottom: '6px' }}>
          <span>{label}</span>
          {snipRef && onSnipClick && (
            <span className="snip-badge" onClick={onSnipClick} title="Посмотреть пункт СП">
              {snipRef}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="number"
            className="form-input"
            value={isNaN(value) ? '' : value}
            min={min}
            max={max}
            step={step}
            placeholder={placeholder}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              onChange(isNaN(val) ? 0 : val);
            }}
          />
          <div
            style={{
              padding: '10px 14px',
              background: 'var(--bg-pill)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              minWidth: '55px',
              textAlign: 'center',
              fontFamily: 'var(--font-mono)'
            }}
          >
            {unit}
          </div>
        </div>
      </div>
    </div>
  );
};
