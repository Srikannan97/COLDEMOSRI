import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import '@testing-library/jest-dom';
import { CoachDashboard } from '../../src/components/dashboards/CoachDashboard';
import { createMockSupabaseClient } from '../utils/supabase-mock';
import { MockRealtimeChannel } from '../utils/realtime-mock';

// Mock Supabase client
jest.mock('../../src/lib/supabase', () => ({
  supabase: createMockSupabaseClient(),
}));

// Mock Chart.js components
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options }: any) => (
    <div data-testid="coach-line-chart" data-chart-data={JSON.stringify(data)}>
      Coach Line Chart: {options?.plugins?.title?.text || 'Chart'}
    </div>
  ),
  Bar: ({ data, options }: any) => (
    <div data-testid="coach-bar-chart" data-chart-data={JSON.stringify(data)}>
      Coach Bar Chart: {options?.plugins?.title?.text || 'Chart'}
    </div>
  ),
  Radar: ({ data, options }: any) => (
    <div data-testid="coach-radar-chart" data-chart-data={JSON.stringify(data)}>
      Coach Radar Chart: {options?.plugins?.title?.text || 'Chart'}
    </div>
  ),
}));

describe('Advanced Coach Dashboard', () => {
  let mockSupabase: any;
  let mockRealtimeChannel: MockRealtimeChannel;

  const mockCoachData = {
    id: 'coach-123',
    name: 'Dr. Sarah Johnson',
    specializations: ['Communication', 'Conflict Resolution', 'Intimacy'],
    certification_level: 'Advanced',
    years_experience: 8,
    rating: 4.9,
    total_clients: 145,
    active_clients: 23,
  };

  const mockClientData = [
    {
      id: 'couple-1',
      partner1_name: 'John',
      partner2_name: 'Jane',
      assignment_date: '2024-01-15',
      status: 'active',
      progress_score: 85,
      last_session: '2024-05-20',
      next_session: '2024-05-27',
      priority: 'high',
      communication_score: 88,
      trust_score: 82,
      satisfaction_score: 90,
    },
    {
      id: 'couple-2',
      partner1_name: 'Mike',
      partner2_name: 'Lisa',
      assignment_date: '2024-02-01',
      status: 'active',
      progress_score: 72,
      last_session: '2024-05-18',
      next_session: '2024-05-25',
      priority: 'medium',
      communication_score: 75,
      trust_score: 78,
      satisfaction_score: 72,
    },
  ];

  const mockPerformanceMetrics = {
    success_rate: 87,
    client_satisfaction: 4.8,
    session_completion_rate: 94,
    goal_achievement_rate: 83,
    monthly_sessions: [12, 15, 18, 20, 23, 21],
    months: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],
  };

  const mockAIRecommendations = [
    {
      id: 'rec-1',
      couple_id: 'couple-1',
      type: 'intervention',
      priority: 'high',
      title: 'Consider Trust Building Workshop',
      description: 'John & Jane could benefit from structured trust exercises based on their recent communication patterns.',
      suggested_timeline: '2 weeks',
      confidence_score: 0.87,
    },
    {
      id: 'rec-2',
      couple_id: 'couple-2',
      type: 'resource',
      priority: 'medium',
      title: 'Recommend Communication Workbook',
      description: 'Mike & Lisa show improvement potential in active listening skills.',
      suggested_timeline: '1 week',
      confidence_score: 0.74,
    },
  ];

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    mockRealtimeChannel = new MockRealtimeChannel();
    
    // Mock coach data fetching
    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: mockCoachData,
            error: null,
          }),
        }),
      }),
    });

    // Mock client assignments
    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({
          data: mockClientData,
          error: null,
        }),
      }),
    });

    // Mock RPC calls for analytics and AI
    mockSupabase.rpc = jest.fn()
      .mockResolvedValueOnce({ data: mockPerformanceMetrics, error: null })
      .mockResolvedValueOnce({ data: mockAIRecommendations, error: null });

    // Mock realtime channel
    mockSupabase.channel.mockReturnValue(mockRealtimeChannel);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Coach Dashboard Rendering', () => {
    it('displays coach profile information correctly', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('Dr. Sarah Johnson')).toBeInTheDocument();
        expect(screen.getByText('Advanced Certification')).toBeInTheDocument();
        expect(screen.getByText('8 years experience')).toBeInTheDocument();
        expect(screen.getByText('4.9 ⭐')).toBeInTheDocument();
      });
    });

    it('shows current client statistics', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('145')).toBeInTheDocument(); // Total clients
        expect(screen.getByText('23')).toBeInTheDocument(); // Active clients
        expect(screen.getByText('Active Clients')).toBeInTheDocument();
      });
    });

    it('renders loading state during initial data fetch', () => {
      render(<CoachDashboard coachId="coach-123" />);
      expect(screen.getByTestId('coach-dashboard-loading')).toBeInTheDocument();
    });

    it('handles coach not found error', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: { message: 'Coach not found' },
            }),
          }),
        }),
      });

      render(<CoachDashboard coachId="invalid-coach" />);

      await waitFor(() => {
        expect(screen.getByText('Coach profile not found')).toBeInTheDocument();
      });
    });
  });

  describe('Client Management Interface', () => {
    it('displays client list with key information', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
        expect(screen.getByText('Mike & Lisa')).toBeInTheDocument();
        expect(screen.getByText('Progress: 85%')).toBeInTheDocument();
        expect(screen.getByText('Progress: 72%')).toBeInTheDocument();
      });
    });

    it('shows priority indicators for clients', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const johnJaneCard = screen.getByText('John & Jane').closest('[data-testid="client-card"]');
        expect(johnJaneCard).toHaveClass('priority-high');

        const mikeLisaCard = screen.getByText('Mike & Lisa').closest('[data-testid="client-card"]');
        expect(mikeLisaCard).toHaveClass('priority-medium');
      });
    });

    it('displays upcoming session information', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('Next: 2024-05-27')).toBeInTheDocument();
        expect(screen.getByText('Next: 2024-05-25')).toBeInTheDocument();
      });
    });

    it('allows filtering clients by status and priority', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const filterDropdown = screen.getByTestId('client-filter');
        fireEvent.change(filterDropdown, { target: { value: 'high-priority' } });
      });

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
        expect(screen.queryByText('Mike & Lisa')).not.toBeInTheDocument();
      });
    });

    it('enables quick actions for each client', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const quickActionsButton = screen.getAllByTestId('client-quick-actions')[0];
        fireEvent.click(quickActionsButton);
      });

      const actionMenu = screen.getByTestId('client-action-menu');
      expect(actionMenu).toBeInTheDocument();
      expect(within(actionMenu).getByText('Schedule Session')).toBeInTheDocument();
      expect(within(actionMenu).getByText('Send Message')).toBeInTheDocument();
      expect(within(actionMenu).getByText('Update Progress')).toBeInTheDocument();
    });
  });

  describe('Performance Analytics', () => {
    it('renders success rate radar chart', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const radarChart = screen.getByTestId('coach-radar-chart');
        expect(radarChart).toBeInTheDocument();
        
        const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toEqual([87, 4.8, 94, 83]);
      });
    });

    it('displays monthly session trends', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const lineChart = screen.getByTestId('coach-line-chart');
        expect(lineChart).toBeInTheDocument();
        
        const chartData = JSON.parse(lineChart.getAttribute('data-chart-data') || '{}');
        expect(chartData.datasets[0].data).toEqual([12, 15, 18, 20, 23, 21]);
        expect(chartData.labels).toEqual(['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May']);
      });
    });

    it('shows key performance indicators', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('87%')).toBeInTheDocument(); // Success rate
        expect(screen.getByText('4.8')).toBeInTheDocument(); // Client satisfaction
        expect(screen.getByText('94%')).toBeInTheDocument(); // Session completion
        expect(screen.getByText('83%')).toBeInTheDocument(); // Goal achievement
      });
    });

    it('updates performance metrics in real-time', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('87%')).toBeInTheDocument();
      });

      const updatedMetrics = {
        ...mockPerformanceMetrics,
        success_rate: 89,
      };

      act(() => {
        mockRealtimeChannel.triggerUpdate('performance_update', updatedMetrics);
      });

      await waitFor(() => {
        expect(screen.getByText('89%')).toBeInTheDocument();
      });
    });
  });

  describe('AI-Powered Recommendations', () => {
    it('displays AI recommendations with priority ordering', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const recommendations = screen.getAllByTestId('ai-recommendation');
        expect(recommendations).toHaveLength(2);

        // High priority first
        expect(recommendations[0]).toHaveClass('priority-high');
        expect(within(recommendations[0]).getByText('Consider Trust Building Workshop')).toBeInTheDocument();

        // Medium priority second
        expect(recommendations[1]).toHaveClass('priority-medium');
        expect(within(recommendations[1]).getByText('Recommend Communication Workbook')).toBeInTheDocument();
      });
    });

    it('shows confidence scores for recommendations', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('87% confidence')).toBeInTheDocument();
        expect(screen.getByText('74% confidence')).toBeInTheDocument();
      });
    });

    it('allows implementing recommendations with one click', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const implementButtons = screen.getAllByText('Implement');
        fireEvent.click(implementButtons[0]);
      });

      const confirmationModal = screen.getByTestId('implement-recommendation-modal');
      expect(confirmationModal).toBeInTheDocument();
      expect(within(confirmationModal).getByText('Implement Trust Building Workshop?')).toBeInTheDocument();
    });

    it('tracks recommendation implementation success', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const implementButton = screen.getAllByText('Implement')[0];
        fireEvent.click(implementButton);
      });

      const confirmButton = screen.getByText('Confirm Implementation');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('coach_recommendations');
        expect(screen.getByText('Recommendation implemented successfully')).toBeInTheDocument();
      });
    });
  });

  describe('Session Management', () => {
    it('displays upcoming sessions calendar view', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      // Switch to calendar view
      fireEvent.click(screen.getByText('Calendar View'));

      await waitFor(() => {
        expect(screen.getByTestId('sessions-calendar')).toBeInTheDocument();
        expect(screen.getByText('May 2024')).toBeInTheDocument();
      });
    });

    it('allows scheduling new sessions', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      fireEvent.click(screen.getByText('Schedule Session'));

      const scheduleModal = screen.getByTestId('schedule-session-modal');
      expect(scheduleModal).toBeInTheDocument();

      // Fill in session details
      fireEvent.change(screen.getByLabelText('Select Client'), {
        target: { value: 'couple-1' },
      });
      fireEvent.change(screen.getByLabelText('Session Date'), {
        target: { value: '2024-06-01' },
      });
      fireEvent.change(screen.getByLabelText('Session Time'), {
        target: { value: '14:00' },
      });

      fireEvent.click(screen.getByText('Schedule'));

      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('coaching_sessions');
        expect(screen.getByText('Session scheduled successfully')).toBeInTheDocument();
      });
    });

    it('handles session conflicts and suggests alternatives', async () => {
      // Mock conflict response
      mockSupabase.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Session conflict detected', code: 'CONFLICT' },
        }),
      });

      render(<CoachDashboard coachId="coach-123" />);

      fireEvent.click(screen.getByText('Schedule Session'));

      // Fill conflicting time
      fireEvent.change(screen.getByLabelText('Session Date'), {
        target: { value: '2024-05-27' },
      });
      fireEvent.change(screen.getByLabelText('Session Time'), {
        target: { value: '10:00' },
      });

      fireEvent.click(screen.getByText('Schedule'));

      await waitFor(() => {
        expect(screen.getByText('Session conflict detected')).toBeInTheDocument();
        expect(screen.getByText('Suggested alternatives:')).toBeInTheDocument();
      });
    });
  });

  describe('Real-time Notifications', () => {
    it('subscribes to coach-specific real-time updates', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(mockSupabase.channel).toHaveBeenCalledWith('coach_dashboard_coach-123');
        expect(mockRealtimeChannel.subscribe).toHaveBeenCalled();
      });
    });

    it('displays new client assignment notifications', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const newClient = {
        id: 'couple-3',
        partner1_name: 'Tom',
        partner2_name: 'Sarah',
        assignment_date: '2024-05-24',
        status: 'active',
        priority: 'medium',
      };

      act(() => {
        mockRealtimeChannel.triggerUpdate('client_assigned', newClient);
      });

      await waitFor(() => {
        expect(screen.getByText('Tom & Sarah')).toBeInTheDocument();
        expect(screen.getByText('New client assigned!')).toBeInTheDocument();
      });
    });

    it('shows urgent client status updates', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      const urgentUpdate = {
        couple_id: 'couple-1',
        priority: 'urgent',
        message: 'Client requested emergency session',
        timestamp: new Date().toISOString(),
      };

      act(() => {
        mockRealtimeChannel.triggerUpdate('urgent_update', urgentUpdate);
      });

      await waitFor(() => {
        const notification = screen.getByTestId('urgent-notification');
        expect(notification).toBeInTheDocument();
        expect(within(notification).getByText('Client requested emergency session')).toBeInTheDocument();
      });
    });
  });

  describe('Mobile Responsiveness', () => {
    it('adapts layout for mobile screens', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const dashboard = screen.getByTestId('coach-dashboard');
        expect(dashboard).toHaveClass('mobile-layout');
      });
    });

    it('collapses navigation on small screens', async () => {
      // Mock small screen
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 320,
      });

      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        const navigation = screen.getByTestId('dashboard-navigation');
        expect(navigation).toHaveClass('collapsed');
      });
    });
  });

  describe('Data Export Functionality', () => {
    it('exports client performance data as CSV', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      const exportButton = screen.getByText('Export Data');
      fireEvent.click(exportButton);

      const exportModal = screen.getByTestId('export-modal');
      fireEvent.change(within(exportModal).getByLabelText('Format'), {
        target: { value: 'csv' },
      });

      fireEvent.click(within(exportModal).getByText('Download'));

      await waitFor(() => {
        expect(mockSupabase.rpc).toHaveBeenCalledWith('export_coach_data', {
          coach_id: 'coach-123',
          format: 'csv',
        });
      });
    });

    it('generates performance reports for specific time periods', async () => {
      render(<CoachDashboard coachId="coach-123" />);

      fireEvent.click(screen.getByText('Generate Report'));

      const reportModal = screen.getByTestId('report-modal');
      fireEvent.change(within(reportModal).getByLabelText('Time Period'), {
        target: { value: 'last_quarter' },
      });

      fireEvent.click(within(reportModal).getByText('Generate'));

      await waitFor(() => {
        expect(mockSupabase.rpc).toHaveBeenCalledWith('generate_coach_report', {
          coach_id: 'coach-123',
          period: 'last_quarter',
        });
      });
    });
  });

  describe('Error Handling', () => {
    it('gracefully handles network errors', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockRejectedValue(new Error('Network error')),
        }),
      });

      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        expect(screen.getByText('Unable to load dashboard data')).toBeInTheDocument();
        expect(screen.getByText('Retry')).toBeInTheDocument();
      });
    });

    it('provides retry mechanism for failed operations', async () => {
      mockSupabase.from.mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockRejectedValue(new Error('Network error')),
        }),
      }).mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockCoachData,
              error: null,
            }),
          }),
        }),
      });

      render(<CoachDashboard coachId="coach-123" />);

      await waitFor(() => {
        fireEvent.click(screen.getByText('Retry'));
      });

      await waitFor(() => {
        expect(screen.getByText('Dr. Sarah Johnson')).toBeInTheDocument();
      });
    });
  });
});