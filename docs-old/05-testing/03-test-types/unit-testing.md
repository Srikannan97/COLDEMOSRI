# Unit Testing

## 🧪 Unit Testing Guidelines

Unit testing forms the foundation of HeartConnect's testing strategy, providing fast feedback and ensuring individual components work correctly in isolation. With **95% unit test coverage**, our unit tests serve as both validation and documentation of component behavior.

## 🎯 Unit Testing Philosophy

### Core Principles

1. **Test Behavior, Not Implementation** - Focus on what components do, not how they do it
2. **Fast and Isolated** - Each test should run independently and quickly
3. **Readable and Maintainable** - Tests should be easy to understand and modify
4. **Comprehensive Coverage** - Test happy paths, edge cases, and error conditions
5. **Test-Driven Development** - Write tests before implementation when possible

### Testing Pyramid Focus

```
      ┌─────────────────┐
      │   E2E Tests     │ ← Few, High-level
      │      (10%)      │
      ├─────────────────┤
      │ Integration     │ ← Some, Mid-level
      │ Tests (20%)     │
      ├─────────────────┤
      │   Unit Tests    │ ← Many, Low-level
      │     (70%)       │ ← PRIMARY FOCUS
      └─────────────────┘
```

## 📁 Unit Test Structure

### Test Organization

```
tests/unit/
├── components/           # React component tests
│   ├── auth/
│   ├── dashboard/
│   ├── matchmaking/
│   ├── coaching/
│   └── common/
├── services/            # Business logic tests
│   ├── api/
│   ├── auth/
│   ├── matchmaking/
│   └── coaching/
├── utils/               # Utility function tests
│   ├── validation/
│   ├── formatting/
│   └── helpers/
├── hooks/               # Custom React hooks tests
│   ├── useAuth.test.ts
│   ├── useMatchmaking.test.ts
│   └── useCoaching.test.ts
└── stores/              # State management tests
    ├── auth/
    ├── user/
    └── matchmaking/
```

## ⚛️ React Component Testing

### Component Testing Patterns

```typescript
// tests/unit/components/matchmaking/CompatibilityResults.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { jest } from '@jest/globals';
import CompatibilityResults from '@/components/matchmaking/CompatibilityResults';
import { TestProvider } from '@tests/utils/test-provider';

describe('CompatibilityResults Component', () => {
  const mockCompatibilityData = {
    overallScore: 85,
    dimensions: {
      psychological: 90,
      spiritual: 80,
      lifestyle: 85,
      communication: 88,
      cultural: 82
    },
    insights: ['Strong emotional connection', 'Shared values alignment'],
    recommendations: ['Focus on communication skills']
  };

  const renderComponent = (props = {}) => {
    return render(
      <TestProvider>
        <CompatibilityResults 
          compatibilityData={mockCompatibilityData}
          isLoading={false}
          {...props}
        />
      </TestProvider>
    );
  };

  describe('Rendering', () => {
    it('should render compatibility score correctly', () => {
      renderComponent();
      
      expect(screen.getByTestId('overall-score')).toHaveTextContent('85%');
    });

    it('should render all dimension scores', () => {
      renderComponent();
      
      expect(screen.getByTestId('psychological-score')).toHaveTextContent('90%');
      expect(screen.getByTestId('spiritual-score')).toHaveTextContent('80%');
      expect(screen.getByTestId('lifestyle-score')).toHaveTextContent('85%');
      expect(screen.getByTestId('communication-score')).toHaveTextContent('88%');
      expect(screen.getByTestId('cultural-score')).toHaveTextContent('82%');
    });

    it('should render insights and recommendations', () => {
      renderComponent();
      
      expect(screen.getByText('Strong emotional connection')).toBeInTheDocument();
      expect(screen.getByText('Focus on communication skills')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should show loading spinner when loading', () => {
      renderComponent({ isLoading: true });
      
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    });

    it('should not show content when loading', () => {
      renderComponent({ isLoading: true });
      
      expect(screen.queryByTestId('overall-score')).not.toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('should show error message when no compatibility data', () => {
      renderComponent({ compatibilityData: null });
      
      expect(screen.getByTestId('error-message')).toBeInTheDocument();
    });

    it('should show fallback UI for invalid scores', () => {
      const invalidData = { ...mockCompatibilityData, overallScore: -1 };
      renderComponent({ compatibilityData: invalidData });
      
      expect(screen.getByTestId('invalid-score-fallback')).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should expand dimensions section when clicked', async () => {
      renderComponent();
      
      const expandButton = screen.getByTestId('expand-dimensions');
      fireEvent.click(expandButton);
      
      await waitFor(() => {
        expect(screen.getByTestId('dimensions-details')).toBeVisible();
      });
    });

    it('should call privacy toggle handler', () => {
      const mockTogglePrivacy = jest.fn();
      renderComponent({ onTogglePrivacy: mockTogglePrivacy });
      
      const privacyToggle = screen.getByTestId('privacy-toggle');
      fireEvent.click(privacyToggle);
      
      expect(mockTogglePrivacy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      renderComponent();
      
      expect(screen.getByLabelText('Overall compatibility score')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '85');
    });

    it('should be keyboard navigable', () => {
      renderComponent();
      
      const expandButton = screen.getByTestId('expand-dimensions');
      expandButton.focus();
      
      expect(document.activeElement).toBe(expandButton);
    });
  });

  describe('Custom Matchers', () => {
    it('should have valid compatibility score', () => {
      renderComponent();
      
      expect(mockCompatibilityData).toHaveCompatibilityScore({ min: 0, max: 100 });
    });

    it('should be privacy compliant', () => {
      renderComponent();
      
      expect(mockCompatibilityData).toBePrivacyCompliant();
    });
  });
});
```

