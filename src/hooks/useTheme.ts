import { useEffect, useState } from 'react';

export interface UseThemeResult {
  readonly dark: boolean;
  readonly toggle: () => void;
}

export const useTheme = (): UseThemeResult => {
  const [dark, setDark] = useState(() => {
    const stored = localStorage.getItem('boinamao-theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('boinamao-theme', dark ? 'dark' : 'light');
  }, [dark]);

  return { dark, toggle: () => setDark((current) => !current) };
};
