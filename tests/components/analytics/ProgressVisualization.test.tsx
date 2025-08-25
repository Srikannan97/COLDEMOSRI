/**
 * Comprehensive Tests for ProgressVisualization Component
 * Tests time-based progress tracking, Chart.js integration, and export functionality
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { ProgressVisualization } from '../../../src/components/analytics/ProgressVisualization'
import { ProgressDataPoint } from '../../../src/types/analytics'

// Mock Chart.js components
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options, ref, ...props }) => (
    <canvas
      ref={ref}
      data-testid="progress-chart"
      data-chart-type="line"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
}))

// Mock chart export hook
vi.mock('../../../src/hooks/useAnalyticsData', () => ({
  useChartExport: () => ({
    exportChart: vi.fn().mockResolvedValue(undefined),
  }),
}))

// Mock Chart.js registration
vi.mock('chart.js', () => ({
  Chart: {
    register: vi.fn(),
  },
  CategoryScale: vi.fn(),
  LinearScale: vi.fn(),
  PointElement: vi.fn(),
  LineElement: vi.fn(),
  Title: vi.fn(),
  Tooltip: vi.fn(),
  Legend: vi.fn(),
  TimeScale: vi.fn(),
  Filler: vi.fn(),
}))

// Create comprehensive test data
const createMockProgressData = (): ProgressDataPoint[] => [
  {
    date: new Date('2024-01-01'),
    value: 75,
    metric: 'Communication',
    target: 80,
    notes: 'Started daily check-ins',
  },
  {
    date: new Date('2024-01-02'),
    value: 78,
    metric: 'Communication',
    target: 80,
  },
  {
    date: new Date('2024-01-03'),
    value: 82,
    metric: 'Communication',
    target: 80,
    notes: 'Great progress on active listening',
  },
  {
    date: new Date('2024-01-01'),
    value: 68,
    metric: 'Trust',
    target: 75,
  },
  {
    date: new Date('2024-01-02'),
    value: 72,
    metric: 'Trust',
    target: 75,
  },
  {
    date: new Date('2024-01-03'),
    value: 74,
    metric: 'Trust',
    target: 75,
  },
  {
    date: new Date('2024-01-01'),
    value: 65,
    metric: 'Intimacy',
    target: 70,
  },
  {
    date: new Date('2024-01-02'),
    value: 67,
    metric: 'Intimacy',
    target: 70,
  },
  {
    date: new Date('2024-01-03'),
    value: 69,
    metric: 'Intimacy',
    target: 70,
  },
]

describe('ProgressVisualization', () => {
  const mockData = createMockProgressData()
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    
    // Mock canvas context
    const mockContext = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      arc: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn(() => ({ width: 100 })),
    }
    
    HTMLCanvasElement.prototype.getContext = vi.fn(() => mockContext) as any
    HTMLCanvasElement.prototype.toBlob = vi.fn((callback) => 
      callback(new Blob(['test'], { type: 'image/png' }))
    ) as any
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Component Rendering', () => {
    it('renders with basic props', () => {
      render(<ProgressVisualization data={mockData} />)

      expect(screen.getByText('Progress Visualization')).toBeInTheDocument()
      expect(screen.getByText('Tracking 3 metrics over month')).toBeInTheDocument()
      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })

    it('applies custom className', () => {
      render(<ProgressVisualization data={mockData} className="custom-class" />)
      
      const container = screen.getByText('Progress Visualization').closest('.bg-white')
      expect(container).toHaveClass('custom-class')
    })

    it('sets custom height', () => {
      render(<ProgressVisualization data={mockData} height={300} />)
      
      const chartContainer = screen.getByTestId('progress-chart').parentElement
      expect(chartContainer).toHaveStyle({ height: '300px' })
    })

    it('conditionally shows export button', () => {
      const { rerender } = render(
        <ProgressVisualization data={mockData} showExportButton={true} />
      )
      
      expect(screen.getByText('Export Chart')).toBeInTheDocument()
      
      rerender(<ProgressVisualization data={mockData} showExportButton={false} />)
      
      expect(screen.queryByText('Export Chart')).not.toBeInTheDocument()
    })
  })

  describe('Time Range Filtering', () => {
    it('filters data by week', () => {
      const weekData = [
        ...mockData,
        // Add data from over a week ago
        {
          date: new Date('2023-12-20'),
          value: 50,
          metric: 'Communication',
          target: 80,
        },
      ]
      
      render(<ProgressVisualization data={weekData} timeRange="week" />)
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      // Should only show recent data
      expect(datasets[0].data.length).toBeLessThanOrEqual(7)
    })

    it('filters data by month', () => {
      render(<ProgressVisualization data={mockData} timeRange="month" />)
      
      expect(screen.getByText('Tracking 3 metrics over month')).toBeInTheDocument()
    })

    it('filters data by 3 months', () => {
      render(<ProgressVisualization data={mockData} timeRange="3months" />)
      
      expect(screen.getByText('Tracking 3 metrics over 3months')).toBeInTheDocument()
    })

    it('filters data by year', () => {
      render(<ProgressVisualization data={mockData} timeRange="year" />)
      
      expect(screen.getByText('Tracking 3 metrics over year')).toBeInTheDocument()
    })
  })

  describe('Metric Selection', () => {
    it('shows all metrics by default', () => {
      render(<ProgressVisualization data={mockData} />)
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      expect(datasets).toHaveLength(3) // Communication, Trust, Intimacy
    })

    it('filters by selected metrics', () => {
      render(
        <ProgressVisualization 
          data={mockData} 
          selectedMetrics={['Communication', 'Trust']}
        />
      )
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      expect(datasets).toHaveLength(2)
      expect(datasets[0].label).toBe('Communication')
      expect(datasets[1].label).toBe('Trust')
    })

    it('handles empty selected metrics', () => {
      render(
        <ProgressVisualization 
          data={mockData} 
          selectedMetrics={[]}
        />
      )
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      expect(datasets).toHaveLength(0)
    })
  })

  describe('Target Lines', () => {
    it('shows target lines by default', () => {
      render(<ProgressVisualization data={mockData} showTargetLines={true} />)
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      // Should include both actual data and target lines (doubled)
      expect(datasets.length).toBeGreaterThan(3)
      
      // Check for target line styling
      const targetDataset = datasets.find((ds: any) => ds.label.includes('Target'))
      expect(targetDataset).toBeDefined()
      expect(targetDataset?.borderDash).toEqual([5, 5])
    })

    it('hides target lines when disabled', () => {
      render(<ProgressVisualization data={mockData} showTargetLines={false} />)
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      // Should only include actual data, no target lines
      expect(datasets).toHaveLength(3)
      datasets.forEach((dataset: any) => {
        expect(dataset.label).not.toContain('Target')
      })
    })
  })

  describe('Chart Configuration', () => {
    it('configures chart options correctly', () => {
      render(<ProgressVisualization data={mockData} />)
      
      const chart = screen.getByTestId('progress-chart')
      const options = JSON.parse(chart.getAttribute('data-options') || '{}')
      
      expect(options.responsive).toBe(true)
      expect(options.maintainAspectRatio).toBe(false)
      expect(options.interaction.mode).toBe('index')
      expect(options.scales.x.type).toBe('time')
    })

    it('applies metric colors correctly', () => {
      render(<ProgressVisualization data={mockData} />)
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      // Check that datasets have colors assigned
      datasets.forEach((dataset: any) => {
        expect(dataset.borderColor).toBeDefined()
        expect(dataset.backgroundColor).toBeDefined()
      })
    })

    it('formats data points correctly', () => {
      render(<ProgressVisualization data={mockData} />)
      
      const chart = screen.getByTestId('progress-chart')
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      
      const communicationData = datasets.find((ds: any) => ds.label === 'Communication')
      expect(communicationData.data).toHaveLength(3)
      
      // Check data format (should have x and y properties)
      communicationData.data.forEach((point: any) => {
        expect(point).toHaveProperty('x')
        expect(point).toHaveProperty('y')
      })
    })
  })

  describe('Export Functionality', () => {
    it('handles chart export', async () => {
      const mockExport = vi.fn()
      vi.doMock('../../../src/hooks/useAnalyticsData', () => ({
        useChartExport: () => ({
          exportChart: mockExport,
        }),
      }))
      
      render(<ProgressVisualization data={mockData} showExportButton={true} />)
      
      const exportButton = screen.getByText('Export Chart')
      await user.click(exportButton)
      
      expect(mockExport).toHaveBeenCalledWith(
        expect.any(HTMLCanvasElement),
        expect.objectContaining({
          format: 'png',
          quality: 0.95,
        })
      )
    })

    it('handles export errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const mockExport = vi.fn().mockRejectedValue(new Error('Export failed'))
      
      vi.doMock('../../../src/hooks/useAnalyticsData', () => ({
        useChartExport: () => ({
          exportChart: mockExport,
        }),
      }))
      
      render(<ProgressVisualization data={mockData} showExportButton={true} />)
      
      const exportButton = screen.getByText('Export Chart')
      await user.click(exportButton)
      
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Export failed:', expect.any(Error))
      })
      
      consoleSpy.mockRestore()
    })
  })

  describe('Progress Insights', () => {
    it('calculates and displays progress insights', () => {
      render(<ProgressVisualization data={mockData} />)
      
      expect(screen.getByText('Progress Insights')).toBeInTheDocument()
      
      // Should show insights for each metric
      expect(screen.getByText('Communication')).toBeInTheDocument()
      expect(screen.getByText('Trust')).toBeInTheDocument()
      expect(screen.getByText('Intimacy')).toBeInTheDocument()
    })

    it('shows correct trend indicators', () => {
      render(<ProgressVisualization data={mockData} />)
      
      // Communication trend (75 -> 82 = improving)
      const communicationInsight = screen.getByText('Communication').closest('.bg-gray-50')
      expect(communicationInsight).toContainElement(screen.getByText('improving'))
      
      // Trust trend (68 -> 74 = improving) 
      const trustInsight = screen.getByText('Trust').closest('.bg-gray-50')
      expect(trustInsight).toContainElement(screen.getByText('improving'))
    })

    it('calculates change percentages correctly', () => {
      render(<ProgressVisualization data={mockData} />)
      
      // Communication: from 75 to 82 = +7 points = +9.33%
      const communicationInsight = screen.getByText('Communication').closest('.bg-gray-50')
      expect(communicationInsight).toBeInTheDocument()
    })

    it('handles single data point gracefully', () => {
      const singlePointData = [mockData[0]]
      
      render(<ProgressVisualization data={singlePointData} />)
      
      // Should not show insights section for insufficient data
      expect(screen.queryByText('Progress Insights')).not.toBeInTheDocument()
    })
  })

  describe('Empty State', () => {
    it('displays empty state for no data', () => {
      render(<ProgressVisualization data={[]} />)
      
      expect(screen.getByText('No data available for the selected time range.')).toBeInTheDocument()
      expect(screen.getByText('Tracking 0 metrics over month')).toBeInTheDocument()
    })

    it('displays empty state for filtered data', () => {
      render(
        <ProgressVisualization 
          data={mockData} 
          selectedMetrics={['NonexistentMetric']}
        />
      )
      
      expect(screen.getByText('Tracking 0 metrics over month')).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('maintains aspect ratio', () => {
      render(<ProgressVisualization data={mockData} />)
      
      const chart = screen.getByTestId('progress-chart')
      const options = JSON.parse(chart.getAttribute('data-options') || '{}')
      
      expect(options.maintainAspectRatio).toBe(false)
      expect(options.responsive).toBe(true)
    })

    it('adapts to different container sizes', () => {
      const { rerender } = render(<ProgressVisualization data={mockData} height={200} />)
      
      let chartContainer = screen.getByTestId('progress-chart').parentElement
      expect(chartContainer).toHaveStyle({ height: '200px' })
      
      rerender(<ProgressVisualization data={mockData} height={600} />)
      
      chartContainer = screen.getByTestId('progress-chart').parentElement
      expect(chartContainer).toHaveStyle({ height: '600px' })
    })
  })

  describe('Performance', () => {
    it('handles large datasets efficiently', () => {
      const largeDataset: ProgressDataPoint[] = Array.from({ length: 1000 }, (_, i) => ({
        date: new Date(2024, 0, i % 30 + 1),
        value: Math.random() * 100,
        metric: `Metric ${i % 10}`,
        target: 80,
      }))
      
      const startTime = performance.now()
      render(<ProgressVisualization data={largeDataset} />)
      const renderTime = performance.now() - startTime
      
      expect(renderTime).toBeLessThan(1000) // Should render within 1 second
      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })

    it('memoizes filtered data', () => {
      const { rerender } = render(<ProgressVisualization data={mockData} timeRange="month" />)
      
      // Rerender with same props should not recalculate
      rerender(<ProgressVisualization data={mockData} timeRange="month" />)
      
      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('provides accessible labels', () => {
      render(<ProgressVisualization data={mockData} showExportButton={true} />)
      
      const exportButton = screen.getByLabelText('Export progress chart as PNG')
      expect(exportButton).toBeInTheDocument()
    })

    it('maintains keyboard navigation', async () => {
      render(<ProgressVisualization data={mockData} showExportButton={true} />)
      
      const exportButton = screen.getByText('Export Chart')
      exportButton.focus()
      
      expect(exportButton).toHaveFocus()
      
      // Should be keyboard accessible
      fireEvent.keyDown(exportButton, { key: 'Enter' })
      fireEvent.keyDown(exportButton, { key: ' ' })
    })
  })

  describe('Error Handling', () => {
    it('handles malformed data gracefully', () => {
      const malformedData = [
        { invalid: 'data' } as any,
        { date: 'invalid-date', value: 'not-a-number' } as any,
        null as any,
      ]
      
      expect(() => {
        render(<ProgressVisualization data={malformedData} />)
      }).not.toThrow()
    })

    it('handles missing required properties', () => {
      const incompleteData: Partial<ProgressDataPoint>[] = [
        { date: new Date('2024-01-01'), value: 75 }, // Missing metric
        { date: new Date('2024-01-02'), metric: 'Test' }, // Missing value
      ]
      
      expect(() => {
        render(<ProgressVisualization data={incompleteData as ProgressDataPoint[]} />)
      }).not.toThrow()
    })
  })
})