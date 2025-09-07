/**
 * Comprehensive Mobile Device Testing Matrix for HeartConnect
 * Tests across multiple devices, screen sizes, and platforms
 */

export interface MobileDevice {
  name: string;
  category: 'phone' | 'tablet' | 'phablet';
  platform: 'ios' | 'android' | 'cross-platform';
  viewport: { width: number; height: number };
  userAgent: string;
  touchSupport: boolean;
  hasCamera: boolean;
  hasGeolocation: boolean;
  pixelRatio: number;
  orientations: ('portrait' | 'landscape')[];
  minTouchTarget: number; // in pixels
}

export const MOBILE_DEVICE_MATRIX: MobileDevice[] = [
  // Latest iPhone Models
  {
    name: 'iPhone 15 Pro Max',
    category: 'phone',
    platform: 'ios',
    viewport: { width: 430, height: 932 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 3,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 44
  },
  {
    name: 'iPhone 15',
    category: 'phone', 
    platform: 'ios',
    viewport: { width: 393, height: 852 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 3,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 44
  },
  {
    name: 'iPhone 14 Pro',
    category: 'phone',
    platform: 'ios',
    viewport: { width: 393, height: 852 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 3,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 44
  },
  {
    name: 'iPhone SE (3rd gen)',
    category: 'phone',
    platform: 'ios',
    viewport: { width: 375, height: 667 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_5 like Mac OS X) AppleWebKit/605.1.15',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 2,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 44
  },

  // Android Phones
  {
    name: 'Samsung Galaxy S24 Ultra',
    category: 'phone',
    platform: 'android',
    viewport: { width: 384, height: 832 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 3.5,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 48
  },
  {
    name: 'Google Pixel 8 Pro',
    category: 'phone',
    platform: 'android',
    viewport: { width: 384, height: 832 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 2.8,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 48
  },
  {
    name: 'OnePlus 12',
    category: 'phone',
    platform: 'android',
    viewport: { width: 412, height: 915 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; CPH2583) AppleWebKit/537.36',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 3,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 48
  },

  // Budget Android Devices
  {
    name: 'Samsung Galaxy A54',
    category: 'phone',
    platform: 'android',
    viewport: { width: 360, height: 800 },
    userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-A546B) AppleWebKit/537.36',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 2.5,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 48
  },

  // Tablets
  {
    name: 'iPad Pro 12.9" (6th gen)',
    category: 'tablet',
    platform: 'ios',
    viewport: { width: 1024, height: 1366 },
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 2,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 44
  },
  {
    name: 'iPad Air (5th gen)',
    category: 'tablet',
    platform: 'ios',
    viewport: { width: 820, height: 1180 },
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 15_5 like Mac OS X) AppleWebKit/605.1.15',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 2,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 44
  },
  {
    name: 'Samsung Galaxy Tab S9',
    category: 'tablet',
    platform: 'android',
    viewport: { width: 800, height: 1280 },
    userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36',
    touchSupport: true,
    hasCamera: true,
    hasGeolocation: true,
    pixelRatio: 2.5,
    orientations: ['portrait', 'landscape'],
    minTouchTarget: 48
  }
];

export const RESPONSIVE_BREAKPOINTS = {
  xs: 320,   // Small mobile
  sm: 375,   // Large mobile
  md: 768,   // Tablet
  lg: 1024,  // Large tablet / Small desktop
  xl: 1280,  // Desktop
  '2xl': 1536 // Large desktop
};

export const CRITICAL_SCREEN_SIZES = [
  { name: 'Small Mobile', width: 320, height: 568 },
  { name: 'iPhone SE', width: 375, height: 667 },
  { name: 'Standard Mobile', width: 393, height: 852 },
  { name: 'Large Mobile', width: 430, height: 932 },
  { name: 'Small Tablet', width: 768, height: 1024 },
  { name: 'Large Tablet', width: 1024, height: 1366 },
  { name: 'Desktop', width: 1440, height: 900 }
];

export interface TouchGesture {
  name: string;
  description: string;
  testFunction: string;
  minTouchTargets: number;
}

export const TOUCH_GESTURES: TouchGesture[] = [
  {
    name: 'tap',
    description: 'Single finger tap',
    testFunction: 'page.tap()',
    minTouchTargets: 44
  },
  {
    name: 'double-tap',
    description: 'Double finger tap',
    testFunction: 'page.dblclick()',
    minTouchTargets: 44
  },
  {
    name: 'long-press',
    description: 'Press and hold',
    testFunction: 'page.click({ delay: 1000 })',
    minTouchTargets: 44
  },
  {
    name: 'swipe-left',
    description: 'Horizontal swipe left',
    testFunction: 'page.dragAndDrop()',
    minTouchTargets: 44
  },
  {
    name: 'swipe-right',
    description: 'Horizontal swipe right', 
    testFunction: 'page.dragAndDrop()',
    minTouchTargets: 44
  },
  {
    name: 'swipe-up',
    description: 'Vertical swipe up',
    testFunction: 'page.dragAndDrop()',
    minTouchTargets: 44
  },
  {
    name: 'swipe-down',
    description: 'Vertical swipe down',
    testFunction: 'page.dragAndDrop()',
    minTouchTargets: 44
  },
  {
    name: 'pinch-zoom',
    description: 'Two-finger pinch to zoom',
    testFunction: 'page.touchscreen.tap()',
    minTouchTargets: 88
  },
  {
    name: 'scroll',
    description: 'Touch scroll',
    testFunction: 'page.mouse.wheel()',
    minTouchTargets: 44
  }
];

export const MOBILE_SPECIFIC_FEATURES = {
  camera: {
    permissions: ['camera'],
    testCases: ['spiritual-analysis-camera', 'palmistry-upload', 'profile-photo']
  },
  geolocation: {
    permissions: ['geolocation'],
    testCases: ['astrology-location', 'coach-finder', 'local-events']
  },
  notifications: {
    permissions: ['notifications'],
    testCases: ['match-alerts', 'message-notifications', 'reminder-notifications']
  },
  deviceMotion: {
    permissions: ['accelerometer', 'gyroscope'],
    testCases: ['shake-to-refresh', 'tilt-controls']
  },
  vibration: {
    permissions: ['vibrate'],
    testCases: ['haptic-feedback', 'notification-vibration']
  }
};

export interface MobileTestScenario {
  name: string;
  category: 'responsive' | 'performance' | 'accessibility' | 'gesture' | 'feature';
  devices: string[];
  description: string;
  priority: 'high' | 'medium' | 'low';
  testFunction: string;
}

export const MOBILE_TEST_SCENARIOS: MobileTestScenario[] = [
  {
    name: 'Navigation Menu Mobile Responsiveness',
    category: 'responsive',
    devices: ['iPhone 15', 'Samsung Galaxy S24 Ultra', 'iPad Air'],
    description: 'Test hamburger menu, collapsible navigation, and mobile-friendly menu items',
    priority: 'high',
    testFunction: 'testMobileNavigation'
  },
  {
    name: 'Touch Target Size Validation',
    category: 'accessibility',
    devices: ['iPhone SE', 'Samsung Galaxy A54'],
    description: 'Ensure all touch targets meet minimum 44px (iOS) / 48px (Android) requirements',
    priority: 'high',
    testFunction: 'testTouchTargetSizes'
  },
  {
    name: 'Form Input Mobile Optimization',
    category: 'responsive',
    devices: ['iPhone 15 Pro Max', 'Google Pixel 8 Pro'],
    description: 'Test virtual keyboard handling, input field focus, and form submission',
    priority: 'high',
    testFunction: 'testMobileFormInputs'
  },
  {
    name: 'Swipe Gesture Support',
    category: 'gesture',
    devices: ['iPhone 14 Pro', 'OnePlus 12'],
    description: 'Test swipe gestures for navigation, card dismissal, and content browsing',
    priority: 'medium',
    testFunction: 'testSwipeGestures'
  },
  {
    name: 'Mobile Performance Load Times',
    category: 'performance',
    devices: ['Samsung Galaxy A54', 'iPhone SE'],
    description: 'Test loading times and performance on lower-end mobile devices',
    priority: 'high',
    testFunction: 'testMobilePerformance'
  },
  {
    name: 'Camera Integration',
    category: 'feature',
    devices: ['iPhone 15 Pro Max', 'Samsung Galaxy S24 Ultra'],
    description: 'Test camera access for spiritual analysis and profile photos',
    priority: 'high',
    testFunction: 'testCameraIntegration'
  },
  {
    name: 'Offline Functionality',
    category: 'feature',
    devices: ['iPhone 15', 'Google Pixel 8 Pro'],
    description: 'Test PWA offline capabilities and cached content access',
    priority: 'medium',
    testFunction: 'testOfflineFunctionality'
  }
];