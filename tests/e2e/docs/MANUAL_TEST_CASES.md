# Manual Test Cases for HeartConnect E2E Testing

## Overview

This document provides comprehensive manual test cases for the HeartConnect application. These test cases complement the automated E2E tests and cover scenarios that require human judgment, exploratory testing, or complex user interactions.

## Test Environment Setup

### Prerequisites
- Browser: Chrome, Firefox, Safari (latest versions)
- Screen resolutions: 1920x1080, 1366x768, Mobile (375x667)
- Network conditions: Fast 3G, Slow 3G, WiFi
- Accessibility tools: Screen reader (NVDA/JAWS), keyboard navigation

### Test Data
- Use test accounts from `tests/e2e/fixtures/test-data.json`
- Fresh test data is seeded before each test session
- Do not use production data or real personal information

## Test Execution Guidelines

### Test Result Recording
- ✅ **Pass**: Feature works as expected
- ❌ **Fail**: Feature does not work, with detailed bug description
- ⚠️ **Partial**: Feature partially works with minor issues
- 🚫 **Blocked**: Cannot test due to dependencies or environment issues

### Bug Reporting Format
```
**Bug Title**: [Brief description]
**Priority**: High/Medium/Low
**Steps to Reproduce**:
1. Step one
2. Step two
3. Step three
**Expected Result**: What should happen
**Actual Result**: What actually happened
**Browser/Device**: Chrome 120/Windows 11
**Screenshot**: [Attach if applicable]
```

---

## Test Suite 1: User Registration and Onboarding

### TC001: Couple Registration - Happy Path
**Objective**: Verify complete couple registration workflow
**Priority**: High
**Estimated Time**: 10 minutes

**Pre-conditions**:
- Application is running and accessible
- Database is clean (no existing test users)

**Test Steps**:
1. Navigate to the application homepage
2. Click "Register" or "Get Started" button
3. Fill Partner A information:
   - Name: "Test Partner A"
   - Email: "partnera.manual@test.com"
   - Password: "TestPassword123!"
4. Fill Partner B information:
   - Name: "Test Partner B"
   - Email: "partnerb.manual@test.com"
   - Password: "TestPassword123!"
5. Set relationship start date: "2023-01-01"
6. Select relationship goals: "Communication", "Trust"
7. Submit registration form
8. Verify email validation (if implemented)
9. Navigate through consent management
10. Complete spiritual data collection
11. Reach couples dashboard

**Expected Results**:
- Registration form accepts all valid inputs
- Email validation works correctly
- Consent forms are presented and functional
- User can progress through all onboarding steps
- Dashboard loads with welcome message and couple information

**Test Data**:
```json
{
  "partnerA": {
    "name": "Test Partner A",
    "email": "partnera.manual@test.com",
    "password": "TestPassword123!"
  },
  "partnerB": {
    "name": "Test Partner B", 
    "email": "partnerb.manual@test.com",
    "password": "TestPassword123!"
  },
  "relationshipStart": "2023-01-01",
  "goals": ["Communication", "Trust"]
}
```

### TC002: Registration Form Validation
**Objective**: Test form validation and error handling
**Priority**: High
**Estimated Time**: 15 minutes

**Test Steps**:
1. Navigate to registration page
2. Test email validation:
   - Enter invalid email formats: "invalid", "test@", "@domain.com"
   - Verify error messages appear
3. Test password validation:
   - Enter weak passwords: "123", "password"
   - Verify password strength indicators
4. Test required field validation:
   - Submit form with empty fields
   - Verify all required field errors
5. Test duplicate email prevention:
   - Use existing test user email
   - Verify duplicate prevention message
6. Test date validation:
   - Enter invalid dates, future dates
   - Verify date validation messages

**Expected Results**:
- Appropriate error messages for each validation rule
- Real-time validation feedback
- Form prevents submission with invalid data
- Error messages are clear and actionable