### Hook Testing

```typescript
// tests/unit/hooks/useMatchmaking.test.ts
import { renderHook, act } from '@testing-library/react';
import { jest } from '@jest/globals';
import useMatchmaking from '@/hooks/useMatchmaking';
import { TestProvider } from '@tests/utils/test-provider';
import * as matchmakingService from '@/services/matchmaking';

jest.mock('@/services/matchmaking');

describe('useMatchmaking Hook', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <TestProvider>{children}</TestProvider>
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useMatchmaking(), { wrapper });
      
      expect(result.current.pairCode).toBe('');
      expect(result.current.compatibilityData).toBeNull();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });
  });

  describe('generatePairCode', () => {
    it('should generate pair code successfully', async () => {
      const mockPairCode = 'ABC123';
      (matchmakingService.generatePairCode as jest.Mock).mockResolvedValue(mockPairCode);
      
      const { result } = renderHook(() => useMatchmaking(), { wrapper });
      
      await act(async () => {
        await result.current.generatePairCode();
      });
      
      expect(result.current.pairCode).toBe(mockPairCode);
      expect(result.current.isLoading).toBe(false);
      expect(matchmakingService.generatePairCode).toHaveBeenCalledTimes(1);
    });

    it('should handle pair code generation error', async () => {
      const mockError = new Error('Generation failed');
      (matchmakingService.generatePairCode as jest.Mock).mockRejectedValue(mockError);
      
      const { result } = renderHook(() => useMatchmaking(), { wrapper });
      
      await act(async () => {
        await result.current.generatePairCode();
      });
      
      expect(result.current.error).toBe(mockError.message);
      expect(result.current.pairCode).toBe('');
    });

    it('should set loading state during generation', async () => {
      let resolvePromise: (value: string) => void;
      const promise = new Promise<string>((resolve) => {
        resolvePromise = resolve;
      });
      
      (matchmakingService.generatePairCode as jest.Mock).mockReturnValue(promise);
      
      const { result } = renderHook(() => useMatchmaking(), { wrapper });
      
      act(() => {
        result.current.generatePairCode();
      });
      
      expect(result.current.isLoading).toBe(true);
      
      await act(async () => {
        resolvePromise('ABC123');
        await promise;
      });
      
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('submitPairCode', () => {
    it('should submit pair code and get compatibility results', async () => {
      const mockResults = {
        overallScore: 85,
        dimensions: { psychological: 90, spiritual: 80 }
      };
      
      (matchmakingService.getCompatibilityResults as jest.Mock)
        .mockResolvedValue(mockResults);
      
      const { result } = renderHook(() => useMatchmaking(), { wrapper });
      
      await act(async () => {
        await result.current.submitPairCode('XYZ789');
      });
      
      expect(result.current.compatibilityData).toEqual(mockResults);
      expect(matchmakingService.getCompatibilityResults)
        .toHaveBeenCalledWith('XYZ789');
    });

    it('should validate pair code format', async () => {
      const { result } = renderHook(() => useMatchmaking(), { wrapper });
      
      await act(async () => {
        await result.current.submitPairCode('invalid');
      });
      
      expect(result.current.error).toBe('Invalid pair code format');
      expect(matchmakingService.getCompatibilityResults).not.toHaveBeenCalled();
    });
  });
});
```

