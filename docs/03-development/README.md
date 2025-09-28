# 🛠️ Development Guide & Implementation

## 🎯 **Documents in this Section**

| Document | Purpose | Target Audience |
|----------|---------|----------------|
| **[ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)** | Local development environment setup and configuration | New developers |
| **[COMPONENT_GUIDE.md](./COMPONENT_GUIDE.md)** | React components, routing, and frontend architecture | Frontend developers |
| **[API_INTEGRATION.md](./API_INTEGRATION.md)** | Edge functions, database operations, and backend integration | Full-stack developers |
| **[DEVELOPMENT_WORKFLOW.md](./DEVELOPMENT_WORKFLOW.md)** | Git workflow, coding standards, and best practices | All developers |

---

## 🚀 **Quick Start for New Developers**

### **1. Environment Setup** (15 minutes)
```bash
# Clone repository
git clone [repository-url]
cd HeartConnect

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# Start development server
npm run dev
```

### **2. Essential Reading Order**
1. 📖 **[TECHNICAL_USER_JOURNEY_MAPPING.md](../02-architecture/TECHNICAL_USER_JOURNEY_MAPPING.md)** - Master technical reference
2. 🛠️ **[ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)** - Development environment
3. 🏗️ **[COMPONENT_GUIDE.md](./COMPONENT_GUIDE.md)** - Frontend components and routing
4. 🔌 **[API_INTEGRATION.md](./API_INTEGRATION.md)** - Backend integration patterns

### **3. First Development Tasks**
- [ ] Set up local environment and verify app runs
- [ ] Review user journey types (Individual, Couples, Professional)
- [ ] Understand two-table user profile system
- [ ] Test basic user registration and profile creation

---

## 🏗️ **Core Development Concepts**

### **1. Multi-Journey Architecture**
HeartConnect supports three distinct user journeys with different routing and components:

```typescript
// Individual Users - Personal analysis + partner compatibility testing
Route: /individual/dashboard → /partners → /compatibility/:partnerId

// Couples - Joint relationship analysis
Route: /landing/couples → /register → /dashboard

// Professionals - Coach dashboard and client management
Route: /coach/login → /coach/dashboard → /coach/client/:coupleId
```

### **2. Two-Table User Profile System**
```typescript
// Primary table - ALL users (individual, couple, coach, admin)
user_profiles: {
  id, first_name, last_name, email, role, tier
}

// Secondary table - Individual journey users only
individual_user_profiles: {
  user_id, birth_date, location_city, profile_completeness_score
}

// Usage in components
const profile = await database.getIndividualUserProfile(user.id);
const age = calculateAge(profile.birth_date);
```

### **3. Progressive Enhancement System**
Analysis accuracy improves as users complete more assessments:
```
Level 1: Basic Psychology → OCEAN personality model
Level 2: + Spiritual Data → Astrology, palmistry, numerology
Level 3: + AI Predictions → Enhanced compatibility scoring
Level 4: + Professional Review → Coach insights and recommendations
```

---

## 🎯 **Key Development Areas**

### **Frontend Components**
| Component | Purpose | Key Features |
|-----------|---------|-------------|
| `IndividualUserDashboard` | Main hub for individual users | Personal analysis, partner management |
| `CouplesDashboard` | Couples relationship analysis | Joint insights, reused for partner-specific views |
| `UserOnboardingDashboard` | Complete assessment workflow | Psychology + spiritual analysis |
| `SmartRouteGuard` | Intelligent routing | Journey-aware navigation |

### **Backend Integration**
| Area | Implementation | Key Functions |
|------|----------------|--------------|
| **User Management** | `src/lib/database.ts` | `createUserProfile()`, `getIndividualUserProfile()` |
| **Assessment Engine** | `src/services/aiAnalysisService.ts` | `processAssessment()`, `calculateCompatibility()` |
| **Spiritual Analysis** | Edge functions | `spiritual-analysis`, `comprehensive-psychological-assessment` |
| **Real-time Updates** | Supabase subscriptions | Analysis status tracking, live predictions |

