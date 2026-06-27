# Writing Tests

## ✍️ Test Development Guidelines

This guide provides comprehensive instructions for writing effective, maintainable, and reliable tests for the HeartConnect platform. From basic test structure to advanced testing patterns and best practices.

## 🎯 Test Writing Philosophy

### Core Principles

1. **Test Behavior, Not Implementation** - Focus on what the code should do, not how it does it
2. **Clear and Descriptive** - Tests should read like specifications
3. **Independent and Isolated** - Each test should be able to run independently
4. **Fast and Reliable** - Tests should execute quickly and consistently
5. **Maintainable** - Easy to understand, modify, and extend

### Test Structure Pattern

```typescript
// AAA Pattern: Arrange, Act, Assert
describe('Feature or Component Name', () => {
  it('should do something specific when condition is met', () => {
    // Arrange - Set up test data and environment
    const testData = createTestData();
    const mockDependency = createMockDependency();
    
    // Act - Execute the behavior being tested
    const result = executeFunction(testData, mockDependency);
    
    // Assert - Verify the expected outcome
    expect(result).toEqual(expectedResult);
  });
});
```

## 🧪 Writing Unit Tests

### Component Testing Guidelines

```typescript
// tests/unit/components/matchmaking/CompatibilityResults.test.tsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CompatibilityResults } from '@/components/matchmaking/CompatibilityResults';
import { TestProvider } from '@tests/utils/test-provider';

describe('CompatibilityResults Component', () => {
  // Test data setup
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

  // Helper function for consistent rendering
  const renderComponent = (props = {}) => {
    const defaultProps = {
      compatibilityData: mockCompatibilityData,
      isLoading: false,
      onPrivacyToggle: jest.fn(),
      onShareResults: jest.fn(),
    };

    return render(
      <TestProvider>
        <CompatibilityResults {...defaultProps} {...props} />
      </TestProvider>
    );
  };

  describe('Rendering', () => {
    it('should render overall compatibility score', () => {
      renderComponent();
      
      const scoreElement = screen.getByTestId('overall-score');
      expect(scoreElement).toHaveTextContent('85%');
      expect(scoreElement).toHaveAttribute('aria-label', 'Overall compatibility score: 85 percent');
    });

    it('should render all dimension scores with proper formatting', () => {
      renderComponent();
      
      const dimensions = Object.entries(mockCompatibilityData.dimensions);
      
      dimensions.forEach(([dimension, score]) => {
        const dimensionElement = screen.getByTestId(`${dimension}-score`);
        expect(dimensionElement).toHaveTextContent(`${score}%`);
        expect(dimensionElement).toBeVisible();
      });
    });

    it('should display insights as an accessible list', () => {
      renderComponent();
      
      const insightsList = screen.getByRole('list', { name: /compatibility insights/i });
      expect(insightsList).toBeVisible();
      
      mockCompatibilityData.insights.forEach(insight => {
        expect(screen.getByText(insight)).toBeInTheDocument();
      });
    });
  });

  describe('Loading State', () => {
    it('should show loading spinner when isLoading is true', () => {
      renderComponent({ isLoading: true });
      
      expect(screen.getByTestId('loading-spinner')).toBeVisible();
      expect(screen.getByRole('status')).toHaveAccessibleName('Loading compatibility results');
      
      // Should not show content while loading
      expect(screen.queryByTestId('overall-score')).not.toBeInTheDocument();
    });

    it('should hide loading state when data is loaded', async () => {
      const { rerender } = renderComponent({ isLoading: true });
      
      expect(screen.getByTestId('loading-spinner')).toBeVisible();
      
      rerender(
        <TestProvider>
          <CompatibilityResults 
            compatibilityData={mockCompatibilityData}
            isLoading={false}
          />
        </TestProvider>
      );
      
      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
      });
      
      expect(screen.getByTestId('overall-score')).toBeVisible();
    });
  });

  describe('User Interactions', () => {
    it('should handle dimension expansion correctly', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      const expandButton = screen.getByRole('button', { name: /expand dimensions/i });
      expect(expandButton).toHaveAttribute('aria-expanded', 'false');
      
      await user.click(expandButton);
      
      await waitFor(() => {
        expect(expandButton).toHaveAttribute('aria-expanded', 'true');
      });
      
      const detailsSection = screen.getByTestId('dimensions-details');
      expect(detailsSection).toBeVisible();
    });

    it('should call onPrivacyToggle when privacy setting changes', async () => {
      const user = userEvent.setup();
      const mockOnPrivacyToggle = jest.fn();
      
      renderComponent({ onPrivacyToggle: mockOnPrivacyToggle });
      
      const privacyToggle = screen.getByRole('button', { name: /toggle privacy/i });
      await user.click(privacyToggle);
      
      expect(mockOnPrivacyToggle).toHaveBeenCalledTimes(1);
      expect(mockOnPrivacyToggle).toHaveBeenCalledWith(expect.any(Object));
    });

    it('should handle share results functionality', async () => {
      const user = userEvent.setup();
      const mockOnShareResults = jest.fn();
      
      renderComponent({ onShareResults: mockOnShareResults });
      
      const shareButton = screen.getByRole('button', { name: /share results/i });
      await user.click(shareButton);
      
      expect(mockOnShareResults).toHaveBeenCalledWith({
        compatibilityData: mockCompatibilityData,
        shareOptions: expect.objectContaining({
          includeInsights: true,
          includeRecommendations: true
        })
      });
    });
  });

  describe('Error Handling', () => {
    it('should display error state when compatibility data is null', () => {
      renderComponent({ compatibilityData: null });
      
      const errorMessage = screen.getByRole('alert');
      expect(errorMessage).toHaveTextContent('Unable to load compatibility results');
      expect(errorMessage).toHaveAttribute('aria-live', 'polite');
    });

    it('should handle invalid score values gracefully', () => {
      const invalidData = {
        ...mockCompatibilityData,
        overallScore: -1,
        dimensions: { ...mockCompatibilityData.dimensions, psychological: 150 }
      };
      
      renderComponent({ compatibilityData: invalidData });
      
      const fallbackMessage = screen.getByTestId('invalid-data-fallback');
      expect(fallbackMessage).toBeVisible();
      expect(fallbackMessage).toHaveTextContent('Data validation error');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      renderComponent();
      
      // Main container should have appropriate role
      const resultsContainer = screen.getByRole('region', { name: /compatibility results/i });
      expect(resultsContainer).toBeVisible();
      
      // Score should have progress bar role
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '85');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('should be keyboard navigable', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      // Tab through interactive elements
      await user.tab();
      expect(screen.getByRole('button', { name: /expand dimensions/i })).toHaveFocus();
      
      await user.tab();
      expect(screen.getByRole('button', { name: /toggle privacy/i })).toHaveFocus();
      
      await user.tab();
      expect(screen.getByRole('button', { name: /share results/i })).toHaveFocus();
    });

    it('should support screen reader announcements', async () => {
      const user = userEvent.setup();
      renderComponent();
      
      const expandButton = screen.getByRole('button', { name: /expand dimensions/i });
      await user.click(expandButton);
      
      // Screen reader announcement region should be updated
      const announcement = screen.getByRole('status');
      expect(announcement).toHaveTextContent('Dimension details expanded');
    });
  });

  describe('Custom Matchers Usage', () => {
    it('should have valid compatibility score range', () => {
      renderComponent();
      
      expect(mockCompatibilityData).toHaveCompatibilityScore({ min: 0, max: 100 });
    });

    it('should be privacy compliant', () => {
      renderComponent();
      
      expect(mockCompatibilityData).toBePrivacyCompliant();
    });

    it('should have spiritual analysis when present', () => {
      const dataWithSpiritual = {
        ...mockCompatibilityData,
        spiritualAnalysis: {
          astrology: { score: 85 },
          numerology: { score: 78 }
        }
      };
      
      renderComponent({ compatibilityData: dataWithSpiritual });
      
      expect(dataWithSpiritual).toHaveSpiritualAnalysis(['astrology', 'numerology']);
    });
  });
});
```