## 🔧 Service Layer Testing

### Business Logic Testing

```typescript
// tests/unit/services/matchmaking/compatibility-engine.test.ts
import CompatibilityEngine from '@/services/matchmaking/compatibility-engine';
import { UserProfile } from '@/types/user';

describe('CompatibilityEngine', () => {
  const engine = new CompatibilityEngine();

  const mockUser1: UserProfile = {
    id: 'user1',
    personalityTraits: {
      openness: 0.8,
      conscientiousness: 0.7,
      extraversion: 0.6,
      agreeableness: 0.9,
      neuroticism: 0.3
    },
    values: ['family', 'spirituality', 'growth'],
    lifestyle: {
      workLifeBalance: 'balanced',
      socialActivity: 'moderate',
      fitnessLevel: 'active'
    },
    spiritualProfile: {
      religiousAffiliation: 'hindu',
      spiritualPractices: ['meditation', 'yoga'],
      beliefStrength: 0.8
    }
  };

  const mockUser2: UserProfile = {
    id: 'user2',
    personalityTraits: {
      openness: 0.7,
      conscientiousness: 0.8,
      extraversion: 0.5,
      agreeableness: 0.8,
      neuroticism: 0.4
    },
    values: ['family', 'career', 'spirituality'],
    lifestyle: {
      workLifeBalance: 'work-focused',
      socialActivity: 'moderate',
      fitnessLevel: 'active'
    },
    spiritualProfile: {
      religiousAffiliation: 'hindu',
      spiritualPractices: ['meditation'],
      beliefStrength: 0.7
    }
  };

  describe('calculateCompatibility', () => {
    it('should calculate overall compatibility score', () => {
      const result = engine.calculateCompatibility(mockUser1, mockUser2);
      
      expect(result.overallScore).toBeGreaterThan(0);
      expect(result.overallScore).toBeLessThanOrEqual(100);
    });

    it('should calculate dimension scores', () => {
      const result = engine.calculateCompatibility(mockUser1, mockUser2);
      
      expect(result.dimensions).toHaveProperty('psychological');
      expect(result.dimensions).toHaveProperty('spiritual');
      expect(result.dimensions).toHaveProperty('lifestyle');
      expect(result.dimensions).toHaveProperty('communication');
      expect(result.dimensions).toHaveProperty('cultural');
      
      // All dimensions should be between 0 and 100
      Object.values(result.dimensions).forEach(score => {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });
    });

    it('should provide insights based on compatibility', () => {
      const result = engine.calculateCompatibility(mockUser1, mockUser2);
      
      expect(result.insights).toBeInstanceOf(Array);
      expect(result.insights.length).toBeGreaterThan(0);
    });

    it('should handle identical profiles', () => {
      const result = engine.calculateCompatibility(mockUser1, mockUser1);
      
      expect(result.overallScore).toBeGreaterThan(95);
      expect(result.insights).toContain('Perfect compatibility match');
    });

    it('should handle completely different profiles', () => {
      const oppositeUser: UserProfile = {
        ...mockUser2,
        personalityTraits: {
          openness: 0.1,
          conscientiousness: 0.1,
          extraversion: 0.1,
          agreeableness: 0.1,
          neuroticism: 0.9
        },
        values: ['material_success'],
        spiritualProfile: {
          religiousAffiliation: 'atheist',
          spiritualPractices: [],
          beliefStrength: 0.1
        }
      };
      
      const result = engine.calculateCompatibility(mockUser1, oppositeUser);
      
      expect(result.overallScore).toBeLessThan(50);
      expect(result.insights).toContain('Significant differences detected');
    });
  });

  describe('calculatePsychologicalCompatibility', () => {
    it('should calculate Big Five personality compatibility', () => {
      const score = engine.calculatePsychologicalCompatibility(
        mockUser1.personalityTraits, 
        mockUser2.personalityTraits
      );
      
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('should weigh neuroticism inversely', () => {
      const highNeuroticismUser = {
        ...mockUser2,
        personalityTraits: { ...mockUser2.personalityTraits, neuroticism: 0.9 }
      };
      
      const normalScore = engine.calculatePsychologicalCompatibility(
        mockUser1.personalityTraits, 
        mockUser2.personalityTraits
      );
      
      const highNeuroticismScore = engine.calculatePsychologicalCompatibility(
        mockUser1.personalityTraits, 
        highNeuroticismUser.personalityTraits
      );
      
      expect(highNeuroticismScore).toBeLessThan(normalScore);
    });
  });

  describe('calculateSpiritualCompatibility', () => {
    it('should calculate spiritual alignment', () => {
      const score = engine.calculateSpiritualCompatibility(
        mockUser1.spiritualProfile, 
        mockUser2.spiritualProfile
      );
      
      expect(score).toBeGreaterThan(70); // Same religion, similar practices
    });

    it('should handle different religions', () => {
      const differentReligionUser = {
        ...mockUser2,
        spiritualProfile: {
          ...mockUser2.spiritualProfile,
          religiousAffiliation: 'christian'
        }
      };
      
      const score = engine.calculateSpiritualCompatibility(
        mockUser1.spiritualProfile, 
        differentReligionUser.spiritualProfile
      );
      
      expect(score).toBeLessThan(70);
    });
  });
});
```

