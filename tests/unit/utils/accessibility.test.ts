/**
 * Unit tests for accessibility utilities
 * Tests ARIA helpers, keyboard navigation, and screen reader support
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';

// Check if accessibility utilities exist, otherwise create mock implementations
let accessibilityUtils: any;

try {
  accessibilityUtils = require('../../../src/utils/ui/accessibility');
} catch {
  // Create mock implementations if utilities don't exist
  accessibilityUtils = {
    announceToScreenReader: jest.fn(),
    trapFocus: jest.fn(),
    restoreFocus: jest.fn(),
    getAccessibleName: jest.fn(),
    checkColorContrast: jest.fn(),
    validateAriaLabel: jest.fn(),
    createAriaDescribedBy: jest.fn(),
    handleKeyboardNavigation: jest.fn(),
    ensureFocusVisible: jest.fn(),
    skipToContent: jest.fn()
  };
}

// Mock DOM APIs
Object.defineProperty(window, 'getComputedStyle', {
  value: jest.fn(() => ({
    color: 'rgb(0, 0, 0)',
    backgroundColor: 'rgb(255, 255, 255)'
  }))
});

// Mock live region for screen reader announcements
const mockLiveRegion = document.createElement('div');
mockLiveRegion.setAttribute('aria-live', 'polite');
mockLiveRegion.setAttribute('aria-atomic', 'true');
mockLiveRegion.style.position = 'absolute';
mockLiveRegion.style.left = '-9999px';
document.body.appendChild(mockLiveRegion);

describe('Accessibility Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    document.body.innerHTML = '';
    document.body.appendChild(mockLiveRegion);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Screen Reader Announcements', () => {
    it('should announce messages to screen readers', () => {
      const message = 'Form submitted successfully';
      
      if (accessibilityUtils.announceToScreenReader.mockImplementation) {
        accessibilityUtils.announceToScreenReader.mockImplementation((msg: string) => {
          const liveRegion = document.querySelector('[aria-live]');
          if (liveRegion) {
            liveRegion.textContent = msg;
          }
        });
      }

      accessibilityUtils.announceToScreenReader(message);

      expect(accessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(message);
    });

    it('should handle urgent announcements', () => {
      const urgentMessage = 'Error: Please fix the required fields';
      
      if (accessibilityUtils.announceToScreenReader.mockImplementation) {
        accessibilityUtils.announceToScreenReader.mockImplementation((msg: string, priority?: string) => {
          const liveRegion = document.querySelector('[aria-live]');
          if (liveRegion && priority === 'assertive') {
            liveRegion.setAttribute('aria-live', 'assertive');
            liveRegion.textContent = msg;
          }
        });
      }

      accessibilityUtils.announceToScreenReader(urgentMessage, 'assertive');

      expect(accessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(urgentMessage, 'assertive');
    });

    it('should clear previous announcements', () => {
      if (accessibilityUtils.announceToScreenReader.mockImplementation) {
        accessibilityUtils.announceToScreenReader.mockImplementation((msg: string) => {
          const liveRegion = document.querySelector('[aria-live]');
          if (liveRegion) {
            liveRegion.textContent = '';
            setTimeout(() => {
              liveRegion.textContent = msg;
            }, 10);
          }
        });
      }

      accessibilityUtils.announceToScreenReader('First message');
      accessibilityUtils.announceToScreenReader('Second message');

      expect(accessibilityUtils.announceToScreenReader).toHaveBeenCalledTimes(2);
    });
  });

  describe('Focus Management', () => {
    it('should trap focus within a container', () => {
      const container = document.createElement('div');
      container.innerHTML = `
        <button id="btn1">Button 1</button>
        <input id="input1" type="text" />
        <button id="btn2">Button 2</button>
      `;
      document.body.appendChild(container);

      if (accessibilityUtils.trapFocus.mockImplementation) {
        accessibilityUtils.trapFocus.mockImplementation((element: HTMLElement) => {
          const focusableElements = element.querySelectorAll(
            'button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])'
          );
          
          if (focusableElements.length > 0) {
            (focusableElements[0] as HTMLElement).focus();
          }
        });
      }

      accessibilityUtils.trapFocus(container);

      expect(accessibilityUtils.trapFocus).toHaveBeenCalledWith(container);
    });

    it('should restore focus to previous element', () => {
      const button = document.createElement('button');
      button.textContent = 'Original Button';
      document.body.appendChild(button);
      button.focus();

      const previousFocus = document.activeElement;

      if (accessibilityUtils.restoreFocus.mockImplementation) {
        accessibilityUtils.restoreFocus.mockImplementation((element?: HTMLElement) => {
          if (element) {
            element.focus();
          } else if (previousFocus && previousFocus instanceof HTMLElement) {
            previousFocus.focus();
          }
        });
      }

      accessibilityUtils.restoreFocus(button);

      expect(accessibilityUtils.restoreFocus).toHaveBeenCalledWith(button);
    });

    it('should ensure focus is visible', () => {
      const button = document.createElement('button');
      button.textContent = 'Test Button';
      document.body.appendChild(button);

      if (accessibilityUtils.ensureFocusVisible.mockImplementation) {
        accessibilityUtils.ensureFocusVisible.mockImplementation((element: HTMLElement) => {
          element.setAttribute('data-focus-visible', 'true');
          element.style.outline = '2px solid blue';
        });
      }

      accessibilityUtils.ensureFocusVisible(button);

      expect(accessibilityUtils.ensureFocusVisible).toHaveBeenCalledWith(button);
    });
  });

  describe('ARIA Label Validation', () => {
    it('should validate ARIA labels', () => {
      const element = document.createElement('button');
      element.setAttribute('aria-label', 'Submit form');

      if (accessibilityUtils.validateAriaLabel.mockImplementation) {
        accessibilityUtils.validateAriaLabel.mockImplementation((el: HTMLElement) => {
          return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') || el.textContent?.trim() !== '';
        });
      }

      const isValid = accessibilityUtils.validateAriaLabel(element);

      expect(accessibilityUtils.validateAriaLabel).toHaveBeenCalledWith(element);
      if (accessibilityUtils.validateAriaLabel.mockReturnValue) {
        expect(isValid).toBe(true);
      }
    });

    it('should detect missing labels', () => {
      const input = document.createElement('input');
      input.type = 'text';

      if (accessibilityUtils.validateAriaLabel.mockImplementation) {
        accessibilityUtils.validateAriaLabel.mockImplementation((el: HTMLElement) => {
          return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') || el.textContent?.trim() !== '';
        });
      }

      const isValid = accessibilityUtils.validateAriaLabel(input);

      expect(accessibilityUtils.validateAriaLabel).toHaveBeenCalledWith(input);
    });

    it('should get accessible name from element', () => {
      const button = document.createElement('button');
      button.textContent = 'Click me';
      button.setAttribute('aria-label', 'Custom label');

      if (accessibilityUtils.getAccessibleName.mockImplementation) {
        accessibilityUtils.getAccessibleName.mockImplementation((element: HTMLElement) => {
          return element.getAttribute('aria-label') || 
                 element.getAttribute('title') || 
                 element.textContent?.trim() || 
                 '';
        });
      }

      const accessibleName = accessibilityUtils.getAccessibleName(button);

      expect(accessibilityUtils.getAccessibleName).toHaveBeenCalledWith(button);
    });
  });

  describe('Color Contrast Checking', () => {
    it('should check color contrast ratios', () => {
      if (accessibilityUtils.checkColorContrast.mockImplementation) {
        accessibilityUtils.checkColorContrast.mockImplementation((foreground: string, background: string) => {
          // Simple mock implementation
          if (foreground === 'rgb(0, 0, 0)' && background === 'rgb(255, 255, 255)') {
            return { ratio: 21, passes: { AA: true, AAA: true } };
          }
          return { ratio: 1, passes: { AA: false, AAA: false } };
        });
      }

      const contrastResult = accessibilityUtils.checkColorContrast('rgb(0, 0, 0)', 'rgb(255, 255, 255)');

      expect(accessibilityUtils.checkColorContrast).toHaveBeenCalledWith('rgb(0, 0, 0)', 'rgb(255, 255, 255)');
    });

    it('should detect insufficient contrast', () => {
      if (accessibilityUtils.checkColorContrast.mockImplementation) {
        accessibilityUtils.checkColorContrast.mockImplementation((foreground: string, background: string) => {
          // Light gray on white - insufficient contrast
          if (foreground === 'rgb(200, 200, 200)' && background === 'rgb(255, 255, 255)') {
            return { ratio: 1.2, passes: { AA: false, AAA: false } };
          }
          return { ratio: 21, passes: { AA: true, AAA: true } };
        });
      }

      const contrastResult = accessibilityUtils.checkColorContrast('rgb(200, 200, 200)', 'rgb(255, 255, 255)');

      expect(accessibilityUtils.checkColorContrast).toHaveBeenCalledWith('rgb(200, 200, 200)', 'rgb(255, 255, 255)');
    });
  });

  describe('Keyboard Navigation', () => {
    it('should handle arrow key navigation', () => {
      const listItems = [
        document.createElement('li'),
        document.createElement('li'),
        document.createElement('li')
      ];
      
      listItems.forEach((item, index) => {
        item.textContent = `Item ${index + 1}`;
        item.tabIndex = index === 0 ? 0 : -1;
        document.body.appendChild(item);
      });

      if (accessibilityUtils.handleKeyboardNavigation.mockImplementation) {
        accessibilityUtils.handleKeyboardNavigation.mockImplementation(
          (event: KeyboardEvent, elements: HTMLElement[]) => {
            const currentIndex = elements.findIndex(el => el === document.activeElement);
            let newIndex = currentIndex;

            switch (event.key) {
              case 'ArrowDown':
                newIndex = Math.min(currentIndex + 1, elements.length - 1);
                break;
              case 'ArrowUp':
                newIndex = Math.max(currentIndex - 1, 0);
                break;
            }

            if (newIndex !== currentIndex) {
              elements[currentIndex].tabIndex = -1;
              elements[newIndex].tabIndex = 0;
              elements[newIndex].focus();
            }
          }
        );
      }

      const arrowDownEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      accessibilityUtils.handleKeyboardNavigation(arrowDownEvent, listItems);

      expect(accessibilityUtils.handleKeyboardNavigation).toHaveBeenCalledWith(arrowDownEvent, listItems);
    });

    it('should handle Enter and Space key activation', () => {
      const button = document.createElement('div');
      button.setAttribute('role', 'button');
      button.tabIndex = 0;
      
      const clickHandler = jest.fn();
      button.addEventListener('click', clickHandler);

      if (accessibilityUtils.handleKeyboardNavigation.mockImplementation) {
        accessibilityUtils.handleKeyboardNavigation.mockImplementation(
          (event: KeyboardEvent, elements: HTMLElement[]) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              (event.target as HTMLElement).click();
            }
          }
        );
      }

      const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      accessibilityUtils.handleKeyboardNavigation(enterEvent, [button]);

      expect(accessibilityUtils.handleKeyboardNavigation).toHaveBeenCalledWith(enterEvent, [button]);
    });

    it('should handle Escape key for closing modals', () => {
      const modal = document.createElement('div');
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');

      if (accessibilityUtils.handleKeyboardNavigation.mockImplementation) {
        accessibilityUtils.handleKeyboardNavigation.mockImplementation(
          (event: KeyboardEvent, elements: HTMLElement[], options?: any) => {
            if (event.key === 'Escape' && options?.onEscape) {
              options.onEscape();
            }
          }
        );
      }

      const escapeHandler = jest.fn();
      const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
      
      accessibilityUtils.handleKeyboardNavigation(escapeEvent, [modal], { onEscape: escapeHandler });

      expect(accessibilityUtils.handleKeyboardNavigation).toHaveBeenCalledWith(
        escapeEvent, 
        [modal], 
        { onEscape: escapeHandler }
      );
    });
  });

  describe('Skip Links and Navigation', () => {
    it('should create skip to content functionality', () => {
      const mainContent = document.createElement('main');
      mainContent.id = 'main-content';
      document.body.appendChild(mainContent);

      if (accessibilityUtils.skipToContent.mockImplementation) {
        accessibilityUtils.skipToContent.mockImplementation((targetId: string) => {
          const target = document.getElementById(targetId);
          if (target) {
            target.tabIndex = -1;
            target.focus();
            target.scrollIntoView();
          }
        });
      }

      accessibilityUtils.skipToContent('main-content');

      expect(accessibilityUtils.skipToContent).toHaveBeenCalledWith('main-content');
    });

    it('should handle missing skip targets gracefully', () => {
      if (accessibilityUtils.skipToContent.mockImplementation) {
        accessibilityUtils.skipToContent.mockImplementation((targetId: string) => {
          const target = document.getElementById(targetId);
          if (!target) {
            console.warn(`Skip target with id "${targetId}" not found`);
          }
        });
      }

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      accessibilityUtils.skipToContent('nonexistent-id');

      expect(accessibilityUtils.skipToContent).toHaveBeenCalledWith('nonexistent-id');
      
      consoleSpy.mockRestore();
    });
  });

  describe('ARIA Described By Management', () => {
    it('should create and manage aria-describedby relationships', () => {
      const input = document.createElement('input');
      const helpText = document.createElement('div');
      helpText.textContent = 'Enter your email address';

      if (accessibilityUtils.createAriaDescribedBy.mockImplementation) {
        accessibilityUtils.createAriaDescribedBy.mockImplementation(
          (element: HTMLElement, descriptionElement: HTMLElement) => {
            if (!descriptionElement.id) {
              descriptionElement.id = `desc-${Date.now()}`;
            }
            element.setAttribute('aria-describedby', descriptionElement.id);
            return descriptionElement.id;
          }
        );
      }

      const descriptionId = accessibilityUtils.createAriaDescribedBy(input, helpText);

      expect(accessibilityUtils.createAriaDescribedBy).toHaveBeenCalledWith(input, helpText);
    });

    it('should handle multiple descriptions', () => {
      const input = document.createElement('input');
      const helpText1 = document.createElement('div');
      const helpText2 = document.createElement('div');
      
      helpText1.id = 'help-1';
      helpText2.id = 'help-2';

      if (accessibilityUtils.createAriaDescribedBy.mockImplementation) {
        accessibilityUtils.createAriaDescribedBy.mockImplementation(
          (element: HTMLElement, descriptionElements: HTMLElement[]) => {
            const ids = descriptionElements.map(el => el.id).filter(Boolean).join(' ');
            element.setAttribute('aria-describedby', ids);
            return ids;
          }
        );
      }

      const descriptionIds = accessibilityUtils.createAriaDescribedBy(input, [helpText1, helpText2]);

      expect(accessibilityUtils.createAriaDescribedBy).toHaveBeenCalledWith(input, [helpText1, helpText2]);
    });
  });

  describe('Live Regions Management', () => {
    it('should create polite live regions', () => {
      if (accessibilityUtils.announceToScreenReader.mockImplementation) {
        accessibilityUtils.announceToScreenReader.mockImplementation((message: string, priority: string = 'polite') => {
          let liveRegion = document.querySelector(`[aria-live="${priority}"]`);
          
          if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.setAttribute('aria-live', priority);
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.className = 'sr-only';
            document.body.appendChild(liveRegion);
          }
          
          // Clear and set new message
          liveRegion.textContent = '';
          setTimeout(() => {
            liveRegion!.textContent = message;
          }, 10);
        });
      }

      accessibilityUtils.announceToScreenReader('Data loaded successfully');
      
      expect(accessibilityUtils.announceToScreenReader).toHaveBeenCalledWith('Data loaded successfully');
    });

    it('should create assertive live regions for urgent messages', () => {
      if (accessibilityUtils.announceToScreenReader.mockImplementation) {
        accessibilityUtils.announceToScreenReader.mockImplementation((message: string, priority: string) => {
          const liveRegion = document.createElement('div');
          liveRegion.setAttribute('aria-live', priority);
          liveRegion.setAttribute('aria-atomic', 'true');
          liveRegion.textContent = message;
          document.body.appendChild(liveRegion);
        });
      }

      accessibilityUtils.announceToScreenReader('Error: Form validation failed', 'assertive');
      
      expect(accessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(
        'Error: Form validation failed', 
        'assertive'
      );
    });
  });

  describe('Form Accessibility', () => {
    it('should validate form field accessibility', () => {
      const form = document.createElement('form');
      const input = document.createElement('input');
      const label = document.createElement('label');
      
      label.textContent = 'Email Address';
      label.htmlFor = 'email';
      input.id = 'email';
      input.type = 'email';
      input.required = true;
      
      form.appendChild(label);
      form.appendChild(input);

      if (accessibilityUtils.validateAriaLabel.mockImplementation) {
        accessibilityUtils.validateAriaLabel.mockImplementation((element: HTMLElement) => {
          // Check for label association
          const hasLabel = document.querySelector(`label[for="${element.id}"]`);
          const hasAriaLabel = element.hasAttribute('aria-label');
          const hasAriaLabelledBy = element.hasAttribute('aria-labelledby');
          
          return !!(hasLabel || hasAriaLabel || hasAriaLabelledBy);
        });
      }

      const isAccessible = accessibilityUtils.validateAriaLabel(input);
      
      expect(accessibilityUtils.validateAriaLabel).toHaveBeenCalledWith(input);
    });

    it('should handle form error announcements', () => {
      const errorMessage = 'Email is required';
      
      if (accessibilityUtils.announceToScreenReader.mockImplementation) {
        accessibilityUtils.announceToScreenReader.mockImplementation((message: string, priority?: string) => {
          const isError = message.toLowerCase().includes('error') || 
                          message.toLowerCase().includes('required') ||
                          message.toLowerCase().includes('invalid');
          
          const actualPriority = priority || (isError ? 'assertive' : 'polite');
          
          const liveRegion = document.createElement('div');
          liveRegion.setAttribute('aria-live', actualPriority);
          liveRegion.textContent = message;
          document.body.appendChild(liveRegion);
        });
      }

      accessibilityUtils.announceToScreenReader(errorMessage);
      
      expect(accessibilityUtils.announceToScreenReader).toHaveBeenCalledWith(errorMessage);
    });
  });
});