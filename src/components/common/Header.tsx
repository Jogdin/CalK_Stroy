import React from 'react';
import { Sun, Moon, Search, Layers, Compass, Wifi, WifiOff } from 'lucide-react';

interface HeaderProps {
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
  activeCalcTitle?: string;
  onOpenCatalog: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  setTheme,
  activeCalcTitle,
  onOpenCatalog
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
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          className="btn btn-secondary"
          onClick={onOpenCatalog}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px' }}
        >
          <Compass size={16} className="text-blue-400" />
          <span>Каталог калькуляторов</span>
        </button>

        {activeCalcTitle && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>
              {activeCalcTitle}
            </span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Индикатор офлайн-режима PWA */}
        <div
          className="status-pill"
          style={{
            padding: '4px 10px',
            fontSize: '11px',
            background: isOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.15)',
            borderColor: isOnline ? '#10b981' : '#f59e0b',
            color: isOnline ? '#34d399' : '#fbbf24'
          }}
          title={isOnline ? 'Подключено к сети' : 'Офлайн режим (PWA активен)'}
        >
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span>{isOnline ? 'Онлайн' : 'Офлайн (PWA)'}</span>
        </div>

        {/* Переключатель темы */}
        <button
          className="btn btn-outline"
          style={{ padding: '8px', borderRadius: 'var(--radius-full)' }}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title="Сменить тему оформления"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};
