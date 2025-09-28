# HeartConnect Developer Quick Start Guide

## 🚀 Welcome to HeartConnect Development

HeartConnect is a comprehensive relationship intelligence platform built with modern web technologies. This guide will get you up and running with the development environment in under 15 minutes.

## 📋 Prerequisites

### Required Software
- **Node.js**: Version 18.x or higher ([Download](https://nodejs.org/))
- **npm**: Version 9.x or higher (comes with Node.js)
- **Git**: Latest version ([Download](https://git-scm.com/))
- **VS Code**: Recommended IDE ([Download](https://code.visualstudio.com/))

### Recommended VS Code Extensions
```bash
# Install these extensions for the best development experience
code --install-extension bradlc.vscode-tailwindcss
code --install-extension esbenp.prettier-vscode
code --install-extension ms-vscode.vscode-typescript-next
code --install-extension formulahendry.auto-rename-tag
code --install-extension christian-kohler.path-intellisense
```

## ⚡ Quick Setup (5-10 minutes)

### 1. Clone the Repository
```bash
git clone https://github.com/poojabharat/heartconnect.git
cd heartconnect/HeartConnect
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
# Copy environment template
cp .env.example .env.local

# Edit with your configuration
nano .env.local
```

**Required Environment Variables:**
```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# OpenAI Configuration (for AI features)
VITE_OPENAI_API_KEY=your-openai-key

# Development Configuration
VITE_APP_ENV=development
NODE_ENV=development

# Optional: Analytics and Monitoring
VITE_ANALYTICS_ID=your-analytics-id
```

### 4. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🏗️ Project Structure Overview

```
HeartConnect/
├── src/                         # Source code
│   ├── components/              # React components
│   │   ├── dashboards/          # Main dashboard components
│   │   ├── landing/             # Landing page components  
│   │   ├── matchmaking/         # Partner discovery system
│   │   ├── spiritual/           # Multi-modal analysis
│   │   ├── assessment/          # Psychological assessment
│   │   └── ui/                  # Shared UI components
│   │
│   ├── contexts/                # React Context providers
│   ├── hooks/                   # Custom React hooks
│   ├── lib/                     # Business logic & utilities
│   ├── types/                   # TypeScript type definitions
│   └── utils/                   # Helper functions
│
├── docs/                        # Comprehensive documentation
│   ├── api/                     # API documentation & OpenAPI specs
│   ├── architecture/            # Technical architecture
│   ├── user-journeys/           # User flow documentation
│   └── testing/                 # Testing guides and procedures
│
├── tests/                       # Comprehensive test suite
│   ├── unit/                    # Unit tests
│   ├── integration/             # Integration tests
│   ├── e2e/                     # End-to-end tests
│   └── utils/                   # Test utilities
│
└── supabase/                    # Database migrations & functions
    ├── migrations/              # Database schema changes
    └── functions/               # Edge functions
```

## 🎯 Key Development Concepts

### 1. **Unified Individual-First Architecture**
Every user starts as an individual, regardless of their ultimate goal:

```typescript
// All users begin with individual profile creation
const userJourney = {
  entryPoint: 'individual',  // Always individual first
  progression: [
    'registration',
    'consent_management',     // 8-level privacy controls
    'psychological_assessment', // 76 questions across 22 domains
    'spiritual_analysis',     // 4 modalities: palmistry, astrology, numerology, handwriting
    'individual_dashboard'    // Complete self-discovery platform
  ],
  nextSteps: ['matchmaking', 'couples_coaching'] // User choice-driven
};
```

### 2. **Component Architecture Pattern**
```typescript
// Example: Individual Dashboard Component Structure
const IndividualUserDashboard = () => {
  // 1. Authentication & User State
  const { user, signOut } = useAuth();
  
  // 2. Local State Management
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState<IndividualUserProfile | null>(null);
  
  // 3. Custom Hooks for Complex Logic
  const { analysisStatuses } = useAnalysisWorkflow(user?.id);
  const { metrics } = useMatchmakingMetrics(user?.id);
  
  // 4. Data Loading & Effect Management
  useEffect(() => {
    if (user?.id) {
      loadDashboardData();
    }
  }, [user?.id]);
  
  // 5. Render with Tab-Based Navigation
  return (
    <DashboardLayout>
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      <TabContent activeTab={activeTab} />
    </DashboardLayout>
  );
};
```

### 3. **Database Operations Pattern**
```typescript
// Consistent database operation pattern
import { supabase } from '../lib/supabase';
import { logger } from '../lib/logger';

export const getUserProfile = async (userId: string): Promise<IndividualUserProfile | null> => {
  const startTime = performance.now();
  logger.info('database', 'Getting user profile', { userId });
  
  try {
    const { data, error } = await supabase
      .from('individual_user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error) throw error;
    
    logger.performance('db_query_user_profile', performance.now() - startTime);
    return data;
  } catch (error) {
    logger.error('database', 'Failed to get user profile', { error, userId });
    throw error;
  }
};
```

## 🧪 Development Workflow

### 1. **Feature Development Process**
```bash
# 1. Create feature branch
git checkout -b feature/user-dashboard-enhancement

# 2. Make changes with proper TypeScript types
# 3. Add/update tests
npm run test:unit

# 4. Run linting and formatting
npm run lint
npm run format

# 5. Test locally
npm run dev

# 6. Run full test suite
npm run test

# 7. Commit with conventional commit format
git commit -m "feat(dashboard): add spiritual analysis progress tracking"

# 8. Push and create PR
git push origin feature/user-dashboard-enhancement
```

### 2. **Testing During Development**
```bash
# Unit tests (watch mode)
npm run test:unit -- --watch

# Integration tests
npm run test:integration

# E2E tests (specific test)
npx playwright test individual-journey

# Run specific test file
npm test -- IndividualUserDashboard.test.tsx
```

### 3. **Database Development**
```bash
# Start local Supabase instance
npx supabase start

# Create new migration
npx supabase migration new add_new_feature

# Apply migrations locally
npx supabase migration up

# Reset local database (if needed)
npx supabase db reset
```

## 🔧 Common Development Tasks

### Adding a New Component

1. **Create component file:**
```typescript
// src/components/example/NewFeature.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { logger } from '../../lib/logger';

interface NewFeatureProps {
  userId: string;
  onComplete?: (result: any) => void;
}

export const NewFeature: React.FC<NewFeatureProps> = ({ 
  userId, 
  onComplete 
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    logger.componentMount('NewFeature', { userId });
    return () => logger.componentUnmount('NewFeature');
  }, []);
  
  const handleSubmit = async () => {
    logger.userAction('new_feature_submit', 'NewFeature', { userId });
    setLoading(true);
    
    try {
      // Feature logic here
      logger.analyticsEvent('new_feature_completed', { userId });
      onComplete?.(result);
    } catch (error) {
      logger.error('component', 'NewFeature submission failed', { error });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h3 className="text-xl font-semibold mb-4">New Feature</h3>
      {/* Component content */}
    </div>
  );
};

export default NewFeature;
```

2. **Add to index exports:**
```typescript
// src/components/example/index.ts
export { NewFeature } from './NewFeature';
export type { NewFeatureProps } from './NewFeature';
```

3. **Create unit test:**
```typescript
// src/components/example/NewFeature.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NewFeature } from './NewFeature';
import { AuthContext } from '../../contexts/AuthContext';

const mockUser = { id: 'user-123', email: 'test@example.com' };

describe('NewFeature', () => {
  it('renders correctly for authenticated user', () => {
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <NewFeature userId="user-123" />
      </AuthContext.Provider>
    );
    
    expect(screen.getByText('New Feature')).toBeInTheDocument();
  });
  
  it('handles submit correctly', async () => {
    const onComplete = jest.fn();
    
    render(
      <AuthContext.Provider value={{ user: mockUser }}>
        <NewFeature userId="user-123" onComplete={onComplete} />
      </AuthContext.Provider>
    );
    
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));
    
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalled();
    });
  });
});
```

### Adding a New API Endpoint

1. **Create database function (if needed):**
```sql
-- supabase/migrations/new_feature.sql
CREATE OR REPLACE FUNCTION get_new_feature_data(user_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'data', array_agg(row_to_json(t))
  ) INTO result
  FROM (
    SELECT * FROM new_feature_table 
    WHERE user_id = $1
  ) t;
  
  RETURN result;
END;
$$;
```

2. **Add to database operations:**
```typescript
// src/lib/database.ts
export const getNewFeatureData = async (userId: string) => {
  logger.info('database', 'Getting new feature data', { userId });
  
  try {
    const { data, error } = await supabase
      .rpc('get_new_feature_data', { user_id: userId });
    
    if (error) throw error;
    return data;
  } catch (error) {
    logger.error('database', 'Failed to get new feature data', { error });
    throw error;
  }
};
```

3. **Add integration test:**
```typescript
// tests/integration/new-feature.test.ts
describe('New Feature API', () => {
  it('returns correct data for authenticated user', async () => {
    const result = await database.getNewFeatureData(testUser.id);
    
    expect(result).toBeDefined();
    expect(result.data).toBeInstanceOf(Array);
  });
});
```

## 🐛 Debugging & Troubleshooting

### Common Issues & Solutions

**1. Build Errors:**
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

**2. TypeScript Errors:**
```bash
# Check TypeScript configuration
npx tsc --noEmit

# Update type definitions
npm update @types/react @types/node
```

**3. Database Connection Issues:**
```bash
# Check Supabase connection
npx supabase status

# Reset local database
npx supabase db reset

# Check environment variables
echo $VITE_SUPABASE_URL
```

**4. Test Failures:**
```bash
# Run tests in verbose mode
npm test -- --verbose

# Run specific test with debug info  
npm test -- --testNamePattern="specific test" --verbose

# Clear Jest cache
npx jest --clearCache
```

### Development Tools

**Chrome DevTools Extensions:**
- React Developer Tools
- Redux DevTools (if using Redux)
- Accessibility Insights

**VS Code Debug Configuration:**
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug React App",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/src",
      "sourceMaps": true
    }
  ]
}
```

## 📚 Learning Resources

### HeartConnect Specific Documentation
- **[API Documentation](./docs/api/README.md)** - Complete API reference
- **[User Journeys](./docs/user-journeys/README.md)** - Understanding user flows
- **[Architecture Guide](./docs/architecture/README.md)** - Technical architecture
- **[Testing Guide](./docs/testing/comprehensive-testing-guide.md)** - Testing procedures

### Technology Stack Learning
- **React 18**: [Official Docs](https://react.dev/)
- **TypeScript**: [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- **Vite**: [Vite Guide](https://vitejs.dev/guide/)
- **Supabase**: [Supabase Docs](https://supabase.com/docs)
- **TailwindCSS**: [Tailwind Docs](https://tailwindcss.com/docs)

## 🤝 Contributing Guidelines

### Code Standards
- **TypeScript**: Use strict TypeScript with proper type definitions
- **React**: Use functional components with hooks
- **Styling**: Use TailwindCSS utility classes
- **Logging**: Use the integrated logger for all events
- **Testing**: Write tests for all new features

### Git Workflow
```bash
# Feature branch naming
feature/description-of-feature
bugfix/description-of-fix
docs/documentation-update

# Commit message format (Conventional Commits)
feat(scope): add new feature
fix(scope): resolve bug
docs(scope): update documentation
test(scope): add/update tests
refactor(scope): refactor code without changing functionality
```

### Pull Request Process
1. Create descriptive PR title and description
2. Ensure all tests pass
3. Add/update documentation as needed
4. Request review from team members
5. Address review feedback promptly

## 📞 Getting Help

### Internal Resources
- **Code Questions**: Create GitHub issue with `question` label
- **Documentation**: Check `/docs` directory first
- **Architecture Questions**: Review architecture documentation

### Contact Information
- **Technical Support**: support@poojabharat.com
- **Development Team**: developers@poojabharat.com
- **Documentation Issues**: docs@poojabharat.com

### Useful Commands Reference
```bash
# Development
npm run dev              # Start development server
npm run build            # Production build
npm run preview          # Preview production build

# Testing  
npm test                 # Run all tests
npm run test:unit        # Unit tests only
npm run test:integration # Integration tests
npm run test:e2e         # E2E tests

# Code Quality
npm run lint             # ESLint
npm run format           # Prettier formatting
npm run typecheck        # TypeScript checking

# Database
npx supabase start       # Start local Supabase
npx supabase stop        # Stop local Supabase
npx supabase status      # Check status
```

---

**Welcome to HeartConnect development! 🎉**

This guide should get you started quickly. As you work with the codebase, you'll discover the thoughtful architecture and comprehensive feature set that makes HeartConnect a unique relationship intelligence platform.

**Next Steps:**
1. Set up your development environment
2. Explore the individual dashboard implementation
3. Read the user journey documentation
4. Try running the test suite
5. Make your first contribution!

**Last Updated**: September 2025  
**Guide Version**: 1.0.0  
**Contact**: developers@poojabharat.com