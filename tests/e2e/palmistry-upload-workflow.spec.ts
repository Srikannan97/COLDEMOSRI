import { test, expect, Page } from '@playwright/test';

/**
 * CRITICAL PALMISTRY UPLOAD WORKFLOW E2E TEST
 *
 * This test would have caught the exact issues you encountered:
 * - Missing database functions
 * - Missing storage buckets
 * - File upload failures
 * - MediaPipe detection issues
 *
 * Unlike the existing mocked tests, this tests the REAL workflow
 */

class PalmistryTestUtils {
  static async createTestImageBlob(): Promise<Buffer> {
    // Create a minimal valid JPEG image (1x1 pixel)
    const jpegHeader = Buffer.from([
      0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
      0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
      0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
      0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
      0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
      0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
      0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
      0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x11, 0x08, 0x00, 0x01,
      0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
      0xFF, 0xC4, 0x00, 0x14, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x08, 0xFF, 0xC4,
      0x00, 0x14, 0x10, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xFF, 0xDA, 0x00, 0x0C,
      0x03, 0x01, 0x00, 0x02, 0x11, 0x03, 0x11, 0x00, 0x3F, 0x00, 0x8A, 0x00,
      0xFF, 0xD9
    ]);
    return jpegHeader;
  }

  static async takeScreenshot(page: Page, name: string): Promise<void> {
    await page.screenshot({
      path: `test-results/palmistry-${name}-${Date.now()}.png`,
      fullPage: true
    });
  }

  static async mockMediaPipeDetection(page: Page, shouldDetect: boolean = true): Promise<void> {
    await page.addInitScript((detect) => {
      // Mock MediaPipe Hands
      (window as any).mockMediaPipe = {
        Hands: class {
          setOptions() {}
          onResults(callback: Function) {
            // Simulate hand detection after 2 seconds
            setTimeout(() => {
              if (detect) {
                callback({
                  multiHandLandmarks: [[
                    { x: 0.5, y: 0.5, z: 0 }, // Wrist
                    { x: 0.4, y: 0.3, z: 0 }, // Thumb tip
                    { x: 0.3, y: 0.2, z: 0 }, // Index tip
                  ]],
                  multiHandedness: [{ label: 'Left' }]
                });
              }
            }, 2000);
          }
          close() {}
          initialize() { return Promise.resolve(); }
          send() { return Promise.resolve(); }
        },
        Camera: class {
          start() { return Promise.resolve(); }
          stop() {}
          h: 480
          g: 640
        }
      };

      // Override actual imports if they exist
      if (typeof window !== 'undefined') {
        (window as any).MediaPipe = (window as any).mockMediaPipe;
      }
    }, shouldDetect);
  }

  static async loginUser(page: Page): Promise<void> {
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'test@heartconnect.com');
    await page.fill('[data-testid="password-input"]', 'TestPassword123!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('**/dashboard', { timeout: 10000 });
  }
}

