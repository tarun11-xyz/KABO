import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check } from 'lucide-react';

export type GameThemeId = 'meadow' | 'sakura' | 'beach' | 'candy';

export const GAME_THEMES: {
  id: GameThemeId;
  label: string;
  swatch: string;
  feltSwatch: string;
  emoji: string;
}[] = [
  {
    id: 'meadow',
    label: 'Sunny Meadow',
    swatch: 'linear-gradient(135deg, #60c5f1 0%, #fef08a 52%, #4ade80 100%)',
    feltSwatch: '#1f8a80',
    emoji: '☀️',
  },
  {
    id: 'sakura',
    label: 'Sakura Cafe',
    swatch: 'linear-gradient(135deg, #fbcfe8 0%, #fde68a 55%, #fda4af 100%)',
    feltSwatch: '#9d4edd',
    emoji: '🌸',
  },
  {
    id: 'beach',
    label: 'Beach Party',
    swatch: 'linear-gradient(135deg, #38bdf8 0%, #67e8f9 50%, #fde047 100%)',
    feltSwatch: '#0284c7',
    emoji: '🏖️',
  },
  {
    id: 'candy',
    label: 'Candy Arcade',
    swatch: 'linear-gradient(135deg, #c4b5fd 0%, #f9a8d4 52%, #7dd3fc 100%)',
    feltSwatch: '#6d28d9',
    emoji: '🍬',
  },
];

interface ThemePickerProps {
  theme: GameThemeId;
  onChangeTheme: (theme: GameThemeId) => void;
  size?: 'sm' | 'md';
  align?: 'left' | 'right';
}

export const ThemePicker: React.FC<ThemePickerProps> = ({
  theme,
  onChangeTheme,
  size = 'sm',
  align = 'right',
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div className="theme-picker-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`icon-btn ${size === 'sm' ? 'icon-btn-sm' : ''} theme-trigger-btn`}
        onClick={() => setOpen((o) => !o)}
        title="Change Theme"
        aria-label="Change Theme"
      >
        <Palette size={size === 'sm' ? 16 : 18} />
      </button>

      {open && (
        <div className={`theme-popover align-${align}`} role="menu" aria-label="Theme options">
          <div className="theme-popover-title">Pick a Cheerful Theme</div>
          <div className="theme-options-grid">
            {GAME_THEMES.map((t) => {
              const active = t.id === theme;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-option-btn ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    onChangeTheme(t.id);
                    setOpen(false);
                  }}
                >
                  <span className="theme-swatch-pill" style={{ background: t.swatch }}>
                    <span className="theme-swatch-dot" style={{ background: t.feltSwatch }} />
                  </span>
                  <span className="theme-option-label">
                    {t.emoji} {t.label}
                  </span>
                  {active && <Check size={14} className="theme-check-icon" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
