import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PersonalAnalysisDisplay from '../../src/components/personal/PersonalAnalysisDisplay';
import * as database from '../../src/lib/database';
import type { 
  IndividualUserProfile,
  IndividualSpiritualSummary,
  IndividualReadinessIndicators,
  IndividualSpiritualInsights
} from '../../src/types/database';

// Mock the database module
jest.mock('../../src/lib/database', () => ({
  getUserSpiritualInsights: jest.fn(),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  BarChart3: () => <div data-testid="bar-chart-icon">BarChart3</div>,
  Star: () => <div data-testid="star-icon">Star</div>,
  Target: () => <div data-testid="target-icon">Target</div>,
  Heart: () => <div data-testid="heart-icon">Heart</div>,
  TrendingUp: () => <div data-testid="trending-up-icon">TrendingUp</div>,
  CheckCircle: () => <div data-testid="check-circle-icon">CheckCircle</div>,
  AlertCircle: () => <div data-testid="alert-circle-icon">AlertCircle</div>,
  Clock: () => <div data-testid="clock-icon">Clock</div>,
  Shield: () => <div data-testid="shield-icon">Shield</div>,
  Eye: () => <div data-testid="eye-icon">Eye</div>,
  EyeOff: () => <div data-testid="eye-off-icon">EyeOff</div>,
  Download: () => <div data-testid="download-icon">Download</div>,
  Share: () => <div data-testid="share-icon">Share</div>,
  Loader: () => <div data-testid="loader-icon">Loader</div>,
  ArrowRight: () => <div data-testid="arrow-right-icon">ArrowRight</div>,
  Users: () => <div data-testid="users-icon">Users</div>,
  Brain: () => <div data-testid="brain-icon">Brain</div>,
  Zap: () => <div data-testid="zap-icon">Zap</div>,
  Sparkles: () => <div data-testid="sparkles-icon">Sparkles</div>,
}));