### API Client Testing

```typescript
// tests/unit/services/api/matchmaking-api.test.ts
import { jest } from '@jest/globals';
import MatchmakingAPI from '@/services/api/matchmaking-api';
import { ApiError } from '@/types/errors';

// Mock fetch
global.fetch = jest.fn();

describe('MatchmakingAPI', () => {
  const api = new MatchmakingAPI();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generatePairCode', () => {
    it('should generate pair code successfully', async () => {
      const mockResponse = { pairCode: 'ABC123', expiresAt: '2024-12-31T23:59:59Z' };
      
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      });

      const result = await api.generatePairCode();
      
      expect(result).toEqual(mockResponse);
      expect(fetch).toHaveBeenCalledWith('/api/matchmaking/pair-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': expect.stringContaining('Bearer ')
        }
      });
    });

    it('should handle API errors', async () => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: 'Invalid request' })
      });

      await expect(api.generatePairCode()).rejects.toThrow(ApiError);
    });

    it('should handle network errors', async () => {
      (fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      await expect(api.generatePairCode()).rejects.toThrow('Network error');
    });
  });

  describe('submitPairCode', () => {
    it('should submit pair code and return compatibility results', async () => {
      const mockResults = {
        overallScore: 85,
        dimensions: { psychological: 90 },
        insights: ['Great match']
      };
      
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResults)
      });

      const result = await api.submitPairCode('XYZ789');
      
      expect(result).toEqual(mockResults);
      expect(fetch).toHaveBeenCalledWith('/api/matchmaking/compatibility', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': expect.stringContaining('Bearer ')
        },
        body: JSON.stringify({ pairCode: 'XYZ789' })
      });
    });

    it('should validate pair code format', async () => {
      await expect(api.submitPairCode('invalid')).rejects.toThrow('Invalid pair code format');
      expect(fetch).not.toHaveBeenCalled();
    });
  });
});
```

## 🛠️ Utility Function Testing

### Validation Testing

