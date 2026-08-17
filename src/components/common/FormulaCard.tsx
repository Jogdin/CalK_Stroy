import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Calculator, CheckCircle, AlertTriangle } from 'lucide-react';

export interface FormulaStep {
  title: string;
  formulaStr: string;
  substitutionStr: string;
  resultStr: string;
  snipRef: string;
}

interface FormulaCardProps {
  title?: string;
  formulas: FormulaStep[];
  isPassed?: boolean;
  passMessage?: string;
  failMessage?: string;
}

export const FormulaCard: React.FC<FormulaCardProps> = ({
  title = 'Пошаговый ход расчета и формулы СП (Пояснительная записка)',
  formulas,
  isPassed,
  passMessage = 'Все параметры соответствуют нормативам СП',
  failMessage = 'Внимание: некоторые параметры превышают допустимые нормы СП'
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="glass-card" style={{ marginTop: '24px', borderLeft: '4px solid var(--accent-blue)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          userSelect: 'none'
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Calculator size={20} className="text-blue-400" />
          <h4 style={{ fontSize: '15px', fontWeight: 600 }}>{title}</h4>
          {isPassed !== undefined && (
            <span className={`status-pill ${isPassed ? 'pass' : 'fail'}`} style={{ padding: '2px 10px', fontSize: '11px' }}>
              {isPassed ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
              {isPassed ? 'Норма выполнена' : 'Требует внимания'}
            </span>
          )}
        </div>
        <button className="btn btn-outline" style={{ padding: '4px 8px' }}>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {formulas.map((f, idx) => (
            <div key={idx} className="formula-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13px' }}>
                  {idx + 1}. {f.title}
                </span>
                <span className="snip-badge">{f.snipRef}</span>
              </div>
              <div style={{ color: 'var(--accent-blue)', marginBottom: '4px' }}>
                Формула: <code>{f.formulaStr}</code>
              </div>
              <div style={{ color: 'var(--text-muted)', marginBottom: '6px' }}>
                Подстановка: <code>{f.substitutionStr}</code>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', borderTop: '1px dashed var(--border-subtle)', paddingTop: '6px' }}>
                Результат: <span style={{ color: 'var(--text-brand)' }}>{f.resultStr}</span>
              </div>
            </div>
          ))}

          {isPassed !== undefined && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-md)',
                background: isPassed ? 'var(--status-pass-bg)' : 'var(--status-fail-bg)',
                border: `1px solid ${isPassed ? 'var(--status-pass-border)' : 'var(--status-fail-border)'}`,
                color: isPassed ? 'var(--status-pass-text)' : 'var(--status-fail-text)',
                fontSize: '13px',
                fontWeight: 600
              }}
            >
              {isPassed ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
              <span>{isPassed ? passMessage : failMessage}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
