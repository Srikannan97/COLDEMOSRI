# 🌟 HeartConnect Couples Therapy Portal

A comprehensive digital platform for relationship coaching and therapy that integrates with PoojaBharat's complete business ecosystem, featuring automated analysis, personalized coaching plans, spiritual insights, and seamless integration with the AI-powered marketing platform.

## 🎯 **Application Overview**

**HeartConnect Therapy Portal** (connect.poojabharat.com) is the relationship coaching component of the PoojaBharat ecosystem, working alongside the AI Marketing Portal (support.poojabharat.com) to provide coaches with complete business and therapeutic tools:

### **🏥 Therapy Portal Features:**
- **📊 Comprehensive relationship assessment** across 10 core domains
- **🤖 Automated coaching plan generation** based on assessment results  
- **🔮 Optional spiritual insights** through palmistry, astrology, and numerology
- **💬 Direct coach-couple communication** with task management
- **📈 Progress tracking and analytics** for both couples and coaches
- **🔒 Privacy-first design** with granular consent management

### **📈 Marketing Portal Integration (support.poojabharat.com):**
- **🤖 AI Marketing Agent** - Revolutionary 6-step content creation
- **🎥 Automated Webinar System** - EverWebinar-style delivery with 100+ slides
- **📚 eBook Generation Agent** - British English novel-like content
- **💼 Complete Business Suite** - CRM, invoicing (GST), team management
- **📧 Email Marketing Automation** - Campaigns and nurture sequences
- **🎯 54-Point Client Discovery** - Automated customer profiling
- **💰 Credit-Based Pricing** - 1 free product, $47 AUD additional modules

### **🔄 Cross-Portal Benefits for Coaches:**
- **Morning:** Manage couple therapy sessions and assessments
- **Afternoon:** Generate marketing content and run automated webinars
- **Evening:** Follow up with marketing leads and therapy clients
- **Unified Business:** Therapy success fuels marketing credibility
## 👥 **Target Users**

- **💕 Couples** seeking relationship improvement and professional coaching guidance
- **👨‍⚕️ Professional relationship coaches** who want to provide excellent therapy AND grow their business
- **🏢 Coaching practice owners** managing teams and scaling their therapeutic services
- **🎯 Business-minded therapists** who understand that helping couples requires sustainable business practices

---

## 🏗️ **Ecosystem Architecture**

### **🌟 PoojaBharat HeartConnect Complete Ecosystem**
```
PoojaBharat Platform (Shared Database):
├── 🏥 Therapy Portal (connect.poojabharat.com) - THIS APPLICATION
│   ├── 40-question relationship assessment (10 domains)
│   ├── Automated coaching plan generation
│   ├── Individual partner task management
│   ├── Coach-couple communication system
│   ├── Spiritual insights (palmistry, astrology, numerology)
│   └── Progress tracking and analytics
│
└── 📈 Marketing Portal (support.poojabharat.com) - BUSINESS PLATFORM
    ├── 🤖 AI Marketing Agent (6-step content creation)
    ├── 🎥 Automated Webinar System (100+ slides, dummy attendees)
    ├── 📚 eBook Generation Agent (13-15 chapters, British English)
    ├── 💼 Professional CRM (lead scoring, lifecycle management)
    ├── 🧾 GST-Compliant Invoicing (Australian tax compliance)
    ├── 👥 Team Management (5 permission levels)
    ├── 📧 Email Marketing Automation (sequences, campaigns)
    ├── 🎯 54-Point Client Discovery Framework
    ├── 📊 Advanced Business Analytics
    └── 💰 Business Module System (1 free, $47 AUD additional)
```
### **Tech Stack**
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Storage + RLS)
- **Routing**: React Router v6 with protected routes
- **Styling**: Tailwind CSS with dark/light themes
- **Deployment**: Railway.com optimized with health checks

### **Database Design**

#### **🔄 Cross-Portal Integration**
```sql
-- SHARED AUTHENTICATION (both portals)
user_profiles         -- Coaches use both therapy AND marketing portals
├── therapy_features: couple management, assessments, coaching
├── marketing_features: CRM, campaigns, webinars, AI content
├── tier_limits: 'free' therapy coaching, marketing credits system
└── cross_portal_access: seamless switching for professional users

team_members         -- Marketing portal team management
├── business_accounts: multi-coach practices  
├── permission_levels: Owner > Admin > Manager > Member > Viewer
└── shared_access: team members can access coach's therapy clients
```