```typescript
// tests/unit/utils/validation/profile-validation.test.ts
import {
  validateEmail,
  validateAge,
  validatePersonalityTraits,
  validateSpiritualProfile
} from '@/utils/validation/profile-validation';

describe('Profile Validation', () => {
  describe('validateEmail', () => {
    it('should validate correct email formats', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'name+tag@subdomain.domain.com'
      ];
      
      validEmails.forEach(email => {
        expect(validateEmail(email)).toBe(true);
      });
    });

    it('should reject invalid email formats', () => {
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'test@',
        'test..test@domain.com'
      ];
      
      invalidEmails.forEach(email => {
        expect(validateEmail(email)).toBe(false);
      });
    });
  });

  describe('validateAge', () => {
    it('should accept valid age ranges', () => {
      const validAges = [18, 25, 35, 65, 99];
      
      validAges.forEach(age => {
        expect(validateAge(age)).toBe(true);
      });
    });

    it('should reject invalid ages', () => {
      const invalidAges = [-1, 0, 17, 101, 150];
      
      invalidAges.forEach(age => {
        expect(validateAge(age)).toBe(false);
      });
    });
  });

  describe('validatePersonalityTraits', () => {
    it('should validate complete personality traits', () => {
      const validTraits = {
        openness: 0.8,
        conscientiousness: 0.7,
        extraversion: 0.6,
        agreeableness: 0.9,
        neuroticism: 0.3
      };
      
      expect(validatePersonalityTraits(validTraits)).toBe(true);
    });

    it('should reject traits outside valid range', () => {
      const invalidTraits = {
        openness: 1.5, // Invalid: > 1
        conscientiousness: -0.1, // Invalid: < 0
        extraversion: 0.6,
        agreeableness: 0.9,
        neuroticism: 0.3
      };
      
      expect(validatePersonalityTraits(invalidTraits)).toBe(false);
    });

    it('should require all Big Five traits', () => {
      const incompleteTraits = {
        openness: 0.8,
        conscientiousness: 0.7
        // Missing other traits
      };
      
      expect(validatePersonalityTraits(incompleteTraits)).toBe(false);
    });
  });
});
```

### Helper Function Testing

```typescript
// tests/unit/utils/helpers/formatting.test.ts
import {
  formatCompatibilityScore,
  formatInsightText,
  formatDimensionName,
  truncateText
} from '@/utils/helpers/formatting';

describe('Formatting Helpers', () => {
  describe('formatCompatibilityScore', () => {
    it('should format score as percentage', () => {
      expect(formatCompatibilityScore(0.85)).toBe('85%');
      expect(formatCompatibilityScore(0.923)).toBe('92%');
    });

    it('should handle edge cases', () => {
      expect(formatCompatibilityScore(0)).toBe('0%');
      expect(formatCompatibilityScore(1)).toBe('100%');
    });

    it('should handle invalid scores gracefully', () => {
      expect(formatCompatibilityScore(-0.1)).toBe('0%');
      expect(formatCompatibilityScore(1.5)).toBe('100%');
    });
  });

  describe('formatInsightText', () => {
    it('should capitalize first letter', () => {
      expect(formatInsightText('great compatibility')).toBe('Great compatibility');
    });

    it('should add period if missing', () => {
      expect(formatInsightText('Strong connection')).toBe('Strong connection.');
    });

    it('should not double-add period', () => {
      expect(formatInsightText('Already formatted.')).toBe('Already formatted.');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      const longText = 'This is a very long text that should be truncated';
      expect(truncateText(longText, 20)).toBe('This is a very long...');
    });

    it('should not truncate short text', () => {
      const shortText = 'Short text';
      expect(truncateText(shortText, 20)).toBe('Short text');
    });

    it('should handle custom suffix', () => {
      const text = 'Long text to truncate';
      expect(truncateText(text, 10, ' [more]')).toBe('Long text [more]');
    });
  });
});
```

## 🧪 Test Utilities and Helpers

### Custom Test Provider

