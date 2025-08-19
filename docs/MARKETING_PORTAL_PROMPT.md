# 🚀 MARKETING PORTAL DEVELOPMENT PROMPT

## **📋 Project Overview**

You are building the **AI Marketing Portal** (support.poojabharat.com) component of the **PoojaBharat HeartConnect** ecosystem. This is a revolutionary business automation platform that shares the same Supabase database with the **Therapy Portal** (connect.poojabharat.com) to create a complete coaching business ecosystem.

### **🏗️ System Architecture:**
```
PoojaBharat HeartConnect Complete Ecosystem:
├── 🏥 Therapy Portal (connect.poojabharat.com) - COMPLETED
│   ├── Couples relationship assessment & coaching
│   ├── Coach client management dashboard  
│   ├── Partner communication system
│   ├── Spiritual insights (palmistry, astrology, numerology)
│   └── Professional therapy session management
│
└── 📈 AI Marketing Portal (support.poojabharat.com) - THIS APPLICATION
    ├── 🤖 AI Marketing Agent (Revolutionary 6-Step Process)
    ├── 🎥 EverWebinar-Style Automation (100+ slides, dummy attendees)
    ├── 📚 AI eBook Generation Agent (13-15 chapters, British English)
    ├── 🎯 54-Point Client Discovery Framework (CDD)
    ├── 💼 Professional Business CRM & Customer Management
    ├── 🧾 GST-Compliant Invoicing & Payment Processing
    ├── 👥 Team Collaboration & Multi-User Management
    ├── 📧 Email Marketing & Campaign Automation
    ├── 📱 Social Media Content Generation & Scheduling
    ├── 📊 Advanced Business Analytics & ROI Tracking
    ├── 💰 Credit-Based Business Module System
    └── 🔗 Complete Integration with Therapy Portal Data
```

---

## **🎯 54-POINT CLIENT DISCOVERY FRAMEWORK**

### **🧠 Complete Customer Discovery Database (CDD):**

**Revolutionary Business Positioning:**
```sql
client_discovery_profiles -- Complete business framework
├── ideal_client (text)              -- "Couples struggling with communication"
├── biggest_result (text)            -- "Transformed relationship in 8 weeks"
├── biggest_problem (text)           -- "Feeling disconnected and misunderstood"
├── quickest_timeframe (text)        -- "See improvement in first 2 sessions"
├── without_actions (text[])         -- 7 consequences of inaction
├── foundational_beliefs (jsonb)     -- 3 core relationship principles
├── belief_explanations (jsonb)      -- Detailed belief justifications
├── what_people_do_wrong (jsonb)     -- 5 common relationship mistakes
├── required_actions (jsonb)         -- 5 essential steps for success
├── big_key (text)                   -- "Communication is a learnable skill"
├── big_benefit (text)               -- "Lifetime of deeper connection"
├── case_studies (jsonb)             -- 4 detailed success transformations
├── free_gifts (text[])              -- Lead magnets and value-adds
├── client_conflicts (text[])        -- 7 internal struggles clients face
├── unique_benefits (text[])         -- 6 value propositions vs competitors
├── had_enough_of (text[])           -- 5 frustrations driving action
├── things_to_gain (text[])          -- 7 positive outcome motivators
├── pains_frustrations (text[])      -- 7 emotional pain points
├── long_term_effects (text[])       -- 5 long-term consequences
├── monetary_consequences (text[])   -- Financial impact of relationship problems
├── most_dreaded_consequence (text)  -- Ultimate fear (divorce, loneliness)
├── method_name (text)               -- "The HeartConnect Method"
├── method_modules (jsonb)           -- 5 framework components
├── bad_advice_items (jsonb)         -- 5 objections and responses
├── client_sayings (jsonb)           -- 10 actual client testimonials
├── tried_before (text[])            -- 5 failed previous attempts
├── progress_stages (jsonb)          -- 4 transformation stages
└── personal_story (text)            -- Coach's compelling origin story
```

**AI Auto-Complete Discovery:**
- **Input:** Basic service description (2 minutes)
- **AI Processing:** Generates complete 54-point framework (30 seconds)
- **Output:** Professional business positioning ready for marketing
- **Customization:** Edit and refine any generated element
- **Integration:** Feeds into webinar slides, emails, social content

## **🗄️ SHARED DATABASE SCHEMA**

### **🔐 Authentication & User Management (SHARED BETWEEN PORTALS):**