### Service Layer Testing

```typescript
// tests/unit/services/matchmaking/compatibility-engine.test.ts
import { CompatibilityEngine } from '@/services/matchmaking/compatibility-engine';
import { UserProfile } from '@/types/user';
import { TestDataFactory } from '@tests/utils/test-data-factory';

describe('CompatibilityEngine Service', () => {
  let engine: CompatibilityEngine;
  let testDataFactory: TestDataFactory;

  beforeEach(() => {
    engine = new CompatibilityEngine();
    testDataFactory = new TestDataFactory();
  });

  describe('calculateCompatibility', () => {
    it('should calculate compatibility between two compatible users', () => {
      // Arrange
      const user1 = testDataFactory.createUser({
        personalityTraits: {
          openness: 0.8,
          conscientiousness: 0.7,
          extraversion: 0.6,
          agreeableness: 0.9,
          neuroticism: 0.3
        },
        values: ['family', 'spirituality', 'growth'],
        lifestyle: { workLifeBalance: 'balanced', socialActivity: 'moderate' }
      });

      const user2 = testDataFactory.createUser({
        personalityTraits: {
          openness: 0.7,
          conscientiousness: 0.8,
          extraversion: 0.5,
          agreeableness: 0.8,
          neuroticism: 0.4
        },
        values: ['family', 'career', 'spirituality'],
        lifestyle: { workLifeBalance: 'balanced', socialActivity: 'moderate' }
      });

      // Act
      const result = engine.calculateCompatibility(user1, user2);

      // Assert
      expect(result).toMatchObject({
        overallScore: expect.any(Number),
        dimensions: {
          psychological: expect.any(Number),
          spiritual: expect.any(Number),
          lifestyle: expect.any(Number),
          communication: expect.any(Number),
          cultural: expect.any(Number)
        },
        insights: expect.arrayContaining([expect.any(String)]),
        recommendations: expect.arrayContaining([expect.any(String)]),
        confidenceLevel: expect.any(Number)
      });

      // Validate score ranges
      expect(result.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.overallScore).toBeLessThanOrEqual(100);

      // Validate all dimensions are present and within range
      Object.values(result.dimensions).forEach(score => {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });

      // Validate insights and recommendations are meaningful
      expect(result.insights.length).toBeGreaterThan(0);
      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.confidenceLevel).toBeGreaterThan(0.5);
    });

    it('should handle users with missing data gracefully', () => {
      const incompleteUser1 = testDataFactory.createUser({
        personalityTraits: {
          openness: 0.8,
          conscientiousness: 0.7
          // Missing other traits
        }
      });

      const completeUser2 = testDataFactory.createUser({
        personalityTraits: {
          openness: 0.7,
          conscientiousness: 0.8,
          extraversion: 0.5,
          agreeableness: 0.8,
          neuroticism: 0.4
        }
      });

      const result = engine.calculateCompatibility(incompleteUser1, completeUser2);

      expect(result.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.confidenceLevel).toBeLessThan(0.8); // Lower confidence due to missing data
      expect(result.insights).toContain('Limited data available for comprehensive analysis');
    });

    it('should produce symmetric results for user pair order', () => {
      const user1 = testDataFactory.createUser();
      const user2 = testDataFactory.createUser();

      const result1 = engine.calculateCompatibility(user1, user2);
      const result2 = engine.calculateCompatibility(user2, user1);

      expect(result1.overallScore).toBe(result2.overallScore);
      expect(result1.dimensions.psychological).toBe(result2.dimensions.psychological);
      expect(result1.dimensions.spiritual).toBe(result2.dimensions.spiritual);
    });

    it('should identify highly compatible users correctly', () => {
      const similarUser1 = testDataFactory.createUser({
        personalityTraits: {
          openness: 0.8,
          conscientiousness: 0.7,
          extraversion: 0.6,
          agreeableness: 0.9,
          neuroticism: 0.2
        },
        values: ['family', 'spirituality', 'personal_growth'],
        spiritualProfile: {
          religiousAffiliation: 'hindu',
          spiritualPractices: ['meditation', 'yoga'],
          beliefStrength: 0.9
        }
      });

      const similarUser2 = testDataFactory.createUser({
        personalityTraits: {
          openness: 0.75,
          conscientiousness: 0.75,
          extraversion: 0.65,
          agreeableness: 0.85,
          neuroticism: 0.25
        },
        values: ['family', 'spirituality', 'personal_growth'],
        spiritualProfile: {
          religiousAffiliation: 'hindu',
          spiritualPractices: ['meditation', 'yoga'],
          beliefStrength: 0.85
        }
      });

      const result = engine.calculateCompatibility(similarUser1, similarUser2);

      expect(result.overallScore).toBeGreaterThan(80);
      expect(result.dimensions.spiritual).toBeGreaterThan(85);
      expect(result.insights).toContain('Excellent spiritual alignment');
      expect(result.confidenceLevel).toBeGreaterThan(0.9);
    });
  });

  describe('calculatePsychologicalCompatibility', () => {
    it('should calculate Big Five personality compatibility accurately', () => {
      const traits1 = {
        openness: 0.8,
        conscientiousness: 0.7,
        extraversion: 0.6,
        agreeableness: 0.9,
        neuroticism: 0.3
      };

      const traits2 = {
        openness: 0.7,
        conscientiousness: 0.8,
        extraversion: 0.5,
        agreeableness: 0.8,
        neuroticism: 0.4
      };

      const compatibility = engine.calculatePsychologicalCompatibility(traits1, traits2);

      expect(compatibility).toBeGreaterThan(70);
      expect(compatibility).toBeLessThanOrEqual(100);
    });

    it('should weight neuroticism appropriately', () => {
      const lowNeuroticismPair = {
        user1: { neuroticism: 0.2, openness: 0.8, conscientiousness: 0.7, extraversion: 0.6, agreeableness: 0.9 },
        user2: { neuroticism: 0.3, openness: 0.7, conscientiousness: 0.8, extraversion: 0.5, agreeableness: 0.8 }
      };

      const highNeuroticismPair = {
        user1: { neuroticism: 0.8, openness: 0.8, conscientiousness: 0.7, extraversion: 0.6, agreeableness: 0.9 },
        user2: { neuroticism: 0.9, openness: 0.7, conscientiousness: 0.8, extraversion: 0.5, agreeableness: 0.8 }
      };

      const lowNeuroticismScore = engine.calculatePsychologicalCompatibility(
        lowNeuroticismPair.user1, 
        lowNeuroticismPair.user2
      );

      const highNeuroticismScore = engine.calculatePsychologicalCompatibility(
        highNeuroticismPair.user1, 
        highNeuroticismPair.user2
      );

      expect(lowNeuroticismScore).toBeGreaterThan(highNeuroticismScore);
    });
  });

  describe('Error Handling', () => {
    it('should handle null or undefined user data', () => {
      expect(() => {
        engine.calculateCompatibility(null as any, testDataFactory.createUser());
      }).toThrow('Invalid user data provided');

      expect(() => {
        engine.calculateCompatibility(testDataFactory.createUser(), undefined as any);
      }).toThrow('Invalid user data provided');
    });

    it('should handle malformed personality traits', () => {
      const userWithInvalidTraits = {
        ...testDataFactory.createUser(),
        personalityTraits: {
          openness: 'high' as any, // Invalid type
          conscientiousness: 1.5,  // Out of range
          extraversion: -0.5       // Out of range
        }
      };

      expect(() => {
        engine.calculateCompatibility(userWithInvalidTraits, testDataFactory.createUser());
      }).toThrow('Invalid personality trait values');
    });
  });

  describe('Performance', () => {
    it('should calculate compatibility within acceptable time', () => {
      const user1 = testDataFactory.createUser();
      const user2 = testDataFactory.createUser();

      const startTime = performance.now();
      const result = engine.calculateCompatibility(user1, user2);
      const endTime = performance.now();

      const executionTime = endTime - startTime;

      expect(executionTime).toBeLessThan(100); // Should complete within 100ms
      expect(result).toBeTruthy();
    });

    it('should handle batch calculations efficiently', () => {
      const users = Array.from({ length: 50 }, () => testDataFactory.createUser());
      const startTime = performance.now();

      const results = users.slice(0, 25).map((user1, index) => 
        engine.calculateCompatibility(user1, users[index + 25])
      );

      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(25);
      expect(executionTime).toBeLessThan(1000); // 25 calculations in under 1 second
      expect(results.every(r => r.overallScore >= 0 && r.overallScore <= 100)).toBe(true);
    });
  });
});
```

