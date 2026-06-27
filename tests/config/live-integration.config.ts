/**
 * Live Integration Test Configuration
 * 
 * Configuration file specifically for live environment testing
 * with real Supabase calls and comprehensive settings.
 */

export interface LiveTestConfig {
  supabase: {
    url: string;
    anonKey: string;
    serviceKey: string;
  };
  environment: {
    name: string;
    isProduction: boolean;
    baseUrl: string;
  };
  timeouts: {
    short: number;
    medium: number;
    long: number;
    veryLong: number;
  };
  retry: {
    attempts: number;
    delay: number;
    backoff: 'linear' | 'exponential';
  };
  performance: {
    maxQueryTime: number;
    maxTestDuration: number;
    memoryLimitMB: number;
  };
  data: {
    cleanupOnStart: boolean;
    cleanupOnEnd: boolean;
    retainOnFailure: boolean;
    batchSize: number;
  };
  reporting: {
    generateDiagnostics: boolean;
    saveFailureScreenshots: boolean;
    logLevel: 'error' | 'warn' | 'info' | 'debug';
    outputPath: string;
  };
  features: {
    testRealtime: boolean;
    testStorage: boolean;
    testAuth: boolean;
    testFunctions: boolean;
    stressTest: boolean;
  };
}

// Live environment configuration
export const LIVE_TEST_CONFIG: LiveTestConfig = {
  supabase: {
    url: 'https://jfjxamnnmsleiozzuccj.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4',
    serviceKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDAxNTI1MSwiZXhwIjoyMDY5NTkxMjUxfQ.a00jgw3TFpCw1-vH4mmMxAM_Nfi01_iAENMg3YElG7w'
  },
  
  environment: {
    name: 'live-integration',
    isProduction: false, // This is a test environment
    baseUrl: 'https://connect.poojabharat.com'
  },
  
  timeouts: {
    short: 5000,      // 5 seconds for simple operations
    medium: 15000,    // 15 seconds for database operations
    long: 45000,      // 45 seconds for complex operations
    veryLong: 120000  // 2 minutes for end-to-end flows
  },
  
  retry: {
    attempts: 3,
    delay: 1000,
    backoff: 'exponential'
  },
  
  performance: {
    maxQueryTime: 5000,    // 5 seconds max per query
    maxTestDuration: 60000, // 1 minute max per test
    memoryLimitMB: 512     // 512MB memory limit
  },
  
  data: {
    cleanupOnStart: true,   // Clean up any existing test data
    cleanupOnEnd: true,     // Clean up after tests complete
    retainOnFailure: false, // Don't retain test data on failure for cleanup
    batchSize: 50          // Process cleanup in batches of 50
  },
  
  reporting: {
    generateDiagnostics: true,
    saveFailureScreenshots: true,
    logLevel: 'info',
    outputPath: './test-results/live-integration'
  },
  
  features: {
    testRealtime: true,
    testStorage: true,
    testAuth: true,
    testFunctions: true,
    stressTest: false // Enable for stress testing
  }
};

// Test data patterns
export const TEST_DATA_PATTERNS = {
  email: {
    domain: '@heartconnect.test',
    prefixes: ['e2e', 'integration', 'live', 'test', 'perf', 'stress']
  },
  pairCode: {
    prefixes: ['E2E_', 'TEST_', 'LIVE_', 'PERF_'],
    format: /^(E2E_|TEST_|LIVE_|PERF_)\d{13,}_[a-z0-9]{7}$/
  },
  content: {
    messagePattern: /^(Test message|E2E message|Integration test)/,
    assessmentPattern: /test|e2e|integration/i
  }
};

// Performance benchmarks
export const PERFORMANCE_BENCHMARKS = {
  database: {
    simpleQuery: { max: 1000, target: 500 },    // milliseconds
    complexQuery: { max: 3000, target: 1500 },
    bulkInsert: { max: 5000, target: 2500 },
    functionCall: { max: 2000, target: 1000 }
  },
  api: {
    authentication: { max: 2000, target: 1000 },
    dataRetrieval: { max: 3000, target: 1500 },
    dataInsertion: { max: 4000, target: 2000 }
  },
  realtime: {
    subscriptionSetup: { max: 5000, target: 2000 },
    messageDelivery: { max: 1000, target: 500 }
  }
};

