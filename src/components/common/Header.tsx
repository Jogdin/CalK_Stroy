import React from 'react';
import { Sun, Moon, Compass, Wifi, WifiOff, FileText, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
  activeCalcTitle?: string;
  onOpenCatalog: () => void;
  activeViewMode: 'design' | 'formula';
  onSelectViewMode: (mode: 'design' | 'formula') => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  setTheme,
  activeCalcTitle,
  onOpenCatalog,
  activeViewMode,
  onSelectViewMode
}) => {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <header className="top-navbar">
      {/* Левая часть: каталог и заголовок */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          className="btn btn-secondary"
          onClick={onOpenCatalog}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: 'var(--radius-full)' }}
        >
          <Compass size={16} className="text-blue-500" />
          <span>Каталог калькуляторов</span>
        </button>

        {activeCalcTitle && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)' }}>
              {activeCalcTitle}
            </span>
          </div>
        )}
      </div>

      {/* Центральная часть: Сегментированный переключатель Дизайн / Формула (как в референсе) */}
      <div className="segmented-control">
        <button
          className={`segmented-btn ${activeViewMode === 'design' ? 'active' : ''}`}
          onClick={() => onSelectViewMode('design')}
        >
          Параметры и схема
        </button>
        <button
          className={`segmented-btn ${activeViewMode === 'formula' ? 'active' : ''}`}
          onClick={() => onSelectViewMode('formula')}
        >
          Пошаговые формулы СП
        </button>
      </div>

      {/* Правая часть: кнопка Предпросмотр / Экспорт и тема */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          className="status-pill"
          style={{
            padding: '4px 10px',
            fontSize: '11px',
            background: isOnline ? 'var(--status-pass-bg)' : 'var(--status-warn-bg)',
            borderColor: isOnline ? 'var(--status-pass-border)' : 'var(--status-warn-border)',
            color: isOnline ? 'var(--status-pass-text)' : 'var(--status-warn-text)'
          }}
          title={isOnline ? 'Подключено к сети' : 'Офлайн режим (PWA активен)'}
        >
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span>{isOnline ? 'PWA Готов' : 'Офлайн'}</span>
        </div>

        <button
          className="btn btn-secondary"
          style={{ padding: '8px', borderRadius: 'var(--radius-full)' }}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title="Сменить тему оформления"
        >
          {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};