## 🔗 Writing Integration Tests

### API Integration Testing

```typescript
// tests/integration/api/matchmaking-integration.test.ts
import request from 'supertest';
import { app } from '@/server/app';
import { TestDatabaseManager } from '@tests/utils/test-database-manager';
import { TestAuthHelper } from '@tests/utils/test-auth-helper';
import { TestDataFactory } from '@tests/utils/test-data-factory';

describe('Matchmaking API Integration', () => {
  let dbManager: TestDatabaseManager;
  let authHelper: TestAuthHelper;
  let dataFactory: TestDataFactory;
  let testUser: any;
  let authToken: string;

  beforeAll(async () => {
    dbManager = new TestDatabaseManager();
    authHelper = new TestAuthHelper();
    dataFactory = new TestDataFactory();
    
    await dbManager.initializeTestDatabase();
  });

  beforeEach(async () => {
    testUser = await dbManager.createTestUser({
      email: `integration-${Date.now()}@test.com`,
      profile: dataFactory.createUserProfile()
    });
    
    authToken = authHelper.generateToken(testUser.id);
  });

  afterEach(async () => {
    await dbManager.cleanupTestData();
  });

  afterAll(async () => {
    await dbManager.closeConnections();
  });

  describe('POST /api/matchmaking/pair-code', () => {
    it('should create pair code with proper validation', async () => {
      const response = await request(app)
        .post('/api/matchmaking/pair-code')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(201);

      // Validate response structure
      expect(response.body).toMatchSchema({
        type: 'object',
        required: ['pairCode', 'expiresAt', 'userId'],
        properties: {
          pairCode: { type: 'string', pattern: '^[A-Z0-9]{6}$' },
          expiresAt: { type: 'string', format: 'date-time' },
          userId: { type: 'string' },
          isActive: { type: 'boolean' }
        }
      });

      // Validate pair code format
      expect(response.body.pairCode).toMatch(/^[A-Z0-9]{6}$/);
      
      // Validate expiration is in the future
      const expirationDate = new Date(response.body.expiresAt);
      expect(expirationDate.getTime()).toBeGreaterThan(Date.now());
      
      // Validate database storage
      const storedPairCode = await dbManager.getPairCode(response.body.pairCode);
      expect(storedPairCode).toMatchObject({
        code: response.body.pairCode,
        userId: testUser.id,
        active: true
      });
    });

    it('should prevent duplicate active pair codes', async () => {
      // Create first pair code
      await request(app)
        .post('/api/matchmaking/pair-code')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(201);

      // Attempt to create second pair code
      const response = await request(app)
        .post('/api/matchmaking/pair-code')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(409);

      expect(response.body).toMatchObject({
        error: 'Active pair code already exists',
        code: 'PAIR_CODE_EXISTS',
        retryAfter: expect.any(String)
      });
    });

    it('should require complete user profile', async () => {
      const incompleteUser = await dbManager.createTestUser({
        email: 'incomplete@test.com',
        profile: { name: 'Incomplete User' } // Missing required fields
      });
      
      const incompleteToken = authHelper.generateToken(incompleteUser.id);

      const response = await request(app)
        .post('/api/matchmaking/pair-code')
        .set('Authorization', `Bearer ${incompleteToken}`)
        .expect(400);

      expect(response.body).toMatchObject({
        error: 'Profile incomplete',
        missingFields: expect.arrayContaining(['age', 'personalityTraits']),
        completionUrl: expect.stringContaining('/profile/complete')
      });
    });

    it('should handle rate limiting correctly', async () => {
      const requests = Array.from({ length: 6 }, (_, i) => 
        request(app)
          .post('/api/matchmaking/pair-code')
          .set('Authorization', `Bearer ${authToken}`)
      );

      const responses = await Promise.all(requests);
      
      const successResponses = responses.filter(r => r.status === 201);
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      
      expect(successResponses.length).toBeLessThan(6);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
      
      // Check rate limit headers
      const rateLimitedResponse = rateLimitedResponses[0];
      expect(rateLimitedResponse.headers).toHaveProperty('x-ratelimit-limit');
      expect(rateLimitedResponse.headers).toHaveProperty('x-ratelimit-remaining');
      expect(rateLimitedResponse.headers).toHaveProperty('retry-after');
    });
  });

  describe('POST /api/matchmaking/compatibility', () => {
    let partnerUser: any;
    let partnerPairCode: string;

    beforeEach(async () => {
      partnerUser = await dbManager.createTestUser({
        email: `partner-${Date.now()}@test.com`,
        profile: dataFactory.createUserProfile()
      });
      
      const partnerToken = authHelper.generateToken(partnerUser.id);
      
      const pairCodeResponse = await request(app)
        .post('/api/matchmaking/pair-code')
        .set('Authorization', `Bearer ${partnerToken}`);
        
      partnerPairCode = pairCodeResponse.body.pairCode;
    });

    it('should calculate and return compatibility results', async () => {
      const response = await request(app)
        .post('/api/matchmaking/compatibility')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ pairCode: partnerPairCode })
        .expect(200);

      // Validate response structure
      expect(response.body).toMatchSchema({
        type: 'object',
        required: ['overallScore', 'dimensions', 'insights', 'recommendations'],
        properties: {
          overallScore: { type: 'number', minimum: 0, maximum: 100 },
          dimensions: {
            type: 'object',
            required: ['psychological', 'spiritual', 'lifestyle', 'communication', 'cultural'],
            properties: {
              psychological: { type: 'number', minimum: 0, maximum: 100 },
              spiritual: { type: 'number', minimum: 0, maximum: 100 },
              lifestyle: { type: 'number', minimum: 0, maximum: 100 },
              communication: { type: 'number', minimum: 0, maximum: 100 },
              cultural: { type: 'number', minimum: 0, maximum: 100 }
            }
          },
          insights: { type: 'array', items: { type: 'string' }, minItems: 1 },
          recommendations: { type: 'array', items: { type: 'string' }, minItems: 1 },
          confidenceLevel: { type: 'number', minimum: 0, maximum: 1 },
          calculatedAt: { type: 'string', format: 'date-time' },
          anonymous: { type: 'boolean' }
        }
      });

      // Validate business logic
      expect(response.body.overallScore).toBeGreaterThanOrEqual(0);
      expect(response.body.overallScore).toBeLessThanOrEqual(100);
      expect(response.body.insights.length).toBeGreaterThan(0);
      expect(response.body.recommendations.length).toBeGreaterThan(0);
      expect(response.body.anonymous).toBe(true); // Privacy-first approach
      
      // Validate database storage
      const storedAnalysis = await dbManager.getCompatibilityAnalysis(testUser.id, partnerUser.id);
      expect(storedAnalysis).toMatchObject({
        overallScore: response.body.overallScore,
        user1Id: testUser.id,
        user2Id: partnerUser.id
      });
    });

    it('should handle expired pair codes', async () => {
      // Create expired pair code
      const expiredPairCode = await dbManager.createPairCode(partnerUser.id, {
        expiresAt: new Date(Date.now() - 1000) // Expired 1 second ago
      });

      const response = await request(app)
        .post('/api/matchmaking/compatibility')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ pairCode: expiredPairCode.code })
        .expect(404);

      expect(response.body).toMatchObject({
        error: 'Pair code has expired or is invalid',
        code: 'PAIR_CODE_EXPIRED',
        suggestion: 'Request a new pair code from your partner'
      });
    });

    it('should prevent self-compatibility calculation', async () => {
      const selfPairCode = await dbManager.createPairCode(testUser.id);

      const response = await request(app)
        .post('/api/matchmaking/compatibility')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ pairCode: selfPairCode.code })
        .expect(400);

      expect(response.body).toMatchObject({
        error: 'Cannot calculate compatibility with yourself',
        code: 'SELF_COMPATIBILITY_NOT_ALLOWED'
      });
    });

    it('should implement proper caching for repeated calculations', async () => {
      // First calculation
      const firstResponse = await request(app)
        .post('/api/matchmaking/compatibility')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ pairCode: partnerPairCode })
        .expect(200);

      // Second calculation (should be cached)
      const secondResponse = await request(app)
        .post('/api/matchmaking/compatibility')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ pairCode: partnerPairCode })
        .expect(200);

      expect(firstResponse.body.overallScore).toBe(secondResponse.body.overallScore);
      expect(secondResponse.headers['x-cache-status']).toBe('HIT');
      
      // Verify only one database record was created
      const analyses = await dbManager.getCompatibilityAnalyses(testUser.id);
      expect(analyses).toHaveLength(1);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle malformed request bodies', async () => {
      const invalidRequests = [
        { pairCode: '' },
        { pairCode: 123 },
        { pairCode: null },
        { pairCode: 'TOO_LONG_CODE' },
        { invalidField: 'value' },
        {}
      ];

      for (const invalidRequest of invalidRequests) {
        const response = await request(app)
          .post('/api/matchmaking/compatibility')
          .set('Authorization', `Bearer ${authToken}`)
          .send(invalidRequest);

        expect([400, 422]).toContain(response.status);
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('validation');
      }
    });

    it('should handle database connection issues gracefully', async () => {
      // Simulate database connection issue
      await dbManager.simulateConnectionIssue();

      const response = await request(app)
        .post('/api/matchmaking/pair-code')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(503);

      expect(response.body).toMatchObject({
        error: 'Service temporarily unavailable',
        code: 'DATABASE_UNAVAILABLE',
        retryAfter: expect.any(String)
      });

      // Restore connection
      await dbManager.restoreConnection();
    });

    it('should handle concurrent requests properly', async () => {
      const concurrentRequests = Array.from({ length: 10 }, () =>
        request(app)
          .post('/api/matchmaking/pair-code')
          .set('Authorization', `Bearer ${authToken}`)
      );

      const responses = await Promise.allSettled(concurrentRequests);
      
      const successful = responses.filter(r => 
        r.status === 'fulfilled' && r.value.status === 201
      ).length;
      
      const rejected = responses.filter(r =>
        r.status === 'fulfilled' && r.value.status === 409
      ).length;

      // Only one should succeed, others should be rejected
      expect(successful).toBe(1);
      expect(rejected).toBe(9);
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle multiple compatibility calculations efficiently', async () => {
      const partners = await Promise.all(
        Array.from({ length: 10 }, async (_, i) => {
          const partner = await dbManager.createTestUser({
            email: `load-test-${i}-${Date.now()}@test.com`,
            profile: dataFactory.createUserProfile()
          });
          
          const token = authHelper.generateToken(partner.id);
          const pairCodeResponse = await request(app)
            .post('/api/matchmaking/pair-code')
            .set('Authorization', `Bearer ${token}`);
            
          return { partner, pairCode: pairCodeResponse.body.pairCode };
        })
      );

      const startTime = performance.now();
      
      const calculationPromises = partners.map(({ pairCode }) =>
        request(app)
          .post('/api/matchmaking/compatibility')
          .set('Authorization', `Bearer ${authToken}`)
          .send({ pairCode })
      );

      const responses = await Promise.all(calculationPromises);
      const endTime = performance.now();
      
      const duration = endTime - startTime;
      const avgResponseTime = duration / responses.length;

      // All requests should succeed
      expect(responses.every(r => r.status === 200)).toBe(true);
      
      // Performance expectations
      expect(avgResponseTime).toBeLessThan(2000); // Average under 2 seconds
      expect(duration).toBeLessThan(15000); // Total under 15 seconds
      
      // Validate all responses
      responses.forEach(response => {
        expect(response.body.overallScore).toBeGreaterThanOrEqual(0);
        expect(response.body.overallScore).toBeLessThanOrEqual(100);
      });
    });
  });
});
```