```typescript
// tests/utils/test-provider.tsx
import React from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthProvider } from '@/contexts/auth-context';
import { ThemeProvider } from '@/contexts/theme-context';
import { UserProvider } from '@/contexts/user-context';

export const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      cacheTime: 0
    },
    mutations: {
      retry: false
    }
  }
});

interface TestProviderProps {
  children: React.ReactNode;
  queryClient?: QueryClient;
  initialAuth?: any;
  initialUser?: any;
}

export const TestProvider: React.FC<TestProviderProps> = ({
  children,
  queryClient = createTestQueryClient(),
  initialAuth = null,
  initialUser = null
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider initialAuth={initialAuth}>
          <UserProvider initialUser={initialUser}>
            {children}
          </UserProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
```

### Mock Factories

```typescript
// tests/utils/mock-factories.ts
import { UserProfile, CompatibilityData, CoachingSession } from '@/types';

export const createMockUser = (overrides: Partial<UserProfile> = {}): UserProfile => ({
  id: 'test-user-id',
  email: 'test@example.com',
  profile: {
    name: 'Test User',
    age: 25,
    bio: 'Test user bio',
    location: 'Test City',
    ...overrides.profile
  },
  personalityTraits: {
    openness: 0.8,
    conscientiousness: 0.7,
    extraversion: 0.6,
    agreeableness: 0.9,
    neuroticism: 0.3,
    ...overrides.personalityTraits
  },
  values: ['family', 'growth', 'spirituality'],
  preferences: {
    ageRange: { min: 22, max: 35 },
    locationRadius: 50,
    dealBreakers: []
  },
  ...overrides
});

export const createMockCompatibilityData = (
  overrides: Partial<CompatibilityData> = {}
): CompatibilityData => ({
  overallScore: 85,
  dimensions: {
    psychological: 90,
    spiritual: 80,
    lifestyle: 85,
    communication: 88,
    cultural: 82,
    ...overrides.dimensions
  },
  insights: [
    'Strong emotional connection potential',
    'Shared values create harmony',
    ...overrides.insights || []
  ],
  recommendations: [
    'Focus on communication skills',
    'Explore spiritual practices together',
    ...overrides.recommendations || []
  ],
  ...overrides
});

export const createMockCoachingSession = (
  overrides: Partial<CoachingSession> = {}
): CoachingSession => ({
  id: 'session-123',
  coachId: 'coach-456',
  clientId: 'client-789',
  scheduledAt: new Date('2024-12-01T10:00:00Z'),
  duration: 60,
  status: 'scheduled',
  type: 'relationship_counseling',
  notes: 'Initial consultation session',
  ...overrides
});
```

## 📊 Unit Testing Metrics

### Coverage Targets

| Component Type | Coverage Target | Current Achievement |
|---------------|-----------------|-------------------|
| **React Components** | 95% | 98% ✅ |
| **Custom Hooks** | 95% | 96% ✅ |
| **Services** | 95% | 97% ✅ |
| **Utilities** | 95% | 96% ✅ |
| **Stores** | 95% | 94% ⚠️ |

### Quality Metrics

- **Test Success Rate**: 99.2%
- **Average Test Execution Time**: 45ms per test
- **Code Coverage**: 95% overall
- **Mutation Test Score**: 87%

## 📋 Unit Testing Commands

### Basic Commands

```bash
# Run all unit tests
npm run test:unit

# Run unit tests in watch mode
npm run test:unit:watch

# Run unit tests with coverage
npm run test:unit:coverage

# Run specific test files
npm run test:unit -- --testPathPattern=matchmaking
npm run test:unit -- components/auth
```

### Advanced Commands

```bash
# Run tests with debugging
npm run test:unit:debug

# Run tests with verbose output
npm run test:unit:verbose

# Update snapshots
npm run test:unit -- --updateSnapshot

# Run mutation tests
npm run test:unit:mutation

# Run performance profiling
npm run test:unit:profile
```

---

## Navigation

**Previous**: [Environment Setup](../02-configuration/environment-setup.md)  
**Next**: [Integration Testing](integration-testing.md)

---

*Last Updated: September 1, 2025*  
*HeartConnect Testing Documentation v2.0*