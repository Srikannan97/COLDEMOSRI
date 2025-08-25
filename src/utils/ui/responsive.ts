// HeartConnect Responsive Design Utilities
// Mobile-first responsive design helpers and utilities

import { useState, useEffect, useCallback, useMemo } from 'react';

// Breakpoint definitions (mobile-first)
export const breakpoints = {
  xs: 0,      // Extra small devices
  sm: 576,    // Small devices (landscape phones)
  md: 768,    // Medium devices (tablets)
  lg: 992,    // Large devices (desktops)
  xl: 1200,   // Extra large devices (large desktops)
  xxl: 1400   // Extra extra large devices
} as const;

export type Breakpoint = keyof typeof breakpoints;
export type BreakpointValue = typeof breakpoints[Breakpoint];

// Device type detection
export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type Orientation = 'portrait' | 'landscape';

// Container max widths
export const containerMaxWidths = {
  sm: 540,
  md: 720,
  lg: 960,
  xl: 1140,
  xxl: 1320
} as const;

// Grid system
export interface GridProps {
  cols?: number;
  gap?: number | string;
  responsive?: Partial<Record<Breakpoint, { cols?: number; gap?: number | string }>>;
}

// Responsive value type
export type ResponsiveValue<T> = T | Partial<Record<Breakpoint, T>>;

// Media query utilities
export function createMediaQuery(minWidth: number): string {
  return `(min-width: ${minWidth}px)`;
}

export function createMediaQueryRange(minWidth: number, maxWidth?: number): string {
  if (maxWidth) {
    return `(min-width: ${minWidth}px) and (max-width: ${maxWidth - 1}px)`;
  }
  return createMediaQuery(minWidth);
}

// Breakpoint utilities
export function getBreakpointValue(breakpoint: Breakpoint): number {
  return breakpoints[breakpoint];
}

export function getNextBreakpoint(current: Breakpoint): Breakpoint | null {
  const keys = Object.keys(breakpoints) as Breakpoint[];
  const currentIndex = keys.indexOf(current);
  return currentIndex < keys.length - 1 ? keys[currentIndex + 1] : null;
}

export function getPreviousBreakpoint(current: Breakpoint): Breakpoint | null {
  const keys = Object.keys(breakpoints) as Breakpoint[];
  const currentIndex = keys.indexOf(current);
  return currentIndex > 0 ? keys[currentIndex - 1] : null;
}

// Get current breakpoint
export function getCurrentBreakpoint(width: number): Breakpoint {
  const sortedBreakpoints = (Object.entries(breakpoints) as [Breakpoint, number][])
    .sort((a, b) => b[1] - a[1]);
    
  for (const [breakpoint, value] of sortedBreakpoints) {
    if (width >= value) {
      return breakpoint;
    }
  }
  
  return 'xs';
}

// Device detection utilities
export function getDeviceType(width: number): DeviceType {
  if (width < breakpoints.md) return 'mobile';
  if (width < breakpoints.lg) return 'tablet';
  return 'desktop';
}

export function isMobile(width: number): boolean {
  return getDeviceType(width) === 'mobile';
}

export function isTablet(width: number): boolean {
  return getDeviceType(width) === 'tablet';
}

export function isDesktop(width: number): boolean {
  return getDeviceType(width) === 'desktop';
}

// Touch device detection
export function isTouchDevice(): boolean {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// Viewport utilities
export function getViewportSize(): { width: number; height: number } {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  };
}

export function getOrientation(width?: number, height?: number): Orientation {
  const w = width ?? window.innerWidth;
  const h = height ?? window.innerHeight;
  return w > h ? 'landscape' : 'portrait';
}

// Responsive value resolver
export function resolveResponsiveValue<T>(
  value: ResponsiveValue<T>,
  currentBreakpoint: Breakpoint
): T {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const breakpointKeys = Object.keys(breakpoints) as Breakpoint[];
    const currentIndex = breakpointKeys.indexOf(currentBreakpoint);
    
    // Find the closest defined value at or below current breakpoint
    for (let i = currentIndex; i >= 0; i--) {
      const bp = breakpointKeys[i];
      if (value[bp] !== undefined) {
        return value[bp] as T;
      }
    }
    
    // If no value found, return the first available value
    for (const bp of breakpointKeys) {
      if (value[bp] !== undefined) {
        return value[bp] as T;
      }
    }
  }
  
  return value as T;
}

