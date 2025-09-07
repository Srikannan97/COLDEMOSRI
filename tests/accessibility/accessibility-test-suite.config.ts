/**
 * Accessibility Test Suite Configuration
 * Centralized configuration for all accessibility testing tools and standards
 */

export interface AccessibilityTestConfig {
  wcag: {
    levels: Array<'A' | 'AA' | 'AAA'>;
    version: '2.0' | '2.1' | '2.2';
    includeExperimentalRules: boolean;
  };
  tools: {
    axeCore: {
      enabled: boolean;
      tags: string[];
      rules: Record<string, any>;
      timeout: number;
    };
    pa11y: {
      enabled: boolean;
      standard: string;
      timeout: number;
      wait: number;
      chromeLaunchConfig: any;
    };
    playwright: {
      enabled: boolean;
      includeAccessibilityTree: boolean;
    };
  };
  testing: {
    pages: Array<{
      path: string;
      name: string;
      priority: 'high' | 'medium' | 'low';
      viewport?: { width: number; height: number };
    }>;
    components: Array<{
      selector: string;
      name: string;
      testCases: string[];
    }>;
    skipRules: string[];
    customRules: Array<{
      id: string;
      description: string;
      evaluate: string;
    }>;
  };
  reporting: {
    formats: Array<'json' | 'html' | 'csv'>;
    includeScreenshots: boolean;
    includeBaseline: boolean;
    outputDirectory: string;
  };
  ci: {
    failOnViolations: boolean;
    maxCriticalViolations: number;
    maxTotalViolations: number;
    generateArtifacts: boolean;
  };
  screenReaders: {
    simulate: boolean;
    testWith: Array<'nvda' | 'jaws' | 'voiceover' | 'talkback'>;
  };
  mobile: {
    testTouchTargets: boolean;
    minTouchTargetSize: number;
    testGestures: boolean;
    testViewports: Array<{ width: number; height: number; name: string }>;
  };
}

export const accessibilityTestConfig: AccessibilityTestConfig = {
  wcag: {
    levels: ['A', 'AA', 'AAA'],
    version: '2.1',
    includeExperimentalRules: false
  },
  
  tools: {
    axeCore: {
      enabled: true,
      tags: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'],
      rules: {
        // Enable all rules by default
        'color-contrast': { enabled: true },
        'landmark-one-main': { enabled: true },
        'page-has-heading-one': { enabled: true },
        'region': { enabled: true },
        'skip-link': { enabled: true },
        'focus-order-semantics': { enabled: true },
        'aria-valid-attr-value': { enabled: true },
        'aria-valid-attr': { enabled: true },
        'aria-required-attr': { enabled: true },
        
        // HeartConnect-specific customizations
        'image-alt': { 
          enabled: true,
          options: {
            // Allow decorative images for spiritual content
            allowDecorative: true
          }
        },
        
        // Temporarily disable for custom themes
        'color-contrast-enhanced': { enabled: false },
        
        // Custom rules for spiritual content
        'spiritual-content-alt': {
          enabled: true,
          tags: ['custom', 'spiritual'],
          description: 'Ensures spiritual analysis images have meaningful alt text'
        }
      },
      timeout: 30000
    },
    
    pa11y: {
      enabled: true,
      standard: 'WCAG21AA',
      timeout: 30000,
      wait: 1000,
      chromeLaunchConfig: {
        ignoreHTTPSErrors: true,
        args: ['--disable-dev-shm-usage', '--no-sandbox']
      }
    },
    
    playwright: {
      enabled: true,
      includeAccessibilityTree: true
    }
  },
  
  testing: {
    pages: [
      // High priority pages
      { path: '/', name: 'Home', priority: 'high' },
      { path: '/dashboard', name: 'Dashboard', priority: 'high' },
      { path: '/register', name: 'Registration', priority: 'high' },
      { path: '/login', name: 'Login', priority: 'high' },
      { path: '/profile', name: 'Profile', priority: 'high' },
      
      // Medium priority pages
      { path: '/compatibility', name: 'Compatibility', priority: 'medium' },
      { path: '/spiritual-analysis', name: 'Spiritual Analysis', priority: 'medium' },
      { path: '/coaching', name: 'Coaching', priority: 'medium' },
      { path: '/messaging', name: 'Messaging', priority: 'medium' },
      
      // Low priority pages
      { path: '/community', name: 'Community', priority: 'low' },
      { path: '/privacy-settings', name: 'Privacy Settings', priority: 'low' },
      { path: '/help', name: 'Help', priority: 'low' },
      
      // Mobile-specific testing
      { 
        path: '/dashboard', 
        name: 'Dashboard Mobile', 
        priority: 'high',
        viewport: { width: 375, height: 667 }
      },
      { 
        path: '/messaging', 
        name: 'Messaging Mobile', 
        priority: 'medium',
        viewport: { width: 375, height: 667 }
      }
    ],
    
    components: [
      {
        selector: '[data-testid="compatibility-results"]',
        name: 'Compatibility Results',
        testCases: ['keyboard navigation', 'screen reader', 'color contrast']
      },
      {
        selector: '[data-testid="spiritual-analysis"]',
        name: 'Spiritual Analysis Interface',
        testCases: ['form labels', 'image alt text', 'file upload accessibility']
      },
      {
        selector: '[data-testid="messaging-interface"]',
        name: 'Messaging Interface',
        testCases: ['live regions', 'keyboard shortcuts', 'touch targets']
      },
      {
        selector: '[role="navigation"]',
        name: 'Navigation',
        testCases: ['landmark roles', 'skip links', 'mobile menu']
      },
      {
        selector: 'form',
        name: 'Forms',
        testCases: ['form validation', 'error messages', 'required fields']
      },
      {
        selector: '[role="dialog"]',
        name: 'Modal Dialogs',
        testCases: ['focus trapping', 'keyboard escape', 'aria properties']
      }
    ],
    
    skipRules: [
      // Rules to skip temporarily during development
      // 'color-contrast' // Uncomment during theme development
    ],
    
    customRules: [
      {
        id: 'heartconnect-spiritual-alt',
        description: 'Ensures spiritual content images have meaningful descriptions',
        evaluate: `
          function(node, options) {
            if (node.src && (node.src.includes('palm') || 
                           node.src.includes('chakra') || 
                           node.src.includes('aura') ||
                           node.alt.includes('spiritual'))) {
              const alt = node.getAttribute('alt') || '';
              if (alt.length < 10 && !node.getAttribute('aria-describedby')) {
                return false;
              }
            }
            return true;
          }
        `
      },
      
      {
        id: 'heartconnect-compatibility-charts',
        description: 'Ensures compatibility charts have data tables or descriptions',
        evaluate: `
          function(node, options) {
            if (node.className && node.className.includes('chart')) {
              const hasDescription = node.getAttribute('aria-describedby') ||
                                   node.getAttribute('aria-label') ||
                                   node.querySelector('table');
              return !!hasDescription;
            }
            return true;
          }
        `
      }
    ]
  },
  
  reporting: {
    formats: ['json', 'html'],
    includeScreenshots: true,
    includeBaseline: true,
    outputDirectory: './accessibility-reports'
  },
  
  ci: {
    failOnViolations: true,
    maxCriticalViolations: 0,
    maxTotalViolations: 5,
    generateArtifacts: true
  },
  
  screenReaders: {
    simulate: true,
    testWith: ['nvda', 'jaws', 'voiceover', 'talkback']
  },
  
  mobile: {
    testTouchTargets: true,
    minTouchTargetSize: 44,
    testGestures: true,
    testViewports: [
      { width: 320, height: 568, name: 'iPhone SE' },
      { width: 375, height: 667, name: 'iPhone 8' },
      { width: 375, height: 812, name: 'iPhone X' },
      { width: 414, height: 896, name: 'iPhone 11' },
      { width: 360, height: 640, name: 'Android Small' },
      { width: 412, height: 732, name: 'Android Large' },
      { width: 768, height: 1024, name: 'iPad' },
      { width: 1024, height: 1366, name: 'iPad Pro' }
    ]
  }
};

