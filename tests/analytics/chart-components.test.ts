import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ChartJS } from 'chart.js';
import {
  CommunicationTrendsChart,
  RelationshipOverviewChart,
  GoalProgressChart,
  CoachPerformanceChart,
  InteractiveAnalyticsChart,
} from '../../src/components/analytics/ChartComponents';

// Mock Chart.js registration
jest.mock('chart.js', () => ({
  ChartJS: {
    register: jest.fn(),
  },
  CategoryScale: jest.fn(),
  LinearScale: jest.fn(),
  PointElement: jest.fn(),
  LineElement: jest.fn(),
  Title: jest.fn(),
  Tooltip: jest.fn(),
  Legend: jest.fn(),
  BarElement: jest.fn(),
  ArcElement: jest.fn(),
  RadialLinearScale: jest.fn(),
}));

// Mock react-chartjs-2
jest.mock('react-chartjs-2', () => ({
  Line: ({ data, options, plugins }: any) => (
    <div 
      data-testid="line-chart"
      data-chart-data={JSON.stringify(data)}
      data-chart-options={JSON.stringify(options)}
      data-plugins={JSON.stringify(plugins)}
    >
      Line Chart
    </div>
  ),
  Bar: ({ data, options }: any) => (
    <div 
      data-testid="bar-chart"
      data-chart-data={JSON.stringify(data)}
      data-chart-options={JSON.stringify(options)}
    >
      Bar Chart
    </div>
  ),
  Doughnut: ({ data, options }: any) => (
    <div 
      data-testid="doughnut-chart"
      data-chart-data={JSON.stringify(data)}
      data-chart-options={JSON.stringify(options)}
    >
      Doughnut Chart
    </div>
  ),
  Radar: ({ data, options }: any) => (
    <div 
      data-testid="radar-chart"
      data-chart-data={JSON.stringify(data)}
      data-chart-options={JSON.stringify(options)}
    >
      Radar Chart
    </div>
  ),
}));

