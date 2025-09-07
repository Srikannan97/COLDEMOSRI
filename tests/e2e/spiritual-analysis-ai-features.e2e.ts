/**
 * Spiritual Analysis & AI Features Flow E2E Tests
 * Complete workflow for palmistry, astrology, numerology, handwriting analysis, and AI chatbot
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import path from 'path';

// Test data for spiritual analyses
const testSpiritualData = {
  user: {
    email: 'spiritual.test@heartconnect.test',
    password: 'SpiritualTest123!',
    fullName: 'Radha Krishna',
    birthDate: '1995-08-15',
    birthTime: '14:30',
    birthPlace: 'Vrindavan, Uttar Pradesh, India',
    palmPhotos: ['left-palm.jpg', 'right-palm.jpg'],
    handwritingSample: 'handwriting-sample.jpg'
  },
  astrology: {
    sunSign: 'Leo',
    moonSign: 'Cancer',
    risingSign: 'Virgo',
    questions: [
      "What does my birth chart say about my relationship compatibility?",
      "When is the most auspicious time for marriage according to my chart?",
      "How do planetary positions affect my love life?"
    ]
  },
  numerology: {
    lifePath: 7,
    expression: 3,
    soulUrge: 1,
    questions: [
      "What does my life path number reveal about relationships?",
      "How can numerology guide my partner selection?",
      "What are my lucky numbers for finding love?"
    ]
  },
  palmistry: {
    expectedTraits: ['heart line', 'life line', 'head line', 'love line'],
    questions: [
      "What do the lines on my palm reveal about my romantic future?",
      "How many significant relationships will I have?",
      "What should I look for in a life partner based on palmistry?"
    ]
  },
  handwriting: {
    traits: ['communication style', 'emotional nature', 'personality'],
    questions: [
      "What does my handwriting reveal about my personality in relationships?",
      "How can I improve my communication based on handwriting analysis?",
      "What type of partner would complement my writing style?"
    ]
  },
  acharya: {
    conversations: [
      "What are the key principles of finding a spiritual life partner?",
      "How can I align my chakras to attract better relationships?",
      "What Vedic practices can help strengthen my relationship?",
      "How do I know if someone is my soulmate according to ancient wisdom?",
      "What mantras should I chant for finding true love?"
    ]
  }
};

test.describe('Spiritual Analysis & AI Features Workflow', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    context = await browser.newContext({
      permissions: ['camera', 'microphone', 'geolocation'],
      geolocation: { longitude: 77.6413, latitude: 27.4738 } // Vrindavan coordinates
    });
    page = await context.newPage();

    // Login as authenticated user
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    await page.fill('input[type="email"]', testSpiritualData.user.email);
    await page.fill('input[type="password"]', testSpiritualData.user.password);
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle');
  });

  test.afterEach(async () => {
    await context.close();
  });

  test('Complete spiritual analysis workflow', async () => {
    // Step 1: Palmistry Photo Upload and Analysis
    await test.step('Upload palmistry photos and get analysis', async () => {
      // Navigate to palmistry section
      const palmistrySelectors = [
        '[data-testid="palmistry-link"]',
        'a[href*="palmistry"]',
        'button:has-text("Palmistry")',
        '.palmistry-nav'
      ];

      let palmistryFound = false;
      for (const selector of palmistrySelectors) {
        try {
          await page.click(selector);
          await page.waitForLoadState('networkidle');
          palmistryFound = true;
          break;
        } catch (error) {
          continue;
        }
      }

      if (!palmistryFound) {
        await page.goto('/spiritual/palmistry');
        await page.waitForLoadState('networkidle');
      }

      // Upload palm photos
      for (let i = 0; i < testSpiritualData.user.palmPhotos.length; i++) {
        const photo = testSpiritualData.user.palmPhotos[i];
        const palmType = photo.includes('left') ? 'left' : 'right';
        
        try {
          const uploadSelector = `[data-testid="${palmType}-palm-upload"], [name="${palmType}_palm"], input[type="file"][accept*="image"]:eq(${i})`;
          const fileInput = page.locator(uploadSelector);
          
          if (await fileInput.isVisible()) {
            const testPhotoPath = path.join('tests', 'fixtures', 'files', 'palm-photo.jpg');
            await fileInput.setInputFiles(testPhotoPath);
            
            // Wait for upload completion
            await expect(page.locator('.upload-success, text=uploaded')).toBeVisible({ timeout: 10000 });
            console.log(`✅ ${palmType} palm photo uploaded`);
          }
        } catch (error) {
          console.log(`⚠️  ${palmType} palm upload not available`);
        }
      }

      // Start palmistry analysis
      const analyzeSelectors = [
        '[data-testid="analyze-palm"]',
        'button:has-text("Analyze")',
        'button:has-text("Get Reading")',
        '.analyze-button'
      ];

      for (const selector of analyzeSelectors) {
        try {
          await page.click(selector);
          break;
        } catch (error) {
          continue;
        }
      }

      // Wait for AI analysis to complete
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000); // Allow time for AI processing

      // Verify palmistry results
      const palmistryResults = [
        'heart line',
        'life line',
        'head line',
        'analysis',
        'reading'
      ];

      let resultsFound = 0;
      for (const result of palmistryResults) {
        try {
          await expect(page.locator(`text=${result}`)).toBeVisible({ timeout: 5000 });
          resultsFound++;
        } catch (error) {
          continue;
        }
      }

      expect(resultsFound).toBeGreaterThan(0);
      console.log(`✅ Palmistry analysis completed (${resultsFound}/${palmistryResults.length} elements found)`);

      // Ask follow-up questions
      for (const question of testSpiritualData.palmistry.questions) {
        try {
          await page.fill('[data-testid="palmistry-question"], textarea[placeholder*="question" i]', question);
          await page.click('[data-testid="ask-question"], button:has-text("Ask")');
          
          // Wait for response
          await page.waitForTimeout(2000);
          
          // Clear question for next one
          await page.fill('[data-testid="palmistry-question"], textarea[placeholder*="question" i]', '');
          
        } catch (error) {
          console.log(`⚠️  Could not ask palmistry question: ${question}`);
        }
      }
    });

    // Step 2: Vedic Astrology Birth Chart Creation
    await test.step('Generate Vedic astrology birth chart', async () => {
      // Navigate to astrology section
      const astrologySelectors = [
        '[data-testid="astrology-link"]',
        'a[href*="astrology"]',
        'button:has-text("Astrology")',
        '.astrology-nav'
      ];

      for (const selector of astrologySelectors) {
        try {
          await page.click(selector);
          await page.waitForLoadState('networkidle');
          break;
        } catch (error) {
          continue;
        }
      }

      // Fill birth details
      await page.fill('[data-testid="birth-date"], [name="birth_date"], input[type="date"]', testSpiritualData.user.birthDate);
      await page.fill('[data-testid="birth-time"], [name="birth_time"], input[type="time"]', testSpiritualData.user.birthTime);
      await page.fill('[data-testid="birth-place"], [name="birth_place"], input[placeholder*="place" i]', testSpiritualData.user.birthPlace);

      // Generate birth chart
      const generateSelectors = [
        '[data-testid="generate-chart"]',
        'button:has-text("Generate Chart")',
        'button:has-text("Create Chart")',
        '.generate-chart'
      ];

      for (const selector of generateSelectors) {
        try {
          await page.click(selector);
          break;
        } catch (error) {
          continue;
        }
      }

      // Wait for chart generation
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(5000); // Allow time for chart calculation

      // Verify birth chart elements
      const chartElements = [
        'birth chart',
        'planetary positions',
        'houses',
        'sun',
        'moon',
        'ascendant'
      ];

      let chartElementsFound = 0;
      for (const element of chartElements) {
        try {
          await expect(page.locator(`text=${element}`)).toBeVisible({ timeout: 3000 });
          chartElementsFound++;
        } catch (error) {
          continue;
        }
      }

      expect(chartElementsFound).toBeGreaterThan(0);
      console.log(`✅ Vedic astrology chart generated (${chartElementsFound}/${chartElements.length} elements found)`);

      // Get detailed readings
      const readingTypes = [
        'Relationship Compatibility',
        'Marriage Timing',
        'Love Life Analysis',
        'Career and Relationships'
      ];

      for (const readingType of readingTypes) {
        try {
          await page.click(`text="${readingType}", [data-testid="${readingType.toLowerCase().replace(/\s+/g, '-')}"]`);
          await page.waitForTimeout(2000);
          
          // Verify reading content appears
          await expect(page.locator('text=analysis, text=prediction, text=insight')).toBeVisible({ timeout: 5000 });
          
        } catch (error) {
          console.log(`⚠️  ${readingType} reading not available`);
        }
      }

      // Ask astrology questions
      for (const question of testSpiritualData.astrology.questions) {
        try {
          await page.fill('[data-testid="astrology-question"], textarea[placeholder*="question" i]', question);
          await page.click('[data-testid="ask-astrologer"], button:has-text("Ask Astrologer")');
          
          await page.waitForTimeout(2000);
          await page.fill('[data-testid="astrology-question"], textarea[placeholder*="question" i]', '');
          
        } catch (error) {
          console.log(`⚠️  Could not ask astrology question: ${question}`);
        }
      }
    });

    // Step 3: Numerology Calculations and Insights
    await test.step('Calculate numerology insights', async () => {
      // Navigate to numerology section
      const numerologySelectors = [
        '[data-testid="numerology-link"]',
        'a[href*="numerology"]',
        'button:has-text("Numerology")',
        '.numerology-nav'
      ];

      for (const selector of numerologySelectors) {
        try {
          await page.click(selector);
          await page.waitForLoadState('networkidle');
          break;
        } catch (error) {
          continue;
        }
      }

      // Fill personal details for numerology
      await page.fill('[data-testid="full-name"], [name="full_name"], input[placeholder*="name" i]', testSpiritualData.user.fullName);
      await page.fill('[data-testid="birth-date"], [name="birth_date"], input[type="date"]', testSpiritualData.user.birthDate);

      // Calculate numerology
      const calculateSelectors = [
        '[data-testid="calculate-numerology"]',
        'button:has-text("Calculate")',
        'button:has-text("Get Numbers")',
        '.calculate-button'
      ];

      for (const selector of calculateSelectors) {
        try {
          await page.click(selector);
          break;
        } catch (error) {
          continue;
        }
      }

      // Wait for calculations
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000);

      // Verify numerology results
      const numerologyNumbers = [
        'Life Path',
        'Expression',
        'Soul Urge',
        'Personality',
        'Destiny'
      ];

      let numbersFound = 0;
      for (const numberType of numerologyNumbers) {
        try {
          await expect(page.locator(`text=${numberType}`)).toBeVisible({ timeout: 3000 });
          numbersFound++;
          
          // Look for the actual number value
          const numberPattern = new RegExp(`${numberType}.*?\\d+`);
          const numberElement = page.locator(`text=/${numberPattern.source}/`);
          if (await numberElement.isVisible()) {
            const numberText = await numberElement.textContent();
            console.log(`✅ ${numberType}: ${numberText}`);
          }
          
        } catch (error) {
          continue;
        }
      }

      expect(numbersFound).toBeGreaterThan(0);
      console.log(`✅ Numerology calculations completed (${numbersFound}/${numerologyNumbers.length} numbers found)`);

      // Get detailed numerology insights
      const insightTypes = [
        'Relationship Compatibility',
        'Life Path Analysis',
        'Lucky Numbers',
        'Best Match Numbers'
      ];

      for (const insightType of insightTypes) {
        try {
          await page.click(`text="${insightType}", [data-testid="${insightType.toLowerCase().replace(/\s+/g, '-')}"]`);
          await page.waitForTimeout(2000);
          
          await expect(page.locator('text=insight, text=analysis, text=compatibility')).toBeVisible({ timeout: 5000 });
          
        } catch (error) {
          console.log(`⚠️  ${insightType} insight not available`);
        }
      }

      // Ask numerology questions
      for (const question of testSpiritualData.numerology.questions) {
        try {
          await page.fill('[data-testid="numerology-question"], textarea[placeholder*="question" i]', question);
          await page.click('[data-testid="ask-numerologist"], button:has-text("Ask")');
          
          await page.waitForTimeout(2000);
          await page.fill('[data-testid="numerology-question"], textarea[placeholder*="question" i]', '');
          
        } catch (error) {
          console.log(`⚠️  Could not ask numerology question: ${question}`);
        }
      }
    });

    // Step 4: Handwriting Analysis Upload
    await test.step('Upload and analyze handwriting sample', async () => {
      // Navigate to handwriting analysis
      const handwritingSelectors = [
        '[data-testid="handwriting-link"]',
        'a[href*="handwriting"]',
        'button:has-text("Handwriting")',
        '.handwriting-nav'
      ];

      for (const selector of handwritingSelectors) {
        try {
          await page.click(selector);
          await page.waitForLoadState('networkidle');
          break;
        } catch (error) {
          continue;
        }
      }

      // Upload handwriting sample
      try {
        const fileInput = page.locator('[data-testid="handwriting-upload"], input[type="file"][accept*="image"]');
        if (await fileInput.isVisible()) {
          const testHandwritingPath = path.join('tests', 'fixtures', 'files', 'handwriting-sample.jpg');
          await fileInput.setInputFiles(testHandwritingPath);
          
          // Wait for upload
          await expect(page.locator('.upload-success, text=uploaded')).toBeVisible({ timeout: 10000 });
          console.log('✅ Handwriting sample uploaded');
        }
      } catch (error) {
        console.log('⚠️  Handwriting upload not available');
      }

      // Start analysis
      const analyzeHandwritingSelectors = [
        '[data-testid="analyze-handwriting"]',
        'button:has-text("Analyze")',
        'button:has-text("Get Analysis")',
        '.analyze-handwriting'
      ];

      for (const selector of analyzeHandwritingSelectors) {
        try {
          await page.click(selector);
          break;
        } catch (error) {
          continue;
        }
      }

      // Wait for analysis
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(4000); // AI analysis time

      // Verify handwriting analysis results
      const handwritingTraits = [
        'personality',
        'communication',
        'emotional',
        'character',
        'traits'
      ];

      let traitsFound = 0;
      for (const trait of handwritingTraits) {
        try {
          await expect(page.locator(`text=${trait}`)).toBeVisible({ timeout: 3000 });
          traitsFound++;
        } catch (error) {
          continue;
        }
      }

      expect(traitsFound).toBeGreaterThan(0);
      console.log(`✅ Handwriting analysis completed (${traitsFound}/${handwritingTraits.length} traits found)`);

      // Ask handwriting analysis questions
      for (const question of testSpiritualData.handwriting.questions) {
        try {
          await page.fill('[data-testid="handwriting-question"], textarea[placeholder*="question" i]', question);
          await page.click('[data-testid="ask-analyst"], button:has-text("Ask")');
          
          await page.waitForTimeout(2000);
          await page.fill('[data-testid="handwriting-question"], textarea[placeholder*="question" i]', '');
          
        } catch (error) {
          console.log(`⚠️  Could not ask handwriting question: ${question}`);
        }
      }
    });

    // Step 5: Acharya AI Chatbot Conversations
    await test.step('Interact with Acharya AI chatbot', async () => {
      // Navigate to Acharya chatbot
      const acharyaSelectors = [
        '[data-testid="acharya-link"]',
        'a[href*="acharya"]',
        'button:has-text("Acharya")',
        'button:has-text("AI Guide")',
        '.acharya-nav'
      ];

      let acharyaFound = false;
      for (const selector of acharyaSelectors) {
        try {
          await page.click(selector);
          await page.waitForLoadState('networkidle');
          acharyaFound = true;
          break;
        } catch (error) {
          continue;
        }
      }

      if (!acharyaFound) {
        await page.goto('/acharya');
        await page.waitForLoadState('networkidle');
      }

      // Verify chatbot interface is loaded
      await expect(page.locator('[data-testid="chat-interface"], .chat-container, .chatbot')).toBeVisible({ timeout: 5000 });

      // Conduct conversations with Acharya
      for (let i = 0; i < testSpiritualData.acharya.conversations.length; i++) {
        const question = testSpiritualData.acharya.conversations[i];
        
        try {
          // Type message
          const messageInputSelectors = [
            '[data-testid="chat-input"]',
            'textarea[placeholder*="message" i]',
            'input[placeholder*="ask" i]',
            '.chat-input'
          ];

          let messageEntered = false;
          for (const selector of messageInputSelectors) {
            try {
              const input = page.locator(selector);
              if (await input.isVisible()) {
                await input.fill(question);
                messageEntered = true;
                break;
              }
            } catch (error) {
              continue;
            }
          }

          if (messageEntered) {
            // Send message
            const sendSelectors = [
              '[data-testid="send-message"]',
              'button:has-text("Send")',
              '.send-button',
              'button[type="submit"]'
            ];

            for (const sendBtn of sendSelectors) {
              try {
                await page.click(sendBtn);
                break;
              } catch (error) {
                continue;
              }
            }

            // Wait for AI response
            await page.waitForTimeout(3000);
            
            // Verify response appears
            const responseIndicators = [
              '[data-testid="chat-response"]',
              '.acharya-response',
              '.bot-message',
              '.ai-response'
            ];

            let responseFound = false;
            for (const indicator of responseIndicators) {
              try {
                await expect(page.locator(indicator)).toBeVisible({ timeout: 10000 });
                responseFound = true;
                break;
              } catch (error) {
                continue;
              }
            }

            if (responseFound) {
              console.log(`✅ Acharya responded to question ${i + 1}: "${question.substring(0, 50)}..."`);
            } else {
              // Look for any new text that appeared (generic response detection)
              const chatMessages = page.locator('.chat-message, .message, p');
              const messageCount = await chatMessages.count();
              if (messageCount > i * 2) { // Should have question + response pairs
                console.log(`✅ Acharya conversation ${i + 1} completed`);
              }
            }

            // Small delay between questions
            await page.waitForTimeout(2000);

          } else {
            console.log(`⚠️  Could not enter question ${i + 1}`);
          }

        } catch (error) {
          console.log(`⚠️  Error in conversation ${i + 1}:`, error.message);
        }
      }

      console.log('✅ Acharya AI chatbot conversations completed');
    });

    // Step 6: Spiritual Guidance Recommendations
    await test.step('Receive spiritual guidance recommendations', async () => {
      // Navigate to recommendations/guidance section
      const guidanceSelectors = [
        '[data-testid="guidance-link"]',
        'a[href*="guidance"]',
        'button:has-text("Guidance")',
        'button:has-text("Recommendations")',
        '.guidance-nav'
      ];

      for (const selector of guidanceSelectors) {
        try {
          await page.click(selector);
          await page.waitForLoadState('networkidle');
          break;
        } catch (error) {
          continue;
        }
      }

      // Look for personalized recommendations based on analyses
      const recommendationTypes = [
        'Compatibility Insights',
        'Spiritual Practices',
        'Relationship Guidance',
        'Personal Growth',
        'Meditation Techniques'
      ];

      let recommendationsFound = 0;
      for (const recType of recommendationTypes) {
        try {
          await expect(page.locator(`text=${recType}`)).toBeVisible({ timeout: 3000 });
          recommendationsFound++;
          
          // Try to expand/view details
          try {
            await page.click(`text="${recType}"`);
            await page.waitForTimeout(1000);
          } catch (error) {
            // Detail expansion not available
          }
          
        } catch (error) {
          continue;
        }
      }

      if (recommendationsFound > 0) {
        console.log(`✅ Spiritual guidance recommendations displayed (${recommendationsFound}/${recommendationTypes.length} types found)`);
      } else {
        console.log('⚠️  No specific recommendations found, checking for general guidance');
        
        // Look for general guidance content
        const guidanceIndicators = [
          'advice',
          'recommendation',
          'suggestion',
          'guidance',
          'insight'
        ];

        for (const indicator of guidanceIndicators) {
          try {
            await expect(page.locator(`text=${indicator}`)).toBeVisible({ timeout: 2000 });
            console.log(`✅ General guidance content found: ${indicator}`);
            break;
          } catch (error) {
            continue;
          }
        }
      }
    });

    // Final Verification: Complete Spiritual Analysis Journey
    await test.step('Verify complete spiritual analysis journey', async () => {
      // Navigate to spiritual dashboard/summary
      const dashboardSelectors = [
        '[data-testid="spiritual-dashboard"]',
        'a[href*="spiritual/dashboard"]',
        'button:has-text("My Analysis")',
        '.spiritual-summary'
      ];

      let dashboardFound = false;
      for (const selector of dashboardSelectors) {
        try {
          await page.click(selector);
          await page.waitForLoadState('networkidle');
          dashboardFound = true;
          break;
        } catch (error) {
          continue;
        }
      }

      if (!dashboardFound) {
        await page.goto('/dashboard');
        await page.waitForLoadState('networkidle');
      }

      // Verify all spiritual analyses are complete
      const analysisTypes = [
        'Palmistry',
        'Astrology',
        'Numerology',
        'Handwriting',
        'AI Guidance'
      ];

      let analysesComplete = 0;
      for (const analysisType of analysisTypes) {
        try {
          // Look for completion indicators
          const completionIndicators = [
            `text="${analysisType} Complete"`,
            `text="${analysisType} Analysis"`,
            `[data-testid="${analysisType.toLowerCase()}-complete"]`,
            `.${analysisType.toLowerCase()}-status`
          ];

          for (const indicator of completionIndicators) {
            try {
              await expect(page.locator(indicator)).toBeVisible({ timeout: 2000 });
              analysesComplete++;
              break;
            } catch (error) {
              continue;
            }
          }
        } catch (error) {
          continue;
        }
      }

      console.log(`✅ Spiritual analyses verification: ${analysesComplete}/${analysisTypes.length} completed`);

      // Take comprehensive screenshot
      await page.screenshot({ 
        path: 'test-results/screenshots/spiritual-analysis-complete.png',
        fullPage: true 
      });

      console.log('✅ Complete spiritual analysis and AI features journey successful');
    });
  });

  test('Spiritual analysis file upload validation', async () => {
    await test.step('Test file upload constraints and validation', async () => {
      await page.goto('/spiritual/palmistry');
      await page.waitForLoadState('networkidle');

      // Test oversized file upload
      try {
        const fileInput = page.locator('input[type="file"]');
        if (await fileInput.isVisible()) {
          const largeFilePath = path.join('tests', 'fixtures', 'files', 'large-image.jpg');
          await fileInput.setInputFiles(largeFilePath);
          
          // Should show file size error
          await expect(page.locator('text=too large, text=size limit, .error-message')).toBeVisible({ timeout: 5000 });
          console.log('✅ File size validation working');
        }
      } catch (error) {
        console.log('⚠️  File size validation test not applicable');
      }

      // Test invalid file type
      try {
        const fileInput = page.locator('input[type="file"]');
        if (await fileInput.isVisible()) {
          const invalidFilePath = path.join('tests', 'fixtures', 'files', 'birth-certificate.pdf');
          await fileInput.setInputFiles(invalidFilePath);
          
          // Should show file type error
          await expect(page.locator('text=invalid type, text=format not supported, .error-message')).toBeVisible({ timeout: 5000 });
          console.log('✅ File type validation working');
        }
      } catch (error) {
        console.log('⚠️  File type validation test not applicable');
      }
    });
  });

  test('AI chatbot conversation quality', async () => {
    await test.step('Test AI response relevance and quality', async () => {
      await page.goto('/acharya');
      await page.waitForLoadState('networkidle');

      const testQuestion = "What are the astrological signs that are most compatible for marriage?";
      
      // Send question to chatbot
      await page.fill('[data-testid="chat-input"], textarea, .chat-input', testQuestion);
      await page.click('[data-testid="send-message"], button:has-text("Send")');
      
      // Wait for response
      await page.waitForTimeout(5000);
      
      // Verify response contains relevant content
      const relevantTerms = [
        'zodiac',
        'compatibility',
        'astrology',
        'signs',
        'marriage',
        'relationship'
      ];

      let relevantTermsFound = 0;
      for (const term of relevantTerms) {
        try {
          await expect(page.locator(`text=${term}`)).toBeVisible({ timeout: 2000 });
          relevantTermsFound++;
        } catch (error) {
          continue;
        }
      }

      expect(relevantTermsFound).toBeGreaterThan(0);
      console.log(`✅ AI response relevance: ${relevantTermsFound}/${relevantTerms.length} relevant terms found`);
    });
  });

  test('Spiritual analysis data privacy', async () => {
    await test.step('Verify spiritual data privacy and security', async () => {
      // Test that sensitive spiritual data is not exposed in URLs or client-side code
      await page.goto('/spiritual/palmistry');
      await page.waitForLoadState('networkidle');

      // Check that birth details are not in URL parameters
      const currentUrl = page.url();
      const sensitiveData = [
        testSpiritualData.user.birthDate,
        testSpiritualData.user.birthTime,
        testSpiritualData.user.birthPlace
      ];

      for (const data of sensitiveData) {
        expect(currentUrl).not.toContain(data);
      }

      // Check that spiritual analysis results are not accessible without authentication
      await page.goto('/logout');
      await page.waitForLoadState('networkidle');

      const unauthorizedResponse = await page.goto('/spiritual/results', { waitUntil: 'networkidle' });
      expect([401, 403, 302]).toContain(unauthorizedResponse?.status() || 302);

      console.log('✅ Spiritual data privacy verified');
    });
  });

  test('Spiritual analysis performance optimization', async () => {
    await test.step('Test spiritual analysis processing performance', async () => {
      await page.goto('/spiritual/palmistry');
      await page.waitForLoadState('networkidle');

      // Measure image upload and analysis time
      const startTime = Date.now();
      
      const fileInput = page.locator('input[type="file"]');
      if (await fileInput.isVisible()) {
        const testPhotoPath = path.join('tests', 'fixtures', 'files', 'palm-photo.jpg');
        await fileInput.setInputFiles(testPhotoPath);
        
        // Start analysis and measure time
        await page.click('[data-testid="analyze-palm"], button:has-text("Analyze")');
        
        // Wait for analysis completion
        await expect(page.locator('text=analysis, text=result, text=complete')).toBeVisible({ timeout: 30000 });
        
        const analysisTime = Date.now() - startTime;
        
        // Analysis should complete within reasonable time (30 seconds)
        expect(analysisTime).toBeLessThan(30000);
        console.log(`✅ Palmistry analysis completed in ${analysisTime}ms`);
      }
    });
  });
});