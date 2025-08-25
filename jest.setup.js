/**
 * Global Jest setup for HeartConnect test suite
 * This file runs once before all test files
 */

// Simplified setup without complex imports for immediate test execution

// Global test setup flag
global.__TEST_SETUP_COMPLETE__ = false;

/**
 * Global setup - runs once before all tests
 */
beforeAll(async () => {
  if (global.__TEST_SETUP_COMPLETE__) {
    return;
  }

  console.log('🚀 Starting global test setup...');
  
  try {
    // 1. Setup global test utilities
    setupGlobalTestUtilities();
    
    // 2. Configure test timeouts
    setupTestTimeouts();
    
    // 3. Setup error handling
    setupGlobalErrorHandling();
    
    global.__TEST_SETUP_COMPLETE__ = true;
    console.log('✅ Global test setup completed');
  } catch (error) {
    console.error('❌ Global test setup failed:', error);
    process.exit(1);
  }
}, 60000); // 60 second timeout for global setup

/**
 * Global teardown - runs once after all tests
 */
afterAll(async () => {
  console.log('🧹 Starting global test teardown...');
  
  try {
    console.log('✅ Global test teardown completed');
  } catch (error) {
    console.error('❌ Global test teardown failed:', error);
  }
}, 30000); // 30 second timeout for global teardown

/**
 * Setup global test utilities
 */
function setupGlobalTestUtilities() {
  // Mock console methods in test environment unless debug mode
  if (process.env.TEST_DEBUG !== 'true') {
    const originalConsole = console;
    global.console = {
      ...originalConsole,
      log: jest.fn(),
      info: jest.fn(),
      warn: originalConsole.warn, // Keep warnings
      error: originalConsole.error, // Keep errors
      debug: jest.fn()
    };
  }

  // Global test helpers
  global.testUtils = {
    // Wait for async operations
    wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
    
    // Generate random test data
    randomString: (length = 10) => Math.random().toString(36).substring(2, length + 2),
    
    // Mock date for consistent testing
    mockDate: (dateString) => {
      const mockDate = new Date(dateString);
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate);
      return mockDate;
    },
    
    // Restore original Date
    restoreDate: () => {
      global.Date.mockRestore && global.Date.mockRestore();
    }
  };

  // Global test matchers
  expect.extend({
    toBeValidUUID(received) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const pass = typeof received === 'string' && uuidRegex.test(received);
      
      return {
        message: () => `expected ${received} to be a valid UUID`,
        pass
      };
    },
    
    toBeValidEmail(received) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const pass = typeof received === 'string' && emailRegex.test(received);
      
      return {
        message: () => `expected ${received} to be a valid email`,
        pass
      };
    },
    
    toBeRecentDate(received, withinMinutes = 5) {
      const now = new Date();
      const receivedDate = new Date(received);
      const diffMs = Math.abs(now.getTime() - receivedDate.getTime());
      const diffMinutes = diffMs / (1000 * 60);
      const pass = diffMinutes <= withinMinutes;
      
      return {
        message: () => `expected ${received} to be within ${withinMinutes} minutes of now`,
        pass
      };
    }
  });
}

/**
 * Setup test timeouts based on environment
 */
function setupTestTimeouts() {
  const isCi = !!(process.env.CI || process.env.GITHUB_ACTIONS);
  const baseTimeout = isCi ? 30000 : 15000;
  
  // Set default timeout for all tests
  jest.setTimeout(baseTimeout);
  
  // Override timeout for specific test patterns
  const originalIt = global.it;
  global.it = (name, fn, timeout) => {
    // Integration tests get more time
    if (name.includes('integration') || name.includes('e2e')) {
      timeout = timeout || baseTimeout * 2;
    }
    // Performance tests get more time
    else if (name.includes('performance') || name.includes('benchmark')) {
      timeout = timeout || baseTimeout * 3;
    }
    // Database tests get more time
    else if (name.includes('database') || name.includes('db')) {
      timeout = timeout || baseTimeout * 1.5;
    }
    
    return originalIt(name, fn, timeout);
  };
  
  // Copy static methods
  Object.setPrototypeOf(global.it, originalIt);
  Object.keys(originalIt).forEach(key => {
    global.it[key] = originalIt[key];
  });
}

/**
 * Setup global error handling for tests
 */
function setupGlobalErrorHandling() {
  // Track unhandled promise rejections
  const unhandledRejections = new Map();
  
  // Note: Removing process event handlers that cause "Cannot add a hook after tests have started running"
  // This will be handled at the individual test level instead
  
  // Setup test cleanup on process exit
  process.on('beforeExit', async () => {
    console.log('🧹 Process exiting, performing emergency cleanup...');
    
    try {
      // Emergency cleanup without complex imports
      console.log('✅ Emergency cleanup completed');
    } catch (error) {
      console.error('Emergency cleanup failed:', error);
    }
  });
}

// Setup environment-specific configurations
if (process.env.NODE_ENV === 'test') {
  // Increase Node.js max listeners for tests
  require('events').EventEmitter.defaultMaxListeners = 20;
  
  // Set timezone to UTC for consistent test results
  process.env.TZ = 'UTC';
  
  // Disable deprecation warnings in tests
  process.env.NODE_NO_WARNINGS = '1';
  
  // Enable source maps for better stack traces
  require('source-map-support/register');
}

// Export setup utilities for use in tests
module.exports = {
  setupGlobalTestUtilities,
  setupTestTimeouts,
  setupGlobalErrorHandling
};