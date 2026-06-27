# HeartConnect Technical Architecture

## Overview

HeartConnect is built on a modern, scalable architecture that supports a unified individual-first user journey. The platform combines React frontend components with Supabase backend services, implementing comprehensive privacy controls, multi-modal analysis systems, and real-time features.

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    HeartConnect Platform                    │
├─────────────────────────────────────────────────────────────┤
│  Frontend (React + TypeScript + Vite)                      │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────┐ │
│  │  Individual     │ │  Matchmaking    │ │   Couples    │ │
│  │  Dashboard      │ │  System         │ │   Coaching   │ │
│  └─────────────────┘ └─────────────────┘ └──────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┤
│  │              Unified Component Layer                    │
│  │  • Authentication & Auth Guards                         │
│  │  • Privacy & Consent Management                         │
│  │  • Spiritual Analysis Components                        │
│  │  • Real-time Messaging & Notifications                  │
│  │  • File Upload & Storage Management                     │
│  │  • AI Chat Integration (Acharya Assistant)             │
│  └─────────────────────────────────────────────────────────┤
├─────────────────────────────────────────────────────────────┤
│  API Layer (Supabase Edge Functions)                       │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────┐ │
│  │  Individual     │ │  Assessment     │ │  Matchmaking │ │
│  │  Profile API    │ │  API            │ │  API         │ │
│  └─────────────────┘ └─────────────────┘ └──────────────┘ │
│                                                             │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────┐ │
│  │  Spiritual      │ │  Privacy        │ │  File        │ │
│  │  Analysis API   │ │  Management     │ │  Storage API │ │
│  └─────────────────┘ └─────────────────┘ └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│  Data Layer (Supabase PostgreSQL + Storage)                │
│  ┌─────────────────────────────────────────────────────────┤
│  │                Database (70+ Tables)                   │
│  │  • Individual User Profiles & Preferences              │
│  │  • Assessment Questions & Responses                     │
│  │  • Spiritual Analysis Data & Results                   │
│  │  • Matchmaking & Compatibility Data                    │
│  │  • Privacy Settings & Consent Records                  │
│  │  • Real-time Events & Messaging                        │
│  └─────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────────┤
│  │              Storage (6 Secure Buckets)                │
│  │  • profile-images (public)                             │
│  │  • spiritual-analysis (private)                        │
│  │  • compatibility-documents (private)                   │
│  │  • anonymous-shares (private)                          │
│  │  • educational-content (public)                        │
│  │  • success-stories (public)                            │
│  └─────────────────────────────────────────────────────────┤
├─────────────────────────────────────────────────────────────┤
│  External Integrations                                      │
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────┐ │
│  │  OpenAI API     │ │  Email Services │ │  Analytics   │ │
│  │  (AI Analysis)  │ │  (Notifications)│ │  (Tracking)  │ │
│  └─────────────────┘ └─────────────────┘ └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 🎯 Core Architectural Principles

### 1. **Individual-First Unified Architecture**
- Every user enters as an individual (single user type)
- Profile-driven feature unlocking based on completion
- Seamless progression between individual → matchmaking → couples

### 2. **Privacy-by-Design**
- 8-level granular privacy controls
- Row Level Security (RLS) on all data access
- Anonymous matchmaking systems
- GDPR-compliant data management

### 3. **Component-Driven Development**
- Reusable React components across all user journeys
- Shared UI components library
- Consistent state management patterns
- Cross-component communication via context

### 4. **Real-time & Responsive**
- WebSocket integration for live updates
- Progressive Web App (PWA) capabilities
- Responsive design for mobile/tablet/desktop
- Offline-capable with intelligent caching

## 📁 Frontend Architecture

### Component Structure

