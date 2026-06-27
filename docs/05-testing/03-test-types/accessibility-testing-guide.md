# HeartConnect Accessibility Testing Suite

## 🌟 Overview

This comprehensive accessibility testing suite ensures that the HeartConnect platform meets and exceeds WCAG 2.1 AA compliance standards, providing an inclusive experience for all users, including those using assistive technologies.

## 📋 Test Coverage

### Core Accessibility Standards
- **WCAG 2.1 AA Compliance**: Complete validation of all WCAG guidelines
- **Screen Reader Compatibility**: Testing with NVDA, JAWS, VoiceOver, and TalkBack
- **Keyboard Navigation**: Full keyboard-only navigation validation
- **Color and Contrast**: Color contrast ratios and colorblind accessibility
- **Focus Management**: Focus indicators, tab order, and focus trapping
- **ARIA Implementation**: Proper ARIA labels, roles, properties, and live regions
- **Alternative Text**: Image descriptions, form labels, and button descriptions
- **Mobile Touch**: Proper touch target sizes and mobile accessibility

### HeartConnect-Specific Features
- **Spiritual Analysis Interfaces**: Accessible palmistry image uploads and birth chart forms
- **Complex Dashboard Layouts**: Multiple data visualizations with screen reader support
- **Real-time Chat and Messaging**: Live regions and keyboard shortcuts
- **Community Forums**: Rich text editing accessibility
- **Coach Scheduling**: Session management interface accessibility
- **Anonymous Features**: Privacy-first accessible design

## 🚀 Quick Start

### Prerequisites
```bash
npm install @axe-core/playwright @playwright/test
```

### Running Tests

#### Run All Accessibility Tests
```bash
# Run complete accessibility test suite
npm run test:accessibility

# Or use the comprehensive script
node scripts/run-accessibility-tests.ts

# Verbose output
node scripts/run-accessibility-tests.ts --verbose
```

#### Run Individual Test Suites
```bash
# WCAG Compliance
npx playwright test tests/accessibility/wcag-compliance.test.ts

# Screen Reader Tests
npx playwright test tests/accessibility/screen-reader-compatibility.test.ts

# Keyboard Navigation
npx playwright test tests/accessibility/keyboard-navigation.test.ts

# Color Contrast
npx playwright test tests/accessibility/color-contrast.test.ts

# Mobile Touch
npx playwright test tests/accessibility/mobile-touch.test.ts
```

#### Run with Different Configurations
```bash
# Mobile testing
npx playwright test tests/accessibility/ --config=playwright.mobile.config.ts

# Specific browser
npx playwright test tests/accessibility/ --project=chromium

# Headed mode (visual)
npx playwright test tests/accessibility/ --headed
```

## 📊 Understanding Test Results

### Test Output Structure
```
🚀 Starting comprehensive accessibility test suite...

📋 Running WCAG Compliance...
✅ WCAG Compliance - PASSED (1,234ms)

📋 Running Screen Reader Compatibility...
✅ Screen Reader Compatibility - PASSED (2,567ms)

📋 Running Keyboard Navigation...
❌ Keyboard Navigation - FAILED (3 violations)

=== SUMMARY ===
Overall Score: 87%
Compliance Level: WCAG AA
Tests Passed: 7/8
Total Violations: 3
Critical Issues: 1
```

### Understanding Violations
- **Critical**: Must fix immediately (accessibility barriers)
- **Serious**: Should fix in current sprint (significant impact)
- **Moderate**: Plan to fix (usability impact)
- **Minor**: Consider fixing (enhancement)

## 🔧 Configuration

### Main Configuration File
`tests/accessibility/accessibility-test-suite.config.ts`

Key configuration options:
```typescript
export const accessibilityTestConfig = {
  wcag: {
    levels: ['A', 'AA', 'AAA'],
    version: '2.1'
  },
  tools: {
    axeCore: { enabled: true },
    pa11y: { enabled: true },
    playwright: { enabled: true }
  },
  reporting: {
    formats: ['json', 'html'],
    outputDirectory: './accessibility-reports'
  }
};
```

