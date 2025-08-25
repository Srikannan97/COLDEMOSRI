// HeartConnect Accessibility Utilities
// WCAG 2.1 AA compliance utilities and helpers

import { useEffect, useCallback, useRef, useState } from 'react';

// Color contrast calculation
export function getContrastRatio(foreground: string, background: string): number {
  const getLuminance = (color: string): number => {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;
    
    // Apply gamma correction
    const gamma = (c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    
    // Calculate relative luminance
    return 0.2126 * gamma(r) + 0.7152 * gamma(g) + 0.0722 * gamma(b);
  };
  
  const l1 = getLuminance(foreground);
  const l2 = getLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

// Check if color combination meets WCAG standards
export function meetsWCAGStandard(
  foreground: string, 
  background: string, 
  level: 'AA' | 'AAA' = 'AA',
  size: 'normal' | 'large' = 'normal'
): boolean {
  const ratio = getContrastRatio(foreground, background);
  
  if (level === 'AAA') {
    return size === 'large' ? ratio >= 4.5 : ratio >= 7;
  } else {
    return size === 'large' ? ratio >= 3 : ratio >= 4.5;
  }
}

// Generate accessible color combinations
export function generateAccessibleColors(baseColor: string): {
  light: { foreground: string; background: string };
  dark: { foreground: string; background: string };
} {
  // This is a simplified implementation
  // In production, you'd want more sophisticated color generation
  return {
    light: {
      foreground: '#1a202c',
      background: '#ffffff'
    },
    dark: {
      foreground: '#f7fafc',
      background: '#1a202c'
    }
  };
}

// Screen reader utilities
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.setAttribute('class', 'sr-only');
  announcement.textContent = message;
  
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

// Focus management
export function trapFocus(container: HTMLElement): () => void {
  const focusableElements = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable]'
  );
  
  const firstFocusable = focusableElements[0] as HTMLElement;
  const lastFocusable = focusableElements[focusableElements.length - 1] as HTMLElement;
  
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    
    if (e.shiftKey) {
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable?.focus();
      }
    } else {
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable?.focus();
      }
    }
  };
  
  container.addEventListener('keydown', handleKeyDown);
  firstFocusable?.focus();
  
  return () => {
    container.removeEventListener('keydown', handleKeyDown);
  };
}

// Restore focus to previous element
export function restoreFocus(previousElement: HTMLElement | null): void {
  if (previousElement && typeof previousElement.focus === 'function') {
    previousElement.focus();
  }
}

// ARIA utilities
export function generateUniqueId(prefix = 'ui'): string {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

export function createAriaDescribedBy(descriptions: string[]): string {
  return descriptions.filter(Boolean).join(' ');
}

// Keyboard navigation helpers
export function getNextFocusableElement(
  container: HTMLElement,
  current: HTMLElement,
  direction: 'next' | 'prev' = 'next'
): HTMLElement | null {
  const focusableElements = Array.from(container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable]'
  )) as HTMLElement[];
  
  const currentIndex = focusableElements.indexOf(current);
  
  if (currentIndex === -1) return null;
  
  if (direction === 'next') {
    return focusableElements[currentIndex + 1] || focusableElements[0];
  } else {
    return focusableElements[currentIndex - 1] || focusableElements[focusableElements.length - 1];
  }
}

// Reduced motion detection
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// High contrast mode detection
export function prefersHighContrast(): boolean {
  return window.matchMedia('(prefers-contrast: high)').matches;
}

// Alternative text generation for charts
export function generateChartAltText(
  chartType: string,
  data: any[],
  title?: string
): string {
  const dataPoints = data.length;
  const summary = `${chartType} chart${title ? ` titled "${title}"` : ''} with ${dataPoints} data points.`;
  
  // Add trend information for line charts
  if (chartType === 'line' && data.length > 1) {
    const firstValue = data[0]?.value || 0;
    const lastValue = data[data.length - 1]?.value || 0;
    const trend = lastValue > firstValue ? 'increasing' : 
                  lastValue < firstValue ? 'decreasing' : 'stable';
    return `${summary} The trend is ${trend}.`;
  }
  
  return summary;
}

// Form validation with accessibility
export interface AccessibleFormError {
  field: string;
  message: string;
  id: string;
}

export function createAccessibleFormErrors(errors: Record<string, string>): AccessibleFormError[] {
  return Object.entries(errors).map(([field, message]) => ({
    field,
    message,
    id: generateUniqueId(`error-${field}`)
  }));
}

// Skip link utility
export function createSkipLink(targetId: string, text = 'Skip to main content'): HTMLElement {
  const skipLink = document.createElement('a');
  skipLink.href = `#${targetId}`;
  skipLink.textContent = text;
  skipLink.className = 'skip-link';
  skipLink.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    if (target) {
      target.focus();
      target.scrollIntoView();
    }
  });
  
  return skipLink;
}

// Accessibility hooks

