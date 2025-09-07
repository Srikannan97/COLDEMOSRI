import { test, expect } from '@playwright/test';

/**
 * Spiritual Analysis Components Visual Testing
 * Tests all spiritual analysis features including astrology, palmistry, 
 * numerology, and handwriting analysis components
 */

test.describe('Spiritual Components Visual Testing', () => {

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

    // Mock authentication for protected routes
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        user: {
          id: 'test-user-spiritual',
          email: 'test@heartconnect.app',
          user_metadata: {
            full_name: 'Spiritual Test User',
            birth_date: '1990-05-15',
            birth_time: '14:30',
            birth_location: 'New York, NY'
          }
        }
      }));
    });

    // Mock spiritual analysis data
    await page.addInitScript(() => {
      // Mock API responses for spiritual analysis
      window.mockSpiritualData = {
        astrology: {
          sun_sign: 'Taurus',
          moon_sign: 'Cancer',
          rising_sign: 'Virgo',
          planetary_positions: {
            sun: { sign: 'Taurus', degree: 25, house: 8 },
            moon: { sign: 'Cancer', degree: 12, house: 10 },
            mercury: { sign: 'Aries', degree: 3, house: 7 }
          },
          compatibility_factors: ['emotional_stability', 'practical_approach', 'nurturing_nature']
        },
        palmistry: {
          life_line: { length: 'long', depth: 'deep', breaks: 0 },
          heart_line: { curve: 'moderate', length: 'medium', branches: 2 },
          head_line: { slope: 'slight', length: 'long', clarity: 'clear' },
          compatibility_indicators: ['emotional_balance', 'intellectual_connection']
        },
        numerology: {
          life_path: 7,
          destiny: 3,
          soul_urge: 9,
          personality: 4,
          compatibility_score: 85
        },
        handwriting: {
          pressure: 'medium',
          size: 'average',
          slant: 'right',
          spacing: 'normal',
          personality_traits: ['creative', 'analytical', 'empathetic']
        }
      };
    });
  });

  // Astrology Components Visual Testing
  test.describe('Astrology Analysis Components', () => {
    test('astrology-birth-chart-display', async ({ page }) => {
      await page.goto('/analysis/astrology');
      await page.waitForLoadState('networkidle');

      // Wait for birth chart to load
      await page.waitForTimeout(2000);

      const birthChart = page.locator('[data-testid="birth-chart"], .birth-chart, .astrology-chart');
      
      if (await birthChart.isVisible()) {
        await expect(birthChart).toHaveScreenshot('astrology-birth-chart.png');
      } else {
        // If no chart component, capture the whole astrology page
        await expect(page.locator('main')).toHaveScreenshot('astrology-analysis-page.png');
      }
    });

    test('planetary-positions-display', async ({ page }) => {
      await page.goto('/analysis/astrology');
      await page.waitForLoadState('networkidle');

      const planetaryTable = page.locator('[data-testid="planetary-positions"], .planetary-table, table');
      
      if (await planetaryTable.isVisible()) {
        await expect(planetaryTable).toHaveScreenshot('planetary-positions-table.png');
      }
    });

    test('zodiac-compatibility-wheel', async ({ page }) => {
      await page.goto('/compatibility/astrology');
      await page.waitForLoadState('networkidle');

      const compatibilityWheel = page.locator('[data-testid="compatibility-wheel"], .zodiac-wheel, .compatibility-chart');
      
      if (await compatibilityWheel.isVisible()) {
        await expect(compatibilityWheel).toHaveScreenshot('zodiac-compatibility-wheel.png');
      }
    });

    test('astrological-aspects-display', async ({ page }) => {
      await page.goto('/analysis/astrology');
      await page.waitForLoadState('networkidle');

      const aspectsSection = page.locator('[data-testid="astrological-aspects"], .aspects-section');
      
      if (await aspectsSection.isVisible()) {
        await expect(aspectsSection).toHaveScreenshot('astrological-aspects.png');
      }
    });

    test('horoscope-daily-display', async ({ page }) => {
      await page.goto('/analysis/astrology/daily');
      await page.waitForLoadState('networkidle');

      const horoscopeSection = page.locator('[data-testid="daily-horoscope"], .horoscope-display');
      
      if (await horoscopeSection.isVisible()) {
        await expect(horoscopeSection).toHaveScreenshot('daily-horoscope-display.png');
      }
    });
  });

  // Palmistry Components Visual Testing
  test.describe('Palmistry Analysis Components', () => {
    test('palm-line-analysis-display', async ({ page }) => {
      await page.goto('/analysis/palmistry');
      await page.waitForLoadState('networkidle');

      const palmAnalysis = page.locator('[data-testid="palm-analysis"], .palmistry-display');
      
      if (await palmAnalysis.isVisible()) {
        await expect(palmAnalysis).toHaveScreenshot('palm-line-analysis.png');
      } else {
        // Capture the whole palmistry page
        await expect(page.locator('main')).toHaveScreenshot('palmistry-analysis-page.png');
      }
    });

    test('palm-image-upload-interface', async ({ page }) => {
      await page.goto('/analysis/palmistry/upload');
      await page.waitForLoadState('networkidle');

      const uploadInterface = page.locator('[data-testid="palm-upload"], .palm-upload-interface, .image-upload');
      
      if (await uploadInterface.isVisible()) {
        await expect(uploadInterface).toHaveScreenshot('palm-upload-interface.png');
        
        // Test drag over state
        await uploadInterface.hover();
        await page.dispatchEvent('[data-testid="palm-upload"]', 'dragover');
        await page.waitForTimeout(200);
        await expect(uploadInterface).toHaveScreenshot('palm-upload-dragover.png');
      }
    });

    test('palm-reading-results', async ({ page }) => {
      await page.goto('/analysis/palmistry');
      await page.waitForLoadState('networkidle');

      // Mock palm reading results
      await page.evaluate(() => {
        const mockResults = {
          life_line: 'Strong and clear, indicating good health and vitality',
          heart_line: 'Curved with branches, showing emotional warmth',
          head_line: 'Long and clear, indicating intelligence and focus',
          compatibility_traits: ['empathetic', 'loyal', 'intuitive']
        };
        window.dispatchEvent(new CustomEvent('palmistry-results', { detail: mockResults }));
      });

      await page.waitForTimeout(1000);

      const resultsSection = page.locator('[data-testid="palm-results"], .palmistry-results');
      
      if (await resultsSection.isVisible()) {
        await expect(resultsSection).toHaveScreenshot('palm-reading-results.png');
      }
    });

    test('palm-compatibility-indicators', async ({ page }) => {
      await page.goto('/compatibility/palmistry');
      await page.waitForLoadState('networkidle');

      const compatibilitySection = page.locator('[data-testid="palm-compatibility"], .palmistry-compatibility');
      
      if (await compatibilitySection.isVisible()) {
        await expect(compatibilitySection).toHaveScreenshot('palm-compatibility-indicators.png');
      }
    });
  });

  // Numerology Components Visual Testing
  test.describe('Numerology Analysis Components', () => {
    test('numerology-calculator-interface', async ({ page }) => {
      await page.goto('/analysis/numerology');
      await page.waitForLoadState('networkidle');

      const calculator = page.locator('[data-testid="numerology-calculator"], .numerology-form');
      
      if (await calculator.isVisible()) {
        // Empty state
        await expect(calculator).toHaveScreenshot('numerology-calculator-empty.png');

        // Fill with test data
        const nameInput = calculator.locator('input[name="full_name"], input[placeholder*="name"]');
        const birthDateInput = calculator.locator('input[name="birth_date"], input[type="date"]');
        
        if (await nameInput.isVisible()) {
          await nameInput.fill('John Smith');
        }
        
        if (await birthDateInput.isVisible()) {
          await birthDateInput.fill('1990-05-15');
        }

        await expect(calculator).toHaveScreenshot('numerology-calculator-filled.png');

        // Submit and show calculation
        const calculateButton = calculator.locator('button:has-text("Calculate"), button[type="submit"]');
        if (await calculateButton.isVisible()) {
          await calculateButton.click();
          await page.waitForTimeout(1000);
          await expect(calculator).toHaveScreenshot('numerology-calculator-calculating.png');
        }
      }
    });

    test('numerology-results-display', async ({ page }) => {
      await page.goto('/analysis/numerology');
      await page.waitForLoadState('networkidle');

      // Mock numerology calculation results
      await page.evaluate(() => {
        const mockResults = {
          life_path: 7,
          destiny: 3,
          soul_urge: 9,
          personality: 4,
          interpretation: {
            life_path: 'Spiritual seeker with analytical mind',
            destiny: 'Creative communicator and artist',
            soul_urge: 'Humanitarian with universal love',
            personality: 'Practical and organized approach'
          }
        };
        window.dispatchEvent(new CustomEvent('numerology-results', { detail: mockResults }));
      });

      await page.waitForTimeout(1000);

      const resultsDisplay = page.locator('[data-testid="numerology-results"], .numerology-display');
      
      if (await resultsDisplay.isVisible()) {
        await expect(resultsDisplay).toHaveScreenshot('numerology-results-display.png');
      }
    });

    test('numerology-compatibility-matrix', async ({ page }) => {
      await page.goto('/compatibility/numerology');
      await page.waitForLoadState('networkidle');

      const compatibilityMatrix = page.locator('[data-testid="numerology-matrix"], .compatibility-matrix');
      
      if (await compatibilityMatrix.isVisible()) {
        await expect(compatibilityMatrix).toHaveScreenshot('numerology-compatibility-matrix.png');
      }
    });

    test('numerology-number-meanings', async ({ page }) => {
      await page.goto('/analysis/numerology/meanings');
      await page.waitForLoadState('networkidle');

      const meaningsSection = page.locator('[data-testid="number-meanings"], .numerology-meanings');
      
      if (await meaningsSection.isVisible()) {
        await expect(meaningsSection).toHaveScreenshot('numerology-number-meanings.png');
      }
    });
  });

  // Handwriting Analysis Components Visual Testing
  test.describe('Handwriting Analysis Components', () => {
    test('handwriting-upload-interface', async ({ page }) => {
      await page.goto('/analysis/handwriting');
      await page.waitForLoadState('networkidle');

      const uploadInterface = page.locator('[data-testid="handwriting-upload"], .handwriting-uploader');
      
      if (await uploadInterface.isVisible()) {
        // Empty upload state
        await expect(uploadInterface).toHaveScreenshot('handwriting-upload-empty.png');

        // Hover/dragover state
        await uploadInterface.hover();
        await page.waitForTimeout(200);
        await expect(uploadInterface).toHaveScreenshot('handwriting-upload-hover.png');
      }
    });

    test('handwriting-analysis-viewer', async ({ page }) => {
      await page.goto('/analysis/handwriting');
      await page.waitForLoadState('networkidle');

      // Mock handwriting sample upload
      const fileInput = page.locator('input[type="file"]');
      
      if (await fileInput.isVisible()) {
        // Simulate file upload
        await fileInput.setInputFiles([{
          name: 'handwriting-sample.jpg',
          mimeType: 'image/jpeg',
          buffer: Buffer.from('mock-image-data')
        }]);

        await page.waitForTimeout(1000);

        const analysisViewer = page.locator('[data-testid="handwriting-viewer"], .handwriting-analysis');
        
        if (await analysisViewer.isVisible()) {
          await expect(analysisViewer).toHaveScreenshot('handwriting-analysis-viewer.png');
        }
      }
    });

    test('handwriting-traits-display', async ({ page }) => {
      await page.goto('/analysis/handwriting');
      await page.waitForLoadState('networkidle');

      // Mock handwriting analysis results
      await page.evaluate(() => {
        const mockResults = {
          pressure: 'medium',
          slant: 'right',
          size: 'large',
          spacing: 'wide',
          traits: [
            { trait: 'Creative', confidence: 85 },
            { trait: 'Analytical', confidence: 78 },
            { trait: 'Empathetic', confidence: 92 },
            { trait: 'Organized', confidence: 65 }
          ],
          personality_summary: 'A creative and empathetic individual with strong analytical abilities'
        };
        window.dispatchEvent(new CustomEvent('handwriting-analysis', { detail: mockResults }));
      });

      await page.waitForTimeout(1000);

      const traitsDisplay = page.locator('[data-testid="handwriting-traits"], .personality-traits');
      
      if (await traitsDisplay.isVisible()) {
        await expect(traitsDisplay).toHaveScreenshot('handwriting-traits-display.png');
      }
    });

    test('handwriting-compatibility-analysis', async ({ page }) => {
      await page.goto('/compatibility/handwriting');
      await page.waitForLoadState('networkidle');

      const compatibilitySection = page.locator('[data-testid="handwriting-compatibility"], .handwriting-compatibility');
      
      if (await compatibilitySection.isVisible()) {
        await expect(compatibilitySection).toHaveScreenshot('handwriting-compatibility-analysis.png');
      }
    });
  });

  // Combined Spiritual Analysis Dashboard
  test.describe('Spiritual Analysis Dashboard', () => {
    test('spiritual-dashboard-overview', async ({ page }) => {
      await page.goto('/analysis');
      await page.waitForLoadState('networkidle');

      const dashboard = page.locator('[data-testid="spiritual-dashboard"], main');
      
      await expect(dashboard).toHaveScreenshot('spiritual-analysis-dashboard.png', {
        fullPage: true
      });
    });

    test('spiritual-analysis-cards-grid', async ({ page }) => {
      await page.goto('/analysis');
      await page.waitForLoadState('networkidle');

      const analysisGrid = page.locator('[data-testid="analysis-grid"], .analysis-cards');
      
      if (await analysisGrid.isVisible()) {
        await expect(analysisGrid).toHaveScreenshot('spiritual-analysis-cards-grid.png');
      }
    });

    test('spiritual-progress-indicators', async ({ page }) => {
      await page.goto('/analysis');
      await page.waitForLoadState('networkidle');

      const progressSection = page.locator('[data-testid="analysis-progress"], .progress-indicators');
      
      if (await progressSection.isVisible()) {
        await expect(progressSection).toHaveScreenshot('spiritual-progress-indicators.png');
      }
    });

    test('spiritual-recommendations-panel', async ({ page }) => {
      await page.goto('/analysis');
      await page.waitForLoadState('networkidle');

      const recommendationsPanel = page.locator('[data-testid="recommendations"], .recommendations-panel');
      
      if (await recommendationsPanel.isVisible()) {
        await expect(recommendationsPanel).toHaveScreenshot('spiritual-recommendations-panel.png');
      }
    });
  });

  // Spiritual Compatibility Testing
  test.describe('Spiritual Compatibility Components', () => {
    test('combined-compatibility-score', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      const compatibilityScore = page.locator('[data-testid="compatibility-score"], .combined-score');
      
      if (await compatibilityScore.isVisible()) {
        await expect(compatibilityScore).toHaveScreenshot('combined-compatibility-score.png');
      }
    });

    test('spiritual-compatibility-breakdown', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      const breakdownSection = page.locator('[data-testid="compatibility-breakdown"], .score-breakdown');
      
      if (await breakdownSection.isVisible()) {
        await expect(breakdownSection).toHaveScreenshot('spiritual-compatibility-breakdown.png');
      }
    });

    test('compatibility-insights-panel', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      const insightsPanel = page.locator('[data-testid="compatibility-insights"], .insights-panel');
      
      if (await insightsPanel.isVisible()) {
        await expect(insightsPanel).toHaveScreenshot('compatibility-insights-panel.png');
      }
    });

    test('spiritual-matchmaking-suggestions', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      const suggestionsSection = page.locator('[data-testid="matchmaking-suggestions"], .suggestions-panel');
      
      if (await suggestionsSection.isVisible()) {
        await expect(suggestionsSection).toHaveScreenshot('spiritual-matchmaking-suggestions.png');
      }
    });
  });

  // Mobile Responsive Spiritual Components
  test.describe('Mobile Spiritual Components', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
    });

    test('mobile-astrology-chart', async ({ page }) => {
      await page.goto('/analysis/astrology');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('mobile-astrology-analysis.png', {
        fullPage: true
      });
    });

    test('mobile-numerology-calculator', async ({ page }) => {
      await page.goto('/analysis/numerology');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('mobile-numerology-calculator.png', {
        fullPage: true
      });
    });

    test('mobile-palmistry-upload', async ({ page }) => {
      await page.goto('/analysis/palmistry');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('mobile-palmistry-upload.png', {
        fullPage: true
      });
    });

    test('mobile-compatibility-results', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('mobile-compatibility-results.png', {
        fullPage: true
      });
    });
  });

  // Dark Theme Spiritual Components
  test.describe('Dark Theme Spiritual Components', () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
    });

    test('dark-astrology-chart', async ({ page }) => {
      await page.goto('/analysis/astrology');
      await page.waitForLoadState('networkidle');

      const chart = page.locator('[data-testid="birth-chart"], .astrology-chart').first();
      
      if (await chart.isVisible()) {
        await expect(chart).toHaveScreenshot('dark-astrology-chart.png');
      }
    });

    test('dark-numerology-results', async ({ page }) => {
      await page.goto('/analysis/numerology');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('dark-numerology-analysis.png', {
        fullPage: true
      });
    });

    test('dark-compatibility-dashboard', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('dark-compatibility-dashboard.png', {
        fullPage: true
      });
    });
  });
});