```
src/
├── components/
│   ├── dashboards/              # Main dashboard components
│   │   ├── IndividualUserDashboard.tsx    # Primary individual interface
│   │   ├── CouplesDashboard.tsx           # Couples coaching interface
│   │   └── index.ts                       # Component exports
│   │
│   ├── matchmaking/             # Matchmaking system
│   │   ├── PairCodeManagementCenter.tsx   # Anonymous connection system
│   │   ├── CompatibilityResultsGallery.tsx # Browse matches
│   │   └── AnonymousMessagingHub.tsx      # Privacy-protected messaging
│   │
│   ├── spiritual/               # Multi-modal analysis
│   │   ├── PalmistryAnalysisForm.tsx      # Palm reading interface
│   │   ├── AstroAnalysisForm.tsx          # Vedic astrology
│   │   ├── SpiritualDataCollection.tsx   # Unified collection
│   │   └── index.ts
│   │
│   ├── assessment/              # Psychological assessment
│   │   ├── AssessmentModule.tsx           # 76-question assessment
│   │   └── EnhancedAssessmentModule.tsx   # Advanced version
│   │
│   ├── privacy/                 # Privacy & consent management
│   │   ├── ConsentManagement.tsx         # 8-level privacy controls
│   │   └── AdvancedPrivacyControls.tsx   # Detailed settings
│   │
│   ├── landing/                 # Entry point components
│   │   ├── LandingSelector.tsx           # 3-option journey selector
│   │   ├── IndividualLanding.tsx         # Individual-focused landing
│   │   ├── MatchmakingLanding.tsx        # Matchmaking-focused landing
│   │   └── CouplesLanding.tsx            # Couples-focused landing
│   │
│   ├── chatbot/                 # AI assistant integration
│   │   └── AcharyaChatWidget.tsx         # Floating spiritual advisor
│   │
│   ├── ui/                      # Shared UI components
│   │   ├── Button.tsx, Input.tsx, Card.tsx
│   │   ├── Modal.tsx, Tooltip.tsx
│   │   └── index.ts
│   │
│   └── routing/                 # Smart routing components
│       ├── SmartRouteGuard.tsx           # Role-based access control
│       └── SmartDashboardSelector.tsx    # Journey-appropriate routing
│
├── contexts/                    # React Context providers
│   ├── AuthContext.tsx                   # Authentication state
│   └── ThemeContext.tsx                  # Theme management
│
├── hooks/                       # Custom React hooks
│   ├── useAuth.ts, useLogger.ts
│   ├── useMatchmakingMetrics.ts
│   └── usePersonalization.ts
│
├── lib/                         # Core business logic
│   ├── database.ts                       # Database operations
│   ├── supabase.ts                       # Supabase client
│   ├── logger.ts                         # Comprehensive logging
│   ├── ai-integration.ts                 # AI service integration
│   └── matchmaking-analytics.ts          # Compatibility algorithms
│
├── types/                       # TypeScript definitions
│   ├── database.ts                       # Database schema types
│   ├── auth.ts                           # Authentication types
│   └── matchmaking.ts                    # Matchmaking types
│
└── utils/                       # Utility functions
    ├── validation.ts
    ├── formatting.ts
    └── privacy-helpers.ts
```

### State Management Architecture

```typescript
// Authentication Context (Global State)
interface AuthContextValue {
  user: AppUser | null;
  profile: IndividualUserProfile | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<IndividualUserProfile>) => Promise<void>;
}

// Component-Level State Management
const IndividualUserDashboard = () => {
  // Local state for dashboard-specific data
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState<IndividualUserProfile | null>(null);
  const [preferences, setPreferences] = useState<IndividualMatchmakingPreferences | null>(null);
  
  // Global state via context
  const { user, isAuthenticated } = useAuth();
  
  // Custom hooks for complex state logic
  const { analysisStatuses, loadAnalysisProgress } = useAnalysisWorkflow(user?.id);
  const { metrics } = useMatchmakingMetrics(user?.id);
};
```

## 🗄️ Database Architecture

### Schema Overview (70+ Tables)

