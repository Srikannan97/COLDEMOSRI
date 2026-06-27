# Analytics Engine Edge Function - Integration Guide

## Overview

The Analytics Engine Edge Function provides comprehensive real-time analytics processing, ML model inference, success prediction, and performance monitoring for HeartConnect. This document outlines integration patterns, API usage, and best practices.

## Architecture

### Core Components

1. **Real-time Analytics Processing** - Event ingestion and processing
2. **Success Prediction API** - ML-powered relationship success forecasting  
3. **Batch Analytics Engine** - Large-scale data aggregation and analysis
4. **ML Model Inference** - Multiple model types for different use cases
5. **Anonymous Data Aggregation** - Privacy-compliant data aggregation
6. **Performance Monitoring** - System health and performance tracking

### Database Schema

The analytics engine uses several core tables:

- `analytics_events` - Raw event storage with full retention policies
- `analytics_events_anonymized` - Privacy-compliant aggregate data
- `success_predictions` - ML-generated predictions with confidence scores
- `ml_inference_log` - Audit trail for all ML model usage
- `system_alerts` - Real-time monitoring and alerting
- `performance_metrics` - System performance tracking

## API Endpoints

### 1. Real-time Analytics Processing

**Endpoint**: `POST /events`

```typescript
interface AnalyticsEvent {
  user_id?: string;
  couple_id?: string;
  event_type: string;
  properties: Record<string, any>;
  timestamp?: string;
  session_id?: string;
  anonymous_id?: string;
}
```

**Example Usage**:
```typescript
const trackEvent = async (event: AnalyticsEvent) => {
  const response = await fetch('/functions/v1/analytics-engine/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      user_id: 'user-123',
      event_type: 'profile_viewed',
      properties: {
        page: 'dashboard',
        duration: 1200,
        referrer: 'direct'
      },
      timestamp: new Date().toISOString()
    })
  });
  
  return response.json();
};
```

### 2. Success Prediction API

**Endpoint**: `POST /predict-success`

```typescript
interface SuccessPredictionRequest {
  couple_id?: string;
  individual_id?: string;
  assessment_data?: Record<string, any>;
  relationship_duration?: number;
  communication_score?: number;
  compatibility_scores?: Record<string, number>;
}
```

**Example Usage**:
```typescript
const predictSuccess = async (data: SuccessPredictionRequest) => {
  const response = await fetch('/functions/v1/analytics-engine/predict-success', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      couple_id: 'couple-456',
      relationship_duration: 18,
      communication_score: 0.75,
      compatibility_scores: {
        psychological: 0.8,
        spiritual: 0.65,
        lifestyle: 0.9,
        communication: 0.75,
        cultural: 0.7
      }
    })
  });
  
  const prediction = await response.json();
  console.log(`Success probability: ${prediction.success_probability}`);
  console.log(`Key factors: ${prediction.key_factors.join(', ')}`);
  
  return prediction;
};
```

### 3. Batch Analytics Engine

**Endpoint**: `POST /batch-analytics`

```typescript
interface BatchAnalyticsRequest {
  operation: 'aggregate' | 'cohort' | 'funnel' | 'retention';
  time_range: {
    start_date: string;
    end_date: string;
  };
  filters?: Record<string, any>;
  group_by?: string[];
  metrics?: string[];
}
```

**Example Usage**:
```typescript
const runBatchAnalytics = async () => {
  const response = await fetch('/functions/v1/analytics-engine/batch-analytics', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      operation: 'cohort',
      time_range: {
        start_date: '2025-01-01T00:00:00Z',
        end_date: '2025-08-24T23:59:59Z'
      },
      filters: {
        cohort_definition: 'registration_month'
      }
    })
  });
  
  return response.json();
};
```

### 4. ML Model Inference

**Endpoint**: `POST /ml-inference`

```typescript
interface MLInferenceRequest {
  model_type: 'compatibility' | 'success_prediction' | 'engagement_score' | 'churn_risk';
  input_data: Record<string, any>;
  model_version?: string;
}
```

