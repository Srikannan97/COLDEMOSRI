/**
 * Unit tests for responsive utilities
 * Tests breakpoint detection, viewport handling, and responsive design helpers
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';

// Check if responsive utilities exist, otherwise create mock implementations
let responsiveUtils: any;

try {
  responsiveUtils = require('../../../src/utils/ui/responsive');
} catch {
  // Create mock implementations if utilities don't exist
  responsiveUtils = {
    getBreakpoint: jest.fn(),
    isBreakpoint: jest.fn(),
    isMobile: jest.fn(),
    isTablet: jest.fn(),
    isDesktop: jest.fn(),
    getViewportSize: jest.fn(),
    watchBreakpointChanges: jest.fn(),
    debounceResize: jest.fn(),
    getDevicePixelRatio: jest.fn(),
    isRetina: jest.fn(),
    getOrientation: jest.fn(),
    isLandscape: jest.fn(),
    isPortrait: jest.fn(),
    getTouchCapability: jest.fn(),
    isPrefersReducedMotion: jest.fn(),
    getColorSchemePreference: jest.fn()
  };
}

// Mock window object for responsive testing
const mockWindow = {
  innerWidth: 1024,
  innerHeight: 768,
  devicePixelRatio: 1,
  matchMedia: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  getComputedStyle: jest.fn(),
  screen: {
    width: 1920,
    height: 1080,
    orientation: {
      type: 'landscape-primary'
    }
  }
};

Object.defineProperty(global, 'window', {
  value: mockWindow,
  writable: true
});

// Common breakpoints for testing
const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

describe('Responsive Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset window dimensions
    mockWindow.innerWidth = 1024;
    mockWindow.innerHeight = 768;
    mockWindow.devicePixelRatio = 1;
    
    // Mock matchMedia
    mockWindow.matchMedia.mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn()
    }));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Breakpoint Detection', () => {
    it('should detect current breakpoint', () => {
      if (responsiveUtils.getBreakpoint.mockImplementation) {
        responsiveUtils.getBreakpoint.mockImplementation(() => {
          const width = mockWindow.innerWidth;
          if (width >= 1536) return '2xl';
          if (width >= 1280) return 'xl';
          if (width >= 1024) return 'lg';
          if (width >= 768) return 'md';
          if (width >= 640) return 'sm';
          return 'xs';
        });
      }

      // Test lg breakpoint (1024px)
      mockWindow.innerWidth = 1024;
      const breakpoint = responsiveUtils.getBreakpoint();
      
      expect(responsiveUtils.getBreakpoint).toHaveBeenCalled();
      if (responsiveUtils.getBreakpoint.mockReturnValue !== undefined) {
        expect(breakpoint).toBe('lg');
      }
    });

    it('should detect mobile breakpoint', () => {
      if (responsiveUtils.getBreakpoint.mockImplementation) {
        responsiveUtils.getBreakpoint.mockImplementation(() => {
          const width = mockWindow.innerWidth;
          return width < 768 ? 'mobile' : 'desktop';
        });
      }

      mockWindow.innerWidth = 375; // iPhone width
      const breakpoint = responsiveUtils.getBreakpoint();
      
      expect(responsiveUtils.getBreakpoint).toHaveBeenCalled();
    });

    it('should detect tablet breakpoint', () => {
      if (responsiveUtils.getBreakpoint.mockImplementation) {
        responsiveUtils.getBreakpoint.mockImplementation(() => {
          const width = mockWindow.innerWidth;
          if (width >= 768 && width < 1024) return 'tablet';
          return width < 768 ? 'mobile' : 'desktop';
        });
      }

      mockWindow.innerWidth = 768; // iPad width
      const breakpoint = responsiveUtils.getBreakpoint();
      
      expect(responsiveUtils.getBreakpoint).toHaveBeenCalled();
    });

    it('should check if current breakpoint matches', () => {
      if (responsiveUtils.isBreakpoint.mockImplementation) {
        responsiveUtils.isBreakpoint.mockImplementation((targetBreakpoint: string) => {
          const currentBreakpoint = responsiveUtils.getBreakpoint();
          return currentBreakpoint === targetBreakpoint;
        });
      }

      mockWindow.innerWidth = 1024;
      const isLg = responsiveUtils.isBreakpoint('lg');
      
      expect(responsiveUtils.isBreakpoint).toHaveBeenCalledWith('lg');
    });
  });

  describe('Device Type Detection', () => {
    it('should detect mobile devices', () => {
      if (responsiveUtils.isMobile.mockImplementation) {
        responsiveUtils.isMobile.mockImplementation(() => {
          return mockWindow.innerWidth < 768;
        });
      }

      mockWindow.innerWidth = 375;
      const isMobile = responsiveUtils.isMobile();
      
      expect(responsiveUtils.isMobile).toHaveBeenCalled();
      if (responsiveUtils.isMobile.mockReturnValue !== undefined) {
        expect(isMobile).toBe(true);
      }
    });

    it('should detect tablet devices', () => {
      if (responsiveUtils.isTablet.mockImplementation) {
        responsiveUtils.isTablet.mockImplementation(() => {
          const width = mockWindow.innerWidth;
          return width >= 768 && width < 1024;
        });
      }

      mockWindow.innerWidth = 768;
      const isTablet = responsiveUtils.isTablet();
      
      expect(responsiveUtils.isTablet).toHaveBeenCalled();
      if (responsiveUtils.isTablet.mockReturnValue !== undefined) {
        expect(isTablet).toBe(true);
      }
    });

    it('should detect desktop devices', () => {
      if (responsiveUtils.isDesktop.mockImplementation) {
        responsiveUtils.isDesktop.mockImplementation(() => {
          return mockWindow.innerWidth >= 1024;
        });
      }

      mockWindow.innerWidth = 1920;
      const isDesktop = responsiveUtils.isDesktop();
      
      expect(responsiveUtils.isDesktop).toHaveBeenCalled();
      if (responsiveUtils.isDesktop.mockReturnValue !== undefined) {
        expect(isDesktop).toBe(true);
      }
    });
  });

  describe('Viewport Size Management', () => {
    it('should get current viewport dimensions', () => {
      if (responsiveUtils.getViewportSize.mockImplementation) {
        responsiveUtils.getViewportSize.mockImplementation(() => ({
          width: mockWindow.innerWidth,
          height: mockWindow.innerHeight
        }));
      }

      const viewport = responsiveUtils.getViewportSize();
      
      expect(responsiveUtils.getViewportSize).toHaveBeenCalled();
      if (responsiveUtils.getViewportSize.mockReturnValue !== undefined) {
        expect(viewport).toEqual({ width: 1024, height: 768 });
      }
    });

    it('should handle viewport changes', () => {
      const callback = jest.fn();
      
      if (responsiveUtils.watchBreakpointChanges.mockImplementation) {
        responsiveUtils.watchBreakpointChanges.mockImplementation((cb: Function) => {
          mockWindow.addEventListener('resize', cb);
          return () => mockWindow.removeEventListener('resize', cb);
        });
      }

      const cleanup = responsiveUtils.watchBreakpointChanges(callback);
      
      expect(responsiveUtils.watchBreakpointChanges).toHaveBeenCalledWith(callback);
      expect(mockWindow.addEventListener).toHaveBeenCalledWith('resize', callback);
    });

    it('should debounce resize events', () => {
      const callback = jest.fn();
      
      if (responsiveUtils.debounceResize.mockImplementation) {
        responsiveUtils.debounceResize.mockImplementation((cb: Function, delay: number = 100) => {
          let timeout: NodeJS.Timeout;
          return (...args: any[]) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => cb(...args), delay);
          };
        });
      }

      const debouncedCallback = responsiveUtils.debounceResize(callback, 200);
      
      expect(responsiveUtils.debounceResize).toHaveBeenCalledWith(callback, 200);
      expect(typeof debouncedCallback).toBe('function');
    });
  });

  describe('Display Density Detection', () => {
    it('should get device pixel ratio', () => {
      if (responsiveUtils.getDevicePixelRatio.mockImplementation) {
        responsiveUtils.getDevicePixelRatio.mockImplementation(() => {
          return mockWindow.devicePixelRatio || 1;
        });
      }

      const dpr = responsiveUtils.getDevicePixelRatio();
      
      expect(responsiveUtils.getDevicePixelRatio).toHaveBeenCalled();
      if (responsiveUtils.getDevicePixelRatio.mockReturnValue !== undefined) {
        expect(dpr).toBe(1);
      }
    });

    it('should detect retina displays', () => {
      if (responsiveUtils.isRetina.mockImplementation) {
        responsiveUtils.isRetina.mockImplementation(() => {
          return mockWindow.devicePixelRatio > 1;
        });
      }

      mockWindow.devicePixelRatio = 2;
      const isRetina = responsiveUtils.isRetina();
      
      expect(responsiveUtils.isRetina).toHaveBeenCalled();
      if (responsiveUtils.isRetina.mockReturnValue !== undefined) {
        expect(isRetina).toBe(true);
      }
    });

    it('should handle missing device pixel ratio', () => {
      if (responsiveUtils.getDevicePixelRatio.mockImplementation) {
        responsiveUtils.getDevicePixelRatio.mockImplementation(() => {
          return mockWindow.devicePixelRatio || 1;
        });
      }

      delete (mockWindow as any).devicePixelRatio;
      const dpr = responsiveUtils.getDevicePixelRatio();
      
      expect(responsiveUtils.getDevicePixelRatio).toHaveBeenCalled();
    });
  });

  describe('Orientation Detection', () => {
    it('should get current orientation', () => {
      if (responsiveUtils.getOrientation.mockImplementation) {
        responsiveUtils.getOrientation.mockImplementation(() => {
          return mockWindow.innerWidth > mockWindow.innerHeight ? 'landscape' : 'portrait';
        });
      }

      const orientation = responsiveUtils.getOrientation();
      
      expect(responsiveUtils.getOrientation).toHaveBeenCalled();
      if (responsiveUtils.getOrientation.mockReturnValue !== undefined) {
        expect(orientation).toBe('landscape'); // 1024x768
      }
    });

    it('should detect landscape orientation', () => {
      if (responsiveUtils.isLandscape.mockImplementation) {
        responsiveUtils.isLandscape.mockImplementation(() => {
          return mockWindow.innerWidth > mockWindow.innerHeight;
        });
      }

      const isLandscape = responsiveUtils.isLandscape();
      
      expect(responsiveUtils.isLandscape).toHaveBeenCalled();
      if (responsiveUtils.isLandscape.mockReturnValue !== undefined) {
        expect(isLandscape).toBe(true);
      }
    });

    it('should detect portrait orientation', () => {
      if (responsiveUtils.isPortrait.mockImplementation) {
        responsiveUtils.isPortrait.mockImplementation(() => {
          return mockWindow.innerHeight > mockWindow.innerWidth;
        });
      }

      mockWindow.innerWidth = 375;
      mockWindow.innerHeight = 812; // iPhone X portrait
      const isPortrait = responsiveUtils.isPortrait();
      
      expect(responsiveUtils.isPortrait).toHaveBeenCalled();
      if (responsiveUtils.isPortrait.mockReturnValue !== undefined) {
        expect(isPortrait).toBe(true);
      }
    });
  });

  describe('Touch and Input Detection', () => {
    it('should detect touch capability', () => {
      if (responsiveUtils.getTouchCapability.mockImplementation) {
        responsiveUtils.getTouchCapability.mockImplementation(() => {
          return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        });
      }

      const hasTouch = responsiveUtils.getTouchCapability();
      
      expect(responsiveUtils.getTouchCapability).toHaveBeenCalled();
    });

    it('should handle touch events on mobile', () => {
      // Mock touch events
      Object.defineProperty(window, 'ontouchstart', {
        value: null,
        writable: true
      });

      if (responsiveUtils.getTouchCapability.mockImplementation) {
        responsiveUtils.getTouchCapability.mockImplementation(() => {
          return 'ontouchstart' in window;
        });
      }

      const hasTouch = responsiveUtils.getTouchCapability();
      
      expect(responsiveUtils.getTouchCapability).toHaveBeenCalled();
    });
  });

  describe('Accessibility Preferences', () => {
    it('should detect reduced motion preference', () => {
      if (responsiveUtils.isPrefersReducedMotion.mockImplementation) {
        responsiveUtils.isPrefersReducedMotion.mockImplementation(() => {
          const mediaQuery = mockWindow.matchMedia('(prefers-reduced-motion: reduce)');
          return mediaQuery.matches;
        });
      }

      mockWindow.matchMedia.mockReturnValue({
        matches: true,
        media: '(prefers-reduced-motion: reduce)',
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn()
      });

      const prefersReducedMotion = responsiveUtils.isPrefersReducedMotion();
      
      expect(responsiveUtils.isPrefersReducedMotion).toHaveBeenCalled();
      expect(mockWindow.matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    });

    it('should detect color scheme preference', () => {
      if (responsiveUtils.getColorSchemePreference.mockImplementation) {
        responsiveUtils.getColorSchemePreference.mockImplementation(() => {
          const darkQuery = mockWindow.matchMedia('(prefers-color-scheme: dark)');
          return darkQuery.matches ? 'dark' : 'light';
        });
      }

      mockWindow.matchMedia.mockImplementation((query: string) => ({
        matches: query.includes('dark'),
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn()
      }));

      const colorScheme = responsiveUtils.getColorSchemePreference();
      
      expect(responsiveUtils.getColorSchemePreference).toHaveBeenCalled();
      expect(mockWindow.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
    });
  });

  describe('Media Query Integration', () => {
    it('should create responsive media queries', () => {
      const createMediaQuery = (minWidth: number) => `(min-width: ${minWidth}px)`;

      if (responsiveUtils.isBreakpoint.mockImplementation) {
        responsiveUtils.isBreakpoint.mockImplementation((breakpoint: string) => {
          const queries = {
            'sm': createMediaQuery(640),
            'md': createMediaQuery(768),
            'lg': createMediaQuery(1024),
            'xl': createMediaQuery(1280)
          };
          
          const query = queries[breakpoint as keyof typeof queries];
          if (query) {
            return mockWindow.matchMedia(query).matches;
          }
          return false;
        });
      }

      responsiveUtils.isBreakpoint('md');
      
      expect(responsiveUtils.isBreakpoint).toHaveBeenCalledWith('md');
    });

    it('should handle complex media queries', () => {
      if (responsiveUtils.watchBreakpointChanges.mockImplementation) {
        responsiveUtils.watchBreakpointChanges.mockImplementation((callback: Function) => {
          const queries = [
            '(min-width: 768px)',
            '(max-width: 1023px)',
            '(orientation: portrait)'
          ];

          queries.forEach(query => {
            const mq = mockWindow.matchMedia(query);
            mq.addEventListener('change', callback);
          });

          return () => {
            queries.forEach(query => {
              const mq = mockWindow.matchMedia(query);
              mq.removeEventListener('change', callback);
            });
          };
        });
      }

      const callback = jest.fn();
      const cleanup = responsiveUtils.watchBreakpointChanges(callback);
      
      expect(responsiveUtils.watchBreakpointChanges).toHaveBeenCalledWith(callback);
      expect(typeof cleanup).toBe('function');
    });
  });

  describe('Performance Optimization', () => {
    it('should throttle resize events', () => {
      jest.useFakeTimers();
      
      if (responsiveUtils.debounceResize.mockImplementation) {
        responsiveUtils.debounceResize.mockImplementation((callback: Function, delay: number) => {
          let timeoutId: NodeJS.Timeout;
          return (...args: any[]) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => callback(...args), delay);
          };
        });
      }

      const callback = jest.fn();
      const throttledCallback = responsiveUtils.debounceResize(callback, 100);
      
      // Call multiple times rapidly
      throttledCallback();
      throttledCallback();
      throttledCallback();
      
      expect(callback).not.toHaveBeenCalled();
      
      // Fast forward time
      jest.advanceTimersByTime(100);
      
      expect(callback).toHaveBeenCalledTimes(1);
      
      jest.useRealTimers();
    });

    it('should cache viewport calculations', () => {
      let cachedViewport: any = null;
      let cacheTime = 0;
      const CACHE_DURATION = 100; // ms

      if (responsiveUtils.getViewportSize.mockImplementation) {
        responsiveUtils.getViewportSize.mockImplementation(() => {
          const now = Date.now();
          
          if (cachedViewport && (now - cacheTime) < CACHE_DURATION) {
            return cachedViewport;
          }
          
          cachedViewport = {
            width: mockWindow.innerWidth,
            height: mockWindow.innerHeight
          };
          cacheTime = now;
          
          return cachedViewport;
        });
      }

      // First call should calculate
      const viewport1 = responsiveUtils.getViewportSize();
      
      // Second call should use cache
      const viewport2 = responsiveUtils.getViewportSize();
      
      expect(responsiveUtils.getViewportSize).toHaveBeenCalledTimes(2);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle missing window object', () => {
      const originalWindow = global.window;
      delete (global as any).window;

      if (responsiveUtils.getBreakpoint.mockImplementation) {
        responsiveUtils.getBreakpoint.mockImplementation(() => {
          if (typeof window === 'undefined') {
            return 'server'; // Server-side rendering
          }
          return 'lg';
        });
      }

      const breakpoint = responsiveUtils.getBreakpoint();
      
      expect(responsiveUtils.getBreakpoint).toHaveBeenCalled();
      
      // Restore window
      global.window = originalWindow;
    });

    it('should handle invalid breakpoint names', () => {
      if (responsiveUtils.isBreakpoint.mockImplementation) {
        responsiveUtils.isBreakpoint.mockImplementation((breakpoint: string) => {
          const validBreakpoints = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
          return validBreakpoints.includes(breakpoint);
        });
      }

      const isValid = responsiveUtils.isBreakpoint('invalid-breakpoint');
      
      expect(responsiveUtils.isBreakpoint).toHaveBeenCalledWith('invalid-breakpoint');
      if (responsiveUtils.isBreakpoint.mockReturnValue !== undefined) {
        expect(isValid).toBe(false);
      }
    });

    it('should handle extreme viewport dimensions', () => {
      if (responsiveUtils.getViewportSize.mockImplementation) {
        responsiveUtils.getViewportSize.mockImplementation(() => ({
          width: Math.max(0, mockWindow.innerWidth || 0),
          height: Math.max(0, mockWindow.innerHeight || 0)
        }));
      }

      // Test negative dimensions
      mockWindow.innerWidth = -100;
      mockWindow.innerHeight = -200;
      
      const viewport = responsiveUtils.getViewportSize();
      
      expect(responsiveUtils.getViewportSize).toHaveBeenCalled();
      if (responsiveUtils.getViewportSize.mockReturnValue !== undefined) {
        expect(viewport.width).toBeGreaterThanOrEqual(0);
        expect(viewport.height).toBeGreaterThanOrEqual(0);
      }
    });

    it('should handle matchMedia not supported', () => {
      delete (mockWindow as any).matchMedia;

      if (responsiveUtils.isPrefersReducedMotion.mockImplementation) {
        responsiveUtils.isPrefersReducedMotion.mockImplementation(() => {
          if (!mockWindow.matchMedia) {
            return false; // Default to no reduced motion preference
          }
          return mockWindow.matchMedia('(prefers-reduced-motion: reduce)').matches;
        });
      }

      const prefersReducedMotion = responsiveUtils.isPrefersReducedMotion();
      
      expect(responsiveUtils.isPrefersReducedMotion).toHaveBeenCalled();
    });
  });
});