// Focus management hook
export function useAccessibleFocus(isOpen: boolean) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    } else if (previousFocusRef.current) {
      restoreFocus(previousFocusRef.current);
    }
  }, [isOpen]);
  
  return {
    saveFocus: () => {
      previousFocusRef.current = document.activeElement as HTMLElement;
    },
    restoreFocus: () => {
      if (previousFocusRef.current) {
        restoreFocus(previousFocusRef.current);
      }
    }
  };
}

// Announcement hook
export function useAnnouncement() {
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    announceToScreenReader(message, priority);
  }, []);
  
  return { announce };
}

// Keyboard navigation hook
export function useKeyboardNavigation(
  containerRef: React.RefObject<HTMLElement>,
  options: {
    circular?: boolean;
    orientation?: 'horizontal' | 'vertical' | 'grid';
    onActivate?: (element: HTMLElement) => void;
  } = {}
) {
  const { circular = true, orientation = 'vertical', onActivate } = options;
  
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      const focusableElements = Array.from(container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable]'
      )) as HTMLElement[];
      
      const currentElement = e.target as HTMLElement;
      const currentIndex = focusableElements.indexOf(currentElement);
      
      if (currentIndex === -1) return;
      
      let nextIndex = currentIndex;
      
      switch (e.key) {
        case 'ArrowDown':
          if (orientation === 'vertical' || orientation === 'grid') {
            e.preventDefault();
            nextIndex = circular ? (currentIndex + 1) % focusableElements.length : 
                      Math.min(currentIndex + 1, focusableElements.length - 1);
          }
          break;
        case 'ArrowUp':
          if (orientation === 'vertical' || orientation === 'grid') {
            e.preventDefault();
            nextIndex = circular ? (currentIndex - 1 + focusableElements.length) % focusableElements.length :
                      Math.max(currentIndex - 1, 0);
          }
          break;
        case 'ArrowRight':
          if (orientation === 'horizontal' || orientation === 'grid') {
            e.preventDefault();
            nextIndex = circular ? (currentIndex + 1) % focusableElements.length :
                      Math.min(currentIndex + 1, focusableElements.length - 1);
          }
          break;
        case 'ArrowLeft':
          if (orientation === 'horizontal' || orientation === 'grid') {
            e.preventDefault();
            nextIndex = circular ? (currentIndex - 1 + focusableElements.length) % focusableElements.length :
                      Math.max(currentIndex - 1, 0);
          }
          break;
        case 'Home':
          e.preventDefault();
          nextIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          nextIndex = focusableElements.length - 1;
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          onActivate?.(currentElement);
          return;
      }
      
      if (nextIndex !== currentIndex) {
        focusableElements[nextIndex]?.focus();
      }
    };
    
    container.addEventListener('keydown', handleKeyDown);
    
    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef, circular, orientation, onActivate]);
}

// Motion preference hook
export function useReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(prefersReducedMotion);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReduced(mediaQuery.matches);
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);
  
  return prefersReduced;
}

// High contrast hook
export function useHighContrast() {
  const [highContrast, setHighContrast] = useState(prefersHighContrast);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: high)');
    const handleChange = () => setHighContrast(mediaQuery.matches);
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);
  
  return highContrast;
}

// ARIA live region hook
export function useAriaLiveRegion() {
  const liveRegionRef = useRef<HTMLDivElement | null>(null);
  
  useEffect(() => {
    // Create live region if it doesn't exist
    if (!liveRegionRef.current) {
      const liveRegion = document.createElement('div');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.className = 'sr-only';
      document.body.appendChild(liveRegion);
      liveRegionRef.current = liveRegion;
    }
    
    return () => {
      if (liveRegionRef.current) {
        document.body.removeChild(liveRegionRef.current);
        liveRegionRef.current = null;
      }
    };
  }, []);
  
  const announce = useCallback((message: string) => {
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = message;
      
      // Clear after announcement
      setTimeout(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = '';
        }
      }, 1000);
    }
  }, []);
  
  return { announce };
}

// Screen reader only CSS class
export const srOnlyStyles = `
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  
  .sr-only-focusable:focus {
    position: static;
    width: auto;
    height: auto;
    padding: inherit;
    margin: inherit;
    overflow: visible;
    clip: auto;
    white-space: inherit;
  }
  
  .skip-link {
    position: absolute;
    top: -40px;
    left: 6px;
    background: #000;
    color: #fff;
    padding: 8px;
    z-index: 10000;
    text-decoration: none;
    border-radius: 4px;
    transition: top 0.3s;
  }
  
  .skip-link:focus {
    top: 6px;
  }
`;

export default {
  getContrastRatio,
  meetsWCAGStandard,
  generateAccessibleColors,
  announceToScreenReader,
  trapFocus,
  restoreFocus,
  generateUniqueId,
  createAriaDescribedBy,
  getNextFocusableElement,
  prefersReducedMotion,
  prefersHighContrast,
  generateChartAltText,
  createAccessibleFormErrors,
  createSkipLink,
  useAccessibleFocus,
  useAnnouncement,
  useKeyboardNavigation,
  useReducedMotion,
  useHighContrast,
  useAriaLiveRegion,
  srOnlyStyles
};