### TC003: Mobile Registration Experience
**Objective**: Test registration on mobile devices
**Priority**: Medium
**Estimated Time**: 12 minutes

**Test Steps**:
1. Open application on mobile device/browser
2. Navigate to registration
3. Test form usability on small screen
4. Test virtual keyboard interactions
5. Test touch interactions and gestures
6. Verify responsive design elements
7. Complete full registration workflow
8. Test orientation changes (portrait/landscape)

**Expected Results**:
- Form is fully functional on mobile
- UI elements are appropriately sized for touch
- Text is readable without zooming
- Virtual keyboard doesn't obscure form fields
- Orientation changes don't break functionality

---

## Test Suite 2: Dashboard Functionality

### TC004: Dashboard Load and Navigation
**Objective**: Verify dashboard loads correctly and navigation works
**Priority**: High
**Estimated Time**: 8 minutes

**Pre-conditions**:
- User is authenticated and has completed onboarding
- Test couple data exists in database

**Test Steps**:
1. Log in with test couple credentials
2. Verify dashboard loads within 3 seconds
3. Check all dashboard components:
   - Welcome message with partner names
   - Relationship score display
   - Progress indicators
   - Recent activity feed
   - Upcoming tasks/recommendations
4. Test navigation menu:
   - Click Profile link → verify navigation
   - Click Assessment link → verify navigation
   - Click Messages link → verify navigation
   - Click Resources link → verify navigation
5. Test quick action buttons
6. Verify responsive behavior on different screen sizes

**Expected Results**:
- Dashboard loads quickly with all components visible
- All navigation links work correctly
- Quick actions are functional
- Responsive design works on all tested screen sizes
- No JavaScript errors in console

### TC005: Real-time Updates and Interactions
**Objective**: Test dynamic content and real-time features
**Priority**: Medium
**Estimated Time**: 10 minutes

**Test Steps**:
1. Open dashboard in two browser tabs (Partner A and Partner B)
2. In Partner A tab, complete an assessment
3. Verify Partner B tab shows notification/update
4. Test activity feed updates
5. Test score changes reflection
6. Test notification system
7. Verify WebSocket connections (if applicable)
8. Test offline/online status handling

**Expected Results**:
- Real-time updates work correctly
- Notifications appear appropriately
- Activity feed updates in real-time
- Graceful handling of connection issues

---

## Test Suite 3: Assessment Module

### TC006: Complete Personality Assessment
**Objective**: Test full assessment completion workflow
**Priority**: High
**Estimated Time**: 20 minutes

**Test Steps**:
1. Navigate to assessment module
2. Start personality assessment
3. Answer first 5 questions with varied responses
4. Test navigation:
   - Use "Previous" button to go back
   - Verify answers are preserved
   - Use "Next" button to continue
5. Test progress tracking:
   - Verify progress bar updates
   - Check question counter
6. Complete assessment with remaining questions
7. Submit assessment
8. Review results page:
   - Personality breakdown
   - Insights and recommendations
   - Visual representations (charts/graphs)
9. Test results export functionality
10. Test sharing features

**Expected Results**:
- Assessment flows smoothly without interruptions
- Navigation preserves user responses
- Progress tracking is accurate
- Results page displays comprehensive analysis
- Export and sharing features work correctly

### TC007: Assessment Progress Saving
**Objective**: Test assessment progress persistence
**Priority**: Medium
**Estimated Time**: 15 minutes

**Test Steps**:
1. Start personality assessment
2. Answer 10 questions
3. Note current progress percentage
4. Close browser tab
5. Reopen application and navigate to assessment
6. Verify assessment resume functionality
7. Check that previous answers are preserved
8. Continue and complete assessment
9. Test with different assessment types

**Expected Results**:
- Progress is saved automatically
- User can resume from where they left off
- Previous answers are maintained
- Assessment completion works normally after resume

---

## Test Suite 4: File Upload and Analysis

