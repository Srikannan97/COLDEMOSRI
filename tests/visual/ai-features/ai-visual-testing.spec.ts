import { test, expect } from '@playwright/test';

/**
 * AI Features Visual Testing Suite
 * Tests visual presentation and interactions of all agentic AI-driven features
 * including Acharya chatbot, matchmaking algorithms, and AI recommendations
 */

test.describe('AI Features Visual Testing', () => {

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

    // Mock authentication for AI features
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        user: {
          id: 'test-user-ai',
          email: 'ai-test@heartconnect.app',
          user_metadata: {
            full_name: 'AI Test User',
            preferences: {
              ai_interactions: true,
              personalized_recommendations: true,
              spiritual_guidance: true
            }
          }
        }
      }));
    });

    // Mock AI service responses
    await page.addInitScript(() => {
      window.mockAIResponses = {
        acharya: {
          greeting: "Welcome to Acharya, your spiritual AI guide. How may I assist you on your journey?",
          responses: [
            "In the ancient texts, love is described as the union of souls beyond the physical realm.",
            "According to Vedic wisdom, compatibility is found in the harmony of energies and life paths.",
            "The cosmos influences our relationships through planetary alignments and karmic connections.",
            "Spiritual growth often comes through the mirror of partnership, where we see our true selves."
          ]
        },
        matchmaking: {
          algorithm_insights: "AI analysis based on 47 compatibility factors",
          recommendations: [
            { score: 94, reasoning: "Exceptional spiritual and intellectual alignment" },
            { score: 87, reasoning: "Strong emotional compatibility with growth potential" },
            { score: 82, reasoning: "Good foundation with complementary energies" }
          ]
        },
        predictions: {
          relationship_forecast: "The stars suggest a period of deep connection and understanding",
          compatibility_trends: "Your energy signatures are becoming more aligned over time",
          spiritual_insights: "This connection serves your highest spiritual purpose"
        }
      };
    });
  });

  // Acharya Chatbot Visual Testing
  test.describe('Acharya Chatbot Interface', () => {
    test('acharya-chat-initial-state', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      // Wait for chat interface to load
      await page.waitForSelector('[data-testid="chat-interface"], .chat-container', { timeout: 10000 });

      const chatInterface = page.locator('[data-testid="chat-interface"], .chat-container').first();
      await expect(chatInterface).toHaveScreenshot('acharya-chat-initial.png');
    });

    test('acharya-chat-welcome-message', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      await page.waitForSelector('[data-testid="chat-interface"]', { timeout: 10000 });

      // Mock welcome message appearance
      await page.evaluate(() => {
        const mockMessage = {
          id: 'welcome-1',
          type: 'ai',
          content: window.mockAIResponses.acharya.greeting,
          timestamp: new Date().toISOString()
        };
        window.dispatchEvent(new CustomEvent('chat-message', { detail: mockMessage }));
      });

      await page.waitForTimeout(1000);

      const chatMessages = page.locator('[data-testid="chat-messages"], .chat-messages');
      if (await chatMessages.isVisible()) {
        await expect(chatMessages).toHaveScreenshot('acharya-welcome-message.png');
      }
    });

    test('acharya-chat-user-message-input', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      const chatInput = page.locator('[data-testid="chat-input"], input[placeholder*="message"], textarea[placeholder*="message"]');
      
      if (await chatInput.isVisible()) {
        // Empty input state
        await expect(chatInput).toHaveScreenshot('acharya-input-empty.png');

        // Typing state
        await chatInput.fill('What is the spiritual meaning of love?');
        await expect(chatInput).toHaveScreenshot('acharya-input-typing.png');

        // Focus state
        await chatInput.focus();
        await expect(chatInput).toHaveScreenshot('acharya-input-focused.png');
      }
    });

    test('acharya-chat-conversation-flow', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      const chatInput = page.locator('[data-testid="chat-input"], input, textarea').first();
      const chatInterface = page.locator('[data-testid="chat-interface"], .chat-container').first();
      
      if (await chatInput.isVisible()) {
        // User sends message
        await chatInput.fill('Tell me about spiritual compatibility');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(500);

        // Capture message sent state
        await expect(chatInterface).toHaveScreenshot('acharya-message-sent.png');

        // Mock AI typing indicator
        await page.evaluate(() => {
          window.dispatchEvent(new CustomEvent('ai-typing', { detail: { typing: true } }));
        });
        await page.waitForTimeout(300);
        await expect(chatInterface).toHaveScreenshot('acharya-ai-typing.png');

        // Mock AI response
        await page.evaluate(() => {
          window.dispatchEvent(new CustomEvent('ai-typing', { detail: { typing: false } }));
          const response = {
            id: 'ai-response-1',
            type: 'ai',
            content: window.mockAIResponses.acharya.responses[0],
            timestamp: new Date().toISOString()
          };
          window.dispatchEvent(new CustomEvent('chat-message', { detail: response }));
        });
        await page.waitForTimeout(1000);

        await expect(chatInterface).toHaveScreenshot('acharya-conversation-flow.png');
      }
    });

    test('acharya-chat-spiritual-topics-suggestions', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      const suggestions = page.locator('[data-testid="topic-suggestions"], .suggested-topics, .quick-questions');
      
      if (await suggestions.isVisible()) {
        await expect(suggestions).toHaveScreenshot('acharya-topic-suggestions.png');

        // Click on a suggestion
        const firstSuggestion = suggestions.locator('button, .suggestion-item').first();
        if (await firstSuggestion.isVisible()) {
          await firstSuggestion.hover();
          await expect(firstSuggestion).toHaveScreenshot('acharya-suggestion-hover.png');
        }
      }
    });

    test('acharya-chat-mobile-interface', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('acharya-mobile-interface.png', {
        fullPage: true
      });
    });
  });

  // AI Matchmaking Visual Testing
  test.describe('AI Matchmaking Interface', () => {
    test('ai-matchmaking-dashboard', async ({ page }) => {
      await page.goto('/matchmaking');
      await page.waitForLoadState('networkidle');

      const dashboard = page.locator('[data-testid="matchmaking-dashboard"], main').first();
      await expect(dashboard).toHaveScreenshot('ai-matchmaking-dashboard.png', {
        fullPage: true
      });
    });

    test('compatibility-algorithm-display', async ({ page }) => {
      await page.goto('/matchmaking/algorithm');
      await page.waitForLoadState('networkidle');

      const algorithmDisplay = page.locator('[data-testid="algorithm-display"], .algorithm-visualization');
      
      if (await algorithmDisplay.isVisible()) {
        await expect(algorithmDisplay).toHaveScreenshot('compatibility-algorithm-display.png');
      }
    });

    test('ai-recommendations-panel', async ({ page }) => {
      await page.goto('/matchmaking');
      await page.waitForLoadState('networkidle');

      // Mock AI recommendations
      await page.evaluate(() => {
        const recommendations = window.mockAIResponses.matchmaking.recommendations;
        window.dispatchEvent(new CustomEvent('ai-recommendations', { detail: recommendations }));
      });

      await page.waitForTimeout(1000);

      const recommendationsPanel = page.locator('[data-testid="ai-recommendations"], .recommendations-panel');
      
      if (await recommendationsPanel.isVisible()) {
        await expect(recommendationsPanel).toHaveScreenshot('ai-recommendations-panel.png');
      }
    });

    test('matchmaking-insights-visualization', async ({ page }) => {
      await page.goto('/matchmaking/insights');
      await page.waitForLoadState('networkidle');

      const insightsViz = page.locator('[data-testid="insights-visualization"], .insights-chart');
      
      if (await insightsViz.isVisible()) {
        await expect(insightsViz).toHaveScreenshot('matchmaking-insights-visualization.png');
      }
    });

    test('compatibility-score-breakdown-ai', async ({ page }) => {
      await page.goto('/compatibility');
      await page.waitForLoadState('networkidle');

      // Wait for compatibility data to load
      await page.waitForTimeout(2000);

      const scoreBreakdown = page.locator('[data-testid="ai-score-breakdown"], .compatibility-breakdown');
      
      if (await scoreBreakdown.isVisible()) {
        await expect(scoreBreakdown).toHaveScreenshot('compatibility-score-breakdown-ai.png');
      }
    });
  });

  // AI Predictions and Insights Visual Testing
  test.describe('AI Predictions Interface', () => {
    test('relationship-predictions-dashboard', async ({ page }) => {
      await page.goto('/predictions');
      await page.waitForLoadState('networkidle');

      const predictionsPage = page.locator('[data-testid="predictions-dashboard"], main');
      await expect(predictionsPage).toHaveScreenshot('relationship-predictions-dashboard.png', {
        fullPage: true
      });
    });

    test('ai-generated-forecasts', async ({ page }) => {
      await page.goto('/predictions');
      await page.waitForLoadState('networkidle');

      // Mock AI predictions
      await page.evaluate(() => {
        const predictions = {
          monthly: window.mockAIResponses.predictions.relationship_forecast,
          compatibility: window.mockAIResponses.predictions.compatibility_trends,
          spiritual: window.mockAIResponses.predictions.spiritual_insights
        };
        window.dispatchEvent(new CustomEvent('ai-predictions', { detail: predictions }));
      });

      await page.waitForTimeout(1000);

      const forecastsPanel = page.locator('[data-testid="ai-forecasts"], .predictions-panel');
      
      if (await forecastsPanel.isVisible()) {
        await expect(forecastsPanel).toHaveScreenshot('ai-generated-forecasts.png');
      }
    });

    test('spiritual-insights-ai-panel', async ({ page }) => {
      await page.goto('/predictions/spiritual');
      await page.waitForLoadState('networkidle');

      const spiritualInsights = page.locator('[data-testid="spiritual-insights"], .ai-spiritual-panel');
      
      if (await spiritualInsights.isVisible()) {
        await expect(spiritualInsights).toHaveScreenshot('spiritual-insights-ai-panel.png');
      }
    });

    test('predictive-analytics-charts', async ({ page }) => {
      await page.goto('/predictions/analytics');
      await page.waitForLoadState('networkidle');

      const analyticsCharts = page.locator('[data-testid="predictive-charts"], .analytics-visualization');
      
      if (await analyticsCharts.isVisible()) {
        await expect(analyticsCharts).toHaveScreenshot('predictive-analytics-charts.png');
      }
    });
  });

  // AI Personalization Features Visual Testing
  test.describe('AI Personalization Interface', () => {
    test('personalized-recommendations-feed', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      const recommendationsFeed = page.locator('[data-testid="ai-recommendations-feed"], .personalized-feed');
      
      if (await recommendationsFeed.isVisible()) {
        await expect(recommendationsFeed).toHaveScreenshot('personalized-recommendations-feed.png');
      }
    });

    test('ai-learning-preferences-panel', async ({ page }) => {
      await page.goto('/settings/ai-preferences');
      await page.waitForLoadState('networkidle');

      const preferencesPanel = page.locator('[data-testid="ai-preferences"], .ai-learning-panel');
      
      if (await preferencesPanel.isVisible()) {
        await expect(preferencesPanel).toHaveScreenshot('ai-learning-preferences-panel.png');
      }
    });

    test('adaptive-ui-suggestions', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Mock adaptive UI suggestions
      await page.evaluate(() => {
        const suggestions = [
          { type: 'feature', title: 'Try Spiritual Analysis', description: 'Based on your interests' },
          { type: 'connection', title: 'Message Sarah', description: 'High compatibility match' },
          { type: 'content', title: 'Read: Love Languages', description: 'Recommended for you' }
        ];
        window.dispatchEvent(new CustomEvent('adaptive-suggestions', { detail: suggestions }));
      });

      await page.waitForTimeout(500);

      const adaptiveSuggestions = page.locator('[data-testid="adaptive-suggestions"], .ai-suggestions');
      
      if (await adaptiveSuggestions.isVisible()) {
        await expect(adaptiveSuggestions).toHaveScreenshot('adaptive-ui-suggestions.png');
      }
    });

    test('ai-powered-profile-enhancement', async ({ page }) => {
      await page.goto('/profile/ai-enhance');
      await page.waitForLoadState('networkidle');

      const profileEnhancement = page.locator('[data-testid="profile-enhancement"], .ai-profile-tools');
      
      if (await profileEnhancement.isVisible()) {
        await expect(profileEnhancement).toHaveScreenshot('ai-powered-profile-enhancement.png');
      }
    });
  });

  // AI Error and Loading States Visual Testing
  test.describe('AI States and Interactions', () => {
    test('ai-service-loading-states', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      // Mock loading state
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('ai-loading', { detail: { service: 'acharya', loading: true } }));
      });

      await page.waitForTimeout(500);

      const loadingState = page.locator('[data-testid="ai-loading"], .ai-loading-indicator');
      
      if (await loadingState.isVisible()) {
        await expect(loadingState).toHaveScreenshot('ai-service-loading-state.png');
      }
    });

    test('ai-service-error-states', async ({ page }) => {
      // Mock AI service error
      await page.route('**/api/ai/**', route => {
        route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'AI service temporarily unavailable' })
        });
      });

      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      // Try to send a message to trigger error
      const chatInput = page.locator('[data-testid="chat-input"], input, textarea').first();
      if (await chatInput.isVisible()) {
        await chatInput.fill('Test message');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1000);
      }

      const errorState = page.locator('[data-testid="ai-error"], .ai-error-state');
      
      if (await errorState.isVisible()) {
        await expect(errorState).toHaveScreenshot('ai-service-error-state.png');
      }
    });

    test('ai-thinking-processing-indicator', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      // Mock AI processing state
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('ai-processing', { 
          detail: { 
            status: 'processing',
            message: 'Analyzing your spiritual question...'
          } 
        }));
      });

      await page.waitForTimeout(300);

      const processingIndicator = page.locator('[data-testid="ai-processing"], .ai-thinking-indicator');
      
      if (await processingIndicator.isVisible()) {
        await expect(processingIndicator).toHaveScreenshot('ai-thinking-processing-indicator.png');
      }
    });

    test('ai-confidence-indicators', async ({ page }) => {
      await page.goto('/matchmaking');
      await page.waitForLoadState('networkidle');

      // Mock AI confidence levels
      await page.evaluate(() => {
        const confidenceData = [
          { prediction: 'High compatibility', confidence: 94 },
          { prediction: 'Spiritual alignment', confidence: 87 },
          { prediction: 'Communication style', confidence: 76 }
        ];
        window.dispatchEvent(new CustomEvent('ai-confidence', { detail: confidenceData }));
      });

      await page.waitForTimeout(500);

      const confidenceIndicators = page.locator('[data-testid="ai-confidence"], .confidence-indicators');
      
      if (await confidenceIndicators.isVisible()) {
        await expect(confidenceIndicators).toHaveScreenshot('ai-confidence-indicators.png');
      }
    });
  });

  // AI Accessibility Visual Testing
  test.describe('AI Features Accessibility', () => {
    test('ai-chat-keyboard-navigation', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      // Navigate chat interface with keyboard
      await page.keyboard.press('Tab'); // First focusable element
      await page.waitForTimeout(200);
      await expect(page).toHaveScreenshot('ai-chat-keyboard-nav-1.png');

      await page.keyboard.press('Tab'); // Chat input
      await page.waitForTimeout(200);
      await expect(page).toHaveScreenshot('ai-chat-keyboard-nav-2.png');

      await page.keyboard.press('Tab'); // Send button
      await page.waitForTimeout(200);
      await expect(page).toHaveScreenshot('ai-chat-keyboard-nav-3.png');
    });

    test('ai-features-high-contrast', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark', forcedColors: 'active' });
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('ai-features-high-contrast.png', {
        fullPage: true
      });
    });

    test('ai-interfaces-screen-reader-compatible', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      // Highlight ARIA labels and roles
      await page.addStyleTag({
        content: `
          [aria-label], [aria-labelledby], [aria-describedby] {
            outline: 2px solid #007bff !important;
          }
          [role] {
            outline: 2px solid #28a745 !important;
          }
        `
      });

      await expect(page).toHaveScreenshot('ai-interfaces-aria-highlighted.png', {
        fullPage: true
      });
    });
  });

  // AI Mobile Responsiveness Visual Testing
  test.describe('AI Mobile Responsiveness', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
    });

    test('mobile-acharya-chat', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('mobile-acharya-chat.png', {
        fullPage: true
      });
    });

    test('mobile-ai-matchmaking', async ({ page }) => {
      await page.goto('/matchmaking');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('mobile-ai-matchmaking.png', {
        fullPage: true
      });
    });

    test('mobile-ai-predictions', async ({ page }) => {
      await page.goto('/predictions');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('mobile-ai-predictions.png', {
        fullPage: true
      });
    });

    test('mobile-ai-recommendations', async ({ page }) => {
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');

      // Focus on AI recommendations section
      const recommendationsSection = page.locator('[data-testid="ai-recommendations"], .ai-recommendations-mobile');
      
      if (await recommendationsSection.isVisible()) {
        await expect(recommendationsSection).toHaveScreenshot('mobile-ai-recommendations.png');
      }
    });
  });

  // AI Dark Theme Visual Testing
  test.describe('AI Dark Theme Compatibility', () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
    });

    test('dark-acharya-chat-interface', async ({ page }) => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('dark-acharya-chat-interface.png', {
        fullPage: true
      });
    });

    test('dark-ai-matchmaking-dashboard', async ({ page }) => {
      await page.goto('/matchmaking');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('dark-ai-matchmaking-dashboard.png', {
        fullPage: true
      });
    });

    test('dark-ai-predictions-panel', async ({ page }) => {
      await page.goto('/predictions');
      await page.waitForLoadState('networkidle');

      await expect(page).toHaveScreenshot('dark-ai-predictions-panel.png', {
        fullPage: true
      });
    });
  });
});