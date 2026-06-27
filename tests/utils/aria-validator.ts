/**
 * ARIA Validator Utility
 * Validates ARIA implementation and provides recommendations
 */

import { Page, Locator } from '@playwright/test';

export interface ARIAValidationResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  recommendations: string[];
}

export interface ARIAElement {
  selector: string;
  role: string | null;
  ariaLabel: string | null;
  ariaLabelledBy: string | null;
  ariaDescribedBy: string | null;
  ariaExpanded: string | null;
  ariaSelected: string | null;
  ariaChecked: string | null;
  ariaDisabled: string | null;
  ariaHidden: string | null;
  ariaLive: string | null;
  tagName: string;
  hasTextContent: boolean;
}

export class ARIAValidator {
  private page: Page | null = null;

  async initialize(page: Page): Promise<void> {
    this.page = page;

    // Inject ARIA validation helpers
    await page.addInitScript(() => {
      // ARIA role definitions and allowed attributes
      (window as any).ariaRoleDefinitions = {
        // Widget roles
        'button': {
          allowedAttributes: ['aria-expanded', 'aria-haspopup', 'aria-pressed', 'aria-disabled'],
          requiredAttributes: [],
          implicitValues: {}
        },
        'checkbox': {
          allowedAttributes: ['aria-checked', 'aria-disabled', 'aria-readonly'],
          requiredAttributes: ['aria-checked'],
          implicitValues: {}
        },
        'combobox': {
          allowedAttributes: ['aria-autocomplete', 'aria-expanded', 'aria-haspopup', 'aria-required', 'aria-disabled'],
          requiredAttributes: ['aria-expanded'],
          implicitValues: { 'aria-haspopup': 'listbox' }
        },
        'link': {
          allowedAttributes: ['aria-expanded', 'aria-haspopup', 'aria-disabled'],
          requiredAttributes: [],
          implicitValues: {}
        },
        'menuitem': {
          allowedAttributes: ['aria-disabled', 'aria-expanded', 'aria-haspopup', 'aria-posinset', 'aria-setsize'],
          requiredAttributes: [],
          implicitValues: {}
        },
        'menuitemcheckbox': {
          allowedAttributes: ['aria-checked', 'aria-disabled', 'aria-expanded', 'aria-haspopup'],
          requiredAttributes: ['aria-checked'],
          implicitValues: {}
        },
        'menuitemradio': {
          allowedAttributes: ['aria-checked', 'aria-disabled', 'aria-expanded', 'aria-haspopup'],
          requiredAttributes: ['aria-checked'],
          implicitValues: {}
        },
        'option': {
          allowedAttributes: ['aria-selected', 'aria-disabled', 'aria-posinset', 'aria-setsize'],
          requiredAttributes: [],
          implicitValues: { 'aria-selected': 'false' }
        },
        'radio': {
          allowedAttributes: ['aria-checked', 'aria-disabled', 'aria-posinset', 'aria-setsize'],
          requiredAttributes: ['aria-checked'],
          implicitValues: {}
        },
        'slider': {
          allowedAttributes: ['aria-valuemax', 'aria-valuemin', 'aria-valuenow', 'aria-valuetext', 'aria-disabled', 'aria-readonly'],
          requiredAttributes: ['aria-valuemax', 'aria-valuemin', 'aria-valuenow'],
          implicitValues: {}
        },
        'tab': {
          allowedAttributes: ['aria-selected', 'aria-disabled', 'aria-expanded', 'aria-haspopup', 'aria-controls'],
          requiredAttributes: [],
          implicitValues: { 'aria-selected': 'false' }
        },
        'tabpanel': {
          allowedAttributes: ['aria-labelledby'],
          requiredAttributes: [],
          implicitValues: {}
        },
        'textbox': {
          allowedAttributes: ['aria-activedescendant', 'aria-autocomplete', 'aria-multiline', 'aria-readonly', 'aria-required', 'aria-disabled'],
          requiredAttributes: [],
          implicitValues: {}
        },

        // Composite roles
        'tablist': {
          allowedAttributes: ['aria-level', 'aria-multiselectable', 'aria-orientation'],
          requiredAttributes: [],
          implicitValues: { 'aria-orientation': 'horizontal' }
        },
        'menu': {
          allowedAttributes: ['aria-activedescendant', 'aria-orientation'],
          requiredAttributes: [],
          implicitValues: { 'aria-orientation': 'vertical' }
        },
        'menubar': {
          allowedAttributes: ['aria-activedescendant', 'aria-orientation'],
          requiredAttributes: [],
          implicitValues: { 'aria-orientation': 'horizontal' }
        },
        'listbox': {
          allowedAttributes: ['aria-activedescendant', 'aria-multiselectable', 'aria-readonly', 'aria-required'],
          requiredAttributes: [],
          implicitValues: { 'aria-orientation': 'vertical' }
        },
        'tree': {
          allowedAttributes: ['aria-activedescendant', 'aria-multiselectable', 'aria-required', 'aria-orientation'],
          requiredAttributes: [],
          implicitValues: { 'aria-orientation': 'vertical' }
        },
        'grid': {
          allowedAttributes: ['aria-activedescendant', 'aria-multiselectable', 'aria-readonly'],
          requiredAttributes: [],
          implicitValues: {}
        },

        // Document structure roles
        'article': {
          allowedAttributes: ['aria-posinset', 'aria-setsize'],
          requiredAttributes: [],
          implicitValues: {}
        },
        'banner': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },
        'complementary': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },
        'contentinfo': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },
        'form': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },
        'main': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },
        'navigation': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },
        'region': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },
        'search': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: {}
        },

        // Live region roles
        'alert': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: { 'aria-live': 'assertive', 'aria-atomic': 'true' }
        },
        'log': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: { 'aria-live': 'polite' }
        },
        'status': {
          allowedAttributes: [],
          requiredAttributes: [],
          implicitValues: { 'aria-live': 'polite', 'aria-atomic': 'true' }
        },

        // Dialog role
        'dialog': {
          allowedAttributes: ['aria-modal', 'aria-labelledby', 'aria-describedby'],
          requiredAttributes: [],
          implicitValues: {}
        }
      };

      // Valid ARIA attribute values
      (window as any).ariaAttributeValues = {
        'aria-autocomplete': ['inline', 'list', 'both', 'none'],
        'aria-checked': ['true', 'false', 'mixed'],
        'aria-current': ['page', 'step', 'location', 'date', 'time', 'true', 'false'],
        'aria-dropeffect': ['copy', 'execute', 'link', 'move', 'none', 'popup'],
        'aria-expanded': ['true', 'false'],
        'aria-haspopup': ['false', 'true', 'menu', 'listbox', 'tree', 'grid', 'dialog'],
        'aria-invalid': ['grammar', 'false', 'spelling', 'true'],
        'aria-live': ['assertive', 'off', 'polite'],
        'aria-orientation': ['horizontal', 'vertical'],
        'aria-pressed': ['true', 'false', 'mixed'],
        'aria-relevant': ['additions', 'all', 'removals', 'text'],
        'aria-selected': ['true', 'false'],
        'aria-sort': ['ascending', 'descending', 'none', 'other']
      };
    });
  }

  /**
   * Validate ARIA implementation for all elements on the page
   */
  async validatePage(): Promise<ARIAValidationResult> {
    if (!this.page) throw new Error('ARIA validator not initialized');

    const result: ARIAValidationResult = {
      passed: true,
      errors: [],
      warnings: [],
      recommendations: []
    };

    // Get all elements with ARIA attributes or roles
    const ariaElements = await this.page.evaluate(() => {
      const elements = document.querySelectorAll('[role], [aria-label], [aria-labelledby], [aria-describedby], [aria-expanded], [aria-selected], [aria-checked], [aria-disabled], [aria-hidden], [aria-live]');
      
      return Array.from(elements).map((el, index) => {
        const rect = el.getBoundingClientRect();
        return {
          selector: `${el.tagName.toLowerCase()}:nth-of-type(${index + 1})`,
          role: el.getAttribute('role'),
          ariaLabel: el.getAttribute('aria-label'),
          ariaLabelledBy: el.getAttribute('aria-labelledby'),
          ariaDescribedBy: el.getAttribute('aria-describedby'),
          ariaExpanded: el.getAttribute('aria-expanded'),
          ariaSelected: el.getAttribute('aria-selected'),
          ariaChecked: el.getAttribute('aria-checked'),
          ariaDisabled: el.getAttribute('aria-disabled'),
          ariaHidden: el.getAttribute('aria-hidden'),
          ariaLive: el.getAttribute('aria-live'),
          tagName: el.tagName.toLowerCase(),
          hasTextContent: !!el.textContent?.trim(),
          isVisible: rect.width > 0 && rect.height > 0
        };
      });
    });

    // Validate each element
    for (const element of ariaElements) {
      const elementResult = await this.validateElement(element);
      
      result.errors.push(...elementResult.errors);
      result.warnings.push(...elementResult.warnings);
      result.recommendations.push(...elementResult.recommendations);
      
      if (!elementResult.passed) {
        result.passed = false;
      }
    }

    // Remove duplicate recommendations
    result.recommendations = [...new Set(result.recommendations)];

    return result;
  }

  /**
   * Validate a single ARIA element
   */
  private async validateElement(element: ARIAElement): Promise<ARIAValidationResult> {
    const result: ARIAValidationResult = {
      passed: true,
      errors: [],
      warnings: [],
      recommendations: []
    };

    // Validate role
    if (element.role) {
      const roleResult = this.validateRole(element);
      result.errors.push(...roleResult.errors);
      result.warnings.push(...roleResult.warnings);
      result.recommendations.push(...roleResult.recommendations);
      if (!roleResult.passed) result.passed = false;
    }

    // Validate accessible name
    const nameResult = this.validateAccessibleName(element);
    result.errors.push(...nameResult.errors);
    result.warnings.push(...nameResult.warnings);
    result.recommendations.push(...nameResult.recommendations);
    if (!nameResult.passed) result.passed = false;

    // Validate ARIA states and properties
    const stateResult = this.validateAriaStates(element);
    result.errors.push(...stateResult.errors);
    result.warnings.push(...stateResult.warnings);
    result.recommendations.push(...stateResult.recommendations);
    if (!stateResult.passed) result.passed = false;

    return result;
  }

  /**
   * Validate ARIA role usage
   */
  private validateRole(element: ARIAElement): ARIAValidationResult {
    const result: ARIAValidationResult = {
      passed: true,
      errors: [],
      warnings: [],
      recommendations: []
    };

    if (!element.role) return result;

    // Check if role is valid (this would require a complete ARIA role list)
    const commonRoles = [
      'button', 'link', 'checkbox', 'radio', 'textbox', 'combobox', 'listbox', 'option',
      'menu', 'menuitem', 'menubar', 'tab', 'tablist', 'tabpanel', 'dialog', 'alert',
      'status', 'log', 'main', 'navigation', 'banner', 'contentinfo', 'complementary',
      'article', 'region', 'search', 'form', 'grid', 'row', 'cell', 'columnheader',
      'rowheader', 'tree', 'treeitem', 'group', 'list', 'listitem'
    ];

    if (!commonRoles.includes(element.role)) {
      result.warnings.push(`Unknown or uncommon ARIA role: ${element.role} on ${element.selector}`);
    }

    // Check role vs semantic element conflicts
    const roleConflicts: Record<string, string[]> = {
      'button': ['a', 'input'],
      'link': ['button'],
      'textbox': ['button'],
      'heading': ['button', 'link']
    };

    if (roleConflicts[element.role]?.includes(element.tagName)) {
      result.warnings.push(`Role "${element.role}" may conflict with semantic meaning of <${element.tagName}> element`);
    }

    return result;
  }

  /**
   * Validate accessible names
   */
  private validateAccessibleName(element: ARIAElement): ARIAValidationResult {
    const result: ARIAValidationResult = {
      passed: true,
      errors: [],
      warnings: [],
      recommendations: []
    };

    // Elements that require accessible names
    const requiresName = [
      'button', 'link', 'checkbox', 'radio', 'textbox', 'combobox', 'slider',
      'tab', 'menuitem', 'option', 'treeitem', 'gridcell', 'dialog'
    ];

    const interactiveElements = ['button', 'a', 'input', 'select', 'textarea'];

    const needsName = (element.role && requiresName.includes(element.role)) ||
                     interactiveElements.includes(element.tagName);

    if (needsName) {
      const hasAccessibleName = element.ariaLabel || 
                               element.ariaLabelledBy || 
                               element.hasTextContent;

      if (!hasAccessibleName) {
        result.passed = false;
        result.errors.push(`${element.selector} (role: ${element.role || element.tagName}) requires an accessible name`);
        result.recommendations.push('Add aria-label, aria-labelledby, or text content to provide accessible names');
      }
    }

    // Validate aria-labelledby references
    if (element.ariaLabelledBy && this.page) {
      const labelIds = element.ariaLabelledBy.split(/\s+/);
      
      for (const labelId of labelIds) {
        // This would need to be validated against the actual page
        // For now, we'll add a recommendation
        result.recommendations.push(`Ensure element with id="${labelId}" exists and has text content`);
      }
    }

    // Validate aria-describedby references
    if (element.ariaDescribedBy && this.page) {
      const descIds = element.ariaDescribedBy.split(/\s+/);
      
      for (const descId of descIds) {
        result.recommendations.push(`Ensure element with id="${descId}" exists and provides helpful description`);
      }
    }

    return result;
  }

  /**
   * Validate ARIA states and properties
   */
  private validateAriaStates(element: ARIAElement): ARIAValidationResult {
    const result: ARIAValidationResult = {
      passed: true,
      errors: [],
      warnings: [],
      recommendations: []
    };

    // Validate boolean attributes
    const booleanAttrs = {
      'aria-expanded': element.ariaExpanded,
      'aria-selected': element.ariaSelected,
      'aria-checked': element.ariaChecked,
      'aria-disabled': element.ariaDisabled,
      'aria-hidden': element.ariaHidden
    };

    for (const [attr, value] of Object.entries(booleanAttrs)) {
      if (value !== null && !['true', 'false'].includes(value)) {
        if (attr === 'aria-checked' && value === 'mixed') {
          // mixed is valid for aria-checked
          continue;
        }
        
        result.passed = false;
        result.errors.push(`${attr} must be "true" or "false", got "${value}" on ${element.selector}`);
      }
    }

    // Validate aria-expanded usage
    if (element.ariaExpanded !== null) {
      const expandableRoles = ['button', 'link', 'menuitem', 'tab', 'combobox'];
      const isExpandable = (element.role && expandableRoles.includes(element.role)) ||
                          ['button', 'a'].includes(element.tagName);

      if (!isExpandable) {
        result.warnings.push(`aria-expanded used on non-expandable element: ${element.selector}`);
      }
    }

    // Validate aria-selected usage
    if (element.ariaSelected !== null) {
      const selectableRoles = ['option', 'tab', 'treeitem', 'gridcell', 'row'];
      
      if (element.role && !selectableRoles.includes(element.role)) {
        result.warnings.push(`aria-selected used on non-selectable role: ${element.role} on ${element.selector}`);
      }
    }

    // Validate aria-checked usage
    if (element.ariaChecked !== null) {
      const checkableRoles = ['checkbox', 'radio', 'menuitemcheckbox', 'menuitemradio', 'switch'];
      const checkableElements = ['input[type="checkbox"]', 'input[type="radio"]'];
      
      const isCheckable = (element.role && checkableRoles.includes(element.role)) ||
                         (element.tagName === 'input' && ['checkbox', 'radio'].includes(element.tagName));

      if (!isCheckable) {
        result.warnings.push(`aria-checked used on non-checkable element: ${element.selector}`);
      }
    }

    // Validate aria-hidden
    if (element.ariaHidden === 'true') {
      const interactiveElements = ['button', 'a', 'input', 'select', 'textarea'];
      const interactiveRoles = ['button', 'link', 'textbox', 'combobox', 'listbox'];
      
      const isInteractive = interactiveElements.includes(element.tagName) ||
                           (element.role && interactiveRoles.includes(element.role));

      if (isInteractive) {
        result.passed = false;
        result.errors.push(`aria-hidden="true" should not be used on focusable elements: ${element.selector}`);
      }
    }

    return result;
  }

  /**
   * Validate live regions
   */
  async validateLiveRegions(): Promise<ARIAValidationResult> {
    if (!this.page) throw new Error('ARIA validator not initialized');

    const result: ARIAValidationResult = {
      passed: true,
      errors: [],
      warnings: [],
      recommendations: []
    };

    const liveRegions = await this.page.locator('[aria-live], [role="status"], [role="alert"], [role="log"]').all();

    for (const region of liveRegions) {
      const ariaLive = await region.getAttribute('aria-live');
      const role = await region.getAttribute('role');
      
      // Validate aria-live values
      if (ariaLive && !['polite', 'assertive', 'off'].includes(ariaLive)) {
        result.passed = false;
        result.errors.push(`Invalid aria-live value: "${ariaLive}". Must be "polite", "assertive", or "off"`);
      }

      // Check for aria-atomic
      const ariaAtomic = await region.getAttribute('aria-atomic');
      if (role === 'alert' || role === 'status') {
        if (ariaAtomic !== 'true') {
          result.warnings.push(`${role} elements should typically have aria-atomic="true"`);
        }
      }

      // Check for empty live regions
      const textContent = await region.textContent();
      if (!textContent?.trim()) {
        result.warnings.push('Live region is empty - ensure it will be populated with meaningful updates');
      }
    }

    return result;
  }

  /**
   * Generate comprehensive ARIA report
   */
  async generateARIAReport(): Promise<{
    summary: {
      totalElements: number;
      validElements: number;
      elementsWithErrors: number;
      elementsWithWarnings: number;
    };
    validation: ARIAValidationResult;
    liveRegionValidation: ARIAValidationResult;
    bestPracticeRecommendations: string[];
  }> {
    const validation = await this.validatePage();
    const liveRegionValidation = await this.validateLiveRegions();

    // Count elements
    const ariaElements = await this.page!.locator('[role], [aria-label], [aria-labelledby], [aria-describedby], [aria-expanded], [aria-selected], [aria-checked], [aria-disabled], [aria-hidden], [aria-live]').count();

    const bestPracticeRecommendations = [
      'Use semantic HTML elements before adding ARIA roles',
      'Ensure all interactive elements have accessible names',
      'Test with actual assistive technology users',
      'Keep ARIA labels concise but descriptive',
      'Use aria-describedby for additional helpful information',
      'Implement proper focus management in dynamic content',
      'Test keyboard navigation with screen readers',
      'Ensure live regions announce important updates clearly'
    ];

    return {
      summary: {
        totalElements: ariaElements,
        validElements: ariaElements - validation.errors.length,
        elementsWithErrors: validation.errors.length,
        elementsWithWarnings: validation.warnings.length
      },
      validation,
      liveRegionValidation,
      bestPracticeRecommendations
    };
  }
}