```sql
-- CRITICAL: These tables are shared between therapy and marketing portals
user_profiles         -- Primary user profiles (coaches use both portals)
├── id (uuid)         -- Links to auth.users
├── email (text)      -- Shared login across portals
├── role (text)       -- 'admin', 'coach', 'couple_creator', 'couple_invitee'
├── first_name, last_name, company_name
├── tier (text)       -- 'free', 'starter', 'professional'  
├── tier_limits (jsonb) -- Feature access controls
└── branding_settings (jsonb) -- Logo, colors, etc.

team_members          -- Multi-user business accounts
├── user_id → user_profiles.id
├── team_owner_id → user_profiles.id
├── role ('owner', 'admin', 'manager', 'member', 'viewer')
├── permissions (jsonb)
└── status ('pending', 'active', 'suspended')

team_invitations      -- Pending team invites
├── team_owner_id → user_profiles.id
├── email, role, token
└── expires_at
```

### **🏥 THERAPY PORTAL TABLES (READ-ONLY for Marketing Portal):**

```sql
-- Therapy-specific tables (marketing portal should NOT modify these)
couples               -- Relationship pairs
couple_members        -- Partner A/B assignments  
assessments          -- 40-question relationship assessment
questions            -- Assessment questions (10 domains)
submissions          -- User assessment attempts
responses            -- Individual answers
coaching_plans       -- Automated therapy plans
coaching_tasks       -- Partner assignments
partner_messages     -- Coach-to-partner communication
relationship_analysis -- AI-generated insights
consents             -- Privacy controls (7 granular settings)

-- Spiritual insight tables
palmistry_submissions, astrology_birthdata, numerology_profiles
```

### **📈 MARKETING PORTAL TABLES (Primary Focus):**

```sql
-- CRM & Lead Management
customers             -- Leads and customers
├── id, email, first_name, last_name, company, phone
├── source, lifecycle_stage, lead_score
├── estimated_value, industry, company_size
└── user_id → user_profiles.id (owner)

interactions          -- Customer touchpoints
├── customer_id → customers.id
├── interaction_type, content, sentiment_score
├── ai_generated (boolean)
└── metadata (jsonb)

-- Campaign Management  
campaigns             -- Marketing campaigns
├── name, campaign_type, status
├── target_audience (jsonb)
├── total_sent, total_opened, total_clicked, total_converted
└── user_id → user_profiles.id (owner)

follow_up_sequences   -- Automated follow-up flows
├── customer_id → customers.id
├── sequence_name, current_step, total_steps
├── status, next_action_date
└── sequence_data (jsonb)

-- AI Content Generation
ai_marketing_content  -- AI-generated marketing materials
├── content_type ('email', 'social_post', 'blog_post', 'ad_copy', 'proposal', 'newsletter', 'landing_page', 'press_release')
├── title, subject_line, content_body, call_to_action
├── target_audience, campaign_objective, tone, brand_voice
├── ai_prompt, ai_model, sentiment_score
├── engagement_prediction, is_published
└── performance_data (jsonb)

ai_marketing_campaigns -- Full AI campaign management
├── campaign_name, campaign_type, description
├── target_audience, campaign_goals, budget_allocated
├── automation_rules, content_calendar
├── success_metrics, actual_performance
└── ai_optimization_enabled

ai_brand_profiles     -- Brand voice and guidelines
├── brand_name, brand_voice, tone_guidelines
├── key_messages, brand_values, target_demographics
├── competitor_analysis, content_themes
├── brand_colors, logo_url, compliance_rules
└── user_id → user_profiles.id (owner)

-- Webinar System
webinars              -- Webinar management
├── title, description, webinar_type ('couples', 'family', 'business')
├── video_url, waiting_room_video_url
├── scheduled_date, duration_minutes, status
├── is_automated, automation_settings
├── dummy_attendee_count, max_live_attendees
└── chat_enabled, qa_enabled, auto_responses_enabled

webinar_registrations -- Attendee management
├── webinar_id → webinars.id
├── attendee_name, attendee_email
├── registration_date, attended
└── webinar_link (unique access)

webinar_questions     -- Pre-scripted Q&A
├── webinar_id → webinars.id
├── question_text, answer_text
├── scheduled_time_minutes, dummy_user_name
└── ai_response_delay_seconds

webinar_slides        -- Presentation content
├── user_id → user_profiles.id
├── discovery_profile_id → client_discovery_profiles.id
├── title, webinar_type, slide_content (jsonb)
├── html_content, is_published
└── checklist_completed

client_discovery_profiles -- Business positioning framework
├── profile_name, business_area, ideal_client
├── biggest_result, biggest_problem, quickest_timeframe
├── foundational_beliefs, what_people_do_wrong
├── case_studies, unique_benefits, method_name
└── personal_story

-- Business Intelligence
ai_marketing_analytics -- Campaign performance data
├── content_id → ai_marketing_content.id
├── campaign_id → ai_marketing_campaigns.id  
├── metric_type, metric_value, metric_date
├── channel, audience_segment, device_type
└── conversion_data, attribution_data (jsonb)

-- Business Modules & Billing
invoices, invoice_items, payments -- Billing system
products, suppliers, inventory_transactions -- Product management
appointments, tasks, document_attachments -- Business operations
```

