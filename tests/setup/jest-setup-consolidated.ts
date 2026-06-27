/**
 * Consolidated Jest Setup for HeartConnect
 * Unified setup for all test types with comprehensive mocking and utilities
 */

import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';
import { jest } from '@jest/globals';
import { cleanup } from '@testing-library/react';
import 'jest-environment-jsdom';

// Polyfills for Node.js environment
Object.assign(global, { TextDecoder, TextEncoder });

// Mock fetch globally
if (!global.fetch) {
  global.fetch = jest.fn() as jest.MockedFunction<typeof fetch>;
}

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock HTMLCanvasElement.getContext
HTMLCanvasElement.prototype.getContext = jest.fn().mockImplementation(() => ({
  fillRect: jest.fn(),
  clearRect: jest.fn(),
  getImageData: jest.fn(() => ({ data: new Array(4) })),
  putImageData: jest.fn(),
  createImageData: jest.fn(() => []),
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
  measureText: jest.fn(() => ({ width: 0 })),
  transform: jest.fn(),
  rect: jest.fn(),
  clip: jest.fn(),
}));

// Mock Chart.js
jest.mock('chart.js', () => ({
  Chart: jest.fn().mockImplementation(() => ({
    destroy: jest.fn(),
    update: jest.fn(),
    render: jest.fn(),
  })),
  registerables: [],
}));

// Mock react-chartjs-2
jest.mock('react-chartjs-2', () => ({
  Line: jest.fn().mockImplementation(({ data, options }) => (
    <div data-testid="line-chart" data-chart-data={JSON.stringify(data)} />
  )),
  Bar: jest.fn().mockImplementation(({ data, options }) => (
    <div data-testid="bar-chart" data-chart-data={JSON.stringify(data)} />
  )),
  Pie: jest.fn().mockImplementation(({ data, options }) => (
    <div data-testid="pie-chart" data-chart-data={JSON.stringify(data)} />
  )),
  Doughnut: jest.fn().mockImplementation(({ data, options }) => (
    <div data-testid="doughnut-chart" data-chart-data={JSON.stringify(data)} />
  )),
  Radar: jest.fn().mockImplementation(({ data, options }) => (
    <div data-testid="radar-chart" data-chart-data={JSON.stringify(data)} />
  )),
}));

// Mock Framer Motion
jest.mock('framer-motion', () => ({
  motion: {
    div: jest.fn().mockImplementation(({ children, ...props }) => (
      <div {...props}>{children}</div>
    )),
    span: jest.fn().mockImplementation(({ children, ...props }) => (
      <span {...props}>{children}</span>
    )),
    button: jest.fn().mockImplementation(({ children, ...props }) => (
      <button {...props}>{children}</button>
    )),
    section: jest.fn().mockImplementation(({ children, ...props }) => (
      <section {...props}>{children}</section>
    )),
  },
  AnimatePresence: jest.fn().mockImplementation(({ children }) => children),
  useAnimation: jest.fn(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    set: jest.fn(),
  })),
}));

// Mock React Router
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(() => jest.fn()),
  useLocation: jest.fn(() => ({ pathname: '/test' })),
  useParams: jest.fn(() => ({})),
  BrowserRouter: jest.fn().mockImplementation(({ children }) => children),
  Routes: jest.fn().mockImplementation(({ children }) => children),
  Route: jest.fn().mockImplementation(() => null),
  Link: jest.fn().mockImplementation(({ children, to, ...props }) => (
    <a href={to} {...props}>{children}</a>
  )),
}));

// Mock React Helmet Async
jest.mock('react-helmet-async', () => ({
  Helmet: jest.fn().mockImplementation(({ children }) => children),
  HelmetProvider: jest.fn().mockImplementation(({ children }) => children),
}));

