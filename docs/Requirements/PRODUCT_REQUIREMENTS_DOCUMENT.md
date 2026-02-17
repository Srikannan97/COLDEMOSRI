# Product Requirements Document (PRD)
# HeartConnect - Vedic Personality Analysis & Compatibility Platform

**Document Version**: 1.0
**Date**: October 3, 2025
**Status**: Master Requirements Document
**Classification**: Product Requirements - Waterfall Methodology

---

## 1. Executive Summary

### 1.1 Product Vision

HeartConnect is a **comprehensive personality analysis and relationship compatibility platform** that combines ancient Vedic wisdom with modern psychological science to provide individuals with deep personal insights and accurate partner compatibility predictions.

The platform analyzes individuals using multiple modalities including:

**Ancient Vedic Wisdom:**
- **Vedic Astrology** (Jyotish) - Birth chart analysis and planetary influences
- **Palmistry** (Hast Rekha Vigyan) - Hand analysis for personality traits
- **Numerology** (Ank Jyotish) - Life path and destiny numbers

**Modern Psychological Science:**
- **MBTI Personality Assessment** (Myers-Briggs Type Indicator) - 16 personality types
- **Values Analysis** - Core life values and priorities alignment
- **Handwriting Analysis** (Graphology) - Communication and emotional patterns
- **Voice Analysis** (Swar Vigyan) - Vocal patterns and emotional states
- **Cognitive Behavioral Therapy** (CBT) assessments - Thought patterns and beliefs
- **Gottman Method** - Research-based relationship principles
- **Tony Robbins Framework** - Six human needs and life mastery

**Professional Coach Support:**
- **Licensed Relationship Therapists** - Expert guidance and intervention
- **Behavioral Change Programs** - Breaking bad habits and patterns
- **Emotional Intelligence Coaching** - Managing emotions and triggers
- **Communication Skills Training** - Effective relationship communication

### 1.2 Core Problem Statement

Individuals seeking self-understanding and compatible relationships lack a unified platform that:
1. Provides comprehensive personality analysis from multiple proven methodologies
2. Protects privacy while enabling deep personal insights
3. Allows compatibility testing with one or multiple partners
4. Offers AI-powered future predictions based on Vedic principles
5. Provides access to expert guidance through AI Acharya

### 1.3 Success Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| User Registration Completion | >85% | Registration funnel analytics |
| Individual Analysis Completion | >75% | Analysis completion rate |
| Privacy Consent Acceptance | >90% | Consent management tracking |
| Partner Compatibility Tests | Avg 2-3 per user | Compatibility test count |
| AI Acharya Engagement | >60% active users | Chatbot interaction metrics |
| Data Security Compliance | 100% | Security audit results |
| User Satisfaction Score | >4.5/5.0 | Post-analysis surveys |

---

## 2. User Personas & User Journeys

### 2.1 Primary User Persona: Individual Seeker

**Demographics**:
- Age: 21-45 years
- Gender: All genders
- Tech Savviness: Moderate to High
- Cultural Background: Indian or interested in Vedic wisdom

**Goals**:
- Understand their personality and life path
- Discover compatible partners
- Receive future predictions
- Make informed relationship decisions

**Pain Points**:
- Fragmented analysis platforms
- Privacy concerns with personal data
- Expensive individual consultations
- Lack of scientific validation

### 2.2 Complete User Journey

#### Journey Stage 1: Registration & Profile Creation

**User Action**: User visits platform and creates account

**Requirements**:
- **REQ-001**: System SHALL provide email/password registration
- **REQ-002**: System SHALL collect mandatory fields:
  - Full Name (as per birth certificate)
  - Date of Birth (DD/MM/YYYY)
  - Time of Birth (HH:MM AM/PM)
  - Place of Birth (City, State, Country with lat/long)
  - Gender
  - Email Address
  - Phone Number (optional)

**Acceptance Criteria**:
- ✅ Registration form validates all mandatory fields
- ✅ Date of Birth accepts dates from 1900 to present
- ✅ Time of Birth includes timezone detection
- ✅ Place of Birth autocomplete using Google Places API
- ✅ Email verification sent within 30 seconds
- ✅ Password meets security requirements (8+ chars, uppercase, lowercase, number, special char)
- ✅ User receives confirmation email
- ✅ Data encrypted before storage (AES-256)

**Database Tables**:
- `users` (Supabase Auth)
- `user_profiles` (extended profile data)

---

#### Journey Stage 2: Privacy Consent Management

**User Action**: User reviews and grants privacy consents

**Requirements**:
- **REQ-003**: System SHALL display granular privacy controls:
  - Share birth details with AI analysis engine (mandatory for analysis)
  - Share personality insights with potential partners (optional)
  - Share data with assigned coach/advisor (optional)
  - Allow AI Acharya to access full profile (optional)
  - Store analysis results for future reference (optional)
  - Participate in anonymized research (optional)
  - Receive personalized recommendations (optional)
  - Enable voice and video analysis (optional)

**Acceptance Criteria**:
- ✅ All consent options displayed clearly with explanations
- ✅ Mandatory consents marked and validated
- ✅ User can modify consents anytime from settings
- ✅ Consent changes logged with timestamp
- ✅ Withdrawal of consent triggers data anonymization/deletion
- ✅ Consent UI is GDPR and CCPA compliant
- ✅ Users can download consent history

**Database Tables**:
- `user_consents`
- `consent_audit_log`

---

#### Journey Stage 3: Comprehensive Personality Analysis

**User Action**: User completes multi-modal personality analysis

##### 3.1 Vedic Astrology Analysis

**Requirements**:
- **REQ-004**: System SHALL calculate complete birth chart (Kundali) including:
  - Rashi (Moon sign)
  - Nakshatra (Birth star)
  - Lagna (Ascendant)
  - All 12 house positions
  - Planetary positions and aspects
  - Dasha periods (Vimshottari)
  - Ashtakavarga scores