**Example Usage**:
```typescript
const runMLInference = async (modelType: string, inputData: any) => {
  const response = await fetch('/functions/v1/analytics-engine/ml-inference', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      model_type: modelType,
      input_data: inputData,
      model_version: 'v1.2'
    })
  });
  
  return response.json();
};

// Compatibility Analysis
const compatibility = await runMLInference('compatibility', {
  psychological_score: 0.8,
  spiritual_score: 0.65,
  lifestyle_score: 0.9,
  communication_score: 0.75,
  cultural_score: 0.7
});

// Churn Risk Assessment
const churnRisk = await runMLInference('churn_risk', {
  days_since_last_activity: 14,
  session_frequency_decline: 0.6,
  assessment_abandonment_rate: 0.3,
  negative_feedback_ratio: 0.2
});
```

### 5. Anonymous Data Aggregation

**Endpoint**: `GET /anonymous-aggregate`

**Example Usage**:
```typescript
const getAnonymousData = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`/functions/v1/analytics-engine/anonymous-aggregate?${params}`);
  
  const data = await response.json();
  console.log(`Total records: ${data.total_records}`);
  console.log(`Privacy level: ${data.privacy_level}`);
  
  return data;
};

// Get aggregated data for specific event type
const profileViews = await getAnonymousData({ 
  event_type: 'profile_viewed',
  demographic_segment: 'couples_25_35'
});
```

## Frontend Integration Patterns

### React Hook for Analytics