### TC008: Handwriting Sample Upload
**Objective**: Test file upload functionality for spiritual analysis
**Priority**: Medium
**Estimated Time**: 12 minutes

**Test Steps**:
1. Navigate to spiritual data collection
2. Test file upload component:
   - Click upload area
   - Select valid image file (JPG/PNG, <5MB)
   - Verify upload progress indicator
   - Verify successful upload message
3. Test file validation:
   - Upload invalid file type (TXT, PDF)
   - Upload oversized file (>10MB)
   - Verify error messages
4. Test file preview functionality
5. Test file removal/replacement
6. Submit spiritual data form
7. Verify uploaded files are processed correctly

**Expected Results**:
- File upload works for valid formats and sizes
- Appropriate error messages for invalid files
- Upload progress is displayed
- File previews work correctly
- Form submission includes uploaded files

### TC009: Multiple File Upload Scenarios
**Objective**: Test edge cases and multiple file handling
**Priority**: Low
**Estimated Time**: 10 minutes

**Test Steps**:
1. Navigate to file upload section
2. Test multiple file selection:
   - Upload handwriting sample
   - Upload palm image
   - Upload additional supporting files
3. Test drag-and-drop functionality
4. Test simultaneous uploads
5. Test network interruption during upload
6. Test file replacement functionality
7. Test file deletion before submission

**Expected Results**:
- Multiple files can be uploaded successfully
- Drag-and-drop works intuitively
- System handles network issues gracefully
- File management features work correctly

---

## Test Suite 5: Support System

### TC010: Support Ticket Creation
**Objective**: Test support ticket system functionality
**Priority**: Medium
**Estimated Time**: 8 minutes

**Test Steps**:
1. Navigate to support/help section
2. Click "Create Ticket" or "Contact Support"
3. Fill ticket form:
   - Title: "Test Support Request"
   - Description: "This is a manual test ticket"
   - Type: "Technical Issue"
   - Priority: "Medium"
4. Attach a screenshot or file (if supported)
5. Submit ticket
6. Verify ticket confirmation
7. Check ticket listing/status
8. Test ticket search functionality
9. Test ticket status updates

**Expected Results**:
- Ticket creation form works correctly
- File attachments are supported
- Ticket is created with unique ID
- User can view ticket status and details
- Search functionality works

### TC011: Support Communication Flow
**Objective**: Test ticket communication and updates
**Priority**: Medium
**Estimated Time**: 12 minutes

**Test Steps**:
1. Create support ticket (from TC010)
2. Add additional message to ticket
3. Test message formatting and attachments
4. Simulate support response (if admin panel available)
5. Test notification system for ticket updates
6. Test ticket resolution workflow
7. Test ticket closing process
8. Verify ticket history is maintained

**Expected Results**:
- Two-way communication works correctly
- Message history is preserved
- Notifications work for updates
- Ticket lifecycle is properly managed

---

## Test Suite 6: Accessibility Testing

### TC012: Keyboard Navigation Test
**Objective**: Verify full keyboard accessibility
**Priority**: High
**Estimated Time**: 15 minutes

**Test Steps**:
1. Navigate to homepage using only keyboard
2. Test Tab navigation through all interactive elements
3. Test Enter key activation for buttons/links
4. Test Escape key for modal dismissal
5. Test Arrow keys for radio button navigation
6. Test Shift+Tab for reverse navigation
7. Test focus indicators visibility
8. Test skip links functionality
9. Navigate through all major sections (dashboard, assessment, profile)
10. Test form submission using keyboard only

**Expected Results**:
- All interactive elements are keyboard accessible
- Focus indicators are clearly visible
- Logical tab order throughout application
- Keyboard shortcuts work as expected
- No keyboard traps

### TC013: Screen Reader Compatibility
**Objective**: Test application with screen reader software
**Priority**: High
**Estimated Time**: 20 minutes

**Tools**: NVDA (Windows) or VoiceOver (macOS)