#### **🔐 Core User Management**
```sql
user_profiles     -- Primary profiles (marketing portal compatible)
app_users         -- Therapy portal specific data  
couples           -- Couple relationships with unique pair codes
couple_members    -- Partner assignments (A/B) within couples
```

#### **📝 Assessment System**
```sql
assessments       -- Available relationship assessments (40 questions)
questions         -- Multi-domain questionnaire items
question_options  -- Multiple choice answer options
submissions       -- User assessment attempts  
responses         -- Individual question answers
```

#### **🎯 Coaching & Analysis**
```sql
coaching_plans         -- Automated and manual therapy plans
coaching_tasks         -- Individual partner assignments  
relationship_analysis  -- AI-generated insights and recommendations
therapy_sessions       -- Session planning and tracking
progress_tracking      -- Goal and milestone monitoring
```

#### **💬 Communication**
```sql
partner_messages  -- Coach-to-individual-partner messaging
messages          -- General couple communication
consents          -- Privacy and sharing preferences (7 controls)
```

#### **🔮 Spiritual Insights**
```sql
palmistry_submissions  -- Hand photo analysis data
astrology_birthdata    -- Birth chart information  
numerology_profiles    -- Life path and personality numbers
```

---

## 🚀 **How The Application Works**

### **1. 📝 User Registration & Role Assignment**

#### **For Couples**
```
Landing Page → Registration Choice → Create/Join Couple → Consent Setup → Assessment → Dashboard
```

- **Partner A** creates couple account → gets unique pair code
- **Partner B** joins using pair code → becomes linked  
- **Automatic role assignment** based on creation vs joining
- **Cross-linked profiles** for shared insights

#### **For Coaches**
```
Coach Landing → Email Validation → Login → Coach Dashboard → Client Management
```

- **Email whitelist validation**: 
  - `poojaset@gmail.com` (Pooja - Lead Therapist)
  - `bharat.consultant@gmail.com` (Bharat - Senior Coach)
  - `support@poojabharat.com` (System Admin)
- **Cross-portal navigation** to marketing tools
- **Role-based feature access** with proper permissions

### **2. 🧠 Assessment Journey (40 Questions)**

#### **10 Relationship Domains Assessed:**
```typescript
1. Communication   - Conflict resolution, listening skills
2. Trust          - Reliability, transparency, vulnerability  
3. Conflict       - Argument patterns, resolution strategies
4. Intimacy       - Emotional/physical connection
5. Time           - Quality time, priorities, schedules
6. Money          - Financial goals, spending habits
7. Family         - Relatives, children, boundaries
8. Responsibility - Household, decision-making
9. Repair         - Forgiveness, healing, growth
10. Wellbeing     - Mental health, self-care, support
```

#### **Question Types:**
- **📊 Likert Scale** (1-5 rating questions) - 32 questions
- **🔘 Multiple Choice** (predefined options) - 6 questions  
- **✍️ Text Response** (open-ended reflection) - 2 questions

### **3. 🤖 Automated Analysis Engine**

```typescript
Assessment Complete → Domain Scoring → Gap Analysis → Risk Calculation → Plan Generation
```

#### **Analysis Components:**
- **Domain scoring** (0-100% for each area using weighted averages)
- **Partner compatibility** gap analysis (identifies misalignment)
- **Risk index calculation** (0-100, relationship stability indicator)
- **Strength identification** (domains scoring >75% with <15 point gaps)
- **Growth opportunities** (domains scoring <60% or >20 point gaps)

#### **🎯 Coaching Plan Generation:**
- **Automated task creation** based on assessment results
- **Personalized recommendations** for each partner individually
- **Timeline-based milestones** with progress tracking
- **Coach customization** options for plan modification

### **4. 🔮 Spiritual Insights (Optional)**

#### **🤚 Palmistry Module**
```
Photo Upload → Hand Analysis → Personality Traits → Relationship Indicators
```
- **Secure image storage** in Supabase with privacy controls
- **Dominant hand preference** selection
- **Privacy controls** for sharing with partner/coach

#### **⭐ Astrology Module**  
```
Birth Data → Vedic Chart Calculation → Compatibility Analysis → Timing Insights
```
- **Vedic astrology** calculations with cultural sensitivity
- **Precise birth timing** (date, time, place, timezone)
- **Compatibility scoring** between partners
- **Relationship timing** recommendations

#### **🔢 Numerology Module**
```
Birth Date + Name → Core Numbers → Personality Analysis → Couple Compatibility
```
- **Life Path Number** (life purpose and direction)
- **Expression Number** (talents and abilities)  
- **Soul Urge Number** (inner desires and motivations)

