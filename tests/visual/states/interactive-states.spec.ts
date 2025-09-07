import { test, expect } from '@playwright/test';

/**
 * Interactive States Visual Testing
 * Captures UI components in various interactive states including modals,
 * forms, dynamic content, error states, and loading states
 */

test.describe('Interactive States Visual Testing', () => {

  test.beforeEach(async ({ page }) => {
    // Disable animations for consistent screenshots
    await page.addInitScript(() => {
      const style = document.createElement('style');
      style.textContent = `
        *, *::before, *::after {
          animation-duration: 0s !important;
          animation-delay: 0s !important;
          transition-duration: 0s !important;
          transition-delay: 0s !important;
        }
      `;
      document.head.appendChild(style);
    });

    // Mock authentication for authenticated states
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        user: {
          id: 'test-user-id',
          email: 'test@heartconnect.app',
          user_metadata: {
            full_name: 'Test User'
          }
        }
      }));
    });
  });

  // Modal States
  test.describe('Modal and Dialog States', () => {
    test('pair-code-creation-modal-states', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Trigger pair code modal
      const createButton = page.locator('[data-testid="create-pair-code"], button:has-text("Create Pair Code")');
      
      if (await createButton.first().isVisible()) {
        await createButton.first().click();
        await page.waitForTimeout(300);

        const modal = page.locator('[role="dialog"], [data-testid="pair-code-modal"]').first();
        
        if (await modal.isVisible()) {
          // Empty modal state
          await expect(modal).toHaveScreenshot('pair-code-modal-empty.png');

          // Fill some fields
          const nameInput = modal.locator('input[name="name"], input[placeholder*="name"]').first();
          if (await nameInput.isVisible()) {
            await nameInput.fill('Test Pair Code');
            await expect(modal).toHaveScreenshot('pair-code-modal-filled.png');
          }

          // Validation error state
          const submitButton = modal.locator('button[type="submit"], button:has-text("Create")').first();
          if (await submitButton.isVisible()) {
            await nameInput.fill(''); // Clear to trigger validation
            await submitButton.click();
            await page.waitForTimeout(500);
            await expect(modal).toHaveScreenshot('pair-code-modal-validation-error.png');
          }
        }
      }
    });

    test('compatibility-result-detail-modal', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      // Wait for compatibility results to load
      await page.waitForTimeout(2000);

      const resultCard = page.locator('[data-testid="compatibility-card"], .compatibility-result-card').first();
      
      if (await resultCard.isVisible()) {
        await resultCard.click();
        await page.waitForTimeout(500);

        const modal = page.locator('[role="dialog"], [data-testid="compatibility-modal"]').first();
        
        if (await modal.isVisible()) {
          await expect(modal).toHaveScreenshot('compatibility-detail-modal.png');

          // Test different tabs if available
          const tabs = modal.locator('[role="tab"], .tab-button');
          const tabCount = await tabs.count();
          
          for (let i = 0; i < Math.min(tabCount, 3); i++) {
            await tabs.nth(i).click();
            await page.waitForTimeout(300);
            const tabName = await tabs.nth(i).textContent() || `tab-${i}`;
            await expect(modal).toHaveScreenshot(`compatibility-modal-${tabName.toLowerCase().replace(/\s+/g, '-')}.png`);
          }
        }
      }
    });

    test('profile-edit-modal-states', async ({ page }) => {
      await page.goto('/profile');
      await page.waitForLoadState('networkidle');

      const editButton = page.locator('[data-testid="edit-profile"], button:has-text("Edit")').first();
      
      if (await editButton.isVisible()) {
        await editButton.click();
        await page.waitForTimeout(300);

        const modal = page.locator('[role="dialog"], [data-testid="profile-modal"]').first();
        
        if (await modal.isVisible()) {
          // Initial state
          await expect(modal).toHaveScreenshot('profile-edit-modal-initial.png');

          // Modified state
          const nameInput = modal.locator('input[name="name"], input[name="full_name"]').first();
          if (await nameInput.isVisible()) {
            await nameInput.fill('Updated Name');
            await expect(modal).toHaveScreenshot('profile-edit-modal-modified.png');
          }

          // Unsaved changes warning
          const cancelButton = modal.locator('button:has-text("Cancel")').first();
          if (await cancelButton.isVisible()) {
            await cancelButton.click();
            await page.waitForTimeout(300);
            
            const confirmDialog = page.locator('[role="dialog"]:has-text("unsaved"), [data-testid="confirm-dialog"]');
            if (await confirmDialog.isVisible()) {
              await expect(confirmDialog).toHaveScreenshot('unsaved-changes-dialog.png');
            }
          }
        }
      }
    });
  });

  // Form States
  test.describe('Form Interactive States', () => {
    test('registration-form-multi-step-states', async ({ page }) => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      await expect(form).toBeVisible();

      // Step 1: Basic information
      await expect(form).toHaveScreenshot('registration-step-1-empty.png');

      // Fill step 1
      const emailInput = form.locator('input[type="email"]');
      const passwordInput = form.locator('input[type="password"]');
      
      if (await emailInput.isVisible()) {
        await emailInput.fill('test@example.com');
        await expect(form).toHaveScreenshot('registration-step-1-email-filled.png');
      }
      
      if (await passwordInput.isVisible()) {
        await passwordInput.fill('SecurePass123!');
        await expect(form).toHaveScreenshot('registration-step-1-password-filled.png');
      }

      // Password strength indicator
      const strengthIndicator = form.locator('[data-testid="password-strength"], .password-strength');
      if (await strengthIndicator.isVisible()) {
        await expect(strengthIndicator).toHaveScreenshot('password-strength-indicator.png');
      }

      // Next step button
      const nextButton = form.locator('button:has-text("Next"), [data-testid="next-step"]');
      if (await nextButton.isVisible()) {
        await nextButton.click();
        await page.waitForTimeout(500);
        await expect(form).toHaveScreenshot('registration-step-2.png');
      }
    });

    test('spiritual-preferences-form-states', async ({ page }) => {
      await page.goto('/profile/spiritual-preferences');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form, [data-testid="spiritual-form"]').first();
      
      if (await form.isVisible()) {
        // Empty state
        await expect(form).toHaveScreenshot('spiritual-preferences-empty.png');

        // Select astrology preferences
        const astrologySection = form.locator('[data-section="astrology"], .astrology-section');
        if (await astrologySection.isVisible()) {
          const checkboxes = astrologySection.locator('input[type="checkbox"]');
          const checkboxCount = await checkboxes.count();
          
          for (let i = 0; i < Math.min(checkboxCount, 3); i++) {
            await checkboxes.nth(i).check();
            await page.waitForTimeout(100);
          }
          
          await expect(form).toHaveScreenshot('spiritual-preferences-astrology-selected.png');
        }

        // Select palmistry preferences
        const palmistrySection = form.locator('[data-section="palmistry"], .palmistry-section');
        if (await palmistrySection.isVisible()) {
          const radios = palmistrySection.locator('input[type="radio"]');
          const radioCount = await radios.count();
          
          if (radioCount > 0) {
            await radios.first().check();
            await expect(form).toHaveScreenshot('spiritual-preferences-palmistry-selected.png');
          }
        }
      }
    });

    test('compatibility-form-dynamic-states', async ({ page }) => {
      await page.goto('/compatibility/new');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form, [data-testid="compatibility-form"]').first();
      
      if (await form.isVisible()) {
        // Initial state
        await expect(form).toHaveScreenshot('compatibility-form-initial.png');

        // Partner selection mode
        const partnerSelect = form.locator('select[name="partner"], [data-testid="partner-select"]');
        if (await partnerSelect.isVisible()) {
          await partnerSelect.selectOption({ index: 1 });
          await page.waitForTimeout(300);
          await expect(form).toHaveScreenshot('compatibility-form-partner-selected.png');
        }

        // Analysis type selection
        const analysisTypes = form.locator('input[name="analysis_type"]');
        const typeCount = await analysisTypes.count();
        
        for (let i = 0; i < Math.min(typeCount, 2); i++) {
          await analysisTypes.nth(i).check();
          await page.waitForTimeout(200);
          await expect(form).toHaveScreenshot(`compatibility-form-analysis-${i + 1}.png`);
        }
      }
    });
  });

  // Loading and Processing States
  test.describe('Loading and Processing States', () => {
    test('compatibility-analysis-processing', async ({ page }) => {
      await page.goto('/compatibility/new');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      const submitButton = form.locator('button[type="submit"]');
      
      if (await form.isVisible() && await submitButton.isVisible()) {
        // Fill minimum required fields
        const requiredFields = form.locator('input[required], select[required]');
        const fieldCount = await requiredFields.count();
        
        for (let i = 0; i < fieldCount; i++) {
          const field = requiredFields.nth(i);
          const tagName = await field.evaluate(el => el.tagName.toLowerCase());
          
          if (tagName === 'input') {
            await field.fill('Test value');
          } else if (tagName === 'select') {
            await field.selectOption({ index: 1 });
          }
        }

        // Submit form to trigger loading state
        await submitButton.click();
        
        // Capture loading state immediately
        const loadingIndicator = page.locator('[data-testid="loading"], .loading, .spinner');
        if (await loadingIndicator.isVisible({ timeout: 2000 })) {
          await expect(loadingIndicator).toHaveScreenshot('compatibility-analysis-loading.png');
        }

        // Capture processing message
        const processingMessage = page.locator('[data-testid="processing-message"]');
        if (await processingMessage.isVisible()) {
          await expect(processingMessage).toHaveScreenshot('compatibility-processing-message.png');
        }
      }
    });

    test('ai-chat-typing-indicator', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      const chatInput = page.locator('[data-testid="chat-input"], input[placeholder*="message"], textarea[placeholder*="message"]');
      
      if (await chatInput.isVisible()) {
        await chatInput.fill('Tell me about spiritual compatibility');
        await page.keyboard.press('Enter');
        
        // Capture typing indicator
        const typingIndicator = page.locator('[data-testid="typing-indicator"], .typing-indicator');
        if (await typingIndicator.isVisible({ timeout: 3000 })) {
          await expect(typingIndicator).toHaveScreenshot('ai-chat-typing-indicator.png');
        }
      }
    });

    test('file-upload-progress-states', async ({ page }) => {
      await page.goto('/analysis/handwriting');
      await page.waitForLoadState('networkidle');

      const fileInput = page.locator('input[type="file"]');
      const uploadArea = page.locator('[data-testid="upload-area"], .upload-dropzone');
      
      if (await uploadArea.isVisible()) {
        // Empty upload area
        await expect(uploadArea).toHaveScreenshot('file-upload-empty.png');

        // Drag over state (simulate)
        await uploadArea.hover();
        await page.dispatchEvent('[data-testid="upload-area"]', 'dragover');
        await page.waitForTimeout(200);
        await expect(uploadArea).toHaveScreenshot('file-upload-dragover.png');

        // If file input is visible, test upload progress
        if (await fileInput.isVisible()) {
          // Create a test file
          const testFile = {
            name: 'handwriting-sample.jpg',
            type: 'image/jpeg',
            size: 1024 * 1024 // 1MB
          };

          // Simulate file selection
          await fileInput.setInputFiles([{
            name: testFile.name,
            mimeType: testFile.type,
            buffer: Buffer.alloc(testFile.size, 0)
          }]);

          await page.waitForTimeout(500);

          // Capture progress indicator
          const progressBar = page.locator('[data-testid="upload-progress"], .progress-bar');
          if (await progressBar.isVisible()) {
            await expect(progressBar).toHaveScreenshot('file-upload-progress.png');
          }
        }
      }
    });
  });

  // Error States
  test.describe('Error States', () => {
    test('form-validation-errors', async ({ page }) => {
      await page.goto('/register');
      await page.waitForLoadState('networkidle');

      const form = page.locator('form').first();
      const submitButton = form.locator('button[type="submit"]');
      
      // Trigger validation by submitting empty form
      await submitButton.click();
      await page.waitForTimeout(500);
      
      await expect(form).toHaveScreenshot('registration-form-validation-errors.png');

      // Test individual field errors
      const emailInput = form.locator('input[type="email"]');
      if (await emailInput.isVisible()) {
        await emailInput.fill('invalid-email');
        await emailInput.blur();
        await page.waitForTimeout(300);
        
        const emailError = form.locator('[data-testid="email-error"], .field-error');
        if (await emailError.isVisible()) {
          await expect(emailError).toHaveScreenshot('email-validation-error.png');
        }
      }

      // Password requirements error
      const passwordInput = form.locator('input[type="password"]');
      if (await passwordInput.isVisible()) {
        await passwordInput.fill('weak');
        await passwordInput.blur();
        await page.waitForTimeout(300);
        
        const passwordError = form.locator('[data-testid="password-error"], .password-requirements');
        if (await passwordError.isVisible()) {
          await expect(passwordError).toHaveScreenshot('password-requirements-error.png');
        }
      }
    });

    test('api-error-states', async ({ page }) => {
      // Mock API errors
      await page.route('**/api/**', route => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Server Error', message: 'Internal server error occurred' })
        });
      });

      await page.goto('/dashboard');
      await page.waitForTimeout(2000);

      // Look for error message display
      const errorMessage = page.locator('[data-testid="error-message"], .error-banner, .alert-error');
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toHaveScreenshot('api-error-banner.png');
      }

      // Error boundary state
      const errorBoundary = page.locator('[data-testid="error-boundary"]');
      if (await errorBoundary.isVisible()) {
        await expect(errorBoundary).toHaveScreenshot('error-boundary-api-error.png');
      }
    });

    test('network-offline-state', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Simulate offline state
      await page.context().setOffline(true);
      
      // Try to perform an action that requires network
      const refreshButton = page.locator('[data-testid="refresh"], button:has-text("Refresh")');
      if (await refreshButton.isVisible()) {
        await refreshButton.click();
        await page.waitForTimeout(1000);
      }

      // Look for offline indicator
      const offlineIndicator = page.locator('[data-testid="offline-indicator"], .offline-banner');
      if (await offlineIndicator.isVisible()) {
        await expect(offlineIndicator).toHaveScreenshot('network-offline-indicator.png');
      }

      // Restore network
      await page.context().setOffline(false);
    });
  });

  // Dynamic Content States
  test.describe('Dynamic Content States', () => {
    test('search-results-states', async ({ page }) => {
      await page.goto('/community/search');
      await page.waitForLoadState('networkidle');

      const searchInput = page.locator('input[type="search"], input[placeholder*="search"]');
      const resultsContainer = page.locator('[data-testid="search-results"], .search-results');
      
      if (await searchInput.isVisible()) {
        // Empty search state
        await expect(page).toHaveScreenshot('search-empty-state.png');

        // Search in progress
        await searchInput.fill('spiritual compatibility');
        await page.waitForTimeout(500);
        
        if (await resultsContainer.isVisible()) {
          await expect(resultsContainer).toHaveScreenshot('search-results-loading.png');
          
          // Wait for results
          await page.waitForTimeout(2000);
          await expect(resultsContainer).toHaveScreenshot('search-results-populated.png');
        }

        // No results state
        await searchInput.fill('xyz123nonexistent');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1000);
        
        const noResults = page.locator('[data-testid="no-results"], .no-results');
        if (await noResults.isVisible()) {
          await expect(noResults).toHaveScreenshot('search-no-results.png');
        }
      }
    });

    test('notification-states', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Look for notification bell/indicator
      const notificationBell = page.locator('[data-testid="notifications"], .notification-bell');
      
      if (await notificationBell.isVisible()) {
        // Notification indicator with count
        await expect(notificationBell).toHaveScreenshot('notification-bell-with-count.png');

        // Open notifications dropdown
        await notificationBell.click();
        await page.waitForTimeout(300);
        
        const notificationDropdown = page.locator('[data-testid="notification-dropdown"], .notification-menu');
        if (await notificationDropdown.isVisible()) {
          await expect(notificationDropdown).toHaveScreenshot('notification-dropdown-list.png');
        }
      }
    });

    test('compatibility-score-animation-states', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      // Wait for compatibility scores to load
      await page.waitForTimeout(3000);

      const scoreDisplay = page.locator('[data-testid="compatibility-score"], .score-display');
      
      if (await scoreDisplay.isVisible()) {
        // Score display with different levels
        await expect(scoreDisplay).toHaveScreenshot('compatibility-score-display.png');

        // Hover to show details
        await scoreDisplay.hover();
        await page.waitForTimeout(300);
        
        const scoreTooltip = page.locator('[data-testid="score-tooltip"], .tooltip');
        if (await scoreTooltip.isVisible()) {
          await expect(scoreTooltip).toHaveScreenshot('compatibility-score-tooltip.png');
        }
      }
    });
  });
});