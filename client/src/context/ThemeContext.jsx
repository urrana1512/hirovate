import { useEffect, useState, useCallback, useMemo } from 'react';
import { ThemeContext } from './useTheme';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  } catch {
    // ignore storage errors
  }
  return 'dark';
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme);
    document.body.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    if (nextTheme === 'light' || nextTheme === 'dark') {
      setThemeState(nextTheme);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const chartColors = useMemo(() => {
    if (theme === 'dark') {
      return {
        bg: '#14181E',
        elevated: '#1A1F26',
        grid: '#292F38',
        text: '#969DA8',
        textPrimary: '#F4F5F7',
        accent: '#B8F36B',
        secondary: '#83D9C2',
        info: '#8CB9FF',
        warning: '#F3C779',
        danger: '#F18D91',
        palette: ['#B8F36B', '#83D9C2', '#8CB9FF', '#F3C779', '#F18D91', '#A78BFA']
      };
    }
    return {
      bg: '#FFFFFF',
      elevated: '#F0F2F5',
      grid: '#E5E8ED',
      text: '#737984',
      textPrimary: '#17191E',
      accent: '#527F25',
      secondary: '#168C73',
      info: '#3478CE',
      warning: '#B7791F',
      danger: '#D64C54',
      palette: ['#527F25', '#168C73', '#3478CE', '#B7791F', '#D64C54', '#6D28D9']
    };
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', setTheme, toggleTheme, chartColors }}>
      {children}
    </ThemeContext.Provider>
  );
};
