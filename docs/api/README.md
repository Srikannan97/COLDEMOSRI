# HeartConnect API Documentation

## Overview

The HeartConnect API provides HIPAA-compliant endpoints for the couples therapy platform, supporting licensed professionals, therapeutic assessments, cultural spiritual analysis, and secure anonymous matchmaking. All endpoints implement healthcare-grade security with role-based access controls.

## 📋 Production API Reference

- **Production URL**: `https://connect.poojabharat.com`
- **Supabase Edge Functions**: `https://[project-id].supabase.co/functions/v1`
- **Authentication**: HIPAA-compliant JWT tokens with role-based access
- **Security**: OWASP + SOC 2 + GDPR compliance
- **Rate Limits**: Healthcare-appropriate limits with professional override

## 🔐 Authentication

All API endpoints require authentication via JWT tokens obtained through Supabase Auth:

```bash
# Include in Authorization header
Authorization: Bearer <your-jwt-token>
```

### Getting Started with Authentication

```javascript
// Frontend authentication example
import { supabase } from './lib/supabase';

const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;

// Use token in API calls
const response = await fetch('/api/individual/profile/user-id', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

## 🎯 Core Therapeutic API Endpoints

### Licensed Professional Management

```bash
# Get therapist profile with certifications
GET /api/therapist/profile/{therapistId}

# Update professional credentials
PUT /api/therapist/profile/{therapistId}

# Assign therapist to couple
POST /api/coach/assign
```

### Couple Management System

```bash
# Create new couple registration
POST /couples-registration

# Get couple dashboard data
GET /api/couples/dashboard/{coupleId}

# Update couple therapy progress
PUT /api/couples/progress/{coupleId}
```

### Comprehensive Relationship Assessment

```bash
# Get 76-question assessment across 22 domains
GET /api/assessment/relationship/{coupleId}

# Submit therapeutic assessment responses
POST /api/assessment/submit

# Get AI-enhanced therapeutic insights
GET /api/assessment/results/{coupleId}

# Generate personalized coaching plan
POST /api/coaching/plan/{coupleId}
```

### Cultural Spiritual Analysis Integration

```bash
# Professional palmistry analysis (HIPAA-compliant)
POST /api/spiritual/palmistry/{coupleId}

# Culturally-sensitive astrology analysis
POST /api/spiritual/astrology/{coupleId}

# Therapeutic numerology integration
POST /api/spiritual/numerology/{coupleId}

# Handwriting analysis for communication insights
POST /api/spiritual/handwriting/{coupleId}

# Get integrated spiritual-therapeutic analysis
GET /api/spiritual/therapeutic-integration/{coupleId}
```

### Matchmaking & Compatibility

```bash
# Browse anonymous compatibility results
GET /matchmaking/compatibility/{userId}
  ?age_min=25&age_max=35
  &location_radius=50
  &compatibility_threshold=0.7
  &spiritual_alignment=true

# Generate pair codes for anonymous connections
POST /matchmaking/pair-codes/{userId}

# Get user's pair codes
GET /matchmaking/pair-codes/{userId}

# Connect using pair code
POST /matchmaking/connect
  Body: { "pair_code": "HEART1234", "message": "..." }
```

### Privacy & Consent Management

```bash
# Get privacy settings (8-level granular control)
GET /privacy/settings/{userId}

# Update privacy settings
PUT /privacy/settings/{userId}

# Export user data (GDPR compliance)
POST /privacy/data-export/{userId}

# Delete user account and data
DELETE /privacy/account/{userId}
```

## 🔍 Detailed API Examples

### 1. Individual Registration Flow

```javascript
// Step 1: Register new user
const registration = await fetch('/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!',
    firstName: 'John',
    lastName: 'Doe',
    journeyIntent: 'individual',
    landingSource: 'individual'
  })
});

const { user, profile } = await registration.json();

