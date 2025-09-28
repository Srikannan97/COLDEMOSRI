# HeartConnect Development Logging System

## Overview

HeartConnect includes a comprehensive development logging system designed to aid in debugging, performance monitoring, and user flow analysis. This system is only active in development mode and provides detailed insights into application behavior without impacting production performance.

## 🚀 Quick Start

### Basic Usage

```typescript
import { logger } from '../lib/logger';

// Basic logging
logger.info('component', 'User logged in', { userId: '123' });
logger.error('api', 'Request failed', { error, endpoint: '/api/users' });
logger.warn('performance', 'Slow operation detected', { duration: 3000 });
```

### Using the Custom Hook

```typescript
import { useLogger } from '../hooks/useLogger';

const MyComponent = () => {
  const { 
    logUserAction, 
    logError, 
    startTimer, 
    endTimer,
    startUserFlow,
    trackFlowStep,
    endUserFlow
  } = useLogger({
    componentName: 'MyComponent',
    enablePerformanceTracking: true,
    enableUserFlowTracking: true
  });

  const handleButtonClick = () => {
    logUserAction('button_clicked', { buttonType: 'primary' });
  };

  return <button onClick={handleButtonClick}>Click Me</button>;
};
```

## 📋 Logging Categories

The system supports multiple logging categories for better organization:

- **auth**: Authentication and authorization events
- **database**: Database operations and queries
- **assessment**: Assessment completion and analysis
- **spiritual**: Spiritual analysis and insights
- **api**: API calls and responses
- **performance**: Performance metrics and timing
- **user-action**: User interactions and behavior
- **navigation**: Page navigation and routing
- **component**: Component lifecycle events
- **dashboard**: Dashboard-specific events
- **matchmaking**: Matchmaking system events
- **security**: Security-related events
- **analytics**: Analytics and tracking events

## 🎯 Key Features

### 1. Performance Monitoring

```typescript
// Start a performance timer
const timerId = logger.startTimer('api_call');

// Your operation here
await fetchUserData();

// End timer and log duration
const duration = logger.endTimer(timerId);
```

### 2. User Flow Tracking

```typescript
// Start tracking a user flow
logger.startUserFlow('registration_process', userId, { source: 'landing_page' });

// Track individual steps
logger.trackFlowStep('registration_process', 'email_entered');
logger.trackFlowStep('registration_process', 'password_created');
logger.trackFlowStep('registration_process', 'profile_completed');

// End the flow
logger.endUserFlow('registration_process', 'success', { completedAt: Date.now() });
```

### 3. Component Lifecycle Logging

```typescript
// Component mount
logger.componentMount('UserDashboard', { userId, profileComplete: true });

// Component update
logger.componentUpdate('UserDashboard', oldProps, newProps);

// Component unmount
logger.componentUnmount('UserDashboard');
```

### 4. API Call Logging

```typescript
// Enhanced API logging
const requestId = logger.apiStart('POST', '/api/users', userData);

try {
  const response = await api.createUser(userData);
  logger.apiEnd(requestId, response);
} catch (error) {
  logger.apiEnd(requestId, null, error);
}
```

### 5. Database Operation Logging

```typescript
// Database operation tracking
const operationId = logger.dbOperationStart('SELECT', 'users', { where: 'active = true' });

try {
  const users = await database.getActiveUsers();
  logger.dbOperationEnd(operationId, users);
} catch (error) {
  logger.dbOperationEnd(operationId, null, error);
}
```

### 6. Security Event Logging

```typescript
// Log security events with severity levels
logger.securityEvent('failed_login_attempt', 'medium', {
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
  attemptedEmail: email
});
```

### 7. Analytics Event Logging

```typescript
// Track user behavior for analytics
logger.analyticsEvent('profile_completed', {
  completionTime: duration,
  sectionsCompleted: ['basic', 'spiritual', 'preferences'],
  source: 'dashboard'
}, userId);
```

## 🛠️ Advanced Features

### Memory Monitoring

The logger automatically monitors memory usage and warns when usage exceeds baseline by 2x:

```typescript
// Manual memory check
const memoryUsage = logger.getMemoryUsage();
logger.info('memory', 'Current memory usage', { memoryMB: memoryUsage });
```

### Log Filtering and History

```typescript
// Get all logs
const allLogs = logger.getLogHistory();

// Filter by category
const errorLogs = logger.filterLogs(undefined, 'error');
const authLogs = logger.filterLogs('auth');

// Get summary
const summary = logger.getLogSummary();
logger.printLogSummary();
```

### Log Export

```typescript
// Export logs for analysis
const exportedLogs = logger.exportLogs();
console.log(exportedLogs); // JSON string
```

## 🧪 Testing the Logging System

### Run Automated Tests

```typescript
import { runLoggingSystemTests } from '../utils/logging-test';

// Run comprehensive test suite
await runLoggingSystemTests();
```

### Demo Component

Use the `LoggingDemoComponent` to see the logging system in action:

```typescript
import LoggingDemoComponent from '../components/examples/LoggingDemoComponent';

// In your development environment
<LoggingDemoComponent userId="demo-user" demoMode={true} />
```

### Browser Console Commands

The logger is available globally in development:

```javascript
// Access logger directly
window.heartConnectLogger.info('test', 'Manual log entry');

// View log history
window.heartConnectLogger.getLogHistory();

// Clear logs
window.heartConnectLogger.clearLogs();

// Run tests
window.runLoggingSystemTests();
```

## 📊 Log Output Format

Logs are formatted with timestamps, categories, and color coding:

```
ℹ️ [14:23:45.123] [AUTH] User login successful { userId: '123', email: 'user@example.com' }
⚠️ [14:23:46.456] [PERFORMANCE] Slow database query { duration: '2345.67ms', table: 'users' }
❌ [14:23:47.789] [API] Request failed { error: 'Network timeout', url: '/api/data' }
```

## 🔒 Production Safety

- **Development Only**: All logging is automatically disabled in production builds
- **No Performance Impact**: Zero overhead when `NODE_ENV !== 'development'`
- **Memory Management**: Automatic log history cleanup (max 1000 entries)
- **Sensitive Data Protection**: No automatic logging of sensitive data

## 🎨 Best Practices

### 1. Component Integration

```typescript
import { useLogger } from '../hooks/useLogger';

const MyComponent = ({ userId, data }) => {
  const { 
    logUserAction, 
    logError, 
    startUserFlow,
    trackFlowStep,
    endUserFlow
  } = useLogger({
    componentName: 'MyComponent',
    enablePerformanceTracking: true,
    enableUserFlowTracking: true,
    enableRenderTracking: false // Only enable when debugging renders
  });

  useEffect(() => {
    if (data) {
      startUserFlow('data_processing', userId);
      trackFlowStep('data_processing', 'data_received');
    }
  }, [data]);
};
```

### 2. Error Logging

```typescript
try {
  await riskyOperation();
} catch (error) {
  logError('Operation failed', error, {
    operation: 'riskyOperation',
    userId,
    context: 'user_dashboard',
    retryCount: attempts
  });
  throw error; // Re-throw after logging
}
```

### 3. User Action Tracking

```typescript
const handleSubmit = async (formData) => {
  logUserAction('form_submitted', {
    formType: 'profile_update',
    fieldsChanged: Object.keys(formData),
    validationErrors: errors.length
  });
  
  const timerId = startTimer('form_processing');
  
  try {
    await submitForm(formData);
    endTimer(timerId);
    logAnalyticsEvent('profile_updated', { success: true });
  } catch (error) {
    endTimer(timerId);
    logError('Form submission failed', error);
  }
};
```

### 4. Performance Monitoring

```typescript
const loadDashboardData = async () => {
  const loadTimer = startTimer('dashboard_data_load');
  
  try {
    const [profile, preferences, analytics] = await Promise.all([
      loadProfile(),
      loadPreferences(),
      loadAnalytics()
    ]);
    
    endTimer(loadTimer);
    
    logAnalyticsEvent('dashboard_loaded', {
      dataTypes: ['profile', 'preferences', 'analytics'],
      loadTime: performance.now() - startTime
    });
    
  } catch (error) {
    endTimer(loadTimer);
    logError('Dashboard data load failed', error);
  }
};
```

## 📈 Monitoring and Debugging

### Real-time Log Monitoring

1. Open browser developer tools
2. Navigate to Console tab
3. Filter by category or search terms
4. Use `window.heartConnectLogger.printLogSummary()` for overview

### Performance Analysis

1. Look for performance logs with high durations
2. Check memory usage warnings
3. Analyze user flow completion rates
4. Monitor API response times

### Error Investigation

1. Check error logs with stack traces
2. Review user actions leading to errors
3. Analyze error patterns and frequency
4. Use log history to understand context

## 🚨 Troubleshooting

### Logs Not Appearing

1. Verify you're in development mode (`import.meta.env.DEV === true`)
2. Check browser console settings (ensure all log levels are visible)
3. Verify logger import: `import { logger } from '../lib/logger'`

### Performance Issues

1. Disable render tracking in production components
2. Reduce log history size if memory is constrained
3. Use selective logging in high-frequency operations

### Memory Warnings

1. Check for memory leaks in components
2. Clear log history periodically: `logger.clearLogs()`
3. Monitor component unmount cleanup

## 📝 Contributing

When adding new logging:

1. Choose appropriate category
2. Include relevant context data
3. Use structured data objects
4. Follow naming conventions
5. Add tests for new logging features

## 🔧 Configuration

The logger can be configured by modifying `/src/lib/logger.ts`:

- `maxHistorySize`: Maximum log entries to keep (default: 1000)
- `isDevelopment`: Environment detection logic
- `performanceTimers`: Timer storage configuration
- `memoryBaseline`: Memory usage baseline for monitoring

---

This logging system provides comprehensive visibility into HeartConnect's behavior during development while maintaining zero impact on production performance.