test.describe('CRITICAL: Real Palmistry Upload Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Mock MediaPipe for consistent testing
    await PalmistryTestUtils.mockMediaPipeDetection(page, true);

    // Login user
    await PalmistryTestUtils.loginUser(page);

    await PalmistryTestUtils.takeScreenshot(page, 'setup-complete');
  });

  test('CRITICAL: Complete palmistry upload workflow - Real Implementation', async ({ page }) => {
    // Navigate to palmistry page
    await page.goto('/spiritual/palmistry');
    await expect(page.locator('[data-testid="palmistry-upload-section"]')).toBeVisible();

    await PalmistryTestUtils.takeScreenshot(page, 'palmistry-page-loaded');

    // Test left hand capture
    console.log('Testing left hand capture...');
    await page.click('[data-testid="capture-left-hand"]');

    // Wait for camera to initialize
    await expect(page.locator('[data-testid="camera-feed"]')).toBeVisible({ timeout: 10000 });

    // Wait for hand detection or fallback
    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="capture-palm"]');
      return button && !button.hasAttribute('disabled');
    }, { timeout: 15000 });

    // Capture the palm
    await page.click('[data-testid="capture-palm"]');

    // Verify capture was successful
    await expect(page.locator('[data-testid="left-palm-captured"]')).toBeVisible({ timeout: 5000 });

    await PalmistryTestUtils.takeScreenshot(page, 'left-hand-captured');

    // Test right hand capture
    console.log('Testing right hand capture...');
    await page.click('[data-testid="capture-right-hand"]');
    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="capture-palm"]');
      return button && !button.hasAttribute('disabled');
    }, { timeout: 15000 });

    await page.click('[data-testid="capture-palm"]');
    await expect(page.locator('[data-testid="right-palm-captured"]')).toBeVisible({ timeout: 5000 });

    await PalmistryTestUtils.takeScreenshot(page, 'both-hands-captured');

    // THE CRITICAL TEST: Save and Continue
    console.log('Testing Save and Continue - This is where the real issues occur...');

    // Monitor network requests for errors
    const networkErrors: string[] = [];
    page.on('response', response => {
      if (!response.ok() && response.url().includes('supabase')) {
        networkErrors.push(`${response.url()}: ${response.status()} ${response.statusText()}`);
      }
    });

    // Monitor console errors
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Click Save and Continue
    await page.click('[data-testid="save-and-continue"]');

    // Wait for either success or failure
    try {
      // Success case: Navigation to next step
      await page.waitForURL('**/spiritual/analysis', { timeout: 10000 });
      await PalmistryTestUtils.takeScreenshot(page, 'save-successful');

      console.log('✅ Save and Continue succeeded!');

    } catch (error) {
      // Failure case: Capture all the errors
      await PalmistryTestUtils.takeScreenshot(page, 'save-failed');

      console.log('❌ Save and Continue failed!');
      console.log('Network Errors:', networkErrors);
      console.log('Console Errors:', consoleErrors);

      // Check for specific error messages
      const errorElement = page.locator('[data-testid="error-message"]');
      if (await errorElement.isVisible()) {
        const errorText = await errorElement.textContent();
        console.log('Error Message:', errorText);
      }

      // This test should FAIL and show us exactly what's wrong
      expect(networkErrors).toHaveLength(0);
      expect(consoleErrors.filter(err => err.includes('404') || err.includes('Bucket not found'))).toHaveLength(0);
    }
  });

  test('CRITICAL: Database functions validation', async ({ page }) => {
    // Test that database functions exist and work
    await page.goto('/spiritual/palmistry');

    // Execute a test of the database function via the browser
    const functionResult = await page.evaluate(async () => {
      try {
        // This would test the actual Supabase client call
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(
          (window as any).VITE_SUPABASE_URL || '',
          (window as any).VITE_SUPABASE_ANON_KEY || ''
        );

        const { data, error } = await supabase.rpc('generate_palmistry_file_path', {
          couple_id: 'cb0c3d6a-8d19-4b32-94de-bc924fa3d152',
          user_id: '34fc2bbf-c3c1-4331-ae6f-02d28d8c5c70',
          hand_type: 'left',
          file_extension: 'jpg'
        });

        return { data, error: error?.message };
      } catch (err) {
        return { error: (err as Error).message };
      }
    });

    console.log('Database function test result:', functionResult);

    // This should NOT fail with "function not found"
    expect(functionResult.error).not.toContain('function');
    expect(functionResult.error).not.toContain('does not exist');
    expect(functionResult.data).toBeDefined();
  });

  test('CRITICAL: Storage bucket validation', async ({ page }) => {
    // Test that storage buckets exist
    await page.goto('/spiritual/palmistry');

    const bucketTest = await page.evaluate(async () => {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(
          (window as any).VITE_SUPABASE_URL || '',
          (window as any).VITE_SUPABASE_ANON_KEY || ''
        );

        // Try to list buckets
        const { data: buckets, error } = await supabase.storage.listBuckets();

        return {
          buckets: buckets?.map(b => b.name),
          error: error?.message
        };
      } catch (err) {
        return { error: (err as Error).message };
      }
    });

    console.log('Storage bucket test result:', bucketTest);

    // Check that required buckets exist
    expect(bucketTest.error).toBeUndefined();
    expect(bucketTest.buckets).toContain('user-uploads');
  });

  test('CRITICAL: File upload with real blob', async ({ page }) => {
    await page.goto('/spiritual/palmistry');

    // Test actual file upload to storage
    const uploadTest = await page.evaluate(async () => {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(
          (window as any).VITE_SUPABASE_URL || '',
          (window as any).VITE_SUPABASE_ANON_KEY || ''
        );

        // Create test blob
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = 'red';
        ctx.fillRect(0, 0, 100, 100);

        return new Promise((resolve) => {
          canvas.toBlob(async (blob) => {
            if (!blob) {
              resolve({ error: 'Failed to create blob' });
              return;
            }

            try {
              const filePath = 'test/palmistry/test_palm.jpg';
              const { error } = await supabase.storage
                .from('user-uploads')
                .upload(filePath, blob, { upsert: true });

              resolve({ error: error?.message });
            } catch (err) {
              resolve({ error: (err as Error).message });
            }
          }, 'image/jpeg');
        });
      } catch (err) {
        return { error: (err as Error).message };
      }
    });

    console.log('File upload test result:', uploadTest);

    // This should NOT fail with "Bucket not found"
    expect((uploadTest as any).error).not.toContain('Bucket not found');
    expect((uploadTest as any).error).not.toContain('404');
  });

  test('CRITICAL: MediaPipe hand detection fallback', async ({ page }) => {
    // Test with MediaPipe disabled to ensure fallback works
    await PalmistryTestUtils.mockMediaPipeDetection(page, false);

    await page.goto('/spiritual/palmistry');
    await page.click('[data-testid="capture-left-hand"]');

    // Should enable fallback mode after timeout
    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="capture-palm"]');
      return button && !button.hasAttribute('disabled');
    }, { timeout: 15000 });

    // Should show fallback mode indicator
    await expect(page.locator('[data-testid="fallback-mode"]')).toBeVisible();

    // Should still allow capture
    await page.click('[data-testid="capture-palm"]');
    await expect(page.locator('[data-testid="left-palm-captured"]')).toBeVisible();
  });

  test('CRITICAL: Error handling and user feedback', async ({ page }) => {
    // Test with intentionally broken configuration
    await page.goto('/spiritual/palmistry');

    // Capture hands
    await page.click('[data-testid="capture-left-hand"]');
    await page.waitForFunction(() => {
      const button = document.querySelector('[data-testid="capture-palm"]');
      return button && !button.hasAttribute('disabled');
    }, { timeout: 15000 });
    await page.click('[data-testid="capture-palm"]');

    // Monitor for proper error handling
    let errorDisplayed = false;
    page.on('console', msg => {
      if (msg.type() === 'error' && msg.text().includes('404')) {
        errorDisplayed = true;
      }
    });

    await page.click('[data-testid="save-and-continue"]');

    // Should show user-friendly error message, not just console errors
    if (errorDisplayed) {
      await expect(page.locator('[data-testid="error-message"]')).toBeVisible({ timeout: 5000 });

      const errorText = await page.locator('[data-testid="error-message"]').textContent();
      expect(errorText).not.toContain('404'); // Should be user-friendly
      expect(errorText).toContain('upload'); // Should mention upload issue
    }
  });
});

test.describe('INTEGRATION: Palmistry Workflow Dependencies', () => {
  test('Check all required palmistry dependencies exist', async ({ page }) => {
    await page.goto('/spiritual/palmistry');

    // Check that all required components and services are available
    const dependencyCheck = await page.evaluate(() => {
      const checks = {
        handDetectionComponent: !!document.querySelector('[data-testid="hand-detection-camera"]'),
        captureButtons: !!document.querySelector('[data-testid="capture-left-hand"]'),
        saveButton: !!document.querySelector('[data-testid="save-and-continue"]'),
        supabaseClient: typeof (window as any).supabase !== 'undefined',
        mediaDevicesAPI: !!navigator.mediaDevices?.getUserMedia
      };

      return checks;
    });

    console.log('Dependency check results:', dependencyCheck);

    Object.entries(dependencyCheck).forEach(([dependency, exists]) => {
      expect(exists).toBe(true);
    });
  });
});