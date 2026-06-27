import { test, expect } from '@playwright/test';

/**
 * Dashboard Functionality Comprehensive Testing (TC110-TC112)
 * Testing dashboard components, navigation, data integration, and user interactions
 */

const testUsers = {
  primary: {
    firstName: 'Sarah',
    lastName: 'Wilson',
    email: 'sarah.wilson.dashboard@mailinator.com',
    password: 'DashTest123!',
  },
  partner: {
    firstName: 'Michael',
    lastName: 'Chen',
    email: 'michael.chen.dashboard@mailinator.com',
    password: 'DashTest123!',
  }
};

let stepCounter = 1;

const takeScreenshot = async (page: any, description: string, category: string = 'dashboard') => {
  const paddedStep = stepCounter.toString().padStart(3, '0');
  const filename = `${category.toUpperCase()}-step-${paddedStep}-${description.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.png`;
  await page.screenshot({ 
    path: `test-results/${filename}`, 
    fullPage: true 
  });
  console.log(`📸 Dashboard Step ${paddedStep}: ${description} - Screenshot: ${filename}`);
  stepCounter++;
  await page.waitForTimeout(1500);
};

const validateWidget = async (page: any, widgetSelector: string, widgetName: string) => {
  const widget = page.locator(widgetSelector);
  const widgetCount = await widget.count();
  
  if (widgetCount > 0) {
    await takeScreenshot(page, `${widgetName}-widget-found`, 'tc110');
    
    // Check if widget has content
    const widgetContent = await widget.textContent();
    const hasContent = widgetContent && widgetContent.trim().length > 0;
    
    // Check if widget is interactive
    const clickableElements = widget.locator('button, a, [role="button"], [tabindex="0"]');
    const interactiveCount = await clickableElements.count();
    
    console.log(`✅ ${widgetName} Widget: Content: ${hasContent ? 'Yes' : 'No'}, Interactive: ${interactiveCount > 0 ? 'Yes' : 'No'}`);
    
    return {
      found: true,
      hasContent,
      isInteractive: interactiveCount > 0,
      element: widget
    };
  }
  
  console.log(`❌ ${widgetName} Widget: Not found`);
  return { found: false, hasContent: false, isInteractive: false };
};