## 📋 Test Writing Best Practices

### Naming Conventions

```typescript
// Good: Clear, specific, behavior-focused names
describe('UserProfileValidator', () => {
  describe('validateEmail', () => {
    it('should return true for valid email addresses', () => {});
    it('should return false for email addresses without @ symbol', () => {});
    it('should return false for email addresses with multiple @ symbols', () => {});
    it('should handle edge cases like empty strings and null values', () => {});
  });
  
  describe('validateAge', () => {
    it('should accept ages between 18 and 99', () => {});
    it('should reject ages below 18', () => {});
    it('should reject ages above 99', () => {});
    it('should handle non-numeric age values', () => {});
  });
});

// Bad: Vague, implementation-focused names
describe('User stuff', () => {
  it('should work', () => {});
  it('should not break', () => {});
  it('should do the thing', () => {});
});
```

### Test Data Management

```typescript
// tests/utils/test-data-factory.ts
export class TestDataFactory {
  createUser(overrides: Partial<UserProfile> = {}): UserProfile {
    return {
      id: `test-user-${Date.now()}-${Math.random()}`,
      email: `test-${Date.now()}@example.com`,
      profile: this.createUserProfile(overrides.profile),
      personalityTraits: this.createPersonalityTraits(overrides.personalityTraits),
      preferences: this.createUserPreferences(overrides.preferences),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides
    };
  }

  createUserProfile(overrides: Partial<UserProfile['profile']> = {}) {
    return {
      name: `Test User ${Math.floor(Math.random() * 1000)}`,
      age: 25 + Math.floor(Math.random() * 20),
      bio: 'This is a test user profile for automated testing',
      location: 'Test City, Test Country',
      interests: ['yoga', 'meditation', 'reading'],
      ...overrides
    };
  }

  createPersonalityTraits(overrides: Partial<PersonalityTraits> = {}) {
    return {
      openness: 0.5 + Math.random() * 0.5,
      conscientiousness: 0.5 + Math.random() * 0.5,
      extraversion: 0.5 + Math.random() * 0.5,
      agreeableness: 0.5 + Math.random() * 0.5,
      neuroticism: Math.random() * 0.5,
      ...overrides
    };
  }

  // Factory methods for different scenarios
  createCompatibleUserPair(): [UserProfile, UserProfile] {
    const baseTraits = this.createPersonalityTraits();
    
    const user1 = this.createUser({
      personalityTraits: baseTraits,
      values: ['family', 'spirituality', 'growth']
    });
    
    const user2 = this.createUser({
      personalityTraits: {
        ...baseTraits,
        openness: baseTraits.openness + (Math.random() - 0.5) * 0.2
      },
      values: ['family', 'spirituality', 'career']
    });
    
    return [user1, user2];
  }

  createIncompatibleUserPair(): [UserProfile, UserProfile] {
    const user1 = this.createUser({
      personalityTraits: {
        openness: 0.9,
        conscientiousness: 0.8,
        extraversion: 0.8,
        agreeableness: 0.9,
        neuroticism: 0.1
      },
      values: ['spirituality', 'family', 'personal_growth']
    });
    
    const user2 = this.createUser({
      personalityTraits: {
        openness: 0.2,
        conscientiousness: 0.3,
        extraversion: 0.2,
        agreeableness: 0.3,
        neuroticism: 0.8
      },
      values: ['material_success', 'independence']
    });
    
    return [user1, user2];
  }
}
```