### HeartConnect-Specific Requirements
```typescript
export const heartConnectAccessibilityRequirements = {
  spiritualContent: {
    spiritualImages: {
      requireDetailedAlt: true,
      minAltTextLength: 20
    },
    compatibilityCharts: {
      requireDataTable: true,
      requireTextAlternative: true
    }
  }
};
```

## 📁 Test Suite Structure

```
tests/
├── accessibility/
│   ├── wcag-compliance.test.ts           # Core WCAG 2.1 testing
│   ├── screen-reader-compatibility.test.ts # Screen reader simulation
│   ├── keyboard-navigation.test.ts       # Keyboard accessibility
│   ├── color-contrast.test.ts           # Color and contrast testing
│   ├── aria-implementation.test.ts      # ARIA validation
│   ├── alternative-text.test.ts         # Alt text and labels
│   ├── mobile-touch.test.ts             # Mobile accessibility
│   ├── automated-scanning.test.ts       # axe-core & Pa11y integration
│   └── accessibility-test-suite.config.ts # Configuration
├── utils/
│   ├── accessibility-reporter.ts        # Comprehensive reporting
│   ├── screen-reader-simulator.ts       # Screen reader simulation
│   ├── keyboard-navigation-tester.ts    # Keyboard testing utilities
│   ├── color-contrast-analyzer.ts       # Color analysis
│   ├── colorblind-simulator.ts          # Color vision simulation
│   ├── high-contrast-tester.ts          # High contrast testing
│   ├── aria-validator.ts                # ARIA validation
│   ├── alternative-text-validator.ts    # Alt text quality
│   ├── mobile-touch-tester.ts           # Mobile testing
│   ├── pa11y-tester.ts                  # Pa11y integration
│   └── automated-scan-aggregator.ts     # Results aggregation
└── scripts/
    └── run-accessibility-tests.ts        # Test orchestration
```

## 🛠️ Utilities and Helpers

### Screen Reader Simulator
```typescript
import { ScreenReaderSimulator } from '../utils/screen-reader-simulator';

const screenReader = new ScreenReaderSimulator();
await screenReader.initialize(page);

// Test announcements
const announcement = await screenReader.announceElement(button, 'nvda');
expect(announcement).toContain('Save button');
```

### Color Contrast Analyzer
```typescript
import { ColorContrastAnalyzer } from '../utils/color-contrast-analyzer';

const contrastAnalyzer = new ColorContrastAnalyzer();
const result = await contrastAnalyzer.calculateContrast(textColor, backgroundColor, element);

expect(result.contrastRatio).toBeGreaterThanOrEqual(4.5);
expect(result.wcagLevel).toBe('AA');
```

### Keyboard Navigation Tester
```typescript
import { KeyboardNavigationTester } from '../utils/keyboard-navigation-tester';

const keyboardTester = new KeyboardNavigationTester();
await keyboardTester.initialize(page);

const tabOrderResult = await keyboardTester.testTabOrder();
expect(tabOrderResult.passed).toBeTruthy();
```

## 📈 Reporting

### Generated Reports
- **JSON Report**: Detailed technical results
- **HTML Report**: Visual dashboard with charts and summaries
- **Text Summary**: Quick overview for CI/CD integration

### Report Locations
- `accessibility-reports/accessibility-report-[timestamp].html`
- `accessibility-reports/accessibility-report-[timestamp].json`
- `accessibility-reports/accessibility-summary-[timestamp].txt`

### Sample HTML Report Sections
- **Executive Summary**: Overall score and compliance level
- **Test Suite Results**: Detailed breakdown by category
- **Violation Details**: Specific issues with fix recommendations
- **Trends Analysis**: Progress over time
- **Next Steps**: Actionable priorities

## 🔄 CI/CD Integration

### GitHub Actions Example
```yaml
name: Accessibility Testing
on: [push, pull_request]

jobs:
  accessibility:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run accessibility tests
        run: node scripts/run-accessibility-tests.ts
      
      - name: Upload accessibility reports
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: accessibility-reports
          path: accessibility-reports/
```

