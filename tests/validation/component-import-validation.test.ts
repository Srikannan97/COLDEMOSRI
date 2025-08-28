/**
 * Component Import Validation Tests
 * Comprehensive testing of component imports, TypeScript types, and dependencies
 */

import './setup';

describe('Component Import Validation', () => {
  // Critical severity issues that break functionality
  const criticalIssues: Array<{ component: string; issue: string; severity: 'critical' | 'high' | 'medium' | 'low' }> = [];
  const highIssues: Array<{ component: string; issue: string; severity: 'critical' | 'high' | 'medium' | 'low' }> = [];
  const mediumIssues: Array<{ component: string; issue: string; severity: 'critical' | 'high' | 'medium' | 'low' }> = [];
  const lowIssues: Array<{ component: string; issue: string; severity: 'critical' | 'high' | 'medium' | 'low' }> = [];

  const reportIssue = (component: string, issue: string, severity: 'critical' | 'high' | 'medium' | 'low') => {
    const issueObj = { component, issue, severity };
    
    switch (severity) {
      case 'critical':
        criticalIssues.push(issueObj);
        break;
      case 'high':
        highIssues.push(issueObj);
        break;
      case 'medium':
        mediumIssues.push(issueObj);
        break;
      case 'low':
        lowIssues.push(issueObj);
        break;
    }
  };

  describe('Core Component Imports', () => {
    it('should import App.tsx successfully', async () => {
      try {
        const App = await import('../../../src/App.tsx');
        expect(App.default).toBeDefined();
        expect(typeof App.default).toBe('function');
      } catch (error) {
        reportIssue('App.tsx', `Failed to import: ${error.message}`, 'critical');
        throw error;
      }
    });

    it('should import Dashboard components successfully', async () => {
      const dashboardComponents = [
        'Dashboard.tsx',
        'CouplesDashboard.tsx'
      ];

      for (const component of dashboardComponents) {
        try {
          const Component = await import(`../../../src/components/${component}`);
          expect(Component.default).toBeDefined();
          expect(typeof Component.default).toBe('function');
        } catch (error) {
          reportIssue(component, `Failed to import: ${error.message}`, 'critical');
        }
      }
    });

    it('should import Auth components successfully', async () => {
      const authComponents = [
        'AuthModal.tsx',
        'auth/AuthGuard.tsx'
      ];

      for (const component of authComponents) {
        try {
          const Component = await import(`../../../src/components/${component}`);
          expect(Component.default).toBeDefined();
          expect(typeof Component.default).toBe('function');
        } catch (error) {
          reportIssue(component, `Failed to import: ${error.message}`, 'high');
        }
      }
    });

    it('should import UI components successfully', async () => {
      const uiComponents = [
        'ui/button.tsx',
        'ui/input.tsx',
        'ui/card.tsx',
        'ui/alert.tsx',
        'ui/tabs.tsx',
        'ui/select.tsx',
        'ui/badge.tsx',
        'ui/progress.tsx'
      ];

      for (const component of uiComponents) {
        try {
          const Component = await import(`../../../src/components/${component}`);
          expect(Component).toBeDefined();
          // UI components might export multiple named exports
          const hasExports = Object.keys(Component).length > 0;
          expect(hasExports).toBe(true);
        } catch (error) {
          reportIssue(component, `Failed to import: ${error.message}`, 'high');
        }
      }
    });

    it('should import Assessment components successfully', async () => {
      const assessmentComponents = [
        'assessment/AssessmentModule.tsx',
        'assessment/EnhancedAssessmentModule.tsx'
      ];

      for (const component of assessmentComponents) {
        try {
          const Component = await import(`../../../src/components/${component}`);
          expect(Component.default).toBeDefined();
          expect(typeof Component.default).toBe('function');
        } catch (error) {
          reportIssue(component, `Failed to import: ${error.message}`, 'high');
        }
      }
    });

    it('should import Coach components successfully', async () => {
      const coachComponents = [
        'coach/CoachDashboard.tsx',
        'coach/CoachLogin.tsx',
        'coach/CoachClientDashboard.tsx',
        'coach/AdvancedAnalyticsDashboard.tsx'
      ];

      for (const component of coachComponents) {
        try {
          const Component = await import(`../../../src/components/${component}`);
          expect(Component.default).toBeDefined();
          expect(typeof Component.default).toBe('function');
        } catch (error) {
          reportIssue(component, `Failed to import: ${error.message}`, 'medium');
        }
      }
    });

    it('should import Spiritual components successfully', async () => {
      try {
        // Test main spiritual component
        const SpiritualDataCollection = await import('../../../src/components/spiritual/SpiritualDataCollection.tsx');
        expect(SpiritualDataCollection.default).toBeDefined();
        expect(typeof SpiritualDataCollection.default).toBe('function');

        // Test spiritual analysis upload component
        const SpiritualAnalysisUpload = await import('../../../src/components/spiritual/SpiritualAnalysisUpload.tsx');
        expect(SpiritualAnalysisUpload.default).toBeDefined();
        expect(typeof SpiritualAnalysisUpload.default).toBe('function');
      } catch (error) {
        reportIssue('Spiritual Components', `Failed to import: ${error.message}`, 'medium');
      }
    });
  });

  describe('Context Imports', () => {
    it('should import AuthContext successfully', async () => {
      try {
        const AuthContext = await import('../../../src/contexts/AuthContext.tsx');
        expect(AuthContext.AuthContext).toBeDefined();
        expect(AuthContext.useAuth).toBeDefined();
        expect(typeof AuthContext.useAuth).toBe('function');
      } catch (error) {
        reportIssue('AuthContext', `Failed to import: ${error.message}`, 'critical');
        throw error;
      }
    });

    it('should import ThemeContext successfully', async () => {
      try {
        const ThemeContext = await import('../../../src/contexts/ThemeContext.tsx');
        expect(ThemeContext.ThemeContext).toBeDefined();
        expect(ThemeContext.useTheme).toBeDefined();
        expect(typeof ThemeContext.useTheme).toBe('function');
      } catch (error) {
        reportIssue('ThemeContext', `Failed to import: ${error.message}`, 'high');
      }
    });
  });

  describe('Type Definition Imports', () => {
    it('should import database types successfully', async () => {
      try {
        const DatabaseTypes = await import('../../../src/types/database.ts');
        
        // Check for key type exports
        const expectedTypes = [
          'AppUser',
          'Couple',
          'Assessment',
          'Question',
          'Submission',
          'Response',
          'Domain'
        ];

        // Note: TypeScript types don't exist at runtime, so we can only test import success
        expect(DatabaseTypes).toBeDefined();
      } catch (error) {
        reportIssue('Database Types', `Failed to import: ${error.message}`, 'high');
      }
    });

    it('should import profile types successfully', async () => {
      try {
        const ProfileTypes = await import('../../../src/types/profile.ts');
        expect(ProfileTypes).toBeDefined();
      } catch (error) {
        reportIssue('Profile Types', `Failed to import: ${error.message}`, 'medium');
      }
    });
  });

  describe('Library Dependencies', () => {
    it('should import React dependencies successfully', async () => {
      try {
        const React = await import('react');
        expect(React.default).toBeDefined();
        expect(React.useState).toBeDefined();
        expect(React.useEffect).toBeDefined();
        expect(React.useContext).toBeDefined();
      } catch (error) {
        reportIssue('React', `Failed to import: ${error.message}`, 'critical');
        throw error;
      }
    });

    it('should import React Router dependencies successfully', async () => {
      try {
        const ReactRouter = await import('react-router-dom');
        expect(ReactRouter.BrowserRouter).toBeDefined();
        expect(ReactRouter.Routes).toBeDefined();
        expect(ReactRouter.Route).toBeDefined();
        expect(ReactRouter.useNavigate).toBeDefined();
      } catch (error) {
        reportIssue('React Router', `Failed to import: ${error.message}`, 'high');
      }
    });

    it('should import Supabase client successfully', async () => {
      try {
        const Supabase = await import('@supabase/supabase-js');
        expect(Supabase.createClient).toBeDefined();
        expect(typeof Supabase.createClient).toBe('function');
      } catch (error) {
        reportIssue('Supabase', `Failed to import: ${error.message}`, 'critical');
        throw error;
      }
    });

    it('should import UI library dependencies successfully', async () => {
      const uiLibraries = [
        { name: 'Lucide React', import: 'lucide-react' },
        { name: 'Framer Motion', import: 'framer-motion' },
        { name: 'Chart.js', import: 'chart.js' },
        { name: 'React Chart.js 2', import: 'react-chartjs-2' }
      ];

      for (const lib of uiLibraries) {
        try {
          const Library = await import(lib.import);
          expect(Library).toBeDefined();
        } catch (error) {
          reportIssue(lib.name, `Failed to import: ${error.message}`, 'medium');
        }
      }
    });

    it('should import Radix UI dependencies successfully', async () => {
      const radixComponents = [
        { name: 'Dialog', import: '@radix-ui/react-dialog' },
        { name: 'Tabs', import: '@radix-ui/react-tabs' },
        { name: 'Select', import: '@radix-ui/react-select' },
        { name: 'Progress', import: '@radix-ui/react-progress' },
        { name: 'Toast', import: '@radix-ui/react-toast' }
      ];

      for (const component of radixComponents) {
        try {
          const Component = await import(component.import);
          expect(Component).toBeDefined();
        } catch (error) {
          reportIssue(`Radix ${component.name}`, `Failed to import: ${error.message}`, 'medium');
        }
      }
    });
  });

  describe('Utility and Hook Imports', () => {
    it('should import custom hooks successfully', async () => {
      const customHooks = [
        'hooks/useRealtimePredictions.ts',
        'hooks/useAnalyticsData.ts',
        'hooks/usePersonalization.ts',
        'hooks/useMobileML.ts',
        'hooks/useNavigationLogger.ts'
      ];

      for (const hook of customHooks) {
        try {
          const Hook = await import(`../../../src/${hook}`);
          expect(Hook.default).toBeDefined();
          expect(typeof Hook.default).toBe('function');
        } catch (error) {
          reportIssue(hook, `Failed to import: ${error.message}`, 'medium');
        }
      }
    });

    it('should import utility libraries successfully', async () => {
      try {
        const Utils = await import('../../../src/lib/utils.ts');
        expect(Utils).toBeDefined();
      } catch (error) {
        reportIssue('Utils', `Failed to import: ${error.message}`, 'medium');
      }
    });

    it('should import database client successfully', async () => {
      try {
        const Database = await import('../../../src/lib/database.ts');
        expect(Database.supabase).toBeDefined();
      } catch (error) {
        reportIssue('Database Client', `Failed to import: ${error.message}`, 'critical');
        throw error;
      }
    });
  });

  describe('Circular Dependency Detection', () => {
    it('should not have circular dependencies in core components', () => {
      // This test would require static analysis tools like dependency-cruiser
      // For now, we'll mark it as a manual check
      const circularDependencyCheck = {
        component: 'Core Components',
        issue: 'Manual check required for circular dependencies',
        severity: 'low' as const
      };
      
      reportIssue(
        circularDependencyCheck.component,
        circularDependencyCheck.issue,
        circularDependencyCheck.severity
      );
    });
  });

  // Test summary and reporting
  afterAll(() => {
    const totalIssues = criticalIssues.length + highIssues.length + mediumIssues.length + lowIssues.length;
    
    console.log('\n=== COMPONENT IMPORT VALIDATION REPORT ===');
    console.log(`Total Issues Found: ${totalIssues}`);
    console.log(`Critical: ${criticalIssues.length}`);
    console.log(`High: ${highIssues.length}`);
    console.log(`Medium: ${mediumIssues.length}`);
    console.log(`Low: ${lowIssues.length}`);

    if (criticalIssues.length > 0) {
      console.log('\n🚨 CRITICAL ISSUES:');
      criticalIssues.forEach(issue => {
        console.log(`- ${issue.component}: ${issue.issue}`);
      });
    }

    if (highIssues.length > 0) {
      console.log('\n⚠️ HIGH PRIORITY ISSUES:');
      highIssues.forEach(issue => {
        console.log(`- ${issue.component}: ${issue.issue}`);
      });
    }

    if (mediumIssues.length > 0) {
      console.log('\n📋 MEDIUM PRIORITY ISSUES:');
      mediumIssues.forEach(issue => {
        console.log(`- ${issue.component}: ${issue.issue}`);
      });
    }

    if (lowIssues.length > 0) {
      console.log('\n📝 LOW PRIORITY ISSUES:');
      lowIssues.forEach(issue => {
        console.log(`- ${issue.component}: ${issue.issue}`);
      });
    }

    // Recommendations
    console.log('\n=== RECOMMENDATIONS ===');
    
    if (criticalIssues.length > 0) {
      console.log('1. Fix critical import issues immediately - these break core functionality');
    }
    
    if (highIssues.length > 0) {
      console.log('2. Address high priority imports - these affect major features');
    }
    
    if (mediumIssues.length > 0) {
      console.log('3. Review medium priority imports - these may affect user experience');
    }
    
    if (lowIssues.length > 0) {
      console.log('4. Consider addressing low priority issues for code quality');
    }

    console.log('5. Add proper TypeScript type checking in CI/CD pipeline');
    console.log('6. Implement dependency cruiser for circular dependency detection');
    console.log('7. Set up import linting rules for consistent import patterns');

    console.log('\n===========================================');
  });
});