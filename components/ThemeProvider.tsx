'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ACCENT_STORAGE_KEY,
  DENSITY_STORAGE_KEY,
  THEME_STORAGE_KEY,
  type AccentName,
  type DensityName,
  type ThemeName,
} from '@/lib/theme';

type ThemeContextValue = {
  theme: ThemeName;
  accent: AccentName;
  density: DensityName;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
  setAccent: (accent: AccentName) => void;
  setDensity: (density: DensityName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readTheme(): ThemeName {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function readAccent(): AccentName {
  if (typeof document === 'undefined') return 'cyan';
  const value = document.documentElement.getAttribute('data-accent');
  return value === 'magenta' || value === 'amber' ? value : 'cyan';
}

function readDensity(): DensityName {
  if (typeof document === 'undefined') return 'comfortable';
  return document.documentElement.getAttribute('data-density') === 'compact'
    ? 'compact'
    : 'comfortable';
}

function applyTheme(theme: ThemeName) {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
  const color = theme === 'light' ? '#f7f4ee' : '#090616';
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  if (metas.length === 0) {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = color;
    document.head.appendChild(meta);
    return;
  }
  metas.forEach((meta) => {
    meta.removeAttribute('media');
    meta.setAttribute('content', color);
  });
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>('dark');
  const [accent, setAccentState] = useState<AccentName>('cyan');
  const [density, setDensityState] = useState<DensityName>('comfortable');

  useEffect(() => {
    const initial = readTheme();
    applyTheme(initial);
    setThemeState(initial);
    setAccentState(readAccent());
    setDensityState(readDensity());
  }, []);

  const setTheme = useCallback((next: ThemeName) => {
    applyTheme(next);
    localStorage.setItem(THEME_STORAGE_KEY, next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(readTheme() === 'dark' ? 'light' : 'dark');
  }, [setTheme]);

  const setAccent = useCallback((next: AccentName) => {
    document.documentElement.setAttribute('data-accent', next);
    localStorage.setItem(ACCENT_STORAGE_KEY, next);
    setAccentState(next);
  }, []);

  const setDensity = useCallback((next: DensityName) => {
    document.documentElement.setAttribute('data-density', next);
    localStorage.setItem(DENSITY_STORAGE_KEY, next);
    setDensityState(next);
  }, []);

  const value = useMemo(
    () => ({ theme, accent, density, setTheme, toggleTheme, setAccent, setDensity }),
    [theme, accent, density, setTheme, toggleTheme, setAccent, setDensity],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