### **5. 📊 Dual Dashboard System**

#### **For Couples - Monitoring Dashboard**
- **Relationship health overview** with visual domain scoring
- **Domain-by-domain breakdown** showing both partner scores
- **Risk assessment** with actionable recommendations
- **Progress tracking** over time with trend analysis
- **Spiritual insights summary** (when consented)

#### **For Couples - Action Dashboard**  
- **Active task management** with completion tracking
- **Coach-assigned tasks** with deadlines and instructions
- **Direct messaging** with assigned coaches
- **Goal setting and milestone** tracking
- **Resource library** with exercises and tools

#### **For Coaches - Client Management**
- **Client couple overview** with risk-based prioritization
- **Assessment completion status** for both partners
- **Automated plan review** and customization tools
- **Individual partner communication** and task assignment
- **Progress analytics** and intervention recommendations

### **6. 💬 Coach-Couple Communication System**

```typescript
Coach → Select Partner → Send Message → Task Assignment → Progress Feedback
```

#### **Professional Messaging Features:**
- **Individual partner communication** (coach to Partner A or B separately)
- **Task-specific discussions** with contextual threading
- **File sharing** capabilities for resources and exercises
- **Read receipts** and delivery confirmation
- **Message categorization** (coaching feedback, check-in, encouragement, concern)

#### **Task Management:**
- **Custom task creation** by coaches with due dates
- **Progress tracking** with percentage completion
- **Partner notes** and coach feedback loops
- **Automated task generation** from assessment results

---

## 🔒 **Privacy & Security Architecture**

### **🛡️ Granular Consent Management System**
```typescript
Privacy Controls Available:
- share_with_partner: boolean      // Cross-partner data sharing
- share_with_coach: boolean        // Coach access to analysis insights  
- allow_raw_text: boolean          // Coach access to written responses
- allow_palmistry: boolean         // Enable palmistry insights module
- allow_astrology: boolean         // Enable astrology insights module  
- allow_numerology: boolean        // Enable numerology insights module
- share_media_with_coach: boolean  // Photo sharing permissions (palm images)
```

### **🔐 Security Features:**
- **Row Level Security (RLS)** enforced on all database tables
- **Role-based access control** preventing unauthorized data access
- **Consent-aware data sharing** throughout the entire system
- **Secure file uploads** with proper storage policies and access controls
- **Email validation** for coach registration with whitelist
- **Session management** with automatic token refresh

---

## 🎨 **User Experience & Design**

### **🎨 Design System:**
- **Dark/Light mode toggle** with system preference detection
- **Consistent color palette** (teal primary, rose accent) with accessibility compliance
- **Smooth transitions** and micro-interactions throughout
- **Mobile-responsive design** across all components and dashboards
- **Professional, therapy-focused** visual design language

### **♿ Accessibility Features:**
- **WCAG 2.1 AA compliance** with proper contrast ratios
- **Keyboard navigation** support throughout application
- **Screen reader compatibility** with comprehensive ARIA labels
- **Focus management** for optimal user experience
- **High contrast mode** support for visual accessibility

---

## 🚀 **Getting Started**

### **📋 Prerequisites**
- Node.js 18+ and npm
- Supabase project with provided database schema
- Railway.com account for deployment
- Environment variables configured

### **⚡ Installation & Setup**

```bash
# 1. Clone and install
git clone <repository-url>
cd heartconnect-therapy-portal
npm install

# 2. Database Setup
# Apply these migrations to your Supabase project:
# - supabase/migrations/20250819034547_shrill_frost.sql (existing schema)
# - supabase/migrations/create_complete_database_schema.sql (therapy tables)

# 3. Environment Configuration
cp .env.example .env
# Add your Supabase credentials to .env

# 4. Configure Server-Side Environment Variables
# In Railway dashboard, add these SECURE variables:
# RESEND_API_KEY=your_resend_api_key
# OPENAI_API_KEY=your_openai_api_key (optional)
# ANTHROPIC_API_KEY=your_anthropic_api_key (optional)

# 4. Start Development
npm run dev
```

### **🔑 Environment Variables**
```bash
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# User Role Configuration  
VITE_ADMIN_EMAIL=support@poojabharat.com
VITE_COACH_EMAILS=poojaset@gmail.com,bharat.consultant@gmail.com

# Application Configuration
VITE_APP_NAME=HeartConnect Therapy Portal
VITE_APP_URL=https://your-app.railway.app

# Marketing Portal Integration (for coaches)
VITE_MARKETING_PORTAL_URL=https://your-marketing-portal.railway.app
```

