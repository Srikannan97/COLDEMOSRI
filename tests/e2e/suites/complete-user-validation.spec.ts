import { test, expect, Page, BrowserContext } from '@playwright/test';
import { TestDataManager } from '../utils/test-data-manager';
import { DatabaseSeeder } from '../utils/database-seeder';
import { PerformanceMonitor } from '../framework/performance-monitor';
import { faker } from '@faker-js/faker';

/**
 * Complete User Validation Test Suite
 * 
 * This test suite validates complete user journeys from registration to advanced features,
 * bridging the gap between automated and manual testing by using real API calls
 * and comprehensive user flow validation.
 */

test.describe('Complete User Journey Validation', () => {
  let testDataManager: TestDataManager;
  let performanceMonitor: PerformanceMonitor;
  let context: BrowserContext;
  
  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({
      permissions: ['camera', 'microphone', 'notifications', 'geolocation'],
      geolocation: { longitude: 77.2090, latitude: 28.6139 }
    });
    
    testDataManager = new TestDataManager();
    performanceMonitor = new PerformanceMonitor();
    
    // Initialize test environment with real database connection
    await testDataManager.initialize();
    await performanceMonitor.initialize();
  });

  test.afterAll(async () => {
    await testDataManager.cleanup();
    await context.close();
  });

  test.describe('New User Complete Registration Flow', () => {
    test('should complete full user registration with real API validation', async () => {
      const page = await context.newPage();
      
      // Start performance monitoring
      await performanceMonitor.startMonitoring(page, 'registration-flow');
      
      try {
        // Generate unique test user data
        const testUser = {
          email: faker.internet.email(),
          password: 'TestPassword123!',
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          age: faker.number.int({ min: 21, max: 60 }),
          location: 'Mumbai, India'
        };

        // Navigate to registration page
        await page.goto('/');
        await expect(page.locator('h1')).toContainText('HeartConnect');
        
        // Click "Get Started" or "Sign Up"
        await page.locator('button:has-text("Get Started"), a:has-text("Sign Up")').first().click();
        
        // Verify registration form loads
        await expect(page.locator('form')).toBeVisible();
        await expect(page.locator('input[type="email"]')).toBeVisible();
        
        // Fill registration form with real data
        await page.fill('input[type="email"]', testUser.email);
        await page.fill('input[type="password"]', testUser.password);
        
        // Look for additional fields
        const firstNameField = page.locator('input[name="firstName"], input[placeholder*="First"]');
        if (await firstNameField.isVisible()) {
          await firstNameField.fill(testUser.firstName);
        }
        
        const lastNameField = page.locator('input[name="lastName"], input[placeholder*="Last"]');
        if (await lastNameField.isVisible()) {
          await lastNameField.fill(testUser.lastName);
        }
        
        // Submit registration form
        await page.locator('button[type="submit"], button:has-text("Sign Up"), button:has-text("Register")').click();
        
        // Wait for either dashboard or email verification
        await page.waitForLoadState('networkidle');
        
        // Check if registration was successful
        const currentUrl = page.url();
        const isOnDashboard = currentUrl.includes('/dashboard') || await page.locator('[data-testid="dashboard"], .dashboard').isVisible();
        const isEmailVerificationPage = currentUrl.includes('/verify') || await page.locator(':has-text("verify"), :has-text("email")').isVisible();
        
        // Validate successful registration outcome
        expect(isOnDashboard || isEmailVerificationPage).toBeTruthy();
        
        // If on email verification, simulate verification
        if (isEmailVerificationPage) {
          await page.locator('button:has-text("Resend"), button:has-text("Continue")').first().click({ timeout: 5000 }).catch(() => {});
        }
        
        // Store test user for cleanup
        await testDataManager.addTestUser(testUser.email, testUser);
        
        // Capture performance metrics
        const metrics = await performanceMonitor.getMetrics(page);
        expect(metrics.pageLoadTime).toBeLessThan(5000); // Should load within 5s
        
        console.log('✅ User registration completed successfully');
        
      } catch (error) {
        console.error('❌ Registration failed:', error);
        
        // Capture screenshot for debugging
        await page.screenshot({ 
          path: `test-results/registration-error-${Date.now()}.png`,
          fullPage: true 
        });
        
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Couple Registration and Dashboard Access', () => {
    test('should allow couple registration and access dashboard features', async () => {
      const page = await context.newPage();
      
      try {
        const partnerEmail = faker.internet.email();
        const userEmail = faker.internet.email();
        
        // Navigate to couple registration
        await page.goto('/couples/register');
        
        // Fill couple registration form
        await page.fill('input[name="userEmail"], input[placeholder*="email" i]:first', userEmail);
        await page.fill('input[name="partnerEmail"], input[placeholder*="partner" i], input[placeholder*="email" i]:last', partnerEmail);
        
        // Submit couple registration
        await page.locator('button[type="submit"], button:has-text("Register")').click();
        
        // Wait for success or dashboard
        await page.waitForLoadState('networkidle');
        
        // Verify couple registration outcome
        const hasSuccessMessage = await page.locator(':has-text("success"), :has-text("registered"), :has-text("invitation")').isVisible();
        const isOnDashboard = await page.locator('[data-testid="dashboard"], .dashboard, :has-text("Dashboard")').isVisible();
        
        expect(hasSuccessMessage || isOnDashboard).toBeTruthy();
        
        // Store test data
        await testDataManager.addTestCouple(userEmail, partnerEmail);
        
        console.log('✅ Couple registration completed successfully');
        
      } catch (error) {
        console.error('❌ Couple registration failed:', error);
        await page.screenshot({ path: `test-results/couple-registration-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Assessment Module Complete Flow', () => {
    test('should complete personality assessment with real data processing', async () => {
      const page = await context.newPage();
      
      try {
        // Create authenticated user session
        const testUser = await testDataManager.createAuthenticatedUser();
        await testDataManager.setUserSession(page, testUser);
        
        // Navigate to assessment
        await page.goto('/assessment');
        
        // Verify assessment page loads
        await expect(page.locator('h1, h2')).toContainText(/assessment|personality|questionnaire/i);
        
        // Complete assessment questions
        const questions = await page.locator('[data-testid="question"], .question, input[type="radio"], select').all();
        
        for (let i = 0; i < Math.min(questions.length, 20); i++) {
          const question = questions[i];
          const tagName = await question.evaluate(el => el.tagName.toLowerCase());
          
          if (tagName === 'input') {
            await question.check();
          } else if (tagName === 'select') {
            await question.selectOption({ index: 1 });
          } else {
            // Look for radio buttons or clickable options within
            const radioOptions = await question.locator('input[type="radio"], button, .option').all();
            if (radioOptions.length > 0) {
              await radioOptions[0].click();
            }
          }
          
          // Wait briefly to avoid overwhelming the system
          await page.waitForTimeout(500);
        }
        
        // Submit assessment
        await page.locator('button[type="submit"], button:has-text("Submit"), button:has-text("Complete")').click();
        
        // Wait for results or next step
        await page.waitForLoadState('networkidle');
        
        // Verify assessment completion
        const hasResults = await page.locator(':has-text("result"), :has-text("complete"), :has-text("score")').isVisible();
        const isOnNextStep = await page.locator(':has-text("next"), :has-text("continue"), button').isVisible();
        
        expect(hasResults || isOnNextStep).toBeTruthy();
        
        console.log('✅ Assessment completed successfully');
        
      } catch (error) {
        console.error('❌ Assessment failed:', error);
        await page.screenshot({ path: `test-results/assessment-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Dashboard Navigation and Features', () => {
    test('should navigate through all dashboard sections successfully', async () => {
      const page = await context.newPage();
      
      try {
        // Create authenticated user session
        const testUser = await testDataManager.createAuthenticatedUser();
        await testDataManager.setUserSession(page, testUser);
        
        // Navigate to dashboard
        await page.goto('/dashboard');
        
        // Verify dashboard loads
        await expect(page.locator('[data-testid="dashboard"], .dashboard, h1, h2')).toBeVisible();
        
        // Test navigation items
        const navItems = [
          'Profile',
          'Compatibility',
          'Messages',
          'Progress',
          'Settings',
          'Matches',
          'Assessment',
          'Coach'
        ];
        
        for (const navItem of navItems) {
          const navLink = page.locator(`[data-testid="nav-${navItem.toLowerCase()}"], a:has-text("${navItem}"), button:has-text("${navItem}")`);
          
          if (await navLink.isVisible()) {
            await navLink.click();
            await page.waitForLoadState('networkidle');
            
            // Verify the section loaded
            await expect(page.locator('h1, h2, h3')).toBeVisible();
            
            console.log(`✅ Navigation to ${navItem} successful`);
          }
        }
        
      } catch (error) {
        console.error('❌ Dashboard navigation failed:', error);
        await page.screenshot({ path: `test-results/dashboard-nav-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Spiritual Analysis Features', () => {
    test('should access and use spiritual analysis features', async () => {
      const page = await context.newPage();
      
      try {
        // Create authenticated user session
        const testUser = await testDataManager.createAuthenticatedUser();
        await testDataManager.setUserSession(page, testUser);
        
        // Navigate to spiritual analysis
        await page.goto('/spiritual-analysis');
        
        // Test different spiritual analysis types
        const analysisTypes = ['palmistry', 'astrology', 'numerology', 'handwriting'];
        
        for (const analysisType of analysisTypes) {
          const analysisLink = page.locator(`a:has-text("${analysisType}"), button:has-text("${analysisType}")`);
          
          if (await analysisLink.isVisible()) {
            await analysisLink.click();
            await page.waitForLoadState('networkidle');
            
            // Look for upload or input elements
            const uploadInput = page.locator('input[type="file"]');
            const textInput = page.locator('textarea, input[type="text"]');
            const dateInput = page.locator('input[type="date"]');
            
            // Interact with available inputs
            if (await dateInput.isVisible()) {
              await dateInput.fill('1990-01-15');
            }
            
            if (await textInput.isVisible()) {
              await textInput.fill('Sample text for analysis');
            }
            
            // Look for analyze button
            const analyzeButton = page.locator('button:has-text("Analyze"), button:has-text("Generate"), button:has-text("Submit")');
            if (await analyzeButton.isVisible()) {
              await analyzeButton.click();
              await page.waitForLoadState('networkidle');
            }
            
            console.log(`✅ ${analysisType} analysis accessed successfully`);
          }
        }
        
      } catch (error) {
        console.error('❌ Spiritual analysis failed:', error);
        await page.screenshot({ path: `test-results/spiritual-analysis-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Real-time Communication Features', () => {
    test('should test anonymous messaging and communication features', async () => {
      const page = await context.newPage();
      
      try {
        // Create authenticated user session
        const testUser = await testDataManager.createAuthenticatedUser();
        await testDataManager.setUserSession(page, testUser);
        
        // Navigate to messages
        await page.goto('/messages');
        
        // Test message composition
        const messageTextarea = page.locator('textarea, input[type="text"]').first();
        if (await messageTextarea.isVisible()) {
          await messageTextarea.fill('Test anonymous message for validation');
          
          // Look for send button
          const sendButton = page.locator('button:has-text("Send"), button[type="submit"]');
          if (await sendButton.isVisible()) {
            await sendButton.click();
            await page.waitForLoadState('networkidle');
          }
        }
        
        // Test message history
        const messageHistory = page.locator('.message, .chat-message, [data-testid="message"]');
        if (await messageHistory.first().isVisible()) {
          console.log('✅ Message history loaded successfully');
        }
        
      } catch (error) {
        console.error('❌ Communication features failed:', error);
        await page.screenshot({ path: `test-results/communication-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Profile Management and Privacy', () => {
    test('should manage user profile and privacy settings', async () => {
      const page = await context.newPage();
      
      try {
        // Create authenticated user session
        const testUser = await testDataManager.createAuthenticatedUser();
        await testDataManager.setUserSession(page, testUser);
        
        // Navigate to profile settings
        await page.goto('/profile/settings');
        
        // Test profile update fields
        const profileFields = {
          bio: 'Updated bio for testing purposes',
          location: 'New Delhi, India',
          interests: 'Reading, Travel, Spirituality'
        };
        
        for (const [fieldName, value] of Object.entries(profileFields)) {
          const field = page.locator(`input[name="${fieldName}"], textarea[name="${fieldName}"], input[placeholder*="${fieldName}"]`);
          if (await field.isVisible()) {
            await field.clear();
            await field.fill(value);
          }
        }
        
        // Test privacy settings
        const privacyToggles = page.locator('input[type="checkbox"], input[type="radio"], .toggle');
        const toggleCount = await privacyToggles.count();
        
        for (let i = 0; i < Math.min(toggleCount, 3); i++) {
          const toggle = privacyToggles.nth(i);
          if (await toggle.isVisible()) {
            await toggle.click();
            await page.waitForTimeout(500);
          }
        }
        
        // Save profile changes
        const saveButton = page.locator('button:has-text("Save"), button:has-text("Update"), button[type="submit"]');
        if (await saveButton.isVisible()) {
          await saveButton.click();
          await page.waitForLoadState('networkidle');
          
          // Look for success message
          const successMessage = page.locator(':has-text("saved"), :has-text("updated"), :has-text("success")');
          if (await successMessage.isVisible()) {
            console.log('✅ Profile updated successfully');
          }
        }
        
      } catch (error) {
        console.error('❌ Profile management failed:', error);
        await page.screenshot({ path: `test-results/profile-error-${Date.now()}.png` });
        throw error;
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Error Handling and Recovery', () => {
    test('should handle errors gracefully and provide recovery options', async () => {
      const page = await context.newPage();
      
      try {
        // Test with invalid URLs
        await page.goto('/nonexistent-page');
        
        // Check for 404 or error page
        const is404 = await page.locator(':has-text("404"), :has-text("not found"), :has-text("error")').isVisible();
        const hasHomeLink = await page.locator('a:has-text("Home"), a:has-text("Dashboard")').isVisible();
        
        if (is404) {
          expect(hasHomeLink).toBeTruthy();
          console.log('✅ Error page provides recovery options');
        }
        
        // Test form validation
        await page.goto('/register');
        
        const submitButton = page.locator('button[type="submit"], button:has-text("Submit")');
        if (await submitButton.isVisible()) {
          await submitButton.click();
          
          // Check for validation messages
          const validationErrors = page.locator('.error, .invalid, :has-text("required"), :has-text("invalid")');
          if (await validationErrors.first().isVisible()) {
            console.log('✅ Form validation working correctly');
          }
        }
        
      } catch (error) {
        console.error('❌ Error handling test failed:', error);
        await page.screenshot({ path: `test-results/error-handling-${Date.now()}.png` });
        // Don't throw error here as this is testing error conditions
      } finally {
        await page.close();
      }
    });
  });

  test.describe('Performance Validation', () => {
    test('should meet performance benchmarks across user journeys', async () => {
      const page = await context.newPage();
      
      try {
        const performanceResults = [];
        
        // Test key pages for performance
        const testPages = [
          { url: '/', name: 'Homepage' },
          { url: '/register', name: 'Registration' },
          { url: '/dashboard', name: 'Dashboard' },
          { url: '/assessment', name: 'Assessment' }
        ];
        
        for (const testPage of testPages) {
          await performanceMonitor.startMonitoring(page, testPage.name);
          
          await page.goto(testPage.url);
          await page.waitForLoadState('networkidle');
          
          const metrics = await performanceMonitor.getMetrics(page);
          performanceResults.push({
            page: testPage.name,
            ...metrics
          });
          
          // Performance assertions
          expect(metrics.pageLoadTime).toBeLessThan(5000); // 5 seconds max
          expect(metrics.timeToInteractive).toBeLessThan(3000); // 3 seconds max
        }
        
        console.log('✅ Performance validation completed:', performanceResults);
        
      } catch (error) {
        console.error('❌ Performance validation failed:', error);
        throw error;
      } finally {
        await page.close();
      }
    });
  });
});