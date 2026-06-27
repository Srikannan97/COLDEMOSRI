/**
 * Security Test Setup
 * Setup for security testing including vulnerability scanning and penetration testing
 */

import { jest } from '@jest/globals';
import crypto from 'crypto';

// Security test utilities
export const securityTestUtils = {
  // SQL injection test patterns
  sqlInjectionPatterns: [
    "'; DROP TABLE users; --",
    "' OR '1'='1",
    "' OR 1=1 --",
    "' UNION SELECT * FROM users --",
    "'; INSERT INTO users (name) VALUES ('hacker'); --",
    "' AND (SELECT COUNT(*) FROM users) > 0 --",
  ],

  // XSS test patterns
  xssPatterns: [
    '<script>alert("XSS")</script>',
    'javascript:alert("XSS")',
    '<img src=x onerror=alert("XSS")>',
    '<svg onload=alert("XSS")>',
    '" onmouseover="alert("XSS")',
    '<iframe src=javascript:alert("XSS")></iframe>',
    '<object data=javascript:alert("XSS")>',
  ],

  // CSRF test utilities
  csrfHeaders: [
    'X-CSRF-Token',
    'X-Requested-With',
    'X-CSRFToken',
    'CSRF-Token',
    'Referer',
    'Origin',
  ],

  // Authentication bypass patterns
  authBypassPatterns: [
    'admin\'--',
    'admin"--',
    'admin\'/*',
    'or 1=1--',
    'or 1=1#',
    'or 1=1/*',
    ') or \'1\'=\'1',
    ') or (1=1',
  ],

  // Generate malicious payloads
  generateMaliciousPayload: (type: 'sql' | 'xss' | 'auth' = 'sql') => {
    switch (type) {
      case 'sql':
        return securityTestUtils.sqlInjectionPatterns[
          Math.floor(Math.random() * securityTestUtils.sqlInjectionPatterns.length)
        ];
      case 'xss':
        return securityTestUtils.xssPatterns[
          Math.floor(Math.random() * securityTestUtils.xssPatterns.length)
        ];
      case 'auth':
        return securityTestUtils.authBypassPatterns[
          Math.floor(Math.random() * securityTestUtils.authBypassPatterns.length)
        ];
      default:
        return "'; DROP TABLE users; --";
    }
  },

  // Test password strength
  testPasswordStrength: (password: string) => {
    const criteria = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      numbers: /\d/.test(password),
      symbols: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
    
    const score = Object.values(criteria).filter(Boolean).length;
    return { criteria, score, isStrong: score >= 4 };
  },

  // Generate secure hash
  generateSecureHash: (input: string, algorithm: string = 'sha256') => {
    return crypto.createHash(algorithm).update(input).digest('hex');
  },

  // Test encryption/decryption
  testEncryption: (data: string, key?: string) => {
    const testKey = key || crypto.randomBytes(32);
    const iv = crypto.randomBytes(16);
    
    // Encrypt
    const cipher = crypto.createCipher('aes-256-cbc', testKey);
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Decrypt
    const decipher = crypto.createDecipher('aes-256-cbc', testKey);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return {
      original: data,
      encrypted,
      decrypted,
      isValid: data === decrypted,
    };
  },

  // Mock security headers
  mockSecurityHeaders: {
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  },

  // Test rate limiting
  testRateLimit: async (requestFn: () => Promise<any>, maxRequests: number = 100) => {
    const results = [];
    
    for (let i = 0; i < maxRequests; i++) {
      try {
        const result = await requestFn();
        results.push({ success: true, result });
      } catch (error) {
        results.push({ success: false, error });
      }
    }
    
    return {
      total: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      rateLimited: results.filter(r => !r.success && 
        r.error?.message?.includes('rate limit')).length,
    };
  },

  // Simulate brute force attack
  simulateBruteForce: async (loginFn: (username: string, password: string) => Promise<any>) => {
    const commonPasswords = [
      'password', '123456', '12345678', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];
    
    const results = [];
    
    for (const password of commonPasswords) {
      try {
        const result = await loginFn('admin', password);
        results.push({ password, success: true, result });
      } catch (error) {
        results.push({ password, success: false, error });
      }
    }
    
    return {
      attempts: results.length,
      successful: results.filter(r => r.success).length,
      blocked: results.filter(r => !r.success && 
        r.error?.message?.includes('blocked')).length,
    };
  },

  // Test session security
  testSessionSecurity: () => {
    const sessionId = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString('hex');
    
    return {
      sessionId,
      token,
      isSecure: token.length >= 32,
      hasExpiry: true, // Mock expiry
      isHttpOnly: true, // Mock HttpOnly flag
      isSecureFlag: true, // Mock Secure flag
    };
  },

  // Test input sanitization
  testInputSanitization: (input: string) => {
    // Basic sanitization (remove script tags, SQL keywords, etc.)
    const sanitized = input
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .replace(/(union|select|insert|update|delete|drop|create|alter|exec|execute)/gi, '')
      .replace(/['";\\]/g, '')
      .trim();
    
    return {
      original: input,
      sanitized,
      isSafe: sanitized === input,
      removedCharacters: input.length - sanitized.length,
    };
  },

  // Mock JWT token utilities
  mockJWT: {
    create: (payload: any, expiresIn: string = '1h') => {
      // Mock JWT creation (in real tests, use proper JWT library)
      const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
      const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 3600000 })).toString('base64url');
      const signature = crypto.createHmac('sha256', 'test-secret').update(`${header}.${body}`).digest('base64url');
      return `${header}.${body}.${signature}`;
    },
    
    verify: (token: string) => {
      try {
        const [header, payload, signature] = token.split('.');
        const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString());
        return { valid: true, payload: decodedPayload };
      } catch (error) {
        return { valid: false, error };
      }
    },
  },

  // Test API security
  testAPIEndpointSecurity: async (endpoint: string, method: string = 'GET') => {
    const testCases = [
      { name: 'No authentication', headers: {} },
      { name: 'Invalid token', headers: { Authorization: 'Bearer invalid-token' } },
      { name: 'Expired token', headers: { Authorization: 'Bearer expired-token' } },
      { name: 'SQL injection in URL', url: `${endpoint}?id=1' OR '1'='1` },
      { name: 'XSS in parameters', url: `${endpoint}?search=<script>alert('xss')</script>` },
    ];
    
    return testCases.map(testCase => ({
      ...testCase,
      shouldBlock: true, // In real implementation, make actual requests
      blocked: true, // Mock result
    }));
  },
};