// CSS Grid utilities
export function generateGridColumns(
  cols: ResponsiveValue<number>,
  currentBreakpoint: Breakpoint
): string {
  const resolvedCols = resolveResponsiveValue(cols, currentBreakpoint);
  return `repeat(${resolvedCols}, 1fr)`;
}

export function generateGridGap(
  gap: ResponsiveValue<number | string>,
  currentBreakpoint: Breakpoint
): string {
  const resolvedGap = resolveResponsiveValue(gap, currentBreakpoint);
  return typeof resolvedGap === 'number' ? `${resolvedGap}px` : resolvedGap;
}

// Responsive spacing utilities
export function generateSpacing(
  size: ResponsiveValue<number | string>,
  currentBreakpoint: Breakpoint,
  property: 'margin' | 'padding' = 'margin'
): Record<string, string> {
  const resolvedSize = resolveResponsiveValue(size, currentBreakpoint);
  const value = typeof resolvedSize === 'number' ? `${resolvedSize}px` : resolvedSize;
  
  return { [property]: value };
}

// Container utilities
export function getContainerMaxWidth(breakpoint: Breakpoint): number {
  const maxWidth = containerMaxWidths[breakpoint as keyof typeof containerMaxWidths];
  return maxWidth || containerMaxWidths.xl;
}

export function generateContainerStyles(
  breakpoint: Breakpoint,
  padding: number = 16
): Record<string, string> {
  return {
    maxWidth: `${getContainerMaxWidth(breakpoint)}px`,
    margin: '0 auto',
    padding: `0 ${padding}px`
  };
}

// React hooks for responsive design

// Viewport hook
export function useViewport() {
  const [viewport, setViewport] = useState(() => {
    if (typeof window !== 'undefined') {
      return getViewportSize();
    }
    return { width: 0, height: 0 };
  });
  
  useEffect(() => {
    const handleResize = () => {
      setViewport(getViewportSize());
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return viewport;
}

// Breakpoint hook
export function useBreakpoint() {
  const viewport = useViewport();
  const breakpoint = useMemo(() => {
    return getCurrentBreakpoint(viewport.width);
  }, [viewport.width]);
  
  return breakpoint;
}

// Device detection hook
export function useDevice() {
  const viewport = useViewport();
  const [isTouch, setIsTouch] = useState(false);
  
  useEffect(() => {
    setIsTouch(isTouchDevice());
  }, []);
  
  const deviceInfo = useMemo(() => ({
    type: getDeviceType(viewport.width),
    isMobile: isMobile(viewport.width),
    isTablet: isTablet(viewport.width),
    isDesktop: isDesktop(viewport.width),
    isTouch,
    orientation: getOrientation(viewport.width, viewport.height),
    viewport
  }), [viewport, isTouch]);
  
  return deviceInfo;
}

// Media query hook
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  });
  
  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handleChange = () => setMatches(mediaQuery.matches);
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [query]);
  
  return matches;
}

// Responsive value hook
export function useResponsiveValue<T>(value: ResponsiveValue<T>): T {
  const breakpoint = useBreakpoint();
  return useMemo(() => {
    return resolveResponsiveValue(value, breakpoint);
  }, [value, breakpoint]);
}

// Grid hook
export function useResponsiveGrid(config: GridProps) {
  const breakpoint = useBreakpoint();
  
  return useMemo(() => {
    const defaultCols = config.cols || 12;
    const defaultGap = config.gap || 16;
    
    const responsiveConfig = config.responsive?.[breakpoint] || {};
    const cols = responsiveConfig.cols || defaultCols;
    const gap = responsiveConfig.gap || defaultGap;
    
    return {
      gridTemplateColumns: generateGridColumns(cols, breakpoint),
      gap: generateGridGap(gap, breakpoint)
    };
  }, [config, breakpoint]);
}

