# 🏗️ Technical Architecture & System Design

## 🎯 **Documents in this Section**

| Document | Purpose | Target Audience |
|----------|---------|----------------|
| **[TECHNICAL_USER_JOURNEY_MAPPING.md](./TECHNICAL_USER_JOURNEY_MAPPING.md)** | 📖 **MASTER TECHNICAL REFERENCE** - Complete user flows, database schema, edge functions | All technical teams |
| **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)** | Consolidated database documentation with latest schema dumps | Database developers, DevOps |
| **[SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)** | High-level system design and component relationships | Architects, Senior developers |
| **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** | Edge functions, endpoints, and integration patterns | Frontend/Backend developers |

---

## 🔥 **MASTER TECHNICAL REFERENCE**

### **📖 [TECHNICAL_USER_JOURNEY_MAPPING.md](./TECHNICAL_USER_JOURNEY_MAPPING.md)**

**THIS IS THE AUTHORITATIVE TECHNICAL DOCUMENT FOR HEARTCONNECT**

Contains complete documentation for:
- ✅ **User Journey Flows** - All 3 journey types with exact routes and functions
- ✅ **Database Schema** - All 211+ tables with relationships and update patterns
- ✅ **Edge Functions** - All 16+ server-side functions with database interactions
- ✅ **Component Mapping** - Frontend components to database operations
- ✅ **Spiritual Analysis Systems** - Astrology, palmistry, numerology workflows
- ✅ **AI/ML Integration** - Prediction engines and enhancement systems

**📍 For any technical questions, THIS is the single source of truth.**

---

## 🏛️ **System Architecture Overview**

### **Technology Stack**
```
Frontend:    React 18 + TypeScript + Vite + Tailwind CSS
Backend:     Supabase (PostgreSQL + Edge Functions)
Authentication: Supabase Auth + RLS Policies
Storage:     Supabase Storage (images, documents)
Deployment:  Railway (production) + Vercel (preview)
AI/ML:       Custom prediction engines + spiritual analysis APIs
```

### **Core Architecture Patterns**

#### **1. Multi-Journey User Architecture**
```
Individual Journey:  /individual/dashboard → Partner testing → /compatibility/:partnerId
Couples Journey:    /landing/couples → Joint registration → /dashboard
Professional:      /coach/login → /coach/dashboard → Client management
```

#### **2. Progressive Enhancement System**
```
Base Analysis:     Psychological assessment (OCEAN model)
Enhanced Level 1:  + Spiritual data (astrology, palmistry, numerology)
Enhanced Level 2:  + AI predictions and compatibility scoring
Enhanced Level 3:  + Professional coach insights and recommendations
```

#### **3. Two-Table User Profile System**
```
user_profiles:           PRIMARY - All users (individual, couple, coach, admin)
individual_user_profiles: SECONDARY - Extended data for individual journey users
```

---

## 🗄️ **Database Architecture Summary**

### **24 Functional Categories - 211+ Tables**

| Category | Key Tables | Primary Purpose |
|----------|------------|----------------|
| **User Management** (12 tables) | `user_profiles`, `individual_user_profiles`, `auth.users` | Authentication, profiles, privacy |
| **Spiritual Analysis** (18 tables) | `spiritual_data_submissions`, `astrology_birthdata`, `palmistry_submissions` | Vedic analysis workflows |
| **Psychology** (12 tables) | `assessments`, `assessment_responses`, `personality_assessments` | Psychological evaluations |
| **AI/ML Predictions** (15 tables) | `personal_predictions`, `prediction_models`, `ml_model_outputs` | Predictive analytics |
| **Matchmaking** (14 tables) | `partner_compatibility_matches`, `compatibility_analyses` | Partner compatibility |
| **Relationships** (16 tables) | `couples`, `relationship_analysis`, `relationship_health_scores` | Couple management |
| **Coaching** (9 tables) | `coach_assignments`, `coaching_plans`, `therapy_sessions` | Professional services |
| **Communication** (15 tables) | `messages`, `secure_messages`, `chat_rooms` | Messaging systems |

*Complete table specifications in TECHNICAL_USER_JOURNEY_MAPPING.md*

---

## 🔄 **Edge Functions Architecture**

### **16+ Server-Side Functions**

| Function | Purpose | Database Operations |
|----------|---------|-------------------|
| `spiritual-analysis` | Process astrology, palmistry, numerology | `spiritual_data_submissions`, `ai_analysis_status` |
| `comprehensive-psychological-assessment` | OCEAN model processing | `assessments`, `assessment_responses` |
| `therapy-portal-operations` | Coach dashboard operations | `coach_assignments`, `coaching_plans` |
| `ai-compatibility-analyzer` | Partner compatibility scoring | `partner_compatibility_matches` |

*Complete edge function documentation in TECHNICAL_USER_JOURNEY_MAPPING.md*

---

## 🔐 **Security Architecture**

### **Data Protection Layers**
1. **Supabase RLS Policies** - Row-level security for all tables
2. **User Data Encryption** - Base64 encoding for sensitive information
3. **Secure Messaging** - End-to-end encryption for communications
4. **Anonymous Options** - Privacy-first compatibility testing

### **Authentication Flow**
```
Registration → Supabase Auth → user_profiles creation → Role assignment → Journey routing
```

---

## 🚀 **Deployment Architecture**

### **Production Environment**
- **Primary**: Railway deployment with Supabase backend
- **Database**: PostgreSQL with real-time subscriptions
- **Storage**: Supabase Storage for images and documents
- **CDN**: Railway edge network for global performance

### **Development Environment**
- **Local**: Vite dev server + Supabase local development
- **Testing**: Comprehensive test suite with database mocking
- **CI/CD**: Automated testing and deployment pipeline

---

## 📊 **Performance Considerations**

### **Database Optimization**
- Indexed foreign keys and search columns
- Materialized views for complex queries
- Connection pooling for edge functions
- RLS policy optimization for query performance

### **Frontend Optimization**
- Code splitting by user journey type
- Lazy loading of spiritual analysis components
- Optimistic UI updates for better user experience
- Caching strategies for compatibility results

---

*For complete technical implementation details, see [TECHNICAL_USER_JOURNEY_MAPPING.md](./TECHNICAL_USER_JOURNEY_MAPPING.md)*