# HeartConnect Couples Therapy Portal

A comprehensive digital platform for relationship coaching and therapy, featuring automated analysis, personalized coaching plans, spiritual insights, and professional coach management tools.

## 🎯 **What This Application Is**

HeartConnect is a **complete couples therapy ecosystem** that bridges the gap between traditional relationship counseling and modern digital wellness tools. It provides:

- **Comprehensive relationship assessment** across 10 core domains
- **Automated coaching plan generation** based on assessment results
- **Optional spiritual insights** through palmistry, astrology, and numerology
- **Direct coach-couple communication** with task management
- **Progress tracking and analytics** for both couples and coaches
- **Privacy-first design** with granular consent management

### **Target Users**
- **Couples** seeking relationship improvement and guidance
- **Professional coaches** managing multiple client relationships  
- **Therapy practice administrators** overseeing operations

## 🏗️ **System Architecture**

### **Tech Stack**
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Routing**: React Router v6 with protected routes
- **Styling**: Tailwind CSS with CSS variables for theming
- **Deployment**: Railway.com optimized

### **Database Schema**
The application uses a shared database supporting both therapy and marketing portals:

#### **Core User Management**
- `user_profiles` - Primary profiles for marketing portal compatibility
- `app_users` - Therapy portal specific user data
- `couples` - Couple relationship records with unique pair codes
- `couple_members` - Partner assignments (A/B) within couples

#### **Assessment System**
- `assessments` - Available relationship assessments
- `questions` - Multi-domain questionnaire items
- `submissions` - User assessment attempts
- `responses` - Individual question answers
- `advice_blocks` & `advice_rules` - Expert guidance system

#### **Coaching & Therapy**
- `coaching_plans` - Automated and manual therapy plans
- `coaching_tasks` - Individual partner assignments
- `coaching_insights` - AI-generated relationship analysis
- `therapy_sessions` - Session planning and tracking
- `progress_tracking` - Goal and milestone monitoring

#### **Communication**
- `partner_messages` - Coach-couple messaging system
- `messages` - General couple communication
- `consents` - Privacy and sharing preferences

#### **Spiritual Insights**
- `palmistry_submissions` - Hand photo analysis data
- `astrology_birthdata` - Birth chart information
- `numerology_profiles` - Life path and personality numbers

## 🚀 **How The Application Works**

### **1. User Registration & Role Assignment**

#### **For Couples**
```
Landing Page → Registration Choice → Create/Join Couple → Consent Setup → Dashboard
```

- **Partner A** creates couple account (gets pair code)
- **Partner B** joins using pair code (becomes linked)
- **Automatic role assignment** based on creation vs joining
- **Cross-linked profiles** for shared insights

#### **For Coaches** 
```
Coach Landing → Email Validation → Login → Coach Dashboard
```

- **Email whitelist validation** (`poojaset@gmail.com`, `bharat.consultant@gmail.com`)
- **Admin access** for `support@poojabharat.com`
- **Cross-portal navigation** to marketing tools
- **Role-based feature access**

### **2. Assessment Journey**

#### **Multi-Domain Assessment**
```typescript
Domains Covered:
- Communication (conflict resolution, listening skills)
- Trust (reliability, transparency, vulnerability)  
- Conflict (argument patterns, resolution strategies)
- Intimacy (emotional/physical connection)
- Time (quality time, priorities, schedules)
- Money (financial goals, spending habits)
- Family (relatives, children, boundaries)
- Responsibility (household, decision-making)
- Repair (forgiveness, healing, growth)
- Wellbeing (mental health, self-care, support)
```

#### **Question Types**
- **Likert Scale** (1-5 rating questions)
- **Multiple Choice** (predefined options)
- **Text Response** (open-ended reflection)

### **3. Automated Analysis Engine**

```typescript
Assessment Complete → Analysis Generation → Coaching Plan Creation
```