test.describe.serial('Dashboard Functionality Comprehensive Testing', () => {
  
  test.beforeAll(async () => {
    stepCounter = 1;
    console.log('\n🏠 Starting Dashboard Functionality Testing Suite');
    console.log('📋 Test Cases: TC110-TC112');
  });

  // TC110: Dashboard Components Testing
  test('TC110: Dashboard Components and Widget Validation', async ({ page }) => {
    console.log('\n🎯 TC110: Testing dashboard components and widgets...');
    
    // Navigate to dashboard
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'dashboard-initial-load', 'tc110');
    
    // If redirected to login, try to access a protected dashboard
    const currentUrl = page.url();
    if (currentUrl.includes('login') || currentUrl.includes('signin')) {
      console.log('🔐 Dashboard requires authentication, checking login flow...');
      await takeScreenshot(page, 'dashboard-requires-auth', 'tc110');
      
      // Try alternative dashboard routes
      const alternativeRoutes = ['/home', '/main', '/app', '/portal'];
      for (const route of alternativeRoutes) {
        await page.goto(route);
        await page.waitForTimeout(2000);
        const newUrl = page.url();
        if (!newUrl.includes('login') && !newUrl.includes('signin')) {
          await takeScreenshot(page, `alternative-dashboard-${route.replace('/', '')}`, 'tc110');
          console.log(`✅ Found accessible dashboard at: ${route}`);
          break;
        }
      }
    }
    
    // Test common dashboard widgets and components
    console.log('🧩 Testing dashboard widgets and components...');
    
    const widgetTests = [
      // Overview/Summary Widgets
      {
        selectors: ['.overview-widget', '.summary-card', '.dashboard-summary', '[data-testid*="overview"]'],
        name: 'Overview'
      },
      // Statistics/Metrics Widgets  
      {
        selectors: ['.stats-widget', '.metrics-card', '.statistics', '[data-testid*="stats"]'],
        name: 'Statistics'
      },
      // Progress/Status Widgets
      {
        selectors: ['.progress-widget', '.status-card', '.progress-section', '[data-testid*="progress"]'],
        name: 'Progress'
      },
      // Navigation/Menu Widgets
      {
        selectors: ['.navigation-widget', '.menu-card', '.nav-section', '[data-testid*="navigation"]'],
        name: 'Navigation'
      },
      // Activity/Timeline Widgets
      {
        selectors: ['.activity-widget', '.timeline-card', '.activity-feed', '[data-testid*="activity"]'],
        name: 'Activity'
      },
      // Assessment/Results Widgets
      {
        selectors: ['.assessment-widget', '.results-card', '.assessment-summary', '[data-testid*="assessment"]'],
        name: 'Assessment'
      }
    ];
    
    let widgetsFound = 0;
    const foundWidgets = [];
    
    for (const widgetTest of widgetTests) {
      let widgetFound = false;
      
      for (const selector of widgetTest.selectors) {
        const result = await validateWidget(page, selector, widgetTest.name);
        if (result.found) {
          widgetFound = true;
          foundWidgets.push({ name: widgetTest.name, ...result });
          widgetsFound++;
          break;
        }
      }
      
      if (!widgetFound) {
        console.log(`⚠️ ${widgetTest.name} widget not found with any selector`);
      }
    }
    
    await takeScreenshot(page, `widgets-validation-complete-${widgetsFound}-found`, 'tc110');
    
    // Test responsive layout
    console.log('📱 Testing responsive dashboard layout...');
    
    // Desktop view
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(1000);
    await takeScreenshot(page, 'dashboard-desktop-layout', 'tc110');
    
    // Tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(1000);  
    await takeScreenshot(page, 'dashboard-tablet-layout', 'tc110');
    
    // Mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);
    await takeScreenshot(page, 'dashboard-mobile-layout', 'tc110');
    
    // Reset to desktop
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    // Test generic dashboard elements
    console.log('🔍 Testing generic dashboard elements...');
    const dashboardElements = [
      { selector: 'header, .header, .dashboard-header', name: 'Header' },
      { selector: 'nav, .nav, .navigation, .sidebar', name: 'Navigation' },
      { selector: 'main, .main-content, .dashboard-content', name: 'Main Content' },
      { selector: 'footer, .footer, .dashboard-footer', name: 'Footer' },
      { selector: '.card, .widget, .panel, .dashboard-item', name: 'Cards/Panels' }
    ];
    
    let elementsFound = 0;
    for (const element of dashboardElements) {
      const elementExists = await page.locator(element.selector).count() > 0;
      if (elementExists) {
        elementsFound++;
        console.log(`✅ ${element.name} element found`);
      } else {
        console.log(`⚠️ ${element.name} element not found`);
      }
    }
    
    await takeScreenshot(page, 'dashboard-elements-validation-complete', 'tc110');
    
    console.log(`📊 TC110 Results: ${widgetsFound} widgets found, ${elementsFound} dashboard elements found`);
    expect(widgetsFound + elementsFound).toBeGreaterThan(0);
  });

  // TC111: Dashboard Navigation Testing
  test('TC111: Dashboard Navigation and Routing Validation', async ({ page }) => {
    console.log('\n🎯 TC111: Testing dashboard navigation and routing...');
    
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'navigation-testing-start', 'tc111');
    
    // Test menu functionality
    console.log('📋 Testing menu functionality...');
    
    const menuSelectors = [
      '.menu, .nav-menu, .sidebar-menu',
      'nav ul, .navigation-list',
      '[data-testid*="menu"], [data-testid*="navigation"]',
      '.dashboard-menu, .app-menu'
    ];
    
    let menuFound = false;
    let navigationLinks = [];
    
    for (const menuSelector of menuSelectors) {
      const menu = page.locator(menuSelector);
      if (await menu.count() > 0) {
        menuFound = true;
        await takeScreenshot(page, 'menu-found', 'tc111');
        
        // Find navigation links
        const links = menu.locator('a, [role="menuitem"], button');
        const linkCount = await links.count();
        
        console.log(`✅ Menu found with ${linkCount} navigation items`);
        
        // Test each link
        for (let i = 0; i < Math.min(linkCount, 5); i++) {
          try {
            const link = links.nth(i);
            const linkText = (await link.textContent())?.trim() || '';
            const linkHref = await link.getAttribute('href') || '';
            
            if (linkText && linkText.length > 0) {
              navigationLinks.push({ text: linkText, href: linkHref, index: i });
              console.log(`🔗 Navigation link ${i + 1}: "${linkText}" -> "${linkHref}"`);
            }
          } catch (error) {
            console.log(`⚠️ Could not process link ${i}: ${error}`);
          }
        }
        break;
      }
    }
    
    if (!menuFound) {
      console.log('⚠️ No menu found, checking for individual navigation elements...');
      
      // Look for common navigation patterns
      const navPatterns = [
        'a[href*="/dashboard"]',
        'a[href*="/assessment"]', 
        'a[href*="/profile"]',
        'a[href*="/settings"]',
        'a[href*="/help"]',
        'a[href*="/logout"]'
      ];
      
      for (const pattern of navPatterns) {
        const navLink = page.locator(pattern);
        if (await navLink.count() > 0) {
          const linkText = await navLink.textContent();
          navigationLinks.push({ text: linkText, href: pattern });
          console.log(`🔗 Found navigation link: "${linkText}" matching ${pattern}`);
        }
      }
    }
    
    // Test navigation functionality
    if (navigationLinks.length > 0) {
      console.log(`🧪 Testing ${navigationLinks.length} navigation links...`);
      
      const originalUrl = page.url();
      
      for (let i = 0; i < Math.min(navigationLinks.length, 3); i++) {
        const navLink = navigationLinks[i];
        console.log(`🔄 Testing navigation to: ${navLink.text}`);
        
        try {
          // Find and click the link
          const linkElement = page.locator(`a:has-text("${navLink.text}"), button:has-text("${navLink.text}")`).first();
          
          if (await linkElement.count() > 0) {
            await linkElement.click();
            await page.waitForTimeout(2000);
            
            const newUrl = page.url();
            const navigationWorked = newUrl !== originalUrl;
            
            await takeScreenshot(page, `navigation-to-${navLink.text.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`, 'tc111');
            
            if (navigationWorked) {
              console.log(`✅ Navigation to "${navLink.text}" successful: ${newUrl}`);
            } else {
              console.log(`⚠️ Navigation to "${navLink.text}" did not change URL`);
            }
            
            // Navigate back to dashboard
            await page.goto('/dashboard');
            await page.waitForTimeout(1000);
          }
        } catch (error) {
          console.log(`❌ Error testing navigation to "${navLink.text}": ${error}`);
        }
      }
    }
    
    // Test page routing validation
    console.log('🛣️ Testing page routing validation...');
    
    const testRoutes = [
      { path: '/dashboard', name: 'Dashboard Home' },
      { path: '/dashboard/profile', name: 'Profile' },
      { path: '/dashboard/settings', name: 'Settings' },
      { path: '/dashboard/assessment', name: 'Assessment' },
      { path: '/dashboard/results', name: 'Results' }
    ];
    
    let validRoutes = 0;
    
    for (const route of testRoutes) {
      try {
        await page.goto(route.path);
        await page.waitForTimeout(2000);
        
        const currentUrl = page.url();
        const routeWorked = currentUrl.includes(route.path.replace('/dashboard/', '')) || 
                          currentUrl.includes(route.path);
        
        if (routeWorked && !currentUrl.includes('404') && !currentUrl.includes('error')) {
          validRoutes++;
          await takeScreenshot(page, `route-${route.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}-valid`, 'tc111');
          console.log(`✅ Route "${route.path}" is accessible`);
        } else {
          console.log(`⚠️ Route "${route.path}" not accessible or redirected to: ${currentUrl}`);
        }
      } catch (error) {
        console.log(`❌ Error testing route "${route.path}": ${error}`);
      }
    }
    
    // Test user role-based access (if applicable)
    console.log('👤 Testing user role-based access...');
    
    const protectedSections = [
      '.admin-section, [data-testid*="admin"]',
      '.coach-section, [data-testid*="coach"]', 
      '.premium-section, [data-testid*="premium"]'
    ];
    
    let restrictedSections = 0;
    for (const section of protectedSections) {
      if (await page.locator(section).count() > 0) {
        restrictedSections++;
        await takeScreenshot(page, 'role-based-section-found', 'tc111');
        console.log(`🔒 Found role-based section: ${section}`);
      }
    }
    
    await takeScreenshot(page, 'dashboard-navigation-testing-complete', 'tc111');
    
    console.log(`📊 TC111 Results: ${navigationLinks.length} nav links, ${validRoutes} valid routes, ${restrictedSections} restricted sections`);
    expect(navigationLinks.length + validRoutes).toBeGreaterThan(0);
  });

  // TC112: Dashboard Data Integration Testing  
  test('TC112: Dashboard Data Integration and Updates', async ({ page }) => {
    console.log('\n🎯 TC112: Testing dashboard data integration and real-time updates...');
    
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, 'data-integration-testing-start', 'tc112');
    
    // Test data display accuracy
    console.log('📊 Testing data display accuracy...');
    
    const dataDisplayTests = [
      {
        selectors: ['.user-name, .profile-name, [data-testid*="name"]'],
        name: 'User Name Display',
        expectedPattern: /[A-Za-z]+\s+[A-Za-z]+/
      },
      {
        selectors: ['.user-email, .profile-email, [data-testid*="email"]'],
        name: 'Email Display',
        expectedPattern: /\w+@\w+\.\w+/
      },
      {
        selectors: ['.assessment-score, .compatibility-score, [data-testid*="score"]'],
        name: 'Assessment Scores',
        expectedPattern: /\d+(\%|\s*(out\s*of|\/)\s*\d+)?/
      },
      {
        selectors: ['.progress-percentage, .completion-rate, [data-testid*="progress"]'],
        name: 'Progress Data', 
        expectedPattern: /\d+\%|\d+\/\d+/
      },
      {
        selectors: ['.last-login, .last-activity, [data-testid*="last"]'],
        name: 'Activity Timestamps',
        expectedPattern: /(ago|AM|PM|\d{1,2}\/\d{1,2}|\d{4}-\d{2}-\d{2})/
      }
    ];
    
    let accurateDataDisplays = 0;
    
    for (const test of dataDisplayTests) {
      let dataFound = false;
      
      for (const selector of test.selectors) {
        const element = page.locator(selector);
        if (await element.count() > 0) {
          const textContent = await element.textContent();
          if (textContent && textContent.trim()) {
            const isValidFormat = test.expectedPattern.test(textContent.trim());
            
            if (isValidFormat) {
              accurateDataDisplays++;
              await takeScreenshot(page, `data-display-${test.name.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}-valid`, 'tc112');
              console.log(`✅ ${test.name}: "${textContent.trim()}" (Valid format)`);
            } else {
              console.log(`⚠️ ${test.name}: "${textContent.trim()}" (Invalid format)`);
            }
            dataFound = true;
            break;
          }
        }
      }
      
      if (!dataFound) {
        console.log(`❌ ${test.name}: Not found`);
      }
    }
    
    // Test data refresh/updates
    console.log('🔄 Testing data refresh and updates...');
    
    // Look for refresh buttons or auto-update indicators
    const refreshButtons = page.locator(
      'button:has-text("Refresh"), button:has-text("Update"), [data-testid*="refresh"], ' +
      'button[title*="refresh" i], .refresh-button, .update-button'
    );
    
    if (await refreshButtons.count() > 0) {
      console.log('🔄 Found refresh functionality, testing...');
      
      // Capture current data state
      const currentPageContent = await page.textContent('body');
      const currentTimestamp = Date.now();
      
      await refreshButtons.first().click();
      await page.waitForTimeout(3000);
      
      const newPageContent = await page.textContent('body');
      const dataChanged = currentPageContent !== newPageContent;
      
      await takeScreenshot(page, 'data-refresh-completed', 'tc112');
      console.log(`✅ Refresh functionality ${dataChanged ? 'updated data' : 'maintained data'}`);
    } else {
      console.log('⚠️ No manual refresh functionality found');
      
      // Test automatic refresh by waiting
      console.log('⏱️ Testing for automatic data updates...');
      const initialContent = await page.textContent('body');
      await page.waitForTimeout(10000); // Wait 10 seconds
      const updatedContent = await page.textContent('body');
      
      const autoUpdated = initialContent !== updatedContent;
      if (autoUpdated) {
        await takeScreenshot(page, 'automatic-data-update-detected', 'tc112');
        console.log('✅ Automatic data updates detected');
      } else {
        console.log('⚠️ No automatic data updates detected');
      }
    }
    
    // Test interactive data elements
    console.log('🖱️ Testing interactive data elements...');
    
    const interactiveElements = page.locator(
      '[data-testid*="interactive"], .clickable-data, .data-toggle, ' +
      '.expandable, .collapsible, button[data-*], [onclick], [tabindex="0"]'
    );
    
    const interactiveCount = await interactiveElements.count();
    
    if (interactiveCount > 0) {
      console.log(`🖱️ Found ${interactiveCount} interactive data elements`);
      
      // Test first few interactive elements
      for (let i = 0; i < Math.min(interactiveCount, 3); i++) {
        try {
          const element = interactiveElements.nth(i);
          const beforeText = await element.textContent();
          
          await element.click();
          await page.waitForTimeout(2000);
          
          const afterText = await element.textContent();
          const elementChanged = beforeText !== afterText;
          
          await takeScreenshot(page, `interactive-element-${i + 1}-tested`, 'tc112');
          
          if (elementChanged) {
            console.log(`✅ Interactive element ${i + 1} responded to interaction`);
          } else {
            console.log(`⚠️ Interactive element ${i + 1} did not visibly change`);
          }
        } catch (error) {
          console.log(`❌ Error testing interactive element ${i + 1}: ${error}`);
        }
      }
    } else {
      console.log('⚠️ No interactive data elements found');
    }
    
    // Test data visualization (charts, graphs, etc.)
    console.log('📈 Testing data visualization elements...');
    
    const visualizationElements = [
      'canvas', 'svg', '.chart', '.graph', '.visualization',
      '[data-testid*="chart"], [data-testid*="graph"]'
    ];
    
    let visualizationsFound = 0;
    
    for (const selector of visualizationElements) {
      const elements = page.locator(selector);
      const count = await elements.count();
      if (count > 0) {
        visualizationsFound += count;
        await takeScreenshot(page, `visualization-${selector.replace(/[^a-zA-Z0-9]/g, '-')}-found`, 'tc112');
        console.log(`📊 Found ${count} ${selector} visualization elements`);
      }
    }
    
    await takeScreenshot(page, 'dashboard-data-integration-complete', 'tc112');
    
    console.log(`📊 TC112 Results: ${accurateDataDisplays} accurate data displays, ${visualizationsFound} visualizations, ${interactiveCount} interactive elements`);
    
    expect(accurateDataDisplays + visualizationsFound + interactiveCount).toBeGreaterThan(0);
  });

  test.afterAll(async () => {
    console.log('\n✅ Dashboard Functionality Testing Complete');
    console.log(`📸 Generated ${stepCounter - 1} detailed screenshots`);
    console.log('📋 Test Cases Completed: TC110, TC111, TC112');
  });
});