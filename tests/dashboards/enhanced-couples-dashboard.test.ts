import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import '@testing-library/jest-dom';
import { CouplesDashboard } from '../../src/components/dashboards/CouplesDashboard';
import { createMockSupabaseClient } from '../utils/supabase-mock';
import { MockRealtimeChannel } from '../utils/realtime-mock';

// Mock Supabase client
jest.mock('../../src/lib/supabase', () => ({
  supabase: createMockSupabaseClient(),
}));

// Mock Chart.js components
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: any) => (
    <div data-testid="line-chart" data-chart-data={JSON.stringify(data)}>
      Line Chart: {options?.plugins?.title?.text || 'Chart'}
    </div>
  ),
  Bar: ({ data, options }: any) => (
    <div data-testid="bar-chart" data-chart-data={JSON.stringify(data)}>
      Bar Chart: {options?.plugins?.title?.text || 'Chart'}
    </div>
  ),
  Doughnut: ({ data, options }: any) => (
    <div data-testid="doughnut-chart" data-chart-data={JSON.stringify(data)}>
      Doughnut Chart: {options?.plugins?.title?.text || 'Chart'}
    </div>
  ),
}));

describe('Enhanced Couples Dashboard', () => {
  let mockSupabase: any;
  let mockRealtimeChannel: MockRealtimeChannel;

  const mockCoupleData = {
    id: '123',
    partner1_name: 'John',
    partner2_name: 'Jane',
    relationship_start: '2023-01-01',
    relationship_goals: ['Better Communication', 'Trust Building'],
    status: 'active',
  };

  const mockAnalyticsData = {
    communication_scores: [85, 88, 82, 90, 87],
    trust_levels: [78, 82, 85, 88, 90],
    conflict_resolution: [70, 75, 80, 85, 88],
    intimacy_levels: [82, 85, 88, 90, 92],
    dates: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05'],
  };

  const mockAIInsights = [
    {
      id: '1',
      type: 'communication',
      title: 'Communication Pattern Analysis',
      insight: 'Your communication scores show consistent improvement over the last 3 months.',
      priority: 'medium',
      actionable_suggestion: 'Continue practicing active listening techniques.',
    },
    {
      id: '2',
      type: 'trust',
      title: 'Trust Building Progress',
      insight: 'Trust levels have increased by 15% since starting your journey.',
      priority: 'high',
      actionable_suggestion: 'Consider discussing future goals together.',
    },
  ];

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    mockRealtimeChannel = new MockRealtimeChannel();
    
    // Mock successful data fetching
    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: mockCoupleData,
            error: null,
          }),
        }),
      }),
    });

    // Mock analytics data
    mockSupabase.rpc = jest.fn()
      .mockResolvedValueOnce({ data: mockAnalyticsData, error: null })
      .mockResolvedValueOnce({ data: mockAIInsights, error: null });

    // Mock realtime channel
    mockSupabase.channel.mockReturnValue(mockRealtimeChannel);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('renders loading state initially', () => {
      render(<CouplesDashboard coupleId="123" />);
      expect(screen.getByTestId('dashboard-loading')).toBeInTheDocument();
    });

    it('renders dashboard with couple data after loading', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      expect(screen.getByText('Relationship Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Better Communication')).toBeInTheDocument();
      expect(screen.getByText('Trust Building')).toBeInTheDocument();
    });

    it('displays error state when data fetching fails', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: { message: 'Couple not found' },
            }),
          }),
        }),
      });

      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('Error loading dashboard')).toBeInTheDocument();
      });
    });
  });

  describe('Chart Visualization', () => {
    it('renders communication trends line chart with correct data', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        const lineChart = screen.getByTestId('line-chart');
        expect(lineChart).toBeInTheDocument();
        
        const chartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toEqual([85, 88, 82, 90, 87]);
        expect(chartData.labels).toEqual(['2024-01', '2024-02', '2024-03', '2024-04', '2024-05']);
      });
    });

    it('renders trust levels bar chart with accurate metrics', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        const barChart = screen.getByTestId('bar-chart');
        expect(barChart).toBeInTheDocument();
        
        const chartData = JSON.parse(barChart.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toEqual([78, 82, 85, 88, 90]);
      });
    });

    it('renders relationship overview doughnut chart', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        const doughnutChart = screen.getByTestId('doughnut-chart');
        expect(doughnutChart).toBeInTheDocument();
      });
    });

    it('updates charts when new data is received via realtime', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      });

      // Simulate realtime update
      const updatedData = {
        ...mockAnalyticsData,
        communication_scores: [85, 88, 82, 90, 95],
      };

      act(() => {
        mockRealtimeChannel.triggerUpdate('analytics_update', updatedData);
      });

      await waitFor(() => {
        const lineChart = screen.getByTestId('line-chart');
        const chartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toEqual([85, 88, 82, 90, 95]);
      });
    });
  });

  describe('AI Insights Integration', () => {
    it('displays AI-generated insights with correct priority', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('Communication Pattern Analysis')).toBeInTheDocument();
        expect(screen.getByText('Trust Building Progress')).toBeInTheDocument();
      });

      const highPriorityInsight = screen.getByText('Trust Building Progress').closest('[data-testid="ai-insight"]');
      expect(highPriorityInsight).toHaveClass('priority-high');
    });

    it('shows actionable suggestions for each insight', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('Continue practicing active listening techniques.')).toBeInTheDocument();
        expect(screen.getByText('Consider discussing future goals together.')).toBeInTheDocument();
      });
    });

    it('handles AI insight loading errors gracefully', async () => {
      mockSupabase.rpc = jest.fn()
        .mockResolvedValueOnce({ data: mockAnalyticsData, error: null })
        .mockResolvedValueOnce({ data: null, error: { message: 'AI service unavailable' } });

      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('AI insights temporarily unavailable')).toBeInTheDocument();
      });
    });
  });

  describe('Goal Management', () => {
    it('displays current relationship goals', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('Better Communication')).toBeInTheDocument();
        expect(screen.getByText('Trust Building')).toBeInTheDocument();
      });
    });

    it('allows adding new goals through modal', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        fireEvent.click(screen.getByText('Add Goal'));
      });

      const modal = screen.getByTestId('goal-modal');
      expect(modal).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText('Goal Title'), {
        target: { value: 'Quality Time Together' },
      });

      fireEvent.click(screen.getByText('Save Goal'));

      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('relationship_goals');
      });
    });

    it('tracks goal progress with visual indicators', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        const progressBars = screen.getAllByTestId('goal-progress');
        expect(progressBars).toHaveLength(2);
        
        progressBars.forEach(bar => {
          expect(bar).toHaveAttribute('aria-valuenow');
          expect(parseInt(bar.getAttribute('aria-valuenow') || '0')).toBeGreaterThan(0);
        });
      });
    });
  });

  describe('Real-time Updates', () => {
    it('subscribes to couple-specific updates on mount', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(mockSupabase.channel).toHaveBeenCalledWith('couple_dashboard_123');
        expect(mockRealtimeChannel.subscribe).toHaveBeenCalled();
      });
    });

    it('updates dashboard when receiving real-time goal updates', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('Better Communication')).toBeInTheDocument();
      });

      const newGoal = { id: '3', title: 'Date Night Weekly', progress: 25 };
      
      act(() => {
        mockRealtimeChannel.triggerUpdate('goal_added', newGoal);
      });

      await waitFor(() => {
        expect(screen.getByText('Date Night Weekly')).toBeInTheDocument();
      });
    });

    it('handles real-time connection errors gracefully', async () => {
      mockRealtimeChannel.subscribe.mockRejectedValue(new Error('Connection failed'));

      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('Real-time updates unavailable')).toBeInTheDocument();
      });
    });

    it('unsubscribes from channels on unmount', async () => {
      const { unmount } = render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(mockRealtimeChannel.subscribe).toHaveBeenCalled();
      });

      unmount();

      expect(mockRealtimeChannel.unsubscribe).toHaveBeenCalled();
    });
  });

  describe('Performance Optimization', () => {
    it('memoizes chart data to prevent unnecessary re-renders', async () => {
      const { rerender } = render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      });

      const initialChartData = screen.getByTestId('line-chart').getAttribute('data-chart-data');

      // Rerender with same props
      rerender(<CouplesDashboard coupleId="123" />);

      const rerenderedChartData = screen.getByTestId('line-chart').getAttribute('data-chart-data');
      expect(initialChartData).toBe(rerenderedChartData);
    });

    it('lazy loads heavy chart components', async () => {
      render(<CouplesDashboard coupleId="123" />);

      // Check that charts are not immediately rendered
      expect(screen.queryByTestId('line-chart')).not.toBeInTheDocument();

      // Wait for lazy loading
      await waitFor(() => {
        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      }, { timeout: 3000 });
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels for all interactive elements', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        const addGoalButton = screen.getByText('Add Goal');
        expect(addGoalButton).toHaveAttribute('aria-label', 'Add new relationship goal');

        const charts = screen.getAllByRole('img');
        charts.forEach(chart => {
          expect(chart).toHaveAttribute('aria-label');
        });
      });
    });

    it('supports keyboard navigation', async () => {
      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        const addGoalButton = screen.getByText('Add Goal');
        addGoalButton.focus();
        expect(addGoalButton).toHaveFocus();

        fireEvent.keyDown(addGoalButton, { key: 'Enter' });
        expect(screen.getByTestId('goal-modal')).toBeInTheDocument();
      });
    });
  });

  describe('Error Boundary Integration', () => {
    it('catches and displays chart rendering errors', async () => {
      // Mock chart component to throw error
      jest.spyOn(console, 'error').mockImplementation(() => {});
      
      const ChartError = () => {
        throw new Error('Chart rendering failed');
      };

      jest.doMock('react-chartjs-2', () => ({
        Line: ChartError,
      }));

      render(<CouplesDashboard coupleId="123" />);

      await waitFor(() => {
        expect(screen.getByText('Chart temporarily unavailable')).toBeInTheDocument();
      });

      jest.restoreAllMocks();
    });
  });
});