/**
 * Test suite execution configuration
 */
export interface TestSuiteExecution {
  runParallel: boolean;
  maxConcurrency: number;
  retryCount: number;
  timeoutMultiplier: number;
  environmentChecks: boolean;
}

export const testSuiteExecution: TestSuiteExecution = {
  runParallel: true,
  maxConcurrency: 3,
  retryCount: 2,
  timeoutMultiplier: 1.5,
  environmentChecks: true
};

/**
 * HeartConnect-specific accessibility requirements
 */
export const heartConnectAccessibilityRequirements = {
  spiritualContent: {
    // Images related to spiritual analysis need detailed descriptions
    spiritualImages: {
      requireDetailedAlt: true,
      minAltTextLength: 20,
      requireAriaDescribedBy: true
    },
    
    // Compatibility charts must be accessible
    compatibilityCharts: {
      requireDataTable: true,
      requireTextAlternative: true,
      supportScreenReaderNavigation: true
    },
    
    // Spiritual terminology should be explained
    terminology: {
      provideGlossary: true,
      useAriaDescribedBy: true,
      includeTooltips: false // Prefer aria-describedby over tooltips
    }
  },
  
  coaching: {
    // Video/audio content accessibility
    mediaContent: {
      requireCaptions: true,
      requireTranscripts: true,
      supportKeyboardControls: true
    },
    
    // Scheduling interfaces
    scheduling: {
      announceAvailability: true,
      supportKeyboardSelection: true,
      provideClearInstructions: true
    }
  },
  
  messaging: {
    // Real-time messaging accessibility
    realTimeUpdates: {
      useLiveRegions: true,
      announceNewMessages: true,
      supportKeyboardShortcuts: true
    },
    
    // Anonymous messaging
    anonymousFeatures: {
      clearPrivacyIndications: true,
      accessiblePrivacyControls: true
    }
  },
  
  community: {
    // Forum accessibility
    forums: {
      supportKeyboardNavigation: true,
      provideThreadStructure: true,
      announceUnreadContent: true
    }
  }
};

/**
 * Accessibility test priorities for different user groups
 */
export const accessibilityPriorities = {
  visualImpairments: {
    priority: 'critical',
    focus: ['screen reader compatibility', 'keyboard navigation', 'alt text quality'],
    testWith: ['nvda', 'jaws', 'voiceover']
  },
  
  motorImpairments: {
    priority: 'high',
    focus: ['keyboard navigation', 'touch target sizes', 'timing controls'],
    testWith: ['keyboard only', 'voice control', 'switch navigation']
  },
  
  cognitiveImpairments: {
    priority: 'high',
    focus: ['clear instructions', 'error prevention', 'consistent navigation'],
    testWith: ['simplified interfaces', 'clear language', 'reduced cognitive load']
  },
  
  hearingImpairments: {
    priority: 'medium',
    focus: ['captions', 'transcripts', 'visual indicators'],
    testWith: ['visual alerts', 'text alternatives for audio']
  }
};

export default accessibilityTestConfig;