---

## **👥 USER ROLES & PERMISSIONS**

### **🎯 Shared User Types:**

```typescript
Role Hierarchy & Portal Access:
├── 'admin' (support@poojabharat.com)
│   ├── Full access to both therapy AND marketing portals
│   ├── User management, system configuration
│   └── Cross-portal analytics and reporting
│
├── 'coach' (poojaset@gmail.com, bharat.consultant@gmail.com)  
│   ├── Primary users of BOTH portals
│   ├── Therapy: Manage client couples, communication, coaching plans
│   ├── Marketing: CRM, campaigns, webinars, content generation
│   └── Cross-portal navigation between client management and marketing
│
├── 'couple_creator' / 'couple_invitee'
│   ├── Therapy portal ONLY (Partner A/B in relationships)
│   ├── NO access to marketing portal
│   └── Focus: Assessment, coaching tasks, partner communication
│
└── 'customer' / 'lead' (Marketing portal only)
    ├── Marketing portal interaction only
    ├── No therapy portal access
    └── Focus: Webinar attendance, content consumption
```

### **🔄 Cross-Portal User Flow:**

**Coaches navigate between both portals:**
1. **Morning:** Check therapy client progress and messages
2. **Midday:** Run marketing campaigns and generate content
3. **Afternoon:** Lead webinars and manage leads
4. **Evening:** Return to therapy portal for client communication

---

## **🎨 DESIGN SYSTEM & BRANDING**

### **🏷️ PoojaBharat Brand Guidelines:**

```css
Primary Brand Colors:
├── Navy: #00263E (primary text, headers)
├── Baltic Green: #2CD5C4 (primary actions, CTAs)
├── Sky Blue: #59CBE8 (links, info accents)
├── Coral: #FA9370 (warm accents, warnings)
└── Clear Blue: #99D6EA (subtle backgrounds)

Typography:
├── Font: "Helvetica Neue", Helvetica, Arial, system-ui
├── Weights: Thin (200), Light (300), Regular (400), Bold (700)
└── Professional, clean, accessible design
```

### **🎯 Portal Differentiation:**

**Therapy Portal Branding:**
- **Heart icon + HeartConnect** (warm, personal, therapeutic)
- **Teal/Rose accent colors** (emotional safety, trust)
- **Soft gradients** (calming, supportive)

**Marketing Portal Branding:**
- **Chart/Growth icons + BusinessConnect** (professional, results-driven)
- **Blue/Green accent colors** (growth, success, efficiency)
- **Sharp gradients** (dynamic, performance-focused)

---

## **🔧 TECHNICAL INTEGRATION REQUIREMENTS**

### **⚙️ Shared Technical Stack:**
```typescript
Frontend: React 18 + TypeScript + Vite
Backend: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
Styling: Tailwind CSS + PoojaBharat brand system
Authentication: Shared Supabase Auth with role-based routing
Database: Shared PostgreSQL with RLS policies
Deployment: Railway.com with environment variable management
```

### **🔐 Authentication Integration:**

```typescript
// Shared authentication flow
const { user } = useAuth(); // From shared AuthContext

// Role-based portal routing
if (user.role === 'coach' || user.role === 'admin') {
  // Access to BOTH therapy and marketing portals
  // Show portal switcher in navigation
} else if (user.role.includes('couple_')) {
  // Therapy portal ONLY
  // Redirect away from marketing portal
} else {
  // Marketing portal ONLY (customers/leads)
  // No access to therapy features
}
```