// Container hook
export function useResponsiveContainer(padding?: number) {
  const breakpoint = useBreakpoint();
  
  return useMemo(() => {
    return generateContainerStyles(breakpoint, padding);
  }, [breakpoint, padding]);
}

// Orientation change hook
export function useOrientationChange(callback?: (orientation: Orientation) => void) {
  const viewport = useViewport();
  const orientation = useMemo(() => {
    return getOrientation(viewport.width, viewport.height);
  }, [viewport]);
  
  useEffect(() => {
    callback?.(orientation);
  }, [orientation, callback]);
  
  return orientation;
}

// Responsive font size calculator
export function calculateResponsiveFontSize(
  baseSize: number,
  breakpoint: Breakpoint,
  scaleFactor: number = 1.2
): number {
  const breakpointIndex = Object.keys(breakpoints).indexOf(breakpoint);
  return baseSize * Math.pow(scaleFactor, breakpointIndex * 0.1);
}

// Safe area utilities for mobile devices
export function useSafeArea() {
  const [safeArea, setSafeArea] = useState({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  });
  
  useEffect(() => {
    const updateSafeArea = () => {
      const root = document.documentElement;
      setSafeArea({
        top: parseInt(getComputedStyle(root).getPropertyValue('env(safe-area-inset-top)')) || 0,
        right: parseInt(getComputedStyle(root).getPropertyValue('env(safe-area-inset-right)')) || 0,
        bottom: parseInt(getComputedStyle(root).getPropertyValue('env(safe-area-inset-bottom)')) || 0,
        left: parseInt(getComputedStyle(root).getPropertyValue('env(safe-area-inset-left)')) || 0
      });
    };
    
    updateSafeArea();
    window.addEventListener('resize', updateSafeArea);
    window.addEventListener('orientationchange', updateSafeArea);
    
    return () => {
      window.removeEventListener('resize', updateSafeArea);
      window.removeEventListener('orientationchange', updateSafeArea);
    };
  }, []);
  
  return safeArea;
}

// CSS-in-JS responsive utilities
export function createResponsiveStyles<T extends Record<string, any>>(
  styles: ResponsiveValue<T>,
  currentBreakpoint: Breakpoint
): T {
  return resolveResponsiveValue(styles, currentBreakpoint);
}

// Generate media queries for styled-components or similar
export const mediaQueries = {
  up: (breakpoint: Breakpoint) => `@media ${createMediaQuery(getBreakpointValue(breakpoint))}`,
  down: (breakpoint: Breakpoint) => {
    const nextBp = getNextBreakpoint(breakpoint);
    if (nextBp) {
      return `@media (max-width: ${getBreakpointValue(nextBp) - 1}px)`;
    }
    return '';
  },
  between: (start: Breakpoint, end: Breakpoint) => {
    return `@media ${createMediaQueryRange(getBreakpointValue(start), getBreakpointValue(end))}`;
  },
  only: (breakpoint: Breakpoint) => {
    const nextBp = getNextBreakpoint(breakpoint);
    if (nextBp) {
      return `@media ${createMediaQueryRange(getBreakpointValue(breakpoint), getBreakpointValue(nextBp))}`;
    }
    return `@media ${createMediaQuery(getBreakpointValue(breakpoint))}`;
  }
};

export default {
  breakpoints,
  containerMaxWidths,
  getCurrentBreakpoint,
  getDeviceType,
  isMobile,
  isTablet,
  isDesktop,
  isTouchDevice,
  getViewportSize,
  getOrientation,
  resolveResponsiveValue,
  useViewport,
  useBreakpoint,
  useDevice,
  useMediaQuery,
  useResponsiveValue,
  useResponsiveGrid,
  useResponsiveContainer,
  useOrientationChange,
  useSafeArea,
  mediaQueries,
  calculateResponsiveFontSize,
  createResponsiveStyles
};