describe('PersonalAnalysisDisplay', () => {
  const mockUserId = 'user-123';

  const mockProfile: IndividualUserProfile = {
    id: 'profile-123',
    user_id: mockUserId,
    profile_completeness_score: 85,
    psychological_assessment_completed: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  const mockSpiritualSummary: IndividualSpiritualSummary = {
    id: 'summary-123',
    user_id: mockUserId,
    total_insights: 4,
    has_palmistry: true,
    has_astrology: true,
    has_numerology: true,
    has_handwriting: true,
    avg_confidence: 0.92,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  const mockReadinessIndicators: IndividualReadinessIndicators = {
    id: 'readiness-123',
    user_id: mockUserId,
    overall_readiness_score: 8.5,
    emotional_healing_score: 8.2,
    communication_skills_score: 9.1,
    self_awareness_score: 8.8,
    trust_building_ability: 7.9,
    life_stability_score: 8.7,
    intimacy_readiness_score: 8.3,
    attachment_style: 'secure',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  const mockSpiritualInsights: IndividualSpiritualInsights[] = [
    {
      id: 'insight-1',
      user_id: mockUserId,
      insight_type: 'palmistry',
      analysis_summary: 'Strong leadership qualities with natural empathy. Heart line indicates deep capacity for love and emotional connection.',
      personality_insights: {
        leadership_style: 'collaborative',
        emotional_depth: 'high',
        communication_preference: 'direct_but_caring',
      },
      relationship_insights: {
        compatibility_traits: 'seeks_deep_connection',
        conflict_resolution: 'collaborative',
        emotional_expression: 'open_and_honest',
      },
      analysis_confidence_score: 0.94,
      sharing_level: 'anonymous_analysis_only',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 'insight-2',
      user_id: mockUserId,
      insight_type: 'astrology',
      analysis_summary: 'Leo sun with Cancer moon creates a warm, nurturing personality with natural charisma and protective instincts.',
      personality_insights: {
        sun_sign_traits: 'confident_generous_creative',
        moon_sign_traits: 'nurturing_intuitive_protective',
        rising_influence: 'magnetic_presence',
      },
      relationship_insights: {
        love_language: 'words_of_affirmation_quality_time',
        partnership_style: 'devoted_and_supportive',
        growth_areas: 'managing_expectations',
      },
      analysis_confidence_score: 0.89,
      sharing_level: 'limited_sharing',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    (database.getUserSpiritualInsights as jest.Mock).mockResolvedValue(mockSpiritualInsights);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Rendering', () => {
    it('renders the main component with header and navigation', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Personal Analysis')).toBeInTheDocument();
        expect(screen.getByText('Comprehensive view of your psychological and spiritual analysis results')).toBeInTheDocument();
        expect(screen.getByText('Private & Secure')).toBeInTheDocument();
      });
    });

    it('shows loading state initially', () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={null}
          spiritualSummary={null}
          readinessIndicators={null}
        />
      );

      expect(screen.getByText('Loading analysis data...')).toBeInTheDocument();
      expect(screen.getByTestId('loader-icon')).toBeInTheDocument();
    });

    it('displays tab navigation', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Overview')).toBeInTheDocument();
        expect(screen.getByText('Assessment Results')).toBeInTheDocument();
        expect(screen.getByText('Spiritual Insights')).toBeInTheDocument();
      });
    });
  });

  describe('Overview Tab', () => {
    it('displays analysis summary cards', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        // Profile completeness card
        expect(screen.getByText('Profile Complete')).toBeInTheDocument();
        expect(screen.getByText('85%')).toBeInTheDocument();

        // Assessment card
        expect(screen.getByText('Assessment')).toBeInTheDocument();
        expect(screen.getByText('Complete')).toBeInTheDocument();

        // Spiritual insights card
        expect(screen.getByText('Spiritual Insights')).toBeInTheDocument();
        expect(screen.getByText('4/4')).toBeInTheDocument();

        // Readiness card
        expect(screen.getByText('Readiness')).toBeInTheDocument();
        expect(screen.getByText('85%')).toBeInTheDocument(); // 8.5 * 10 = 85%
      });
    });

    it('displays readiness indicators breakdown', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Relationship Readiness Analysis')).toBeInTheDocument();
        expect(screen.getByText('Emotional Healing')).toBeInTheDocument();
        expect(screen.getByText('Communication')).toBeInTheDocument();
        expect(screen.getByText('Self Awareness')).toBeInTheDocument();
        expect(screen.getByText('Trust Building')).toBeInTheDocument();
        expect(screen.getByText('Life Stability')).toBeInTheDocument();
        expect(screen.getByText('Intimacy Readiness')).toBeInTheDocument();
      });
    });

    it('shows attachment style when available', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Attachment Style:')).toBeInTheDocument();
        expect(screen.getByText('Secure')).toBeInTheDocument();
      });
    });

    it('displays spiritual insights overview', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Spiritual Insights Overview')).toBeInTheDocument();
        expect(screen.getByText('Palmistry')).toBeInTheDocument();
        expect(screen.getByText('Astrology')).toBeInTheDocument();
        expect(screen.getByText('Numerology')).toBeInTheDocument();
        expect(screen.getByText('Handwriting')).toBeInTheDocument();
        expect(screen.getByText('Average Confidence Score:')).toBeInTheDocument();
        expect(screen.getByText('92%')).toBeInTheDocument();
      });
    });

    it('handles missing readiness indicators', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={null}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('N/A')).toBeInTheDocument(); // Should show N/A for readiness score
      });
    });

    it('handles incomplete profile data', async () => {
      const incompleteProfile = { ...mockProfile, profile_completeness_score: 0 };

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={incompleteProfile}
          spiritualSummary={null}
          readinessIndicators={null}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('0%')).toBeInTheDocument();
        expect(screen.getByText('0/4')).toBeInTheDocument();
      });
    });
  });

  describe('Assessment Results Tab', () => {
    it('shows completed assessment status', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const assessmentTab = screen.getByText('Assessment Results');
        user.click(assessmentTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Assessment Complete')).toBeInTheDocument();
        expect(screen.getByText('Your psychological assessment results will be displayed here when analysis is complete.')).toBeInTheDocument();
      });
    });

    it('shows pending assessment status', async () => {
      const user = userEvent.setup();
      const incompleteProfile = { ...mockProfile, psychological_assessment_completed: false };

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={incompleteProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const assessmentTab = screen.getByText('Assessment Results');
        user.click(assessmentTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Assessment Pending')).toBeInTheDocument();
        expect(screen.getByText('Complete the 76-question psychological assessment to see your detailed analysis.')).toBeInTheDocument();
        expect(screen.getByText('Start Assessment')).toBeInTheDocument();
      });
    });
  });

  describe('Spiritual Insights Tab', () => {
    it('displays spiritual insights when available', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const spiritualTab = screen.getByText('Spiritual Insights');
        user.click(spiritualTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Palmistry Analysis')).toBeInTheDocument();
        expect(screen.getByText('Astrology Analysis')).toBeInTheDocument();
        expect(screen.getByText('Confidence: 94%')).toBeInTheDocument();
        expect(screen.getByText('Confidence: 89%')).toBeInTheDocument();
      });
    });

    it('shows analysis summaries', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const spiritualTab = screen.getByText('Spiritual Insights');
        user.click(spiritualTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Strong leadership qualities with natural empathy. Heart line indicates deep capacity for love and emotional connection.')).toBeInTheDocument();
        expect(screen.getByText('Leo sun with Cancer moon creates a warm, nurturing personality with natural charisma and protective instincts.')).toBeInTheDocument();
      });
    });

    it('displays personality insights', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const spiritualTab = screen.getByText('Spiritual Insights');
        user.click(spiritualTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Personality Insights')).toBeInTheDocument();
        expect(screen.getByText('Leadership style:')).toBeInTheDocument();
        expect(screen.getByText('collaborative')).toBeInTheDocument();
        expect(screen.getByText('Sun sign traits:')).toBeInTheDocument();
        expect(screen.getByText('confident_generous_creative')).toBeInTheDocument();
      });
    });

    it('displays relationship insights', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const spiritualTab = screen.getByText('Spiritual Insights');
        user.click(spiritualTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Relationship Insights')).toBeInTheDocument();
        expect(screen.getByText('Compatibility traits:')).toBeInTheDocument();
        expect(screen.getByText('seeks_deep_connection')).toBeInTheDocument();
        expect(screen.getByText('Love language:')).toBeInTheDocument();
        expect(screen.getByText('words_of_affirmation_quality_time')).toBeInTheDocument();
      });
    });

    it('shows sharing level indicators', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const spiritualTab = screen.getByText('Spiritual Insights');
        user.click(spiritualTab);
      });

      await waitFor(() => {
        expect(screen.getByText('anonymous analysis only')).toBeInTheDocument();
        expect(screen.getByText('limited sharing')).toBeInTheDocument();
      });
    });

    it('shows empty state when no insights available', async () => {
      const user = userEvent.setup();
      (database.getUserSpiritualInsights as jest.Mock).mockResolvedValue([]);

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const spiritualTab = screen.getByText('Spiritual Insights');
        user.click(spiritualTab);
      });

      await waitFor(() => {
        expect(screen.getByText('No Spiritual Insights Yet')).toBeInTheDocument();
        expect(screen.getByText('Complete your spiritual analyses to see detailed insights here.')).toBeInTheDocument();
        expect(screen.getByText('Start Spiritual Analysis')).toBeInTheDocument();
      });
    });
  });

  describe('Score Calculation and Display', () => {
    it('calculates readiness scores correctly', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        // Overall readiness: 8.5 * 10 = 85%
        expect(screen.getByText('85%')).toBeInTheDocument();
        
        // Individual scores: values * 10 and rounded
        expect(screen.getByText('82/10')).toBeInTheDocument(); // emotional_healing_score
        expect(screen.getByText('91/10')).toBeInTheDocument(); // communication_skills_score
        expect(screen.getByText('88/10')).toBeInTheDocument(); // self_awareness_score
        expect(screen.getByText('79/10')).toBeInTheDocument(); // trust_building_ability
        expect(screen.getByText('87/10')).toBeInTheDocument(); // life_stability_score
        expect(screen.getByText('83/10')).toBeInTheDocument(); // intimacy_readiness_score
      });
    });

    it('applies correct color coding for readiness scores', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        // High scores (8+) should have green styling
        const highScoreElements = screen.getAllByText('91/10');
        expect(highScoreElements[0].parentElement).toHaveClass('text-green-600', 'bg-green-100');
        
        // Medium scores (6-7.9) should have yellow/orange styling
        const mediumScoreElements = screen.getAllByText('79/10');
        expect(mediumScoreElements[0].parentElement).toHaveClass('text-orange-600', 'bg-orange-100');
      });
    });

    it('handles confidence score formatting', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        // Average confidence should be 92% (0.92 * 100)
        expect(screen.getByText('92%')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('displays error state when data loading fails', async () => {
      (database.getUserSpiritualInsights as jest.Mock).mockRejectedValue(
        new Error('Failed to load data')
      );

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Unable to Load Analysis')).toBeInTheDocument();
        expect(screen.getByText('Failed to load analysis data. Please try again.')).toBeInTheDocument();
        expect(screen.getByText('Try Again')).toBeInTheDocument();
      });
    });

    it('handles retry functionality', async () => {
      const user = userEvent.setup();
      
      (database.getUserSpiritualInsights as jest.Mock)
        .mockRejectedValueOnce(new Error('Failed to load data'))
        .mockResolvedValueOnce(mockSpiritualInsights);

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Unable to Load Analysis')).toBeInTheDocument();
      });

      const retryButton = screen.getByText('Try Again');
      await user.click(retryButton);

      await waitFor(() => {
        expect(screen.getByText('Personal Analysis')).toBeInTheDocument();
        expect(screen.queryByText('Unable to Load Analysis')).not.toBeInTheDocument();
      });
    });
  });

  describe('Navigation and Interaction', () => {
    it('navigates between tabs correctly', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Overview')).toBeInTheDocument();
      });

      // Navigate to assessment tab
      const assessmentTab = screen.getByText('Assessment Results');
      await user.click(assessmentTab);

      await waitFor(() => {
        expect(screen.getByText('Assessment Complete')).toBeInTheDocument();
      });

      // Navigate to spiritual insights tab
      const spiritualTab = screen.getByText('Spiritual Insights');
      await user.click(spiritualTab);

      await waitFor(() => {
        expect(screen.getByText('Palmistry Analysis')).toBeInTheDocument();
      });

      // Navigate back to overview
      const overviewTab = screen.getByText('Overview');
      await user.click(overviewTab);

      await waitFor(() => {
        expect(screen.getByText('Profile Complete')).toBeInTheDocument();
      });
    });

    it('opens external links correctly', async () => {
      const user = userEvent.setup();
      const windowOpenSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

      (database.getUserSpiritualInsights as jest.Mock).mockResolvedValue([]);

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={{ ...mockProfile, psychological_assessment_completed: false }}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      // Test spiritual analysis link
      const spiritualTab = screen.getByText('Spiritual Insights');
      await user.click(spiritualTab);

      await waitFor(() => {
        const startButton = screen.getByText('Start Spiritual Analysis');
        user.click(startButton);
      });

      expect(windowOpenSpy).toHaveBeenCalledWith('/spiritual-data', '_blank');

      // Test assessment link
      const assessmentTab = screen.getByText('Assessment Results');
      await user.click(assessmentTab);

      await waitFor(() => {
        const assessmentButton = screen.getByText('Start Assessment');
        user.click(assessmentButton);
      });

      expect(windowOpenSpy).toHaveBeenCalledWith('/assessment', '_blank');

      windowOpenSpy.mockRestore();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes and roles', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        // Check for proper heading structure
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Personal Analysis');
        
        // Check for tab structure
        const overviewTab = screen.getByText('Overview');
        expect(overviewTab).toHaveAttribute('type', 'button');
      });
    });

    it('supports keyboard navigation between tabs', async () => {
      const user = userEvent.setup();

      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        const overviewTab = screen.getByText('Overview');
        overviewTab.focus();
        expect(document.activeElement).toBe(overviewTab);
      });

      // Navigate with keyboard
      await user.tab();
      const assessmentTab = screen.getByText('Assessment Results');
      expect(document.activeElement).toBe(assessmentTab);
    });

    it('provides proper semantic structure', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        // Check for proper list structures
        const progressBars = screen.getAllByRole('progressbar', { hidden: true });
        expect(progressBars.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Data Integration', () => {
    it('loads spiritual insights from database', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(database.getUserSpiritualInsights).toHaveBeenCalledWith(mockUserId);
      });
    });

    it('handles null prop values gracefully', async () => {
      render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={null}
          spiritualSummary={null}
          readinessIndicators={null}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Personal Analysis')).toBeInTheDocument();
        // Should still render without crashing
      });
    });

    it('updates when props change', async () => {
      const { rerender } = render(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={null}
          spiritualSummary={null}
          readinessIndicators={null}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('0%')).toBeInTheDocument();
      });

      // Update props
      rerender(
        <PersonalAnalysisDisplay
          userId={mockUserId}
          profile={mockProfile}
          spiritualSummary={mockSpiritualSummary}
          readinessIndicators={mockReadinessIndicators}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('85%')).toBeInTheDocument();
      });
    });
  });
});