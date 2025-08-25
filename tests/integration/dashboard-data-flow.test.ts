import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CouplesDashboard } from '../../src/components/dashboards/CouplesDashboard';
import { CoachDashboard } from '../../src/components/dashboards/CoachDashboard';
import { createMockSupabaseClient } from '../utils/supabase-mock';
import { MockRealtimeChannel } from '../utils/realtime-mock';
import { AIInsightsEngine } from '../../src/lib/ai/InsightsEngine';

// Mock all external dependencies
jest.mock('../../src/lib/supabase', () => ({
  supabase: createMockSupabaseClient(),
}));

jest.mock('../../src/lib/ai/InsightsEngine', () => ({
  AIInsightsEngine: jest.fn().mockImplementation(() => ({
    generateInsights: jest.fn(),
    generateComprehensiveAnalysis: jest.fn(),
  })),
}));

jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: any) => (
    <div data-testid="integration-line-chart" data-chart-data={JSON.stringify(data)}>
      Integration Line Chart
    </div>
  ),
  Bar: ({ data, options }: any) => (
    <div data-testid="integration-bar-chart" data-chart-data={JSON.stringify(data)}>
      Integration Bar Chart
    </div>
  ),
  Doughnut: ({ data, options }: any) => (
    <div data-testid="integration-doughnut-chart" data-chart-data={JSON.stringify(data)}>
      Integration Doughnut Chart
    </div>
  ),
}));