- **REQ-005**: System SHALL generate personality insights from:
  - Moon sign characteristics
  - Ascendant traits
  - Dominant planets
  - Yogas (planetary combinations)
  - Doshas (afflictions like Manglik)

**Acceptance Criteria**:
- ✅ Birth chart calculated using Swiss Ephemeris library
- ✅ Calculation accuracy verified against standard Vedic software
- ✅ Timezone conversion accurate using IANA database
- ✅ Ayanamsa set to Lahiri (default) with option for others
- ✅ Birth chart rendered visually (North/South Indian style)
- ✅ Planetary positions accurate to within 1 arc minute
- ✅ Analysis results generated within 3 seconds
- ✅ Results stored encrypted in database

**Database Tables**:
- `astrology_birthdata`
- `birth_chart_calculations`
- `vedic_analysis_results`

---

##### 3.2 Palmistry Analysis

**Requirements**:
- **REQ-006**: System SHALL accept palm photo uploads:
  - Left hand (dominant)
  - Right hand (secondary)
  - Both hands (for comprehensive analysis)
  - Photo quality validation (min 1000x1000px)

- **REQ-007**: System SHALL analyze palm features:
  - Major lines: Heart, Head, Life, Fate
  - Minor lines: Marriage, Sun, Mercury, etc.
  - Mounts: Jupiter, Saturn, Apollo, Mercury, Mars, Venus, Moon
  - Fingerprint patterns
  - Hand shape and finger length ratios

**Acceptance Criteria**:
- ✅ Image upload supports JPEG, PNG (max 10MB)
- ✅ Image quality validation before acceptance
- ✅ AI model detects palm landmarks with >85% accuracy
- ✅ Major lines identified and analyzed
- ✅ Mount prominence calculated
- ✅ Analysis report generated with confidence scores
- ✅ Images stored in encrypted storage bucket
- ✅ Option to retake if quality insufficient

**Database Tables**:
- `palmistry_submissions`
- `palm_analysis_results`
- `document_attachments`

**Storage Buckets**:
- `palmistry-images` (encrypted)

---

##### 3.3 Numerology Analysis

**Requirements**:
- **REQ-008**: System SHALL calculate core numerology numbers:
  - Life Path Number (from date of birth)
  - Expression Number (from full name)
  - Soul Urge Number (from vowels in name)
  - Personality Number (from consonants)
  - Birthday Number
  - Personal Year Number

- **REQ-009**: System SHALL generate numerology insights:
  - Life purpose and destiny
  - Natural talents and abilities
  - Hidden motivations
  - Social persona
  - Current year vibrations

**Acceptance Criteria**:
- ✅ Life Path calculated using birth date reduction
- ✅ Name numbers support international characters
- ✅ Master numbers (11, 22, 33) preserved appropriately
- ✅ Calculations match traditional numerology systems
- ✅ Insights generated for all core numbers
- ✅ Analysis completed within 1 second
- ✅ Historical year numbers calculated

**Database Tables**:
- `numerology_profiles`
- `numerology_analysis_results`

---

##### 3.4 Handwriting Analysis (Graphology)

**Requirements**:
- **REQ-010**: System SHALL accept handwriting samples:
  - Minimum 3 sentences of natural writing
  - Sample on plain white paper
  - Written with black/blue pen
  - Photo or scan (min 1200x800px)

- **REQ-011**: System SHALL analyze handwriting features:
  - Slant (forward, upright, backward)
  - Pressure (light, medium, heavy)
  - Size (small, medium, large)
  - Spacing (between letters, words, lines)
  - Margins and layout
  - Letter formations and connections
  - Signature characteristics

**Acceptance Criteria**:
- ✅ Image upload supports JPEG, PNG, PDF
- ✅ Handwriting detection AI validates sample
- ✅ Minimum 50 words required for analysis
- ✅ Feature extraction with >80% confidence
- ✅ Personality traits mapped from features
- ✅ Analysis report with specific examples highlighted
- ✅ Samples stored encrypted

**Database Tables**:
- `handwriting_submissions`
- `graphology_analysis_results`

**Storage Buckets**:
- `handwriting-samples` (encrypted)

---

##### 3.5 Voice Analysis

**Requirements**:
- **REQ-012**: System SHALL accept voice recordings:
  - Minimum 30 seconds of natural speech
  - Topics: introduction, describing a happy memory, future goals
  - Audio format: MP3, WAV, M4A (max 25MB)
  - Clear audio quality (background noise < 30dB)

- **REQ-013**: System SHALL analyze voice characteristics:
  - Pitch (fundamental frequency)
  - Tone (emotional quality)
  - Pace (words per minute)
  - Pauses and hesitations
  - Vocal energy
  - Speech patterns

**Acceptance Criteria**:
- ✅ Audio recording interface with quality check
- ✅ Audio quality validation before acceptance
- ✅ Voice feature extraction using AI model
- ✅ Emotional tone detection
- ✅ Personality traits inferred from voice
- ✅ Analysis completed within 5 seconds
- ✅ Audio files stored encrypted

**Database Tables**:
- `voice_submissions`
- `voice_analysis_results`

**Storage Buckets**:
- `voice-recordings` (encrypted)

---

##### 3.6 MBTI Personality Type Assessment

**Requirements**:
- **REQ-014**: System SHALL provide MBTI personality assessment:
  - 60-question Myers-Briggs Type Indicator questionnaire
  - Four dichotomies: Extraversion/Introversion, Sensing/Intuition, Thinking/Feeling, Judging/Perceiving
  - 16 personality type determination (INTJ, ENFP, ISTJ, etc.)
  - Cognitive function stack analysis (Dominant, Auxiliary, Tertiary, Inferior)
  - Personality strengths and weaknesses
  - Communication style preferences
  - Conflict resolution approaches
  - Relationship compatibility by type

