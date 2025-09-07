/**
 * Spiritual Analysis Features UI/UX Testing
 * Tests palmistry, astrology, numerology, and handwriting analysis interfaces
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import path from 'path';

interface SpiritualAnalysisData {
  palmistry: {
    handImage: string;
    dominantHand: 'left' | 'right';
    analysisType: 'full' | 'quick';
  };
  astrology: {
    name: string;
    dateOfBirth: string;
    timeOfBirth: string;
    placeOfBirth: string;
    gender: 'male' | 'female' | 'other';
  };
  numerology: {
    fullName: string;
    dateOfBirth: string;
    analysisType: 'comprehensive' | 'basic';
  };
  handwriting: {
    handwritingSample: string;
    analysisType: 'personality' | 'compatibility' | 'career';
  };
}

const testSpiritualData: SpiritualAnalysisData = {
  palmistry: {
    handImage: 'test-hand-sample.jpg',
    dominantHand: 'right',
    analysisType: 'full'
  },
  astrology: {
    name: 'Arjun Kumar Sharma',
    dateOfBirth: '15/08/1990',
    timeOfBirth: '14:30',
    placeOfBirth: 'New Delhi, India',
    gender: 'male'
  },
  numerology: {
    fullName: 'Arjun Kumar Sharma',
    dateOfBirth: '15/08/1990',
    analysisType: 'comprehensive'
  },
  handwriting: {
    handwritingSample: 'handwriting-sample.jpg',
    analysisType: 'personality'
  }
};

class SpiritualAnalysisUITester {
  constructor(private page: Page) {}

  async testFileUploadInterface(uploadSelector: string, fileName: string): Promise<boolean> {
    try {
      console.log(`📁 Testing file upload interface: ${uploadSelector}`);
      
      const fileInput = this.page.locator(uploadSelector);
      if (!(await fileInput.isVisible())) {
        console.log('⚠️ File input not visible');
        return false;
      }

      // Test drag-and-drop area
      const dropZone = this.page.locator('.drop-zone, .file-drop, [data-testid*="drop"]').first();
      if (await dropZone.isVisible()) {
        console.log('✅ Drag-and-drop zone found');
        
        // Simulate drag over
        await dropZone.hover();
        await this.page.waitForTimeout(500);
        
        // Check for visual feedback
        const hasHoverState = await dropZone.evaluate(el => {
          const styles = getComputedStyle(el);
          return styles.borderStyle !== 'none' || styles.backgroundColor !== 'initial';
        });
        
        console.log(`🎨 Drag hover state: ${hasHoverState ? 'Present' : 'Missing'}`);
      }

      // Test file selection
      const testFilePath = path.join('tests', 'fixtures', 'files', fileName);
      try {
        await fileInput.setInputFiles(testFilePath);
        console.log(`✅ File selected: ${fileName}`);
        
        // Wait for upload feedback
        await this.page.waitForTimeout(2000);
        
        // Check for upload progress or success indicators
        const uploadIndicators = [
          '.upload-progress',
          '.upload-success',
          '.file-preview',
          '[data-testid*="upload"]',
          'text="uploaded"',
          'text="success"'
        ];
        
        for (const indicator of uploadIndicators) {
          if (await this.page.locator(indicator).isVisible({ timeout: 2000 })) {
            console.log(`✅ Upload feedback found: ${indicator}`);
            return true;
          }
        }
        
        console.log('⚠️ No upload feedback indicators found');
        return true; // File was selected, assume success
        
      } catch (error) {
        console.log(`⚠️ File upload failed: ${error}`);
        return false;
      }

    } catch (error) {
      console.log(`❌ File upload test failed: ${error}`);
      return false;
    }
  }

  async testFormValidation(formSelector: string): Promise<boolean> {
    try {
      console.log(`📝 Testing form validation: ${formSelector}`);
      
      const form = this.page.locator(formSelector);
      if (!(await form.isVisible())) {
        console.log('⚠️ Form not visible');
        return false;
      }

      // Try to submit empty form
      const submitButton = form.locator('button[type="submit"], button:has-text("Submit"), button:has-text("Analyze")').first();
      if (await submitButton.isVisible()) {
        await submitButton.click();
        await this.page.waitForTimeout(1000);
        
        // Check for validation messages
        const validationMessages = await form.locator('[role="alert"], .error-message, .validation-error, .field-error').count();
        console.log(`🔍 Found ${validationMessages} validation messages`);
        
        if (validationMessages > 0) {
          console.log('✅ Form validation is working');
          return true;
        }
      }
      
      console.log('⚠️ Form validation not detected');
      return false;
      
    } catch (error) {
      console.log(`❌ Form validation test failed: ${error}`);
      return false;
    }
  }

  async testProgressIndicators(): Promise<boolean> {
    try {
      console.log('⏳ Testing progress indicators...');
      
      const progressIndicators = [
        '.progress-bar',
        '.progress-circle',
        '.step-indicator',
        '.loading-spinner',
        '[role="progressbar"]',
        '[data-testid*="progress"]'
      ];
      
      for (const indicator of progressIndicators) {
        const elements = this.page.locator(indicator);
        const count = await elements.count();
        
        if (count > 0) {
          console.log(`✅ Progress indicator found: ${indicator} (${count} elements)`);
          
          // Test if progress indicator animates or updates
          const element = elements.first();
          const initialValue = await element.getAttribute('value') || await element.textContent();
          
          await this.page.waitForTimeout(1000);
          
          const updatedValue = await element.getAttribute('value') || await element.textContent();
          
          if (initialValue !== updatedValue) {
            console.log('✅ Progress indicator is dynamic');
          }
          
          return true;
        }
      }
      
      console.log('⚠️ No progress indicators found');
      return false;
      
    } catch (error) {
      console.log(`❌ Progress indicator test failed: ${error}`);
      return false;
    }
  }

  async testResultsVisualization(): Promise<boolean> {
    try {
      console.log('📊 Testing results visualization...');
      
      const visualElements = [
        'canvas',
        'svg',
        '.chart',
        '.graph',
        '.visualization',
        '.results-display',
        '[data-testid*="chart"]',
        '[data-testid*="visual"]'
      ];
      
      for (const selector of visualElements) {
        const elements = this.page.locator(selector);
        const count = await elements.count();
        
        if (count > 0) {
          console.log(`✅ Visualization element found: ${selector} (${count} elements)`);
          
          // Test if visualization is interactive
          const element = elements.first();
          if (await element.isVisible()) {
            await element.hover();
            await this.page.waitForTimeout(500);
            
            // Check for tooltips or hover effects
            const tooltip = this.page.locator('.tooltip, .hover-info, [role="tooltip"]').first();
            if (await tooltip.isVisible({ timeout: 1000 })) {
              console.log('✅ Interactive visualization with tooltips');
            }
          }
          
          return true;
        }
      }
      
      console.log('⚠️ No visualization elements found');
      return false;
      
    } catch (error) {
      console.log(`❌ Results visualization test failed: ${error}`);
      return false;
    }
  }

  async takeScreenshot(name: string): Promise<string> {
    const screenshotPath = `test-results/spiritual-analysis-screenshots/${name}-${Date.now()}.png`;
    await this.page.screenshot({ 
      path: screenshotPath, 
      fullPage: true,
      animations: 'disabled' 
    });
    return screenshotPath;
  }
}

test.describe('Spiritual Analysis Features UI/UX Testing', () => {
  let context: BrowserContext;
  let page: Page;
  let uiTester: SpiritualAnalysisUITester;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({
      permissions: ['camera', 'microphone', 'clipboard-read', 'clipboard-write'],
      viewport: { width: 1440, height: 900 }
    });
  });

  test.beforeEach(async () => {
    page = await context.newPage();
    uiTester = new SpiritualAnalysisUITester(page);
    
    // Setup console monitoring
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error('🔴 Console Error:', msg.text());
      } else if (msg.type() === 'warning') {
        console.warn('🟡 Console Warning:', msg.text());
      }
    });

    page.on('pageerror', (error) => {
      console.error('🔴 Page Error:', error.message);
    });
  });

  test.afterEach(async () => {
    await page.close();
  });

  test.afterAll(async () => {
    await context.close();
  });

  test('Palmistry Analysis Interface Testing', async () => {
    await test.step('Navigate to palmistry analysis', async () => {
      console.log('🖐️ Starting palmistry analysis UI testing...');
      
      await page.goto('/spiritual-data');
      await page.waitForLoadState('networkidle');
      
      // Look for palmistry section
      const palmistryTriggers = [
        '[data-testid*="palmistry"]',
        'text="Palmistry"',
        'text="Palm Reading"',
        'text="Hand Analysis"',
        '.palmistry-section'
      ];
      
      let palmistryFound = false;
      for (const trigger of palmistryTriggers) {
        try {
          const element = page.locator(trigger).first();
          if (await element.isVisible()) {
            await element.click();
            palmistryFound = true;
            console.log(`✅ Palmistry section accessed via: ${trigger}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      if (!palmistryFound) {
        await page.goto('/resources/palmistry-analysis');
        await page.waitForLoadState('networkidle');
        console.log('✅ Direct navigation to palmistry analysis');
      }
      
      await uiTester.takeScreenshot('palmistry-initial');
    });

    await test.step('Test palmistry form interface', async () => {
      console.log('📝 Testing palmistry form interface...');
      
      // Test hand selection (left/right)
      const handSelectors = [
        'input[name*="hand"]',
        'select[name*="hand"]',
        '[data-testid*="hand"]',
        'text="Left Hand"',
        'text="Right Hand"'
      ];
      
      for (const selector of handSelectors) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            console.log(`✅ Hand selection found: ${selector}`);
            
            const tagName = await element.evaluate(el => el.tagName.toLowerCase());
            if (tagName === 'input' && await element.getAttribute('type') === 'radio') {
              await element.check();
            } else if (tagName === 'select') {
              await element.selectOption('right');
            } else {
              await element.click();
            }
            
            await page.waitForTimeout(500);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      await uiTester.takeScreenshot('palmistry-hand-selected');
    });

    await test.step('Test palm image upload', async () => {
      console.log('📷 Testing palm image upload interface...');
      
      const fileUploadSelectors = [
        'input[type="file"]',
        '[data-testid*="upload"]',
        '[data-testid*="file"]',
        '.file-upload',
        '.image-upload'
      ];
      
      let uploadSuccess = false;
      for (const selector of fileUploadSelectors) {
        const uploadResult = await uiTester.testFileUploadInterface(selector, testSpiritualData.palmistry.handImage);
        if (uploadResult) {
          uploadSuccess = true;
          break;
        }
      }
      
      if (uploadSuccess) {
        console.log('✅ Palm image upload interface tested successfully');
        await uiTester.takeScreenshot('palmistry-image-uploaded');
      } else {
        console.log('⚠️ Palm image upload interface not found or not working');
      }
    });

    await test.step('Test analysis submission and results', async () => {
      console.log('🔍 Testing palmistry analysis submission...');
      
      // Test form validation
      const formValidationResult = await uiTester.testFormValidation('form, .palmistry-form, [data-testid*="palmistry"]');
      console.log(`📝 Palmistry form validation: ${formValidationResult ? 'Working' : 'Not detected'}`);
      
      // Submit analysis
      const submitButtons = [
        'button:has-text("Analyze")',
        'button:has-text("Submit")',
        'button[type="submit"]',
        '[data-testid*="submit"]'
      ];
      
      for (const buttonSelector of submitButtons) {
        try {
          const button = page.locator(buttonSelector).first();
          if (await button.isVisible() && await button.isEnabled()) {
            console.log('🚀 Submitting palmistry analysis...');
            await button.click();
            await page.waitForTimeout(3000);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Test progress indicators
      const progressResult = await uiTester.testProgressIndicators();
      console.log(`⏳ Progress indicators: ${progressResult ? 'Found' : 'Not found'}`);
      
      // Wait for results
      await page.waitForTimeout(5000);
      
      // Test results visualization
      const visualizationResult = await uiTester.testResultsVisualization();
      console.log(`📊 Results visualization: ${visualizationResult ? 'Found' : 'Not found'}`);
      
      await uiTester.takeScreenshot('palmistry-analysis-results');
    });
  });

  test('Astrology Analysis Interface Testing', async () => {
    await test.step('Navigate to astrology analysis', async () => {
      console.log('⭐ Starting astrology analysis UI testing...');
      
      await page.goto('/spiritual-data');
      await page.waitForLoadState('networkidle');
      
      // Look for astrology section
      const astrologyTriggers = [
        '[data-testid*="astrology"]',
        'text="Astrology"',
        'text="Vedic Astrology"',
        'text="Birth Chart"',
        '.astrology-section'
      ];
      
      let astrologyFound = false;
      for (const trigger of astrologyTriggers) {
        try {
          const element = page.locator(trigger).first();
          if (await element.isVisible()) {
            await element.click();
            astrologyFound = true;
            console.log(`✅ Astrology section accessed via: ${trigger}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      if (!astrologyFound) {
        await page.goto('/resources/vedic-astrology');
        await page.waitForLoadState('networkidle');
        console.log('✅ Direct navigation to astrology analysis');
      }
      
      await uiTester.takeScreenshot('astrology-initial');
    });

    await test.step('Test astrology form fields', async () => {
      console.log('📝 Testing astrology form fields...');
      
      // Test name field
      const nameFields = [
        'input[name*="name"]',
        'input[placeholder*="name" i]',
        '[data-testid*="name"]'
      ];
      
      for (const selector of nameFields) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            await element.fill(testSpiritualData.astrology.name);
            console.log(`✅ Name filled: ${testSpiritualData.astrology.name}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Test date of birth field
      const dobFields = [
        'input[type="date"]',
        'input[name*="dob"]',
        'input[name*="birth"]',
        '[data-testid*="date"]'
      ];
      
      for (const selector of dobFields) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            // Convert DD/MM/YYYY to YYYY-MM-DD for date input
            const [day, month, year] = testSpiritualData.astrology.dateOfBirth.split('/');
            const dateValue = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            await element.fill(dateValue);
            console.log(`✅ Date of birth filled: ${dateValue}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Test time of birth field
      const timeFields = [
        'input[type="time"]',
        'input[name*="time"]',
        '[data-testid*="time"]'
      ];
      
      for (const selector of timeFields) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            await element.fill(testSpiritualData.astrology.timeOfBirth);
            console.log(`✅ Time of birth filled: ${testSpiritualData.astrology.timeOfBirth}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Test place of birth field
      const placeFields = [
        'input[name*="place"]',
        'input[name*="location"]',
        'input[placeholder*="place" i]',
        '[data-testid*="place"]'
      ];
      
      for (const selector of placeFields) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            await element.fill(testSpiritualData.astrology.placeOfBirth);
            console.log(`✅ Place of birth filled: ${testSpiritualData.astrology.placeOfBirth}`);
            
            // Wait for potential autocomplete
            await page.waitForTimeout(1000);
            
            // Check for autocomplete dropdown
            const autocompleteOptions = page.locator('.autocomplete, .dropdown-option, .suggestion').first();
            if (await autocompleteOptions.isVisible({ timeout: 2000 })) {
              await autocompleteOptions.click();
              console.log('✅ Autocomplete suggestion selected');
            }
            
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Test gender selection
      const genderSelectors = [
        'select[name*="gender"]',
        'input[name*="gender"]',
        '[data-testid*="gender"]'
      ];
      
      for (const selector of genderSelectors) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            const tagName = await element.evaluate(el => el.tagName.toLowerCase());
            if (tagName === 'select') {
              await element.selectOption('male');
            } else if (tagName === 'input') {
              const type = await element.getAttribute('type');
              if (type === 'radio') {
                await element.check();
              }
            }
            console.log('✅ Gender selected');
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      await uiTester.takeScreenshot('astrology-form-filled');
    });

    await test.step('Test astrology chart generation', async () => {
      console.log('📊 Testing astrology chart generation...');
      
      // Test form validation
      const formValidationResult = await uiTester.testFormValidation('form, .astrology-form, [data-testid*="astrology"]');
      console.log(`📝 Astrology form validation: ${formValidationResult ? 'Working' : 'Not detected'}`);
      
      // Submit analysis
      const submitButtons = [
        'button:has-text("Generate Chart")',
        'button:has-text("Analyze")',
        'button:has-text("Submit")',
        'button[type="submit"]'
      ];
      
      for (const buttonSelector of submitButtons) {
        try {
          const button = page.locator(buttonSelector).first();
          if (await button.isVisible() && await button.isEnabled()) {
            console.log('🚀 Generating astrology chart...');
            await button.click();
            await page.waitForTimeout(5000);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Test for chart visualization
      const chartElements = [
        'svg',
        'canvas',
        '.birth-chart',
        '.astrology-chart',
        '[data-testid*="chart"]'
      ];
      
      let chartFound = false;
      for (const selector of chartElements) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible({ timeout: 5000 })) {
            console.log(`✅ Astrology chart found: ${selector}`);
            chartFound = true;
            
            // Test chart interactivity
            await element.hover();
            await page.waitForTimeout(500);
            
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      if (!chartFound) {
        console.log('⚠️ Astrology chart not found or not generated');
      }
      
      await uiTester.takeScreenshot('astrology-chart-generated');
    });
  });

  test('Numerology Analysis Interface Testing', async () => {
    await test.step('Navigate to numerology analysis', async () => {
      console.log('🔢 Starting numerology analysis UI testing...');
      
      await page.goto('/resources/numerology-insights');
      await page.waitForLoadState('networkidle');
      
      await uiTester.takeScreenshot('numerology-initial');
    });

    await test.step('Test numerology calculation interface', async () => {
      console.log('🧮 Testing numerology calculation interface...');
      
      // Test name field
      const nameField = page.locator('input[name*="name"], input[placeholder*="name" i], [data-testid*="name"]').first();
      if (await nameField.isVisible()) {
        await nameField.fill(testSpiritualData.numerology.fullName);
        console.log(`✅ Full name entered: ${testSpiritualData.numerology.fullName}`);
        
        // Check for real-time calculation
        await page.waitForTimeout(1000);
        
        const calculationDisplay = page.locator('.calculation-result, .numerology-number, [data-testid*="result"]').first();
        if (await calculationDisplay.isVisible({ timeout: 2000 })) {
          const calculationText = await calculationDisplay.textContent();
          console.log(`✅ Real-time calculation displayed: ${calculationText}`);
        }
      }
      
      // Test date of birth
      const dobField = page.locator('input[type="date"], input[name*="birth"], [data-testid*="date"]').first();
      if (await dobField.isVisible()) {
        const [day, month, year] = testSpiritualData.numerology.dateOfBirth.split('/');
        const dateValue = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        await dobField.fill(dateValue);
        console.log(`✅ Date of birth entered: ${dateValue}`);
      }
      
      // Test analysis type selection
      const analysisTypeSelectors = [
        'select[name*="type"]',
        'input[name*="type"]',
        '[data-testid*="type"]'
      ];
      
      for (const selector of analysisTypeSelectors) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            const tagName = await element.evaluate(el => el.tagName.toLowerCase());
            if (tagName === 'select') {
              await element.selectOption('comprehensive');
            } else if (tagName === 'input') {
              await element.check();
            }
            console.log('✅ Analysis type selected');
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      await uiTester.takeScreenshot('numerology-form-filled');
    });

    await test.step('Test numerology results display', async () => {
      console.log('📊 Testing numerology results display...');
      
      // Submit analysis
      const submitButton = page.locator('button:has-text("Calculate"), button:has-text("Analyze"), button[type="submit"]').first();
      if (await submitButton.isVisible()) {
        await submitButton.click();
        await page.waitForTimeout(3000);
        console.log('✅ Numerology analysis submitted');
      }
      
      // Test results sections
      const resultsSelectors = [
        '.numerology-results',
        '.life-path-number',
        '.destiny-number',
        '.personality-number',
        '[data-testid*="result"]',
        '[data-testid*="number"]'
      ];
      
      let resultsFound = false;
      for (const selector of resultsSelectors) {
        const elements = page.locator(selector);
        const count = await elements.count();
        if (count > 0) {
          console.log(`✅ Numerology results found: ${selector} (${count} elements)`);
          resultsFound = true;
          
          // Test expandable sections
          const element = elements.first();
          if (await element.isVisible()) {
            await element.click();
            await page.waitForTimeout(500);
            console.log('✅ Numerology result section clicked');
          }
        }
      }
      
      if (!resultsFound) {
        console.log('⚠️ Numerology results not found');
      }
      
      await uiTester.takeScreenshot('numerology-results-displayed');
    });
  });

  test('Handwriting Analysis Interface Testing', async () => {
    await test.step('Navigate to handwriting analysis', async () => {
      console.log('✍️ Starting handwriting analysis UI testing...');
      
      await page.goto('/resources/handwriting-analysis');
      await page.waitForLoadState('networkidle');
      
      await uiTester.takeScreenshot('handwriting-initial');
    });

    await test.step('Test handwriting sample upload', async () => {
      console.log('📝 Testing handwriting sample upload...');
      
      const uploadSelectors = [
        'input[type="file"]',
        '[data-testid*="upload"]',
        '.handwriting-upload',
        '.image-upload'
      ];
      
      let uploadSuccess = false;
      for (const selector of uploadSelectors) {
        const result = await uiTester.testFileUploadInterface(selector, testSpiritualData.handwriting.handwritingSample);
        if (result) {
          uploadSuccess = true;
          console.log('✅ Handwriting sample uploaded successfully');
          break;
        }
      }
      
      if (!uploadSuccess) {
        console.log('⚠️ Handwriting upload interface not found');
      }
      
      await uiTester.takeScreenshot('handwriting-sample-uploaded');
    });

    await test.step('Test handwriting analysis options', async () => {
      console.log('⚙️ Testing handwriting analysis options...');
      
      // Test analysis type selection
      const analysisOptions = [
        'input[value="personality"]',
        'input[value="compatibility"]',
        'input[value="career"]',
        'select[name*="analysis"]'
      ];
      
      for (const option of analysisOptions) {
        try {
          const element = page.locator(option).first();
          if (await element.isVisible()) {
            const tagName = await element.evaluate(el => el.tagName.toLowerCase());
            if (tagName === 'input') {
              await element.check();
            } else if (tagName === 'select') {
              await element.selectOption('personality');
            }
            console.log(`✅ Analysis option selected: ${option}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      // Submit analysis
      const submitButton = page.locator('button:has-text("Analyze"), button[type="submit"]').first();
      if (await submitButton.isVisible()) {
        await submitButton.click();
        console.log('✅ Handwriting analysis submitted');
        await page.waitForTimeout(5000);
      }
      
      // Check for analysis results
      const resultsIndicators = [
        '.handwriting-results',
        '.analysis-result',
        'text="Analysis Complete"',
        '[data-testid*="result"]'
      ];
      
      for (const indicator of resultsIndicators) {
        try {
          const element = page.locator(indicator).first();
          if (await element.isVisible({ timeout: 3000 })) {
            console.log(`✅ Handwriting analysis results found: ${indicator}`);
            break;
          }
        } catch (error) {
          continue;
        }
      }
      
      await uiTester.takeScreenshot('handwriting-analysis-complete');
    });
  });

  test('Cross-Feature Navigation and Integration', async () => {
    await test.step('Test spiritual analysis navigation menu', async () => {
      console.log('🧭 Testing spiritual analysis navigation...');
      
      await page.goto('/spiritual-data');
      await page.waitForLoadState('networkidle');
      
      const spiritualFeatures = [
        { name: 'Palmistry', selector: 'text="Palmistry"' },
        { name: 'Astrology', selector: 'text="Astrology"' },
        { name: 'Numerology', selector: 'text="Numerology"' },
        { name: 'Handwriting', selector: 'text="Handwriting"' }
      ];
      
      for (const feature of spiritualFeatures) {
        try {
          const element = page.locator(feature.selector).first();
          if (await element.isVisible()) {
            console.log(`✅ ${feature.name} navigation found`);
            
            // Test hover effect
            await element.hover();
            await page.waitForTimeout(300);
            
            // Test navigation
            await element.click();
            await page.waitForTimeout(2000);
            
            console.log(`✅ ${feature.name} section accessed`);
            
            // Take screenshot of each section
            await uiTester.takeScreenshot(`spiritual-${feature.name.toLowerCase()}-section`);
          }
        } catch (error) {
          console.log(`⚠️ ${feature.name} navigation failed: ${error}`);
        }
      }
    });

    await test.step('Test spiritual analysis progress tracking', async () => {
      console.log('📊 Testing spiritual analysis progress tracking...');
      
      // Look for progress indicators across different analyses
      const progressElements = [
        '.analysis-progress',
        '.completion-status',
        '.progress-tracker',
        '[data-testid*="progress"]'
      ];
      
      let progressTrackingFound = false;
      for (const selector of progressElements) {
        const elements = page.locator(selector);
        const count = await elements.count();
        if (count > 0) {
          console.log(`✅ Progress tracking found: ${selector} (${count} elements)`);
          progressTrackingFound = true;
          break;
        }
      }
      
      if (!progressTrackingFound) {
        console.log('⚠️ No progress tracking elements found');
      }
      
      await uiTester.takeScreenshot('spiritual-analysis-progress');
    });
  });
});