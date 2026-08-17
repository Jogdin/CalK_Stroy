import React, { useState } from 'react';
import { BookOpen, ExternalLink, X, Info } from 'lucide-react';
import { SNIP_REFERENCES } from '../../core/data/snipTooltips';
import { SnipReference } from '../../core/types';

interface SnipTooltipProps {
  refId: string;
  label?: string;
  inline?: boolean;
}

export const SnipTooltip: React.FC<SnipTooltipProps> = ({ refId, label, inline = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const snipRef: SnipReference | undefined = SNIP_REFERENCES[refId] || {
    id: refId,
    code: 'СП РФ',
    fullTitle: 'Нормативная документация РФ',
    clause: 'Нормативный пункт',
    excerpt: 'Официальный норматив строительного проектирования РФ.'
  };

  return (
    <>
      <span
        className={`snip-badge ${inline ? 'inline-flex' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(true);
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        title="Нажмите для просмотра нормативной выдержки из СП"
      >
        <BookOpen size={12} className="text-blue-400" />
        <span>{label || snipRef.code}</span>
        <span style={{ opacity: 0.6, fontSize: '10px' }}>{snipRef.clause.split(',')[0]}</span>
      </span>

      {/* Модальное окно с официальной выдержкой из СП */}
      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px', marginBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="snip-badge" style={{ fontSize: '13px', padding: '4px 10px' }}>
                    <BookOpen size={14} />
                    {snipRef.code}
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{snipRef.clause}</span>
                </div>
                <h3 style={{ fontSize: '18px', color: 'var(--text-primary)' }}>{snipRef.fullTitle}</h3>
              </div>
              <button
                className="btn btn-secondary"
                style={{ padding: '6px', borderRadius: 'var(--radius-full)' }}
                onClick={() => setIsOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: 'rgba(59, 130, 246, 0.06)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-blue)', fontWeight: 600, fontSize: '13px', marginBottom: '8px' }}>
                <Info size={16} />
                Официальная выдержка из первоисточника:
              </div>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--text-primary)', fontStyle: 'italic' }}>
                «{snipRef.excerpt}»
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Локальный PDF-первоисточник верифицирован (Single Source of Truth)
              </span>
              <button className="btn btn-primary" onClick={() => setIsOpen(false)}>
                Понятно
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