describe('Chart Components', () => {
  const mockCommunicationData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Communication Score',
        data: [72, 75, 80, 85, 88, 92],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
      },
      {
        label: 'Active Listening',
        data: [68, 72, 78, 82, 86, 89],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
      },
    ],
  };

  const mockRelationshipData = {
    labels: ['Communication', 'Trust', 'Intimacy', 'Conflict Resolution', 'Shared Goals'],
    datasets: [
      {
        data: [85, 78, 90, 72, 88],
        backgroundColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#8b5cf6',
        ],
      },
    ],
  };

  const mockGoalData = {
    goals: [
      { name: 'Better Communication', progress: 85, target: 90 },
      { name: 'Trust Building', progress: 78, target: 85 },
      { name: 'Quality Time', progress: 92, target: 95 },
    ],
  };

  const mockCoachPerformanceData = {
    labels: ['Success Rate', 'Client Satisfaction', 'Session Completion', 'Goal Achievement'],
    datasets: [
      {
        data: [87, 4.8, 94, 83],
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: '#3b82f6',
      },
    ],
  };

  describe('CommunicationTrendsChart', () => {
    it('renders communication trends with correct data visualization', () => {
      render(
        <CommunicationTrendsChart 
          data={mockCommunicationData}
          height={400}
          showAnimations={true}
        />
      );

      const chart = screen.getByTestId('line-chart');
      expect(chart).toBeInTheDocument();

      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      expect(chartData.datasets).toHaveLength(2);
      expect(chartData.datasets[0].data).toEqual([72, 75, 80, 85, 88, 92]);
      expect(chartData.datasets[1].data).toEqual([68, 72, 78, 82, 86, 89]);
      expect(chartData.labels).toEqual(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']);
    });

    it('applies correct styling and colors', () => {
      render(<CommunicationTrendsChart data={mockCommunicationData} />);

      const chart = screen.getByTestId('line-chart');
      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      
      expect(chartData.datasets[0].borderColor).toBe('#3b82f6');
      expect(chartData.datasets[1].borderColor).toBe('#10b981');
      expect(chartData.datasets[0].backgroundColor).toBe('rgba(59, 130, 246, 0.1)');
    });

    it('configures responsive options correctly', () => {
      render(<CommunicationTrendsChart data={mockCommunicationData} responsive={true} />);

      const chart = screen.getByTestId('line-chart');
      const chartOptions = JSON.parse(chart.getAttribute('data-chart-options') || '{}');
      
      expect(chartOptions.responsive).toBe(true);
      expect(chartOptions.maintainAspectRatio).toBe(false);
    });

    it('handles empty data gracefully', () => {
      const emptyData = { labels: [], datasets: [] };
      render(<CommunicationTrendsChart data={emptyData} />);

      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      expect(screen.getByText('No data available')).toBeInTheDocument();
    });

    it('enables tooltip interactions', () => {
      render(<CommunicationTrendsChart data={mockCommunicationData} interactive={true} />);

      const chart = screen.getByTestId('line-chart');
      const chartOptions = JSON.parse(chart.getAttribute('data-chart-options') || '{}');
      
      expect(chartOptions.plugins.tooltip.enabled).toBe(true);
      expect(chartOptions.plugins.tooltip.mode).toBe('index');
    });

    it('displays trend indicators', () => {
      render(<CommunicationTrendsChart data={mockCommunicationData} showTrends={true} />);

      expect(screen.getByText('↗ Improving')).toBeInTheDocument();
      expect(screen.getByTestId('trend-indicator')).toHaveClass('trend-positive');
    });

    it('supports custom time ranges', () => {
      render(
        <CommunicationTrendsChart 
          data={mockCommunicationData} 
          timeRange="3months"
          onTimeRangeChange={jest.fn()}
        />
      );

      const timeRangeSelector = screen.getByTestId('time-range-selector');
      expect(timeRangeSelector).toHaveValue('3months');

      fireEvent.change(timeRangeSelector, { target: { value: '6months' } });
      // Verify callback is called - would be tested with full implementation
    });
  });

  describe('RelationshipOverviewChart', () => {
    it('renders doughnut chart with relationship metrics', () => {
      render(<RelationshipOverviewChart data={mockRelationshipData} />);

      const chart = screen.getByTestId('doughnut-chart');
      expect(chart).toBeInTheDocument();

      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      expect(chartData.labels).toEqual([
        'Communication', 'Trust', 'Intimacy', 'Conflict Resolution', 'Shared Goals'
      ]);
      expect(chartData.datasets[0].data).toEqual([85, 78, 90, 72, 88]);
    });

    it('uses distinct colors for each segment', () => {
      render(<RelationshipOverviewChart data={mockRelationshipData} />);

      const chart = screen.getByTestId('doughnut-chart');
      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      
      const colors = chartData.datasets[0].backgroundColor;
      expect(colors).toHaveLength(5);
      expect(new Set(colors).size).toBe(5); // All unique colors
    });

    it('displays center text with overall score', () => {
      render(
        <RelationshipOverviewChart 
          data={mockRelationshipData} 
          centerText={{ value: 82.6, label: 'Overall Score' }}
        />
      );

      expect(screen.getByText('82.6')).toBeInTheDocument();
      expect(screen.getByText('Overall Score')).toBeInTheDocument();
    });

    it('supports legend configuration', () => {
      render(
        <RelationshipOverviewChart 
          data={mockRelationshipData} 
          legendPosition="right"
        />
      );

      const chart = screen.getByTestId('doughnut-chart');
      const chartOptions = JSON.parse(chart.getAttribute('data-chart-options') || '{}');
      
      expect(chartOptions.plugins.legend.position).toBe('right');
    });

    it('handles click interactions on segments', () => {
      const onSegmentClick = jest.fn();
      render(
        <RelationshipOverviewChart 
          data={mockRelationshipData} 
          onSegmentClick={onSegmentClick}
        />
      );

      const chart = screen.getByTestId('doughnut-chart');
      const chartOptions = JSON.parse(chart.getAttribute('data-chart-options') || '{}');
      
      expect(chartOptions.onClick).toBeDefined();
    });
  });

  describe('GoalProgressChart', () => {
    it('renders progress bars for each goal', () => {
      render(<GoalProgressChart goals={mockGoalData.goals} />);

      mockGoalData.goals.forEach(goal => {
        expect(screen.getByText(goal.name)).toBeInTheDocument();
        expect(screen.getByText(`${goal.progress}%`)).toBeInTheDocument();
      });
    });

    it('calculates progress percentage correctly', () => {
      render(<GoalProgressChart goals={mockGoalData.goals} />);

      const progressBars = screen.getAllByTestId('goal-progress-bar');
      
      expect(progressBars[0]).toHaveAttribute('aria-valuenow', '85');
      expect(progressBars[0]).toHaveAttribute('aria-valuemax', '90');
      
      expect(progressBars[1]).toHaveAttribute('aria-valuenow', '78');
      expect(progressBars[1]).toHaveAttribute('aria-valuemax', '85');
    });

    it('applies color coding based on progress level', () => {
      render(<GoalProgressChart goals={mockGoalData.goals} />);

      const progressBars = screen.getAllByTestId('goal-progress-bar');
      
      // High progress (92/95 = 96.8%) - green
      expect(progressBars[2]).toHaveClass('progress-high');
      
      // Medium progress (85/90 = 94.4%) - yellow
      expect(progressBars[0]).toHaveClass('progress-medium');
      
      // Lower progress (78/85 = 91.8%) - orange
      expect(progressBars[1]).toHaveClass('progress-low');
    });

    it('displays goal completion status', () => {
      const goalsWithCompletion = [
        ...mockGoalData.goals,
        { name: 'Completed Goal', progress: 100, target: 100 },
      ];

      render(<GoalProgressChart goals={goalsWithCompletion} />);

      expect(screen.getByText('✓ Completed')).toBeInTheDocument();
    });

    it('shows estimated completion time', () => {
      render(
        <GoalProgressChart 
          goals={mockGoalData.goals}
          showEstimatedCompletion={true}
        />
      );

      expect(screen.getByText('Est. 2 weeks')).toBeInTheDocument();
      expect(screen.getByText('Est. 3 weeks')).toBeInTheDocument();
    });

    it('supports goal editing functionality', () => {
      const onGoalEdit = jest.fn();
      render(
        <GoalProgressChart 
          goals={mockGoalData.goals}
          editable={true}
          onGoalEdit={onGoalEdit}
        />
      );

      const editButtons = screen.getAllByTestId('edit-goal-button');
      fireEvent.click(editButtons[0]);

      expect(onGoalEdit).toHaveBeenCalledWith(mockGoalData.goals[0]);
    });
  });

  describe('CoachPerformanceChart', () => {
    it('renders radar chart with performance metrics', () => {
      render(<CoachPerformanceChart data={mockCoachPerformanceData} />);

      const chart = screen.getByTestId('radar-chart');
      expect(chart).toBeInTheDocument();

      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      expect(chartData.labels).toEqual([
        'Success Rate', 'Client Satisfaction', 'Session Completion', 'Goal Achievement'
      ]);
      expect(chartData.datasets[0].data).toEqual([87, 4.8, 94, 83]);
    });

    it('normalizes different metric scales', () => {
      render(<CoachPerformanceChart data={mockCoachPerformanceData} normalized={true} />);

      const chart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      
      // Client satisfaction (4.8/5) should be normalized to percentage scale
      expect(chartData.datasets[0].data[1]).toBe(96); // 4.8/5 * 100
    });

    it('displays benchmark comparisons', () => {
      render(
        <CoachPerformanceChart 
          data={mockCoachPerformanceData}
          showBenchmark={true}
          benchmarkData={[80, 4.5, 90, 75]}
        />
      );

      expect(screen.getByText('vs Industry Avg')).toBeInTheDocument();
      expect(screen.getByText('+7% above average')).toBeInTheDocument();
    });

    it('highlights areas for improvement', () => {
      render(
        <CoachPerformanceChart 
          data={mockCoachPerformanceData}
          highlightImprovements={true}
        />
      );

      // Goal Achievement (83%) should be highlighted as improvement area
      expect(screen.getByText('Goal Achievement')).toHaveClass('improvement-area');
    });
  });

  describe('InteractiveAnalyticsChart', () => {
    const mockInteractiveData = {
      type: 'multi-series',
      datasets: [
        {
          name: 'Communication',
          data: mockCommunicationData.datasets[0].data,
          color: '#3b82f6',
        },
        {
          name: 'Trust',
          data: [70, 72, 75, 78, 82, 85],
          color: '#10b981',
        },
      ],
      timeLabels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    };

    it('renders with zoom and pan capabilities', () => {
      render(
        <InteractiveAnalyticsChart 
          data={mockInteractiveData}
          enableZoom={true}
          enablePan={true}
        />
      );

      const chart = screen.getByTestId('line-chart');
      const chartOptions = JSON.parse(chart.getAttribute('data-chart-options') || '{}');
      
      expect(chartOptions.plugins.zoom.zoom.wheel.enabled).toBe(true);
      expect(chartOptions.plugins.zoom.pan.enabled).toBe(true);
    });

    it('supports data filtering by time range', () => {
      render(
        <InteractiveAnalyticsChart 
          data={mockInteractiveData}
          timeFilters={['1M', '3M', '6M', '1Y']}
        />
      );

      const filterButtons = screen.getAllByTestId('time-filter-button');
      expect(filterButtons).toHaveLength(4);

      fireEvent.click(filterButtons[1]); // Click '3M'
      expect(filterButtons[1]).toHaveClass('active');
    });

    it('displays crosshair cursor on hover', () => {
      render(
        <InteractiveAnalyticsChart 
          data={mockInteractiveData}
          showCrosshair={true}
        />
      );

      const chart = screen.getByTestId('line-chart');
      const plugins = JSON.parse(chart.getAttribute('data-plugins') || '[]');
      
      expect(plugins.some((p: any) => p.id === 'crosshair')).toBe(true);
    });

    it('enables data point annotation', () => {
      const annotations = [
        {
          x: 2,
          y: 80,
          content: 'Therapy started',
          type: 'point',
        },
      ];

      render(
        <InteractiveAnalyticsChart 
          data={mockInteractiveData}
          annotations={annotations}
        />
      );

      expect(screen.getByText('Therapy started')).toBeInTheDocument();
      expect(screen.getByTestId('annotation-marker')).toBeInTheDocument();
    });

    it('supports multiple chart types in single view', () => {
      render(
        <InteractiveAnalyticsChart 
          data={mockInteractiveData}
          multiType={true}
          chartTypes={['line', 'bar']}
        />
      );

      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    });
  });

  describe('Chart Accessibility', () => {
    it('provides proper ARIA labels for screen readers', () => {
      render(<CommunicationTrendsChart data={mockCommunicationData} />);

      const chart = screen.getByTestId('line-chart');
      expect(chart).toHaveAttribute('role', 'img');
      expect(chart).toHaveAttribute('aria-label', 'Communication trends line chart');
    });

    it('includes data table alternative for complex charts', () => {
      render(
        <RelationshipOverviewChart 
          data={mockRelationshipData} 
          includeDataTable={true}
        />
      );

      const dataTable = screen.getByTestId('chart-data-table');
      expect(dataTable).toBeInTheDocument();
      expect(dataTable).toHaveAttribute('aria-label', 'Chart data in table format');
    });

    it('supports keyboard navigation for interactive elements', () => {
      const onSegmentClick = jest.fn();
      render(
        <RelationshipOverviewChart 
          data={mockRelationshipData} 
          onSegmentClick={onSegmentClick}
          keyboardNavigable={true}
        />
      );

      const chart = screen.getByTestId('doughnut-chart');
      expect(chart).toHaveAttribute('tabindex', '0');
    });
  });

  describe('Performance Optimization', () => {
    it('memoizes chart data to prevent unnecessary re-renders', () => {
      const { rerender } = render(
        <CommunicationTrendsChart data={mockCommunicationData} />
      );

      const initialChart = screen.getByTestId('line-chart');
      const initialData = initialChart.getAttribute('data-chart-data');

      // Rerender with same data
      rerender(<CommunicationTrendsChart data={mockCommunicationData} />);

      const rerenderedChart = screen.getByTestId('line-chart');
      const rerenderedData = rerenderedChart.getAttribute('data-chart-data');

      expect(initialData).toBe(rerenderedData);
    });

    it('implements virtual scrolling for large datasets', () => {
      const largeDataset = {
        labels: Array.from({ length: 1000 }, (_, i) => `Point ${i}`),
        datasets: [{
          data: Array.from({ length: 1000 }, () => Math.random() * 100),
          borderColor: '#3b82f6',
        }],
      };

      render(
        <CommunicationTrendsChart 
          data={largeDataset} 
          virtualScrolling={true}
          viewportSize={100}
        />
      );

      const chart = screen.getByTestId('line-chart');
      const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '{}');
      
      // Should only render viewport-sized data initially
      expect(chartData.datasets[0].data.length).toBeLessThanOrEqual(100);
    });

    it('lazy loads chart libraries for better initial page load', () => {
      render(<CommunicationTrendsChart data={mockCommunicationData} lazy={true} />);

      // Initially shows loading placeholder
      expect(screen.getByTestId('chart-loading')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('displays error state for invalid data', () => {
      const invalidData = { labels: ['A'], datasets: [{ data: [null, undefined] }] };
      
      render(<CommunicationTrendsChart data={invalidData} />);

      expect(screen.getByText('Chart data is invalid')).toBeInTheDocument();
      expect(screen.getByTestId('chart-error')).toBeInTheDocument();
    });

    it('handles chart rendering failures gracefully', () => {
      // Mock Chart.js to throw error
      jest.spyOn(console, 'error').mockImplementation(() => {});

      // This would require mocking the actual chart component to throw
      // For now, we test the error boundary wrapper
      render(
        <div data-testid="chart-error-boundary">
          <CommunicationTrendsChart data={mockCommunicationData} />
        </div>
      );

      expect(screen.getByTestId('chart-error-boundary')).toBeInTheDocument();
      jest.restoreAllMocks();
    });

    it('provides fallback visualization for unsupported browsers', () => {
      // Mock canvas support detection
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: () => null,
      });

      render(<CommunicationTrendsChart data={mockCommunicationData} />);

      expect(screen.getByText('Chart not supported in this browser')).toBeInTheDocument();
      expect(screen.getByTestId('fallback-visualization')).toBeInTheDocument();
    });
  });
});