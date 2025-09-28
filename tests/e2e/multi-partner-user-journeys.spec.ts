import { test, expect, Page, BrowserContext } from '@playwright/test';

test.describe('Multi-Partner User Journeys E2E Tests', () => {
  let context: BrowserContext;
  let userPage: Page;
  let partnerPage: Page;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
  });

  test.afterAll(async () => {
    await context.close();
  });

  test.beforeEach(async () => {
    userPage = await context.newPage();
    partnerPage = await context.newPage();
  });

  test.afterEach(async () => {
    await userPage.close();
    await partnerPage.close();
  });

  test.describe('Individual User Registration and Partner Addition', () => {
    test('should complete individual user registration and add first partner', async () => {
      // User registration flow
      await userPage.goto('/');

      // Register as individual user
      await userPage.click('[data-testid="individual-registration"]');
      await userPage.fill('input[name="email"]', 'user1@test.com');
      await userPage.fill('input[name="password"]', 'TestPassword123!');
      await userPage.fill('input[name="firstName"]', 'John');
      await userPage.fill('input[name="lastName"]', 'Doe');
      await userPage.click('button[type="submit"]');

      // Should navigate to individual dashboard
      await expect(userPage).toHaveURL(/\/individual\/dashboard/);

      // Navigate to Partners Hub
      await userPage.click('text=My Partners');
      await expect(userPage.locator('text=Partner Compatibility Hub')).toBeVisible();

      // Click Add New Partner
      await userPage.click('text=Add New Partner');
      await expect(userPage.locator('text=Pair Code Management')).toBeVisible();

      // Generate new pair code
      await userPage.click('button:has-text("Generate New Code")');
      await expect(userPage.locator('[data-testid="pair-code"]')).toBeVisible();

      // Get the pair code
      const pairCode = await userPage.locator('[data-testid="pair-code"]').textContent();
      expect(pairCode).toMatch(/^[A-Z0-9]{8}$/);

      // Partner registration with the pair code
      await partnerPage.goto('/');
      await partnerPage.click('[data-testid="individual-registration"]');
      await partnerPage.fill('input[name="email"]', 'partner1@test.com');
      await partnerPage.fill('input[name="password"]', 'PartnerPassword123!');
      await partnerPage.fill('input[name="firstName"]', 'Alice');
      await partnerPage.fill('input[name="lastName"]', 'Smith');
      await partnerPage.fill('input[name="pairCode"]', pairCode || '');
      await partnerPage.click('button[type="submit"]');

      // Partner should also navigate to individual dashboard
      await expect(partnerPage).toHaveURL(/\/individual\/dashboard/);

      // Verify partner connection in user's dashboard
      await userPage.reload();
      await userPage.click('text=My Partners');
      await expect(userPage.locator('text=Alice Smith')).toBeVisible();
      await expect(userPage.locator('text=Connected')).toBeVisible();
    });

    test('should handle pair code expiration gracefully', async () => {
      await userPage.goto('/individual/dashboard');

      // Generate pair code
      await userPage.click('text=My Partners');
      await userPage.click('text=Add New Partner');
      await userPage.click('button:has-text("Generate New Code")');

      const pairCode = await userPage.locator('[data-testid="pair-code"]').textContent();

      // Simulate code expiration (mock backend should handle this)
      await userPage.evaluate(() => {
        // Fast-forward time to simulate expiration
        Date.now = () => Date.now() + (25 * 60 * 60 * 1000); // 25 hours later
      });

      // Partner tries to use expired code
      await partnerPage.goto('/register');
      await partnerPage.fill('input[name="pairCode"]', pairCode || '');
      await partnerPage.click('button:has-text("Verify Code")');

      await expect(partnerPage.locator('text=Pair code has expired')).toBeVisible();
    });
  });

  test.describe('Multi-Partner Compatibility Analysis', () => {
    test('should initiate and complete compatibility analysis with multiple partners', async () => {
      // Setup: User with two partners already connected
      await userPage.goto('/individual/dashboard');
      await userPage.click('text=My Partners');

      // Verify partners are listed
      await expect(userPage.locator('text=Alice Smith')).toBeVisible();
      await expect(userPage.locator('text=Bob Johnson')).toBeVisible();

      // Start compatibility analysis with first partner
      await userPage.click('[data-testid="partner-alice"] button:has-text("Start Analysis")');
      await expect(userPage.locator('text=Compatibility Analysis Started')).toBeVisible();

      // Navigate to specific partner compatibility dashboard
      await userPage.click('[data-testid="partner-alice"]');
      await expect(userPage).toHaveURL(/\/compatibility\/partner-alice/);

      // Verify partner-specific dashboard elements
      await expect(userPage.locator('text=Compatibility with Alice Smith')).toBeVisible();
      await expect(userPage.locator('[data-testid="compatibility-score"]')).toBeVisible();

      // Check that analysis is in progress
      await expect(userPage.locator('text=Analysis in Progress')).toBeVisible();

      // Return to partners hub and start analysis with second partner
      await userPage.click('text=My Partners');
      await userPage.click('[data-testid="partner-bob"] button:has-text("Start Analysis")');

      // Verify both analyses are tracked separately
      await expect(userPage.locator('[data-testid="partner-alice"] text=In Progress')).toBeVisible();
      await expect(userPage.locator('[data-testid="partner-bob"] text=In Progress')).toBeVisible();
    });

    test('should display progressive enhancement as user completes different analysis types', async () => {
      await userPage.goto('/compatibility/partner-alice');

      // Initially should show basic compatibility
      await expect(userPage.locator('text=Basic Compatibility')).toBeVisible();
      const initialScore = await userPage.locator('[data-testid="compatibility-score"]').textContent();

      // Complete personality assessment
      await userPage.click('button:has-text("Complete Personality Assessment")');
      await userPage.fill('input[name="question1"]', 'Strongly Agree');
      await userPage.click('button:has-text("Submit Assessment")');

      // Score should update and show enhanced compatibility
      await expect(userPage.locator('text=Enhanced Compatibility')).toBeVisible();
      const enhancedScore = await userPage.locator('[data-testid="compatibility-score"]').textContent();
      expect(enhancedScore).not.toBe(initialScore);

      // Complete spiritual analysis
      await userPage.click('button:has-text("Add Spiritual Analysis")');
      await userPage.fill('input[name="birthTime"]', '14:30');
      await userPage.fill('input[name="birthPlace"]', 'London, UK');
      await userPage.click('button:has-text("Start Spiritual Analysis")');

      // Should show comprehensive compatibility
      await expect(userPage.locator('text=Comprehensive Compatibility')).toBeVisible();
      await expect(userPage.locator('[data-testid="spiritual-insights"]')).toBeVisible();
    });

    test('should maintain data isolation between different partner relationships', async () => {
      // Navigate to Alice's compatibility dashboard
      await userPage.goto('/compatibility/partner-alice');
      await userPage.fill('[data-testid="private-notes"]', 'Notes about Alice');
      await userPage.click('button:has-text("Save Notes")');

      // Navigate to Bob's compatibility dashboard
      await userPage.goto('/compatibility/partner-bob');

      // Verify Alice's notes are not visible in Bob's dashboard
      const notesContent = await userPage.locator('[data-testid="private-notes"]').inputValue();
      expect(notesContent).toBe(''); // Should be empty

      // Add different notes for Bob
      await userPage.fill('[data-testid="private-notes"]', 'Notes about Bob');
      await userPage.click('button:has-text("Save Notes")');

      // Navigate back to Alice's dashboard
      await userPage.goto('/compatibility/partner-alice');

      // Verify Alice's notes are still there and Bob's are not
      const aliceNotes = await userPage.locator('[data-testid="private-notes"]').inputValue();
      expect(aliceNotes).toBe('Notes about Alice');
    });
  });

  test.describe('Smart Route Guard and Navigation', () => {
    test('should handle route navigation based on user journey type', async () => {
      // Test individual journey navigation
      await userPage.goto('/individual/dashboard');
      await expect(userPage.locator('text=Personal Analysis')).toBeVisible();

      // Try to navigate to couples dashboard - should redirect
      await userPage.goto('/dashboard');
      await expect(userPage).toHaveURL(/\/individual\/dashboard/);
      await expect(userPage.locator('text=Redirected due to journey mismatch')).toBeVisible();

      // Test compatibility route access
      await userPage.goto('/compatibility/partner-alice');
      await expect(userPage.locator('text=Compatibility with Alice Smith')).toBeVisible();

      // Test partners overview route
      await userPage.goto('/partners');
      await expect(userPage.locator('text=Partner Compatibility Hub')).toBeVisible();
    });

    test('should handle journey transition modal when journey changes', async () => {
      await userPage.goto('/individual/dashboard');

      // Simulate journey change to couples (e.g., user gets engaged)
      await userPage.evaluate(() => {
        localStorage.setItem('userJourney', JSON.stringify({
          journeyType: 'couples',
          completionStatus: { assessmentComplete: true }
        }));
      });

      // Navigate to a route that triggers journey analysis
      await userPage.goto('/assessment');

      // Should show journey transition modal
      await expect(userPage.locator('[data-testid="journey-transition-modal"]')).toBeVisible();
      await expect(userPage.locator('text=Your journey has changed to couples')).toBeVisible();

      // Accept transition
      await userPage.click('button:has-text("Switch to Couples Dashboard")');
      await expect(userPage).toHaveURL(/\/dashboard/);
    });

    test('should preserve partner context in URL parameters during navigation', async () => {
      await userPage.goto('/onboarding?couple=12345&label=A');

      // Complete onboarding flow
      await userPage.click('button:has-text("Get Started")');
      await userPage.fill('input[name="dateOfBirth"]', '1990-05-15');
      await userPage.click('button:has-text("Continue")');

      // Check that partner context is preserved
      await expect(userPage).toHaveURL(/couple=12345/);
      await expect(userPage).toHaveURL(/label=A/);

      // Navigate to assessment
      await userPage.click('button:has-text("Take Assessment")');
      await expect(userPage).toHaveURL(/\/assessment.*couple=12345.*label=A/);

      // Complete assessment and navigate to dashboard
      await userPage.click('button:has-text("View Results")');
      await expect(userPage).toHaveURL(/\/individual\/dashboard.*couple=12345.*label=A/);
    });
  });

  test.describe('Real-time Updates and Notifications', () => {
    test('should show real-time updates when partner analysis completes', async () => {
      await userPage.goto('/individual/dashboard');
      await userPage.click('text=My Partners');

      // Partner should show analysis in progress
      await expect(userPage.locator('[data-testid="partner-alice"] text=In Progress')).toBeVisible();

      // Simulate analysis completion (mock WebSocket message)
      await userPage.evaluate(() => {
        window.dispatchEvent(new CustomEvent('analysisComplete', {
          detail: {
            partnerId: 'partner-alice',
            compatibilityScore: 87,
            status: 'completed'
          }
        }));
      });

      // Should see real-time update
      await expect(userPage.locator('[data-testid="partner-alice"] text=87% Compatible')).toBeVisible();
      await expect(userPage.locator('[data-testid="partner-alice"] text=Completed')).toBeVisible();

      // Should show notification
      await expect(userPage.locator('text=Analysis completed for Alice Smith')).toBeVisible();
    });

    test('should handle concurrent partner updates efficiently', async () => {
      await userPage.goto('/individual/dashboard');
      await userPage.click('text=My Partners');

      // Simulate multiple partner analysis completions
      await userPage.evaluate(() => {
        const partners = ['alice', 'bob', 'charlie'];
        partners.forEach((partner, index) => {
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('analysisComplete', {
              detail: {
                partnerId: `partner-${partner}`,
                compatibilityScore: 80 + index * 5,
                status: 'completed'
              }
            }));
          }, index * 100);
        });
      });

      // All updates should be processed correctly
      await expect(userPage.locator('[data-testid="partner-alice"] text=80% Compatible')).toBeVisible();
      await expect(userPage.locator('[data-testid="partner-bob"] text=85% Compatible')).toBeVisible();
      await expect(userPage.locator('[data-testid="partner-charlie"] text=90% Compatible')).toBeVisible();
    });
  });

  test.describe('Privacy and Security', () => {
    test('should respect partner privacy settings', async () => {
      await userPage.goto('/compatibility/partner-alice');

      // Initially all data should be visible (high privacy permissions)
      await expect(userPage.locator('[data-testid="detailed-personality"]')).toBeVisible();
      await expect(userPage.locator('[data-testid="spiritual-insights"]')).toBeVisible();

      // Partner changes privacy settings (simulated)
      await userPage.evaluate(() => {
        window.dispatchEvent(new CustomEvent('privacySettingsChanged', {
          detail: {
            partnerId: 'partner-alice',
            allowPersonalityDetails: false,
            allowSpiritualDetails: true
          }
        }));
      });

      // Refresh page to see privacy changes
      await userPage.reload();

      // Personality details should be hidden, spiritual insights still visible
      await expect(userPage.locator('[data-testid="detailed-personality"]')).not.toBeVisible();
      await expect(userPage.locator('text=[Hidden - Privacy Setting]')).toBeVisible();
      await expect(userPage.locator('[data-testid="spiritual-insights"]')).toBeVisible();
    });

    test('should prevent unauthorized access to partner data', async () => {
      // Try to access a partner dashboard without permission
      await userPage.goto('/compatibility/unauthorized-partner');

      // Should redirect to error page or show access denied
      await expect(userPage.locator('text=Access Denied')).toBeVisible();
      await expect(userPage.locator('text=You do not have permission to view this partner\'s data')).toBeVisible();

      // Should provide option to return to partners hub
      await userPage.click('button:has-text("Return to Partners Hub")');
      await expect(userPage).toHaveURL(/\/individual\/dashboard/);
    });

    test('should handle secure partner invitation flow', async () => {
      await userPage.goto('/individual/dashboard');
      await userPage.click('text=My Partners');
      await userPage.click('text=Add New Partner');

      // Generate pair code with security settings
      await userPage.selectOption('[data-testid="privacy-level"]', '5');
      await userPage.check('[data-testid="require-verification"]');
      await userPage.click('button:has-text("Generate Secure Code")');

      const secureCode = await userPage.locator('[data-testid="pair-code"]').textContent();

      // Partner uses secure code
      await partnerPage.goto('/register');
      await partnerPage.fill('input[name="pairCode"]', secureCode || '');
      await partnerPage.click('button:has-text("Verify Code")');

      // Should require additional verification
      await expect(partnerPage.locator('text=Additional verification required')).toBeVisible();
      await partnerPage.fill('input[name="verificationCode"]', '123456');
      await partnerPage.click('button:has-text("Confirm")');

      // Connection should be established with high privacy level
      await expect(partnerPage.locator('text=Secure connection established')).toBeVisible();
    });
  });

  test.describe('Error Handling and Edge Cases', () => {
    test('should handle network failures gracefully', async () => {
      await userPage.goto('/individual/dashboard');

      // Simulate network failure
      await userPage.route('**/api/**', route => route.abort());

      await userPage.click('text=My Partners');

      // Should show offline message
      await expect(userPage.locator('text=Unable to load partner data')).toBeVisible();
      await expect(userPage.locator('button:has-text("Retry")')).toBeVisible();

      // Remove network simulation
      await userPage.unroute('**/api/**');

      // Retry should work
      await userPage.click('button:has-text("Retry")');
      await expect(userPage.locator('text=Partner Compatibility Hub')).toBeVisible();
    });

    test('should handle corrupt partner data gracefully', async () => {
      // Mock corrupted data response
      await userPage.route('**/api/partners/**', route => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: {
              id: null,
              name: null,
              compatibility_score: 'invalid'
            }
          })
        });
      });

      await userPage.goto('/compatibility/partner-alice');

      // Should show error state instead of crashing
      await expect(userPage.locator('text=Error loading partner data')).toBeVisible();
      await expect(userPage.locator('button:has-text("Return to Partners Hub")')).toBeVisible();
    });

    test('should handle browser tab synchronization', async () => {
      const secondTab = await context.newPage();

      // Open same user in two tabs
      await userPage.goto('/individual/dashboard');
      await secondTab.goto('/individual/dashboard');

      // Make changes in first tab
      await userPage.click('text=My Partners');
      await userPage.click('[data-testid="partner-alice"] button:has-text("Start Analysis")');

      // Second tab should sync the changes
      await secondTab.click('text=My Partners');
      await expect(secondTab.locator('[data-testid="partner-alice"] text=In Progress')).toBeVisible();

      await secondTab.close();
    });
  });

  test.describe('Performance and Scalability', () => {
    test('should handle many partners efficiently', async () => {
      // Mock user with 20 partners
      await userPage.route('**/api/partners', route => {
        const partners = Array.from({ length: 20 }, (_, i) => ({
          id: `partner-${i}`,
          name: `Partner ${i}`,
          compatibility_score: Math.floor(Math.random() * 100),
          status: i % 3 === 0 ? 'completed' : 'in_progress'
        }));

        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: partners })
        });
      });

      const startTime = Date.now();
      await userPage.goto('/individual/dashboard');
      await userPage.click('text=My Partners');

      // Should load within reasonable time
      await expect(userPage.locator('text=Partner 19')).toBeVisible();
      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(3000); // Should load within 3 seconds

      // Should implement pagination or virtual scrolling
      await expect(userPage.locator('[data-testid="pagination"]')).toBeVisible();
    });

    test('should handle rapid navigation between partner dashboards', async () => {
      const partners = ['alice', 'bob', 'charlie', 'diana', 'eve'];

      for (const partner of partners) {
        const startTime = Date.now();
        await userPage.goto(`/compatibility/partner-${partner}`);
        await expect(userPage.locator(`text=Compatibility with ${partner.charAt(0).toUpperCase() + partner.slice(1)}`)).toBeVisible();
        const navigationTime = Date.now() - startTime;
        expect(navigationTime).toBeLessThan(2000); // Each navigation should be under 2 seconds
      }
    });
  });
});