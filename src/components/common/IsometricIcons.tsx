import React from 'react';

// 1. Изометрия дома с размерами (L, B, H)
export const IsoHouseDimensions: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Стены и каркас здания */}
    <path d="M32 10L54 22V44L32 56L10 44V22L32 10Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
    <path d="M32 10V56" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
    <path d="M10 22L32 34L54 22" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
    {/* Окна */}
    <path d="M18 29L24 32V40L18 37V29Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
    <path d="M40 32L46 29V37L40 40V32Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
    {/* Размерные стрелочки */}
    <path d="M6 24V42" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
    <text x="3" y="35" fill="#f59e0b" fontSize="8" fontFamily="monospace" fontWeight="bold">h</text>
  </svg>
);

// 2. Изометрия многоэтажного здания / этажности
export const IsoStoreys: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 12L44 12L52 24V54L28 54L12 42V24L20 12Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" strokeLinejoin="round" />
    <path d="M12 24L36 24L52 24" stroke="#334155" strokeWidth="1.5" />
    <path d="M12 34L36 34L52 34" stroke="#334155" strokeWidth="1.5" />
    <path d="M12 44L36 44L52 44" stroke="#334155" strokeWidth="1.5" />
    <path d="M36 24V54" stroke="#334155" strokeWidth="1.5" />
    {/* Окошки этажей */}
    <rect x="18" y="27" width="6" height="4" fill="#cbd5e1" />
    <rect x="18" y="37" width="6" height="4" fill="#cbd5e1" />
    <rect x="18" y="47" width="6" height="4" fill="#cbd5e1" />
    <rect x="42" y="27" width="6" height="4" fill="#cbd5e1" />
    <rect x="42" y="37" width="6" height="4" fill="#cbd5e1" />
    <rect x="42" y="47" width="6" height="4" fill="#cbd5e1" />
  </svg>
);

// 3. Изометрия перекрытия и фундамента
export const IsoFoundation: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 16L54 28L32 40L10 28L32 16Z" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
    <path d="M10 28V38L32 50V40L10 28Z" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
    <path d="M54 28V38L32 50V40L54 28Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
    {/* Арматурный каркас штрихи */}
    <line x1="20" y1="28" x2="42" y2="40" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="2 2" />
    <line x1="24" y1="24" x2="46" y2="36" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="2 2" />
  </svg>
);

// 4. Изометрия воздуховода
export const IsoDuct: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="18" cy="32" rx="8" ry="16" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
    <path d="M18 16L46 16C50.4183 16 54 23.1634 54 32C54 40.8366 50.4183 48 46 48L18 48" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
    <ellipse cx="46" cy="32" rx="8" ry="16" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
    {/* Стрелка потока воздуха */}
    <path d="M24 32H38M38 32L32 28M38 32L32 36" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// 5. Изометрия радиатора / трубы отопления
export const IsoPipeRadiator: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="12" y="18" width="40" height="28" rx="4" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
    <line x1="22" y1="18" x2="22" y2="46" stroke="#64748b" strokeWidth="1.5" />
    <line x1="32" y1="18" x2="32" y2="46" stroke="#64748b" strokeWidth="1.5" />
    <line x1="42" y1="18" x2="42" y2="46" stroke="#64748b" strokeWidth="1.5" />
    {/* Подводящие трубы */}
    <path d="M6 22H12M52 42H58" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

// 6. Изометрия теплого пола (змейка/улитка)
export const IsoUnderfloorLoop: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="14" width="44" height="36" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
    <path d="M18 20H46V28H22V36H46V44H18" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// 7. Изометрия двери и дымового клапана
export const IsoSmokeDoor: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="14" y="10" width="36" height="44" rx="2" fill="#f1f5f9" stroke="#334155" strokeWidth="2" />
    <path d="M14 10L42 18V50L14 54V10Z" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
    <circle cx="36" cy="34" r="2.5" fill="#ef4444" />
    {/* Стрелка усилия открывания */}
    <path d="M42 34H56M56 34L50 30M56 34L50 38" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
