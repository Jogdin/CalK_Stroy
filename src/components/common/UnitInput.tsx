import React, { useState } from 'react';
import { SnipTooltip } from './SnipTooltip';

export interface UnitOption {
  id: string;
  label: string;
  toBase: (val: number) => number;
  fromBase: (baseVal: number) => number;
}

interface UnitInputProps {
  label: string;
  value: number; // always in base unit
  onChange: (baseValue: number) => void;
  units: UnitOption[];
  defaultUnitId?: string;
  snipRefId?: string;
  min?: number;
  max?: number;
  step?: number;
  helpText?: string;
}

export const UnitInput: React.FC<UnitInputProps> = ({
  label,
  value,
  onChange,
  units,
  defaultUnitId,
  snipRefId,
  min,
  max,
  step = 1,
  helpText
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState(defaultUnitId || units[0]?.id);
  const currentUnit = units.find((u) => u.id === selectedUnitId) || units[0];

  const displayedValue = currentUnit ? Number(currentUnit.fromBase(value).toFixed(2)) : value;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawNum = parseFloat(e.target.value);
    if (isNaN(rawNum)) {
      onChange(0);
      return;
    }
    const baseNum = currentUnit ? currentUnit.toBase(rawNum) : rawNum;
    onChange(baseNum);
  };

  return (
    <div className="form-group">
      <div className="form-label">
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {label}
          {snipRefId && <SnipTooltip refId={snipRefId} />}
        </span>
        {helpText && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{helpText}</span>}
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="number"
          className="form-input font-mono"
          value={displayedValue}
          onChange={handleInputChange}
          min={min}
          max={max}
          step={step}
        />

        {units.length > 1 ? (
          <select
            className="form-select font-mono"
            style={{ width: 'auto', minWidth: '90px', padding: '10px 8px' }}
            value={selectedUnitId}
            onChange={(e) => setSelectedUnitId(e.target.value)}
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        ) : (
          <span
            className="font-mono"
            style={{
              padding: '10px 14px',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              whiteSpace: 'nowrap'
            }}
          >
            {units[0]?.label}
          </span>
        )}
      </div>
    </div>
  );
};
