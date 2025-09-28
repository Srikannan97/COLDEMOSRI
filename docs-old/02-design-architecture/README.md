# Technical Design Document
# HeartConnect Platform Architecture

**Document Version**: 1.0.0  
**Last Updated**: August 26, 2025  
**Status**: Final  
**Owner**: Engineering Team

---

## Executive Summary

This document describes the technical architecture of HeartConnect, an AI-powered couples therapy platform. It covers system design, data architecture, security implementation, scalability strategies, and technical decisions that enable the platform to serve millions of couples with professional therapeutic support.

### Architecture Principles
1. **Scalability**: Horizontal scaling capability for all components
2. **Security**: Defense-in-depth with multiple security layers
3. **Reliability**: 99.9% uptime with automatic failover
4. **Performance**: Sub-second response times for all operations
5. **Maintainability**: Modular design with clear boundaries

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Multi-Partner Compatibility System](#multi-partner-compatibility-system)
3. [Architecture Layers](#architecture-layers)
4. [Database Design](#database-design)
5. [API Architecture](#api-architecture)
6. [Security Architecture](#security-architecture)
7. [AI/ML Pipeline](#aiml-pipeline)
8. [Infrastructure](#infrastructure)
9. [Performance Optimization](#performance-optimization)
10. [Monitoring & Observability](#monitoring--observability)
11. [Disaster Recovery](#disaster-recovery)
12. [Technical Decisions](#technical-decisions)

---

## System Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
├──────────────┬──────────────┬──────────────┬────────────────┤
│   Web App    │  Mobile iOS  │Mobile Android│   Coach Portal │
│   (React)    │   (React     │   (React     │    (React)     │
│              │   Native)    │   Native)    │                │
└──────┬───────┴──────┬───────┴──────┬───────┴────────┬───────┘
       │              │              │                │
       └──────────────┴──────────────┴────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │   CDN (CloudFlare)  │
                    └─────────┬──────────┘
                              │
                    ┌─────────▼──────────┐
                    │   Load Balancer     │
                    └─────────┬──────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
┌───────▼────────┐  ┌────────▼────────┐  ┌────────▼────────┐
│  API Gateway   │  │  Edge Functions  │  │  WebSocket      │
│  (REST/GraphQL)│  │   (Supabase)     │  │   Server        │
└───────┬────────┘  └────────┬────────┘  └────────┬────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │  Business Logic    │
                    │     Layer          │
                    └─────────┬──────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
┌───────▼────────┐  ┌────────▼────────┐  ┌────────▼────────┐
│   PostgreSQL   │  │     Redis        │  │  Object Storage │
│   (Supabase)   │  │    (Cache)       │  │   (Supabase)    │
└────────────────┘  └─────────────────┘  └─────────────────┘
```

### Component Overview

| Component | Technology | Purpose | Scaling Strategy |
|-----------|------------|---------|------------------|
| Frontend | React + TypeScript | User interfaces | CDN + Code splitting |
| API Layer | Supabase + Edge Functions | Business logic | Horizontal scaling |
| Database | PostgreSQL | Primary data store | Read replicas + Sharding |
| Cache | Redis | Performance optimization | Redis Cluster |
| Storage | Supabase Storage | Files & media | Object storage scaling |
| AI/ML | OpenAI + Custom Models | Predictions & insights | GPU cluster scaling |
| Real-time | WebSockets | Live features | WebSocket clustering |

---

## Multi-Partner Compatibility System

HeartConnect implements a sophisticated multi-partner compatibility system that allows individual users to manage multiple relationship connections while maintaining privacy and providing comprehensive compatibility analysis for each partnership.

### Architecture Overview

The multi-partner system is built on three core architectural principles:

1. **Individual-Centric Design**: Each user maintains an individual profile with personal analysis data
2. **Partner-Specific Isolation**: Each partner relationship has isolated compatibility dashboards and data
3. **Progressive Enhancement**: Analysis depth improves with more complete profile data and spiritual insights

```
┌─────────────────────────────────────────────────────────────────┐
│                    Individual User Profile                       │
├─────────────────────────────────────────────────────────────────┤
│  • Personal Analysis (Astrology, Palmistry, Numerology, etc.)   │
│  • Spiritual Insights & Predictions                             │
│  • Psychological Assessment Results                             │
│  • Matchmaking Preferences & Privacy Settings                   │
└─────────────────┬───────────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                Multi-Partner Management Hub                      │
├─────────────────┬─────────────────┬─────────────────────────────┤
│  Partner A      │    Partner B    │       Partner C...          │
│  Dashboard      │    Dashboard    │       Dashboard             │
├─────────────────┼─────────────────┼─────────────────────────────┤
│ • Compatibility │ • Compatibility │ • Compatibility             │
│   Analysis      │   Analysis      │   Analysis                  │
│ • Private Chat  │ • Private Chat  │ • Private Chat              │
│ • Shared Goals  │ • Shared Goals  │ • Shared Goals              │
│ • Coaching Plan │ • Coaching Plan │ • Coaching Plan             │
└─────────────────┴─────────────────┴─────────────────────────────┘
```

### 1. Multi-Partner Routing Architecture with SmartRouteGuard

The `SmartRouteGuard` component manages intelligent routing between different partner contexts:

```typescript
// Route structure for multi-partner system
const routeJourneyMapping = {
  '/dashboard': 'couples',                    // Traditional couples dashboard
  '/individual/dashboard': ['individual', 'matchmaking'], // Individual hub
  '/compatibility': ['individual', 'matchmaking'],        // Partner-specific dashboards
  '/compatibility/:partnerId': ['individual', 'matchmaking'], // Specific partner context
  '/partners': ['individual', 'matchmaking'],             // Partner management overview
}

// Dynamic route resolution for partner-specific contexts
if (currentPath.startsWith('/compatibility/')) {
  pathKey = '/compatibility';
  const partnerId = currentPath.split('/')[2];
  // Load partner-specific context and data isolation
}
```

**Key Features**:
- **Journey-aware routing**: Routes users based on their current relationship journey (individual, couples, matchmaking)
- **Partner context switching**: Seamless navigation between different partner relationships
- **Progressive enhancement**: Routes adapt based on profile completeness and analysis depth
- **Privacy protection**: Each partner context maintains data isolation

### 2. Partner-Specific Dashboard Isolation

Each partner relationship maintains completely isolated dashboards and data contexts:

#### Individual User Dashboard Structure

```typescript
// Dashboard tabs for individual users managing multiple partners
const navigation = [
  { id: 'overview', icon: TrendingUp },
  { id: 'personal-analysis', icon: Star },        // Personal insights available to all partners
  { id: 'partners-hub', icon: Users },            // Central partner management
  { id: 'compatibility-gallery', icon: Gallery }, // Browse all partner results
  { id: 'pair-code-management', icon: QrCode }    // Generate codes for new connections
];
```

#### Partner-Specific Compatibility Dashboard

```typescript
// Individual partner dashboard at /compatibility/:partnerId
interface PartnerCompatibilityDashboard {
  partnerId: string;
  compatibility: {
    overall_score: number;
    psychological_compatibility: number;
    spiritual_compatibility: number;
    lifestyle_compatibility: number;
    values_compatibility: number;
  };
  isolation: {
    private_chat: boolean;        // Isolated messaging per partner
    shared_goals: Goal[];         // Partner-specific goals and coaching
    privacy_settings: PartnerPrivacySettings;
  };
  analysis: {
    strengths: string[];
    growth_areas: string[];
    coaching_recommendations: string[];
  };
}
```

### 3. Progressive Enhancement System for Predictions

The system provides increasingly sophisticated analysis based on available data:

#### Enhancement Levels

**Level 1: Basic Profile (0-40% complete)**
```typescript
interface BasicCompatibilityFeatures {
  demographic_matching: boolean;
  basic_preferences: boolean;
  simple_compatibility_score: number; // 0-100
  limited_insights: string[];
}
```

**Level 2: Psychological Assessment Complete (40-70% complete)**
```typescript
interface PsychologicalCompatibilityFeatures extends BasicCompatibilityFeatures {
  personality_compatibility: number;
  communication_style_analysis: string[];
  conflict_resolution_insights: string[];
  attachment_style_compatibility: number;
}
```

**Level 3: Spiritual Insights Complete (70-90% complete)**
```typescript
interface SpiritualCompatibilityFeatures extends PsychologicalCompatibilityFeatures {
  astrology_compatibility: number;
  numerology_harmony_score: number;
  palmistry_personality_match: number;
  spiritual_values_alignment: number;
  karmic_connection_insights: string[];
}
```

**Level 4: Full Analysis Complete (90-100% complete)**
```typescript
interface ComprehensiveCompatibilityFeatures extends SpiritualCompatibilityFeatures {
  predictive_modeling: {
    relationship_success_probability: number;
    growth_trajectory_forecast: string[];
    challenge_prediction: string[];
    milestone_predictions: Prediction[];
  };
  coaching_optimization: {
    personalized_exercises: Exercise[];
    growth_path_recommendations: string[];
    success_indicators: Metric[];
  };
}
```

### 4. Privacy-First Multi-Partner Data Management

#### Data Isolation Architecture

```typescript
// Each partner relationship maintains isolated data stores
interface PartnerDataIsolation {
  relationship_id: string;
  partner_a_id: string;
  partner_b_id: string;

  isolated_data: {
    compatibility_analysis: CompatibilityResult;
    private_messaging: Message[];
    shared_goals: Goal[];
    coaching_sessions: Session[];
    predictions: Prediction[];
  };

  privacy_settings: {
    data_sharing_level: 'minimal' | 'standard' | 'comprehensive';
    cross_partner_visibility: boolean;
    anonymous_insights_sharing: boolean;
  };
}
```

#### Privacy Protection Mechanisms

**1. Data Compartmentalization**:
```sql
-- Each compatibility analysis is isolated by relationship
CREATE TABLE partner_compatibility_analyses (
  id UUID PRIMARY KEY,
  user_a_id UUID REFERENCES user_profiles(id),
  user_b_id UUID REFERENCES user_profiles(id),
  relationship_context_id UUID UNIQUE, -- Isolates this relationship
  compatibility_data JSONB,
  privacy_level TEXT DEFAULT 'standard',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security ensures users only see their own relationships
CREATE POLICY partner_compatibility_isolation ON partner_compatibility_analyses
  FOR ALL USING (user_a_id = auth.uid() OR user_b_id = auth.uid());
```

**2. Anonymous Insights Sharing**:
```typescript
interface AnonymousCompatibilityResult {
  anonymous_id: string;  // No actual user IDs
  overall_compatibility: number;
  insights: string[];
  demographic_summary: {
    age_range: string;        // "25-30 & 28-33"
    location_region: string;  // "San Francisco Bay Area"
  };
  privacy_level: 'anonymous' | 'limited_sharing' | 'open_connection';
}
```

**3. Granular Permission Control**:
```typescript
interface PartnerPrivacySettings {
  share_personal_analysis: boolean;
  share_spiritual_insights: boolean;
  allow_direct_messaging: boolean;
  visible_in_compatibility_gallery: boolean;
  cross_partner_reference: boolean; // Can this partner see you have others?
}
```

### 5. Technical Implementation of Partner-Specific Analysis Engines

#### Pair Code Management System

```typescript
// PairCodeManagementCenter handles secure partner connections
interface PairCode {
  id: string;
  code: string;
  created_at: string;
  expires_at: string;
  usage_limit: number;
  privacy_settings: {
    share_personal_info: boolean;
    share_spiritual_insights: boolean;
    allow_direct_message: boolean;
  };
}

class PairCodeManagementCenter {
  // Generate secure codes for partner connections
  async generatePairCode(userId: string, config: PairCodeConfig): Promise<PairCode>

  // Connect with partner using their code
  async connectWithPartner(userId: string, partnerCode: string): Promise<ConnectionResult>

  // Manage active partner connections
  async getActiveConnections(userId: string): Promise<PartnerConnection[]>
}
```

#### Multi-Partner Analysis Engine

```typescript
class MultiPartnerAnalysisEngine {
  // Generate compatibility analysis for specific partner pair
  async generatePartnerCompatibility(
    userId: string,
    partnerId: string
  ): Promise<CompatibilityAnalysis> {

    const userProfile = await this.getEnhancedUserProfile(userId);
    const partnerProfile = await this.getEnhancedUserProfile(partnerId);

    // Progressive enhancement based on data availability
    const enhancementLevel = this.determineEnhancementLevel(userProfile, partnerProfile);

    switch(enhancementLevel) {
      case 'comprehensive':
        return this.generateComprehensiveAnalysis(userProfile, partnerProfile);
      case 'spiritual':
        return this.generateSpiritualAnalysis(userProfile, partnerProfile);
      case 'psychological':
        return this.generatePsychologicalAnalysis(userProfile, partnerProfile);
      default:
        return this.generateBasicAnalysis(userProfile, partnerProfile);
    }
  }

  // Maintain isolation between different partner analyses
  async getIsolatedPartnerData(userId: string, partnerId: string): Promise<IsolatedPartnerData>
}
```

#### AI-Powered Enhancement Pipeline

```typescript
class CompatibilityEnhancementPipeline {
  // Astrology compatibility analysis
  async analyzeAstrologicalCompatibility(user1: AstroProfile, user2: AstroProfile): Promise<AstroCompatibility>

  // Numerology harmony calculation
  async calculateNumerologyHarmony(user1: NumeroProfile, user2: NumeroProfile): Promise<NumeroHarmony>

  // Palmistry personality matching
  async analyzePalmistryCompatibility(user1: PalmProfile, user2: PalmProfile): Promise<PalmCompatibility>

  // Composite spiritual compatibility score
  async generateSpiritualCompatibilityScore(
    astro: AstroCompatibility,
    numero: NumeroHarmony,
    palm: PalmCompatibility
  ): Promise<SpiritualCompatibilityScore>
}
```

### Architecture Benefits

1. **Scalability**: Each partner relationship is independently managed and can scale horizontally
2. **Privacy**: Complete data isolation ensures partner relationships don't cross-contaminate
3. **Flexibility**: Users can engage in different types of relationships (casual, serious, exploratory) with different privacy levels
4. **Progressive Enhancement**: Analysis quality improves as users complete more assessments and spiritual insights
5. **User Experience**: Seamless navigation between individual analysis and multiple partner contexts

### Integration Points

- **Authentication**: Leverages existing Supabase Auth with RLS for partner isolation
- **Database**: Extends existing schema with partner-specific tables and privacy controls
- **AI/ML**: Utilizes existing analysis engines with multi-partner context awareness
- **Real-time**: WebSocket connections maintain partner-specific channels for messaging and updates
- **Caching**: Redis stores partner-specific compatibility results for performance optimization

This multi-partner compatibility system represents a significant architectural advancement that maintains user privacy while providing comprehensive relationship analysis capabilities for multiple concurrent partnerships.

---

## Architecture Layers

### 1. Presentation Layer

**Technologies**: React, TypeScript, Tailwind CSS, Framer Motion

**Components**:
```typescript
// Component Structure
src/
├── components/           # Reusable UI components
│   ├── common/          # Shared components
│   ├── couples/         # Couple-specific components
│   ├── coach/           # Coach portal components
│   ├── assessment/      # Assessment system
│   └── spiritual/       # Spiritual insights
├── contexts/            # React contexts
├── hooks/              # Custom React hooks
├── lib/                # Business logic
├── types/              # TypeScript definitions
└── styles/             # Global styles
```

**Design Patterns**:
- Atomic Design methodology
- Container/Presentational components
- Custom hooks for business logic
- Context API for state management
- Lazy loading for performance

### 2. Application Layer

**Edge Functions Architecture**:

```typescript
// Edge Function Structure
supabase/functions/
├── therapy-portal-operations/    # Core operations
├── ai-insights/                  # AI processing
├── secure-operations/            # Admin operations
├── send-contact-email/           # Notifications
├── realtime-predictions/         # ML predictions
└── _shared/                      # Shared utilities
    ├── auth.ts
    ├── database.ts
    ├── monitoring.ts
    └── rate-limiting.ts
```

**Key Features**:
- Stateless function execution
- Automatic scaling
- Built-in authentication
- Rate limiting per function
- Monitoring and logging

### 3. Business Logic Layer

**Core Modules**:

```typescript
// lib/database.ts - Database operations
export class DatabaseOperations {
  // User Management
  async createUserProfile(data: UserProfile): Promise<User>
  async updateUserProfile(id: string, data: Partial<UserProfile>): Promise<User>
  
  // Couple Management
  async createCouple(userId: string): Promise<Couple>
  async joinCouple(pairCode: string, userId: string): Promise<CoupleMembers>
  
  // Assessment System
  async submitAssessment(data: AssessmentSubmission): Promise<Assessment>
  async calculateDomainScores(responses: Response[]): Promise<DomainScores>
  
  // AI Operations
  async generateCoachingPlan(coupleId: string): Promise<CoachingPlan>
  async predictRelationshipHealth(data: PredictionInput): Promise<Prediction>
}
```

### 4. Data Access Layer

**Repository Pattern**:

```typescript
// Repository Interface
interface IRepository<T> {
  find(id: string): Promise<T | null>
  findAll(filter?: Filter): Promise<T[]>
  create(data: Partial<T>): Promise<T>
  update(id: string, data: Partial<T>): Promise<T>
  delete(id: string): Promise<boolean>
}

// Implementation Example
class CoupleRepository implements IRepository<Couple> {
  async find(id: string): Promise<Couple | null> {
    return await supabase
      .from('couples')
      .select('*, couple_members(*)')
      .eq('id', id)
      .single()
  }
}
```

---

## Database Design

### Schema Overview

**Core Tables** (169 total + Multi-Partner Extensions):

```sql
-- User Management
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  user_type user_type_enum,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Couple Management
CREATE TABLE couples (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pair_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  status couple_status DEFAULT 'active'
);

CREATE TABLE couple_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  user_id UUID REFERENCES user_profiles(id),
  label member_label CHECK (label IN ('A', 'B')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(couple_id, user_id),
  UNIQUE(couple_id, label)
);

-- Assessment System
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  version TEXT DEFAULT '1.0',
  questions JSONB NOT NULL,
  domains TEXT[] NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI/ML Tables
CREATE TABLE personal_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id),
  prediction_type TEXT NOT NULL,
  prediction_data JSONB NOT NULL,
  confidence_score DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE relationship_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  couple_id UUID REFERENCES couples(id),
  prediction_type TEXT NOT NULL,
  prediction_data JSONB NOT NULL,
  compatibility_areas JSONB[],
  growth_areas JSONB[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Multi-Partner System Extensions

-- Individual User Profiles (extends existing user management)
CREATE TABLE individual_user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) UNIQUE,
  display_name TEXT,
  bio TEXT,
  birth_date DATE,
  matchmaking_status TEXT DEFAULT 'available' CHECK (matchmaking_status IN ('available', 'busy', 'paused', 'inactive', 'in_relationship')),
  relationship_status TEXT DEFAULT 'single',
  looking_for TEXT DEFAULT 'long_term',
  profile_completeness_score INTEGER DEFAULT 0,
  profile_completion_steps JSONB DEFAULT '{}',

  -- Analysis completion tracking
  psychological_assessment_completed BOOLEAN DEFAULT FALSE,
  palmistry_analysis_completed BOOLEAN DEFAULT FALSE,
  astrology_analysis_completed BOOLEAN DEFAULT FALSE,
  numerology_analysis_completed BOOLEAN DEFAULT FALSE,
  handwriting_analysis_completed BOOLEAN DEFAULT FALSE,
  analysis_completion_status JSONB DEFAULT '{}',

  -- Preferences and settings
  spiritual_insights_preferences JSONB DEFAULT '{}',
  coaching_preferences JSONB DEFAULT '{}',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual Matchmaking Preferences
CREATE TABLE individual_matchmaking_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) UNIQUE,

  -- Basic preferences
  age_range_min INTEGER,
  age_range_max INTEGER,
  location_preferences JSONB,
  distance_radius_km INTEGER,

  -- Relationship preferences
  relationship_type_preferences TEXT[],
  commitment_level_preference TEXT,
  family_planning_preferences JSONB,

  -- Spiritual/Cultural preferences
  spiritual_importance_level INTEGER, -- 1-10 scale
  cultural_background_preferences TEXT[],
  religious_preferences JSONB,

  -- Lifestyle preferences
  lifestyle_compatibility_factors JSONB,
  deal_breakers TEXT[],

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual Privacy Settings
CREATE TABLE individual_privacy_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) UNIQUE,

  -- Profile visibility
  discoverable_in_search BOOLEAN DEFAULT TRUE,
  profile_visibility_level TEXT DEFAULT 'standard',

  -- Data sharing preferences
  psychological_data_sharing TEXT DEFAULT 'compatible_matches',
  spiritual_data_sharing TEXT DEFAULT 'compatible_matches',
  personal_info_sharing_level TEXT DEFAULT 'basic',

  -- Communication preferences
  allow_direct_messages BOOLEAN DEFAULT TRUE,
  message_filtering_enabled BOOLEAN DEFAULT TRUE,

  -- Analytics and insights
  allow_anonymous_insights_contribution BOOLEAN DEFAULT TRUE,
  cross_partner_analytics_visible BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Partner Connection Management (Pair Codes)
CREATE TABLE partner_pair_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id),
  code TEXT UNIQUE NOT NULL,
  code_type TEXT DEFAULT 'general',

  -- Code lifecycle
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,

  -- Usage tracking
  usage_count INTEGER DEFAULT 0,
  usage_limit INTEGER DEFAULT 1,

  -- Privacy and sharing settings
  metadata JSONB DEFAULT '{}',

  CONSTRAINT valid_expiry CHECK (expires_at > created_at)
);

-- Partner Connections (replaces traditional couples for multi-partner)
CREATE TABLE partner_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id TEXT UNIQUE NOT NULL, -- Human-readable connection identifier

  -- Partner identification
  user_a_id UUID REFERENCES user_profiles(id),
  user_b_id UUID REFERENCES user_profiles(id),

  -- Connection metadata
  connection_type TEXT DEFAULT 'compatibility_analysis',
  status TEXT DEFAULT 'active' CHECK (status IN ('pending', 'active', 'paused', 'archived')),

  -- Privacy and permissions per connection
  privacy_settings JSONB DEFAULT '{}',
  shared_permissions JSONB DEFAULT '{}',

  -- Connection lifecycle
  connected_at TIMESTAMPTZ DEFAULT NOW(),
  last_interaction_at TIMESTAMPTZ DEFAULT NOW(),

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Ensure unique pair connections (bidirectional)
  CONSTRAINT unique_partner_pair UNIQUE (user_a_id, user_b_id),
  CONSTRAINT no_self_connection CHECK (user_a_id != user_b_id)
);

-- Partner-Specific Compatibility Analyses
CREATE TABLE partner_compatibility_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id UUID REFERENCES partner_connections(id),
  user_a_id UUID REFERENCES user_profiles(id),
  user_b_id UUID REFERENCES user_profiles(id),

  -- Compatibility scores (0-100 scale)
  overall_compatibility DECIMAL(5,2),
  psychological_compatibility DECIMAL(5,2),
  spiritual_compatibility DECIMAL(5,2),
  lifestyle_compatibility DECIMAL(5,2),
  values_compatibility DECIMAL(5,2),

  -- Analysis breakdown
  compatibility_insights JSONB,
  shared_strengths TEXT[],
  complementary_areas TEXT[],
  growth_opportunities TEXT[],
  compatibility_highlights TEXT[],

  -- Spiritual insights breakdown
  spiritual_analysis JSONB DEFAULT '{}',

  -- Recommendations and coaching
  recommended_focus_areas TEXT[],
  coaching_plan_summary TEXT,
  estimated_progress_timeline TEXT,

  -- Analysis metadata
  analysis_confidence_score DECIMAL(3,2),
  data_sources_used TEXT[],
  enhancement_level TEXT DEFAULT 'basic',

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Partner-Specific Messaging (isolated per partnership)
CREATE TABLE partner_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id UUID REFERENCES partner_connections(id),
  from_user_id UUID REFERENCES user_profiles(id),
  to_user_id UUID REFERENCES user_profiles(id),

  -- Message content
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text',

  -- Message metadata
  read_at TIMESTAMPTZ,
  is_encrypted BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Partner-Specific Goals and Coaching
CREATE TABLE partner_coaching_goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id UUID REFERENCES partner_connections(id),

  -- Goal details
  title TEXT NOT NULL,
  description TEXT,
  goal_type TEXT,
  priority TEXT DEFAULT 'medium',

  -- Goal progress
  status TEXT DEFAULT 'active',
  progress_percentage INTEGER DEFAULT 0,

  -- Assignments
  assigned_to_user_id UUID REFERENCES user_profiles(id),
  due_date TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual Readiness Indicators
CREATE TABLE individual_readiness_indicators (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) UNIQUE,

  -- Readiness scores (0-1 scale)
  overall_readiness_score DECIMAL(3,2),
  emotional_healing_score DECIMAL(3,2),
  communication_skills_score DECIMAL(3,2),
  self_awareness_score DECIMAL(3,2),
  commitment_readiness_score DECIMAL(3,2),

  -- Supporting data
  assessment_data JSONB,
  growth_areas TEXT[],
  strengths TEXT[],

  -- Lifecycle
  calculated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual Spiritual Summary
CREATE TABLE individual_spiritual_summaries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES user_profiles(id) UNIQUE,

  -- Analysis completion tracking
  total_insights INTEGER DEFAULT 0,
  has_astrology BOOLEAN DEFAULT FALSE,
  has_palmistry BOOLEAN DEFAULT FALSE,
  has_numerology BOOLEAN DEFAULT FALSE,
  has_handwriting_analysis BOOLEAN DEFAULT FALSE,

  -- Summary insights
  dominant_traits TEXT[],
  spiritual_strengths TEXT[],
  growth_opportunities TEXT[],
  compatibility_factors JSONB,

  -- Metadata
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  completeness_score INTEGER DEFAULT 0
);

-- Anonymous Compatibility Gallery (for public insights)
CREATE TABLE anonymous_compatibility_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  anonymous_id TEXT UNIQUE NOT NULL, -- No reference to actual users

  -- Compatibility data (anonymized)
  overall_compatibility DECIMAL(5,2),
  psychological_compatibility DECIMAL(5,2),
  spiritual_compatibility DECIMAL(5,2),
  lifestyle_compatibility DECIMAL(5,2),
  values_compatibility DECIMAL(5,2),

  -- Insights (anonymized)
  shared_strengths TEXT[],
  complementary_areas TEXT[],
  growth_opportunities TEXT[],
  compatibility_highlights TEXT[],

  -- Anonymous demographic data
  demographic_summary JSONB,

  -- Connection opportunity
  connection_available BOOLEAN DEFAULT FALSE,
  privacy_level TEXT DEFAULT 'anonymous',

  -- Metadata
  assessment_completed_date TIMESTAMPTZ,
  analysis_confidence_score DECIMAL(3,2),
  total_assessment_questions INTEGER,
  spiritual_modalities_count INTEGER,

  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Indexing Strategy

```sql
-- Performance indexes (existing)
CREATE INDEX idx_couple_members_user ON couple_members(user_id);
CREATE INDEX idx_assessments_couple ON assessment_submissions(couple_id);
CREATE INDEX idx_predictions_couple ON relationship_predictions(couple_id);
CREATE INDEX idx_messages_couple ON partner_messages(couple_id);

-- Multi-Partner System Indexes
CREATE INDEX idx_individual_profiles_user ON individual_user_profiles(user_id);
CREATE INDEX idx_individual_preferences_user ON individual_matchmaking_preferences(user_id);
CREATE INDEX idx_individual_privacy_user ON individual_privacy_settings(user_id);

-- Partner connection indexes
CREATE INDEX idx_partner_connections_user_a ON partner_connections(user_a_id);
CREATE INDEX idx_partner_connections_user_b ON partner_connections(user_b_id);
CREATE INDEX idx_partner_connections_status ON partner_connections(status);
CREATE INDEX idx_partner_connections_type ON partner_connections(connection_type);

-- Compatibility analysis indexes
CREATE INDEX idx_compatibility_connection ON partner_compatibility_analyses(connection_id);
CREATE INDEX idx_compatibility_users ON partner_compatibility_analyses(user_a_id, user_b_id);
CREATE INDEX idx_compatibility_score ON partner_compatibility_analyses(overall_compatibility);
CREATE INDEX idx_compatibility_enhancement ON partner_compatibility_analyses(enhancement_level);

-- Partner messaging indexes
CREATE INDEX idx_partner_messages_connection ON partner_messages(connection_id);
CREATE INDEX idx_partner_messages_from ON partner_messages(from_user_id);
CREATE INDEX idx_partner_messages_to ON partner_messages(to_user_id);
CREATE INDEX idx_partner_messages_created ON partner_messages(created_at);

-- Pair code management indexes
CREATE INDEX idx_pair_codes_user ON partner_pair_codes(user_id);
CREATE INDEX idx_pair_codes_active ON partner_pair_codes(is_active);
CREATE INDEX idx_pair_codes_expires ON partner_pair_codes(expires_at);

-- Readiness and spiritual summary indexes
CREATE INDEX idx_readiness_user ON individual_readiness_indicators(user_id);
CREATE INDEX idx_spiritual_summary_user ON individual_spiritual_summaries(user_id);

-- Anonymous gallery indexes for performance
CREATE INDEX idx_anonymous_compatibility ON anonymous_compatibility_results(overall_compatibility);
CREATE INDEX idx_anonymous_connection_available ON anonymous_compatibility_results(connection_available);
CREATE INDEX idx_anonymous_privacy_level ON anonymous_compatibility_results(privacy_level);

-- Full-text search indexes
CREATE INDEX idx_messages_content ON partner_messages USING gin(to_tsvector('english', content));
CREATE INDEX idx_compatibility_insights ON partner_compatibility_analyses USING gin(compatibility_insights);

-- JSONB indexes for complex queries
CREATE INDEX idx_prediction_data ON personal_predictions USING gin(prediction_data);
CREATE INDEX idx_individual_completion_steps ON individual_user_profiles USING gin(profile_completion_steps);
CREATE INDEX idx_spiritual_preferences ON individual_user_profiles USING gin(spiritual_insights_preferences);
CREATE INDEX idx_matchmaking_preferences ON individual_matchmaking_preferences USING gin(lifestyle_compatibility_factors);
CREATE INDEX idx_partner_privacy_settings ON partner_connections USING gin(privacy_settings);
```

### Row Level Security (RLS)

```sql
-- User can only see their own data (existing)
CREATE POLICY user_profile_policy ON user_profiles
  FOR ALL USING (auth.uid() = id);

-- Couple members can see their couple's data (existing)
CREATE POLICY couple_data_policy ON couples
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM couple_members
      WHERE couple_id = couples.id
      AND user_id = auth.uid()
    )
  );

-- Coaches can see assigned couples (existing)
CREATE POLICY coach_access_policy ON couples
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM coach_assignments
      WHERE couple_id = couples.id
      AND coach_id = auth.uid()
      AND is_active = true
    )
  );

-- Multi-Partner System RLS Policies

-- Individual user profiles - users can only access their own profile
CREATE POLICY individual_profile_policy ON individual_user_profiles
  FOR ALL USING (user_id = auth.uid());

-- Individual matchmaking preferences - users can only access their own preferences
CREATE POLICY individual_preferences_policy ON individual_matchmaking_preferences
  FOR ALL USING (user_id = auth.uid());

-- Individual privacy settings - users can only access their own privacy settings
CREATE POLICY individual_privacy_policy ON individual_privacy_settings
  FOR ALL USING (user_id = auth.uid());

-- Partner pair codes - users can only see their own codes
CREATE POLICY pair_codes_policy ON partner_pair_codes
  FOR ALL USING (user_id = auth.uid());

-- Partner connections - users can only see connections they're part of
CREATE POLICY partner_connections_policy ON partner_connections
  FOR ALL USING (user_a_id = auth.uid() OR user_b_id = auth.uid());

-- Partner compatibility analyses - users can only see analyses they're part of
CREATE POLICY partner_compatibility_policy ON partner_compatibility_analyses
  FOR ALL USING (user_a_id = auth.uid() OR user_b_id = auth.uid());

-- Partner messages - users can only see messages they sent or received
CREATE POLICY partner_messages_policy ON partner_messages
  FOR SELECT USING (from_user_id = auth.uid() OR to_user_id = auth.uid());

CREATE POLICY partner_messages_insert_policy ON partner_messages
  FOR INSERT WITH CHECK (from_user_id = auth.uid());

CREATE POLICY partner_messages_update_policy ON partner_messages
  FOR UPDATE USING (to_user_id = auth.uid()); -- Only allow marking as read

-- Partner coaching goals - users can only see goals for their connections
CREATE POLICY partner_coaching_goals_policy ON partner_coaching_goals
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM partner_connections
      WHERE id = connection_id
      AND (user_a_id = auth.uid() OR user_b_id = auth.uid())
    )
  );

-- Individual readiness indicators - users can only see their own indicators
CREATE POLICY individual_readiness_policy ON individual_readiness_indicators
  FOR ALL USING (user_id = auth.uid());

-- Individual spiritual summaries - users can only see their own summaries
CREATE POLICY individual_spiritual_policy ON individual_spiritual_summaries
  FOR ALL USING (user_id = auth.uid());

-- Anonymous compatibility results - public read access for browsing
CREATE POLICY anonymous_compatibility_policy ON anonymous_compatibility_results
  FOR SELECT USING (true); -- Public read access for gallery browsing

-- Admin policies for monitoring and support
CREATE POLICY admin_access_individual_profiles ON individual_user_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND role = 'admin'
    )
  );

CREATE POLICY admin_access_partner_connections ON partner_connections
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid()
      AND role = 'admin'
    )
  );

-- Coach access policies for assigned individual users
CREATE POLICY coach_access_individual_profiles ON individual_user_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM coach_assignments ca
      JOIN user_profiles up ON up.id = auth.uid()
      WHERE ca.coach_id = auth.uid()
      AND ca.user_id = individual_user_profiles.user_id
      AND ca.is_active = true
      AND up.role = 'coach'
    )
  );

-- Privacy-aware policies for compatibility gallery
CREATE POLICY compatibility_gallery_privacy ON partner_compatibility_analyses
  FOR SELECT USING (
    -- Users can see their own analyses
    (user_a_id = auth.uid() OR user_b_id = auth.uid())
    OR
    -- Or if both users have opted into public sharing
    EXISTS (
      SELECT 1 FROM individual_privacy_settings ips_a
      JOIN individual_privacy_settings ips_b ON true
      WHERE ips_a.user_id = user_a_id
      AND ips_b.user_id = user_b_id
      AND ips_a.allow_anonymous_insights_contribution = true
      AND ips_b.allow_anonymous_insights_contribution = true
    )
  );

-- Enable RLS on all multi-partner tables
ALTER TABLE individual_user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE individual_matchmaking_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE individual_privacy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_pair_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_compatibility_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE partner_coaching_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE individual_readiness_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE individual_spiritual_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE anonymous_compatibility_results ENABLE ROW LEVEL SECURITY;
```

---

## API Architecture

### REST API Design

**Endpoint Structure**:

```
/api/v1/
├── /auth
│   ├── POST   /register
│   ├── POST   /login
│   ├── POST   /logout
│   └── POST   /refresh
├── /users
│   ├── GET    /profile
│   ├── PUT    /profile
│   └── DELETE /account
├── /couples
│   ├── POST   /create
│   ├── POST   /join
│   ├── GET    /dashboard
│   └── PUT    /settings
├── /individual
│   ├── GET    /profile
│   ├── PUT    /profile
│   ├── GET    /dashboard
│   ├── GET    /preferences
│   ├── PUT    /preferences
│   ├── GET    /privacy-settings
│   ├── PUT    /privacy-settings
│   └── GET    /readiness-indicators
├── /partners
│   ├── POST   /pair-codes
│   ├── GET    /pair-codes
│   ├── DELETE /pair-codes/:id
│   ├── POST   /connect
│   ├── GET    /connections
│   ├── GET    /connections/:id
│   ├── PUT    /connections/:id
│   └── DELETE /connections/:id
├── /compatibility
│   ├── POST   /analyze/:partnerId
│   ├── GET    /analysis/:partnerId
│   ├── GET    /gallery
│   ├── GET    /gallery/anonymous
│   └── GET    /comparison/:partnerId
├── /messaging
│   ├── GET    /conversations
│   ├── GET    /conversations/:partnerId
│   ├── POST   /conversations/:partnerId/messages
│   ├── PUT    /messages/:id/read
│   └── DELETE /messages/:id
├── /spiritual
│   ├── POST   /astrology
│   ├── POST   /palmistry
│   ├── POST   /numerology
│   ├── POST   /handwriting
│   ├── GET    /summary
│   └── GET    /insights/:type
├── /assessments
│   ├── GET    /questions
│   ├── POST   /submit
│   ├── GET    /results
│   └── GET    /history
├── /predictions
│   ├── POST   /generate
│   ├── GET    /personal
│   ├── GET    /relationship/:partnerId
│   └── GET    /timeline
├── /coaching
│   ├── GET    /goals
│   ├── POST   /goals
│   ├── GET    /goals/:partnerId
│   ├── PUT    /goals/:id
│   └── DELETE /goals/:id
└── /coaches
    ├── GET    /clients
    ├── POST   /sessions
    └── GET    /analytics
```

### GraphQL Schema

```graphql
type User {
  id: ID!
  email: String!
  profile: UserProfile!
  individualProfile: IndividualProfile
  couple: Couple
  partnerConnections: [PartnerConnection!]!
  predictions: [PersonalPrediction!]!
}

type IndividualProfile {
  id: ID!
  userId: ID!
  displayName: String
  bio: String
  birthDate: Date
  matchmakingStatus: MatchmakingStatus!
  relationshipStatus: RelationshipStatus!
  profileCompletenessScore: Int!
  analysisCompletionStatus: AnalysisCompletion!
  preferences: MatchmakingPreferences
  privacySettings: PrivacySettings
  readinessIndicators: ReadinessIndicators
  spiritualSummary: SpiritualSummary
}

type PartnerConnection {
  id: ID!
  connectionId: String!
  partnerId: ID!
  partnerProfile: IndividualProfile!
  connectionType: ConnectionType!
  status: ConnectionStatus!
  privacySettings: ConnectionPrivacySettings!
  connectedAt: DateTime!
  lastInteractionAt: DateTime!
  compatibilityAnalysis: CompatibilityAnalysis
  messages: [PartnerMessage!]!
  coachingGoals: [CoachingGoal!]!
}

type CompatibilityAnalysis {
  id: ID!
  overallCompatibility: Float!
  psychologicalCompatibility: Float!
  spiritualCompatibility: Float!
  lifestyleCompatibility: Float!
  valuesCompatibility: Float!
  compatibilityInsights: JSON!
  sharedStrengths: [String!]!
  complementaryAreas: [String!]!
  growthOpportunities: [String!]!
  recommendedFocusAreas: [String!]!
  enhancementLevel: EnhancementLevel!
  analysisConfidenceScore: Float!
}

type PairCode {
  id: ID!
  code: String!
  codeType: CodeType!
  createdAt: DateTime!
  expiresAt: DateTime
  isActive: Boolean!
  usageCount: Int!
  usageLimit: Int!
  privacySettings: PairCodePrivacySettings!
}

type PartnerMessage {
  id: ID!
  fromUserId: ID!
  toUserId: ID!
  content: String!
  messageType: MessageType!
  readAt: DateTime
  createdAt: DateTime!
}

type AnonymousCompatibilityResult {
  id: ID!
  anonymousId: String!
  overallCompatibility: Float!
  psychologicalCompatibility: Float!
  spiritualCompatibility: Float!
  lifestyleCompatibility: Float!
  valuesCompatibility: Float!
  sharedStrengths: [String!]!
  complementaryAreas: [String!]!
  demographicSummary: DemographicSummary!
  connectionAvailable: Boolean!
  privacyLevel: PrivacyLevel!
}

type Couple {
  id: ID!
  pairCode: String!
  members: [CoupleMembers!]!
  assessments: [Assessment!]!
  predictions: [RelationshipPrediction!]!
  coachingSessions: [Session!]!
}

enum MatchmakingStatus {
  AVAILABLE
  BUSY
  PAUSED
  INACTIVE
  IN_RELATIONSHIP
}

enum ConnectionType {
  COMPATIBILITY_ANALYSIS
  CASUAL_DATING
  SERIOUS_RELATIONSHIP
  FRIENDSHIP
}

enum ConnectionStatus {
  PENDING
  ACTIVE
  PAUSED
  ARCHIVED
}

enum EnhancementLevel {
  BASIC
  PSYCHOLOGICAL
  SPIRITUAL
  COMPREHENSIVE
}

enum PrivacyLevel {
  ANONYMOUS
  LIMITED_SHARING
  OPEN_CONNECTION
}

type Query {
  me: User!

  # Individual profile queries
  individualProfile: IndividualProfile
  matchmakingPreferences: MatchmakingPreferences
  privacySettings: PrivacySettings
  readinessIndicators: ReadinessIndicators
  spiritualSummary: SpiritualSummary

  # Partner management queries
  pairCodes: [PairCode!]!
  partnerConnections: [PartnerConnection!]!
  partnerConnection(partnerId: ID!): PartnerConnection

  # Compatibility queries
  compatibilityAnalysis(partnerId: ID!): CompatibilityAnalysis
  compatibilityGallery(filters: GalleryFilters): [AnonymousCompatibilityResult!]!

  # Messaging queries
  partnerMessages(partnerId: ID!, limit: Int, offset: Int): [PartnerMessage!]!

  # Traditional couple queries
  couple(id: ID!): Couple
  assessment(id: ID!): Assessment
  predictions(type: PredictionType): [Prediction!]!
}

type Mutation {
  # Individual profile mutations
  updateIndividualProfile(input: IndividualProfileInput!): IndividualProfile!
  updateMatchmakingPreferences(input: MatchmakingPreferencesInput!): MatchmakingPreferences!
  updatePrivacySettings(input: PrivacySettingsInput!): PrivacySettings!

  # Partner management mutations
  generatePairCode(input: PairCodeInput!): PairCode!
  connectWithPartner(pairCode: String!): PartnerConnection!
  updatePartnerConnection(partnerId: ID!, input: ConnectionUpdateInput!): PartnerConnection!
  deletePartnerConnection(partnerId: ID!): Boolean!

  # Compatibility mutations
  generateCompatibilityAnalysis(partnerId: ID!): CompatibilityAnalysis!

  # Messaging mutations
  sendPartnerMessage(partnerId: ID!, content: String!, messageType: MessageType): PartnerMessage!
  markMessageAsRead(messageId: ID!): PartnerMessage!

  # Spiritual analysis mutations
  submitAstrologyData(input: AstrologyInput!): SpiritualAnalysisResult!
  submitPalmistryData(input: PalmistryInput!): SpiritualAnalysisResult!
  submitNumerologyData(input: NumerologyInput!): SpiritualAnalysisResult!
  submitHandwritingData(input: HandwritingInput!): SpiritualAnalysisResult!

  # Traditional couple mutations
  createCouple: Couple!
  joinCouple(pairCode: String!): Couple!
  submitAssessment(input: AssessmentInput!): Assessment!
  generatePrediction(type: PredictionType!): Prediction!
}

type Subscription {
  # Partner-specific subscriptions
  partnerMessageReceived(partnerId: ID!): PartnerMessage!
  compatibilityAnalysisUpdated(partnerId: ID!): CompatibilityAnalysis!
  partnerConnectionStatusChanged(partnerId: ID!): PartnerConnection!

  # Individual subscriptions
  spiritualAnalysisCompleted: SpiritualAnalysisResult!
  personalPredictionGenerated: PersonalPrediction!

  # Traditional couple subscriptions
  messageReceived(coupleId: ID!): Message!
  sessionStarted(coupleId: ID!): Session!
  predictionGenerated(userId: ID!): Prediction!
}
```

### Real-time Communication

**WebSocket Events**:

```typescript
// WebSocket Event Types
enum WSEventType {
  // Connection
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',

  // Traditional couple messaging
  MESSAGE_SEND = 'message:send',
  MESSAGE_RECEIVE = 'message:receive',
  MESSAGE_TYPING = 'message:typing',

  // Partner-specific messaging
  PARTNER_MESSAGE_SEND = 'partner:message:send',
  PARTNER_MESSAGE_RECEIVE = 'partner:message:receive',
  PARTNER_MESSAGE_TYPING = 'partner:message:typing',
  PARTNER_MESSAGE_READ = 'partner:message:read',

  // Partner connection events
  PARTNER_CONNECTION_REQUEST = 'partner:connection:request',
  PARTNER_CONNECTION_ACCEPTED = 'partner:connection:accepted',
  PARTNER_CONNECTION_STATUS_CHANGE = 'partner:connection:status_change',
  PARTNER_CONNECTION_ARCHIVE = 'partner:connection:archive',

  // Compatibility analysis events
  COMPATIBILITY_ANALYSIS_START = 'compatibility:analysis:start',
  COMPATIBILITY_ANALYSIS_PROGRESS = 'compatibility:analysis:progress',
  COMPATIBILITY_ANALYSIS_COMPLETE = 'compatibility:analysis:complete',
  COMPATIBILITY_ANALYSIS_ERROR = 'compatibility:analysis:error',

  // Spiritual analysis events
  SPIRITUAL_ANALYSIS_START = 'spiritual:analysis:start',
  SPIRITUAL_ANALYSIS_PROGRESS = 'spiritual:analysis:progress',
  SPIRITUAL_ANALYSIS_COMPLETE = 'spiritual:analysis:complete',
  SPIRITUAL_ANALYSIS_ERROR = 'spiritual:analysis:error',

  // Traditional couple sessions
  SESSION_START = 'session:start',
  SESSION_END = 'session:end',
  SESSION_UPDATE = 'session:update',

  // Predictions
  PREDICTION_START = 'prediction:start',
  PREDICTION_COMPLETE = 'prediction:complete',
  PREDICTION_ERROR = 'prediction:error',

  // Personal predictions
  PERSONAL_PREDICTION_GENERATED = 'personal:prediction:generated',
  RELATIONSHIP_PREDICTION_GENERATED = 'relationship:prediction:generated'
}

// Multi-Partner WebSocket Handler
class MultiPartnerWebSocketHandler {
  handleConnection(socket: Socket) {
    // Traditional couple messaging
    socket.on(WSEventType.MESSAGE_SEND, async (data) => {
      const message = await this.saveMessage(data);
      socket.to(data.roomId).emit(WSEventType.MESSAGE_RECEIVE, message);
    });

    // Partner-specific messaging
    socket.on(WSEventType.PARTNER_MESSAGE_SEND, async (data: PartnerMessageData) => {
      const { partnerId, content, messageType } = data;

      // Validate partner connection exists and is active
      const connection = await this.validatePartnerConnection(socket.userId, partnerId);
      if (!connection) {
        socket.emit(WSEventType.PARTNER_MESSAGE_ERROR, { error: 'Invalid partner connection' });
        return;
      }

      const message = await this.savePartnerMessage({
        connectionId: connection.id,
        fromUserId: socket.userId,
        toUserId: partnerId,
        content,
        messageType
      });

      // Send to partner's room
      const partnerRoomId = `user:${partnerId}`;
      socket.to(partnerRoomId).emit(WSEventType.PARTNER_MESSAGE_RECEIVE, {
        ...message,
        partnerId: socket.userId
      });
    });

    // Partner connection events
    socket.on(WSEventType.PARTNER_CONNECTION_REQUEST, async (data: ConnectionRequestData) => {
      const { pairCode } = data;

      try {
        const connection = await this.createPartnerConnection(socket.userId, pairCode);
        const partnerRoomId = `user:${connection.partnerId}`;

        socket.emit(WSEventType.PARTNER_CONNECTION_ACCEPTED, connection);
        socket.to(partnerRoomId).emit(WSEventType.PARTNER_CONNECTION_REQUEST, {
          connection,
          fromUserId: socket.userId
        });
      } catch (error) {
        socket.emit(WSEventType.PARTNER_CONNECTION_ERROR, { error: error.message });
      }
    });

    // Compatibility analysis events
    socket.on(WSEventType.COMPATIBILITY_ANALYSIS_START, async (data: AnalysisRequestData) => {
      const { partnerId } = data;

      try {
        const analysisId = await this.startCompatibilityAnalysis(socket.userId, partnerId);
        const partnerRoomId = `user:${partnerId}`;

        socket.emit(WSEventType.COMPATIBILITY_ANALYSIS_START, { analysisId, partnerId });
        socket.to(partnerRoomId).emit(WSEventType.COMPATIBILITY_ANALYSIS_START, {
          analysisId,
          partnerId: socket.userId
        });

        // Start background analysis process
        this.processCompatibilityAnalysis(analysisId, socket.userId, partnerId);
      } catch (error) {
        socket.emit(WSEventType.COMPATIBILITY_ANALYSIS_ERROR, { error: error.message });
      }
    });

    // Spiritual analysis events
    socket.on(WSEventType.SPIRITUAL_ANALYSIS_START, async (data: SpiritualAnalysisData) => {
      try {
        const analysisId = await this.startSpiritualAnalysis(socket.userId, data);
        socket.emit(WSEventType.SPIRITUAL_ANALYSIS_START, { analysisId, type: data.analysisType });

        // Start background analysis process
        this.processSpiritualAnalysis(analysisId, socket.userId, data);
      } catch (error) {
        socket.emit(WSEventType.SPIRITUAL_ANALYSIS_ERROR, { error: error.message });
      }
    });
  }

  // Partner-specific room management
  private getPartnerRoomId(userId: string, partnerId: string): string {
    // Create consistent room ID for partner pair
    const sortedIds = [userId, partnerId].sort();
    return `partner:${sortedIds[0]}:${sortedIds[1]}`;
  }

  // Background analysis processing
  private async processCompatibilityAnalysis(analysisId: string, userId: string, partnerId: string) {
    try {
      const userRoomId = `user:${userId}`;
      const partnerRoomId = `user:${partnerId}`;

      // Emit progress updates
      this.io.to(userRoomId).emit(WSEventType.COMPATIBILITY_ANALYSIS_PROGRESS, {
        analysisId,
        progress: 25,
        stage: 'psychological_analysis'
      });

      this.io.to(partnerRoomId).emit(WSEventType.COMPATIBILITY_ANALYSIS_PROGRESS, {
        analysisId,
        progress: 25,
        stage: 'psychological_analysis'
      });

      // Complete analysis (simplified)
      const result = await this.completeCompatibilityAnalysis(analysisId);

      this.io.to(userRoomId).emit(WSEventType.COMPATIBILITY_ANALYSIS_COMPLETE, {
        analysisId,
        result,
        partnerId
      });

      this.io.to(partnerRoomId).emit(WSEventType.COMPATIBILITY_ANALYSIS_COMPLETE, {
        analysisId,
        result,
        partnerId: userId
      });
    } catch (error) {
      const userRoomId = `user:${userId}`;
      const partnerRoomId = `user:${partnerId}`;

      this.io.to(userRoomId).emit(WSEventType.COMPATIBILITY_ANALYSIS_ERROR, {
        analysisId,
        error: error.message
      });

      this.io.to(partnerRoomId).emit(WSEventType.COMPATIBILITY_ANALYSIS_ERROR, {
        analysisId,
        error: error.message
      });
    }
  }
}

// Partner-specific room joining
interface PartnerRoom {
  userId: string;
  partnerId: string;
  connectionId: string;
  privacyLevel: 'standard' | 'enhanced' | 'minimal';
}

class PartnerRoomManager {
  joinPartnerRoom(socket: Socket, partnerId: string, connectionId: string) {
    const roomId = this.getPartnerRoomId(socket.userId, partnerId);
    socket.join(roomId);

    // Set room metadata for privacy enforcement
    socket.data.partnerRooms = socket.data.partnerRooms || new Map();
    socket.data.partnerRooms.set(partnerId, {
      roomId,
      connectionId,
      joinedAt: new Date()
    });
  }

  leavePartnerRoom(socket: Socket, partnerId: string) {
    const roomId = this.getPartnerRoomId(socket.userId, partnerId);
    socket.leave(roomId);

    if (socket.data.partnerRooms) {
      socket.data.partnerRooms.delete(partnerId);
    }
  }
}
```

---

## Security Architecture

### Authentication & Authorization

**Multi-Factor Authentication**:

```typescript
// MFA Implementation
class MFAService {
  async generateTOTP(userId: string): Promise<string> {
    const secret = authenticator.generateSecret();
    await this.saveSecret(userId, secret);
    return authenticator.keyuri(userId, 'HeartConnect', secret);
  }
  
  async verifyTOTP(userId: string, token: string): Promise<boolean> {
    const secret = await this.getSecret(userId);
    return authenticator.verify({ token, secret });
  }
}
```

**Role-Based Access Control**:

```typescript
// RBAC Implementation
enum Role {
  USER = 'user',
  COUPLE = 'couple',
  COACH = 'coach',
  ADMIN = 'admin'
}

const permissions = {
  [Role.USER]: ['read:own_profile', 'update:own_profile'],
  [Role.COUPLE]: ['read:couple_data', 'update:couple_data'],
  [Role.COACH]: ['read:client_data', 'create:sessions'],
  [Role.ADMIN]: ['read:all', 'update:all', 'delete:all']
};

function authorize(role: Role, action: string): boolean {
  return permissions[role]?.includes(action) || false;
}
```

### Data Encryption

**Encryption Strategy**:

```typescript
// Field-level encryption for sensitive data
class EncryptionService {
  private algorithm = 'aes-256-gcm';
  
  async encrypt(data: string): Promise<EncryptedData> {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    const encrypted = Buffer.concat([
      cipher.update(data, 'utf8'),
      cipher.final()
    ]);
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted: encrypted.toString('base64'),
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64')
    };
  }
  
  async decrypt(encryptedData: EncryptedData): Promise<string> {
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      this.key,
      Buffer.from(encryptedData.iv, 'base64')
    );
    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'base64'));
    
    return decipher.update(encryptedData.encrypted, 'base64', 'utf8') +
           decipher.final('utf8');
  }
}
```

---

## AI/ML Pipeline

### Architecture Overview

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ Data Sources │────▶│ Preprocessing│────▶│ Feature      │
│              │     │              │     │ Engineering  │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                  │
                                                  ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Model      │◀────│   Model      │◀────│  Training    │
│   Serving    │     │   Registry   │     │  Pipeline    │
└──────┬───────┘     └──────────────┘     └──────────────┘
       │
       ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Predictions │────▶│  Monitoring  │────▶│  Feedback    │
│              │     │              │     │   Loop       │
└──────────────┘     └──────────────┘     └──────────────┘
```

### Model Components

**1. Compatibility Prediction Model**:
```python
class CompatibilityModel:
    def __init__(self):
        self.model = self.load_model('compatibility_v2.3')
        self.features = ['communication', 'trust', 'values', ...]
    
    def predict(self, couple_data: Dict) -> Prediction:
        features = self.extract_features(couple_data)
        embedding = self.generate_embedding(features)
        score = self.model.predict(embedding)
        
        return Prediction(
            score=score,
            confidence=self.calculate_confidence(features),
            insights=self.generate_insights(features, score)
        )
```

**2. Risk Assessment Model**:
```python
class RiskAssessmentModel:
    def __init__(self):
        self.model = ensemble.GradientBoostingClassifier()
        self.risk_factors = ['conflict_frequency', 'satisfaction_trend', ...]
    
    def assess_risk(self, historical_data: List) -> RiskAssessment:
        features = self.extract_temporal_features(historical_data)
        risk_score = self.model.predict_proba(features)[0][1]
        
        return RiskAssessment(
            score=risk_score,
            category=self.categorize_risk(risk_score),
            factors=self.identify_risk_factors(features),
            recommendations=self.generate_recommendations(risk_score)
        )
```

---

## Infrastructure

### Cloud Architecture (AWS/GCP)

```yaml
# Infrastructure as Code (Terraform)
resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
  
  tags = {
    Name = "heartconnect-vpc"
  }
}

resource "aws_eks_cluster" "main" {
  name     = "heartconnect-cluster"
  role_arn = aws_iam_role.cluster.arn
  
  vpc_config {
    subnet_ids = aws_subnet.private[*].id
  }
}

resource "aws_rds_cluster" "postgres" {
  cluster_identifier      = "heartconnect-db"
  engine                  = "aurora-postgresql"
  engine_version          = "14.6"
  database_name           = "heartconnect"
  master_username         = "admin"
  backup_retention_period = 30
  preferred_backup_window = "03:00-04:00"
}
```

### Container Orchestration

```yaml
# Kubernetes Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-deployment
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
      - name: api
        image: heartconnect/api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

### CI/CD Pipeline

```yaml
# GitHub Actions Workflow
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - run: npm run test:security
  
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build and push Docker image
        uses: docker/build-push-action@v4
        with:
          push: true
          tags: heartconnect/api:latest
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Kubernetes
        uses: azure/k8s-deploy@v4
        with:
          manifests: |
            k8s/deployment.yaml
            k8s/service.yaml
```

---

## Performance Optimization

### Caching Strategy

```typescript
// Multi-layer caching
class CacheService {
  private memoryCache = new Map();
  private redisClient: Redis;
  
  async get(key: string): Promise<any> {
    // L1: Memory cache
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key);
    }
    
    // L2: Redis cache
    const redisValue = await this.redisClient.get(key);
    if (redisValue) {
      this.memoryCache.set(key, redisValue);
      return redisValue;
    }
    
    return null;
  }
  
  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    this.memoryCache.set(key, value);
    await this.redisClient.setex(key, ttl, JSON.stringify(value));
  }
}
```

### Database Optimization

```sql
-- Materialized views for expensive queries
CREATE MATERIALIZED VIEW couple_analytics AS
SELECT 
  c.id,
  c.pair_code,
  COUNT(DISTINCT a.id) as assessment_count,
  AVG(rp.confidence_score) as avg_confidence,
  MAX(a.created_at) as last_assessment
FROM couples c
LEFT JOIN assessment_submissions a ON c.id = a.couple_id
LEFT JOIN relationship_predictions rp ON c.id = rp.couple_id
GROUP BY c.id, c.pair_code;

-- Refresh strategy
CREATE OR REPLACE FUNCTION refresh_analytics()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY couple_analytics;
END;
$$ LANGUAGE plpgsql;

-- Schedule refresh
SELECT cron.schedule('refresh-analytics', '0 * * * *', 'SELECT refresh_analytics()');
```

### Frontend Optimization

```typescript
// Code splitting and lazy loading
const CouplesDashboard = lazy(() => import('./components/couples/CouplesDashboard'));
const CoachPortal = lazy(() => import('./components/coach/CoachPortal'));

// Image optimization
function OptimizedImage({ src, alt, ...props }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      {...props}
    />
  );
}

// API request batching
class APIBatcher {
  private queue: Request[] = [];
  private timer: NodeJS.Timeout;
  
  add(request: Request): Promise<Response> {
    this.queue.push(request);
    
    if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), 50);
    }
    
    return request.promise;
  }
  
  private async flush() {
    const batch = this.queue.splice(0);
    const responses = await this.executeBatch(batch);
    batch.forEach((req, i) => req.resolve(responses[i]));
  }
}
```

---

## Monitoring & Observability

### Metrics Collection

```typescript
// Application metrics
class MetricsCollector {
  private prometheus = new PrometheusClient();
  
  recordAPICall(endpoint: string, duration: number, status: number) {
    this.prometheus.histogram('api_duration_seconds', duration, {
      endpoint,
      status: status.toString()
    });
    
    this.prometheus.counter('api_calls_total', 1, {
      endpoint,
      status: status.toString()
    });
  }
  
  recordDatabaseQuery(query: string, duration: number) {
    this.prometheus.histogram('db_query_duration_seconds', duration, {
      query_type: this.getQueryType(query)
    });
  }
}
```

### Logging Strategy

```typescript
// Structured logging
class Logger {
  private winston = createLogger({
    format: format.combine(
      format.timestamp(),
      format.errors({ stack: true }),
      format.json()
    ),
    transports: [
      new transports.File({ filename: 'error.log', level: 'error' }),
      new transports.File({ filename: 'combined.log' })
    ]
  });
  
  log(level: LogLevel, message: string, context: any = {}) {
    this.winston.log({
      level,
      message,
      ...context,
      timestamp: new Date().toISOString(),
      service: 'heartconnect-api',
      environment: process.env.NODE_ENV
    });
  }
}
```

### Alerting Rules

```yaml
# Prometheus alerting rules
groups:
  - name: heartconnect
    rules:
      - alert: HighErrorRate
        expr: rate(api_calls_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value }} (> 5%)"
      
      - alert: SlowDatabase
        expr: histogram_quantile(0.95, db_query_duration_seconds) > 1
        for: 10m
        annotations:
          summary: "Database queries are slow"
          description: "95th percentile query time is {{ $value }}s"
      
      - alert: LowAvailability
        expr: up{job="heartconnect-api"} < 0.9
        for: 5m
        annotations:
          summary: "Service availability is low"
          description: "Availability is {{ $value }} (< 90%)"
```

---

## Disaster Recovery

### Backup Strategy

```bash
#!/bin/bash
# Automated backup script

# Database backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Compress and encrypt
tar -czf - backup_*.sql | \
  openssl enc -aes-256-cbc -salt -pass pass:$BACKUP_PASSWORD > \
  encrypted_backup_$(date +%Y%m%d).tar.gz.enc

# Upload to S3
aws s3 cp encrypted_backup_*.tar.gz.enc \
  s3://heartconnect-backups/$(date +%Y/%m/%d)/ \
  --storage-class GLACIER

# Cleanup old local backups
find . -name "backup_*" -mtime +7 -delete
```

### Recovery Procedures

```typescript
// Point-in-time recovery
class RecoveryService {
  async restoreToPoint(timestamp: Date): Promise<void> {
    // 1. Stop write operations
    await this.enableReadOnlyMode();
    
    // 2. Create recovery checkpoint
    await this.createCheckpoint();
    
    // 3. Restore database
    await this.restoreDatabase(timestamp);
    
    // 4. Replay transaction logs
    await this.replayTransactionLogs(timestamp);
    
    // 5. Validate data integrity
    await this.validateDataIntegrity();
    
    // 6. Resume operations
    await this.disableReadOnlyMode();
  }
}
```

---

## Technical Decisions

### Architecture Decision Records (ADRs)

#### ADR-001: Database Technology
**Status**: Accepted  
**Decision**: Use PostgreSQL with Supabase  
**Rationale**: 
- Strong ACID compliance for financial data
- Excellent JSON support for flexible schemas
- Row Level Security for multi-tenancy
- Built-in real-time capabilities

#### ADR-002: Frontend Framework
**Status**: Accepted  
**Decision**: React with TypeScript  
**Rationale**:
- Large ecosystem and community
- Strong TypeScript support
- Performance with React 18 features
- Component reusability

#### ADR-003: AI/ML Platform
**Status**: Accepted  
**Decision**: Hybrid approach with OpenAI API and custom models  
**Rationale**:
- OpenAI for NLP and general intelligence
- Custom models for domain-specific predictions
- Edge deployment for sensitive data
- Cost optimization through caching

#### ADR-004: Real-time Communication
**Status**: Accepted
**Decision**: WebSockets with fallback to polling
**Rationale**:
- Low latency for messaging
- Bidirectional communication
- Graceful degradation
- Browser compatibility

#### ADR-005: Multi-Partner Compatibility System
**Status**: Accepted
**Decision**: Individual-centric architecture with partner-specific isolation
**Rationale**:
- **Privacy-first design**: Each partner relationship maintains complete data isolation
- **Scalable architecture**: Horizontal scaling for each partner connection
- **Progressive enhancement**: Analysis quality improves with profile completeness
- **Flexible relationship types**: Supports various relationship contexts (casual, serious, exploratory)
- **User autonomy**: Users control privacy settings per partnership

**Key Architectural Decisions**:
1. **Individual Profile Hub**: Central profile with personal analysis shared across all partnerships
2. **Partner-Specific Dashboards**: Isolated compatibility dashboards for each partner relationship
3. **Pair Code System**: Secure, temporary codes for establishing partner connections
4. **Progressive Analysis Enhancement**: Four-tier enhancement system based on data completeness
5. **Privacy-Aware Data Sharing**: Granular permission controls for each partner relationship

#### ADR-006: Privacy-First Data Management
**Status**: Accepted
**Decision**: Complete data compartmentalization with RLS-enforced isolation
**Rationale**:
- **Legal compliance**: GDPR and privacy regulation adherence
- **User trust**: Users can confidently explore multiple relationships
- **Data sovereignty**: Users control exactly what data is shared with each partner
- **Anonymous insights**: Public compatibility gallery with fully anonymized data
- **Cross-partner isolation**: Partners cannot see each other's existence unless explicitly allowed

#### ADR-007: Progressive Enhancement System
**Status**: Accepted
**Decision**: Four-tier analysis enhancement based on profile completeness
**Rationale**:
- **User motivation**: Clear progression path encourages profile completion
- **Quality scaling**: Analysis sophistication matches available data
- **Early value**: Basic compatibility available immediately, advanced insights unlock progressively
- **AI optimization**: Better data leads to more accurate predictions and recommendations
- **User experience**: Smooth onboarding with increasing value proposition

**Enhancement Tiers**:
- **Tier 1 (0-40%)**: Basic demographic matching and simple compatibility scores
- **Tier 2 (40-70%)**: Psychological assessment integration and communication analysis
- **Tier 3 (70-90%)**: Spiritual insights integration with astrological and numerological compatibility
- **Tier 4 (90-100%)**: Full predictive modeling with relationship success probability and coaching optimization

---

## Appendices

### Appendix A: Database Schema Diagram
[Link to complete ERD]

### Appendix B: API Documentation
[Link to Swagger/OpenAPI specs]

### Appendix C: Security Audit Report
[Link to latest security audit]

### Appendix D: Performance Benchmarks
[Link to load testing results]

### Appendix E: Dependency Management
[Link to dependency analysis]

---

**Document Control**
- **Review Cycle**: Quarterly
- **Change Management**: Pull request required
- **Distribution**: Engineering, DevOps, Security teams
- **Classification**: Internal - Confidential

---

*This technical design document is maintained by the Engineering team. For questions or updates, please submit a pull request or contact the Technical Lead.*