// Step 2: Set up privacy settings
const privacyUpdate = await fetch(`/privacy/settings/${user.id}`, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    discoverable_in_search: true,
    psychological_data_sharing: 'summary_only',
    spiritual_data_sharing: 'basic',
    allow_analysis_sharing: true,
    allow_direct_contact: true,
    share_with_coach: false,
    allow_research_participation: true,
    marketing_consent: false
  })
});
```

### 2. Assessment Submission

```javascript
// Submit batch of assessment responses
const assessmentSubmission = await fetch('/assessment/submit', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    userId: userId,
    responses: [
      {
        questionId: 'q1-uuid',
        response: 4,  // Likert scale 1-5
        importance_weight: 5,
        confidence_level: 4
      },
      {
        questionId: 'q2-uuid', 
        response: 'direct_communication',  // Multiple choice
        confidence_level: 5
      },
      {
        questionId: 'q3-uuid',
        response: 'I believe healthy relationships require...',  // Open-ended
        confidence_level: 3
      }
    ]
  })
});

const { success, submission_id, progress } = await assessmentSubmission.json();
```

### 3. Spiritual Analysis Submission

```javascript
// Palmistry analysis with image uploads
const formData = new FormData();
formData.append('left_palm_image', leftPalmFile);
formData.append('right_palm_image', rightPalmFile);
formData.append('dominant_hand', 'right');
formData.append('experience_level', 'beginner');
formData.append('personality_interests', JSON.stringify([
  'communication', 'emotional_patterns', 'relationship_compatibility'
]));
formData.append('relationship_curiosity', 'What does my palm say about my ideal partner?');
formData.append('analysis_preferences', 'both');

const palmistrySubmission = await fetch(`/spiritual/palmistry/${userId}`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
    // Don't set Content-Type for FormData - browser sets it automatically
  },
  body: formData
});

const { success, analysis_id, estimated_completion } = await palmistrySubmission.json();
```

### 4. Matchmaking Compatibility Browsing

```javascript
// Browse compatible matches with filters
const compatibilitySearch = await fetch(
  `/matchmaking/compatibility/${userId}?` + 
  `age_min=25&age_max=35&` +
  `location_radius=50&` +
  `compatibility_threshold=0.75&` +
  `spiritual_alignment=true&` +
  `limit=20&offset=0`,
  {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  }
);

const { 
  matches, 
  total_potential_matches, 
  user_readiness_score 
} = await compatibilitySearch.json();

// Example match result
const exampleMatch = {
  match_id: 'anonymous-match-id',
  overall_compatibility: 0.87,
  psychological_compatibility: 0.82,
  spiritual_compatibility: 0.91,
  lifestyle_compatibility: 0.85,
  communication_compatibility: 0.88,
  anonymous_profile: {
    age_range: '28-32',
    location_general: 'San Francisco Bay Area',
    interests_overlap: ['meditation', 'psychology', 'hiking'],
    spiritual_alignment: 'high',
    relationship_readiness: 'high'
  },
  compatibility_insights: [
    'Strong spiritual compatibility with shared meditation practice',
    'Excellent communication style alignment',
    'Similar relationship goals and values'
  ],
  connection_method: 'pair_code_available'
};
```

### 5. Pair Code Generation and Usage

```javascript
// Generate new pair code
const pairCodeGeneration = await fetch(`/matchmaking/pair-codes/${userId}`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    code_type: 'general',
    description: 'Looking for meaningful connections based on spiritual compatibility',
    expires_in_hours: 168, // 7 days
    usage_limit: 5,
    privacy_settings: {
      share_personal_info: false,
      share_spiritual_insights: true,
      allow_direct_message: true,
      require_mutual_interest: true
    }
  })
});

const { 
  success, 
  pair_code, 
  qr_code_url, 
  sharing_url 
} = await pairCodeGeneration.json();