### **👤 Default Users**
Pre-configured professional users:
- **🔧 Admin**: `support@poojabharat.com` (full system access)
- **👩‍⚕️ Coach 1**: `poojaset@gmail.com` (Pooja - therapy + marketing access)
- **👨‍⚕️ Coach 2**: `bharat.consultant@gmail.com` (Bharat - therapy + marketing access)

---

## 📊 **Core Features Breakdown**

### **🧪 Assessment Engine**
- **40 comprehensive questions** across 10 relationship domains
- **Weighted scoring system** for accurate analysis
- **Multiple question types** (Likert scale, multiple choice, text)
- **Real-time progress saving** with automatic recovery
- **Partner-specific analysis** with gap identification

### **🤖 Automated Coaching Intelligence**
- **AI-powered plan generation** based on assessment results
- **Risk-based task prioritization** for maximum impact
- **Personalized recommendations** for each partner individually
- **Progress milestones** with celebration triggers
- **Coach customization** and override capabilities

### **🔮 Spiritual Insights Integration**
- **Optional modules** with complete privacy controls
- **Cultural sensitivity** in spiritual content presentation  
- **Secure media handling** for palmistry photo uploads
- **Integration with main analysis** when consent is provided
- **Professional interpretation** guidelines for coaches

### **💬 Professional Communication Platform**
- **Real-time messaging** between coaches and individual partners
- **Task-focused discussions** with context preservation
- **Progress feedback loops** for continuous improvement
- **Professional boundaries** with appropriate communication guidelines
- **Message categorization** and priority handling

---

## 📈 **Analytics & Insights**

### **👫 For Couples:**
- **Relationship health scoring** across all 10 domains
- **Partner comparison** with gap analysis visualization
- **Progress visualization** over time with trend analysis
- **Goal achievement tracking** with milestone celebrations
- **Personalized improvement** recommendations with action steps

### **👨‍⚕️ For Coaches:**
- **Client portfolio overview** with risk-based prioritization
- **Assessment completion rates** and engagement metrics
- **Intervention effectiveness** tracking and analytics
- **Practice analytics** and business insights
- **Professional development** recommendations

---

## 🛠️ **Production Deployment**

### **🚂 Railway.com Configuration**
```toml
[build]
  builder = "nixpacks"
  buildCommand = "npm run build"

[deploy]  
  startCommand = "npm run preview"
  restartPolicyType = "on_failure"
  restartPolicyMaxRetries = 3

[env]
  NODE_ENV = "production"
```

### **✅ Production Checklist**
- [ ] **Supabase project** configured with all migrations applied
- [ ] **Environment variables** set in Railway dashboard
- [ ] **Database migrations** applied in correct order
- [ ] **Default coach users** created via migration
- [ ] **SSL certificate** configured automatically by Railway
- [ ] **Health checks** and monitoring enabled
- [ ] **Row Level Security** policies tested and verified

### **📊 Database Migration Order**
1. **`20250819034547_shrill_frost.sql`** - Existing marketing portal schema
2. **`create_complete_database_schema.sql`** - Complete therapy tables, views, and default data

---

## 🔄 **Complete User Journeys**

### **💑 Couple Experience Flow**
```
1. Landing Page → Choose "Get Started"
2. Registration → Create New or Join Partner  
3. Account Creation → Email/Password + Names
4. Consent Management → 7 Privacy Controls
5. Assessment → 40 Questions Across 10 Domains
6. Dashboard Access → Monitoring + Action Dashboards
7. Ongoing Coaching → Tasks, Messages, Progress Tracking
```

### **👨‍⚕️ Coach Experience Flow (Cross-Portal)**  
```
MORNING (Therapy Portal - connect.poojabharat.com):
1. Login → Client Portfolio with Risk Prioritization
2. Review → New assessment completions and high-risk couples
3. Communicate → Individual partner messaging and task assignment
4. Conduct → Therapy sessions and progress monitoring

AFTERNOON (Marketing Portal - support.poojabharat.com):
1. Switch Portal → AI Marketing Agent for content creation
2. Generate → Webinar slides and social media content from therapy insights
3. Automate → Tuesday 6:30 PM AEST webinar with 45+ dummy attendees
4. Convert → Marketing leads to therapy clients
5. Invoice → GST-compliant billing for all services

INTEGRATION BENEFITS:
- Therapy success stories → Marketing credibility content
- Marketing leads → New therapy couple clients
- Business growth → More time for quality therapy delivery
- Unified platform → Professional coaching practice management
```

