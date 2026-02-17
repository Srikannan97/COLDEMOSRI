# 🔌 HeartConnect API Documentation

## 📋 **API Overview**

HeartConnect provides a comprehensive API through Supabase Edge Functions, enabling server-side processing for spiritual analysis, psychological assessments, and compatibility calculations.

## 🏗️ **API Architecture**

### **Technology Stack**
- **Runtime**: Deno with TypeScript
- **Platform**: Supabase Edge Functions
- **Database**: PostgreSQL with real-time subscriptions
- **Authentication**: JWT tokens with RLS policies
- **Storage**: Supabase Storage for file uploads

## 🔄 **Core Edge Functions**

### **1. Spiritual Analysis API**
**Endpoint**: `/functions/v1/spiritual-analysis`

#### Purpose
Processes astrology, palmistry, and numerology analysis requests with AI-enhanced interpretations.

#### Request Format
```typescript
interface SpiritualAnalysisRequest {
  user_id: string;
  analysis_type: 'astrology' | 'palmistry' | 'numerology';
  birth_data?: {
    date: string;
    time: string;
    location: string;
  };
  image_url?: string; // For palmistry
  personal_data?: {
    full_name: string;
    birth_date: string;
  }; // For numerology
}
```

#### Response Format
```typescript
interface SpiritualAnalysisResponse {
  success: boolean;
  analysis_id: string;
  status: 'processing' | 'completed' | 'error';
  results?: {
    insights: string[];
    predictions: string[];
    compatibility_factors: string[];
  };
  error?: string;
}
```

#### Database Operations
- `spiritual_data_submissions` - Store analysis requests
- `ai_analysis_status` - Track processing status
- `personal_predictions` - Store analysis results

### **2. Psychological Assessment API**
**Endpoint**: `/functions/v1/comprehensive-psychological-assessment`

#### Purpose
Processes OCEAN model personality assessments and compatibility scoring.

#### Request Format
```typescript
interface AssessmentRequest {
  user_id: string;
  assessment_type: 'personality' | 'compatibility';
  responses: {
    question_id: string;
    answer: number; // 1-7 scale
  }[];
  partner_id?: string; // For compatibility assessments
}
```

#### Response Format
```typescript
interface AssessmentResponse {
  success: boolean;
  assessment_id: string;
  personality_scores: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  compatibility_score?: number;
  insights: string[];
}
```

#### Database Operations
- `assessments` - Store assessment records
- `assessment_responses` - Store user responses
- `personality_assessments` - Store OCEAN scores

### **3. Therapy Portal Operations**
**Endpoint**: `/functions/v1/therapy-portal-operations`

#### Purpose
Manages coach dashboard operations, client assignments, and therapy session management.

#### Request Format
```typescript
interface TherapyPortalRequest {
  operation: 'get_clients' | 'update_plan' | 'schedule_session';
  coach_id: string;
  client_id?: string;
  session_data?: {
    date: string;
    duration: number;
    notes: string;
  };
  plan_updates?: {
    goals: string[];
    recommendations: string[];
  };
}
```

#### Response Format
```typescript
interface TherapyPortalResponse {
  success: boolean;
  data?: {
    clients?: CoachClient[];
    sessions?: TherapySession[];
    plans?: CoachingPlan[];
  };
  message: string;
}
```

#### Database Operations
- `coach_assignments` - Manage coach-client relationships
- `coaching_plans` - Store therapy plans and goals
- `therapy_sessions` - Schedule and track sessions

### **4. AI Compatibility Analyzer**
**Endpoint**: `/functions/v1/ai-compatibility-analyzer`

#### Purpose
Advanced compatibility analysis combining psychological, spiritual, and predictive data.

#### Request Format
```typescript
interface CompatibilityRequest {
  user1_id: string;
  user2_id: string;
  analysis_depth: 'basic' | 'enhanced' | 'comprehensive';
  include_predictions: boolean;
}
```

