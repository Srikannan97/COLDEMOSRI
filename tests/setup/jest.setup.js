/**
 * Jest setup configuration for HeartConnect test suite
 * Configures testing environment, mocks, and global utilities
 */

import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';
import 'whatwg-fetch';

// Polyfills for Node.js environment
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock crypto for security tests
const mockCrypto = {
  getRandomValues: jest.fn((arr) => {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
    return arr;
  }),
  randomUUID: jest.fn(() => 'mock-uuid-' + Date.now()),
  subtle: {
    encrypt: jest.fn().mockResolvedValue(new ArrayBuffer(16)),
    decrypt: jest.fn().mockResolvedValue(new ArrayBuffer(16)),
    generateKey: jest.fn().mockResolvedValue({}),
    importKey: jest.fn().mockResolvedValue({}),
    exportKey: jest.fn().mockResolvedValue(new ArrayBuffer(16)),
    sign: jest.fn().mockResolvedValue(new ArrayBuffer(32)),
    verify: jest.fn().mockResolvedValue(true),
    digest: jest.fn().mockResolvedValue(new ArrayBuffer(32)),
  },
};

Object.defineProperty(global, 'crypto', {
  value: mockCrypto,
  writable: true,
});

// Mock IntersectionObserver for component lazy loading
global.IntersectionObserver = jest.fn().mockImplementation((callback) => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
  root: null,
  rootMargin: '',
  thresholds: [],
}));

// Mock ResizeObserver for responsive components
global.ResizeObserver = jest.fn().mockImplementation((callback) => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock PerformanceObserver for performance tests
global.PerformanceObserver = jest.fn().mockImplementation((callback) => ({
  observe: jest.fn(),
  disconnect: jest.fn(),
  takeRecords: jest.fn().mockReturnValue([]),
}));

// Mock performance.mark and performance.measure
Object.defineProperty(global.performance, 'mark', {
  value: jest.fn(),
  writable: true,
});

Object.defineProperty(global.performance, 'measure', {
  value: jest.fn(),
  writable: true,
});

Object.defineProperty(global.performance, 'getEntriesByName', {
  value: jest.fn().mockReturnValue([]),
  writable: true,
});

Object.defineProperty(global.performance, 'getEntriesByType', {
  value: jest.fn().mockReturnValue([]),
  writable: true,
});

// Mock requestAnimationFrame and cancelAnimationFrame
global.requestAnimationFrame = jest.fn((callback) => {
  return setTimeout(callback, 16); // ~60fps
});

global.cancelAnimationFrame = jest.fn((id) => {
  clearTimeout(id);
});

// Mock requestIdleCallback for performance optimizations
global.requestIdleCallback = jest.fn((callback) => {
  return setTimeout(() => callback({ didTimeout: false, timeRemaining: () => 50 }), 1);
});

global.cancelIdleCallback = jest.fn((id) => {
  clearTimeout(id);
});

// Mock Web APIs
global.matchMedia = jest.fn().mockImplementation((query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: jest.fn(), // deprecated
  removeListener: jest.fn(), // deprecated
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
}));

// Mock localStorage and sessionStorage
const createMockStorage = () => {
  let store = {};
  return {
    getItem: jest.fn((key) => store[key] || null),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn((key) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index) => Object.keys(store)[index] || null),
  };
};

Object.defineProperty(global, 'localStorage', {
  value: createMockStorage(),
  writable: true,
});

Object.defineProperty(global, 'sessionStorage', {
  value: createMockStorage(),
  writable: true,
});

// Mock URL and URLSearchParams
global.URL = jest.fn().mockImplementation((url) => ({
  href: url,
  origin: 'https://heartconnect.com',
  protocol: 'https:',
  hostname: 'heartconnect.com',
  port: '',
  pathname: '/',
  search: '',
  hash: '',
  searchParams: new URLSearchParams(),
}));

global.URLSearchParams = URLSearchParams;

// Mock Blob and File for file upload tests
global.Blob = jest.fn().mockImplementation((content, options) => ({
  size: content ? content[0].length : 0,
  type: options ? options.type : '',
  arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(8)),
  text: jest.fn().mockResolvedValue('mock text'),
  stream: jest.fn(),
}));

global.File = jest.fn().mockImplementation((content, name, options) => ({
  ...global.Blob(content, options),
  name: name,
  lastModified: Date.now(),
  webkitRelativePath: '',
}));

// Mock FileReader for file processing
global.FileReader = jest.fn().mockImplementation(() => ({
  readAsDataURL: jest.fn(),
  readAsText: jest.fn(),
  readAsArrayBuffer: jest.fn(),
  readAsBinaryString: jest.fn(),
  onload: null,
  onerror: null,
  onprogress: null,
  result: null,
  error: null,
  abort: jest.fn(),
}));

// Mock geolocation API
Object.defineProperty(global.navigator, 'geolocation', {
  value: {
    getCurrentPosition: jest.fn().mockImplementation((success, error) => {
      success({
        coords: {
          latitude: 40.7128,
          longitude: -74.0060,
          accuracy: 10,
        },
        timestamp: Date.now(),
      });
    }),
    watchPosition: jest.fn(),
    clearWatch: jest.fn(),
  },
  writable: true,
});

// Mock online/offline status
Object.defineProperty(global.navigator, 'onLine', {
  value: true,
  writable: true,
});

// Mock clipboard API
Object.defineProperty(global.navigator, 'clipboard', {
  value: {
    writeText: jest.fn().mockResolvedValue(undefined),
    readText: jest.fn().mockResolvedValue(''),
    write: jest.fn().mockResolvedValue(undefined),
    read: jest.fn().mockResolvedValue([]),
  },
  writable: true,
});

