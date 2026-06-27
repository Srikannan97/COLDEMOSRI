/**
 * Manual Test Execution Report Generator
 * Creates comprehensive testing report with manual testing guidelines
 * Provides structured testing framework and report template
 */

const fs = require('fs').promises;
const path = require('path');

class ManualTestExecutor {
  constructor() {
    this.baseUrl = 'http://localhost:5177';
    this.reportDir = '/Users/bharatsethi/projects/heartconnect/HeartConnect/tests/execution-report';
    this.testResults = {
      executionTime: new Date().toISOString(),
      testingInstructions: [],
      routes: [
        { path: '/', name: 'Landing Page', status: 'pending' },
        { path: '/test', name: 'Test Management', status: 'pending' },
        { path: '/individual', name: 'Individual Dashboard', status: 'pending' },
        { path: '/couples', name: 'Couples Dashboard', status: 'pending' },
        { path: '/coaching', name: 'Coaching Interface', status: 'pending' },
        { path: '/community', name: 'Community Features', status: 'pending' }
      ]
    };
  }

  async initialize() {
    console.log('🚀 Initializing Manual Test Execution Framework...');
    
    // Create directories
    await fs.mkdir(`${this.reportDir}/screenshots`, { recursive: true });
    await fs.mkdir(`${this.reportDir}/screenshots/mobile`, { recursive: true });
    await fs.mkdir(`${this.reportDir}/screenshots/desktop`, { recursive: true });
    await fs.mkdir(`${this.reportDir}/screenshots/tablet`, { recursive: true });

    console.log('✅ Directory structure created');
  }

  generateTestingInstructions() {
    return `
    # Manual Testing Instructions for HeartConnect

    ## 🎯 Testing Objectives
    - Verify all UI components render correctly
    - Test responsive design across devices
    - Validate user interactions and workflows
    - Check accessibility compliance
    - Monitor console for errors
    - Assess performance metrics

    ## 📱 Test Routes & Scenarios

    ### 1. Landing Page (/)
    **Test Cases:**
    - [ ] Page loads within 3 seconds
    - [ ] Hero section displays correctly
    - [ ] Navigation menu functions properly
    - [ ] CTA buttons are clickable
    - [ ] Footer links work
    - [ ] Mobile responsive design
    
    **Performance Checks:**
    - Open DevTools > Network tab
    - Reload page and check load times
    - Monitor Console for errors
    - Test different screen sizes

    **Screenshots Required:**
    - Desktop view (1920x1080)
    - Tablet view (768x1024)  
    - Mobile view (375x667)
    - Error states (if any)

    ### 2. Test Management (/test)
    **Test Cases:**
    - [ ] Test interface loads
    - [ ] Interactive elements work
    - [ ] Form validation functions
    - [ ] Data persistence works
    - [ ] Modal dialogs function
    
    **Console Monitoring:**
    - Check for JavaScript errors
    - Monitor network requests
    - Validate API responses

    ### 3. Individual Dashboard (/individual)
    **Test Cases:**
    - [ ] Dashboard components load
    - [ ] User profile sections display
    - [ ] Interactive charts/graphs work
    - [ ] Settings panels function
    - [ ] Data updates properly

    ### 4. Couples Dashboard (/couples)
    **Test Cases:**
    - [ ] Couple-specific features load
    - [ ] Shared data displays correctly
    - [ ] Communication features work
    - [ ] Progress tracking functions

    ### 5. Coaching Interface (/coaching)
    **Test Cases:**
    - [ ] Coach dashboard loads
    - [ ] Client management works
    - [ ] Session scheduling functions
    - [ ] Progress monitoring displays

    ### 6. Community Features (/community)
    **Test Cases:**
    - [ ] Community sections load
    - [ ] User interactions work
    - [ ] Content displays properly
    - [ ] Social features function

    ## 🛡️ Security Testing Checklist
    - [ ] Check HTTPS implementation
    - [ ] Test input sanitization
    - [ ] Verify authentication flows
    - [ ] Check for XSS vulnerabilities
    - [ ] Validate CSRF protection

    ## ♿ Accessibility Testing
    - [ ] Keyboard navigation works
    - [ ] Screen reader compatibility
    - [ ] Color contrast ratios
    - [ ] Alt text for images
    - [ ] ARIA labels present

    ## 📊 Performance Testing
    - [ ] Page load times < 3s
    - [ ] Time to first byte < 500ms
    - [ ] First contentful paint < 1.5s
    - [ ] Cumulative layout shift < 0.1
    - [ ] Memory usage monitoring

    ## 📱 Mobile Testing
    - [ ] Touch interactions work
    - [ ] Responsive breakpoints
    - [ ] Mobile-specific features
    - [ ] Orientation changes
    - [ ] Virtual keyboard handling

    ## 🔍 Browser Compatibility
    - [ ] Chrome (latest)
    - [ ] Firefox (latest)
    - [ ] Safari (latest)
    - [ ] Edge (latest)
    - [ ] Mobile browsers

    ## 📝 Error Documentation
    For each error found:
    1. Screenshot the issue
    2. Document the browser/device
    3. List steps to reproduce
    4. Note error messages
    5. Check console logs

    ## 📊 Reporting Requirements
    - Executive summary
    - Pass/fail status per route
    - Performance metrics
    - Security assessment
    - Accessibility score
    - Mobile responsiveness
    - Recommendations
    `;
  }