### **Database Operations**
```typescript
// User Profile Management
await database.createUserProfile(userData);
await database.upsertIndividualUserProfile(extendedData);

// Assessment Processing
await aiAnalysisService.processAssessment(assessmentData);
await database.updateAnalysisStatus(userId, 'completed');

// Compatibility Analysis
await database.createCompatibilityMatch(userId, partnerId, scores);
```

---

## 🔧 **Development Tools & Scripts**

### **Available NPM Scripts**
```bash
npm run dev           # Start development server
npm run build         # Production build
npm run test          # Run test suite
npm run lint          # ESLint code quality
npm run typecheck     # TypeScript type checking
```

### **Database Tools**
```bash
# Schema management
node scripts/database-schema-dump.js    # Generate schema backup
node scripts/simple-schema-dump.js      # Quick schema analysis

# Development utilities
node scripts/create-test-users.cjs       # Create test data
node scripts/test-database-integration.cjs # Verify database connectivity
```

### **Testing Infrastructure**
```bash
# Test categories
npm run test:unit         # Component unit tests
npm run test:integration  # Database integration tests
npm run test:e2e         # End-to-end user journey tests
npm run test:accessibility # WCAG compliance tests
```

---

## 🔍 **Common Development Patterns**

### **1. User Profile Data Access**
```typescript
// CORRECT: Get complete individual user data
const profile = await database.getIndividualUserProfile(user.id);
const displayAge = calculateAge(profile.birth_date);

// INCORRECT: Missing extended profile data
const profile = await database.getUserProfile(user.id); // Missing birth_date!
```

### **2. Spiritual Analysis Integration**
```typescript
// Spiritual data submission workflow
const analysisData = {
  user_id: user.id,
  analysis_type: 'astrology',
  birth_data: { date, time, location }
};

await database.submitSpiritualData(analysisData);
await updateAnalysisStatus(user.id, 'processing');
// Edge function processes data asynchronously
// Results stored in personal_predictions table
```

### **3. Partner Compatibility Testing**
```typescript
// Individual user testing compatibility with multiple partners
const compatibilityResult = await aiAnalysisService.calculateCompatibility({
  user_id: currentUser.id,
  partner_id: targetPartner.id,
  analysis_types: ['psychology', 'spiritual', 'predictive']
});

await database.storeCompatibilityMatch(compatibilityResult);
```

---

## 🐛 **Common Issues & Solutions**

### **Age Calculation Not Working**
- **Problem**: Age displays as 0 or undefined
- **Cause**: Using `user_profiles` instead of `individual_user_profiles`
- **Solution**: Use `getIndividualUserProfile()` to access `birth_date`

### **CSS Dark Theme Issues**
- **Problem**: White text on light backgrounds
- **Cause**: Dark theme classes conflicting with light theme
- **Solution**: Remove all `dark:` prefixed classes, use explicit colors

### **Encrypted User Names**
- **Problem**: Names displaying as Base64 strings
- **Cause**: Missing decryption in display components
- **Solution**: Import and use encryption utilities properly

### **Route Guard Issues**
- **Problem**: Infinite redirects or auth loops
- **Cause**: SmartRouteGuard logic conflicts
- **Solution**: Check user role and journey type before routing decisions

---

## 📊 **Code Quality Standards**

### **TypeScript Best Practices**
- Use strict type checking with proper interfaces
- Define component props with TypeScript interfaces
- Implement proper error handling with typed exceptions

### **React Component Standards**
- Functional components with hooks
- Proper dependency arrays in useEffect
- Memoization for expensive calculations
- Clean component composition patterns

### **Database Integration Standards**
- Use prepared statements and parameterized queries
- Implement proper error handling for database operations
- Follow RLS policy patterns for security
- Use transactions for multi-table operations

---

*For complete technical implementation details, see [TECHNICAL_USER_JOURNEY_MAPPING.md](../02-architecture/TECHNICAL_USER_JOURNEY_MAPPING.md)*