**Test Steps**:
1. Enable screen reader
2. Navigate to application homepage
3. Test heading structure (H1, H2, H3 hierarchy)
4. Test form labeling:
   - Verify all inputs have proper labels
   - Test error message announcements
   - Test required field indicators
5. Test image alt text
6. Test link descriptions (avoid "click here")
7. Test table structure (if any)
8. Test dynamic content announcements
9. Test modal dialog accessibility
10. Complete one full user journey using only screen reader

**Expected Results**:
- Logical heading hierarchy
- All form elements properly labeled
- Meaningful alt text for images
- Descriptive link text
- Dynamic content is announced
- Modal dialogs are accessible

---

## Test Suite 7: Cross-Browser Compatibility

### TC014: Chrome Browser Testing
**Objective**: Verify functionality in Google Chrome
**Priority**: High
**Estimated Time**: 25 minutes

**Test Environment**: Latest Chrome version on Windows/macOS

**Test Steps**:
1. Complete user registration workflow
2. Test dashboard functionality
3. Complete assessment module
4. Test file upload features
5. Test support system
6. Test responsive design (DevTools device emulation)
7. Check browser console for errors
8. Test browser-specific features (notifications, storage)

**Expected Results**:
- All functionality works correctly in Chrome
- No JavaScript errors in console
- Responsive design works properly
- Browser-specific features function as expected

### TC015: Firefox Browser Testing
**Objective**: Verify functionality in Mozilla Firefox
**Priority**: High
**Estimated Time**: 25 minutes

**Test Environment**: Latest Firefox version on Windows/macOS

**Test Steps**:
[Same steps as TC014 but in Firefox]
1. Test all major functionality
2. Pay special attention to:
   - CSS rendering differences
   - JavaScript compatibility
   - File upload behavior
   - WebSocket connections (if used)
   - Local storage functionality

**Expected Results**:
- Feature parity with Chrome
- No Firefox-specific bugs
- Consistent visual appearance
- All JavaScript functionality works

### TC016: Safari Browser Testing
**Objective**: Verify functionality in Safari browser
**Priority**: Medium
**Estimated Time**: 25 minutes

**Test Environment**: Latest Safari version on macOS

**Test Steps**:
[Same steps as TC014 but in Safari]
1. Test all major functionality
2. Pay special attention to:
   - WebKit-specific rendering
   - File upload restrictions
   - JavaScript ES6+ features
   - CSS Grid/Flexbox support
   - Privacy features impact

**Expected Results**:
- Core functionality works correctly
- Visual consistency maintained
- No Safari-specific limitations affect UX
- Privacy features don't break functionality

---

## Test Suite 8: Performance Testing

### TC017: Page Load Performance
**Objective**: Measure and verify page load times
**Priority**: Medium
**Estimated Time**: 15 minutes

**Tools**: Browser DevTools Network tab, Lighthouse

**Test Steps**:
1. Open DevTools Network tab
2. Clear cache and hard reload homepage
3. Record load time metrics:
   - DOMContentLoaded time
   - Full page load time
   - First Contentful Paint
   - Largest Contentful Paint
4. Test dashboard load time
5. Test assessment page load time
6. Run Lighthouse performance audit
7. Test on simulated slow network (3G)
8. Document performance metrics

**Expected Results**:
- Homepage loads in under 3 seconds
- Dashboard loads in under 2 seconds
- Lighthouse score above 80
- Acceptable performance on slow networks

### TC018: Memory Usage Monitoring
**Objective**: Monitor application memory consumption
**Priority**: Low
**Estimated Time**: 20 minutes

**Tools**: Browser DevTools Memory tab

**Test Steps**:
1. Open DevTools Memory tab
2. Record initial memory baseline
3. Navigate through all major sections
4. Complete assessment (memory-intensive task)
5. Upload files
6. Return to dashboard multiple times
7. Record memory usage at each step
8. Check for memory leaks
9. Test garbage collection behavior