---

## 🧪 **Development Workflow**

### **Local Development**
```bash
npm run dev          # Start development server
npm run type-check   # TypeScript validation  
npm run lint         # Code quality checks
npm run build        # Production build
npm run preview      # Test production build locally
```

### **🗄️ Database Development**
```bash
# Generate TypeScript types from Supabase
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/supabase.ts

# Local development (if using Supabase CLI)
npx supabase start
npx supabase migration up
npx supabase db reset
```

---

## 🔮 **Future Development Roadmap**

### **🎯 Phase 1: Enhanced Analytics (Q2 2025)**
- **Advanced progress visualization** with interactive charts
- **Predictive relationship modeling** using historical assessment data
- **Benchmark comparisons** against anonymized cohort data
- **Detailed spiritual insight reports** with professional interpretation

### **🤖 Phase 2: AI Integration (Q3 2025)**  
- **LLM-powered coaching suggestions** for more personalized guidance
- **Automated conflict resolution** guidance based on communication patterns
- **Intelligent task recommendations** that adapt to couple progress
- **Natural language progress** summaries and insights generation

### **🎥 Phase 3: Expanded Therapeutic Tools (Q4 2025)**
- **Video session integration** with recording and analysis capabilities
- **Couple meditation guidance** with guided audio exercises
- **Crisis intervention protocols** with emergency support contacts
- **Group therapy modules** for couples cohorts and workshops

### **🌟 Phase 4: Advanced Spiritual Insights (Q1 2026)**
- **Professional astrologer** consultation booking integration
- **Advanced palmistry analysis** with AI-powered trait detection
- **Tarot guidance integration** for relationship question exploration
- **Chakra balancing** assessments and personalized recommendations

---

## 🏥 **Professional Practice Features**

### **👥 Multi-Coach Practice Management**
- **Client assignment system** with workload balancing
- **Collaborative case notes** and treatment planning
- **Supervision and mentoring** tools for junior coaches
- **Practice analytics** and business intelligence reporting

### **💰 Business Integration**
- **Billing and payment** processing integration
- **Insurance claim** processing and documentation
- **Continuing education** tracking for professional coaches
- **HIPAA compliance** tools and documentation

---

## 🌍 **Privacy & Compliance**

### **🔒 Data Protection Standards**
- **GDPR compliant** data handling and consent management
- **HIPAA considerations** for therapeutic data (US deployment)
- **Granular privacy controls** for all personal information categories
- **Secure file storage** with encrypted uploads and access controls
- **Right to deletion** and complete data portability

### **✅ Consent Management Framework**
- **Explicit consent** required for each data sharing category
- **Partner-specific permissions** for cross-sharing insights
- **Coach access controls** with multiple granular levels
- **Spiritual insight opt-ins** as completely optional enhancements
- **Consent modification** available anytime through settings

---

## 📱 **Mobile & Accessibility**

### **📱 Mobile-First Design**
- **Responsive layouts** optimized for all screen sizes
- **Touch-friendly interfaces** with appropriate target sizes
- **Progressive Web App** capabilities for mobile installation
- **Offline functionality** for assessment completion

### **♿ Accessibility Compliance**
- **WCAG 2.1 AA** standard compliance throughout
- **Screen reader** optimization with semantic HTML
- **Keyboard navigation** support for all interactive elements
- **High contrast** mode support for visual impairments
- **Focus management** with logical tab order

---

## 🚀 **Deployment Instructions**

### **1. 🗄️ Database Setup**
```sql
-- Apply migrations in order:
1. Run existing migration: 20250819034547_shrill_frost.sql
2. Run new migration: create_complete_database_schema.sql
-- This creates all therapy tables, views, default assessment, and coach users
```

### **2. 🌐 Railway Deployment**
```bash
# Deploy to Railway
railway login
railway link [your-project]
railway variables set VITE_SUPABASE_URL=your_url
railway variables set VITE_SUPABASE_ANON_KEY=your_key
railway deploy
```

### **3. ✅ Post-Deployment Verification**
- [ ] **Database connections** working properly
- [ ] **Authentication flows** functioning for all user types
- [ ] **Assessment system** generating plans correctly  
- [ ] **Coach login** working with email validation
- [ ] **Messaging system** delivering in real-time
- [ ] **Privacy controls** properly enforced

---

