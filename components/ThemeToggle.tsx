'use client';

import { useTheme } from '@/components/ThemeProvider';
import { playSound } from '@src/lib/soundEngine';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className="icon-toggle"
      onClick={() => {
        toggleTheme();
        playSound('toggle');
      }}
      aria-label={theme === 'dark' ? 'Night theme, switch to Daylight Retro' : 'Daylight Retro theme, switch to Night'}
      aria-pressed={theme === 'light'}
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        {theme === 'dark' ? (
          <path
            d="M8.2 1.6a6.4 6.4 0 1 0 6.2 8.1A5.2 5.2 0 0 1 8.2 1.6Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        ) : (
          <>
            <circle cx="8" cy="8" r="2.6" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M8 1.4v1.6M8 13v1.6M1.4 8h1.6M13 8h1.6M3.1 3.1l1.1 1.1M11.8 11.8l1.1 1.1M12.9 3.1l-1.1 1.1M4.2 11.8l-1.1 1.1"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </button>
  );
}