#### **Analysis Components**
- **Domain scoring** (0-100% for each area)
- **Partner compatibility** gap analysis
- **Risk index calculation** (relationship stability indicator)
- **Strength identification** (top performing domains)
- **Growth opportunities** (areas needing attention)

#### **Coaching Plan Generation**
- **Automated task creation** based on assessment results
- **Personalized recommendations** for each partner
- **Timeline-based milestones** with progress tracking
- **Coach customization** options for plan modification

### **4. Spiritual Insights (Optional)**

#### **Palmistry Module**
```
Photo Upload → Hand Analysis → Personality Traits → Relationship Indicators
```
- **Secure image storage** in Supabase
- **Dominant hand preference** selection
- **Privacy controls** for sharing with partner/coach

#### **Astrology Module**  
```
Birth Data → Chart Calculation → Compatibility Analysis → Timing Insights
```
- **Vedic astrology** calculations
- **Precise birth timing** (date, time, place, timezone)
- **Compatibility scoring** between partners
- **Relationship timing** recommendations

#### **Numerology Module**
```
Birth Date + Name → Core Numbers → Personality Analysis → Compatibility
```
- **Life Path Number** (life purpose and direction)
- **Expression Number** (talents and abilities)  
- **Soul Urge Number** (inner desires and motivations)

### **5. Dual Dashboard System**

#### **For Couples - Monitoring Dashboard**
- **Relationship health overview** with visual metrics
- **Domain-by-domain breakdown** showing both partner scores
- **Progress tracking** over time with trend analysis
- **Spiritual insights summary** (when available)
- **Risk assessment** with actionable recommendations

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

### **6. Coach-Couple Communication System**

```typescript
Coach → Individual Partner Message → Task Assignment → Progress Feedback
```

#### **Messaging Features**
- **Direct partner communication** (coach to Partner A or B)
- **Task-specific discussions** with context
- **File sharing** for resources and exercises
- **Read receipts** and delivery confirmation
- **Message categorization** (encouragement, feedback, concerns)

#### **Task Management**
- **Custom task creation** by coaches
- **Deadline tracking** with reminders
- **Progress updates** from partners
- **Completion verification** and feedback loops

## 🔒 **Privacy & Security**

### **Consent Management System**
```typescript
Privacy Controls:
- share_with_partner: boolean      // Cross-partner data sharing
- share_with_coach: boolean        // Coach access to insights  
- allow_raw_text: boolean          // Coach access to written responses
- allow_palmistry: boolean         // Enable palmistry module
- allow_astrology: boolean         // Enable astrology module
- allow_numerology: boolean        // Enable numerology module
- share_media_with_coach: boolean  // Photo sharing permissions
```

### **Security Features**
- **Row Level Security (RLS)** on all database tables
- **Role-based access control** preventing unauthorized data access
- **Consent-aware data sharing** throughout the system
- **Secure file uploads** with proper storage policies
- **Email validation** for coach registration

## 🎨 **User Experience Features**

### **Design System**
- **Dark/Light mode toggle** with system preference detection
- **Consistent color palette** with accessibility compliance
- **Smooth transitions** and micro-interactions
- **Mobile-responsive** design across all components
- **Professional, therapy-focused** visual design

### **Accessibility**
- **WCAG 2.1 AA compliance** with proper contrast ratios
- **Keyboard navigation** support throughout
- **Screen reader compatibility** with ARIA labels
- **Focus management** for optimal user experience

## 🚀 **Getting Started**

### **Prerequisites**
- Node.js 18+ and npm
- Supabase project with provided database schema
- Environment variables configured

### **Installation**
```bash
# Clone the repository
git clone <repository-url>
cd heartconnect-therapy-portal

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Add your Supabase credentials

# Run database migrations
# (Apply migrations in supabase/migrations/ to your Supabase project)

# Start development server
npm run dev
```

### **Environment Variables**
```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_ADMIN_EMAIL=support@poojabharat.com
VITE_COACH_EMAILS=poojaset@gmail.com,bharat.consultant@gmail.com
```