// Mock Lucide React icons
jest.mock('lucide-react', () => {
  const MockIcon = jest.fn().mockImplementation(({ size, className, ...props }) => (
    <svg className={className} width={size} height={size} {...props} data-testid="mock-icon" />
  ));
  
  return {
    Heart: MockIcon,
    Users: MockIcon,
    MessageCircle: MockIcon,
    Shield: MockIcon,
    TrendingUp: MockIcon,
    Star: MockIcon,
    Settings: MockIcon,
    User: MockIcon,
    Mail: MockIcon,
    Phone: MockIcon,
    MapPin: MockIcon,
    Calendar: MockIcon,
    Camera: MockIcon,
    Upload: MockIcon,
    Download: MockIcon,
    Search: MockIcon,
    Filter: MockIcon,
    Sort: MockIcon,
    Menu: MockIcon,
    X: MockIcon,
    ChevronLeft: MockIcon,
    ChevronRight: MockIcon,
    ChevronUp: MockIcon,
    ChevronDown: MockIcon,
    Plus: MockIcon,
    Minus: MockIcon,
    Edit: MockIcon,
    Delete: MockIcon,
    Save: MockIcon,
    Cancel: MockIcon,
    Check: MockIcon,
    AlertTriangle: MockIcon,
    Info: MockIcon,
    HelpCircle: MockIcon,
    Eye: MockIcon,
    EyeOff: MockIcon,
    Lock: MockIcon,
    Unlock: MockIcon,
  };
});

// Mock environment variables
process.env.NODE_ENV = 'test';
process.env.REACT_APP_ENV = 'test';
process.env.VITE_APP_ENV = 'test';
process.env.VITE_SUPABASE_URL = 'https://test.supabase.co';
process.env.VITE_SUPABASE_ANON_KEY = 'test-anon-key';

// Global error handler for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.log('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Console warnings/errors suppression for cleaner test output
const originalConsoleWarn = console.warn;
const originalConsoleError = console.error;

console.warn = (...args) => {
  // Suppress React 18 StrictMode warnings in tests
  if (args[0]?.includes('Warning: ReactDOM.render is deprecated')) return;
  if (args[0]?.includes('Warning: componentWillReceiveProps')) return;
  if (args[0]?.includes('Warning: componentWillUpdate')) return;
  originalConsoleWarn.apply(console, args);
};

console.error = (...args) => {
  // Suppress specific known errors in tests
  if (args[0]?.includes('Error: Not implemented: HTMLCanvasElement.prototype.getContext')) return;
  if (args[0]?.includes('Error: Uncaught [TypeError: Cannot read properties of null')) return;
  originalConsoleError.apply(console, args);
};

// Test utilities
export const testUtils = {
  // Wait for async operations
  waitFor: async (ms: number = 0) => {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // Mock API response
  mockApiResponse: (data: any, status: number = 200) => {
    return Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      json: () => Promise.resolve(data),
      text: () => Promise.resolve(JSON.stringify(data)),
    });
  },

  // Create mock user
  createMockUser: (overrides: any = {}) => ({
    id: 'test-user-id',
    email: 'test@example.com',
    name: 'Test User',
    created_at: '2024-01-01T00:00:00.000Z',
    ...overrides,
  }),

  // Create mock error
  createMockError: (message: string = 'Test error', code?: string) => {
    const error = new Error(message);
    if (code) {
      (error as any).code = code;
    }
    return error;
  },

  // Flush promises
  flushPromises: () => {
    return new Promise(resolve => setImmediate(resolve));
  },
};

// Global test setup
beforeEach(() => {
  // Clear all mocks
  jest.clearAllMocks();
  
  // Reset DOM
  cleanup();
  
  // Clear localStorage and sessionStorage
  localStorage.clear();
  sessionStorage.clear();
  
  // Reset environment variables
  process.env.NODE_ENV = 'test';
});

// Global test teardown
afterEach(() => {
  // Cleanup after each test
  cleanup();
  
  // Restore console methods
  jest.restoreAllMocks();
});

// Global test suite teardown
afterAll(() => {
  // Restore original console methods
  console.warn = originalConsoleWarn;
  console.error = originalConsoleError;
});

// Export test utilities for use in tests
export { cleanup } from '@testing-library/react';
export * from '@testing-library/react';
export * from '@testing-library/user-event';
export { jest };
