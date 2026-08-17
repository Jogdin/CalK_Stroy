import React, { useState } from 'react';
import { X, BookOpen, CheckCircle, Info } from 'lucide-react';
import { SNIP_REFERENCES } from '../../core/data/snipTooltips';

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
  label,
  isOpen: externalIsOpen,
  onClose: externalOnClose
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);

  const targetId = snipId || referenceId || refId || 'sp60_section6';
  const refData = (SNIP_REFERENCES as Record<string, any>)[targetId] || {
    id: targetId,
    code: 'СП РФ',
    title: 'Строительные нормы и правила Российской Федерации',
    fullTitle: 'Строительные нормы и правила Российской Федерации',
    clause: 'Нормативное требование',
    excerpt: 'Расчет выполняется в строгом соответствии с действующими нормативными документами РФ (СП/СНиП).'
  };

  // Режим модалки (если передан externalIsOpen или открыт локально)
  const isModalVisible = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const handleClose = externalOnClose || (() => setInternalIsOpen(false));

  const displayBadgeText = label || refData.code || 'СП РФ';

  return (
    <>
      {/* Кнопка-триггер (отображается только если компонент не управляется чисто внешним isOpen) */}
      {externalIsOpen === undefined && (
        <button
          type="button"
          className="snip-badge"
          onClick={(e) => {
            e.stopPropagation();
            setInternalIsOpen(true);
          }}
          title={`Посмотреть норматив: ${refData.clause || refData.title}`}
          style={{
            cursor: 'pointer',
            border: '1px solid #bfdbfe',
            background: '#eff6ff',
            color: '#1d4ed8',
            padding: '2px 8px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <BookOpen size={11} />
          <span>{displayBadgeText}</span>
        </button>
      )}

      {/* Само всплывающее модальное окно */}
      {isModalVisible && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
          style={{ zIndex: 9999 }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '560px', animation: 'fadeIn 0.15s ease' }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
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
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                    {refData.clause || refData.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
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
            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '14px', fontWeight: 500 }}>
              {refData.fullTitle || refData.title}
            </div>

            {/* Excerpt */}
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                fontSize: '13px',
                lineHeight: '1.55',
                color: '#1e293b',
                marginBottom: '18px'
              }}
            >
              {refData.excerpt || refData.text}
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={handleClose}>
                <CheckCircle size={15} />
                <span>Понятно</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