### Async Testing Patterns

```typescript
// tests/unit/services/async-operations.test.ts
describe('Async Operations', () => {
  it('should handle promises correctly', async () => {
    // Use async/await for cleaner async testing
    const result = await asyncOperation();
    expect(result).toBe('expected value');
  });

  it('should handle promise rejections', async () => {
    // Test promise rejections with rejects matcher
    await expect(failingAsyncOperation()).rejects.toThrow('Expected error');
    
    // Or use try/catch for more complex error testing
    try {
      await failingAsyncOperation();
      fail('Expected operation to throw');
    } catch (error) {
      expect(error.message).toContain('Expected error');
      expect(error.code).toBe('OPERATION_FAILED');
    }
  });

  it('should handle timeouts appropriately', async () => {
    const timeoutPromise = new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test with custom timeout
    await expect(timeoutPromise).resolves.toBeUndefined();
  }, 2000); // 2 second timeout

  it('should handle concurrent operations', async () => {
    const operations = [
      asyncOperation1(),
      asyncOperation2(),
      asyncOperation3()
    ];
    
    const results = await Promise.all(operations);
    
    expect(results).toHaveLength(3);
    results.forEach(result => {
      expect(result).toBeTruthy();
    });
  });

  it('should handle race conditions', async () => {
    const fastOperation = Promise.resolve('fast');
    const slowOperation = new Promise(resolve => 
      setTimeout(() => resolve('slow'), 100)
    );
    
    const winner = await Promise.race([fastOperation, slowOperation]);
    expect(winner).toBe('fast');
  });
});
```

---

## Navigation

- [← CI/CD Integration](../04-execution/ci-cd-integration.md)
- [→ Best Practices](best-practices.md)
- [→ Test Reports](../06-reports/README.md)
- [↑ Back to Testing Documentation](../README.md)

**Previous**: [CI/CD Integration](../04-execution/ci-cd-integration.md)  
**Next**: [Best Practices](best-practices.md)

---

*Last Updated: September 1, 2025*  
*HeartConnect Testing Documentation v2.0*