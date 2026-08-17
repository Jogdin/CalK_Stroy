import React from 'react';
import { BookOpen, CheckCircle, AlertTriangle } from 'lucide-react';

export interface FormulaCardProps {
  title?: string;
  formulaStr?: string;
  substitutionStr?: string;
  resultStr?: string;
  snipRef?: string;
  onSnipClick?: () => void;
  isPassed?: boolean;
  passMessage?: string;
  failMessage?: string;
  formulas?: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef?: string;
  }[];
}

export const FormulaCard: React.FC<FormulaCardProps> = ({
  title,
  formulaStr,
  substitutionStr,
  resultStr,
  snipRef,
  onSnipClick,
  isPassed,
  passMessage,
  failMessage,
  formulas
}) => {
  if (formulas && formulas.length > 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {typeof isPassed === 'boolean' && (
          <div
            className={`status-pill ${isPassed ? 'pass' : 'fail'}`}
            style={{ width: 'fit-content', marginBottom: '4px' }}
          >
            {isPassed ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
            <span>{isPassed ? passMessage || 'Соответствует СП' : failMessage || 'Требуется корректировка'}</span>
          </div>
        )}
        {formulas.map((f, i) => (
          <FormulaCard
            key={i}
            title={f.title}
            formulaStr={f.formulaStr}
            substitutionStr={f.substitutionStr}
            resultStr={f.resultStr}
            snipRef={f.snipRef}
            onSnipClick={onSnipClick}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid var(--border-subtle)',
        borderLeft: '4px solid #3b82f6',
        borderRadius: 'var(--radius-md)',
        padding: '14px 18px',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>
          {title}
        </span>
        {snipRef && (
          <span
            className="snip-badge"
            onClick={onSnipClick}
            title="Открыть выдержку СП"
          >
            <BookOpen size={11} />
            <span>{snipRef}</span>
          </span>
        )}
      </div>

      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '13px',
          color: '#1e293b',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}
      >
        <div style={{ color: '#2563eb', fontWeight: 600 }}>{formulaStr}</div>
        <div style={{ color: '#64748b' }}>= {substitutionStr}</div>
        <div style={{ color: '#059669', fontWeight: 700, marginTop: '2px' }}>➔ {resultStr}</div>
      </div>
    </div>
  );
};
