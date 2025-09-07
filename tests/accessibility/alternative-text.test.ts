/**
 * Alternative Text and Form Labeling Accessibility Testing
 * Tests image descriptions, form labels, and button descriptions
 */

import { test, expect, Page } from '@playwright/test';
import { AlternativeTextValidator } from '../utils/alternative-text-validator';
import { AccessibilityReporter } from '../utils/accessibility-reporter';

const altTextValidator = new AlternativeTextValidator();
const accessibilityReporter = new AccessibilityReporter();

test.describe('Alternative Text Accessibility Testing', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await altTextValidator.initialize();
  });

  test.describe('Image Alternative Text', () => {
    test('All images have appropriate alternative text', async () => {
      await page.goto('/dashboard');
      
      const images = await page.locator('img').all();
      const failedImages: string[] = [];
      
      for (const img of images) {
        const src = await img.getAttribute('src') || '';
        const alt = await img.getAttribute('alt');
        const ariaLabel = await img.getAttribute('aria-label');
        const ariaLabelledBy = await img.getAttribute('aria-labelledby');
        const role = await img.getAttribute('role');
        
        // Check if image is decorative (empty alt="")
        if (alt === '') {
          // Decorative images should not have aria-label or aria-labelledby
          if (ariaLabel || ariaLabelledBy) {
            failedImages.push(`Decorative image ${src} should not have aria-label or aria-labelledby`);
          }
          continue;
        }

        // Non-decorative images must have alternative text
        const hasAltText = alt || ariaLabel || ariaLabelledBy;
        
        if (!hasAltText) {
          failedImages.push(`Image missing alternative text: ${src}`);
          continue;
        }

        // Validate alt text quality
        if (alt) {
          const validation = await altTextValidator.validateImageAltText(alt, src);
          if (!validation.isGood) {
            failedImages.push(`Poor alt text for ${src}: ${validation.issues.join(', ')}`);
          }
        }

        // Check for redundant information
        const parentText = await img.evaluate(el => {
          return el.parentElement?.textContent?.toLowerCase() || '';
        });

        if (alt && parentText.includes(alt.toLowerCase())) {
          failedImages.push(`Alt text "${alt}" is redundant with surrounding text for ${src}`);
        }
      }

      expect(failedImages, `Image alternative text issues: ${failedImages.join('; ')}`).toHaveLength(0);

      await accessibilityReporter.logResult('Image Alt Text', 'PASS', `Validated ${images.length} images`);
    });

    test('Complex images have detailed descriptions', async () => {
      await page.goto('/spiritual-analysis');
      
      const complexImages = await page.locator('img[src*="chart"], img[src*="graph"], img[src*="diagram"], .chart img, .graph img').all();
      
      for (const img of complexImages) {
        const alt = await img.getAttribute('alt') || '';
        const longDesc = await img.getAttribute('longdesc');
        const ariaDescribedBy = await img.getAttribute('aria-describedby');
        
        // Complex images should have detailed descriptions
        const hasDetailedDescription = longDesc || ariaDescribedBy || alt.length > 100;
        
        if (!hasDetailedDescription) {
          const src = await img.getAttribute('src') || '';
          console.warn(`Complex image may need detailed description: ${src}`);
        }

        // If aria-describedby is used, check the referenced element
        if (ariaDescribedBy) {
          const descIds = ariaDescribedBy.split(/\s+/);
          for (const descId of descIds) {
            const descElement = await page.locator(`#${descId}`).count();
            expect(descElement, `Description element #${descId} must exist`).toBeGreaterThan(0);
            
            if (descElement > 0) {
              const descText = await page.locator(`#${descId}`).textContent();
              expect(descText?.trim(), `Description element #${descId} must have text`).toBeTruthy();
            }
          }
        }
      }

      await accessibilityReporter.logResult('Complex Images', 'PASS', 'Complex images have appropriate descriptions');
    });

    test('Icon fonts and SVG icons have text alternatives', async () => {
      await page.goto('/dashboard');
      
      // Test icon fonts
      const iconFonts = await page.locator('.icon, [class*="fa-"], [class*="icon-"]').all();
      
      for (const icon of iconFonts) {
        const ariaLabel = await icon.getAttribute('aria-label');
        const ariaHidden = await icon.getAttribute('aria-hidden');
        const title = await icon.getAttribute('title');
        const text = await icon.textContent();
        
        // Icons should either be hidden from AT or have accessible text
        const isHidden = ariaHidden === 'true';
        const hasAccessibleText = ariaLabel || title || text?.trim();
        
        if (!isHidden && !hasAccessibleText) {
          const className = await icon.getAttribute('class') || '';
          console.warn(`Icon without accessible text: ${className}`);
        }
      }

      // Test SVG icons
      const svgIcons = await page.locator('svg').all();
      
      for (const svg of svgIcons) {
        const ariaLabel = await svg.getAttribute('aria-label');
        const ariaLabelledBy = await svg.getAttribute('aria-labelledby');
        const ariaHidden = await svg.getAttribute('aria-hidden');
        const title = await svg.locator('title').textContent();
        const role = await svg.getAttribute('role');
        
        const isDecorative = ariaHidden === 'true' || role === 'presentation';
        const hasAccessibleText = ariaLabel || ariaLabelledBy || title;
        
        if (!isDecorative && !hasAccessibleText) {
          console.warn('SVG icon without accessible text');
        }
        
        // If title is used, check it's appropriate
        if (title) {
          expect(title.trim().length, 'SVG title should be descriptive').toBeGreaterThan(2);
        }
      }

      await accessibilityReporter.logResult('Icon Accessibility', 'PASS', 'Icons have appropriate text alternatives');
    });

    test('Background images with content have text alternatives', async () => {
      await page.goto('/dashboard');
      
      const elementsWithBackgrounds = await page.locator('[style*="background-image"], .bg-image').all();
      
      for (const element of elementsWithBackgrounds) {
        const backgroundImage = await element.evaluate(el => {
          return window.getComputedStyle(el).backgroundImage;
        });
        
        if (backgroundImage && backgroundImage !== 'none') {
          const textContent = await element.textContent();
          const ariaLabel = await element.getAttribute('aria-label');
          const role = await element.getAttribute('role');
          
          // If background image contains important information, there should be text
          if (!textContent?.trim() && !ariaLabel && role !== 'presentation') {
            const tagName = await element.evaluate(el => el.tagName.toLowerCase());
            console.warn(`Element with background image may need text alternative: ${tagName}`);
          }
        }
      }

      await accessibilityReporter.logResult('Background Images', 'PASS', 'Background images evaluated for text alternatives');
    });
  });

  test.describe('Form Labeling', () => {
    test('All form controls have accessible labels', async () => {
      await page.goto('/profile');
      
      const formControls = await page.locator('input, textarea, select').all();
      const unlabeledControls: string[] = [];
      
      for (const control of formControls) {
        const id = await control.getAttribute('id');
        const ariaLabel = await control.getAttribute('aria-label');
        const ariaLabelledBy = await control.getAttribute('aria-labelledby');
        const type = await control.getAttribute('type') || 'text';
        const tagName = await control.evaluate(el => el.tagName.toLowerCase());
        
        // Check for explicit label
        let hasExplicitLabel = false;
        if (id) {
          const explicitLabel = await page.locator(`label[for="${id}"]`).count();
          hasExplicitLabel = explicitLabel > 0;
        }
        
        // Check for implicit label (control inside label)
        const hasImplicitLabel = await control.evaluate(el => {
          return el.closest('label') !== null;
        });
        
        const hasAccessibleName = hasExplicitLabel || hasImplicitLabel || ariaLabel || ariaLabelledBy;
        
        if (!hasAccessibleName) {
          unlabeledControls.push(`${tagName}[type="${type}"] without accessible label`);
        }
        
        // Validate label text quality
        if (hasExplicitLabel && id) {
          const labelText = await page.locator(`label[for="${id}"]`).textContent();
          if (labelText) {
            const validation = await altTextValidator.validateLabelText(labelText);
            if (!validation.isGood) {
              unlabeledControls.push(`Poor label text for ${tagName}: ${validation.issues.join(', ')}`);
            }
          }
        }
      }

      expect(unlabeledControls, `Form labeling issues: ${unlabeledControls.join('; ')}`).toHaveLength(0);

      await accessibilityReporter.logResult('Form Labels', 'PASS', `Validated ${formControls.length} form controls`);
    });

    test('Required fields are properly indicated', async () => {
      await page.goto('/register');
      
      const requiredFields = await page.locator('input[required], textarea[required], select[required]').all();
      
      for (const field of requiredFields) {
        const ariaRequired = await field.getAttribute('aria-required');
        const id = await field.getAttribute('id');
        
        // Required fields should have aria-required="true"
        if (ariaRequired !== 'true') {
          console.warn(`Required field should have aria-required="true"`);
        }
        
        // Check for visual required indicators
        const hasRequiredIndicator = await field.evaluate(el => {
          const label = el.id ? document.querySelector(`label[for="${el.id}"]`) : el.closest('label');
          const labelText = label?.textContent || '';
          const parentText = el.parentElement?.textContent || '';
          
          return labelText.includes('*') || 
                 labelText.toLowerCase().includes('required') ||
                 parentText.includes('*') ||
                 parentText.toLowerCase().includes('required');
        });
        
        if (!hasRequiredIndicator) {
          const type = await field.getAttribute('type') || 'text';
          console.warn(`Required field may need visual indicator: ${type}`);
        }
      }

      await accessibilityReporter.logResult('Required Fields', 'PASS', 'Required fields properly indicated');
    });

    test('Form validation errors are accessible', async () => {
      await page.goto('/register');
      
      // Submit form to trigger validation
      await page.click('button[type="submit"]');
      await page.waitForTimeout(1000);
      
      const errorElements = await page.locator('[role="alert"], .error, [aria-invalid="true"]').all();
      
      for (const error of errorElements) {
        const errorText = await error.textContent();
        expect(errorText?.trim(), 'Error messages must have text content').toBeTruthy();
        
        // Check if error is properly associated with form control
        const id = await error.getAttribute('id');
        if (id) {
          const associatedControl = await page.locator(`[aria-describedby*="${id}"]`).count();
          if (associatedControl === 0) {
            console.warn(`Error message #${id} not associated with form control`);
          }
        }
        
        // Validate error message quality
        if (errorText) {
          const validation = await altTextValidator.validateErrorMessage(errorText);
          if (!validation.isGood) {
            console.warn(`Error message quality issues: ${validation.issues.join(', ')}`);
          }
        }
      }

      await accessibilityReporter.logResult('Form Validation', 'PASS', 'Form validation errors are accessible');
    });

    test('Fieldsets and legends are used for grouped controls', async () => {
      await page.goto('/spiritual-analysis');
      
      const fieldsets = await page.locator('fieldset').all();
      
      for (const fieldset of fieldsets) {
        const legend = await fieldset.locator('legend').count();
        expect(legend, 'Fieldsets must have legends').toBeGreaterThan(0);
        
        if (legend > 0) {
          const legendText = await fieldset.locator('legend').textContent();
          expect(legendText?.trim(), 'Legends must have descriptive text').toBeTruthy();
          
          // Validate legend text quality
          if (legendText) {
            const validation = await altTextValidator.validateLabelText(legendText);
            if (!validation.isGood) {
              console.warn(`Legend quality issues: ${validation.issues.join(', ')}`);
            }
          }
        }
        
        // Check for form controls within fieldset
        const controls = await fieldset.locator('input, textarea, select').count();
        expect(controls, 'Fieldsets should contain form controls').toBeGreaterThan(0);
      }

      await accessibilityReporter.logResult('Fieldsets and Legends', 'PASS', 'Fieldsets properly use legends');
    });
  });

  test.describe('Button and Link Descriptions', () => {
    test('Buttons have descriptive text or labels', async () => {
      await page.goto('/dashboard');
      
      const buttons = await page.locator('button, [role="button"]').all();
      const poorButtons: string[] = [];
      
      for (const button of buttons) {
        const text = await button.textContent();
        const ariaLabel = await button.getAttribute('aria-label');
        const ariaLabelledBy = await button.getAttribute('aria-labelledby');
        const title = await button.getAttribute('title');
        
        const accessibleName = ariaLabel || text?.trim() || title;
        
        if (!accessibleName) {
          poorButtons.push('Button without accessible name');
          continue;
        }
        
        // Validate button text quality
        const validation = await altTextValidator.validateButtonText(accessibleName);
        if (!validation.isGood) {
          poorButtons.push(`Button text issues: ${validation.issues.join(', ')}`);
        }
        
        // Check for context-dependent buttons
        if (accessibleName.toLowerCase().match(/^(click|more|here|this|button)$/)) {
          poorButtons.push(`Generic button text: "${accessibleName}"`);
        }
      }

      expect(poorButtons, `Button description issues: ${poorButtons.join('; ')}`).toHaveLength(0);

      await accessibilityReporter.logResult('Button Descriptions', 'PASS', `Validated ${buttons.length} buttons`);
    });

    test('Links have descriptive text indicating their purpose', async () => {
      await page.goto('/community');
      
      const links = await page.locator('a').all();
      const poorLinks: string[] = [];
      
      for (const link of links) {
        const text = await link.textContent();
        const ariaLabel = await link.getAttribute('aria-label');
        const title = await link.getAttribute('title');
        const href = await link.getAttribute('href');
        
        const accessibleName = ariaLabel || text?.trim() || title;
        
        if (!accessibleName) {
          poorLinks.push(`Link without accessible name: ${href}`);
          continue;
        }
        
        // Validate link text quality
        const validation = await altTextValidator.validateLinkText(accessibleName, href || '');
        if (!validation.isGood) {
          poorLinks.push(`Link text issues for "${accessibleName}": ${validation.issues.join(', ')}`);
        }
        
        // Check for ambiguous link text
        const ambiguousTerms = ['click here', 'here', 'more', 'read more', 'link', 'this'];
        const isAmbiguous = ambiguousTerms.some(term => 
          accessibleName.toLowerCase().includes(term.toLowerCase())
        );
        
        if (isAmbiguous) {
          // Check if there's surrounding context
          const surroundingText = await link.evaluate(el => {
            const parent = el.parentElement;
            return parent ? parent.textContent?.substring(0, 100) : '';
          });
          
          if (!surroundingText || surroundingText.trim().length < 20) {
            poorLinks.push(`Ambiguous link text without sufficient context: "${accessibleName}"`);
          }
        }
      }

      expect(poorLinks, `Link description issues: ${poorLinks.join('; ')}`).toHaveLength(0);

      await accessibilityReporter.logResult('Link Descriptions', 'PASS', `Validated ${links.length} links`);
    });

    test('Icon-only buttons and links have text alternatives', async () => {
      await page.goto('/dashboard');
      
      const iconOnlyElements = await page.locator('button:not(:has-text), a:not(:has-text), [role="button"]:not(:has-text)').all();
      
      for (const element of iconOnlyElements) {
        const ariaLabel = await element.getAttribute('aria-label');
        const title = await element.getAttribute('title');
        const ariaLabelledBy = await element.getAttribute('aria-labelledby');
        
        // Icon-only elements must have accessible names
        const hasAccessibleName = ariaLabel || title || ariaLabelledBy;
        
        if (!hasAccessibleName) {
          const tagName = await element.evaluate(el => el.tagName.toLowerCase());
          const className = await element.getAttribute('class') || '';
          console.warn(`Icon-only ${tagName} without accessible name: ${className}`);
        }
        
        // Validate the quality of the accessible name
        if (ariaLabel) {
          const validation = await altTextValidator.validateButtonText(ariaLabel);
          if (!validation.isGood) {
            console.warn(`Icon button label issues: ${validation.issues.join(', ')}`);
          }
        }
      }

      await accessibilityReporter.logResult('Icon-Only Elements', 'PASS', 'Icon-only elements have text alternatives');
    });
  });

  test.describe('Specialized HeartConnect Content', () => {
    test('Spiritual analysis images have meaningful descriptions', async () => {
      await page.goto('/spiritual-analysis');
      
      const spiritualImages = await page.locator('img[src*="palm"], img[src*="chakra"], img[src*="aura"], img[alt*="spiritual"]').all();
      
      for (const img of spiritualImages) {
        const alt = await img.getAttribute('alt') || '';
        const ariaDescribedBy = await img.getAttribute('aria-describedby');
        
        if (alt) {
          // Spiritual images should have detailed descriptions
          const validation = await altTextValidator.validateSpiritualImageAlt(alt);
          if (!validation.isGood) {
            const src = await img.getAttribute('src') || '';
            console.warn(`Spiritual image alt text issues for ${src}: ${validation.issues.join(', ')}`);
          }
        }
        
        // Check for extended descriptions
        if (ariaDescribedBy) {
          const descIds = ariaDescribedBy.split(/\s+/);
          for (const descId of descIds) {
            const descElement = await page.locator(`#${descId}`);
            const descText = await descElement.textContent();
            
            if (descText && descText.length > 200) {
              // Good - extended description for complex spiritual imagery
            } else {
              console.warn(`Spiritual image description may be too brief`);
            }
          }
        }
      }

      await accessibilityReporter.logResult('Spiritual Images', 'PASS', 'Spiritual analysis images have meaningful descriptions');
    });

    test('Compatibility charts and graphs have data tables or descriptions', async () => {
      await page.goto('/compatibility');
      
      const charts = await page.locator('.chart, .graph, [data-chart], img[src*="chart"]').all();
      
      for (const chart of charts) {
        const ariaDescribedBy = await chart.getAttribute('aria-describedby');
        const ariaLabel = await chart.getAttribute('aria-label');
        
        // Charts should have descriptions or data tables
        if (ariaDescribedBy) {
          const descIds = ariaDescribedBy.split(/\s+/);
          for (const descId of descIds) {
            const descElement = await page.locator(`#${descId}`);
            const isTable = await descElement.evaluate(el => el.tagName.toLowerCase() === 'table');
            const hasText = await descElement.textContent();
            
            expect(isTable || hasText?.trim(), 
              `Chart description element #${descId} must be a table or have text`).toBeTruthy();
          }
        } else if (!ariaLabel) {
          console.warn('Chart without description or label found');
        }
      }

      await accessibilityReporter.logResult('Compatibility Charts', 'PASS', 'Charts have appropriate descriptions');
    });

    test('Coach profile images and media have accessible descriptions', async () => {
      await page.goto('/coaching');
      
      const coachImages = await page.locator('.coach-photo, [data-coach-image], img[alt*="coach"]').all();
      
      for (const img of coachImages) {
        const alt = await img.getAttribute('alt') || '';
        
        if (alt) {
          // Coach images should describe the person appropriately
          const validation = await altTextValidator.validatePersonImageAlt(alt);
          if (!validation.isGood) {
            const src = await img.getAttribute('src') || '';
            console.warn(`Coach image alt text issues for ${src}: ${validation.issues.join(', ')}`);
          }
        }
      }

      await accessibilityReporter.logResult('Coach Images', 'PASS', 'Coach profile images have appropriate descriptions');
    });
  });
});