```sql
-- Core User Management (10 tables)
user_profiles                    -- Base user authentication data
individual_user_profiles         -- Individual user profiles and preferences
individual_matchmaking_preferences  -- Matchmaking settings and criteria
individual_privacy_settings      -- 8-level granular privacy controls
individual_spiritual_insights    -- Spiritual analysis completions summary
individual_relationship_history  -- Past relationships and patterns
individual_readiness_indicators  -- Relationship readiness scoring
individual_spiritual_summary     -- Aggregated spiritual compatibility data

-- Assessment System (8 tables) 
assessments                      -- Assessment definitions (76-question)
questions                        -- Question bank with domains and weights
submissions                      -- User assessment submissions
responses                        -- Individual question responses
personality_questions            -- Additional personality assessment
relationship_analysis           -- Processed assessment analysis
coaching_plans                  -- Generated coaching recommendations
coaching_tasks                  -- Specific actionable tasks

-- Spiritual Analysis (12 tables)
palmistry_submissions           -- Palm reading data and images
astrology_birthdata            -- Vedic astrology birth information
numerology_profiles            -- Numerological calculations and insights
handwriting_submissions        -- Handwriting analysis samples and data
spiritual_compatibility_scores -- Cross-spiritual compatibility analysis
document_attachments           -- Spiritual analysis file storage

-- Matchmaking System (16 tables)
pair_codes                     -- Anonymous connection codes
pair_code_usage               -- Usage tracking and analytics
anonymous_compatibility_results -- Privacy-protected match results
anonymous_partner_references   -- Anonymous profile references
matchmaking_conversations     -- Initial anonymous conversations
compatibility_matrices        -- Detailed compatibility breakdowns
community_profiles            -- Community engagement profiles
expert_profiles              -- Relationship expert profiles

-- Real-time & Communication (8 tables)
realtime_events              -- Real-time system events
realtime_metrics             -- Performance metrics
realtime_cache              -- Caching for real-time features
websocket_connections       -- Active WebSocket sessions
anonymous_messages          -- Anonymous messaging system
message_expiration         -- Message lifecycle management

-- Couples Coaching (12 tables)
couples                     -- Couple relationship records
couple_members             -- Individual members of couples
partner_messages           -- Partner-to-partner communication
coach_assignments         -- Coach-couple relationships
progress_tracking         -- Relationship progress metrics

-- Community & Engagement (6 tables)
community_achievements     -- User achievements and milestones
community_events          -- Community workshops and events
success_stories           -- Platform success testimonials

-- AI & Analytics (8 tables)
acharya_conversations     -- AI chatbot conversation history
acharya_knowledge_base    -- Spiritual knowledge database
prediction_models         -- AI prediction algorithms
prediction_results        -- User-specific predictions
analytics_events         -- User behavior tracking
```

### Data Relationships & Integrity

```sql
-- Key Relationships
individual_user_profiles.user_id → user_profiles.id
individual_matchmaking_preferences.user_id → user_profiles.id
individual_privacy_settings.user_id → user_profiles.id

-- Spiritual Analysis Chain
palmistry_submissions.user_id → user_profiles.id
astrology_birthdata.user_id → user_profiles.id
numerology_profiles.user_id → user_profiles.id
handwriting_submissions.user_id → user_profiles.id

-- Assessment Flow
submissions.user_id → user_profiles.id
responses.submission_id → submissions.id
responses.question_id → questions.id

-- Matchmaking Network
pair_codes.user_id → user_profiles.id
anonymous_compatibility_results.user_id_1 → user_profiles.id
anonymous_compatibility_results.user_id_2 → user_profiles.id

-- Privacy & Security Constraints
- All tables implement Row Level Security (RLS)
- Foreign key constraints ensure referential integrity
- Unique constraints prevent duplicate submissions
- Check constraints validate enum values and ranges
```

## 🔐 Security Architecture

### Row Level Security (RLS) Implementation

```sql
-- Example RLS Policies

-- Individual profiles: Users can only access their own data
CREATE POLICY "Users can access own profile" ON individual_user_profiles
  FOR ALL USING (user_id = auth.uid());

-- Coach access: Coaches can view assigned couples' data
CREATE POLICY "Coaches can access assigned couples" ON couple_members
  FOR SELECT USING (
    couple_id IN (
      SELECT couple_id FROM coach_assignments 
      WHERE coach_id = auth.uid() AND status = 'active'
    )
  );

-- Anonymous matchmaking: Users can view anonymous results but not identify users
CREATE POLICY "Anonymous compatibility access" ON anonymous_compatibility_results
  FOR SELECT USING (
    user_id_1 = auth.uid() OR user_id_2 = auth.uid()
  );
```

### Privacy Protection Layers