- **REQ-015**: System SHALL generate MBTI-based insights:
  - Detailed personality type description
  - Career and life purpose alignment
  - Communication strategies for the type
  - Growth areas and development paths
  - Relationship patterns by personality type
  - Compatibility scores with partner's MBTI type
  - Type-specific relationship advice

**Acceptance Criteria**:
- ✅ All 60 MBTI questions displayed with clear instructions
- ✅ Questions assess all four dichotomies equally
- ✅ Automatic type determination using standard MBTI algorithm
- ✅ Type certainty score (high, medium, low confidence)
- ✅ Results include cognitive function breakdown
- ✅ Compatibility matrix for all 16 types
- ✅ MBTI resources and type development guides
- ✅ Results generated within 2 seconds of completion

**Database Tables**:
- `mbti_assessments`
- `mbti_questions`
- `mbti_submissions`
- `mbti_responses`
- `mbti_results`
- `mbti_type_profiles`

---

##### 3.7 Values Analysis & Alignment

**Requirements**:
- **REQ-016**: System SHALL provide comprehensive values assessment:
  - 40-item values inventory across 8 core value categories:
    - **Family & Relationships** (importance of family, marriage, children)
    - **Career & Achievement** (success, ambition, recognition)
    - **Financial Security** (wealth, stability, luxury)
    - **Personal Growth** (learning, self-improvement, spirituality)
    - **Adventure & Excitement** (travel, risk-taking, novelty)
    - **Health & Wellness** (fitness, mental health, longevity)
    - **Social Impact** (helping others, community, activism)
    - **Creative Expression** (art, innovation, self-expression)
  - Value prioritization ranking (top 5 values)
  - Value intensity scoring (how strongly each value is held)
  - Value flexibility assessment (willingness to compromise)
  - Life stage value evolution tracking

- **REQ-017**: System SHALL calculate values compatibility:
  - Core values alignment percentage
  - Conflicting values identification
  - Complementary values analysis
  - Values gap assessment
  - Long-term compatibility prediction based on values
  - Life goals alignment scoring
  - Compromise potential analysis

**Acceptance Criteria**:
- ✅ All 40 values questions with clear descriptions
- ✅ Ranking interface for top 5 value prioritization
- ✅ Intensity scale (1-10) for each value
- ✅ Flexibility assessment per value category
- ✅ Visual values profile chart/graph
- ✅ Partner values comparison dashboard
- ✅ Values mismatch alerts with recommendations
- ✅ Life goals compatibility score integration

**Database Tables**:
- `values_assessments`
- `values_questions`
- `values_submissions`
- `values_responses`
- `values_results`
- `values_compatibility_scores`

---

##### 3.8 Comprehensive Psychological Assessment (CBT + Gottman + Robbins)

**Requirements**:
- **REQ-018**: System SHALL provide comprehensive psychological questionnaire:
  - 76 questions across 22 relationship domains
  - Big Five personality traits (OCEAN)
  - Attachment style assessment
  - Communication patterns
  - Conflict resolution style
  - Emotional intelligence
  - Relationship readiness

- **REQ-019**: System SHALL incorporate proven methodologies:
  - CBT thought patterns and beliefs
  - Gottman Sound Relationship House principles
  - Tony Robbins 6 Human Needs framework
  - Emotional regulation capacity
  - Growth mindset assessment

**Acceptance Criteria**:
- ✅ All 76 questions displayed with progress tracking
- ✅ Question types: Likert scale, multiple choice, text
- ✅ Answers saved automatically (every 5 questions)
- ✅ Resume functionality for incomplete assessments
- ✅ Time to complete: 20-30 minutes average
- ✅ Scoring algorithms validated by psychologists
- ✅ Results generated immediately upon completion
- ✅ Report includes domain scores and insights

**Database Tables**:
- `assessments`
- `assessment_questions`
- `assessment_submissions`
- `assessment_responses`
- `assessment_results`
- `domain_scores`

---

#### Journey Stage 4: Integrated Analysis & Personal Dashboard

**User Action**: User views comprehensive personality dashboard

**Requirements**:
- **REQ-020**: System SHALL display unified personality profile:
  - Overall personality summary (integrating all modalities)
  - MBTI personality type with full description
  - Top 5 core values with intensity scores
  - Strengths and natural talents
  - Areas for growth and development
  - Life purpose and destiny (Vedic perspective)
  - Communication style (MBTI + Handwriting + Vedic)
  - Relationship patterns
  - Career suitability
  - Health tendencies

- **REQ-021**: System SHALL provide confidence scores:
  - Data completeness percentage
  - Analysis confidence per modality
  - Recommendation reliability score
  - Prediction accuracy indicators
  - MBTI type certainty score
  - Values assessment completion level

**Acceptance Criteria**:
- ✅ Dashboard loads within 2 seconds
- ✅ All completed analyses displayed (Vedic + Psychological + MBTI + Values)
- ✅ Visual charts and graphs for key insights
- ✅ MBTI type prominently displayed with icon
- ✅ Values radar chart showing all 8 categories
- ✅ Downloadable PDF report (comprehensive)
- ✅ Shareable link generation (with privacy controls)
- ✅ Mobile-responsive dashboard
- ✅ Analysis explanations in plain language
- ✅ Option to explore detailed breakdowns

**Database Tables**:
- `individual_user_profiles`
- `integrated_analysis_results`
- `personal_dashboards`
- `mbti_results`
- `values_results`

---

#### Journey Stage 5: Partner Compatibility Testing

**User Action**: User invites partner(s) for compatibility analysis

