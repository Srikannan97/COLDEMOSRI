import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: Theme;
  effectiveTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Force light mode for testing - always return 'light'
  const [theme, setTheme] = useState<Theme>(() => {
    // Clear any existing theme preference and force light mode
    if (typeof window !== 'undefined') {
      localStorage.removeItem('theme');
    }
    return 'light';
  });

  const [effectiveTheme, setEffectiveTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Force light mode for testing - always set to 'light'
    setEffectiveTheme('light');
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(effectiveTheme);
  }, [effectiveTheme]);

  useEffect(() => {
    // Disable localStorage persistence for testing - always use light mode
    // localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    // Disabled for testing - always stay in light mode
    console.log('Theme toggle disabled for testing - staying in light mode');
    // if (theme === 'light') {
    //   setTheme('dark');
    // } else if (theme === 'dark') {
    //   setTheme('system');
    // } else {
    //   setTheme('light');
    // }
  };

  const value = {
    theme,
    effectiveTheme,
    setTheme,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};