#### Response Format
```typescript
interface CompatibilityResponse {
  success: boolean;
  compatibility_id: string;
  overall_score: number; // 0-100
  dimension_scores: {
    psychological: number;
    spiritual: number;
    lifestyle: number;
    values: number;
  };
  predictions: {
    relationship_success: number;
    challenges: string[];
    strengths: string[];
  };
  recommendations: string[];
}
```

#### Database Operations
- `partner_compatibility_matches` - Store compatibility relationships
- `compatibility_analyses` - Store analysis results
- `personal_predictions` - Enhanced predictions

## 🔒 **Authentication & Security**

### **JWT Authentication**
```typescript
// Required in all API requests
headers: {
  'Authorization': `Bearer ${supabaseToken}`,
  'Content-Type': 'application/json'
}
```

### **RLS Policy Enforcement**
All API operations respect Row Level Security policies:
- Users can only access their own data
- Coaches can only access assigned clients
- Admins have elevated permissions with audit logging

### **Rate Limiting**
- **Standard Users**: 100 requests per hour
- **Premium Users**: 500 requests per hour
- **Coaches**: 1000 requests per hour
- **API Partners**: Custom limits

## 📊 **Error Handling**

### **Standard Error Responses**
```typescript
interface APIError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}
```

### **Common Error Codes**
- `AUTH_REQUIRED` - Missing or invalid authentication
- `INSUFFICIENT_PERMISSIONS` - User lacks required permissions
- `VALIDATION_ERROR` - Invalid request data
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `INTERNAL_ERROR` - Server-side processing error

## 🔄 **Webhook Integration**

### **Analysis Completion Webhooks**
```typescript
interface AnalysisWebhook {
  event: 'analysis.completed' | 'analysis.failed';
  user_id: string;
  analysis_id: string;
  analysis_type: string;
  timestamp: string;
  data?: {
    results: any;
    insights: string[];
  };
}
```

### **Compatibility Updates**
```typescript
interface CompatibilityWebhook {
  event: 'compatibility.calculated' | 'compatibility.updated';
  user_ids: [string, string];
  compatibility_id: string;
  score: number;
  timestamp: string;
}
```

## 📈 **Performance & Monitoring**

### **Response Times**
- **Spiritual Analysis**: 2-5 seconds (processing time varies)
- **Psychological Assessment**: 0.5-1 second
- **Compatibility Analysis**: 1-3 seconds
- **Therapy Portal Operations**: 0.2-0.5 seconds

### **Monitoring Endpoints**
- `/functions/v1/health` - Service health check
- `/functions/v1/metrics` - Performance metrics
- `/functions/v1/status` - Detailed system status

## 🔧 **Development Integration**

### **Frontend SDK Usage**
```typescript
import { supabase } from './supabaseClient';

// Spiritual Analysis Request
const { data, error } = await supabase.functions.invoke('spiritual-analysis', {
  body: {
    user_id: userId,
    analysis_type: 'astrology',
    birth_data: {
      date: '1990-01-01',
      time: '12:00',
      location: 'New York, NY'
    }
  }
});
```

### **Real-time Subscriptions**
```typescript
// Listen for analysis completion
supabase
  .channel('analysis-updates')
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'ai_analysis_status',
    filter: `user_id=eq.${userId}`
  }, (payload) => {
    console.log('Analysis updated:', payload);
  })
  .subscribe();
```

## 📞 **API Support**

### **Documentation Resources**
- Interactive API explorer in development environment
- Postman collection for testing and integration
- TypeScript type definitions for all endpoints
- Example implementations for common use cases

### **Rate Limits & Quotas**
- Monitor usage through Supabase dashboard
- Upgrade plans available for higher limits
- Custom enterprise solutions for high-volume usage

---

*For complete technical implementation details, see TECHNICAL_USER_JOURNEY_MAPPING.md*
*Status: Production Ready | Last Updated: September 30, 2025*