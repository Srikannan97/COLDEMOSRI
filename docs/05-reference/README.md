# 📚 Quick Reference & Developer Resources

## 🎯 **Documents in this Section**

| Document | Purpose | Target Audience |
|----------|---------|----------------|
| **[DEVELOPER_QUICK_START.md](./DEVELOPER_QUICK_START.md)** | Rapid onboarding guide for new developers | New team members |
| **[API_REFERENCE.md](./API_REFERENCE.md)** | Complete API endpoints, functions, and integration patterns | Frontend/Backend developers |
| **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** | Common issues, solutions, and debugging guides | All developers |
| **[FAQ.md](./FAQ.md)** | Frequently asked questions about HeartConnect architecture | All stakeholders |

---

## ⚡ **Developer Quick Start**

### **Essential Commands**
```bash
# Initial setup
npm install && npm run dev

# Development workflow
npm run build          # Production build
npm run test           # Run test suite
npm run lint           # Code quality check
npm run typecheck      # TypeScript validation

# Database operations
node scripts/database-schema-dump.js    # Schema backup
node scripts/test-database-integration.cjs  # DB connectivity test
```

### **Key File Locations**
```
📖 TECHNICAL_USER_JOURNEY_MAPPING.md    # Master technical reference
src/lib/database.ts                     # Database operations
src/services/aiAnalysisService.ts       # AI/ML integration
src/components/                         # React components
supabase/functions/                     # Edge functions
scripts/                               # Utility scripts
```

---

## 🔌 **API Quick Reference**

### **Core Database Functions**
```typescript
// User Management
await database.createUserProfile(userData)
await database.getIndividualUserProfile(userId)
await database.upsertIndividualUserProfile(extendedData)

// Assessment Processing
await aiAnalysisService.processAssessment(assessmentData)
await database.updateAnalysisStatus(userId, 'completed')

// Compatibility Analysis
await database.createCompatibilityMatch(userId, partnerId, scores)
await database.getPartnerCompatibilityResults(userId, partnerId)

// Spiritual Analysis
await database.submitSpiritualData(analysisData)
await database.getSpiritualAnalysisResults(userId)
```

### **Edge Functions**
| Function | Endpoint | Purpose |
|----------|----------|---------|
| `spiritual-analysis` | `/functions/v1/spiritual-analysis` | Process astrology, palmistry, numerology |
| `comprehensive-psychological-assessment` | `/functions/v1/comprehensive-psychological-assessment` | OCEAN model processing |
| `therapy-portal-operations` | `/functions/v1/therapy-portal-operations` | Coach dashboard operations |
| `ai-compatibility-analyzer` | `/functions/v1/ai-compatibility-analyzer` | Partner compatibility scoring |

---

## 🐛 **Common Issues & Quick Fixes**

### **Age Calculation Not Working**
```typescript
// ❌ WRONG - Missing birth_date
const profile = await database.getUserProfile(user.id);

// ✅ CORRECT - Complete individual profile data
const profile = await database.getIndividualUserProfile(user.id);
const age = calculateAge(profile.birth_date);
```

### **CSS Dark Theme Issues**
```css
/* ❌ WRONG - Dark theme conflicts */
className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white"

/* ✅ CORRECT - Explicit light theme */
className="bg-white text-gray-900"
```

### **User Name Encryption Display**
```typescript
// ❌ WRONG - Shows encrypted Base64 string
<span>{user.first_name}</span>

// ✅ CORRECT - Decrypt for display
import { decrypt } from '../lib/encryption';
<span>{decrypt(user.first_name)}</span>
```

---

## 📊 **Architecture Quick Reference**

### **User Journey Types**
```
Individual:    /individual/dashboard → /partners → /compatibility/:partnerId
Couples:       /landing/couples → /register → /dashboard
Professional:  /coach/login → /coach/dashboard → /coach/client/:coupleId
```

### **Database Architecture**
```
Primary:   user_profiles (ALL users)
Secondary: individual_user_profiles (Individual journey only)
Usage:     getIndividualUserProfile() for complete data
```

### **Progressive Enhancement**
```
Level 1: Psychology Assessment (OCEAN model)
Level 2: + Spiritual Analysis (Astrology, Palmistry, Numerology)
Level 3: + AI Predictions (Enhanced compatibility)
Level 4: + Professional Review (Coach insights)
```

---

## 🔧 **Environment Setup Checklist**

### **Required Environment Variables**
```bash
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Railway Deployment (Production)
DATABASE_URL=your_database_url
RAILWAY_STATIC_URL=your_railway_url
```

### **Local Development Verification**
```bash
# Test database connectivity
node scripts/test-database-integration.cjs

# Verify edge functions
npm run test:integration

# Check all systems
npm run test:e2e
```

---

## 📈 **Testing Quick Reference**

### **Test Categories**
```bash
npm run test:unit         # Component unit tests
npm run test:integration  # Database integration tests
npm run test:e2e         # End-to-end user journeys
npm run test:accessibility # WCAG compliance
npm run test:performance  # Load and speed testing
npm run test:security     # Vulnerability scanning
```

### **Key Test Files**
```
tests/unit/components/           # React component tests
tests/integration/              # Database and API tests
tests/e2e/                     # User journey tests
tests/accessibility/           # WCAG compliance tests
```

---

## 🚀 **Deployment Quick Reference**

### **Production Deployment**
```bash
# Railway (Automatic on main branch push)
git push origin main

# Manual verification
curl https://your-app.railway.app/health
```

### **Edge Function Deployment**
```bash
# Deploy all functions
supabase functions deploy

# Deploy specific function
supabase functions deploy spiritual-analysis
```

---

## 📞 **Getting Help**

### **Documentation Hierarchy**
1. **📖 TECHNICAL_USER_JOURNEY_MAPPING.md** - Complete technical reference
2. **🏗️ Architecture docs** - System design and components
3. **🛠️ Development docs** - Implementation guides
4. **⚙️ Operations docs** - Deployment and maintenance
5. **📚 Reference docs** - Quick references and troubleshooting

### **Support Resources**
- **Codebase Issues**: Check TROUBLESHOOTING.md first
- **Database Questions**: Refer to DATABASE_SCHEMA.md
- **Architecture Decisions**: See TECHNICAL_USER_JOURNEY_MAPPING.md
- **Deployment Issues**: Consult DEPLOYMENT_GUIDE.md

### **Emergency Procedures**
1. **Production Issues**: Check Railway and Supabase status
2. **Database Problems**: Verify connection and RLS policies
3. **Authentication Failures**: Test Supabase Auth configuration
4. **Edge Function Errors**: Check function logs in Supabase dashboard

---

## 🎯 **Performance Benchmarks**

### **Target Metrics**
- **Initial Load**: <3 seconds
- **Navigation**: <1 second
- **API Response**: <500ms average
- **Database Queries**: <200ms average

### **Monitoring Commands**
```bash
# Performance analysis
npm run analyze:bundle
npm run test:lighthouse

# Database performance
node scripts/analyze-query-performance.js
```

---

*For complete technical details, see [TECHNICAL_USER_JOURNEY_MAPPING.md](../02-architecture/TECHNICAL_USER_JOURNEY_MAPPING.md)*