### **🔄 Cross-Portal Navigation:**

Coaches need seamless switching between portals:
```typescript
// Header navigation for coaches
<nav>
  <button onClick={() => navigate('/therapy/dashboard')}>
    <Heart className="h-5 w-5" />
    Therapy Portal
  </button>
  <button onClick={() => navigate('/marketing/dashboard')}>
    <TrendingUp className="h-5 w-5" />
    Marketing Portal
  </button>
</nav>
```

---

## **🎯 MARKETING PORTAL CORE FEATURES TO BUILD**

### **1. 📊 CRM & Lead Management:**
```typescript
Features Required:
├── Lead capture and import
├── Customer lifecycle tracking
├── Interaction history and notes
├── Lead scoring and qualification
├── Sales pipeline management
├── Customer segmentation
└── Follow-up automation
```

### **2. 📧 Email Marketing & Campaigns:**
```typescript
Features Required:
├── Campaign creation and management
├── Email template builder
├── A/B testing capabilities  
├── Automated email sequences
├── Deliverability tracking
├── Engagement analytics
└── List segmentation
```

### **3. 🎥 Webinar Management:**
```typescript
Features Required:
├── Webinar scheduling and setup
├── Registration page generation
├── Automated webinar playback
├── Dummy attendee simulation
├── Chat and Q&A management
├── Follow-up automation
└── Performance analytics
```

### **4. 🤖 AI Content Generation:**
```typescript
Features Required:
├── Brand voice profile setup
├── Content type generation (emails, social, blogs, ads)
├── Campaign content planning
├── Performance optimization suggestions
├── Content calendar management
├── A/B testing for AI content
└── ROI tracking
```

### **5. 📈 Business Intelligence:**
```typescript
Features Required:
├── Lead source attribution
├── Campaign performance dashboards
├── Customer lifetime value tracking
├── ROI analytics across channels
├── Conversion funnel analysis
├── Team performance metrics
└── Predictive analytics
```

---

## **🔗 DATABASE INTEGRATION PATTERNS**

### **👤 Shared User Management:**

```sql
-- Coach users exist in user_profiles and can access both portals
SELECT * FROM user_profiles 
WHERE role IN ('coach', 'admin');

-- Customers exist only in customers table (marketing portal)
SELECT * FROM customers 
WHERE user_id = [coach_user_id];

-- Couple members exist only in therapy portal
SELECT * FROM couple_members cm
JOIN user_profiles up ON cm.user_id = up.id
WHERE up.role IN ('couple_creator', 'couple_invitee');
```

### **📊 Cross-Portal Analytics:**

```sql
-- Coach can see:
-- Therapy: Number of active couples, assessment completion rates
SELECT 
  COUNT(*) as active_couples,
  COUNT(CASE WHEN submissions.status = 'complete' THEN 1 END) as completed_assessments
FROM couples c
LEFT JOIN couple_members cm ON c.id = cm.couple_id  
LEFT JOIN submissions s ON cm.user_id = s.user_id;

-- Marketing: Lead generation, conversion rates, revenue
SELECT 
  COUNT(*) as total_leads,
  COUNT(CASE WHEN lifecycle_stage = 'customer' THEN 1 END) as conversions,
  SUM(estimated_value) as potential_revenue
FROM customers 
WHERE user_id = [coach_user_id];
```

---

## **🎨 UI/UX DESIGN REQUIREMENTS**

### **🎯 Marketing Portal Design Identity:**