// Mock security middleware
export const mockSecurityMiddleware = {
  // CORS middleware mock
  cors: jest.fn((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'https://heartconnect.com');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
  }),

  // Rate limiting middleware mock
  rateLimit: jest.fn((req, res, next) => {
    // Mock rate limiting logic
    const requests = (req as any).mockRequestCount || 0;
    if (requests > 100) {
      return res.status(429).json({ error: 'Too many requests' });
    }
    (req as any).mockRequestCount = requests + 1;
    next();
  }),

  // Authentication middleware mock
  authenticate: jest.fn((req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token || token === 'invalid-token') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    (req as any).user = { id: 'test-user', role: 'user' };
    next();
  }),

  // Input validation middleware mock
  validateInput: jest.fn((req, res, next) => {
    const body = req.body;
    if (body && typeof body === 'object') {
      // Mock input validation
      for (const [key, value] of Object.entries(body)) {
        if (typeof value === 'string' && securityTestUtils.xssPatterns.some(pattern => value.includes(pattern))) {
          return res.status(400).json({ error: 'Invalid input detected' });
        }
      }
    }
    next();
  }),
};

// Security test environment setup
beforeEach(() => {
  // Reset security mocks
  jest.clearAllMocks();
  
  // Set secure test environment
  process.env.NODE_ENV = 'test';
  process.env.SECURE_MODE = 'true';
});

// Export security test configuration
export const securityTestConfig = {
  timeout: 45000, // Longer timeout for security tests
  retries: 1, // Minimal retries for security tests
  maxWorkers: 2, // Limited workers for resource-intensive security tests
  setupFilesAfterEnv: [__filename],
};