// Error patterns to watch for
export const ERROR_PATTERNS = {
  critical: [
    /database.*connection.*failed/i,
    /authentication.*failed/i,
    /service.*unavailable/i,
    /internal.*server.*error/i
  ],
  performance: [
    /timeout/i,
    /slow.*query/i,
    /memory.*limit/i,
    /rate.*limit/i
  ],
  data: [
    /duplicate.*key/i,
    /foreign.*key.*violation/i,
    /constraint.*violation/i,
    /invalid.*uuid/i
  ]
};

// Test environment validation
export const validateLiveConfig = (): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Validate Supabase configuration
  if (!LIVE_TEST_CONFIG.supabase.url) {
    errors.push('Supabase URL is required');
  } else if (!LIVE_TEST_CONFIG.supabase.url.match(/^https:\/\/.+\.supabase\.co$/)) {
    errors.push('Supabase URL format is invalid');
  }
  
  if (!LIVE_TEST_CONFIG.supabase.anonKey) {
    errors.push('Supabase anonymous key is required');
  } else if (!LIVE_TEST_CONFIG.supabase.anonKey.match(/^eyJ/)) {
    errors.push('Supabase anonymous key format is invalid');
  }
  
  if (!LIVE_TEST_CONFIG.supabase.serviceKey) {
    errors.push('Supabase service key is required');
  } else if (!LIVE_TEST_CONFIG.supabase.serviceKey.match(/^eyJ/)) {
    errors.push('Supabase service key format is invalid');
  }
  
  // Validate timeout values
  const timeouts = LIVE_TEST_CONFIG.timeouts;
  if (timeouts.short >= timeouts.medium || 
      timeouts.medium >= timeouts.long || 
      timeouts.long >= timeouts.veryLong) {
    errors.push('Timeout values must be in ascending order');
  }
  
  // Validate performance limits
  if (LIVE_TEST_CONFIG.performance.maxQueryTime <= 0 ||
      LIVE_TEST_CONFIG.performance.maxTestDuration <= 0 ||
      LIVE_TEST_CONFIG.performance.memoryLimitMB <= 0) {
    errors.push('Performance limits must be positive values');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

// Utility functions for test configuration
export const getTimeout = (type: keyof LiveTestConfig['timeouts']): number => {
  return LIVE_TEST_CONFIG.timeouts[type];
};

export const shouldRunFeatureTest = (feature: keyof LiveTestConfig['features']): boolean => {
  return LIVE_TEST_CONFIG.features[feature];
};

export const getPerformanceBenchmark = (
  category: keyof typeof PERFORMANCE_BENCHMARKS,
  operation: string
): { max: number; target: number } | null => {
  const categoryBenchmarks = PERFORMANCE_BENCHMARKS[category] as any;
  return categoryBenchmarks[operation] || null;
};

export const isTestDataEmail = (email: string): boolean => {
  return email.includes(TEST_DATA_PATTERNS.email.domain) &&
    TEST_DATA_PATTERNS.email.prefixes.some(prefix => email.includes(prefix));
};

export const isTestPairCode = (pairCode: string): boolean => {
  return TEST_DATA_PATTERNS.pairCode.format.test(pairCode);
};

export const generateTestEmail = (prefix: string = 'test'): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return `${prefix}-${timestamp}-${random}${TEST_DATA_PATTERNS.email.domain}`;
};

export const generateTestPairCode = (prefix: string = 'TEST_'): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return `${prefix}${timestamp}_${random}`;
};

// Jest configuration for live integration tests
export const JEST_LIVE_CONFIG = {
  testTimeout: LIVE_TEST_CONFIG.timeouts.veryLong,
  maxConcurrency: 2, // Limit concurrency for live tests to avoid overwhelming the API
  verbose: true,
  setupFilesAfterEnv: [
    '<rootDir>/tests/config/live-integration.setup.ts'
  ],
  testMatch: [
    '<rootDir>/tests/integration/live-*.test.ts'
  ],
  globalTeardown: '<rootDir>/tests/config/live-integration.teardown.ts'
};

// Export default configuration
export default LIVE_TEST_CONFIG;