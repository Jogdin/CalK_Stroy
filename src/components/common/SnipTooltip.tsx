import React from 'react';
import { X, BookOpen, CheckCircle } from 'lucide-react';
import { SNIP_TOOLTIPS } from '../../core/data/snipTooltips';

export interface SnipTooltipProps {
  snipId?: string;
  referenceId?: string;
  refId?: string;
  label?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export const SnipTooltip: React.FC<SnipTooltipProps> = ({
  snipId,
  referenceId,
  refId,
  isOpen = true,
  onClose = () => {}
}) => {
  const targetId = snipId || referenceId || refId || 'sp60_section6';
  const refData = (SNIP_TOOLTIPS as Record<string, any>)[targetId] || {
    id: targetId,
    code: 'СП РФ',
    title: 'Строительные нормы и правила Российской Федерации',
    fullTitle: 'Строительные нормы и правила Российской Федерации',
    clause: 'Нормативное требование',
    text: 'Расчет выполняется в строгом соответствии с действующими нормативными документами РФ (СП/СНиП).'
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: '#eff6ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563eb'
              }}
            >
              <BookOpen size={20} />
            </div>
            <div>
              <span className="snip-badge" style={{ marginBottom: '4px' }}>
                {refData.code || 'СП РФ'}
              </span>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                {refData.clause || refData.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: '4px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Full Title */}
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', fontWeight: 500 }}>
          {refData.fullTitle || refData.title}
        </div>

        {/* Excerpt */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 18px',
            fontSize: '13.5px',
            lineHeight: '1.6',
            color: '#1e293b',
            marginBottom: '20px'
          }}
        >
          {refData.text || refData.excerpt}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button className="btn btn-primary" onClick={onClose}>
            <CheckCircle size={16} />
            <span>Понятно</span>
          </button>
        </div>
      </div>
    </div>
  );
};
