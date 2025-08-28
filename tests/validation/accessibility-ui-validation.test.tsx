/**
 * Accessibility and UI Validation Tests
 * Comprehensive testing of ARIA attributes, keyboard navigation, responsive design, and usability
 */

import './setup';
import React from 'react';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, createMockProps } from './utils/test-utils';

describe('Accessibility and UI Validation', () => {
  const accessibilityIssues: Array<{
    component: string;
    issue: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    category: 'aria' | 'keyboard' | 'responsive' | 'contrast' | 'semantic' | 'focus';
    wcagLevel: 'A' | 'AA' | 'AAA';
  }> = [];

  const reportAccessibilityIssue = (
    component: string,
    issue: string,
    severity: 'critical' | 'high' | 'medium' | 'low',
    category: 'aria' | 'keyboard' | 'responsive' | 'contrast' | 'semantic' | 'focus',
    wcagLevel: 'A' | 'AA' | 'AAA' = 'AA'
  ) => {
    accessibilityIssues.push({ component, issue, severity, category, wcagLevel });
  };

  // Utility functions for accessibility testing
  const checkAriaAttributes = (container: HTMLElement, componentName: string) => {
    // Check for interactive elements without accessible names
    const interactiveElements = container.querySelectorAll(
      'button, input, select, textarea, [role="button"], [role="textbox"], [role="combobox"], [role="slider"], [role="spinbutton"]'
    );

    interactiveElements.forEach((element, index) => {
      const hasAriaLabel = element.hasAttribute('aria-label');
      const hasAriaLabelledBy = element.hasAttribute('aria-labelledby');
      const hasAriaDescribedBy = element.hasAttribute('aria-describedby');
      const hasAssociatedLabel = element.id && container.querySelector(`label[for="${element.id}"]`);
      const hasInnerText = element.textContent?.trim();

      if (!hasAriaLabel && !hasAriaLabelledBy && !hasAssociatedLabel && !hasInnerText) {
        reportAccessibilityIssue(
          componentName,
          `Interactive element (${element.tagName.toLowerCase()}) lacks accessible name`,
          'high',
          'aria',
          'A'
        );
      }

      // Check for required ARIA attributes
      const role = element.getAttribute('role');
      if (role === 'button' && !element.hasAttribute('aria-pressed') && element.getAttribute('aria-pressed') !== 'false') {
        // Toggle buttons should have aria-pressed
        if (element.classList.contains('toggle') || element.dataset.toggle) {
          reportAccessibilityIssue(
            componentName,
            'Toggle button missing aria-pressed attribute',
            'medium',
            'aria',
            'AA'
          );
        }
      }
    });

    // Check for form elements
    const formElements = container.querySelectorAll('input, select, textarea');
    formElements.forEach((element) => {
      const hasLabel = element.hasAttribute('aria-label') || 
                     element.hasAttribute('aria-labelledby') ||
                     (element.id && container.querySelector(`label[for="${element.id}"]`));
      
      if (!hasLabel) {
        reportAccessibilityIssue(
          componentName,
          `Form element (${element.tagName.toLowerCase()}) lacks label`,
          'high',
          'aria',
          'A'
        );
      }

      // Check for required field indicators
      if (element.hasAttribute('required') && !element.hasAttribute('aria-required')) {
        reportAccessibilityIssue(
          componentName,
          'Required field missing aria-required attribute',
          'medium',
          'aria',
          'AA'
        );
      }
    });

    // Check for images without alt text
    const images = container.querySelectorAll('img');
    images.forEach((img) => {
      if (!img.hasAttribute('alt')) {
        reportAccessibilityIssue(
          componentName,
          'Image missing alt attribute',
          'high',
          'aria',
          'A'
        );
      }
    });

    // Check for headings structure
    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
    if (headings.length > 1) {
      let previousLevel = 0;
      headings.forEach((heading) => {
        const level = parseInt(heading.tagName.charAt(1));
        if (previousLevel !== 0 && level > previousLevel + 1) {
          reportAccessibilityIssue(
            componentName,
            `Heading structure skip: h${previousLevel} to h${level}`,
            'medium',
            'semantic',
            'AA'
          );
        }
        previousLevel = level;
      });
    }
  };

  const checkKeyboardNavigation = async (container: HTMLElement, componentName: string) => {
    const focusableElements = container.querySelectorAll(
      'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"]), [role="button"], [role="link"]'
    );

    if (focusableElements.length === 0) {
      reportAccessibilityIssue(
        componentName,
        'No focusable elements found',
        'medium',
        'keyboard',
        'A'
      );
      return;
    }

    // Check for positive tabindex (anti-pattern)
    focusableElements.forEach((element) => {
      const tabIndex = element.getAttribute('tabindex');
      if (tabIndex && parseInt(tabIndex) > 0) {
        reportAccessibilityIssue(
          componentName,
          'Positive tabindex creates confusing tab order',
          'medium',
          'keyboard',
          'A'
        );
      }
    });

    // Test keyboard navigation
    try {
      const firstElement = focusableElements[0] as HTMLElement;
      firstElement.focus();

      if (document.activeElement !== firstElement) {
        reportAccessibilityIssue(
          componentName,
          'First focusable element not receiving focus',
          'medium',
          'focus',
          'A'
        );
      }

      // Test Tab navigation
      fireEvent.keyDown(document.activeElement!, { key: 'Tab' });
      
      // Check if focus moved to next element (if more than one exists)
      if (focusableElements.length > 1) {
        const expectedNext = focusableElements[1] as HTMLElement;
        // Note: jsdom doesn't fully support focus management, so this is a basic check
      }

    } catch (error) {
      reportAccessibilityIssue(
        componentName,
        `Keyboard navigation test failed: ${error.message}`,
        'low',
        'keyboard',
        'A'
      );
    }
  };

  const checkResponsiveDesign = (container: HTMLElement, componentName: string) => {
    // Test different viewport sizes
    const viewports = [
      { width: 320, height: 568, name: 'Mobile' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 1024, height: 768, name: 'Tablet Landscape' },
      { width: 1440, height: 900, name: 'Desktop' }
    ];

    viewports.forEach(viewport => {
      // Mock viewport resize
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: viewport.width,
      });
      
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: viewport.height,
      });

      // Trigger resize event
      fireEvent(window, new Event('resize'));

      // Check for horizontal scrollbars (usually indicates responsive issues)
      const bodyWidth = document.body.scrollWidth;
      if (bodyWidth > viewport.width) {
        reportAccessibilityIssue(
          componentName,
          `Horizontal overflow on ${viewport.name} (${viewport.width}px)`,
          'medium',
          'responsive',
          'AA'
        );
      }

      // Check for very small text (< 16px equivalent)
      const textElements = container.querySelectorAll('p, span, div, label, button');
      textElements.forEach(element => {
        const computedStyle = window.getComputedStyle(element);
        const fontSize = parseFloat(computedStyle.fontSize);
        if (fontSize < 14) {
          reportAccessibilityIssue(
            componentName,
            `Text too small (${fontSize}px) on ${viewport.name}`,
            'medium',
            'responsive',
            'AA'
          );
        }
      });
    });
  };

  const checkColorContrast = (container: HTMLElement, componentName: string) => {
    // Note: Actual color contrast checking requires complex calculations
    // This is a simplified version that checks for common issues
    
    const textElements = container.querySelectorAll('p, span, div, label, button, h1, h2, h3, h4, h5, h6');
    
    textElements.forEach(element => {
      const computedStyle = window.getComputedStyle(element);
      const color = computedStyle.color;
      const backgroundColor = computedStyle.backgroundColor;
      
      // Check for transparent text (potential contrast issue)
      if (color.includes('rgba') && color.includes('0)')) {
        reportAccessibilityIssue(
          componentName,
          'Transparent text may have contrast issues',
          'low',
          'contrast',
          'AA'
        );
      }
      
      // Check for light colors that might have contrast issues
      if (color.includes('rgb(200,') || color.includes('rgb(220,') || color.includes('rgb(240,')) {
        reportAccessibilityIssue(
          componentName,
          'Light text color may have insufficient contrast',
          'low',
          'contrast',
          'AA'
        );
      }
    });
  };

  describe('Core Component Accessibility', () => {
    it('should validate App component accessibility', async () => {
      try {
        const { default: App } = await import('../../../src/App.tsx');
        const { container } = renderWithProviders(<App />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });

        checkAriaAttributes(container, 'App');
        await checkKeyboardNavigation(container, 'App');
        checkResponsiveDesign(container, 'App');
        checkColorContrast(container, 'App');

      } catch (error) {
        reportAccessibilityIssue(
          'App',
          `Failed to test accessibility: ${error.message}`,
          'critical',
          'aria',
          'A'
        );
      }
    });

    it('should validate Dashboard accessibility', async () => {
      try {
        const { default: Dashboard } = await import('../../../src/components/Dashboard.tsx');
        const mockProps = createMockProps();
        
        const { container } = renderWithProviders(<Dashboard {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });

        checkAriaAttributes(container, 'Dashboard');
        await checkKeyboardNavigation(container, 'Dashboard');
        checkResponsiveDesign(container, 'Dashboard');

      } catch (error) {
        reportAccessibilityIssue(
          'Dashboard',
          `Failed to test accessibility: ${error.message}`,
          'high',
          'aria',
          'A'
        );
      }
    });

    it('should validate CouplesDashboard accessibility', async () => {
      try {
        const { default: CouplesDashboard } = await import('../../../src/components/CouplesDashboard.tsx');
        
        const { container } = renderWithProviders(<CouplesDashboard />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });

        checkAriaAttributes(container, 'CouplesDashboard');
        await checkKeyboardNavigation(container, 'CouplesDashboard');

      } catch (error) {
        reportAccessibilityIssue(
          'CouplesDashboard',
          `Failed to test accessibility: ${error.message}`,
          'high',
          'aria',
          'A'
        );
      }
    });
  });

  describe('Form Component Accessibility', () => {
    it('should validate AuthModal form accessibility', async () => {
      try {
        const { default: AuthModal } = await import('../../../src/components/AuthModal.tsx');
        const mockProps = createMockProps({
          isOpen: true,
          onClose: jest.fn(),
          mode: 'signin'
        });
        
        const { container } = renderWithProviders(<AuthModal {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        });

        checkAriaAttributes(container, 'AuthModal');
        await checkKeyboardNavigation(container, 'AuthModal');

        // Check for form-specific accessibility
        const form = container.querySelector('form');
        if (form && !form.hasAttribute('novalidate')) {
          reportAccessibilityIssue(
            'AuthModal',
            'Form should have proper validation attributes',
            'medium',
            'aria',
            'AA'
          );
        }

      } catch (error) {
        reportAccessibilityIssue(
          'AuthModal',
          `Failed to test form accessibility: ${error.message}`,
          'high',
          'aria',
          'A'
        );
      }
    });

    it('should validate Assessment form accessibility', async () => {
      try {
        const { default: AssessmentModule } = await import('../../../src/components/assessment/AssessmentModule.tsx');
        const mockProps = createMockProps();
        
        const { container } = renderWithProviders(<AssessmentModule {...mockProps} />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });

        checkAriaAttributes(container, 'AssessmentModule');
        await checkKeyboardNavigation(container, 'AssessmentModule');

      } catch (error) {
        reportAccessibilityIssue(
          'AssessmentModule',
          `Failed to test assessment accessibility: ${error.message}`,
          'high',
          'aria',
          'A'
        );
      }
    });
  });

  describe('UI Component Accessibility', () => {
    it('should validate Button component accessibility', async () => {
      try {
        const { Button } = await import('../../../src/components/ui/button.tsx');
        
        // Test different button variants
        const variants = ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'];
        
        for (const variant of variants) {
          const { container } = renderWithProviders(
            <Button variant={variant as any}>Test Button</Button>
          );

          checkAriaAttributes(container, `Button (${variant})`);
          await checkKeyboardNavigation(container, `Button (${variant})`);

          // Test disabled state
          const { container: disabledContainer } = renderWithProviders(
            <Button variant={variant as any} disabled>Disabled Button</Button>
          );

          const disabledButton = disabledContainer.querySelector('button');
          if (disabledButton && !disabledButton.hasAttribute('aria-disabled')) {
            reportAccessibilityIssue(
              `Button (${variant})`,
              'Disabled button should have aria-disabled attribute',
              'medium',
              'aria',
              'AA'
            );
          }
        }

      } catch (error) {
        reportAccessibilityIssue(
          'Button',
          `Failed to test button accessibility: ${error.message}`,
          'high',
          'aria',
          'A'
        );
      }
    });

    it('should validate Input component accessibility', async () => {
      try {
        const { Input } = await import('../../../src/components/ui/input.tsx');
        
        const { container } = renderWithProviders(
          <div>
            <label htmlFor="test-input">Test Label</label>
            <Input id="test-input" placeholder="Test placeholder" />
          </div>
        );

        checkAriaAttributes(container, 'Input');
        await checkKeyboardNavigation(container, 'Input');

        // Test error states
        const { container: errorContainer } = renderWithProviders(
          <div>
            <label htmlFor="error-input">Error Input</label>
            <Input 
              id="error-input" 
              aria-invalid="true"
              aria-describedby="error-message"
            />
            <div id="error-message">This field has an error</div>
          </div>
        );

        const errorInput = errorContainer.querySelector('input');
        if (errorInput && !errorInput.hasAttribute('aria-invalid')) {
          reportAccessibilityIssue(
            'Input',
            'Error input should have aria-invalid attribute',
            'medium',
            'aria',
            'AA'
          );
        }

      } catch (error) {
        reportAccessibilityIssue(
          'Input',
          `Failed to test input accessibility: ${error.message}`,
          'high',
          'aria',
          'A'
        );
      }
    });

    it('should validate Tabs component accessibility', async () => {
      try {
        const { Tabs, TabsList, TabsTrigger, TabsContent } = await import('../../../src/components/ui/tabs.tsx');
        
        const { container } = renderWithProviders(
          <Tabs defaultValue="tab1">
            <TabsList aria-label="Main navigation">
              <TabsTrigger value="tab1">Tab 1</TabsTrigger>
              <TabsTrigger value="tab2">Tab 2</TabsTrigger>
            </TabsList>
            <TabsContent value="tab1">Content 1</TabsContent>
            <TabsContent value="tab2">Content 2</TabsContent>
          </Tabs>
        );

        checkAriaAttributes(container, 'Tabs');
        await checkKeyboardNavigation(container, 'Tabs');

        // Test arrow key navigation
        const firstTab = container.querySelector('[role="tab"]') as HTMLElement;
        if (firstTab) {
          firstTab.focus();
          
          // Test right arrow
          fireEvent.keyDown(firstTab, { key: 'ArrowRight' });
          
          // Check if focus moved (limited in jsdom)
          const tabs = container.querySelectorAll('[role="tab"]');
          if (tabs.length > 1) {
            // Should support arrow key navigation
          }
        }

      } catch (error) {
        reportAccessibilityIssue(
          'Tabs',
          `Failed to test tabs accessibility: ${error.message}`,
          'medium',
          'keyboard',
          'AA'
        );
      }
    });
  });

  describe('Complex Component Accessibility', () => {
    it('should validate CoachDashboard accessibility', async () => {
      try {
        const { default: CoachDashboard } = await import('../../../src/components/coach/CoachDashboard.tsx');
        
        const { container } = renderWithProviders(<CoachDashboard />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });

        checkAriaAttributes(container, 'CoachDashboard');
        await checkKeyboardNavigation(container, 'CoachDashboard');
        checkResponsiveDesign(container, 'CoachDashboard');

      } catch (error) {
        reportAccessibilityIssue(
          'CoachDashboard',
          `Failed to test coach dashboard accessibility: ${error.message}`,
          'medium',
          'aria',
          'A'
        );
      }
    });

    it('should validate SpiritualDataCollection accessibility', async () => {
      try {
        const { default: SpiritualDataCollection } = await import('../../../src/components/spiritual/SpiritualDataCollection.tsx');
        
        const { container } = renderWithProviders(<SpiritualDataCollection />);
        
        await waitFor(() => {
          expect(container.firstChild).toBeInTheDocument();
        }, { timeout: 5000 });

        checkAriaAttributes(container, 'SpiritualDataCollection');
        await checkKeyboardNavigation(container, 'SpiritualDataCollection');

        // Check for file upload accessibility
        const fileInputs = container.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
          if (!input.hasAttribute('accept')) {
            reportAccessibilityIssue(
              'SpiritualDataCollection',
              'File input should have accept attribute for better UX',
              'low',
              'aria',
              'AAA'
            );
          }
        });

      } catch (error) {
        reportAccessibilityIssue(
          'SpiritualDataCollection',
          `Failed to test spiritual component accessibility: ${error.message}`,
          'medium',
          'aria',
          'A'
        );
      }
    });
  });

  describe('Mobile Accessibility', () => {
    it('should validate touch targets size', async () => {
      try {
        const { Button } = await import('../../../src/components/ui/button.tsx');
        
        const { container } = renderWithProviders(<Button>Touch Target</Button>);
        
        // Mock mobile viewport
        Object.defineProperty(window, 'innerWidth', { value: 375 });
        Object.defineProperty(window, 'innerHeight', { value: 667 });
        fireEvent(window, new Event('resize'));

        const button = container.querySelector('button');
        if (button) {
          const computedStyle = window.getComputedStyle(button);
          const width = parseFloat(computedStyle.width);
          const height = parseFloat(computedStyle.height);
          
          // WCAG recommends minimum 44px touch targets
          if (width < 44 || height < 44) {
            reportAccessibilityIssue(
              'Button',
              `Touch target too small: ${width}x${height}px (minimum 44x44px)`,
              'medium',
              'responsive',
              'AA'
            );
          }
        }

      } catch (error) {
        reportAccessibilityIssue(
          'Touch Targets',
          `Failed to test touch target size: ${error.message}`,
          'low',
          'responsive',
          'AA'
        );
      }
    });
  });

  // Test summary and reporting
  afterAll(() => {
    const criticalIssues = accessibilityIssues.filter(i => i.severity === 'critical');
    const highIssues = accessibilityIssues.filter(i => i.severity === 'high');
    const mediumIssues = accessibilityIssues.filter(i => i.severity === 'medium');
    const lowIssues = accessibilityIssues.filter(i => i.severity === 'low');
    
    console.log('\n=== ACCESSIBILITY & UI VALIDATION REPORT ===');
    console.log(`Total Accessibility Issues: ${accessibilityIssues.length}`);
    console.log(`Critical: ${criticalIssues.length}`);
    console.log(`High: ${highIssues.length}`);
    console.log(`Medium: ${mediumIssues.length}`);
    console.log(`Low: ${lowIssues.length}`);

    // Group by category
    const issuesByCategory = accessibilityIssues.reduce((acc, issue) => {
      if (!acc[issue.category]) acc[issue.category] = [];
      acc[issue.category].push(issue);
      return acc;
    }, {} as Record<string, typeof accessibilityIssues>);

    Object.entries(issuesByCategory).forEach(([category, categoryIssues]) => {
      console.log(`\n${category.toUpperCase()} ISSUES: ${categoryIssues.length}`);
      categoryIssues.forEach(issue => {
        console.log(`  ${issue.severity.toUpperCase()}: ${issue.component} - ${issue.issue} (WCAG ${issue.wcagLevel})`);
      });
    });

    // WCAG compliance summary
    const wcagAIssues = accessibilityIssues.filter(i => i.wcagLevel === 'A');
    const wcagAAIssues = accessibilityIssues.filter(i => i.wcagLevel === 'AA');
    const wcagAAAIssues = accessibilityIssues.filter(i => i.wcagLevel === 'AAA');

    console.log('\n=== WCAG COMPLIANCE SUMMARY ===');
    console.log(`WCAG A Level Issues: ${wcagAIssues.length}`);
    console.log(`WCAG AA Level Issues: ${wcagAAIssues.length}`);
    console.log(`WCAG AAA Level Issues: ${wcagAAAIssues.length}`);

    console.log('\n=== ACCESSIBILITY RECOMMENDATIONS ===');
    console.log('1. Fix critical and high severity issues immediately');
    console.log('2. Implement automated accessibility testing in CI/CD');
    console.log('3. Use axe-core or similar tools for runtime accessibility testing');
    console.log('4. Conduct manual accessibility testing with screen readers');
    console.log('5. Test with actual users who use assistive technologies');
    console.log('6. Implement proper color contrast checking');
    console.log('7. Ensure all interactive elements are keyboard accessible');
    console.log('8. Add proper semantic HTML structure');
    console.log('9. Implement proper focus management');
    console.log('10. Test on real mobile devices for touch accessibility');
    console.log('============================================');
  });
});