**Expected Results**:
- Memory usage remains reasonable (< 100MB)
- No significant memory leaks detected
- Garbage collection works properly
- Application remains responsive

---

## Test Suite 9: Mobile Device Testing

### TC019: iOS Mobile Testing
**Objective**: Test application on iOS devices
**Priority**: Medium
**Estimated Time**: 30 minutes

**Test Environment**: iPhone (iOS 15+) or iPad

**Test Steps**:
1. Test responsive design on iPhone screen
2. Test touch interactions:
   - Tap, swipe, pinch-to-zoom
   - Form input with virtual keyboard
   - File selection and upload
3. Test iOS-specific features:
   - Safari autofill
   - iOS share functionality
   - Home screen installation (PWA)
4. Test orientation changes
5. Test accessibility with VoiceOver
6. Test performance on mobile processor

**Expected Results**:
- Application is fully functional on iOS
- Touch interactions work smoothly
- Virtual keyboard doesn't break layout
- iOS-specific features integrate well
- Performance is acceptable on mobile

### TC020: Android Mobile Testing
**Objective**: Test application on Android devices
**Priority**: Medium
**Estimated Time**: 30 minutes

**Test Environment**: Android device (Android 8+)

**Test Steps**:
1. Test in Chrome for Android
2. Test responsive design adaptation
3. Test Android-specific interactions
4. Test file upload from Android storage
5. Test Android accessibility features
6. Test different Android browsers (if available)
7. Test notification handling
8. Test offline capability (if implemented)

**Expected Results**:
- Consistent behavior across Android browsers
- Android-specific features work correctly
- File handling works properly
- Accessibility features are supported

---

## Test Execution Tracking

### Test Execution Checklist

**Pre-Execution Setup**:
- [ ] Test environment is set up and accessible
- [ ] Test data is prepared and seeded
- [ ] All required browsers/devices are available
- [ ] Test execution tools are ready

**During Execution**:
- [ ] Record test results in real-time
- [ ] Take screenshots of any failures
- [ ] Note environment-specific issues
- [ ] Document unexpected behaviors

**Post-Execution**:
- [ ] Compile test execution report
- [ ] Log all bugs in tracking system
- [ ] Update test cases based on findings
- [ ] Share results with development team

### Test Results Template

```markdown
## Test Execution Report - [Date]

### Environment
- **OS**: Windows 11 / macOS Monterey
- **Browser**: Chrome 120.0.6099.62
- **Resolution**: 1920x1080
- **Network**: WiFi / 3G Simulation

### Summary
- **Total Tests**: 20
- **Passed**: 18 ✅
- **Failed**: 2 ❌  
- **Blocked**: 0 🚫
- **Pass Rate**: 90%

### Failed Tests
1. **TC008** - File upload validation not working for PDF files
2. **TC015** - Firefox rendering issue with assessment progress bar

### Notes
- Overall application stability is good
- Performance meets requirements
- Minor cross-browser compatibility issues found
- Accessibility compliance needs improvement in form validation

### Recommendations
1. Fix file upload validation logic
2. Address Firefox CSS compatibility issues
3. Improve accessibility error messaging
4. Add more comprehensive file type validation
```

---

## Appendix

### Browser Version Requirements
- **Chrome**: 100+
- **Firefox**: 95+
- **Safari**: 14+
- **Edge**: 100+

### Device Testing Matrix
| Device Type | Screen Size | OS | Browser |
|-------------|-------------|-----|---------|
| Desktop | 1920x1080 | Windows 11 | Chrome, Firefox, Edge |
| Desktop | 1366x768 | macOS | Chrome, Firefox, Safari |
| Tablet | 768x1024 | iPad OS | Safari |
| Mobile | 375x667 | iOS | Safari |
| Mobile | 360x640 | Android | Chrome |

### Contact Information
- **QA Lead**: [Name] - [email]
- **Test Environment Issues**: [email]
- **Bug Reports**: [Bug tracking system URL]