```typescript
// Privacy Protection Implementation
interface PrivacyManager {
  // 8-Level Granular Controls
  enforcePrivacySettings(
    userId: string, 
    requestedData: string[], 
    context: 'matchmaking' | 'coaching' | 'research'
  ): Promise<FilteredData>;
  
  // Anonymous Data Processing
  anonymizeProfile(
    profile: IndividualUserProfile,
    privacyLevel: 'basic' | 'standard' | 'high'
  ): AnonymousProfile;
  
  // Data Sharing Audit
  logDataAccess(
    accessorId: string,
    dataOwnerId: string,
    dataTypes: string[],
    purpose: string
  ): Promise<void>;
}
```

## 🤖 AI & Analysis Architecture

### Multi-Modal Analysis Pipeline

```typescript
// Analysis Processing Flow
interface AnalysisOrchestrator {
  // Psychological Analysis
  processPsychologicalAssessment(
    responses: AssessmentResponse[],
    userId: string
  ): Promise<PsychologicalProfile>;
  
  // Spiritual Analysis Integration
  processSpiritualInsights(
    palmistry: PalmistryData,
    astrology: AstrologyData,
    numerology: NumerologyData,
    handwriting: HandwritingData
  ): Promise<SpiritualProfile>;
  
  // Integrated Profile Generation
  generateIntegratedProfile(
    psychological: PsychologicalProfile,
    spiritual: SpiritualProfile,
    userPreferences: UserPreferences
  ): Promise<ComprehensiveProfile>;
  
  // Compatibility Calculation
  calculateCompatibility(
    profile1: ComprehensiveProfile,
    profile2: ComprehensiveProfile
  ): Promise<CompatibilityResult>;
}
```

### Acharya AI Integration

```typescript
// Spiritual AI Assistant Architecture
class AcharyaChatbot {
  private knowledgeBase: SpiritualKnowledgeBase;
  private contextManager: ConversationContextManager;
  private cultureManager: CulturalContextManager;
  
  async generateResponse(
    userMessage: string,
    userId: string,
    spiritualProfile?: SpiritualProfile
  ): Promise<AcharyaResponse> {
    // Context-aware response generation
    const context = await this.contextManager.getContext(userId);
    const culturalContext = await this.cultureManager.getCulturalContext(userId);
    
    // Knowledge base query with spiritual insights
    const relevantKnowledge = await this.knowledgeBase.query(
      userMessage, 
      spiritualProfile
    );
    
    // Generate culturally sensitive response
    return await this.generateContextualResponse(
      userMessage,
      context,
      culturalContext,
      relevantKnowledge
    );
  }
}
```

## 🔄 Real-time Architecture

### WebSocket Integration

```typescript
// Real-time Event System
interface RealtimeManager {
  // Connection Management
  establishConnection(userId: string): Promise<WebSocketConnection>;
  
  // Event Broadcasting
  broadcastToUser(userId: string, event: RealtimeEvent): Promise<void>;
  broadcastToCouple(coupleId: string, event: RealtimeEvent): Promise<void>;
  
  // Subscription Management
  subscribeToAnalysisUpdates(userId: string): Subscription;
  subscribeToMatchingUpdates(userId: string): Subscription;
  subscribeToMessageUpdates(conversationId: string): Subscription;
}

// Real-time Event Types
type RealtimeEvent = 
  | { type: 'analysis_complete', data: AnalysisResult }
  | { type: 'new_match', data: AnonymousCompatibilityResult }
  | { type: 'message_received', data: Message }
  | { type: 'pair_code_used', data: PairCodeUsage }
  | { type: 'coach_message', data: CoachMessage };
```

## 📊 Performance & Monitoring

### Performance Optimization Strategy

```typescript
// Performance Monitoring System
interface PerformanceManager {
  // Component Performance Tracking
  trackComponentRender(
    componentName: string,
    renderTime: number,
    props: any
  ): void;
  
  // API Response Time Monitoring
  trackAPICall(
    endpoint: string,
    method: string,
    responseTime: number,
    status: number
  ): void;
  
  // Database Query Performance
  trackDatabaseQuery(
    queryType: string,
    executionTime: number,
    recordCount: number
  ): void;
  
  // User Journey Analytics
  trackUserFlow(
    userId: string,
    flow: string,
    step: string,
    timestamp: Date
  ): void;
}
```