```typescript
import { useCallback, useEffect } from 'react';
import { useUser } from '@/hooks/useUser';

export const useAnalytics = () => {
  const { user } = useUser();
  
  const track = useCallback(async (
    eventType: string, 
    properties: Record<string, any> = {},
    options: { anonymous?: boolean } = {}
  ) => {
    try {
      const event = {
        user_id: options.anonymous ? undefined : user?.id,
        anonymous_id: options.anonymous ? `anon-${crypto.randomUUID()}` : undefined,
        event_type: eventType,
        properties: {
          ...properties,
          timestamp: Date.now(),
          url: window.location.href,
          user_agent: navigator.userAgent
        },
        session_id: sessionStorage.getItem('session_id') || crypto.randomUUID()
      };
      
      await fetch('/functions/v1/analytics-engine/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.access_token}`
        },
        body: JSON.stringify(event)
      });
    } catch (error) {
      console.warn('Analytics tracking failed:', error);
    }
  }, [user]);
  
  const predictSuccess = useCallback(async (data: any) => {
    try {
      const response = await fetch('/functions/v1/analytics-engine/predict-success', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.access_token}`
        },
        body: JSON.stringify(data)
      });
      
      return response.json();
    } catch (error) {
      console.error('Success prediction failed:', error);
      throw error;
    }
  }, [user]);
  
  return { track, predictSuccess };
};
```

### Analytics Provider Component

```typescript
import React, { createContext, useContext, useEffect } from 'react';

interface AnalyticsContextType {
  track: (eventType: string, properties?: any, options?: any) => Promise<void>;
  predictSuccess: (data: any) => Promise<any>;
  isEnabled: boolean;
}

const AnalyticsContext = createContext<AnalyticsContextType | null>(null);

export const AnalyticsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const analytics = useAnalytics();
  
  useEffect(() => {
    // Track page views automatically
    analytics.track('page_view', {
      page: window.location.pathname,
      title: document.title
    });
  }, []);
  
  return (
    <AnalyticsContext.Provider value={{ ...analytics, isEnabled: true }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalyticsContext = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalyticsContext must be used within AnalyticsProvider');
  }
  return context;
};
```

### Dashboard Integration

```typescript
// components/analytics/AnalyticsDashboard.tsx
import React, { useEffect, useState } from 'react';

interface AnalyticsData {
  success_predictions: any[];
  engagement_metrics: any;
  performance_data: any;
}

export const AnalyticsDashboard: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        // Load multiple analytics endpoints
        const [predictions, engagement, performance] = await Promise.all([
          fetch('/functions/v1/analytics-engine/batch-analytics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              operation: 'aggregate',
              time_range: {
                start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                end_date: new Date().toISOString()
              }
            })
          }).then(r => r.json()),
          
          fetch('/functions/v1/analytics-engine/ml-inference', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model_type: 'engagement_score',
              input_data: { session_frequency: 3.5, assessment_completion: 0.8 }
            })
          }).then(r => r.json()),
          
          fetch('/functions/v1/analytics-engine/metrics').then(r => r.json())
        ]);
        
        setData({
          success_predictions: predictions,
          engagement_metrics: engagement,
          performance_data: performance
        });
      } catch (error) {
        console.error('Failed to load analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadAnalytics();
  }, []);
  
  if (loading) return <div>Loading analytics...</div>;
  if (!data) return <div>Failed to load analytics</div>;
  
  return (
    <div className="analytics-dashboard">
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Engagement Score</h3>
          <div className="metric-value">
            {(data.engagement_metrics.score * 100).toFixed(1)}%
          </div>
          <div className="metric-trend">
            {data.engagement_metrics.engagement_level}
          </div>
        </div>
        
        <div className="metric-card">
          <h3>Performance</h3>
          <div className="metric-value">
            {data.performance_data.uptime.toFixed(2)}ms
          </div>
          <div className="metric-trend">Uptime</div>
        </div>
      </div>
    </div>
  );
};
```

## Best Practices

### 1. Event Tracking

```typescript
// ✅ Good: Structured event tracking
analytics.track('assessment_completed', {
  assessment_type: 'compatibility',
  completion_time: 1800, // seconds
  score: 0.85,
  questions_answered: 25,
  questions_skipped: 2
});

// ❌ Bad: Unstructured tracking
analytics.track('thing_happened', { stuff: 'some data' });
```

### 2. Error Handling

```typescript
const trackWithFallback = async (eventType: string, properties: any) => {
  try {
    await analytics.track(eventType, properties);
  } catch (error) {
    // Fallback to local storage for offline support
    const events = JSON.parse(localStorage.getItem('pending_events') || '[]');
    events.push({ eventType, properties, timestamp: Date.now() });
    localStorage.setItem('pending_events', JSON.stringify(events));
  }
};
```

### 3. Privacy Compliance

```typescript
const trackWithConsent = async (eventType: string, properties: any) => {
  // Check user consent before tracking
  const consent = await getUserConsent();
  if (!consent.analytics) {
    return; // Don't track if user hasn't consented
  }
  
  // Anonymize sensitive data
  const sanitizedProperties = {
    ...properties,
    // Remove PII
    email: undefined,
    phone: undefined,
    full_name: undefined
  };
  
  await analytics.track(eventType, sanitizedProperties);
};
```

### 4. Performance Optimization

```typescript
// Batch events for better performance
const EventBuffer = {
  events: [] as any[],
  timer: null as NodeJS.Timeout | null,
  
  add(event: any) {
    this.events.push(event);
    if (this.events.length >= 10) {
      this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), 5000);
    }
  },
  
  async flush() {
    if (this.events.length === 0) return;
    
    const eventsToSend = [...this.events];
    this.events = [];
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    
    try {
      await Promise.all(
        eventsToSend.map(event => analytics.track(event.type, event.properties))
      );
    } catch (error) {
      console.warn('Batch event tracking failed:', error);
      // Could implement retry logic here
    }
  }
};
```

## Monitoring and Alerting

### Health Monitoring

```typescript
const monitorHealth = async () => {
  const response = await fetch('/functions/v1/analytics-engine/health');
  const health = await response.json();
  
  if (health.status !== 'healthy') {
    // Send alert to monitoring system
    console.error('Analytics engine unhealthy:', health);
    
    // Implement fallback analytics
    switchToFallbackAnalytics();
  }
  
  return health;
};

// Monitor health every 30 seconds
setInterval(monitorHealth, 30000);
```

### Performance Monitoring

```typescript
const monitorPerformance = async () => {
  const start = performance.now();
  
  try {
    await analytics.track('performance_test', { timestamp: Date.now() });
    const duration = performance.now() - start;
    
    if (duration > 2000) {
      console.warn(`Analytics response time high: ${duration}ms`);
    }
    
    // Track performance metrics
    await analytics.track('analytics_performance', {
      response_time: duration,
      status: 'success'
    });
  } catch (error) {
    const duration = performance.now() - start;
    
    await analytics.track('analytics_performance', {
      response_time: duration,
      status: 'error',
      error: error.message
    });
  }
};
```

## Security Considerations

### Input Validation

All inputs are validated using the shared validation utilities:

```typescript
const { isValid, errors } = validateInput(eventData, {
  event_type: validators.nonEmpty,
  properties: (val) => typeof val === 'object',
  timestamp: (val) => !val || validators.nonEmpty(val)
}, ['event_type', 'properties']);
```

### Rate Limiting

The function implements multiple rate limiting strategies:

- **Moderate rate limit**: 100 requests per 15 minutes for general use
- **Assessment rate limit**: 50 submissions per 24 hours per user
- **IP-based limiting**: Fallback when user authentication is unavailable

### Row Level Security

All database tables implement RLS policies:

- Users can only view their own analytics data
- Coaches can view data for their assigned couples
- Anonymous aggregated data is publicly accessible
- Admin functions require appropriate role permissions

## Testing

### Unit Tests

```bash
# Run analytics engine tests
npm test tests/analytics-engine/

# Run with coverage
npm test -- --coverage tests/analytics-engine/
```

### Integration Tests

```bash
# Test against local Supabase instance
ANALYTICS_ENGINE_URL=http://localhost:54321/functions/v1/analytics-engine npm test

# Test against staging environment
ANALYTICS_ENGINE_URL=https://staging.heartconnect.app/functions/v1/analytics-engine npm test
```

### Performance Tests

```bash
# Run performance benchmarks
npm run test:performance tests/analytics-engine/
```

## Deployment

### Environment Variables

Required environment variables:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ENVIRONMENT=production
```

### Database Migration

```sql
-- Run the analytics schema migration
\i supabase/migrations/20250824_analytics_engine_schema.sql;
```

### Function Deployment

```bash
# Deploy to Supabase Edge Functions
supabase functions deploy analytics-engine

# Test the deployment
curl -X GET https://your-project.supabase.co/functions/v1/analytics-engine/health
```

## Troubleshooting

### Common Issues

1. **Rate Limiting**: Check rate limit headers and implement appropriate backoff
2. **Authentication**: Ensure proper JWT tokens are included in requests  
3. **CORS**: Verify CORS headers for cross-origin requests
4. **Validation**: Check input validation errors in response details
5. **Database**: Monitor RLS policy compliance and connection health

### Debug Endpoints

- `GET /health` - Function health status
- `GET /metrics` - Performance metrics and monitoring data
- Check Supabase dashboard for function logs and error details

## Performance Optimization

### Caching Strategy

The analytics engine implements intelligent caching:

- **Batch analytics results**: Cached for 1 hour
- **ML model predictions**: Cached for 90 days with expiration
- **Anonymous aggregations**: Cached for 15 minutes

### Database Optimization

- **Indexes**: Comprehensive indexing strategy for all query patterns
- **Partitioning**: Consider partitioning large tables by date
- **Cleanup**: Automated cleanup of expired data and cache entries
- **Connection pooling**: Reuse database connections for better performance

This comprehensive analytics engine provides the foundation for data-driven insights and ML-powered features in HeartConnect while maintaining privacy, security, and performance standards.