**Color Palette:**
- **Primary:** Navy (#00263E) for headers and primary text
- **Secondary:** Baltic Green (#2CD5C4) for CTAs and success states
- **Accent:** Sky Blue (#59CBE8) for links and information
- **Growth:** Emerald tones for analytics and growth metrics
- **Warning:** Coral (#FA9370) for alerts and important notices

**Visual Style:**
- **Professional business aesthetic** (vs therapy portal's warm/caring feel)
- **Data-driven dashboards** with charts and metrics
- **Performance-focused** UI elements
- **Sharp, modern design** with business confidence

### **📱 Responsive Design:**
- **Mobile-first** approach for on-the-go business management
- **Tablet optimization** for presentation and client meetings
- **Desktop power-user** interface for detailed analytics

---

## **🔐 SECURITY & PRIVACY INTEGRATION**

### **🛡️ Security Requirements:**

```typescript
// RLS Policies for Marketing Tables:
-- Users can only access their own marketing data
CREATE POLICY "users_own_customers" ON customers
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "users_own_campaigns" ON campaigns  
  FOR ALL USING (user_id = auth.uid());

-- Team members can access team owner's data based on permissions
CREATE POLICY "team_access_customers" ON customers
  FOR SELECT USING (
    user_id IN (
      SELECT team_owner_id FROM team_members 
      WHERE user_id = auth.uid() AND status = 'active'
    )
  );
```

### **🔒 Privacy Considerations:**
- **Therapy data MUST remain private** to couples and their assigned coaches
- **Marketing data** separate from therapy insights
- **Customer consent** required for any data sharing between portals
- **GDPR compliance** for international users

---

## **⚙️ TECHNICAL IMPLEMENTATION GUIDE**

### **🚀 Getting Started:**

```bash
# 1. Use the SAME Supabase project (shared database)
VITE_SUPABASE_URL=https://jfjxamnnmsleiozzuccj.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmanhhbW5ubXNsZWlvenp1Y2NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMTUyNTEsImV4cCI6MjA2OTU5MTI1MX0.0hUoytXUMmknot5CDu-9EymlndBraAfBU-bLgGuEsb4

# 2. Marketing portal specific environment variables
VITE_APP_URL=https://support.poojabharat.com
VITE_THERAPY_PORTAL_URL=https://connect.poojabharat.com
VITE_EMAIL_SERVICE_URL=https://jfjxamnnmsleiozzuccj.supabase.co/functions/v1/send-contact-email

# SERVER-SIDE ONLY (No VITE_ prefix - SECURE)
OPENAI_API_KEY=your-openai-api-key-server-side-only
ANTHROPIC_API_KEY=your-anthropic-api-key-server-side-only
RESEND_API_KEY=your-resend-api-key-server-side-only

# 3. Deployment configuration  
RAILWAY_CUSTOM_DOMAIN=support.poojabharat.com
```

### **🔄 Shared Authentication Context:**

```typescript
// Use the SAME AuthContext pattern from therapy portal
interface AuthUser {
  id: string;
  email: string;  
  role: 'admin' | 'coach' | 'couple_creator' | 'couple_invitee';
  profile: UserProfile;
}

// Role-based routing
const MarketingRoutes = () => {
  const { user } = useAuth();
  
  // Only coaches and admins can access marketing portal
  if (!user || !['coach', 'admin'].includes(user.role)) {
    return <Navigate to="/therapy-portal" replace />;
  }
  
  return <MarketingDashboard />;
};
```

### **📊 Database Query Patterns:**

```typescript
// Get coach's marketing data
const getCoachCustomers = async (coachId: string) => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', coachId)
    .order('created_at', { ascending: false });
  return data;
};

// Get team data (for multi-coach practices)
const getTeamCustomers = async (teamOwnerId: string) => {
  const { data, error } = await supabase
    .from('customers')
    .select(`
      *,
      interactions (*)
    `)
    .eq('user_id', teamOwnerId);
  return data;
};

// Cross-portal analytics (coaches only)
const getCrossPortalStats = async (coachId: string) => {
  const [therapyStats, marketingStats] = await Promise.all([
    // Therapy portal stats
    supabase.from('couples').select('count').eq('created_by', coachId),
    // Marketing portal stats  
    supabase.from('customers').select('count').eq('user_id', coachId)
  ]);
  return { therapy: therapyStats, marketing: marketingStats };
};
```

---

## **🎯 MARKETING PORTAL FEATURE SPECIFICATIONS**

### **1. 📊 Dashboard Overview:**

**Main Dashboard Requirements:**
- **Lead generation metrics** (new leads, sources, conversion rates)
- **Campaign performance** (open rates, click rates, conversions)
- **Revenue tracking** (pipeline value, closed deals, monthly recurring)
- **Webinar analytics** (registrations, attendance, conversion)
- **AI content performance** (engagement rates, usage metrics)
- **Quick actions** (create campaign, schedule webinar, generate content)

### **2. 👥 CRM & Customer Management:**

**Customer Profile Features:**
- **Complete interaction history** (emails, calls, meetings, webinars)
- **Lead scoring algorithm** based on engagement and fit
- **Lifecycle stage progression** (lead → prospect → customer → advocate)
- **Custom fields** for business-specific data
- **Automated tagging** based on behavior and preferences
- **Integration with email** and webinar systems

### **3. 📧 Email Marketing System:**

**Campaign Builder:**
- **Drag-and-drop email builder** with brand templates
- **AI content generation** integration for subject lines and content
- **Personalization tokens** (name, company, interests)
- **A/B testing framework** for optimization
- **Automated sequences** based on user behavior
- **Deliverability monitoring** and list hygiene

### **4. 🎥 Webinar Management Platform:**

**Webinar Features:**
- **Automated webinar playback** with live chat simulation
- **Registration funnel** with customizable landing pages
- **Dummy attendee generation** for social proof
- **Scripted Q&A** with AI-powered responses
- **Follow-up automation** based on attendance and engagement
- **Analytics dashboard** with conversion tracking

### **5. 🤖 AI Content Generation:**

**Content Types:**
- **Email campaigns** (subject lines, body content, CTAs)
- **Social media posts** (LinkedIn, Facebook, Instagram)
- **Blog articles** (thought leadership, educational)
- **Ad copy** (Google Ads, Facebook Ads, LinkedIn Ads)
- **Landing pages** (webinar registration, service pages)
- **Proposals** (customized client proposals)

**AI Features:**
- **Brand voice consistency** across all generated content
- **Performance optimization** based on historical data
- **Content calendar planning** with AI suggestions
- **Competitive analysis** integration
- **SEO optimization** for web content

---

## **🔗 INTEGRATION POINTS WITH THERAPY PORTAL**

### **🤝 Coach Workflow Integration:**

**Morning Routine (Therapy Focus):**
```typescript
// Coach checks therapy portal first
Dashboard showing:
├── High-risk couples needing attention
├── New assessment completions  
├── Pending partner messages
├── Today's scheduled sessions
└── Urgent coaching tasks
```

**Afternoon Routine (Marketing Focus):**
```typescript
// Coach switches to marketing portal
Dashboard showing:
├── New leads from yesterday's webinar
├── Campaign performance metrics
├── Content that needs approval
├── Today's webinar preparation
└── Follow-up sequences to review
```

### **📈 Data Insights Sharing:**

**Therapy → Marketing Insights:**
- **Success story content** (anonymized case studies for marketing)
- **Common relationship challenges** (content topic ideas)
- **Coaching effectiveness data** (social proof metrics)
- **Client satisfaction scores** (testimonial generation)

**Marketing → Therapy Insights:**
- **Lead qualification data** (better client fit assessment)
- **Content engagement patterns** (what resonates with audience)
- **Webinar feedback** (coaching topic priorities)
- **Customer pain points** (therapy program development)

---

## **📱 USER INTERFACE REQUIREMENTS**

### **🎨 Marketing Portal UI Components:**

**Navigation:**
```typescript
// Header with portal switcher (coaches only)
<Header>
  <Logo />
  <PortalSwitcher>
    <Option href="/therapy">Therapy Portal</Option>
    <Option href="/marketing" active>Marketing Portal</Option>
  </PortalSwitcher>
  <UserMenu />
</Header>
```

**Dashboard Layout:**
```typescript
// Three-column layout for data-heavy interface
<DashboardLayout>
  <Sidebar>
    <Navigation />
    <QuickActions />
  </Sidebar>
  
  <MainContent>
    <MetricsOverview />
    <RecentActivity />
    <ActionItems />
  </MainContent>
  
  <RightPanel>
    <Notifications />
    <UpcomingEvents />
    <Performance />
  </RightPanel>
</DashboardLayout>
```

### **📊 Data Visualization:**

**Required Chart Types:**
- **Line charts** for performance trends over time
- **Funnel charts** for conversion analysis
- **Pie charts** for lead source attribution
- **Bar charts** for campaign comparisons
- **Heatmaps** for engagement analysis
- **Tables** with sorting, filtering, pagination

---

## **🚀 DEVELOPMENT PRIORITIES**

### **🎯 Phase 1: Foundation (Weeks 1-2)**
1. **Shared authentication** system setup
2. **Basic marketing dashboard** with metrics
3. **Customer management** (CRUD operations)
4. **Portal navigation** between therapy and marketing
5. **Responsive design** implementation

### **🎯 Phase 2: Core Features (Weeks 3-6)**
1. **Email campaign builder** with templates
2. **Webinar scheduling** and registration system
3. **Basic AI content generation** integration
4. **Analytics dashboard** with key metrics
5. **Team management** for multi-coach practices

### **🎯 Phase 3: Advanced Features (Weeks 7-10)**
1. **Advanced AI content** generation with brand voice
2. **Automated webinar** system with dummy attendees
3. **Cross-portal analytics** and reporting
4. **Advanced segmentation** and targeting
5. **Integration APIs** for external tools

### **🎯 Phase 4: Optimization (Weeks 11-12)**
1. **Performance optimization** and caching
2. **Advanced analytics** and predictive insights
3. **Mobile app** considerations
4. **Third-party integrations** (Stripe, Zapier, etc.)
5. **Documentation** and training materials

---

## **📈 SUCCESS METRICS & KPIs**

### **🎯 Marketing Portal KPIs:**
- **Lead generation:** New leads per month, lead quality scores
- **Campaign effectiveness:** Open rates, click rates, conversion rates  
- **Webinar performance:** Registration rates, attendance rates, conversion to customers
- **Content performance:** Engagement rates, social shares, lead generation
- **Revenue metrics:** Pipeline value, conversion to sales, customer lifetime value
- **Coach productivity:** Time saved, automation usage, cross-portal efficiency

### **🔄 Cross-Portal Success:**
- **Coach satisfaction** using both portals seamlessly
- **Data consistency** between therapy and marketing insights
- **Business growth** for coaches using the complete system
- **User experience** quality across both portals

---

## **🔧 IMPLEMENTATION NOTES**

### **⚠️ Critical Integration Points:**

1. **Database Schema:** Use existing tables, add marketing-specific tables
2. **Authentication:** Extend existing AuthContext, don't rebuild
3. **Routing:** Implement portal-aware routing for role-based access
4. **Styling:** Extend existing Tailwind config with marketing-specific colors
5. **Components:** Reuse auth, layout, and utility components where possible

### **🔒 Security Requirements:**

1. **RLS Policies:** Implement for all new marketing tables
2. **Role Validation:** Server-side validation for coach/admin operations
3. **Data Isolation:** Marketing and therapy data remain separate
4. **Audit Logging:** Track admin operations and data access
5. **Privacy Controls:** Respect therapy portal consent settings

### **🚀 Deployment Strategy:**

1. **Shared Database:** Same Supabase project as therapy portal
2. **Separate Deployment:** Different Railway service for marketing portal
3. **Environment Variables:** Shared auth, separate service keys
4. **Domain Strategy:** therapy.poojabharat.com + marketing.poojabharat.com
5. **SSL & Security:** Maintain same security standards

---

## **📞 SUPPORT & COLLABORATION**

### **👥 Key Stakeholders:**
- **👩‍⚕️ Pooja Sethi** (poojaset@gmail.com) - Lead Therapist & Business Owner
- **👨‍💼 Bharat Consultant** (bharat.consultant@gmail.com) - Senior Coach & Marketing Strategist  
- **System Admin** (support@poojabharat.com) - Technical oversight

### **🔄 Feedback Loop:**
- **Weekly reviews** with coaches using both portals
- **Monthly analytics** review for cross-portal optimization
- **Quarterly feature** planning based on business growth
- **User testing** with real coaches and customers

---

## **🎯 SUCCESS CRITERIA**

### **✅ Marketing Portal is Successful When:**

1. **Coaches seamlessly switch** between therapy and marketing portals
2. **Lead generation increases** by 200% within 6 months
3. **Email campaigns achieve** >25% open rates, >5% click rates  
4. **Webinars generate** qualified leads consistently
5. **AI content saves** coaches 10+ hours per week
6. **Cross-portal insights** improve both therapy and marketing outcomes
7. **Business growth** for coaches using the complete ecosystem

---

## **🚀 READY TO BUILD**

You now have complete context about:
- ✅ **Existing therapy portal** functionality and database schema
- ✅ **Shared user authentication** and role management
- ✅ **Database integration** patterns and security requirements  
- ✅ **Brand guidelines** and design consistency
- ✅ **Technical architecture** and deployment strategy
- ✅ **Feature requirements** and success metrics

**Start with Phase 1** and build the marketing portal that seamlessly integrates with the existing HeartConnect therapy ecosystem while serving the business growth needs of professional relationship coaches.

---

**🌟 Build a marketing portal that empowers coaches to grow their practices while maintaining the highest standards of client care in the therapy portal!**