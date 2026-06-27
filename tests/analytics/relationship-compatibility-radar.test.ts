import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelationshipCompatibilityRadar } from '../../src/components/analytics/RelationshipCompatibilityRadar';
import { CompatibilityData, RelationshipMetric } from '../../src/types/analytics';

// Mock Chart.js and react-chartjs-2
jest.mock('react-chartjs-2', () => ({
  Radar: jest.fn(({ data, options, ...props }) => (
    <div data-testid="radar-chart" {...props}>
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
      <div data-testid="chart-options">{JSON.stringify(options)}</div>
    </div>
  )),
}));

jest.mock('chart.js', () => ({
  Chart: {
    register: jest.fn(),
  },
  RadialLinearScale: jest.fn(),
  PointElement: jest.fn(),
  LineElement: jest.fn(),
  Filler: jest.fn(),
  Tooltip: jest.fn(),
  Legend: jest.fn(),
}));

// Mock the custom hook
jest.mock('../../src/hooks/useAnalyticsData', () => ({
  useChartExport: () => ({
    exportChart: jest.fn().mockResolvedValue(true),
  }),
}));

describe('RelationshipCompatibilityRadar', () => {
  const mockCompatibilityData: CompatibilityData = {
    metrics: [
      { category: 'communication', value: 85, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
      { category: 'intimacy', value: 92, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
      { category: 'trust', value: 78, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
      { category: 'compatibility', value: 89, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
      { category: 'goals', value: 95, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
      { category: 'support', value: 88, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
    ] as RelationshipMetric[],
    overallScore: 87.8,
    lastUpdated: new Date('2024-01-01'),
    userId: 'user-123',
  };

  const mockPartnerData: CompatibilityData = {
    metrics: [
      { category: 'communication', value: 90, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
      { category: 'intimacy', value: 87, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
      { category: 'trust', value: 82, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
      { category: 'compatibility', value: 85, maxValue: 100, trend: 'down', timestamp: '2024-01-01' },
      { category: 'goals', value: 91, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
      { category: 'support', value: 93, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
    ] as RelationshipMetric[],
    overallScore: 88.0,
    lastUpdated: new Date('2024-01-02'),
    userId: 'partner-456',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Rendering', () => {
    it('renders the radar chart component with basic data', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      expect(screen.getByText('Relationship Compatibility Analysis')).toBeInTheDocument();
      expect(screen.getByText('Overall Score:')).toBeInTheDocument();
      expect(screen.getByText('87.8%')).toBeInTheDocument();
      expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
    });

    it('displays export button when enabled', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData} 
          showExportButton={true}
        />
      );

      expect(screen.getByText('Export Chart')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /export chart as png/i })).toBeInTheDocument();
    });

    it('hides export button when disabled', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData} 
          showExportButton={false}
        />
      );

      expect(screen.queryByText('Export Chart')).not.toBeInTheDocument();
    });

    it('applies custom className', () => {
      const { container } = render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData} 
          className="custom-test-class"
        />
      );

      expect(container.firstChild).toHaveClass('custom-test-class');
    });

    it('sets custom height for the chart', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData} 
          height={600}
        />
      );

      const chartContainer = screen.getByTestId('radar-chart').parentElement;
      expect(chartContainer).toHaveStyle({ height: '600px' });
    });
  });

  describe('Data Visualization', () => {
    it('formats metrics correctly for chart display', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      const chartDataElement = screen.getByTestId('chart-data');
      const chartData = JSON.parse(chartDataElement.textContent || '{}');

      expect(chartData.labels).toEqual([
        'Communication', 'Intimacy', 'Trust', 'Compatibility', 'Goals', 'Support'
      ]);

      expect(chartData.datasets).toHaveLength(1);
      expect(chartData.datasets[0].label).toBe('Your Scores');
      expect(chartData.datasets[0].data).toEqual([85, 92, 78, 89, 95, 88]);
    });

    it('includes partner data when provided', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          partnerData={mockPartnerData}
        />
      );

      const chartDataElement = screen.getByTestId('chart-data');
      const chartData = JSON.parse(chartDataElement.textContent || '{}');

      expect(chartData.datasets).toHaveLength(2);
      expect(chartData.datasets[0].label).toBe('Your Scores');
      expect(chartData.datasets[1].label).toBe('Partner Scores');
      expect(chartData.datasets[1].data).toEqual([90, 87, 82, 85, 91, 93]);
    });

    it('handles missing categories gracefully', () => {
      const incompleteData: CompatibilityData = {
        ...mockCompatibilityData,
        metrics: [
          { category: 'communication', value: 85, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          { category: 'trust', value: 78, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          // Missing intimacy, compatibility, goals, support
        ] as RelationshipMetric[],
      };

      render(<RelationshipCompatibilityRadar data={incompleteData} />);

      const chartDataElement = screen.getByTestId('chart-data');
      const chartData = JSON.parse(chartDataElement.textContent || '{}');

      // Should have all categories with 0 for missing ones
      expect(chartData.datasets[0].data).toEqual([85, 0, 78, 0, 0, 0]);
    });

    it('configures chart options correctly', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          interactive={true}
        />
      );

      const chartOptionsElement = screen.getByTestId('chart-options');
      const chartOptions = JSON.parse(chartOptionsElement.textContent || '{}');

      expect(chartOptions.responsive).toBe(true);
      expect(chartOptions.maintainAspectRatio).toBe(false);
      expect(chartOptions.plugins.tooltip.enabled).toBe(true);
      expect(chartOptions.scales.r.suggestedMin).toBe(0);
      expect(chartOptions.scales.r.suggestedMax).toBe(100);
    });

    it('disables tooltip when not interactive', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          interactive={false}
        />
      );

      const chartOptionsElement = screen.getByTestId('chart-options');
      const chartOptions = JSON.parse(chartOptionsElement.textContent || '{}');

      expect(chartOptions.plugins.tooltip.enabled).toBe(false);
    });
  });

  describe('Insights Generation', () => {
    it('identifies and displays strengths correctly', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      expect(screen.getByText('Strengths')).toBeInTheDocument();
      
      // Should show top strengths (scores >= 80)
      expect(screen.getByText('Goals: 95.0%')).toBeInTheDocument();
      expect(screen.getByText('Intimacy: 92.0%')).toBeInTheDocument();
      expect(screen.getByText('Compatibility: 89.0%')).toBeInTheDocument();
    });

    it('identifies and displays areas for improvement', () => {
      const dataWithLowScores: CompatibilityData = {
        ...mockCompatibilityData,
        metrics: [
          { category: 'communication', value: 45, maxValue: 100, trend: 'down', timestamp: '2024-01-01' },
          { category: 'intimacy', value: 92, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
          { category: 'trust', value: 55, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          { category: 'compatibility', value: 89, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          { category: 'goals', value: 95, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
          { category: 'support', value: 88, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
        ] as RelationshipMetric[],
      };

      render(<RelationshipCompatibilityRadar data={dataWithLowScores} />);

      expect(screen.getByText('Areas for Growth')).toBeInTheDocument();
      expect(screen.getByText('Communication: 45.0%')).toBeInTheDocument();
      expect(screen.getByText('Trust: 55.0%')).toBeInTheDocument();
    });

    it('calculates overall score correctly', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      // Overall score should be the average of all metrics
      const expectedAverage = (85 + 92 + 78 + 89 + 95 + 88) / 6;
      expect(screen.getByText(`${expectedAverage.toFixed(1)}%`)).toBeInTheDocument();
    });

    it('limits displayed insights to top 3', () => {
      const dataWithManyStrengths: CompatibilityData = {
        ...mockCompatibilityData,
        metrics: [
          { category: 'communication', value: 95, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          { category: 'intimacy', value: 92, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
          { category: 'trust', value: 88, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          { category: 'compatibility', value: 89, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          { category: 'goals', value: 91, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
          { category: 'support', value: 85, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
        ] as RelationshipMetric[],
      };

      render(<RelationshipCompatibilityRadar data={dataWithManyStrengths} />);

      const strengthsSection = screen.getByText('Strengths').parentElement;
      const strengthItems = strengthsSection?.querySelectorAll('li');
      
      expect(strengthItems).toHaveLength(3);
    });
  });

  describe('Chart Export Functionality', () => {
    it('exports chart when export button is clicked', async () => {
      const mockExportChart = jest.fn().mockResolvedValue(true);
      jest.doMock('../../src/hooks/useAnalyticsData', () => ({
        useChartExport: () => ({
          exportChart: mockExportChart,
        }),
      }));

      const user = userEvent.setup();
      
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          showExportButton={true}
        />
      );

      const exportButton = screen.getByText('Export Chart');
      await user.click(exportButton);

      await waitFor(() => {
        expect(mockExportChart).toHaveBeenCalledWith(
          expect.any(Object), // canvas element
          {
            format: 'png',
            filename: expect.stringMatching(/^relationship-compatibility-\d{4}-\d{2}-\d{2}$/),
            quality: 0.95,
          }
        );
      });
    });

    it('handles export errors gracefully', async () => {
      const mockExportChart = jest.fn().mockRejectedValue(new Error('Export failed'));
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      jest.doMock('../../src/hooks/useAnalyticsData', () => ({
        useChartExport: () => ({
          exportChart: mockExportChart,
        }),
      }));

      const user = userEvent.setup();
      
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          showExportButton={true}
        />
      );

      const exportButton = screen.getByText('Export Chart');
      await user.click(exportButton);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Export failed:', expect.any(Error));
      });

      consoleSpy.mockRestore();
    });
  });

  describe('Partner Data Comparison', () => {
    it('shows partner comparison information', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          partnerData={mockPartnerData}
        />
      );

      expect(screen.getByText('Comparing with partner data from')).toBeInTheDocument();
      expect(screen.getByText('1/2/2024')).toBeInTheDocument(); // mockPartnerData lastUpdated date
    });

    it('uses different colors for partner data', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          partnerData={mockPartnerData}
        />
      );

      const chartDataElement = screen.getByTestId('chart-data');
      const chartData = JSON.parse(chartDataElement.textContent || '{}');

      expect(chartData.datasets[0].borderColor).toBe('rgba(59, 130, 246, 1)'); // User data (blue)
      expect(chartData.datasets[1].borderColor).toBe('rgba(236, 72, 153, 1)'); // Partner data (pink)
    });

    it('handles null partner data gracefully', () => {
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          partnerData={null}
        />
      );

      const chartDataElement = screen.getByTestId('chart-data');
      const chartData = JSON.parse(chartDataElement.textContent || '{}');

      expect(chartData.datasets).toHaveLength(1);
      expect(screen.queryByText('Comparing with partner data from')).not.toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('maintains responsive configuration', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      const chartOptionsElement = screen.getByTestId('chart-options');
      const chartOptions = JSON.parse(chartOptionsElement.textContent || '{}');

      expect(chartOptions.responsive).toBe(true);
      expect(chartOptions.maintainAspectRatio).toBe(false);
    });

    it('adapts to different screen sizes through CSS classes', () => {
      const { container } = render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      // Check for responsive grid classes
      expect(container.querySelector('.grid')).toBeInTheDocument();
      expect(container.querySelector('.md\\:grid-cols-2')).toBeInTheDocument();
    });
  });

  describe('Chart Configuration', () => {
    it('sets correct chart scales', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      const chartOptionsElement = screen.getByTestId('chart-options');
      const chartOptions = JSON.parse(chartOptionsElement.textContent || '{}');

      expect(chartOptions.scales.r.suggestedMin).toBe(0);
      expect(chartOptions.scales.r.suggestedMax).toBe(100);
      expect(chartOptions.scales.r.ticks.stepSize).toBe(20);
      expect(chartOptions.scales.r.ticks.maxTicksLimit).toBe(6);
    });

    it('configures legend properly', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      const chartOptionsElement = screen.getByTestId('chart-options');
      const chartOptions = JSON.parse(chartOptionsElement.textContent || '{}');

      expect(chartOptions.plugins.legend.position).toBe('top');
      expect(chartOptions.plugins.legend.labels.usePointStyle).toBe(true);
      expect(chartOptions.plugins.legend.labels.padding).toBe(20);
    });

    it('configures tooltips with custom formatting', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      const chartOptionsElement = screen.getByTestId('chart-options');
      const chartOptions = JSON.parse(chartOptionsElement.textContent || '{}');

      expect(chartOptions.plugins.tooltip.backgroundColor).toBe('rgba(0, 0, 0, 0.8)');
      expect(chartOptions.plugins.tooltip.cornerRadius).toBe(8);
      expect(chartOptions.plugins.tooltip.displayColors).toBe(true);
    });
  });

  describe('Data Validation', () => {
    it('handles empty metrics array', () => {
      const emptyData: CompatibilityData = {
        ...mockCompatibilityData,
        metrics: [],
      };

      render(<RelationshipCompatibilityRadar data={emptyData} />);

      const chartDataElement = screen.getByTestId('chart-data');
      const chartData = JSON.parse(chartDataElement.textContent || '{}');

      expect(chartData.datasets[0].data).toEqual([0, 0, 0, 0, 0, 0]);
      expect(screen.getByText('0.0%')).toBeInTheDocument(); // Overall score should be 0
    });

    it('handles metrics with invalid values', () => {
      const invalidData: CompatibilityData = {
        ...mockCompatibilityData,
        metrics: [
          { category: 'communication', value: -10, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          { category: 'intimacy', value: 150, maxValue: 100, trend: 'stable', timestamp: '2024-01-01' },
          { category: 'trust', value: NaN, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
        ] as RelationshipMetric[],
      };

      render(<RelationshipCompatibilityRadar data={invalidData} />);

      // Component should still render without crashing
      expect(screen.getByText('Relationship Compatibility Analysis')).toBeInTheDocument();
    });

    it('handles undefined maxValue gracefully', () => {
      const dataWithUndefinedMax: CompatibilityData = {
        ...mockCompatibilityData,
        metrics: [
          { category: 'communication', value: 85, maxValue: 100, trend: 'up', timestamp: '2024-01-01' },
          // @ts-ignore - Testing runtime behavior
          { category: 'intimacy', value: 92, maxValue: undefined, trend: 'stable', timestamp: '2024-01-01' },
        ] as RelationshipMetric[],
      };

      render(<RelationshipCompatibilityRadar data={dataWithUndefinedMax} />);

      expect(screen.getByText('Relationship Compatibility Analysis')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('provides proper aria labels for the chart', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      const exportButton = screen.queryByRole('button', { name: /export chart as png/i });
      if (exportButton) {
        expect(exportButton).toHaveAttribute('aria-label', 'Export chart as PNG');
      }
    });

    it('maintains semantic HTML structure', () => {
      render(<RelationshipCompatibilityRadar data={mockCompatibilityData} />);

      // Check for proper heading structure
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Relationship Compatibility Analysis');
      
      // Check for proper heading structure in insights
      expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
    });

    it('provides keyboard accessible export button', async () => {
      const user = userEvent.setup();
      
      render(
        <RelationshipCompatibilityRadar 
          data={mockCompatibilityData}
          showExportButton={true}
        />
      );

      const exportButton = screen.getByText('Export Chart');
      
      // Should be focusable
      exportButton.focus();
      expect(document.activeElement).toBe(exportButton);

      // Should be activatable with keyboard
      await user.keyboard('{Enter}');
      // Export function should be called (tested in export functionality tests)
    });
  });
});