import { useState, useEffect, useCallback, useContext, createContext } from 'react';

// Theme types
export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

// Theme colors
export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  warning: string;
  success: string;
  info: string;
}

// Theme configuration
export interface ThemeConfig {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  systemTheme: ResolvedTheme;
}

// Default theme colors
const lightColors: ThemeColors = {
  primary: '#4ecdc4',
  secondary: '#45b7d1',
  accent: '#ff6b6b',
  background: '#ffffff',
  surface: '#f8fafc',
  text: '#1a202c',
  textSecondary: '#4a5568',
  border: '#e2e8f0',
  error: '#ef4444',
  warning: '#f59e0b',
  success: '#10b981',
  info: '#3b82f6'
};

const darkColors: ThemeColors = {
  primary: '#4ecdc4',
  secondary: '#45b7d1',
  accent: '#ff6b6b',
  background: '#1a202c',
  surface: '#2d3748',
  text: '#f7fafc',
  textSecondary: '#cbd5e0',
  border: '#4a5568',
  error: '#f56565',
  warning: '#fbb544',
  success: '#48bb78',
  info: '#4299e1'
};

// Theme context
const ThemeContext = createContext<ThemeConfig | null>(null);

// Theme provider
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('system');
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>('light');
  
  // Detect system theme preference
  const detectSystemTheme = useCallback((): ResolvedTheme => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }, []);
  
  // Resolve actual theme
  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme as ResolvedTheme;
  
  // Get theme colors
  const colors = resolvedTheme === 'dark' ? darkColors : lightColors;
  
  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      setThemeState(savedTheme);
    }
    
    // Set initial system theme
    setSystemTheme(detectSystemTheme());
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [detectSystemTheme]);
  
  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Remove existing theme classes
    root.classList.remove('theme-light', 'theme-dark');
    
    // Add current theme class
    root.classList.add(`theme-${resolvedTheme}`);
    
    // Set CSS custom properties
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}`, value);
    });
    
    // Update meta theme-color for mobile browsers
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', colors.primary);
    }
  }, [resolvedTheme, colors]);
  
  // Set theme
  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  }, []);
  
  // Toggle theme
  const toggleTheme = useCallback(() => {
    if (theme === 'system') {
      setTheme(systemTheme === 'light' ? 'dark' : 'light');
    } else {
      setTheme(theme === 'light' ? 'dark' : 'light');
    }
  }, [theme, systemTheme, setTheme]);
  
  const value: ThemeConfig = {
    theme,
    resolvedTheme,
    colors,
    toggleTheme,
    setTheme,
    systemTheme
  };
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Use theme hook
export const useTheme = (): ThemeConfig => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Theme selector hook for components that need to respond to theme changes
export const useThemeSelector = <T,>(selector: (theme: ThemeConfig) => T): T => {
  const theme = useTheme();
  return selector(theme);
};

// CSS-in-JS theme utilities
export const createThemeStyles = (lightStyles: Record<string, any>, darkStyles: Record<string, any>) => {
  return (theme: ResolvedTheme) => theme === 'dark' ? darkStyles : lightStyles;
};

// Media query hook for system theme detection
export const useSystemTheme = (): ResolvedTheme => {
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>('light');
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const updateTheme = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    
    // Set initial theme
    setSystemTheme(mediaQuery.matches ? 'dark' : 'light');
    
    // Listen for changes
    mediaQuery.addEventListener('change', updateTheme);
    
    return () => mediaQuery.removeEventListener('change', updateTheme);
  }, []);
  
  return systemTheme;
};

export default useTheme;