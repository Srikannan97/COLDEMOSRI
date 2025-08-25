/**
 * Jest Test Setup Configuration
 * Global setup for all test suites
 */

import { beforeAll, afterAll, beforeEach, afterEach, expect } from '@jest/globals';

// Extend Jest matchers
expect.extend({
  toBeOneOf(received: any, expected: any[]) {
    const pass = expected.includes(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be one of ${expected.join(', ')}`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be one of ${expected.join(', ')}`,
        pass: false,
      };
    }
  },
  
  toBeWithinRange(received: number, floor: number, ceiling: number) {
    const pass = received >= floor && received <= ceiling;
    if (pass) {
      return {
        message: () => `expected ${received} not to be within range ${floor} - ${ceiling}`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be within range ${floor} - ${ceiling}`,
        pass: false,
      };
    }
  },
  
  toBeValidUUID(received: string) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const pass = uuidRegex.test(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid UUID`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid UUID`,
        pass: false,
      };
    }
  },
  
  toBeValidTimestamp(received: any) {
    const date = new Date(received);
    const pass = date instanceof Date && !isNaN(date.getTime());
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid timestamp`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid timestamp`,
        pass: false,
      };
    }
  },
  
  toBeEncrypted(received: string) {
    // Simple check for encrypted content (base64 pattern)
    const encryptedPattern = /^[A-Za-z0-9+/]*={0,2}$/;
    const pass = encryptedPattern.test(received) && received.length > 10;
    if (pass) {
      return {
        message: () => `expected ${received} not to be encrypted`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be encrypted`,
        pass: false,
      };
    }
  }
});

// Global test environment setup
beforeAll(async () => {
  console.log('🚀 Starting HeartConnect Anonymous Messaging Test Suite');
  console.log('📊 Test Environment:', process.env.NODE_ENV || 'test');
  
  // Set test timeouts
  jest.setTimeout(30000);
  
  // Mock environment variables
  process.env.NODE_ENV = 'test';
  process.env.SUPABASE_URL = 'https://test-supabase-url.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'test-supabase-key';
  
  // Global performance mark
  if (typeof performance !== 'undefined') {
    performance.mark('test-suite-start');
  }
});

afterAll(async () => {
  console.log('✅ HeartConnect Anonymous Messaging Test Suite Complete');
  
  // Performance measurement
  if (typeof performance !== 'undefined') {
    performance.mark('test-suite-end');
    performance.measure('test-suite-duration', 'test-suite-start', 'test-suite-end');
    
    const measure = performance.getEntriesByName('test-suite-duration')[0];
    console.log(`⏱️  Total test suite duration: ${Math.round(measure.duration)}ms`);
  }
  
  // Cleanup global resources
  await cleanupGlobalResources();
});

beforeEach(() => {
  // Clear all timers before each test
  jest.clearAllTimers();
  
  // Reset module registry
  jest.resetModules();
  
  // Clear console logs for clean output
  if (process.env.CLEAR_CONSOLE === 'true') {
    console.clear();
  }
});

afterEach(() => {
  // Cleanup any remaining timers
  jest.clearAllTimers();
  
  // Force garbage collection if available
  if (global.gc) {
    global.gc();
  }
});

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  throw reason;
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  throw error;
});

// Helper functions
async function cleanupGlobalResources(): Promise<void> {
  // Close any open database connections
  try {
    // Mock cleanup - replace with actual cleanup logic
    console.log('🧹 Cleaning up global resources...');
  } catch (error) {
    console.warn('⚠️  Warning: Failed to cleanup some resources:', error.message);
  }
}

// Mock global objects for testing
global.fetch = jest.fn();
global.WebSocket = jest.fn();
global.localStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn()
};

global.sessionStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn()
};

// Mock performance if not available
if (typeof performance === 'undefined') {
  global.performance = {
    now: jest.fn(() => Date.now()),
    mark: jest.fn(),
    measure: jest.fn(),
    getEntriesByName: jest.fn(() => [{ duration: 0 }])
  };
}

// Mock crypto for Node.js environments
if (typeof crypto === 'undefined') {
  const nodeCrypto = require('crypto');
  global.crypto = {
    randomUUID: () => nodeCrypto.randomUUID(),
    getRandomValues: (array: any) => nodeCrypto.randomFillSync(array),
    subtle: nodeCrypto.webcrypto?.subtle
  };
}

export {};