### **Default Users**
The system includes pre-configured users:
- **Admin**: `support@poojabharat.com` (full system access)
- **Coach 1**: `poojaset@gmail.com` (Pooja - therapy + marketing portal access)
- **Coach 2**: `bharat.consultant@gmail.com` (Bharat - therapy + marketing portal access)

## 📊 **Feature Breakdown**

### **Assessment Engine**
- **10 relationship domains** with weighted scoring
- **Multiple question types** (Likert, multiple choice, text)
- **Automatic analysis generation** when both partners complete
- **Risk stratification** for coaching prioritization

### **Automated Coaching System**
- **AI-powered plan generation** based on assessment results
- **Personalized task recommendations** for each partner
- **Progress milestones** with celebration triggers
- **Coach customization** and override capabilities

### **Spiritual Insights Integration**
- **Optional modules** with full privacy controls
- **Cultural sensitivity** in spiritual content presentation
- **Integration with main analysis** when consent is given
- **Secure media handling** for palmistry photos

### **Communication Platform**
- **Real-time messaging** between coaches and partners
- **Task-focused discussions** with context preservation
- **Progress feedback loops** for continuous improvement
- **Professional boundaries** with appropriate communication guidelines

## 🔮 **Future Roadmap**

### **Phase 1: Enhanced Analytics (Q2 2025)**
- **Advanced progress visualization** with interactive charts
- **Predictive relationship modeling** using historical data
- **Benchmark comparisons** against anonymized cohort data
- **Detailed spiritual insight reports** with professional interpretation

### **Phase 2: AI Integration (Q3 2025)**
- **LLM-powered coaching suggestions** for more personalized guidance
- **Automated conflict resolution** guidance based on communication patterns
- **Intelligent task recommendations** that adapt to progress
- **Natural language progress** summaries and insights

### **Phase 3: Expanded Therapeutic Tools (Q4 2025)**
- **Video session integration** with recording and analysis
- **Couple meditation guidance** with guided exercises
- **Crisis intervention protocols** with emergency support
- **Group therapy modules** for couples cohorts

### **Phase 4: Advanced Spiritual Insights (Q1 2026)**
- **Professional astrologer** consultation booking
- **Advanced palmistry analysis** with AI-powered trait detection
- **Tarot guidance integration** for relationship questions
- **Chakra balancing** assessments and recommendations

### **Phase 5: Practice Management (Q2 2026)**
- **Multi-coach practice** management tools
- **Billing and payment** integration
- **Insurance claim** processing
- **Continuing education** tracking for coaches

### **Phase 6: Community Features (Q3 2026)**
- **Anonymous couple forums** for peer support
- **Success story sharing** with privacy protection
- **Group challenges** and relationship goals
- **Educational webinar** hosting and attendance

## 🛠️ **Development**

### **Project Structure**
```
src/
├── components/           # React components organized by feature
│   ├── assessment/      # Assessment and questionnaire components
│   ├── auth/           # Authentication and authorization  
│   ├── coach/          # Coach-specific dashboards and tools
│   ├── couples/        # Couple-specific interfaces
│   ├── shared/         # Reusable UI components
│   └── spiritual/      # Palmistry, astrology, numerology modules
├── contexts/           # React contexts for state management
├── lib/               # Utilities and service integrations
├── styles/            # CSS variables and design system
└── types/             # TypeScript type definitions
```

### **Key Design Principles**
- **Privacy by design** with granular consent controls
- **Progressive enhancement** allowing optional feature adoption
- **Mobile-first responsive** design for accessibility
- **Cultural sensitivity** in spiritual content presentation
- **Professional therapeutic** standards throughout

### **Testing Strategy**
- **Component testing** with React Testing Library
- **Integration testing** for user flows
- **Database testing** with Supabase local development
- **Accessibility testing** with automated tools
- **Security testing** for role-based access control

## 📈 **Analytics & Insights**