### Fail Conditions
- **Critical violations**: > 0
- **Total violations**: > 5 (configurable)
- **Compliance level**: Below AA

## 🎯 Best Practices

### Writing Accessible Code
1. **Use semantic HTML first**
2. **Add ARIA only when needed**
3. **Test with keyboard only**
4. **Include meaningful alt text**
5. **Ensure sufficient color contrast**
6. **Test with screen readers**

### Testing Guidelines
1. **Test early and often**
2. **Include accessibility in code reviews**
3. **Use automated and manual testing**
4. **Test with real users**
5. **Document accessibility decisions**

### HeartConnect-Specific Guidelines
1. **Spiritual Content**: Provide detailed descriptions for spiritual imagery and charts
2. **Anonymous Features**: Ensure privacy controls are clearly announced
3. **Real-time Updates**: Use live regions for messaging and notifications
4. **Complex Visualizations**: Provide data table alternatives
5. **Mobile Touch**: Ensure all spiritual analysis tools work with assistive technology

## 🐛 Common Issues and Solutions

### Issue: Images without alt text
```typescript
// ❌ Bad
<img src="palmistry-reading.jpg" />

// ✅ Good
<img src="palmistry-reading.jpg" alt="Palm reading showing heart line, life line, and head line intersections indicating strong emotional connections" />
```

### Issue: Poor color contrast
```typescript
// ❌ Bad: 2.1:1 contrast ratio
<div style="color: #999; background: #ccc;">Low contrast text</div>

// ✅ Good: 4.5:1 contrast ratio
<div style="color: #333; background: #fff;">High contrast text</div>
```

### Issue: Missing form labels
```typescript
// ❌ Bad
<input type="email" placeholder="Enter email" />

// ✅ Good
<label for="email">Email Address</label>
<input type="email" id="email" placeholder="Enter your email address" />
```

### Issue: Inaccessible custom components
```typescript
// ❌ Bad
<div onclick="openModal()">Click me</div>

// ✅ Good
<button 
  onClick="openModal()" 
  aria-label="Open spiritual analysis results"
  aria-haspopup="dialog"
>
  View Results
</button>
```

## 📚 Resources and References

### WCAG Guidelines
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Understanding WCAG 2.1](https://www.w3.org/WAI/WCAG21/Understanding/)

### Tools and Libraries
- [axe-core](https://github.com/dequelabs/axe-core) - Automated accessibility testing
- [Pa11y](https://pa11y.org/) - Command line accessibility testing
- [Playwright](https://playwright.dev/) - End-to-end testing framework

### Assistive Technology
- [NVDA](https://www.nvaccess.org/) - Free screen reader
- [JAWS](https://www.freedomscientific.com/products/software/jaws/) - Popular screen reader
- [VoiceOver](https://www.apple.com/accessibility/vision/) - Built-in macOS/iOS screen reader
- [TalkBack](https://support.google.com/accessibility/android/answer/6283677) - Android screen reader

## 🆘 Troubleshooting

### Tests Failing Unexpectedly
1. Check browser version compatibility
2. Verify test environment setup
3. Review configuration changes
4. Check for timing issues

### Performance Issues
1. Run tests in headless mode
2. Increase timeouts if needed
3. Run tests in parallel with caution
4. Monitor resource usage

### False Positives
1. Review test selectors
2. Check for dynamic content
3. Verify test assertions
4. Consider test environment differences

## 🤝 Contributing

### Adding New Tests
1. Follow existing test patterns
2. Document test purpose and requirements
3. Include both positive and negative test cases
4. Update configuration if needed

### Improving Utilities
1. Maintain backward compatibility
2. Add comprehensive JSDoc comments
3. Include unit tests for utilities
4. Follow TypeScript best practices

### Reporting Issues
1. Include test output and screenshots
2. Specify browser and OS versions
3. Provide steps to reproduce
4. Suggest potential solutions

---

**For questions or support, contact the HeartConnect development team.**

**Happy testing! 🌟 Let's make HeartConnect accessible to everyone! 🌟**