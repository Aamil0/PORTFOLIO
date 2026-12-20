'use client';

import { useAudio } from '@/components/audio/AudioProvider';
import { useTheme } from '@/components/theme/ThemeProvider';
import { Moon, Sun } from '@/components/ui/Icons';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { play } = useAudio();
  const nextIsLight = theme === 'dark';

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={() => {
        play('theme');
        toggleTheme();
      }}
      aria-label={nextIsLight ? 'Switch to light theme' : 'Switch to dark theme'}
      title={nextIsLight ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      <span className={`theme-toggle__track theme-toggle__track--${theme}`} aria-hidden="true">
        <span className="theme-toggle__icon theme-toggle__icon--sun">
          <Sun width={13} height={13} />
        </span>
        <span className="theme-toggle__icon theme-toggle__icon--moon">
          <Moon width={13} height={13} />
        </span>
        <span className="theme-toggle__thumb" />
      </span>
      <span className="sr-only">{theme === 'dark' ? 'Dark theme active' : 'Light theme active'}</span>
    </button>
  );
}