**Requirements**:
- **REQ-018**: System SHALL support multi-partner compatibility:
  - User can invite unlimited partners
  - Each partnership has separate compatibility dashboard
  - Privacy-protected invitations (partner doesn't see other partners)
  - Partner can accept/decline invitation

- **REQ-019**: System SHALL calculate compatibility across dimensions:
  - **MBTI Personality Compatibility**:
    - Type pair dynamics (16x16 compatibility matrix)
    - Cognitive function harmony (Dom-Aux-Tert-Inf alignment)
    - Communication style compatibility
    - Conflict resolution approach match
    - Growth potential as couple
    - Challenge areas by type pairing
    - Relationship advice for type combination
  - **Values Alignment Compatibility**:
    - Core values overlap percentage (0-100%)
    - Conflicting values identification
    - Complementary values analysis
    - Long-term goals alignment
    - Family planning compatibility
    - Financial values alignment
    - Lifestyle preferences match
    - Compromise potential score
  - **Vedic Astrology Compatibility**:
    - Guna Milan (36-point matching system)
    - Nadi, Bhakoot, Gan doshas
    - Planetary harmony
    - Dasha period alignment
  - **Numerology Compatibility**:
    - Life Path harmony
    - Expression number compatibility
    - Soul Urge alignment
  - **Psychological Compatibility**:
    - Big Five personality trait alignment (OCEAN)
    - Attachment style compatibility
    - Communication style match
    - Conflict resolution compatibility
    - Emotional intelligence alignment
  - **Holistic Compatibility Score**:
    - Overall compatibility percentage (0-100%)
    - Dimension-wise breakdown (MBTI, Values, Vedic, Psychological)
    - Weighted scoring (customizable by user preference)
    - Strengths and challenges by dimension
    - Long-term sustainability prediction

**Acceptance Criteria**:
- ✅ Invitation sent via email with secure link
- ✅ Partner completes own analysis before compatibility
- ✅ Compatibility calculated only with mutual consent
- ✅ MBTI compatibility matrix for all 256 type pairings
- ✅ Values overlap calculated with visual Venn diagram
- ✅ Guna Milan follows traditional Vedic rules
- ✅ All compatibility dimensions weighted appropriately
- ✅ Results show specific insights per dimension
- ✅ Recommendations for relationship success by dimension
- ✅ Challenge areas highlighted with actionable advice
- ✅ Both partners can view results (with privacy controls)
- ✅ Compatibility report downloadable as PDF

**Database Tables**:
- `compatibility_partnerships`
- `compatibility_invitations`
- `compatibility_results`
- `mbti_compatibility_scores`
- `values_compatibility_scores`
- `vedic_compatibility_scores`
- `psychological_compatibility_scores`

---

#### Journey Stage 6: Future Predictions & Insights

**User Action**: User explores personalized future predictions

**Requirements**:
- **REQ-020**: System SHALL generate Vedic predictions:
  - Current Dasha period analysis
  - Upcoming Dasha transitions
  - Favorable and challenging periods
  - Relationship timeline predictions
  - Career and financial forecasts
  - Health and wellness insights
  - Spiritual growth opportunities

- **REQ-021**: System SHALL provide time-bound predictions:
  - Monthly predictions (next 12 months)
  - Yearly predictions (next 5 years)
  - Major life events timeline
  - Auspicious timings (Muhurat)

**Acceptance Criteria**:
- ✅ Predictions based on current planetary transits
- ✅ Dasha periods calculated accurately
- ✅ Timeline visualization with key dates
- ✅ Predictions updated monthly automatically
- ✅ Confidence scores for each prediction
- ✅ Explanations of astrological reasoning
- ✅ Remedies and recommendations provided
- ✅ Calendar integration for auspicious dates

**Database Tables**:
- `personal_predictions`
- `dasha_periods`
- `transit_predictions`
- `prediction_confidence_scores`

---

#### Journey Stage 7: Professional Coach Assignment & Support

**User Action**: User receives professional coaching support for relationship improvement

**Requirements**:
- **REQ-022**: System SHALL provide licensed relationship coach assignment:
  - Automatic or manual coach assignment by admin
  - Many-to-many coach-couple relationships
  - Primary coach designation per couple
  - Secondary/specialist coach support
  - Coach specialty matching (anxiety, addiction, trauma, etc.)
  - Coach availability and caseload management
  - Secure coach-couple messaging
  - Session scheduling and tracking

- **REQ-023**: System SHALL enable behavioral change programs:
  - **Bad Habits Breaking Program**:
    - Habit identification and pattern recognition
    - Trigger analysis (environmental, emotional, situational)
    - Replacement behavior development
    - Accountability tracking and reminders
    - Progress monitoring with relapse prevention
    - Partner support integration
    - Success milestone celebration
  - **Emotional Regulation Training**:
    - Emotion identification and labeling
    - Trigger mapping and early warning signs
    - De-escalation techniques (breathing, grounding, timeout)
    - Communication during emotional activation
    - Recovery and repair after conflicts
    - Partner empathy building
    - Resilience development

- **REQ-024**: System SHALL provide relationship improvement tools:
  - **Communication Skills Development**:
    - Active listening training
    - "I" statements and non-violent communication
    - Validation and empathy techniques
    - Conflict resolution frameworks
    - Difficult conversations guides
    - MBTI-based communication adaptation
  - **Intimacy Rebuilding**:
    - Emotional intimacy exercises
    - Physical affection reconnection
    - Trust rebuilding activities
    - Vulnerability practices
    - Date night planning
    - Love language application
  - **Personal Growth Challenges**:
    - Individual therapy goals
    - Relationship goals alignment
    - Growth mindset exercises
    - Self-awareness development
    - Accountability partnerships

**Acceptance Criteria**:
- ✅ Admin can assign/unassign coaches to couples
- ✅ Coaches can view all assigned couples in dashboard
- ✅ Coach specialties filter couples by need
- ✅ Habit tracking dashboard for couples
- ✅ Daily/weekly habit check-ins with reminders
- ✅ Trigger identification questionnaire
- ✅ Emergency de-escalation techniques accessible 24/7
- ✅ Coach can create custom behavioral programs
- ✅ Progress analytics for coaches (completion rates, engagement)
- ✅ Couple can message coach with 24-hour response SLA
- ✅ Session notes and treatment plans stored securely
- ✅ Relapse alerts sent to coach automatically
- ✅ Success metrics tracked (habits broken, emotional regulation improvement)

**Database Tables**:
- `coaches`
- `coach_assignments`
- `coaching_plans`
- `coaching_tasks`
- `habit_tracking`
- `emotional_regulation_logs`
- `coach_messages`
- `coach_session_notes`
- `behavioral_programs`
- `progress_metrics`

---

#### Journey Stage 8: AI Acharya - Intelligent Spiritual Advisor

**User Action**: User interacts with AI Acharya for guidance

**Requirements**:
- **REQ-025**: System SHALL provide AI-powered spiritual advisor:
  - Natural language chat interface
  - Context-aware responses (knows user's full analysis)
  - Answers questions about:
    - Birth chart interpretation
    - Compatibility insights
    - Future predictions
    - Remedies and solutions
    - Life path guidance
    - Relationship advice
  - References Vedic scriptures and wisdom
  - Provides personalized recommendations

- **REQ-023**: System SHALL maintain conversation context:
  - Chat history stored per user
  - Session continuity
  - Multi-turn conversations
  - Reference previous analyses
  - Learn user preferences

**Acceptance Criteria**:
- ✅ Chat interface loads within 1 second
- ✅ AI response time < 3 seconds
- ✅ Responses contextually relevant to user's data
- ✅ Answers cite specific chart features when applicable
- ✅ Maintains conversation history (last 50 messages)
- ✅ Handles both English and Hindi (transliterated)
- ✅ Provides culturally appropriate guidance
- ✅ Disclaimer that AI is for guidance, not professional consultation
- ✅ Option to export conversation

**Database Tables**:
- `ai_acharya_conversations`
- `chat_messages`
- `user_context_cache`

**AI Integration**:
- Large Language Model (Claude/GPT-4) with custom system prompt
- RAG (Retrieval Augmented Generation) for Vedic knowledge
- User profile injection for personalization

---

## 3. Non-Functional Requirements

### 3.1 Security Requirements

**REQ-024**: Data Encryption
- ✅ All sensitive data encrypted at rest (AES-256)
- ✅ All data encrypted in transit (TLS 1.3)
- ✅ Birth details, palm images, voice recordings encrypted
- ✅ Encryption keys rotated every 90 days
- ✅ Database backups encrypted

**REQ-025**: Authentication & Authorization
- ✅ Multi-factor authentication (MFA) optional for users
- ✅ Session timeout after 30 minutes of inactivity
- ✅ Password hashing using bcrypt (cost factor 12)
- ✅ JWT tokens with 24-hour expiration
- ✅ Role-based access control (RBAC)

**REQ-026**: Privacy Protection
- ✅ GDPR compliance (right to access, delete, portability)
- ✅ CCPA compliance (California Consumer Privacy Act)
- ✅ Data anonymization for research
- ✅ Consent management system
- ✅ Data retention policies (7 years max)
- ✅ Right to be forgotten implementation

### 3.2 Performance Requirements

**REQ-027**: Response Time
- ✅ Page load time < 2 seconds (95th percentile)
- ✅ API response time < 500ms (95th percentile)
- ✅ Birth chart calculation < 3 seconds
- ✅ Compatibility calculation < 5 seconds
- ✅ AI Acharya response < 3 seconds

**REQ-028**: Scalability
- ✅ Support 10,000 concurrent users
- ✅ Database queries optimized (< 100ms)
- ✅ Horizontal scaling capability
- ✅ CDN for static assets
- ✅ Caching strategy (Redis/Memcached)

**REQ-029**: Availability
- ✅ 99.9% uptime SLA
- ✅ Automated health checks every 1 minute
- ✅ Automated failover within 30 seconds
- ✅ Database replication (read replicas)
- ✅ Backup and disaster recovery plan

### 3.3 Usability Requirements

**REQ-030**: User Interface
- ✅ Mobile-responsive design (Bootstrap/Tailwind)
- ✅ Accessibility compliance (WCAG 2.1 AA)
- ✅ Support for screen readers
- ✅ Keyboard navigation
- ✅ Multi-language support (English, Hindi initially)
- ✅ Clear progress indicators
- ✅ Intuitive navigation

**REQ-031**: User Experience
- ✅ Onboarding tutorial for new users
- ✅ Contextual help and tooltips
- ✅ Error messages clear and actionable
- ✅ Form validation with inline feedback
- ✅ Graceful degradation for older browsers
- ✅ Progressive enhancement

---

## 4. Data Model & Schema Requirements

### 4.1 Core Entities

**REQ-032**: User Entity
```sql
users (Supabase Auth)
- id (UUID, primary key)
- email (unique, encrypted)
- encrypted_password
- email_confirmed_at
- created_at
- updated_at

user_profiles
- id (UUID, primary key, FK to users.id)
- full_name (encrypted)
- date_of_birth (encrypted)
- time_of_birth (encrypted)
- place_of_birth (encrypted)
- latitude (encrypted)
- longitude (encrypted)
- timezone
- gender
- phone_number (encrypted, optional)
- profile_photo_url
- created_at
- updated_at
```

**REQ-033**: Consent Entity
```sql
user_consents
- id (UUID, primary key)
- user_id (FK to users.id)
- consent_type (enum: birth_details, partner_sharing, coach_sharing, ai_access, store_results, research, recommendations, voice_video)
- granted (boolean)
- granted_at (timestamp)
- revoked_at (timestamp, nullable)
- ip_address
- user_agent
- created_at
- updated_at
```

**REQ-034**: Analysis Entities
```sql
astrology_birthdata
- id (UUID, primary key)
- user_id (FK to users.id)
- birth_datetime (timestamp with timezone)
- birth_location (geography point)
- ayanamsa (varchar, default 'Lahiri')
- chart_style (enum: north_indian, south_indian, east_indian)
- created_at

birth_chart_calculations
- id (UUID, primary key)
- astrology_birthdata_id (FK)
- rashi (varchar)
- nakshatra (varchar)
- lagna (varchar)
- planets (jsonb) -- all planetary positions
- houses (jsonb) -- 12 house cusps
- aspects (jsonb) -- planetary aspects
- yogas (jsonb) -- planetary combinations
- doshas (jsonb) -- afflictions
- dasha_periods (jsonb) -- Vimshottari dasha
- ashtakavarga (jsonb)
- calculation_timestamp
- chart_image_url
- created_at

vedic_analysis_results
- id (UUID, primary key)
- birth_chart_id (FK)
- personality_summary (text)
- strengths (jsonb)
- weaknesses (jsonb)
- life_purpose (text)
- career_suitability (jsonb)
- relationship_patterns (jsonb)
- health_tendencies (jsonb)
- spiritual_insights (jsonb)
- confidence_score (decimal)
- generated_at
- created_at

palmistry_submissions
- id (UUID, primary key)
- user_id (FK to users.id)
- left_hand_image_url (encrypted)
- right_hand_image_url (encrypted)
- dominant_hand (enum: left, right, both)
- image_quality_score (decimal)
- created_at

palm_analysis_results
- id (UUID, primary key)
- palmistry_submission_id (FK)
- major_lines (jsonb) -- heart, head, life, fate
- minor_lines (jsonb) -- marriage, sun, mercury, etc.
- mounts (jsonb) -- jupiter, saturn, apollo, etc.
- hand_shape (varchar)
- finger_ratios (jsonb)
- personality_traits (jsonb)
- relationship_indicators (jsonb)
- career_indicators (jsonb)
- health_indicators (jsonb)
- confidence_score (decimal)
- generated_at
- created_at

numerology_profiles
- id (UUID, primary key)
- user_id (FK to users.id)
- full_birth_name (encrypted)
- current_name (encrypted, optional)
- life_path_number (integer)
- expression_number (integer)
- soul_urge_number (integer)
- personality_number (integer)
- birthday_number (integer)
- created_at

numerology_analysis_results
- id (UUID, primary key)
- numerology_profile_id (FK)
- life_purpose (text)
- natural_talents (jsonb)
- hidden_motivations (text)
- social_persona (text)
- personal_year_number (integer)
- yearly_predictions (jsonb)
- confidence_score (decimal)
- generated_at
- created_at

handwriting_submissions
- id (UUID, primary key)
- user_id (FK to users.id)
- sample_image_url (encrypted)
- sample_text (text)
- word_count (integer)
- image_quality_score (decimal)
- created_at

graphology_analysis_results
- id (UUID, primary key)
- handwriting_submission_id (FK)
- slant (varchar)
- pressure (varchar)
- size (varchar)
- spacing (jsonb)
- margins (jsonb)
- letter_formations (jsonb)
- signature_analysis (jsonb)
- personality_traits (jsonb)
- emotional_patterns (jsonb)
- communication_style (jsonb)
- confidence_score (decimal)
- generated_at
- created_at

voice_submissions
- id (UUID, primary key)
- user_id (FK to users.id)
- audio_file_url (encrypted)
- duration_seconds (integer)
- audio_quality_score (decimal)
- transcription (text, optional)
- created_at

voice_analysis_results
- id (UUID, primary key)
- voice_submission_id (FK)
- pitch (jsonb)
- tone (jsonb)
- pace (jsonb)
- pauses (jsonb)
- vocal_energy (decimal)
- speech_patterns (jsonb)
- personality_traits (jsonb)
- emotional_state (jsonb)
- confidence_score (decimal)
- generated_at
- created_at

assessments
- id (UUID, primary key)
- name (varchar)
- description (text)
- version (varchar)
- total_questions (integer)
- domains (jsonb) -- 22 domains
- created_at

assessment_questions
- id (UUID, primary key)
- assessment_id (FK)
- domain (varchar)
- question_text (text)
- question_type (enum: likert, multiple_choice, text)
- options (jsonb, nullable)
- scoring_rule (jsonb)
- created_at

assessment_submissions
- id (UUID, primary key)
- user_id (FK to users.id)
- assessment_id (FK)
- started_at
- completed_at (nullable)
- progress_percentage (decimal)
- status (enum: in_progress, completed, abandoned)

assessment_responses
- id (UUID, primary key)
- submission_id (FK)
- question_id (FK)
- response_value (text)
- score (decimal, nullable)
- answered_at

assessment_results
- id (UUID, primary key)
- submission_id (FK)
- overall_score (decimal)
- domain_scores (jsonb)
- personality_traits (jsonb) -- Big Five OCEAN
- attachment_style (varchar)
- communication_style (varchar)
- conflict_resolution_style (varchar)
- life_values (jsonb)
- relationship_readiness (decimal)
- emotional_intelligence (decimal)
- growth_mindset_score (decimal)
- six_human_needs (jsonb) -- Tony Robbins
- generated_at
- created_at
```

**REQ-035**: Integration & Dashboard Entities
```sql
individual_user_profiles
- id (UUID, primary key)
- user_id (FK to users.id)
- profile_completeness (decimal) -- 0-100%
- analyses_completed (jsonb) -- which modalities done
- integrated_personality_summary (text)
- strengths (jsonb)
- growth_areas (jsonb)
- life_purpose (text)
- communication_style (jsonb)
- relationship_patterns (jsonb)
- career_suitability (jsonb)
- health_tendencies (jsonb)
- overall_confidence_score (decimal)
- last_updated_at
- created_at

integrated_analysis_results
- id (UUID, primary key)
- user_profile_id (FK)
- vedic_analysis_id (FK, nullable)
- palm_analysis_id (FK, nullable)
- numerology_analysis_id (FK, nullable)
- graphology_analysis_id (FK, nullable)
- voice_analysis_id (FK, nullable)
- assessment_result_id (FK, nullable)
- synthesis_report (jsonb) -- unified insights
- confidence_by_modality (jsonb)
- created_at
```

**REQ-036**: Compatibility Entities
```sql
compatibility_partnerships
- id (UUID, primary key)
- user1_id (FK to users.id)
- user2_id (FK to users.id)
- partnership_type (enum: romantic, friendship, business)
- status (enum: pending, active, inactive)
- created_at
- updated_at

compatibility_invitations
- id (UUID, primary key)
- partnership_id (FK)
- inviter_id (FK to users.id)
- invitee_email (encrypted)
- invitation_token (uuid, unique)
- status (enum: pending, accepted, declined, expired)
- sent_at
- responded_at (nullable)
- expires_at

compatibility_results
- id (UUID, primary key)
- partnership_id (FK)
- overall_compatibility_score (decimal) -- 0-100%
- vedic_compatibility_score_id (FK, nullable)
- numerology_compatibility_score_id (FK, nullable)
- psychological_compatibility_score_id (FK, nullable)
- strengths (jsonb)
- challenges (jsonb)
- recommendations (jsonb)
- confidence_score (decimal)
- generated_at
- created_at

vedic_compatibility_scores
- id (UUID, primary key)
- compatibility_result_id (FK)
- guna_milan_score (integer) -- out of 36
- nadi_dosha (boolean)
- bhakoot_dosha (boolean)
- gan_dosha (boolean)
- manglik_status (jsonb) -- both partners
- planetary_harmony (jsonb)
- dasha_alignment (jsonb)
- detailed_breakdown (jsonb)
- created_at

psychological_compatibility_scores
- id (UUID, primary key)
- compatibility_result_id (FK)
- personality_match (decimal)
- communication_compatibility (decimal)
- conflict_resolution_compatibility (decimal)
- values_alignment (decimal)
- emotional_compatibility (decimal)
- attachment_style_compatibility (jsonb)
- life_goals_alignment (decimal)
- detailed_breakdown (jsonb)
- created_at
```

**REQ-037**: Prediction Entities
```sql
personal_predictions
- id (UUID, primary key)
- user_id (FK to users.id)
- prediction_type (enum: monthly, yearly, life_event, muhurat)
- time_period_start (date)
- time_period_end (date)
- predictions (jsonb) -- array of predictions
- confidence_score (decimal)
- generated_at
- expires_at
- created_at

dasha_periods
- id (UUID, primary key)
- birth_chart_id (FK)
- dasha_level (enum: mahadasha, antardasha, pratyantardasha)
- planet (varchar)
- start_date (date)
- end_date (date)
- effects (jsonb)
- favorable (boolean)
- remedies (jsonb)
- created_at

transit_predictions
- id (UUID, primary key)
- user_id (FK to users.id)
- planet (varchar)
- transit_date (date)
- from_house (integer)
- to_house (integer)
- effects (jsonb)
- intensity (decimal)
- duration_days (integer)
- created_at
```

**REQ-038**: AI Acharya Entities
```sql
ai_acharya_conversations
- id (UUID, primary key)
- user_id (FK to users.id)
- conversation_title (varchar, auto-generated)
- started_at
- last_message_at
- message_count (integer)
- created_at

chat_messages
- id (UUID, primary key)
- conversation_id (FK)
- role (enum: user, assistant)
- message_content (text)
- context_used (jsonb) -- what user data was referenced
- timestamp
- tokens_used (integer)

user_context_cache
- id (UUID, primary key)
- user_id (FK to users.id)
- context_summary (jsonb) -- cached user profile summary for AI
- last_updated_at
- expires_at
```

---

## 5. Integration Requirements

### 5.1 Third-Party Integrations

**REQ-039**: Vedic Astrology API
- Provider: Swiss Ephemeris or custom calculation engine
- Purpose: Birth chart calculations
- Data: Planetary positions, house cusps, aspects
- SLA: 99.9% availability, < 1s response time

**REQ-040**: AI/ML Services
- Provider: OpenAI GPT-4 or Anthropic Claude
- Purpose: AI Acharya natural language processing
- Features: Chat completion, context injection
- SLA: < 3s response time

**REQ-041**: Image Analysis AI
- Provider: Custom TensorFlow/PyTorch models
- Purpose: Palmistry and handwriting analysis
- Features: Feature extraction, pattern recognition
- SLA: < 5s processing time

**REQ-042**: Voice Analysis AI
- Provider: Custom audio processing models
- Purpose: Voice feature extraction and analysis
- Features: Pitch detection, tone analysis, emotion recognition
- SLA: < 3s processing time

**REQ-043**: Payment Gateway (Future)
- Provider: Razorpay or Stripe
- Purpose: Subscription and premium feature payments
- Features: Recurring billing, refunds, invoicing
- Compliance: PCI DSS Level 1

---

## 6. Implementation Phases

### Phase 1: Foundation (Weeks 1-4)
- User registration and authentication
- Privacy consent management
- User profile creation
- Database schema implementation
- Basic UI/UX framework

**Success Criteria**:
- Users can register and log in
- Profile creation functional
- Consent management operational
- Database RLS policies active

### Phase 2: Core Analysis Modules (Weeks 5-12)
- Vedic astrology calculation engine
- Palmistry submission and analysis
- Numerology calculator
- Handwriting analysis
- Voice analysis
- Psychological assessment

**Success Criteria**:
- All analysis modalities functional
- Results generated accurately
- Analysis confidence scores calculated
- Results stored encrypted

### Phase 3: Integration & Dashboard (Weeks 13-16)
- Individual user dashboard
- Integrated analysis synthesis
- Multi-modal insights
- Recommendation engine
- PDF report generation

**Success Criteria**:
- Dashboard displays all analyses
- Unified personality profile generated
- Downloadable reports functional
- Shareable links working

### Phase 4: Compatibility System (Weeks 17-20)
- Partner invitation system
- Multi-partner support
- Vedic compatibility (Guna Milan)
- Psychological compatibility
- Numerological compatibility
- Compatibility dashboard

**Success Criteria**:
- Users can invite multiple partners
- Compatibility calculated across dimensions
- Results accessible to both partners
- Privacy controls enforced

### Phase 5: Predictions & AI Acharya (Weeks 21-24)
- Dasha period calculations
- Transit predictions
- Future timeline generation
- AI Acharya chat interface
- RAG for Vedic knowledge
- Context-aware responses

**Success Criteria**:
- Predictions generated monthly/yearly
- AI Acharya responds accurately
- Conversation context maintained
- Vedic knowledge integrated

### Phase 6: Optimization & Launch (Weeks 25-28)
- Performance optimization
- Security hardening
- Accessibility compliance
- Multi-language support
- Marketing website
- Production deployment

**Success Criteria**:
- Performance metrics met
- Security audit passed
- GDPR/CCPA compliance verified
- Public beta launch

---

## 7. Acceptance Criteria Summary

| Requirement Category | Total Requirements | Acceptance Criteria | Status |
|---------------------|-------------------|---------------------|---------|
| User Registration | 2 | 8 | Pending |
| Privacy Consent | 1 | 7 | Pending |
| Vedic Astrology | 2 | 8 | Pending |
| Palmistry | 2 | 8 | Pending |
| Numerology | 2 | 7 | Pending |
| Handwriting Analysis | 2 | 7 | Pending |
| Voice Analysis | 2 | 7 | Pending |
| **MBTI Personality Assessment** | **2** | **8** | **Pending** |
| **Values Analysis** | **2** | **8** | **Pending** |
| Psychological Assessment (CBT + Gottman) | 2 | 8 | Pending |
| Individual Dashboard | 2 | 10 | Pending |
| Partner Compatibility | 2 | 12 | Pending |
| Future Predictions | 2 | 8 | Pending |
| **Professional Coach Support** | **3** | **13** | **Pending** |
| AI Acharya | 2 | 9 | Pending |
| Security | 3 | 18 | Pending |
| Performance | 3 | 12 | Pending |
| Usability | 2 | 13 | Pending |
| Data Model | 7 | N/A | Pending |
| Integrations | 5 | N/A | Pending |
| **TOTAL** | **50** | **169** | **0% Complete** |

**New Requirements Added:**
- ✨ MBTI Personality Type Assessment (16 personality types, cognitive functions)
- ✨ Values Analysis & Alignment (8 core value categories, compatibility scoring)
- ✨ Professional Coach Support System (behavioral change, emotional regulation, habit breaking)

---

## 8. Dependencies & Constraints

### Technical Dependencies
- Supabase (PostgreSQL, Auth, Storage, Real-time)
- Swiss Ephemeris library (Vedic calculations)
- OpenAI/Anthropic API (AI Acharya)
- TensorFlow/PyTorch (Image/Voice analysis)
- React 18 + TypeScript + Vite
- Tailwind CSS (UI framework)

### Business Constraints
- Budget: To be determined
- Timeline: 28 weeks (7 months)
- Team: Full-stack developers, AI/ML engineers, UX designer
- Compliance: GDPR, CCPA, data encryption

### External Dependencies
- Astrology calculation accuracy
- AI model training data
- Third-party API availability
- Payment gateway integration (Phase 7)

---

## 9. Risks & Mitigation

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Astrology calculation accuracy | High | Medium | Use proven Swiss Ephemeris, validate against standard software |
| AI model accuracy for image/voice | High | Medium | Train with large datasets, provide confidence scores |
| Privacy breach | Critical | Low | End-to-end encryption, security audits, RLS policies |
| Performance degradation | High | Medium | Load testing, caching strategy, database optimization |
| Third-party API downtime | Medium | Medium | Fallback mechanisms, SLA monitoring, graceful degradation |
| User adoption | High | Medium | Clear value proposition, free tier, testimonials |
| Cultural sensitivity | Medium | Low | Expert review of Vedic content, disclaimers |

---

## 10. Success Metrics (KPIs)

### Technical KPIs
- System uptime: >99.9%
- Page load time: <2 seconds
- API response time: <500ms
- Database query time: <100ms
- Error rate: <0.1%

### Business KPIs
- User registration: 1,000 users in first month
- Analysis completion: >75% of registered users
- Partner invitations: Avg 2-3 per user
- AI Acharya engagement: >60% of users
- User satisfaction: >4.5/5.0
- Retention rate: >70% after 30 days

### Product KPIs
- Privacy consent acceptance: >90%
- Multi-modal analysis completion: >50% complete 3+ modalities
- Compatibility test completion: >60% of invited partners respond
- AI Acharya conversation length: Avg 10+ messages
- Prediction engagement: >50% of users view predictions monthly

---

## Appendix A: Glossary

- **Vedic Astrology (Jyotish)**: Ancient Indian system of astrology based on sidereal zodiac
- **Kundali**: Birth chart showing planetary positions at time of birth
- **Guna Milan**: 36-point Vedic compatibility matching system
- **Dasha**: Planetary period system predicting life events
- **Nakshatra**: One of 27 lunar mansions in Vedic astrology
- **Ayanamsa**: Precession of equinoxes correction (Lahiri most common)
- **Palmistry (Hast Rekha)**: Analysis of palm lines, mounts, and hand features
- **Numerology (Ank Jyotish)**: Study of numbers derived from name and birth date
- **Graphology**: Analysis of handwriting to determine personality traits
- **AI Acharya**: AI-powered spiritual advisor based on Vedic wisdom
- **OCEAN**: Big Five personality traits (Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism)
- **CBT**: Cognitive Behavioral Therapy
- **RLS**: Row Level Security (database access control)
- **GDPR**: General Data Protection Regulation
- **CCPA**: California Consumer Privacy Act

---

## Document Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Product Owner | | | |
| Technical Lead | | | |
| Security Officer | | | |
| Compliance Officer | | | |

---

**End of Product Requirements Document**