### **For Couples**
- **Relationship health scoring** across all domains
- **Progress visualization** over time
- **Goal achievement tracking** with milestone celebrations
- **Compatibility insights** with partner comparison
- **Personalized improvement** recommendations

### **For Coaches**
- **Client portfolio overview** with risk stratification
- **Assessment completion rates** and engagement metrics
- **Intervention effectiveness** tracking
- **Practice analytics** and business insights
- **Professional development** recommendations

## 🤝 **Integration Capabilities**

### **Marketing Portal Integration**
- **Shared user authentication** across both portals
- **Coach access** to both therapy and marketing tools
- **Consistent role management** and permissions
- **Cross-portal analytics** and reporting

### **Third-Party Integration Ready**
- **Calendar synchronization** (Google Calendar, Outlook)
- **Video conferencing** (Zoom, Google Meet)
- **Payment processing** (Stripe, PayPal)
- **Email automation** (SendGrid, Mailchimp)

## 📞 **Support & Contact**

### **Technical Support**
- **Admin Contact**: support@poojabharat.com
- **Documentation**: Available in `/docs` directory
- **Issue Tracking**: GitHub Issues for bug reports and feature requests

### **Professional Coaches**
- **Pooja**: poojaset@gmail.com (Lead Therapist)
- **Bharat**: bharat.consultant@gmail.com (Senior Coach)

## 🔒 **Privacy & Compliance**

### **Data Protection**
- **GDPR compliant** data handling and consent management
- **HIPAA considerations** for therapeutic data (US deployment)
- **Granular privacy controls** for all personal information
- **Secure file storage** with encrypted uploads
- **Right to deletion** and data portability

### **Consent Management**
- **Explicit consent** for each data sharing category
- **Partner-specific permissions** for cross-sharing
- **Coach access controls** with multiple levels
- **Spiritual insight opt-ins** as completely optional
- **Consent modification** available anytime

## 📝 **Deployment**

### **Railway.com Configuration**
The application is optimized for Railway deployment with:
- **Automatic build detection** via `railway.toml`
- **Environment variable** management
- **Health check** endpoints
- **Restart policies** for reliability

### **Production Checklist**
- [ ] Supabase project configured with RLS policies
- [ ] Environment variables set in Railway
- [ ] Database migrations applied
- [ ] Default admin/coach users created
- [ ] SSL certificate configured
- [ ] Monitoring and logging enabled

## 🧪 **Development Workflow**

### **Local Development**
```bash
# Start development server
npm run dev

# Run type checking
npm run type-check

# Run linting
npm run lint

# Build for production
npm run build
```

### **Database Development**
```bash
# Generate database types
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.ts

# Run migrations locally
npx supabase migration up

# Reset local database
npx supabase db reset
```

## 🎓 **Educational Value**

This application serves as a **comprehensive example** of:
- **Modern React architecture** with TypeScript
- **Supabase integration** with complex RLS policies
- **Role-based authentication** and authorization
- **Progressive web app** principles
- **Accessibility-first** design implementation
- **Privacy-conscious** data handling
- **Modular component architecture** for scalability

## 🌟 **Unique Features**

### **Automated Coaching Intelligence**
- **Assessment-driven** plan generation
- **Risk-based prioritization** for coach attention
- **Personalized task** recommendations
- **Progress-adaptive** milestone adjustment

### **Cultural Integration**
- **Vedic astrology** calculations with cultural sensitivity
- **Numerology insights** respecting spiritual traditions
- **Palmistry analysis** with educational context
- **Optional spiritual** enhancement of therapeutic insights

### **Professional Coach Tools**
- **Client risk stratification** for effective triage
- **Individual partner** communication and task assignment
- **Progress analytics** for intervention effectiveness
- **Practice management** integration capabilities

---

## 📄 **License**

This project is proprietary software developed for HeartConnect Therapy Services. All rights reserved.

For licensing inquiries, contact: support@poojabharat.com

---

**HeartConnect** - *Transforming Relationships Through Technology and Wisdom* 💕