describe('Dashboard Data Flow Integration', () => {
  let mockSupabase: any;
  let mockRealtimeChannel: MockRealtimeChannel;
  let mockAIEngine: any;

  const mockCoupleData = {
    id: 'couple-123',
    partner1_name: 'John',
    partner2_name: 'Jane',
    relationship_start: '2023-01-01',
    status: 'active',
  };

  const mockCoachData = {
    id: 'coach-456',
    name: 'Dr. Sarah Johnson',
    specializations: ['Communication', 'Trust Building'],
    active_clients: 15,
  };

  const mockAnalyticsData = {
    communication_scores: [72, 75, 80, 85, 88],
    trust_levels: [68, 72, 78, 82, 85],
    intimacy_levels: [75, 78, 82, 88, 90],
    dates: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05'],
    session_count: 12,
    goal_completion_rate: 75,
  };

  const mockAIInsights = {
    insights: [
      {
        type: 'communication',
        title: 'Communication Improvement Trend',
        insight: 'Consistent improvement in communication scores',
        priority: 'medium',
        confidence: 0.87,
      },
    ],
    predictions: {
      sixMonthOutlook: {
        communication: 92,
        trust: 88,
      },
    },
    recommendations: [
      {
        type: 'exercise',
        title: 'Active Listening Practice',
        priority: 'high',
      },
    ],
  };

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    mockRealtimeChannel = new MockRealtimeChannel();
    mockSupabase.channel.mockReturnValue(mockRealtimeChannel);

    // Setup Supabase mocks
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'couples') {
        return {
          select: () => ({
            eq: () => ({
              single: () => Promise.resolve({ data: mockCoupleData, error: null }),
            }),
          }),
        };
      }
      if (table === 'coaches') {
        return {
          select: () => ({
            eq: () => ({
              single: () => Promise.resolve({ data: mockCoachData, error: null }),
            }),
          }),
        };
      }
      return {
        select: () => Promise.resolve({ data: [], error: null }),
        insert: () => Promise.resolve({ data: null, error: null }),
        update: () => Promise.resolve({ data: null, error: null }),
      };
    });

    // Setup RPC calls for analytics
    mockSupabase.rpc.mockImplementation((rpcName: string) => {
      if (rpcName === 'get_couple_analytics') {
        return Promise.resolve({ data: mockAnalyticsData, error: null });
      }
      if (rpcName === 'get_ai_insights') {
        return Promise.resolve({ data: mockAIInsights, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });

    // Setup AI Engine mock
    mockAIEngine = new (AIInsightsEngine as jest.MockedClass<typeof AIInsightsEngine>)();
    mockAIEngine.generateInsights.mockResolvedValue(mockAIInsights);
    mockAIEngine.generateComprehensiveAnalysis.mockResolvedValue({
      ...mockAIInsights,
      relationshipHealth: { overall: 85, risks: { high: [], medium: ['trust'] } },
    });

    jest.clearAllMocks();
  });

  describe('End-to-End Data Flow for Couples Dashboard', () => {
    it('loads initial data from multiple sources', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        // Verify couple profile loaded
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
        
        // Verify analytics data loaded
        expect(screen.getByTestId('integration-line-chart')).toBeInTheDocument();
        
        // Verify AI insights loaded
        expect(screen.getByText('Communication Improvement Trend')).toBeInTheDocument();
      });

      // Verify all data sources were called
      expect(mockSupabase.from).toHaveBeenCalledWith('couples');
      expect(mockSupabase.rpc).toHaveBeenCalledWith('get_couple_analytics', {
        couple_id: 'couple-123',
      });
      expect(mockSupabase.rpc).toHaveBeenCalledWith('get_ai_insights', {
        couple_id: 'couple-123',
      });
    });

    it('handles real-time updates across all dashboard components', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByTestId('integration-line-chart')).toBeInTheDocument();
      });

      // Simulate real-time analytics update
      const updatedAnalytics = {
        ...mockAnalyticsData,
        communication_scores: [...mockAnalyticsData.communication_scores, 92],
      };

      mockRealtimeChannel.triggerUpdate('analytics_update', updatedAnalytics);

      await waitFor(() => {
        const chart = screen.getByTestId('integration-line-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toContain(92);
      });

      // Verify AI insights were updated based on new data
      expect(mockAIEngine.generateInsights).toHaveBeenCalledWith(
        expect.objectContaining({
          communication_scores: expect.arrayContaining([92]),
        })
      );
    });

    it('synchronizes goal updates across dashboard sections', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Add a new goal
      fireEvent.click(screen.getByText('Add Goal'));
      
      const modal = screen.getByTestId('goal-modal');
      fireEvent.change(screen.getByLabelText('Goal Title'), {
        target: { value: 'Better Conflict Resolution' },
      });
      fireEvent.click(screen.getByText('Save Goal'));

      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('relationship_goals');
      });

      // Simulate real-time goal update
      const newGoal = {
        id: 'goal-789',
        title: 'Better Conflict Resolution',
        progress: 0,
        created_at: new Date().toISOString(),
      };

      mockRealtimeChannel.triggerUpdate('goal_added', newGoal);

      await waitFor(() => {
        expect(screen.getByText('Better Conflict Resolution')).toBeInTheDocument();
      });

      // Verify AI insights incorporate the new goal
      expect(mockAIEngine.generateInsights).toHaveBeenCalledWith(
        expect.objectContaining({
          goals: expect.arrayContaining([newGoal]),
        })
      );
    });

    it('handles error states gracefully while maintaining partial functionality', async () => {
      // Mock AI service failure
      mockSupabase.rpc.mockImplementation((rpcName: string) => {
        if (rpcName === 'get_ai_insights') {
          return Promise.resolve({ data: null, error: { message: 'AI service unavailable' } });
        }
        if (rpcName === 'get_couple_analytics') {
          return Promise.resolve({ data: mockAnalyticsData, error: null });
        }
        return Promise.resolve({ data: null, error: null });
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        // Main dashboard should still work
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
        expect(screen.getByTestId('integration-line-chart')).toBeInTheDocument();
        
        // AI insights section should show error state
        expect(screen.getByText('AI insights temporarily unavailable')).toBeInTheDocument();
      });

      // Charts should still be interactive
      const chart = screen.getByTestId('integration-line-chart');
      expect(chart).toBeInTheDocument();
    });
  });

  describe('Cross-Dashboard Data Consistency', () => {
    it('maintains data consistency between couple and coach dashboards', async () => {
      // Setup coach with couple assignment
      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'coach_assignments') {
          return {
            select: () => ({
              eq: () => Promise.resolve({
                data: [{ couple_id: 'couple-123', coach_id: 'coach-456' }],
                error: null,
              }),
            }),
          };
        }
        return {
          select: () => Promise.resolve({ data: [], error: null }),
        };
      });

      // Render both dashboards
      const { rerender } = render(<CouplesDashboard coupleId="couple-123" />);
      
      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Switch to coach dashboard
      rerender(<CoachDashboard coachId="coach-456" />);

      await waitFor(() => {
        expect(screen.getByText('Dr. Sarah Johnson')).toBeInTheDocument();
      });

      // Update couple data and verify it reflects in coach dashboard
      const updatedCoupleData = {
        ...mockCoupleData,
        progress_score: 95,
      };

      mockRealtimeChannel.triggerUpdate('couple_progress_update', updatedCoupleData);

      await waitFor(() => {
        expect(screen.getByText('Progress: 95%')).toBeInTheDocument();
      });
    });

    it('propagates coach recommendations to couple dashboard', async () => {
      render(<CoachDashboard coachId="coach-456" />);

      await waitFor(() => {
        expect(screen.getByText('Dr. Sarah Johnson')).toBeInTheDocument();
      });

      // Coach creates a recommendation
      fireEvent.click(screen.getByText('Create Recommendation'));
      
      const recommendationData = {
        couple_id: 'couple-123',
        type: 'exercise',
        title: 'Trust Building Exercise',
        description: 'Practice daily trust-building activities',
      };

      fireEvent.click(screen.getByText('Send to Couple'));

      // Simulate recommendation being sent
      mockRealtimeChannel.triggerUpdate('coach_recommendation', recommendationData);

      // Switch to couple dashboard to verify recommendation appears
      const { rerender } = render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('Trust Building Exercise')).toBeInTheDocument();
        expect(screen.getByText('New recommendation from your coach')).toBeInTheDocument();
      });
    });
  });

  describe('Performance Under Load', () => {
    it('handles multiple simultaneous data updates efficiently', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const startTime = performance.now();

      // Simulate rapid updates from multiple sources
      const updates = [
        { type: 'analytics_update', data: { communication_scores: [85, 88, 90, 92] } },
        { type: 'goal_progress', data: { goal_id: 'goal-1', progress: 85 } },
        { type: 'ai_insights_update', data: { new_insight: 'Trust improving' } },
        { type: 'session_complete', data: { session_id: 'session-123' } },
        { type: 'coach_note', data: { note: 'Great progress today' } },
      ];

      updates.forEach(update => {
        mockRealtimeChannel.triggerUpdate(update.type, update.data);
      });

      await waitFor(() => {
        expect(screen.getByTestId('integration-line-chart')).toBeInTheDocument();
      });

      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(1000); // Under 1 second
    });

    it('implements proper data caching to reduce API calls', async () => {
      const { rerender } = render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const initialCalls = mockSupabase.rpc.mock.calls.length;

      // Rerender with same data - should use cache
      rerender(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Should not make additional API calls due to caching
      expect(mockSupabase.rpc.mock.calls.length).toBe(initialCalls);
    });

    it('batches database updates to prevent race conditions', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Simulate multiple rapid goal updates
      const goalUpdates = [
        { goal_id: 'goal-1', progress: 80 },
        { goal_id: 'goal-1', progress: 85 },
        { goal_id: 'goal-1', progress: 90 },
      ];

      goalUpdates.forEach(update => {
        mockRealtimeChannel.triggerUpdate('goal_progress', update);
      });

      await waitFor(() => {
        expect(screen.getByText('90%')).toBeInTheDocument();
      });

      // Verify updates were batched (not 3 separate calls)
      const updateCalls = mockSupabase.from.mock.calls.filter(call => 
        call[0] === 'relationship_goals'
      );
      expect(updateCalls.length).toBeLessThanOrEqual(2);
    });
  });

  describe('Data Validation and Error Recovery', () => {
    it('validates incoming real-time data before processing', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Send invalid data
      const invalidUpdate = {
        communication_scores: ['invalid', 'data', null],
        trust_levels: undefined,
      };

      mockRealtimeChannel.triggerUpdate('analytics_update', invalidUpdate);

      // Dashboard should remain functional
      await waitFor(() => {
        expect(screen.getByTestId('integration-line-chart')).toBeInTheDocument();
      });

      // Original data should still be displayed
      const chart = screen.getByTestId('integration-line-chart');
      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      expect(chartData.datasets[0].data).toEqual([72, 75, 80, 85, 88]);
    });

    it('recovers gracefully from database connection loss', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Simulate database connection loss
      mockSupabase.rpc.mockRejectedValue(new Error('Connection lost'));

      // Try to add a new goal (should fail gracefully)
      fireEvent.click(screen.getByText('Add Goal'));
      
      const modal = screen.getByTestId('goal-modal');
      fireEvent.change(screen.getByLabelText('Goal Title'), {
        target: { value: 'New Goal' },
      });
      fireEvent.click(screen.getByText('Save Goal'));

      await waitFor(() => {
        expect(screen.getByText('Unable to save goal. Please try again.')).toBeInTheDocument();
      });

      // Dashboard should remain functional
      expect(screen.getByText('John & Jane')).toBeInTheDocument();
    });

    it('implements data synchronization after reconnection', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Simulate connection loss and reconnection
      mockRealtimeChannel.triggerConnectionLoss();
      
      // Simulate missed updates during disconnection
      const missedUpdates = [
        {
          timestamp: '2024-05-20T10:00:00Z',
          type: 'analytics_update',
          data: { communication_scores: [72, 75, 80, 85, 88, 95] },
        },
        {
          timestamp: '2024-05-20T10:05:00Z',
          type: 'goal_progress',
          data: { goal_id: 'goal-1', progress: 90 },
        },
      ];

      mockRealtimeChannel.triggerReconnectionWithSync(missedUpdates);

      await waitFor(() => {
        // Verify missed updates were applied
        const chart = screen.getByTestId('integration-line-chart');
        const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toContain(95);
        
        expect(screen.getByText('90%')).toBeInTheDocument();
      });
    });
  });

  describe('Security and Access Control', () => {
    it('validates user permissions for data access', async () => {
      // Mock unauthorized access
      mockSupabase.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({
              data: null,
              error: { code: 'PGRST116', message: 'Unauthorized' },
            }),
          }),
        }),
      }));

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('Access denied')).toBeInTheDocument();
      });

      // Verify no sensitive data is displayed
      expect(screen.queryByText('John & Jane')).not.toBeInTheDocument();
    });

    it('sanitizes data before display to prevent XSS', async () => {
      const maliciousData = {
        ...mockCoupleData,
        partner1_name: '<script>alert("XSS")</script>',
        partner2_name: 'Jane<img src="x" onerror="alert(1)">',
      };

      mockSupabase.from.mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({ data: maliciousData, error: null }),
          }),
        }),
      }));

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        // Script tags should be escaped
        expect(screen.queryByText('<script>alert("XSS")</script>')).not.toBeInTheDocument();
        expect(screen.getByText(/&lt;script&gt;/)).toBeInTheDocument();
      });
    });

    it('implements secure real-time channel authentication', async () => {
      // Mock authentication failure for real-time channel
      mockRealtimeChannel.subscribe.mockRejectedValue(new Error('Authentication failed'));

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('Real-time updates unavailable')).toBeInTheDocument();
      });

      // Dashboard should still function with static data
      expect(screen.getByText('John & Jane')).toBeInTheDocument();
    });
  });

  describe('Analytics and Monitoring Integration', () => {
    it('tracks user interactions for analytics', async () => {
      const analyticsTracker = jest.fn();
      (global as any).analytics = { track: analyticsTracker };

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Interact with dashboard elements
      fireEvent.click(screen.getByText('Add Goal'));
      fireEvent.click(screen.getByTestId('chart-filter-button'));

      expect(analyticsTracker).toHaveBeenCalledWith('dashboard_interaction', {
        type: 'goal_add_clicked',
        couple_id: 'couple-123',
      });

      expect(analyticsTracker).toHaveBeenCalledWith('dashboard_interaction', {
        type: 'chart_filter_used',
        couple_id: 'couple-123',
      });
    });

    it('monitors performance metrics and reports issues', async () => {
      const performanceObserver = jest.fn();
      (global as any).PerformanceObserver = jest.fn().mockImplementation(() => ({
        observe: performanceObserver,
      }));

      render(<CouplesDashboard coupleId="couple-123" />);

      // Simulate slow loading
      await new Promise(resolve => setTimeout(resolve, 3000));

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Performance monitoring should be active
      expect(performanceObserver).toHaveBeenCalled();
    });
  });
});