// Mock notification API
global.Notification = jest.fn().mockImplementation((title, options) => ({
  title,
  body: options?.body || '',
  icon: options?.icon || '',
  tag: options?.tag || '',
  close: jest.fn(),
  onclick: null,
  onshow: null,
  onerror: null,
  onclose: null,
}));

Object.defineProperty(Notification, 'permission', {
  value: 'granted',
  writable: true,
});

Notification.requestPermission = jest.fn().mockResolvedValue('granted');

// Mock Service Worker
Object.defineProperty(global.navigator, 'serviceWorker', {
  value: {
    register: jest.fn().mockResolvedValue({
      installing: null,
      waiting: null,
      active: {
        scriptURL: '/sw.js',
        state: 'activated',
      },
      scope: '/',
      update: jest.fn().mockResolvedValue(),
      unregister: jest.fn().mockResolvedValue(true),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }),
    ready: Promise.resolve({
      installing: null,
      waiting: null,
      active: {
        scriptURL: '/sw.js',
        state: 'activated',
      },
    }),
    controller: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  },
  writable: true,
});

// Mock Web Workers
global.Worker = jest.fn().mockImplementation((scriptURL) => ({
  postMessage: jest.fn(),
  terminate: jest.fn(),
  onmessage: null,
  onerror: null,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
}));

// Mock WebSocket for real-time testing
global.WebSocket = jest.fn().mockImplementation((url) => ({
  url,
  readyState: 1, // OPEN
  send: jest.fn(),
  close: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  onopen: null,
  onclose: null,
  onmessage: null,
  onerror: null,
  CONNECTING: 0,
  OPEN: 1,
  CLOSING: 2,
  CLOSED: 3,
}));

// Mock Canvas API for chart testing
global.HTMLCanvasElement.prototype.getContext = jest.fn().mockImplementation((contextType) => {
  if (contextType === '2d') {
    return {
      fillRect: jest.fn(),
      clearRect: jest.fn(),
      getImageData: jest.fn().mockReturnValue({
        data: new Uint8ClampedArray(4),
      }),
      putImageData: jest.fn(),
      createImageData: jest.fn().mockReturnValue({}),
      setTransform: jest.fn(),
      drawImage: jest.fn(),
      save: jest.fn(),
      fillText: jest.fn(),
      restore: jest.fn(),
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      lineTo: jest.fn(),
      closePath: jest.fn(),
      stroke: jest.fn(),
      translate: jest.fn(),
      scale: jest.fn(),
      rotate: jest.fn(),
      arc: jest.fn(),
      fill: jest.fn(),
      measureText: jest.fn().mockReturnValue({ width: 0 }),
      transform: jest.fn(),
      rect: jest.fn(),
      clip: jest.fn(),
    };
  }
  return null;
});

global.HTMLCanvasElement.prototype.toDataURL = jest.fn().mockReturnValue('data:image/png;base64,mock');
global.HTMLCanvasElement.prototype.getImageData = jest.fn();
global.HTMLCanvasElement.prototype.getBoundingClientRect = jest.fn().mockReturnValue({
  bottom: 0,
  height: 0,
  left: 0,
  right: 0,
  top: 0,
  width: 0,
  x: 0,
  y: 0,
});

// Mock scrollTo methods
global.scrollTo = jest.fn();
Element.prototype.scrollTo = jest.fn();
Element.prototype.scrollIntoView = jest.fn();

// Global error handler for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Mock for dynamic imports
global.__dynamic_import__ = jest.fn().mockResolvedValue({ default: () => null });

// Console override to suppress noise in tests (optional)
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  console.error = (...args) => {
    // Suppress specific warnings/errors that are expected in tests
    const message = args[0];
    if (
      typeof message === 'string' &&
      (message.includes('Warning: ReactDOM.render is no longer supported') ||
       message.includes('Warning: componentWillReceiveProps has been renamed') ||
       message.includes('validateDOMNesting'))
    ) {
      return;
    }
    originalConsoleError(...args);
  };

  console.warn = (...args) => {
    const message = args[0];
    if (
      typeof message === 'string' &&
      (message.includes('componentWillReceiveProps') ||
       message.includes('componentWillUpdate'))
    ) {
      return;
    }
    originalConsoleWarn(...args);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// Global test utilities
global.testUtils = {
  // Helper to wait for next tick
  nextTick: () => new Promise(resolve => setTimeout(resolve, 0)),
  
  // Helper to wait for specific time
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Helper to create mock component refs
  createMockRef: (value = null) => ({ current: value }),
  
  // Helper to trigger custom events
  triggerEvent: (element, eventType, eventInit = {}) => {
    const event = new Event(eventType, { bubbles: true, cancelable: true, ...eventInit });
    element.dispatchEvent(event);
    return event;
  },
  
  // Helper for testing async operations
  eventually: async (assertion, timeout = 5000, interval = 100) => {
    const startTime = Date.now();
    while (Date.now() - startTime < timeout) {
      try {
        await assertion();
        return;
      } catch (error) {
        await new Promise(resolve => setTimeout(resolve, interval));
      }
    }
    await assertion(); // Final attempt that will throw if it fails
  },
};

// Test environment configuration
const testConfig = {
  maxTestTimeout: 30000,
  defaultWaitTime: 1000,
  enableMockConsole: process.env.NODE_ENV === 'test',
  enableVerboseLogs: process.env.VERBOSE_TESTS === 'true',
};

global.testConfig = testConfig;