## 🎓 **Educational & Technical Value**

### **🏗️ Architecture Learning**
This application demonstrates:
- **Modern React patterns** with TypeScript and hooks
- **Supabase integration** with complex RLS policies
- **Role-based authentication** and authorization systems
- **Real-time features** with subscriptions and live updates
- **Progressive web app** principles and best practices

### **🔒 Security Implementation**
- **Privacy-conscious** data handling with granular controls
- **Professional boundaries** in therapeutic communication
- **HIPAA-ready** architecture for healthcare compliance
- **Multi-tenant security** with proper data isolation

---

## 🌟 **Unique Competitive Advantages**

### **🤖 Automated Coaching Intelligence**
- **Assessment-driven** personalized plan generation
- **Risk-based prioritization** for effective coach attention allocation
- **Evidence-based task** recommendations with proven effectiveness
- **Progress-adaptive** milestone adjustment based on couple advancement

### **🔮 Cultural Integration**
- **Vedic astrology** calculations with cultural sensitivity and respect
- **Numerology insights** honoring spiritual traditions appropriately
- **Palmistry analysis** with educational context and professional boundaries
- **Optional spiritual enhancement** of evidence-based therapeutic insights

### **👨‍⚕️ Professional Coach Tools**
- **Client risk stratification** for effective therapeutic triage
- **Individual partner** communication preserving appropriate boundaries
- **Progress analytics** for measuring intervention effectiveness objectively
- **Practice management** integration capabilities for business growth

---

## 📞 **Support & Professional Contact**

### **🛠️ Technical Support**
- **Admin Contact**: support@poojabharat.com
- **Documentation**: Available in project `/docs` directory  
- **Issue Tracking**: GitHub Issues for bug reports and feature requests
- **Developer Support**: Technical documentation and API references

### **👩‍⚕️ Professional Therapy Team**
- **👩‍⚕️ Pooja Sethi**: poojaset@gmail.com (Lead Relationship Therapist)
- **👨‍💼 Bharat Consultant**: bharat.consultant@gmail.com (Senior Coaching Specialist)

---

## 🏆 **Success Metrics & KPIs**

### **📈 Couple Engagement Metrics**
- **Assessment completion rate**: Target >90% for both partners
- **Task completion rate**: Target >75% within deadlines
- **Communication frequency**: Active messaging with coaches
- **Progress milestone achievement**: Measurable relationship improvements

### **👨‍⚕️ Coach Effectiveness Metrics**  
- **Client relationship improvement**: Domain score increases over time
- **Risk reduction**: Decrease in couple risk index scores
- **Communication quality**: Increased positive messaging patterns
- **Goal achievement**: Couples reaching set relationship milestones

---

## 🔄 **Integration Capabilities**

### **🤝 Marketing Portal Integration**
- **Shared authentication** system across both therapy and marketing portals
- **Unified coach access** to both therapeutic and business management tools
- **Consistent role management** and permissions across platforms
- **Cross-portal analytics** and comprehensive reporting dashboards

### **🔌 Third-Party Integration Ready**
- **📅 Calendar synchronization** (Google Calendar, Microsoft Outlook)
- **🎥 Video conferencing** (Zoom, Google Meet, Microsoft Teams)
- **💳 Payment processing** (Stripe, PayPal, Square)
- **📧 Email automation** (SendGrid, Mailchimp, ConvertKit)

---

## 📝 **License & Intellectual Property**

This project is **proprietary software** developed for HeartConnect Therapy Services. All rights reserved.

**For licensing inquiries and partnerships**: support@poojabharat.com

---

## 🎯 **Project Status: Production Ready**

### **✅ Completed Features**
- [x] **Complete user authentication** with role-based access
- [x] **Comprehensive assessment system** with 40 questions
- [x] **Automated analysis engine** with risk calculation
- [x] **Dual dashboard system** for couples and coaches  
- [x] **Professional messaging** with individual partner communication
- [x] **Task management** with progress tracking
- [x] **Privacy controls** with granular consent management
- [x] **Dark/light theme** system with accessibility
- [x] **Production deployment** configuration for Railway
- [x] **Complete database schema** with all necessary tables and views

### **🚀 Ready for Immediate Deployment**
The application is **fully functional** and ready for production deployment to Railway.com with complete Supabase database integration.

---

**HeartConnect** - *Transforming Relationships Through Technology, Psychology, and Wisdom* 💕✨

*Empowering couples to build deeper connections while providing coaches with professional-grade tools for effective relationship therapy and practice management.*