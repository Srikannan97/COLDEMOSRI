/**
 * Mobile Testing Global Setup
 * Prepares the testing environment for comprehensive mobile testing
 */

import { FullConfig } from '@playwright/test';
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { allDevices, networkConditions } from './mobile-device-config';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Setting up HeartConnect Mobile Testing Environment');
  
  // Create test result directories
  const testResultsDir = join(process.cwd(), 'test-results');
  const mobileResultsDir = join(testResultsDir, 'mobile-reports');
  
  [testResultsDir, mobileResultsDir].forEach(dir => {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  });
  
  // Generate test configuration report
  const testConfig = {
    timestamp: new Date().toISOString(),
    environment: {
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch,
      ci: !!process.env.CI
    },
    devices: {
      total: Object.keys(allDevices).length,
      ios: Object.keys(allDevices).filter(name => name.includes('iPhone') || name.includes('iPad')).length,
      android: Object.keys(allDevices).filter(name => name.includes('Samsung') || name.includes('Pixel')).length,
      tablets: Object.keys(allDevices).filter(name => name.includes('iPad') || name.includes('Tab')).length
    },
    testProjects: {
      total: config.projects.length,
      byType: config.projects.reduce((acc, project) => {
        const testType = project.metadata?.testType || 'general';
        acc[testType] = (acc[testType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    },
    networkConditions: Object.keys(networkConditions),
    features: {
      accessibility: true,
      performance: true,
      security: true,
      pwa: true,
      compatibility: true
    }
  };
  
  const configPath = join(mobileResultsDir, 'test-environment-config.json');
  writeFileSync(configPath, JSON.stringify(testConfig, null, 2));
  
  console.log('📊 Test Environment Configuration:');
  console.log(`   - Devices: ${testConfig.devices.total} (iOS: ${testConfig.devices.ios}, Android: ${testConfig.devices.android}, Tablets: ${testConfig.devices.tablets})`);
  console.log(`   - Projects: ${testConfig.testProjects.total}`);
  console.log(`   - Network Conditions: ${testConfig.networkConditions.join(', ')}`);
  
  // Validate test environment
  await validateTestEnvironment();
  
  // Setup performance monitoring
  await setupPerformanceMonitoring();
  
  // Initialize accessibility testing tools
  await initializeAccessibilityTools();
  
  console.log('✅ Mobile testing environment setup complete');
}

async function validateTestEnvironment() {
  console.log('🔍 Validating test environment...');
  
  const validations = [];
  
  // Check Node.js version
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
  if (majorVersion >= 16) {
    validations.push({ check: 'Node.js version', status: 'pass', value: nodeVersion });
  } else {
    validations.push({ check: 'Node.js version', status: 'fail', value: nodeVersion, message: 'Node.js 16+ required' });
  }
  
  // Check available memory
  const memoryUsage = process.memoryUsage();
  const memoryMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
  validations.push({ check: 'Memory usage', status: 'info', value: `${memoryMB}MB` });
  
  // Check CI environment
  const isCI = !!process.env.CI;
  validations.push({ check: 'CI Environment', status: 'info', value: isCI ? 'Yes' : 'No' });
  
  // Check test server availability (if not in CI)
  if (!isCI) {
    try {
      const response = await fetch('http://localhost:3000/health');
      if (response.ok) {
        validations.push({ check: 'Test server', status: 'pass', value: 'Available' });
      } else {
        validations.push({ check: 'Test server', status: 'warn', value: 'Unreachable', message: 'Server may not be running' });
      }
    } catch (error) {
      validations.push({ check: 'Test server', status: 'warn', value: 'Unreachable', message: 'Will start during tests' });
    }
  }
  
  // Log validation results
  validations.forEach(validation => {
    const icon = { pass: '✅', fail: '❌', warn: '⚠️', info: 'ℹ️' }[validation.status];
    console.log(`   ${icon} ${validation.check}: ${validation.value}`);
    if (validation.message) {
      console.log(`      ${validation.message}`);
    }
  });
  
  const failedValidations = validations.filter(v => v.status === 'fail');
  if (failedValidations.length > 0) {
    throw new Error(`Environment validation failed: ${failedValidations.map(v => v.check).join(', ')}`);
  }
}

async function setupPerformanceMonitoring() {
  console.log('📊 Setting up performance monitoring...');
  
  // Create performance monitoring configuration
  const performanceConfig = {
    metrics: {
      memory: {
        enabled: true,
        thresholds: {
          warning: 100, // MB
          critical: 200 // MB
        }
      },
      timing: {
        enabled: true,
        thresholds: {
          loadTime: 5000, // ms
          renderTime: 1000, // ms
          interactionTime: 100 // ms
        }
      },
      network: {
        enabled: true,
        thresholds: {
          totalSize: 5 * 1024 * 1024, // 5MB
          requestCount: 50
        }
      }
    },
    reporting: {
      realTime: true,
      aggregation: 'test-suite',
      export: ['json', 'csv']
    }
  };
  
  const performanceConfigPath = join(process.cwd(), 'test-results', 'mobile-reports', 'performance-config.json');
  writeFileSync(performanceConfigPath, JSON.stringify(performanceConfig, null, 2));
  
  // Initialize performance tracking
  global.mobileTestPerformance = {
    startTime: Date.now(),
    testMetrics: [],
    deviceMetrics: {}
  };
}

async function initializeAccessibilityTools() {
  console.log('♿ Initializing accessibility testing tools...');
  
  // Create accessibility testing configuration
  const accessibilityConfig = {
    standards: ['WCAG 2.1 AA', 'Section 508', 'Mobile Accessibility'],
    testTypes: {
      touchTargets: {
        enabled: true,
        minimumSize: 44, // px
        recommendedSize: 48 // px
      },
      colorContrast: {
        enabled: true,
        minimumRatio: 4.5, // WCAG AA
        largeTextRatio: 3.0
      },
      screenReader: {
        enabled: true,
        simulateVoiceOver: true,
        simulateTalkBack: true
      },
      keyboardNavigation: {
        enabled: true,
        testTabOrder: true,
        testFocusIndicators: true
      }
    },
    devices: {
      ios: {
        assistiveTechnology: ['VoiceOver', 'Switch Control', 'Voice Control'],
        gestures: ['tap', 'swipe', 'pinch', 'rotate']
      },
      android: {
        assistiveTechnology: ['TalkBack', 'Select to Speak', 'Live Caption'],
        gestures: ['tap', 'swipe', 'pinch', 'double-tap']
      }
    }
  };
  
  const accessibilityConfigPath = join(process.cwd(), 'test-results', 'mobile-reports', 'accessibility-config.json');
  writeFileSync(accessibilityConfigPath, JSON.stringify(accessibilityConfig, null, 2));
  
  // Initialize accessibility tracking
  global.mobileTestAccessibility = {
    violations: [],
    complianceScores: {},
    deviceAccessibility: {}
  };
}

// Setup test result tracking
global.mobileTestResults = {
  startTime: Date.now(),
  tests: [],
  devices: {},
  categories: {},
  metrics: {
    performance: [],
    accessibility: [],
    security: [],
    usability: []
  }
};

// Add test environment information to global
global.mobileTestEnvironment = {
  platform: process.platform,
  nodeVersion: process.version,
  ci: !!process.env.CI,
  testStartTime: Date.now(),
  deviceCount: Object.keys(allDevices).length,
  networkConditions: Object.keys(networkConditions)
};

export default globalSetup;