  async generateComprehensiveReport() {
    console.log('📊 Generating Comprehensive Manual Test Report...');
    
    const reportHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>HeartConnect - Manual Test Execution Report</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; background: #f8fafc; }
        .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; margin: -20px -20px 30px; border-radius: 10px; }
        .header h1 { font-size: 2.5rem; margin-bottom: 10px; }
        .header p { font-size: 1.1rem; opacity: 0.9; }
        .section { background: white; border-radius: 10px; padding: 30px; margin-bottom: 30px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
        .section h2 { color: #1F2937; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #E5E7EB; font-size: 1.5rem; }
        .instructions { background: #F0F9FF; border-left: 4px solid #0EA5E9; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .route-card { background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 25px; margin-bottom: 20px; }
        .route-card h3 { color: #374151; margin-bottom: 15px; font-size: 1.3rem; }
        .status-pending { color: #F59E0B; font-weight: bold; }
        .status-passed { color: #10B981; font-weight: bold; }
        .status-failed { color: #EF4444; font-weight: bold; }
        .checklist { margin: 15px 0; }
        .checklist label { display: block; margin: 8px 0; cursor: pointer; }
        .checklist input[type="checkbox"] { margin-right: 8px; }
        .testing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .test-category { background: white; border-radius: 8px; padding: 20px; border: 1px solid #E5E7EB; }
        .test-category h4 { color: #374151; margin-bottom: 15px; }
        .browser-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; }
        .browser-item { text-align: center; padding: 15px; background: #F3F4F6; border-radius: 6px; }
        .performance-metrics { background: #FEF3C7; border: 1px solid #F59E0B; border-radius: 8px; padding: 20px; }
        .screenshot-placeholder { background: #F3F4F6; border: 2px dashed #9CA3AF; border-radius: 8px; padding: 60px 20px; text-align: center; color: #6B7280; margin: 20px 0; }
        .timestamp { color: #6B7280; font-size: 0.9rem; }
        .alert { padding: 15px; border-radius: 8px; margin: 15px 0; }
        .alert-info { background: #DBEAFE; border: 1px solid #3B82F6; color: #1E40AF; }
        .alert-warning { background: #FEF3C7; border: 1px solid #F59E0B; color: #92400E; }
        .alert-success { background: #D1FAE5; border: 1px solid #10B981; color: #065F46; }
        pre { background: #1F2937; color: #E5E7EB; padding: 20px; border-radius: 6px; overflow-x: auto; font-size: 0.85rem; }
        .metric-card { background: white; border-radius: 8px; padding: 20px; text-align: center; border: 1px solid #E5E7EB; }
        .metric-value { font-size: 2rem; font-weight: bold; margin: 10px 0; }
        .action-items { background: #FEF2F2; border: 1px solid #F87171; border-radius: 8px; padding: 20px; }
        .action-items h4 { color: #991B1B; margin-bottom: 15px; }
        .action-items ul { margin-left: 20px; }
        .action-items li { margin: 8px 0; color: #7F1D1D; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚀 HeartConnect Manual Test Execution Report</h1>
          <p>Comprehensive Manual Testing Framework with Visual Documentation</p>
          <p class="timestamp">Generated: ${this.testResults.executionTime}</p>
        </div>

        <div class="alert alert-info">
          <h4>🎯 Testing Overview</h4>
          <p>This report provides a comprehensive manual testing framework for the HeartConnect application. 
          Follow the instructions below to systematically test all features and document results.</p>
        </div>

        <div class="section">
          <h2>📋 Executive Summary & Test Status</h2>
          <div class="testing-grid">
            <div class="metric-card">
              <h4>📊 Total Test Routes</h4>
              <div class="metric-value">${this.testResults.routes.length}</div>
              <p>Core application routes to test</p>
            </div>
            <div class="metric-card">
              <h4>🎯 Test Categories</h4>
              <div class="metric-value">8</div>
              <p>Functionality, Performance, Security, etc.</p>
            </div>
            <div class="metric-card">
              <h4>📱 Device Types</h4>
              <div class="metric-value">3</div>
              <p>Desktop, Tablet, Mobile</p>
            </div>
            <div class="metric-card">
              <h4>🌐 Browser Coverage</h4>
              <div class="metric-value">4+</div>
              <p>Chrome, Firefox, Safari, Edge</p>
            </div>
          </div>
        </div>

        <div class="section">
          <h2>🗺️ Route Testing Matrix</h2>
          ${this.generateRouteTestingMatrix()}
        </div>

        <div class="section">
          <h2>🧪 Detailed Testing Categories</h2>
          ${this.generateTestingCategories()}
        </div>

        <div class="section">
          <h2>📊 Performance Testing Checklist</h2>
          ${this.generatePerformanceChecklist()}
        </div>

        <div class="section">
          <h2>🛡️ Security Testing Framework</h2>
          ${this.generateSecurityTesting()}
        </div>

        <div class="section">
          <h2>♿ Accessibility Testing Guide</h2>
          ${this.generateAccessibilityTesting()}
        </div>

        <div class="section">
          <h2>📱 Mobile & Responsive Testing</h2>
          ${this.generateMobileTesting()}
        </div>

        <div class="section">
          <h2>🌐 Browser Compatibility Matrix</h2>
          ${this.generateBrowserCompatibility()}
        </div>

        <div class="section">
          <h2>📸 Screenshot Documentation Guide</h2>
          ${this.generateScreenshotGuide()}
        </div>

        <div class="section">
          <h2>🔍 Console Log Analysis</h2>
          ${this.generateConsoleAnalysis()}
        </div>

        <div class="section">
          <h2>📝 Test Result Documentation</h2>
          ${this.generateResultsTemplate()}
        </div>

        <div class="section">
          <h2>🎯 Action Items & Next Steps</h2>
          ${this.generateActionItems()}
        </div>
      </div>

      <script>
        // Interactive checklist functionality
        document.addEventListener('DOMContentLoaded', function() {
          const checkboxes = document.querySelectorAll('input[type="checkbox"]');
          const updateProgress = () => {
            const totalChecked = document.querySelectorAll('input[type="checkbox"]:checked').length;
            const total = checkboxes.length;
            const percentage = total > 0 ? Math.round((totalChecked / total) * 100) : 0;
            
            // Update progress indicators
            const progressElements = document.querySelectorAll('.progress-indicator');
            progressElements.forEach(el => {
              el.textContent = percentage + '%';
              el.className = 'progress-indicator ' + (percentage >= 80 ? 'status-passed' : percentage >= 60 ? 'status-pending' : 'status-failed');
            });
          };

          checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', updateProgress);
          });

          updateProgress();
        });

        // Save test results to localStorage
        function saveTestResults() {
          const results = {};
          const checkboxes = document.querySelectorAll('input[type="checkbox"]');
          checkboxes.forEach((checkbox, index) => {
            results['test_' + index] = checkbox.checked;
          });
          localStorage.setItem('heartconnect_test_results', JSON.stringify(results));
          alert('Test results saved locally!');
        }

        // Load test results from localStorage
        function loadTestResults() {
          const saved = localStorage.getItem('heartconnect_test_results');
          if (saved) {
            const results = JSON.parse(saved);
            const checkboxes = document.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach((checkbox, index) => {
              checkbox.checked = results['test_' + index] || false;
            });
            alert('Previous test results loaded!');
          }
        }

        // Export test results
        function exportResults() {
          const results = {
            timestamp: new Date().toISOString(),
            completed_tests: [],
            failed_tests: [],
            notes: ''
          };
          
          const checkboxes = document.querySelectorAll('input[type="checkbox"]');
          checkboxes.forEach((checkbox, index) => {
            const testName = checkbox.nextSibling.textContent.trim();
            if (checkbox.checked) {
              results.completed_tests.push(testName);
            } else {
              results.failed_tests.push(testName);
            }
          });

          const blob = new Blob([JSON.stringify(results, null, 2)], {type: 'application/json'});
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'heartconnect-test-results-' + new Date().toISOString().split('T')[0] + '.json';
          a.click();
        }
      </script>
    </body>
    </html>`;

    await fs.writeFile(`${this.reportDir}/manual-test-report.html`, reportHtml);
    
    // Also create the testing instructions as a separate markdown file
    const instructions = this.generateTestingInstructions();
    await fs.writeFile(`${this.reportDir}/testing-instructions.md`, instructions);
    
    console.log('✅ Manual test report and instructions generated!');
    console.log(`📊 Report: file://${this.reportDir}/manual-test-report.html`);
    console.log(`📋 Instructions: ${this.reportDir}/testing-instructions.md`);
  }

  generateRouteTestingMatrix() {
    return this.testResults.routes.map(route => `
      <div class="route-card">
        <h3>
          🔗 ${route.name} 
          <span class="status-${route.status}">[${route.status.toUpperCase()}]</span>
        </h3>
        <p><strong>URL:</strong> <code>${this.baseUrl}${route.path}</code></p>
        
        <div class="checklist">
          <h4>📋 Basic Functionality Tests:</h4>
          <label><input type="checkbox"> Page loads successfully (< 3 seconds)</label>
          <label><input type="checkbox"> All UI components render correctly</label>
          <label><input type="checkbox"> Interactive elements function properly</label>
          <label><input type="checkbox"> Navigation works as expected</label>
          <label><input type="checkbox"> Forms validate and submit correctly</label>
          <label><input type="checkbox"> Data displays and updates properly</label>
        </div>

        <div class="checklist">
          <h4>🚀 Performance Tests:</h4>
          <label><input type="checkbox"> Initial load time acceptable</label>
          <label><input type="checkbox"> Time to interactive < 2 seconds</label>
          <label><input type="checkbox"> No memory leaks detected</label>
          <label><input type="checkbox"> Smooth animations and transitions</label>
        </div>

        <div class="checklist">
          <h4>📱 Responsive Design:</h4>
          <label><input type="checkbox"> Desktop view (1920x1080)</label>
          <label><input type="checkbox"> Tablet view (768x1024)</label>
          <label><input type="checkbox"> Mobile view (375x667)</label>
          <label><input type="checkbox"> Touch interactions work properly</label>
        </div>

        <div class="screenshot-placeholder">
          📸 Screenshot Required: ${route.name.replace(/ /g, '-').toLowerCase()}-desktop.png
          <br>
          <small>Capture full-page screenshot of this route</small>
        </div>
      </div>
    `).join('');
  }

  generateTestingCategories() {
    return `
      <div class="testing-grid">
        <div class="test-category">
          <h4>🎯 Functionality Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> User authentication works</label>
            <label><input type="checkbox"> Data CRUD operations function</label>
            <label><input type="checkbox"> Search and filtering work</label>
            <label><input type="checkbox"> File uploads process correctly</label>
            <label><input type="checkbox"> Email/notifications send</label>
            <label><input type="checkbox"> Payment processing (if applicable)</label>
          </div>
        </div>

        <div class="test-category">
          <h4>🎨 UI/UX Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> Visual design consistency</label>
            <label><input type="checkbox"> Color scheme appropriate</label>
            <label><input type="checkbox"> Typography readable</label>
            <label><input type="checkbox"> Icons and images load</label>
            <label><input type="checkbox"> Layout remains stable</label>
            <label><input type="checkbox"> User flow is intuitive</label>
          </div>
        </div>

        <div class="test-category">
          <h4>⚡ Performance Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> Page load speed < 3s</label>
            <label><input type="checkbox"> Time to first byte < 500ms</label>
            <label><input type="checkbox"> Largest contentful paint < 2.5s</label>
            <label><input type="checkbox"> Cumulative layout shift < 0.1</label>
            <label><input type="checkbox"> First input delay < 100ms</label>
            <label><input type="checkbox"> Memory usage reasonable</label>
          </div>
        </div>

        <div class="test-category">
          <h4>🔒 Security Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> HTTPS properly implemented</label>
            <label><input type="checkbox"> Input sanitization works</label>
            <label><input type="checkbox"> Authentication secure</label>
            <label><input type="checkbox"> No sensitive data exposure</label>
            <label><input type="checkbox"> CSRF protection enabled</label>
            <label><input type="checkbox"> Security headers present</label>
          </div>
        </div>

        <div class="test-category">
          <h4>♿ Accessibility Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> Keyboard navigation works</label>
            <label><input type="checkbox"> Screen reader compatible</label>
            <label><input type="checkbox"> Color contrast sufficient</label>
            <label><input type="checkbox"> Alt text for images</label>
            <label><input type="checkbox"> ARIA labels present</label>
            <label><input type="checkbox"> Focus indicators visible</label>
          </div>
        </div>

        <div class="test-category">
          <h4>🌐 Cross-Browser Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> Chrome (latest)</label>
            <label><input type="checkbox"> Firefox (latest)</label>
            <label><input type="checkbox"> Safari (latest)</label>
            <label><input type="checkbox"> Edge (latest)</label>
            <label><input type="checkbox"> Mobile Chrome</label>
            <label><input type="checkbox"> Mobile Safari</label>
          </div>
        </div>
      </div>
    `;
  }

  generatePerformanceChecklist() {
    return `
      <div class="performance-metrics">
        <h4>📊 Performance Monitoring Instructions</h4>
        <p>Use Chrome DevTools to measure the following metrics for each route:</p>
        
        <div class="checklist">
          <h5>🔍 DevTools Setup:</h5>
          <label><input type="checkbox"> Open Chrome DevTools (F12)</label>
          <label><input type="checkbox"> Go to Lighthouse tab</label>
          <label><input type="checkbox"> Select "Performance" category</label>
          <label><input type="checkbox"> Set device to "Desktop" then "Mobile"</label>
          <label><input type="checkbox"> Click "Generate report"</label>
        </div>

        <div class="checklist">
          <h5>⚡ Target Performance Metrics:</h5>
          <label><input type="checkbox"> Performance Score > 90</label>
          <label><input type="checkbox"> First Contentful Paint < 1.8s</label>
          <label><input type="checkbox"> Largest Contentful Paint < 2.5s</label>
          <label><input type="checkbox"> Speed Index < 3.4s</label>
          <label><input type="checkbox"> Cumulative Layout Shift < 0.1</label>
          <label><input type="checkbox"> Time to Interactive < 3.8s</label>
        </div>

        <pre>
// Console commands for manual performance testing:
console.time('PageLoad');
window.addEventListener('load', () => {
  console.timeEnd('PageLoad');
});

// Memory usage monitoring:
console.log('Memory:', performance.memory);

// Network timing:
console.log('Navigation:', performance.getEntriesByType('navigation')[0]);
        </pre>
      </div>
    `;
  }

  generateSecurityTesting() {
    return `
      <div class="alert alert-warning">
        <h4>⚠️ Security Testing Guidelines</h4>
        <p>Perform these security checks manually and document findings:</p>
      </div>
      
      <div class="checklist">
        <h4>🔒 Authentication & Authorization:</h4>
        <label><input type="checkbox"> Login/logout functionality secure</label>
        <label><input type="checkbox"> Session management proper</label>
        <label><input type="checkbox"> Password requirements enforced</label>
        <label><input type="checkbox"> Account lockout after failed attempts</label>
        <label><input type="checkbox"> Password reset process secure</label>
      </div>

      <div class="checklist">
        <h4>🛡️ Input Validation:</h4>
        <label><input type="checkbox"> SQL injection prevention</label>
        <label><input type="checkbox"> XSS protection implemented</label>
        <label><input type="checkbox"> CSRF tokens present</label>
        <label><input type="checkbox"> File upload restrictions</label>
        <label><input type="checkbox"> Input length limits enforced</label>
      </div>

      <div class="checklist">
        <h4>🔐 Data Protection:</h4>
        <label><input type="checkbox"> HTTPS enforced</label>
        <label><input type="checkbox"> Sensitive data encrypted</label>
        <label><input type="checkbox"> No data exposure in URLs</label>
        <label><input type="checkbox"> Proper error handling</label>
        <label><input type="checkbox"> Audit logging implemented</label>
      </div>

      <pre>
// Security Headers Check (run in console):
fetch(window.location.href)
  .then(response => {
    console.log('Security Headers:');
    console.log('X-Frame-Options:', response.headers.get('X-Frame-Options'));
    console.log('X-Content-Type-Options:', response.headers.get('X-Content-Type-Options'));
    console.log('X-XSS-Protection:', response.headers.get('X-XSS-Protection'));
    console.log('Strict-Transport-Security:', response.headers.get('Strict-Transport-Security'));
  });
      </pre>
    `;
  }

  generateAccessibilityTesting() {
    return `
      <div class="checklist">
        <h4>♿ WCAG 2.1 Compliance Checklist:</h4>
        <label><input type="checkbox"> All images have descriptive alt text</label>
        <label><input type="checkbox"> Headings follow logical hierarchy (H1 > H2 > H3)</label>
        <label><input type="checkbox"> Color contrast ratio ≥ 4.5:1 for normal text</label>
        <label><input type="checkbox"> Color contrast ratio ≥ 3:1 for large text</label>
        <label><input type="checkbox"> All interactive elements accessible by keyboard</label>
        <label><input type="checkbox"> Focus indicators clearly visible</label>
        <label><input type="checkbox"> Form labels properly associated with inputs</label>
        <label><input type="checkbox"> Error messages clearly communicated</label>
        <label><input type="checkbox"> Page has descriptive title</label>
        <label><input type="checkbox"> Language attribute set on HTML element</label>
      </div>

      <div class="checklist">
        <h4>🔧 Accessibility Testing Tools:</h4>
        <label><input type="checkbox"> Browser zoom tested up to 200%</label>
        <label><input type="checkbox"> Tab navigation tested throughout</label>
        <label><input type="checkbox"> Screen reader simulation performed</label>
        <label><input type="checkbox"> High contrast mode tested</label>
        <label><input type="checkbox"> Voice control simulation tested</label>
      </div>

      <pre>
// Accessibility testing commands (run in console):
// Check for missing alt text:
Array.from(document.images).filter(img => !img.alt);

// Check heading structure:
Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6'))
  .map(h => ({ level: h.tagName, text: h.textContent.trim() }));

// Check form labels:
Array.from(document.querySelectorAll('input:not([type="hidden"])'))
  .filter(input => !input.labels?.length && !input.getAttribute('aria-label'));
      </pre>
    `;
  }

  generateMobileTesting() {
    return `
      <div class="testing-grid">
        <div class="test-category">
          <h4>📱 Mobile Device Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> iPhone (375x667)</label>
            <label><input type="checkbox"> iPad (768x1024)</label>
            <label><input type="checkbox"> Android Phone (360x640)</label>
            <label><input type="checkbox"> Android Tablet (800x1280)</label>
          </div>
        </div>

        <div class="test-category">
          <h4>👆 Touch Interactions</h4>
          <div class="checklist">
            <label><input type="checkbox"> Tap targets ≥ 44px</label>
            <label><input type="checkbox"> Swipe gestures work</label>
            <label><input type="checkbox"> Pinch-to-zoom functions</label>
            <label><input type="checkbox"> Touch scrolling smooth</label>
          </div>
        </div>

        <div class="test-category">
          <h4>📐 Responsive Breakpoints</h4>
          <div class="checklist">
            <label><input type="checkbox"> 320px (small mobile)</label>
            <label><input type="checkbox"> 768px (tablet)</label>
            <label><input type="checkbox"> 1024px (desktop)</label>
            <label><input type="checkbox"> 1440px (large desktop)</label>
          </div>
        </div>

        <div class="test-category">
          <h4>🔄 Orientation Testing</h4>
          <div class="checklist">
            <label><input type="checkbox"> Portrait mode works</label>
            <label><input type="checkbox"> Landscape mode works</label>
            <label><input type="checkbox"> Rotation transitions smooth</label>
            <label><input type="checkbox"> Content reflows properly</label>
          </div>
        </div>
      </div>

      <pre>
// Mobile testing in DevTools:
// 1. Open Chrome DevTools (F12)
// 2. Click device toolbar icon (Ctrl+Shift+M)
// 3. Select different devices from dropdown
// 4. Test both portrait and landscape orientations
// 5. Use throttling to simulate slow networks

// Console command to check viewport:
console.log('Viewport:', window.innerWidth + 'x' + window.innerHeight);
      </pre>
    `;
  }

  generateBrowserCompatibility() {
    return `
      <div class="browser-grid">
        <div class="browser-item">
          <h4>🌐 Chrome</h4>
          <div class="checklist">
            <label><input type="checkbox"> Latest version</label>
            <label><input type="checkbox"> Previous version</label>
            <label><input type="checkbox"> Mobile Chrome</label>
          </div>
        </div>
        
        <div class="browser-item">
          <h4>🦊 Firefox</h4>
          <div class="checklist">
            <label><input type="checkbox"> Latest version</label>
            <label><input type="checkbox"> Previous version</label>
            <label><input type="checkbox"> Mobile Firefox</label>
          </div>
        </div>
        
        <div class="browser-item">
          <h4>🧭 Safari</h4>
          <div class="checklist">
            <label><input type="checkbox"> Latest version</label>
            <label><input type="checkbox"> Previous version</label>
            <label><input type="checkbox"> Mobile Safari</label>
          </div>
        </div>
        
        <div class="browser-item">
          <h4>🔷 Edge</h4>
          <div class="checklist">
            <label><input type="checkbox"> Latest version</label>
            <label><input type="checkbox"> Previous version</label>
            <label><input type="checkbox"> Mobile Edge</label>
          </div>
        </div>
      </div>
    `;
  }

  generateScreenshotGuide() {
    return `
      <div class="alert alert-info">
        <h4>📸 Screenshot Documentation Requirements</h4>
        <p>Capture the following screenshots for each route tested:</p>
      </div>

      <div class="checklist">
        <h4>🖥️ Desktop Screenshots (1920x1080):</h4>
        <label><input type="checkbox"> Full page screenshot</label>
        <label><input type="checkbox"> Above the fold content</label>
        <label><input type="checkbox"> Interactive elements (hover states)</label>
        <label><input type="checkbox"> Modal dialogs and overlays</label>
        <label><input type="checkbox"> Form validation states</label>
        <label><input type="checkbox"> Error pages and states</label>
      </div>

      <div class="checklist">
        <h4>📱 Mobile Screenshots (375x667):</h4>
        <label><input type="checkbox"> Portrait orientation</label>
        <label><input type="checkbox"> Landscape orientation</label>
        <label><input type="checkbox"> Menu states (open/closed)</label>
        <label><input type="checkbox"> Touch interactions</label>
        <label><input type="checkbox"> Virtual keyboard visible</label>
      </div>

      <div class="checklist">
        <h4>🔍 Specialized Screenshots:</h4>
        <label><input type="checkbox"> Console errors (DevTools)</label>
        <label><input type="checkbox"> Network waterfall (DevTools)</label>
        <label><input type="checkbox"> Performance metrics (Lighthouse)</label>
        <label><input type="checkbox"> Accessibility audit results</label>
        <label><input type="checkbox"> Security headers check</label>
      </div>

      <div class="alert alert-success">
        <h5>💾 Screenshot Naming Convention:</h5>
        <ul>
          <li><code>[route-name]-desktop.png</code> - Desktop view</li>
          <li><code>[route-name]-mobile.png</code> - Mobile view</li>
          <li><code>[route-name]-tablet.png</code> - Tablet view</li>
          <li><code>[route-name]-error.png</code> - Error states</li>
          <li><code>[route-name]-devtools.png</code> - Console/DevTools</li>
        </ul>
      </div>
    `;
  }

  generateConsoleAnalysis() {
    return `
      <div class="alert alert-warning">
        <h4>🔍 Console Log Monitoring</h4>
        <p>Monitor browser console throughout testing and document all errors, warnings, and logs:</p>
      </div>

      <div class="checklist">
        <h4>🚨 Error Categories to Track:</h4>
        <label><input type="checkbox"> JavaScript runtime errors</label>
        <label><input type="checkbox"> Network/API call failures</label>
        <label><input type="checkbox"> Resource loading errors (404s)</label>
        <label><input type="checkbox"> CSS/styling warnings</label>
        <label><input type="checkbox"> Security policy violations</label>
        <label><input type="checkbox"> Performance warnings</label>
      </div>

      <div class="checklist">
        <h4>📊 Console Monitoring Process:</h4>
        <label><input type="checkbox"> Open DevTools Console before navigation</label>
        <label><input type="checkbox"> Clear console for each new page test</label>
        <label><input type="checkbox"> Screenshot console errors</label>
        <label><input type="checkbox"> Copy error messages to report</label>
        <label><input type="checkbox"> Note error frequency and context</label>
      </div>

      <pre>
// Console monitoring commands:
// Clear console:
console.clear();

// Monitor network errors:
window.addEventListener('error', (e) => {
  console.error('Page Error:', e.error);
});

// Monitor unhandled promise rejections:
window.addEventListener('unhandledrejection', (e) => {
  console.error('Unhandled Promise:', e.reason);
});

// Performance observer for layout shifts:
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log('Layout Shift:', entry.value);
  }
}).observe({entryTypes: ['layout-shift']});
      </pre>
    `;
  }

  generateResultsTemplate() {
    return `
      <div class="alert alert-success">
        <h4>📝 Test Results Documentation Template</h4>
        <p>Use this template to document findings for each tested route:</p>
      </div>

      <div style="background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <h5>📋 Test Result Entry Template:</h5>
        <pre style="background: white; border: 1px solid #D1D5DB; padding: 15px; margin: 10px 0;">
## Route: [Route Name]
### URL: [Full URL]
### Test Date: [Date/Time]
### Browser: [Browser Name/Version]
### Device: [Desktop/Mobile/Tablet]

### ✅ Passed Tests:
- [ ] List all successful test cases
- [ ] Include performance metrics
- [ ] Note accessibility scores

### ❌ Failed Tests:
- [ ] List all failed test cases  
- [ ] Include error messages
- [ ] Note steps to reproduce

### 📊 Performance Metrics:
- Load Time: [X]ms
- First Contentful Paint: [X]ms  
- Lighthouse Score: [X]/100
- Memory Usage: [X]MB

### 🐛 Issues Found:
1. Issue description
   - Severity: [High/Medium/Low]
   - Steps to reproduce: [Detailed steps]
   - Expected behavior: [What should happen]
   - Actual behavior: [What actually happens]
   - Screenshot: [filename.png]

### 💡 Recommendations:
- [ ] Specific improvement suggestions
- [ ] Performance optimizations
- [ ] Accessibility enhancements
        </pre>
      </div>

      <div class="action-items">
        <h4>💾 Save Your Results:</h4>
        <button onclick="saveTestResults()" style="background: #3B82F6; color: white; border: none; padding: 10px 20px; border-radius: 5px; margin: 5px; cursor: pointer;">Save Progress</button>
        <button onclick="loadTestResults()" style="background: #10B981; color: white; border: none; padding: 10px 20px; border-radius: 5px; margin: 5px; cursor: pointer;">Load Previous</button>
        <button onclick="exportResults()" style="background: #F59E0B; color: white; border: none; padding: 10px 20px; border-radius: 5px; margin: 5px; cursor: pointer;">Export Results</button>
      </div>
    `;
  }

  generateActionItems() {
    return `
      <div class="action-items">
        <h4>🎯 Next Steps & Action Items</h4>
        <ul>
          <li><strong>Start Testing:</strong> Begin with the Landing Page (/) route</li>
          <li><strong>Document Everything:</strong> Screenshot all findings and console errors</li>
          <li><strong>Performance Focus:</strong> Use Chrome DevTools Lighthouse for each route</li>
          <li><strong>Mobile Priority:</strong> Test responsive design on actual devices</li>
          <li><strong>Accessibility Audit:</strong> Use screen reader simulation tools</li>
          <li><strong>Cross-Browser:</strong> Test in at least Chrome, Firefox, and Safari</li>
          <li><strong>Security Review:</strong> Check for common vulnerabilities</li>
          <li><strong>Report Results:</strong> Complete test documentation for each route</li>
        </ul>
      </div>

      <div class="alert alert-info">
        <h4>🔄 Testing Workflow:</h4>
        <ol>
          <li><strong>Setup:</strong> Open browser, DevTools, and this report</li>
          <li><strong>Navigate:</strong> Go to route URL</li>
          <li><strong>Monitor:</strong> Watch console for errors during loading</li>
          <li><strong>Test:</strong> Follow checklist items for the route</li>
          <li><strong>Screenshot:</strong> Capture required screenshots</li>
          <li><strong>Document:</strong> Record all findings and issues</li>
          <li><strong>Repeat:</strong> Move to next route and repeat process</li>
          <li><strong>Summary:</strong> Compile final report with recommendations</li>
        </ol>
      </div>

      <div class="performance-metrics">
        <h4>📊 Testing Progress: <span class="progress-indicator">0%</span></h4>
        <p>Complete the checkboxes throughout this report to track your testing progress.</p>
      </div>
    `;
  }

  async execute() {
    console.log('🎯 Starting Manual Test Framework Generation...');
    console.log(`🔗 Application URL: ${this.baseUrl}`);
    
    await this.initialize();
    await this.generateComprehensiveReport();
    
    console.log('✅ Manual Testing Framework Complete!');
    console.log('📋 Next Steps:');
    console.log('  1. Open the manual test report in your browser');
    console.log('  2. Navigate to each route systematically');  
    console.log('  3. Complete the interactive checklists');
    console.log('  4. Take screenshots as directed');
    console.log('  5. Document all findings and issues');
    console.log('  6. Export results when complete');
  }
}

// Execute the manual test framework
(async () => {
  const executor = new ManualTestExecutor();
  try {
    await executor.execute();
  } catch (error) {
    console.error('❌ Manual test framework generation failed:', error);
    process.exit(1);
  }
})();