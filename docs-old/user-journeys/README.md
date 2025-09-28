# HeartConnect User Journey Documentation

## Overview

This directory contains comprehensive documentation of all user journeys within the HeartConnect platform. HeartConnect follows a **unified individual-first architecture** where every user begins as an individual and can choose their path towards self-discovery, matchmaking, or couples coaching.

## 🎯 Core User Journey Philosophy

**Every user starts as an individual** - this is the foundational principle of HeartConnect's architecture:

1. **Universal Entry Point**: All users register as individuals, regardless of their ultimate goal
2. **Self-Discovery First**: Users complete personal analysis before proceeding to any relationship activities
3. **Choice-Driven Progression**: Users choose their own path based on their needs and goals
4. **Privacy-Centric Design**: All interactions respect user privacy and consent preferences

## 📁 Documentation Structure

```
user-journeys/
├── README.md                           # This file - Overview and navigation
├── individual-journey.md               # Complete individual user experience
├── matchmaking-journey.md              # Partner discovery and compatibility process
├── couples-journey.md                  # Relationship coaching and therapy process
├── acharya-integration.md              # Spiritual advisor integration across all journeys
├── privacy-consent-flows.md            # Privacy management and consent workflows
├── testing-procedures.md               # Manual testing procedures for all user flows
└── journey-decision-points.md          # Decision trees and flow transitions
```

## 🚀 Primary User Journeys

### 1. **Individual Self-Discovery Journey** 
*For users focused on personal growth and relationship readiness*

**Entry Points:**
- `/landing/individual` - Direct individual landing page
- `/landing` → Individual choice - Landing selector
- `/individual/dashboard` - Direct dashboard access

**Key Features:**
- Personal psychological assessment (76 questions)
- Multi-modal spiritual analysis (palmistry, astrology, numerology, handwriting)
- Relationship readiness scoring
- Personal growth recommendations
- Future insights and predictions

**Documentation:** [`individual-journey.md`](./individual-journey.md)

---

### 2. **Matchmaking & Partner Discovery Journey**
*For users seeking compatible partners through research-based matching*

**Entry Points:**
- `/landing/matchmaking` - Direct matchmaking landing page
- Individual dashboard → Compatibility Gallery
- Individual dashboard → Pair Code Management

**Key Features:**
- Deep compatibility matching across 76+ dimensions
- Anonymous pair code system for privacy-protected connections
- Compatibility results gallery with filtering and search
- Spiritual compatibility analysis
- Secure messaging initiation

**Documentation:** [`matchmaking-journey.md`](./matchmaking-journey.md)

---

### 3. **Couples Relationship Coaching Journey**
*For existing couples seeking to strengthen their relationship*

**Entry Points:**
- `/landing/couples` - Direct couples landing page
- Main landing page → Couples registration
- Invitation from partner (pair code system)

**Key Features:**
- Joint relationship assessment with individual perspectives
- Professional coach assignment and management
- AI-generated personalized coaching plans
- Partner messaging and communication tools
- Progress tracking and relationship health monitoring

**Documentation:** [`couples-journey.md`](./couples-journey.md)

---

### 4. **Universal Acharya AI Integration**
*Spiritual guidance and analysis interpretation across all journeys*

**Integration Points:**
- Floating chat widget available on all authenticated pages
- Analysis interpretation for spiritual insights
- Matchmaking compatibility guidance
- Relationship advice and spiritual remedies

**Documentation:** [`acharya-integration.md`](./acharya-integration.md)

---

## 🔄 Journey Transition Points

Users can seamlessly transition between journeys based on their evolving needs:

### **Individual → Matchmaking**
- Complete individual profile (80%+ completion recommended)
- Access matchmaking features through compatibility gallery
- Generate pair codes for anonymous connections

### **Individual → Couples**
- Receive invitation from existing partner
- Create new couple relationship
- Both partners maintain individual profiles

### **Matchmaking → Couples**
- Successful match connection through pair codes
- Mutual agreement to begin relationship coaching
- Transition from anonymous to identified coupling

## 🛡️ Privacy & Security Across Journeys

All user journeys implement comprehensive privacy protection:

- **8-Level Granular Privacy Controls** for data sharing preferences
- **Anonymous Systems** for matchmaking and compatibility browsing
- **Consent Management** with clear data usage explanations
- **GDPR Compliance** with data export and deletion capabilities
- **Row Level Security** protecting all user data at database level

**Detailed Documentation:** [`privacy-consent-flows.md`](./privacy-consent-flows.md)

## 🧪 Testing & Quality Assurance

Each user journey includes comprehensive testing procedures:

- **Manual Testing Procedures** with step-by-step validation
- **Automated Test Coverage** with integration and E2E testing
- **Accessibility Compliance** ensuring WCAG 2.1 standards
- **Cross-Browser Validation** across desktop and mobile devices
- **Performance Benchmarks** with loading time targets

**Testing Documentation:** [`testing-procedures.md`](./testing-procedures.md)

## 🎯 Navigation & Decision Support

For complex decision points and flow navigation:

- **Journey Decision Trees** helping users choose their optimal path
- **Feature Availability Matrix** showing requirements for different features
- **Progress Indicators** clearly showing completion status
- **Smart Recommendations** for next steps based on user profile

**Decision Support:** [`journey-decision-points.md`](./journey-decision-points.md)

## 📊 Journey Analytics & Insights

Platform analytics track user journey effectiveness:

- **Journey Completion Rates** by user type and entry point
- **Feature Utilization Patterns** across different user segments  
- **Transition Success Rates** between different journey phases
- **User Satisfaction Scores** collected at key journey milestones

## 🔗 Integration Points

User journeys integrate with external systems:

- **PoojaBharat Marketing Portal** (support.poojabharat.com) for business users
- **Email Notification System** for journey milestone communications
- **Coach Management System** for professional relationship therapist integration
- **AI Analysis Pipeline** for psychological and spiritual insight generation

## 📞 Support & Resources

- **In-App Help System** with contextual guidance at each journey step
- **Acharya AI Assistant** providing 24/7 spiritual and relationship guidance
- **Support Ticket System** for technical issues and user assistance
- **Comprehensive Resource Library** with articles, videos, and worksheets

---

**Next Steps:** Choose a specific user journey to explore in detail, or review the journey decision points to understand the overall flow architecture.