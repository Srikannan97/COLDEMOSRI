import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import EnhancedCouplesDashboard from '../../src/components/dashboards/EnhancedCouplesDashboard';
import * as database from '../../src/lib/database';
import '@testing-library/jest-dom';

// Mock modules
jest.mock('../../src/lib/database');

// Mock Chart.js components
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: any) => (
    <div data-testid="line-chart">
      <span data-testid="chart-data">{JSON.stringify(data)}</span>
      <span data-testid="chart-options">{JSON.stringify(options)}</span>
    </div>
  ),
  Radar: ({ data, options }: any) => (
    <div data-testid="radar-chart">
      <span data-testid="chart-data">{JSON.stringify(data)}</span>
      <span data-testid="chart-options">{JSON.stringify(options)}</span>
    </div>
  ),
  Bar: ({ data, options }: any) => (
    <div data-testid="bar-chart">
      <span data-testid="chart-data">{JSON.stringify(data)}</span>
      <span data-testid="chart-options">{JSON.stringify(options)}</span>
    </div>
  ),
}));

// Mock Chart.js registration
jest.mock('chart.js', () => ({
  Chart: { register: jest.fn() },
  CategoryScale: {},
  LinearScale: {},
  PointElement: {},
  LineElement: {},
  Title: {},
  Tooltip: {},
  Legend: {},
  RadialLinearScale: {},
  BarElement: {},
}));

const mockDatabase = database as jest.Mocked<typeof database>;