// Use pair code to connect with someone
const connectionAttempt = await fetch('/matchmaking/connect', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    pair_code: 'HEART1234',
    message: 'Hi! I found your pair code and we seem very compatible based on our spiritual alignment.'
  })
});
```

## 🛡️ Security & Privacy

### Row Level Security (RLS)
All endpoints implement Row Level Security at the database level:
- Users can only access their own data
- Coaches can access assigned couple data  
- Admins have elevated access with audit logging
- Anonymous matchmaking data is properly anonymized

### Privacy Controls
The API supports 8-level granular privacy controls:

```javascript
const privacySettings = {
  discoverable_in_search: boolean,        // Profile visibility in searches
  psychological_data_sharing: 'none'|'summary_only'|'detailed',
  spiritual_data_sharing: 'none'|'basic'|'comprehensive', 
  allow_analysis_sharing: boolean,        // Share detailed analysis results
  allow_direct_contact: boolean,          // Allow direct messaging
  share_with_coach: boolean,             // Share with relationship coach
  allow_research_participation: boolean, // Anonymized research participation
  marketing_consent: boolean             // Marketing communications
};
```

### Data Protection
- All sensitive data encrypted at rest
- Personal information anonymized in matchmaking
- GDPR-compliant data export and deletion
- Audit logging for all data access

## 📊 Rate Limiting

Different endpoints have different rate limits:

- **Standard endpoints**: 100 requests/minute
- **Analysis endpoints**: 10 requests/minute  
- **File upload endpoints**: 20 requests/minute
- **Authentication endpoints**: 20 requests/minute

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1694434200
```

## 📁 File Upload Guidelines

### Supported File Types
- **Profile Images**: JPG, PNG, WebP (max 5MB)
- **Palm Images**: JPG, PNG (max 10MB each)
- **Handwriting Samples**: JPG, PNG, PDF (max 5MB each)
- **Documents**: PDF, DOC, DOCX (max 10MB)

### Upload Process
1. Use `multipart/form-data` content type
2. Include `userId` and `bucket` parameters
3. Files are automatically validated and resized if needed
4. Secure URLs returned for public access
5. Files stored with RLS protection

## 🧪 Testing & Development

### API Testing Tools
- **OpenAPI Spec**: Full specification available at `/docs/api/openapi-spec.yaml`
- **Swagger UI**: Interactive API documentation
- **Postman Collection**: Available for download
- **Local Development**: Use `http://localhost:54321/functions/v1` base URL

### Development Workflow
```bash
# Start local Supabase stack
supabase start

# Run API tests
npm run test:api

# Generate API documentation
npm run docs:api

# Validate OpenAPI spec
npx swagger-codegen validate -i docs/api/openapi-spec.yaml
```

## 📈 Monitoring & Analytics

### API Metrics Available
- Request volume and response times
- Error rates by endpoint
- Authentication success/failure rates
- Rate limiting violations
- Feature utilization patterns

### Health Checks
```bash
# API health check
GET /health

# Database connectivity
GET /health/database  

# Storage connectivity
GET /health/storage

# AI services status
GET /health/ai-services
```

## 🔗 Integration Examples

### Frontend Integration (React)
```jsx
import { useAuth } from './contexts/AuthContext';
import { apiClient } from './lib/api-client';

const ProfileComponent = () => {
  const { user, token } = useAuth();
  
  const updateProfile = async (profileData) => {
    try {
      const response = await apiClient.put(
        `/individual/profile/${user.id}`,
        profileData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      console.error('Profile update failed:', error);
    }
  };
};
```

### Backend Integration (Node.js)
```javascript
const HeartConnectAPI = require('@heartconnect/api-client');

const client = new HeartConnectAPI({
  baseURL: 'https://jfjxamnnmsleiozzuccj.supabase.co/functions/v1',
  apiKey: process.env.HEARTCONNECT_API_KEY
});

// Get user compatibility results
const compatibilityResults = await client.matchmaking.getCompatibility(
  userId, 
  { age_min: 25, age_max: 35, location_radius: 50 }
);
```

## 🆘 Support & Resources

- **API Issues**: Create issue at [GitHub Repository](https://github.com/poojabharat/heartconnect)
- **Email Support**: support@poojabharat.com
- **Documentation**: Full documentation in `/docs/api/` directory
- **Status Page**: [status.poojabharat.com](https://status.poojabharat.com)

## 📄 OpenAPI Specification

The complete OpenAPI 3.0 specification is available at:
- **File**: [`/docs/api/openapi-spec.yaml`](./openapi-spec.yaml)
- **Interactive Docs**: Available in development environment
- **Postman Collection**: Auto-generated from OpenAPI spec

---

**Last Updated**: September 2025  
**API Version**: 1.0.0  
**Contact**: support@poojabharat.com