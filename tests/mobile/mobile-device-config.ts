/**
 * Mobile Device Configuration for HeartConnect Mobile Testing
 * Comprehensive device profiles for cross-platform testing
 */

export interface MobileDevice {
  name: string;
  userAgent: string;
  viewport: {
    width: number;
    height: number;
  };
  deviceScaleFactor: number;
  isMobile: boolean;
  hasTouch: boolean;
  defaultBrowserType?: 'chromium' | 'webkit' | 'firefox';
}

export interface NetworkCondition {
  name: string;
  downloadThroughput: number;  // bytes/second
  uploadThroughput: number;    // bytes/second
  latency: number;             // milliseconds
}

// iOS Devices
export const iosDevices: Record<string, MobileDevice> = {
  'iPhone SE': {
    name: 'iPhone SE',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 375, height: 667 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'webkit'
  },
  'iPhone 12': {
    name: 'iPhone 12',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'webkit'
  },
  'iPhone 14 Pro': {
    name: 'iPhone 14 Pro',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'webkit'
  },
  'iPhone 15 Pro Max': {
    name: 'iPhone 15 Pro Max',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 430, height: 932 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'webkit'
  }
};

// Android Devices
export const androidDevices: Record<string, MobileDevice> = {
  'Pixel 6': {
    name: 'Pixel 6',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.88 Mobile Safari/537.36',
    viewport: { width: 411, height: 823 },
    deviceScaleFactor: 2.625,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'chromium'
  },
  'Pixel 7 Pro': {
    name: 'Pixel 7 Pro',
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.5481.65 Mobile Safari/537.36',
    viewport: { width: 412, height: 892 },
    deviceScaleFactor: 3.5,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'chromium'
  },
  'Samsung Galaxy S22': {
    name: 'Samsung Galaxy S22',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; SM-S908U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.88 Mobile Safari/537.36',
    viewport: { width: 384, height: 854 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'chromium'
  },
  'Samsung Galaxy S24 Ultra': {
    name: 'Samsung Galaxy S24 Ultra',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S928U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Mobile Safari/537.36',
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 3.5,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'chromium'
  }
};

// Tablet Devices
export const tabletDevices: Record<string, MobileDevice> = {
  'iPad': {
    name: 'iPad',
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 768, height: 1024 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'webkit'
  },
  'iPad Pro 11': {
    name: 'iPad Pro 11',
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 834, height: 1194 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'webkit'
  },
  'iPad Pro 12.9': {
    name: 'iPad Pro 12.9',
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    viewport: { width: 1024, height: 1366 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'webkit'
  },
  'Galaxy Tab S8': {
    name: 'Galaxy Tab S8',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; SM-X706B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.88 Safari/537.36',
    viewport: { width: 753, height: 1037 },
    deviceScaleFactor: 2.4,
    isMobile: true,
    hasTouch: true,
    defaultBrowserType: 'chromium'
  }
};

// Network Conditions
export const networkConditions: Record<string, NetworkCondition> = {
  'Fast 3G': {
    name: 'Fast 3G',
    downloadThroughput: 1.6 * 1024 * 1024 / 8, // 1.6 Mbps
    uploadThroughput: 0.75 * 1024 * 1024 / 8,  // 750 kbps
    latency: 150
  },
  'Slow 3G': {
    name: 'Slow 3G',
    downloadThroughput: 0.5 * 1024 * 1024 / 8,  // 500 kbps
    uploadThroughput: 0.5 * 1024 * 1024 / 8,    // 500 kbps
    latency: 300
  },
  '4G': {
    name: '4G',
    downloadThroughput: 4 * 1024 * 1024 / 8,    // 4 Mbps
    uploadThroughput: 3 * 1024 * 1024 / 8,      // 3 Mbps
    latency: 20
  },
  '5G': {
    name: '5G',
    downloadThroughput: 20 * 1024 * 1024 / 8,   // 20 Mbps
    uploadThroughput: 10 * 1024 * 1024 / 8,     // 10 Mbps
    latency: 10
  },
  'WiFi': {
    name: 'WiFi',
    downloadThroughput: 30 * 1024 * 1024 / 8,   // 30 Mbps
    uploadThroughput: 15 * 1024 * 1024 / 8,     // 15 Mbps
    latency: 2
  },
  'Offline': {
    name: 'Offline',
    downloadThroughput: 0,
    uploadThroughput: 0,
    latency: 0
  }
};

// All devices combined
export const allDevices = {
  ...iosDevices,
  ...androidDevices,
  ...tabletDevices
};

// Device categories for organized testing
export const deviceCategories = {
  phones: { ...iosDevices, ...androidDevices },
  tablets: tabletDevices,
  ios: iosDevices,
  android: androidDevices
};

// Screen size breakpoints
export const breakpoints = {
  xs: 320,   // Extra small phones
  sm: 640,   // Small phones
  md: 768,   // Tablets
  lg: 1024,  // Small laptops
  xl: 1280,  // Desktops
  '2xl': 1536 // Large desktops
};

// Touch target sizes (WCAG 2.1 AA compliance)
export const touchTargets = {
  minimum: 44,     // 44x44px minimum for WCAG AA
  recommended: 48, // 48x48px recommended
  comfortable: 56  // 56x56px for comfortable interaction
};

// Performance budgets for mobile
export const performanceBudgets = {
  firstContentfulPaint: 2000,  // 2 seconds
  largestContentfulPaint: 2500, // 2.5 seconds
  firstInputDelay: 100,         // 100ms
  cumulativeLayoutShift: 0.1,   // 0.1 CLS score
  speedIndex: 3000,             // 3 seconds
  totalBlockingTime: 200        // 200ms
};

// Mobile-specific test scenarios
export const mobileTestScenarios = {
  orientation: ['portrait', 'landscape'],
  gestures: ['tap', 'double-tap', 'long-press', 'swipe', 'pinch', 'zoom'],
  interactions: ['scroll', 'pull-to-refresh', 'drag-drop', 'multi-touch'],
  contexts: ['foreground', 'background', 'low-power', 'low-memory']
};

export default {
  allDevices,
  deviceCategories,
  networkConditions,
  breakpoints,
  touchTargets,
  performanceBudgets,
  mobileTestScenarios
};