### Caching Strategy

```typescript
// Multi-Layer Caching Implementation
interface CacheManager {
  // Browser Cache (Service Worker)
  cacheStaticAssets(): Promise<void>;
  cacheAPIResponses(endpoint: string, ttl: number): Promise<void>;
  
  // Application Cache (React Query)
  cacheUserProfile(userId: string): Promise<void>;
  cacheCompatibilityResults(userId: string): Promise<void>;
  
  // Database Cache (Redis via Supabase)
  cacheFrequentQueries(queryKey: string, data: any, ttl: number): Promise<void>;
  
  // CDN Cache (Static Assets)
  configureCDNCache(assetType: string, cacheHeaders: string[]): Promise<void>;
}
```

## 🧪 Testing Architecture

### Comprehensive Testing Strategy

```typescript
// Testing Framework Architecture
interface TestingFramework {
  // Unit Testing
  testComponents(component: ReactComponent): TestResult[];
  testUtilities(utilityFunction: Function): TestResult[];
  testHooks(customHook: Hook): TestResult[];
  
  // Integration Testing
  testAPIIntegration(endpoint: string, testCases: TestCase[]): TestResult[];
  testDatabaseOperations(operation: string, testData: any): TestResult[];
  testAuthenticationFlow(userCredentials: Credentials): TestResult[];
  
  // End-to-End Testing
  testCompleteUserJourney(journey: 'individual' | 'matchmaking' | 'couples'): TestResult[];
  testCrossBrowserCompatibility(browsers: Browser[]): TestResult[];
  testMobileResponsiveness(devices: Device[]): TestResult[];
  
  // Security Testing
  testRLSPolicies(table: string, user: User): TestResult[];
  testDataPrivacy(operation: string, privacySettings: PrivacySettings): TestResult[];
  testInputValidation(inputs: any[]): TestResult[];
}
```

## 🚀 Deployment Architecture

### Production Environment

```yaml
# Production Infrastructure
Infrastructure:
  Frontend:
    Platform: Vercel/Netlify
    Framework: React + Vite
    CDN: Global edge deployment
    SSL: Automatic HTTPS
    
  Backend:
    Platform: Supabase
    Database: PostgreSQL with RLS
    Storage: Multi-bucket secure storage
    Functions: Edge Functions (Deno runtime)
    Authentication: JWT-based auth
    
  Monitoring:
    APM: Integrated performance monitoring
    Logging: Structured logging with log levels
    Alerting: Real-time error notifications
    Analytics: User behavior and conversion tracking
    
  Security:
    SSL/TLS: End-to-end encryption
    CORS: Configured for production domains
    Rate Limiting: API endpoint protection
    DDoS Protection: Built-in platform protection
```

### CI/CD Pipeline

```yaml
# GitHub Actions Workflow
stages:
  - code_quality:
      - ESLint checking
      - TypeScript compilation
      - Prettier formatting
      - Security scanning
      
  - testing:
      - Unit tests (Jest)
      - Integration tests
      - E2E tests (Playwright)
      - Security tests
      
  - build:
      - Production build
      - Asset optimization
      - Bundle analysis
      
  - deployment:
      - Preview deployment (PRs)
      - Production deployment (main)
      - Database migrations
      - Storage configuration
```

## 📈 Scalability Considerations

### Horizontal Scaling Strategy

- **Database**: PostgreSQL with read replicas and connection pooling
- **Storage**: Multi-region bucket replication
- **Functions**: Auto-scaling Edge Functions
- **CDN**: Global content distribution
- **Caching**: Multi-layer caching strategy

### Performance Targets

- **Page Load Time**: < 3 seconds (initial), < 1 second (subsequent)
- **API Response Time**: < 500ms (standard), < 100ms (cached)
- **Database Queries**: < 100ms average execution time
- **File Upload**: Support up to 10MB files with progress tracking
- **Concurrent Users**: Support 1000+ simultaneous users

---

This architecture supports HeartConnect's mission to provide a comprehensive, privacy-first relationship intelligence platform that scales with user growth while maintaining security and performance standards.

**Last Updated**: September 2025  
**Architecture Version**: 1.0.0  
**Contact**: support@poojabharat.com