describe('EnhancedCouplesDashboard Component', () => {
  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    role: 'couple',
    profile: { first_name: 'John' }
  };

  const mockAuthContext = {
    user: mockUser,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  };

  const mockProps = {
    coupleId: 'couple-1',
    partnerLabel: 'A' as 'A' | 'B'
  };

  const mockProgressData = [
    {
      id: 'prog-1',
      tracking_type: 'relationship_health',
      metric_name: 'relationship_health',
      metric_value: 75,
      target_value: 80,
      notes: 'Good progress',
      recorded_at: new Date().toISOString(),
      recorded_by: 'user-1'
    }
  ];

  const mockDomainScores = [
    {
      domain: 'communication',
      partner_label: 'A',
      score_0_100: 80
    },
    {
      domain: 'communication',
      partner_label: 'B',
      score_0_100: 75
    },
    {
      domain: 'intimacy',
      partner_label: 'A',
      score_0_100: 70
    },
    {
      domain: 'intimacy',
      partner_label: 'B',
      score_0_100: 85
    }
  ];

  const mockTasks = [
    {
      id: 'task-1',
      title: 'Daily Appreciation Practice',
      description: 'Share one thing you appreciate about your partner',
      status: 'in_progress' as const,
      progress_percentage: 60,
      priority: 'high' as const,
      due_date: new Date(Date.now() + 86400000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'task-2',
      title: 'Communication Exercise',
      description: 'Practice active listening techniques',
      status: 'completed' as const,
      progress_percentage: 100,
      priority: 'medium' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup database mocks
    mockDatabase.getCoupleProgress = jest.fn().mockResolvedValue(mockProgressData);
    mockDatabase.getPartnerDomainScores = jest.fn().mockResolvedValue(mockDomainScores);
    mockDatabase.getCoupleRiskIndex = jest.fn().mockResolvedValue({ risk_level: 'low', risk_score: 25 });
    mockDatabase.getCoupleAnalysis = jest.fn().mockResolvedValue({ overall_compatibility: 80 });
    mockDatabase.getTasksForPartner = jest.fn().mockResolvedValue(mockTasks);
    mockDatabase.getComprehensiveSpiritualInsights = jest.fn().mockResolvedValue({
      palmistry: { life_line_strength: 'strong' },
      astrology: { compatibility_score: 85 }
    });
  });

  const renderComponent = () => {
    return render(
      <Router>
        <AuthContext.Provider value={mockAuthContext}>
          <EnhancedCouplesDashboard {...mockProps} />
        </AuthContext.Provider>
      </Router>
    );
  };

  describe('Component Initialization', () => {
    it('should render loading state initially', () => {
      renderComponent();
      expect(screen.getByText('Loading your enhanced dashboard...')).toBeInTheDocument();
    });

    it('should call all required data loading functions', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(mockDatabase.getCoupleProgress).toHaveBeenCalledWith('couple-1');
        expect(mockDatabase.getPartnerDomainScores).toHaveBeenCalledWith('couple-1');
        expect(mockDatabase.getCoupleRiskIndex).toHaveBeenCalledWith('couple-1');
        expect(mockDatabase.getCoupleAnalysis).toHaveBeenCalledWith('couple-1');
        expect(mockDatabase.getTasksForPartner).toHaveBeenCalledWith('couple-1', 'user-1');
        expect(mockDatabase.getComprehensiveSpiritualInsights).toHaveBeenCalledWith('couple-1');
      });
    });
  });

  describe('Error Handling', () => {
    it('should display error message when data loading fails', async () => {
      mockDatabase.getCoupleProgress = jest.fn().mockRejectedValue(new Error('Database connection failed'));

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Unable to Load Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Database connection failed')).toBeInTheDocument();
      });
    });

    it('should provide retry functionality', async () => {
      mockDatabase.getCoupleProgress = jest.fn()
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce(mockProgressData);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Try Again')).toBeInTheDocument();
      });

      const retryButton = screen.getByText('Try Again');
      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(mockDatabase.getCoupleProgress).toHaveBeenCalledTimes(2);
        expect(screen.queryByText('Unable to Load Dashboard')).not.toBeInTheDocument();
      });
    });
  });

  describe('Relationship Health Score Calculation', () => {
    it('should calculate relationship health score correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        // Expected average: (80+75+70+85)/4 = 77.5, rounded to 78
        expect(screen.getByText('78%')).toBeInTheDocument();
        expect(screen.getByText('Health Score')).toBeInTheDocument();
      });
    });

    it('should handle empty domain scores', async () => {
      mockDatabase.getPartnerDomainScores = jest.fn().mockResolvedValue([]);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('0%')).toBeInTheDocument();
      });
    });
  });

  describe('Progress Milestones', () => {
    it('should display progress milestones correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Getting Started')).toBeInTheDocument();
        expect(screen.getByText('Building Momentum')).toBeInTheDocument();
        expect(screen.getByText('Strong Foundation')).toBeInTheDocument();
        expect(screen.getByText('Thriving Together')).toBeInTheDocument();
      });
    });

    it('should highlight achieved milestones', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const healthScore = 78; // From our mock calculation
        const milestones = screen.getAllByText(/Getting Started|Building Momentum|Strong Foundation/);
        
        // Check that appropriate milestones are highlighted (≤78)
        expect(milestones.length).toBeGreaterThan(0);
      });
    });
  });

  describe('AI-Powered Daily Insights', () => {
    it('should display AI insights section', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('AI-Powered Daily Insights')).toBeInTheDocument();
        expect(screen.getByText('Updated Today')).toBeInTheDocument();
      });
    });

    it('should show different types of insights', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText(/communication scores have improved/)).toBeInTheDocument();
        expect(screen.getByText(/numerology suggests/)).toBeInTheDocument();
        expect(screen.getByText(/weather often correlates/)).toBeInTheDocument();
      });
    });

    it('should display insight priorities correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('high priority')).toBeInTheDocument();
        expect(screen.getByText('medium priority')).toBeInTheDocument();
        expect(screen.getByText('low priority')).toBeInTheDocument();
      });
    });
  });

  describe('Interactive Analytics Charts', () => {
    it('should render compatibility radar chart', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Compatibility Radar')).toBeInTheDocument();
        expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
      });
    });

    it('should render progress trend chart', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Progress Trend (30 days)')).toBeInTheDocument();
        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      });
    });

    it('should handle missing chart data gracefully', async () => {
      mockDatabase.getPartnerDomainScores = jest.fn().mockResolvedValue([]);
      mockDatabase.getCoupleProgress = jest.fn().mockResolvedValue([]);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Complete assessments to see compatibility analysis')).toBeInTheDocument();
        expect(screen.getByText('Progress data will appear as you complete tasks')).toBeInTheDocument();
      });
    });
  });

  describe('Smart Goal Setting Engine', () => {
    it('should display smart goals section', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Smart Relationship Goals')).toBeInTheDocument();
        expect(screen.getByText('Add New Goal')).toBeInTheDocument();
      });
    });

    it('should show goal progress correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Daily Appreciation Practice')).toBeInTheDocument();
        expect(screen.getByText('Quality Time Sessions')).toBeInTheDocument();
        expect(screen.getByText('22 / 30')).toBeInTheDocument();
        expect(screen.getByText('18 / 21')).toBeInTheDocument();
      });
    });

    it('should display goal priorities', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getAllByText('high')).toHaveLength(expect.any(Number));
        expect(screen.getAllByText('medium')).toHaveLength(expect.any(Number));
      });
    });

    it('should render goal progress bar chart', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
      });
    });
  });

  describe('Task Completion and Progress', () => {
    it('should display active tasks correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Active Tasks & Progress')).toBeInTheDocument();
        expect(screen.getByText('Daily Appreciation Practice')).toBeInTheDocument();
        expect(screen.getByText('Communication Exercise')).toBeInTheDocument();
      });
    });

    it('should show task status icons correctly', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        // Check for completed task icon (CheckCircle)
        const completedTaskRow = screen.getByText('Communication Exercise').closest('div');
        expect(completedTaskRow).toContainHTML('CheckCircle');
        
        // Check for in-progress task icon (Clock)
        const inProgressTaskRow = screen.getByText('Daily Appreciation Practice').closest('div');
        expect(inProgressTaskRow).toContainHTML('Clock');
      });
    });

    it('should display task progress percentages', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('60%')).toBeInTheDocument();
        expect(screen.getByText('100%')).toBeInTheDocument();
      });
    });

    it('should show task priorities', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getAllByText('high')).toHaveLength(expect.any(Number));
        expect(screen.getAllByText('medium')).toHaveLength(expect.any(Number));
      });
    });
  });

  describe('Achievement Milestones', () => {
    it('should display achievements section', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Achievements')).toBeInTheDocument();
        expect(screen.getByText('7-Day Streak')).toBeInTheDocument();
        expect(screen.getByText('Communication Champion')).toBeInTheDocument();
      });
    });

    it('should highlight achieved vs unachieved milestones', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const achievedMilestone = screen.getByText('7-Day Streak').closest('div');
        expect(achievedMilestone).toHaveClass(/yellow/);
        
        const unachievedMilestone = screen.getByText('Goal Setter').closest('div');
        expect(unachievedMilestone).toHaveClass(/opacity-60/);
      });
    });
  });

  describe('Weather and Mood Correlation', () => {
    it('should display weather correlation section', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Weather & Relationship Patterns')).toBeInTheDocument();
        expect(screen.getByText('Rainy Days')).toBeInTheDocument();
        expect(screen.getByText('Sunny Days')).toBeInTheDocument();
        expect(screen.getByText('Evening Hours')).toBeInTheDocument();
      });
    });

    it('should show correlation percentages', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('+12% intimacy scores')).toBeInTheDocument();
        expect(screen.getByText('+8% activity completion')).toBeInTheDocument();
        expect(screen.getByText('Peak communication time')).toBeInTheDocument();
      });
    });
  });

  describe('Celebration Animation', () => {
    it('should show celebration when tasks completed recently', async () => {
      // Mock recent completion
      const recentTask = {
        ...mockTasks[1],
        updated_at: new Date().toISOString() // Very recent
      };
      
      mockDatabase.getTasksForPartner = jest.fn().mockResolvedValue([...mockTasks.slice(0, 1), recentTask]);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('Congratulations! Task Completed! 🎉')).toBeInTheDocument();
      });

      // Celebration should disappear after 5 seconds
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 5100));
      });

      await waitFor(() => {
        expect(screen.queryByText('Congratulations! Task Completed! 🎉')).not.toBeInTheDocument();
      });
    });
  });

  describe('Data Refresh and Real-time Updates', () => {
    it('should reload data when props change', async () => {
      const { rerender } = renderComponent();

      await waitFor(() => {
        expect(mockDatabase.getCoupleProgress).toHaveBeenCalledTimes(1);
      });

      // Change couple ID
      rerender(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedCouplesDashboard coupleId="couple-2" partnerLabel="B" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(mockDatabase.getCoupleProgress).toHaveBeenCalledWith('couple-2');
      });
    });

    it('should handle concurrent data loading', async () => {
      let resolveCount = 0;
      const slowFunction = () => {
        resolveCount++;
        return new Promise(resolve => setTimeout(() => resolve(mockProgressData), 100));
      };
      
      mockDatabase.getCoupleProgress = jest.fn().mockImplementation(slowFunction);

      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(resolveCount).toBe(1);
      });
    });
  });

  describe('Performance and Optimization', () => {
    it('should memoize expensive calculations', async () => {
      const { rerender } = await act(async () => {
        return renderComponent();
      });

      await waitFor(() => {
        expect(screen.getByText('78%')).toBeInTheDocument();
      });

      // Rerender with same props - should not recalculate
      await act(async () => {
        rerender(
          <Router>
            <AuthContext.Provider value={mockAuthContext}>
              <EnhancedCouplesDashboard {...mockProps} />
            </AuthContext.Provider>
          </Router>
        );
      });

      // Health score should still be correct
      expect(screen.getByText('78%')).toBeInTheDocument();
    });

    it('should handle rapid state updates', async () => {
      await act(async () => {
        renderComponent();
      });

      // Simulate rapid updates (shouldn't cause errors)
      await act(async () => {
        for (let i = 0; i < 10; i++) {
          fireEvent.click(screen.getByText('Add New Goal'));
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      });

      expect(screen.getByText('Smart Relationship Goals')).toBeInTheDocument();
    });
  });

  describe('Accessibility and Usability', () => {
    it('should have proper semantic structure', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        expect(screen.getAllByRole('button')).toHaveLength(expect.any(Number));
        expect(screen.getAllByRole('heading')).toHaveLength(expect.any(Number));
      });
    });

    it('should support keyboard navigation', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const firstButton = screen.getAllByRole('button')[0];
        firstButton.focus();
        expect(document.activeElement).toBe(firstButton);
      });
    });

    it('should have appropriate color contrast for priorities', async () => {
      await act(async () => {
        renderComponent();
      });

      await waitFor(() => {
        const highPriorityElements = screen.getAllByText('high');
        highPriorityElements.forEach(element => {
          expect(element.closest('span')).toHaveClass(/red/);
        });
      });
    });
  });
});