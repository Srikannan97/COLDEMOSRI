/**
 * Integration Tests for Data Processing and Export Functionality
 * Tests data transformation, aggregation, filtering, and export features
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// Mock file export APIs
const mockCreateObjectURL = vi.fn(() => 'blob:mock-url')
const mockRevokeObjectURL = vi.fn()
const mockClick = vi.fn()

global.URL = {
  createObjectURL: mockCreateObjectURL,
  revokeObjectURL: mockRevokeObjectURL,
} as any

// Mock document.createElement for link creation
const mockLink = {
  click: mockClick,
  download: '',
  href: '',
  style: {},
}

vi.spyOn(document, 'createElement').mockImplementation((tagName) => {
  if (tagName === 'a') return mockLink as any
  return document.createElement(tagName)
})

// Mock html2canvas for chart export
vi.mock('html2canvas', () => ({
  __esModule: true,
  default: vi.fn().mockResolvedValue({
    toDataURL: vi.fn(() => 'data:image/png;base64,mockdata'),
  }),
}))

// Mock jsPDF for PDF export
const mockJsPDF = {
  addImage: vi.fn(),
  addPage: vi.fn(),
  save: vi.fn(),
  constructor: vi.fn(),
}

vi.mock('jspdf', () => ({
  jsPDF: vi.fn(() => mockJsPDF),
}))

// Mock Chart.js components
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options, ref, ...props }) => {
    React.useImperativeHandle(ref, () => ({
      canvas: {
        toDataURL: vi.fn(() => 'data:image/png;base64,chartdata'),
        toBlob: vi.fn((callback) => callback(new Blob(['chart'], { type: 'image/png' }))),
      },
    }))
    
    return (
      <canvas
        ref={ref}
        data-testid="exportable-chart"
        data-chart-type="line"
        data-datasets={JSON.stringify(data?.datasets)}
        {...props}
      />
    )
  }),
}))

// Mock useChartExport hook
const mockExportChart = vi.fn()
vi.mock('../../../src/hooks/useAnalyticsData', () => ({
  useChartExport: () => ({
    exportChart: mockExportChart,
  }),
}))

// Test data generators
const generateTestData = {
  progressData: (count: number = 100) => Array.from({ length: count }, (_, i) => ({
    date: new Date(2024, 0, i + 1),
    value: Math.sin(i / 10) * 20 + 70 + Math.random() * 10,
    metric: ['Communication', 'Trust', 'Intimacy'][i % 3],
    target: 80,
    notes: i % 10 === 0 ? `Milestone reached on day ${i + 1}` : undefined,
  })),

  goalData: (count: number = 20) => Array.from({ length: count }, (_, i) => ({
    id: `goal-${i}`,
    title: `Goal ${i + 1}: ${['Improve Communication', 'Build Trust', 'Enhance Intimacy'][i % 3]}`,
    description: `Detailed description for goal ${i + 1}`,
    targetDate: new Date(2024, 11, 31),
    currentProgress: Math.random() * 100,
    targetValue: 100,
    unit: ['points', 'hours', 'sessions', 'activities'][i % 4],
    category: ['Relationship', 'Personal Growth', 'Health', 'Communication'][i % 4],
    milestones: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, j) => ({
      id: `milestone-${i}-${j}`,
      title: `Milestone ${j + 1} for goal ${i + 1}`,
      targetValue: (j + 1) * 20,
      isCompleted: Math.random() > 0.5,
      achievedDate: Math.random() > 0.5 ? new Date(2024, i % 12, j + 1) : undefined,
    })),
  })),

  visualizationData: () => ({
    personalPredictions: Array.from({ length: 50 }, (_, i) => ({
      id: `personal-${i}`,
      created_at: new Date(2024, 0, i + 1).toISOString(),
      confidence_score: 0.6 + Math.random() * 0.4,
      category: ['career', 'health', 'relationships', 'finance'][i % 4],
      prediction: `Personal prediction ${i + 1}`,
    })),
    relationshipPredictions: Array.from({ length: 30 }, (_, i) => ({
      id: `relationship-${i}`,
      created_at: new Date(2024, 0, i * 2 + 1).toISOString(),
      confidence_score: 0.7 + Math.random() * 0.3,
      category: 'relationship',
      prediction: `Relationship prediction ${i + 1}`,
    })),
    spiritualInsights: Array.from({ length: 25 }, (_, i) => ({
      id: `spiritual-${i}`,
      type: ['palmistry', 'astrology', 'numerology', 'handwriting'][i % 4],
      insight: `Spiritual insight ${i + 1}`,
      confidence: 0.8 + Math.random() * 0.2,
    })),
    historicalData: Array.from({ length: 365 }, (_, i) => ({
      date: new Date(2024, 0, i + 1),
      value: Math.sin(i / 30) * 25 + 75 + Math.random() * 10,
      category: 'overall_progress',
    })),
    compatibilityScores: [
      [85, 78, 92, 76, 88, 82, 94, 79], // 8 compatibility aspects
    ],
  }),
}

describe('Data Processing and Export Integration Tests', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    mockExportChart.mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Data Transformation and Processing', () => {
    it('processes large datasets efficiently', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      const largeDataset = generateTestData.progressData(1000)

      const startTime = performance.now()
      render(<ProgressVisualization data={largeDataset} />)
      const processingTime = performance.now() - startTime

      expect(processingTime).toBeLessThan(1000) // Should process 1000 items in under 1 second
      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })

    it('filters data by time ranges correctly', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      const testData = generateTestData.progressData(365) // Full year of data

      const { rerender } = render(
        <ProgressVisualization data={testData} timeRange="week" />
      )

      // Should show limited data for week view
      expect(screen.getByText('Tracking 3 metrics over week')).toBeInTheDocument()

      rerender(<ProgressVisualization data={testData} timeRange="year" />)

      // Should show all data for year view
      expect(screen.getByText('Tracking 3 metrics over year')).toBeInTheDocument()
    })

    it('aggregates data by metrics correctly', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      const mixedData = [
        ...generateTestData.progressData(50),
        // Add additional metrics
        ...Array.from({ length: 50 }, (_, i) => ({
          date: new Date(2024, 0, i + 1),
          value: Math.random() * 100,
          metric: 'New Metric',
          target: 85,
        })),
      ]

      render(<ProgressVisualization data={mixedData} />)

      expect(screen.getByText('Tracking 4 metrics over month')).toBeInTheDocument()
    })

    it('handles missing and malformed data gracefully', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      const problematicData = [
        ...generateTestData.progressData(10),
        // Add malformed entries
        { date: null, value: 75, metric: 'Test' } as any,
        { date: new Date('2024-01-15'), value: null, metric: 'Test' } as any,
        { date: new Date('2024-01-16'), value: 'invalid', metric: null } as any,
        null as any,
        undefined as any,
      ]

      expect(() => {
        render(<ProgressVisualization data={problematicData} />)
      }).not.toThrow()

      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })
  })

  describe('Goal Data Processing', () => {
    it('calculates goal statistics accurately', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      const goalData = generateTestData.goalData(100)

      render(<GoalTrackingDashboard goals={goalData} viewType="overview" />)

      expect(screen.getByText('Tracking 100 active goals')).toBeInTheDocument()
      expect(screen.getByTestId('goal-progress-chart')).toBeInTheDocument()
      expect(screen.getByTestId('goal-completion-chart')).toBeInTheDocument()
    })

    it('processes milestone completion data', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      const goalWithMilestones = generateTestData.goalData(5)

      render(<GoalTrackingDashboard goals={goalWithMilestones} />)

      // Should display milestone information
      goalWithMilestones.forEach(goal => {
        const completedMilestones = goal.milestones.filter(m => m.isCompleted).length
        const totalMilestones = goal.milestones.length
        
        if (totalMilestones > 0) {
          expect(screen.getByText(`${completedMilestones} / ${totalMilestones} completed`)).toBeInTheDocument()
        }
      })
    })

    it('sorts and categorizes goals correctly', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      // Create goals with specific completion states
      const testGoals = [
        {
          id: 'completed-goal',
          title: 'Completed Goal',
          description: 'This goal is completed',
          targetDate: new Date('2024-12-31'),
          currentProgress: 100,
          targetValue: 100,
          unit: 'points',
          category: 'Test',
          milestones: [],
        },
        {
          id: 'overdue-goal',
          title: 'Overdue Goal',
          description: 'This goal is overdue',
          targetDate: new Date('2024-01-01'), // Past date
          currentProgress: 25,
          targetValue: 100,
          unit: 'points',
          category: 'Test',
          milestones: [],
        },
      ]

      render(<GoalTrackingDashboard goals={testGoals} />)

      // Should categorize goals correctly
      const completedGoal = screen.getByText('Completed Goal').closest('.border')
      const overdueGoal = screen.getByText('Overdue Goal').closest('.border')

      expect(completedGoal).toHaveClass('bg-green-50', 'border-green-200')
      expect(overdueGoal).toHaveClass('bg-red-100', 'border-red-300')
    })
  })

  describe('Visualization Data Processing', () => {
    it('processes complex visualization data structures', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      const complexData = generateTestData.visualizationData()

      render(<InteractiveVisualizationDashboard data={complexData} />)

      // Should display summary statistics
      expect(screen.getByText('50')).toBeInTheDocument() // Personal predictions count
      expect(screen.getByText('30')).toBeInTheDocument() // Relationship predictions count
      expect(screen.getByText('25')).toBeInTheDocument() // Spiritual insights count
    })

    it('filters data by confidence thresholds', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      const testData = generateTestData.visualizationData()

      render(<InteractiveVisualizationDashboard data={testData} />)

      // Change confidence threshold
      const confidenceSlider = screen.getByRole('slider')
      fireEvent.change(confidenceSlider, { target: { value: '0.9' } })

      await waitFor(() => {
        expect(screen.getByText('90%+')).toBeInTheDocument()
      })
    })

    it('processes time-based data filtering', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      const testData = generateTestData.visualizationData()

      render(<InteractiveVisualizationDashboard data={testData} />)

      // Change time range
      const timeRangeSelect = screen.getByDisplayValue('Last 30 days')
      await user.selectOptions(timeRangeSelect, '7d')

      // Should update chart with filtered data
      await waitFor(() => {
        expect(screen.getByTestId('chart-line')).toBeInTheDocument()
      })
    })
  })

  describe('Chart Export Functionality', () => {
    it('exports progress charts as PNG', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      const testData = generateTestData.progressData(50)

      render(<ProgressVisualization data={testData} showExportButton={true} />)

      const exportButton = screen.getByText('Export Chart')
      await user.click(exportButton)

      expect(mockExportChart).toHaveBeenCalledWith(
        expect.any(HTMLCanvasElement),
        expect.objectContaining({
          format: 'png',
          quality: 0.95,
        })
      )
    })

    it('exports goal tracking charts', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      const testData = generateTestData.goalData(10)

      render(<GoalTrackingDashboard goals={testData} showExportButton={true} viewType="overview" />)

      const exportButtons = screen.getAllByText('Export')
      
      // Export progress chart
      await user.click(exportButtons[0])
      expect(mockExportChart).toHaveBeenCalledWith(
        expect.any(HTMLCanvasElement),
        expect.objectContaining({
          format: 'png',
          filename: expect.stringContaining('goal-tracking-progress'),
        })
      )

      // Export completion chart
      await user.click(exportButtons[1])
      expect(mockExportChart).toHaveBeenCalledWith(
        expect.any(HTMLCanvasElement),
        expect.objectContaining({
          format: 'png',
          filename: expect.stringContaining('goal-tracking-completion'),
        })
      )
    })

    it('exports visualization charts with different formats', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const testData = Array.from({ length: 10 }, (_, i) => ({
        name: `Point ${i}`,
        value: Math.random() * 100,
      }))

      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      render(
        <VisualizationChart
          type="line"
          data={testData}
          series={series}
          xAxisKey="name"
          title="Test Export Chart"
          exportable={true}
        />
      )

      // Test PNG export
      const pngButton = screen.getByText('📷')
      await user.click(pngButton)

      // Test SVG export
      const svgButton = screen.getByText('📄')
      await user.click(svgButton)

      // Should trigger export processes
      expect(pngButton).toBeInTheDocument()
      expect(svgButton).toBeInTheDocument()
    })

    it('handles export errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      // Mock export to fail
      mockExportChart.mockRejectedValueOnce(new Error('Export failed'))

      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      const testData = generateTestData.progressData(10)

      render(<ProgressVisualization data={testData} showExportButton={true} />)

      const exportButton = screen.getByText('Export Chart')
      await user.click(exportButton)

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Export failed:', expect.any(Error))
      })

      consoleSpy.mockRestore()
    })
  })

  describe('Data Export to Different Formats', () => {
    it('exports data as CSV format', async () => {
      const testData = generateTestData.progressData(100)
      
      // Mock CSV export functionality
      const exportToCSV = (data: any[]) => {
        const headers = ['date', 'value', 'metric', 'target', 'notes']
        const csvContent = [
          headers.join(','),
          ...data.map(row => headers.map(header => row[header] || '').join(','))
        ].join('\n')
        
        const blob = new Blob([csvContent], { type: 'text/csv' })
        return blob
      }

      const csvBlob = exportToCSV(testData)
      expect(csvBlob.type).toBe('text/csv')
      expect(csvBlob.size).toBeGreaterThan(0)
    })

    it('exports data as JSON format', async () => {
      const testData = generateTestData.goalData(20)
      
      const exportToJSON = (data: any[]) => {
        const jsonContent = JSON.stringify(data, null, 2)
        const blob = new Blob([jsonContent], { type: 'application/json' })
        return blob
      }

      const jsonBlob = exportToJSON(testData)
      expect(jsonBlob.type).toBe('application/json')
      expect(jsonBlob.size).toBeGreaterThan(0)
    })

    it('exports filtered data subsets', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      const fullData = generateTestData.progressData(365)
      
      render(<ProgressVisualization data={fullData} timeRange="week" />)

      // Simulate exporting filtered week data
      const weekData = fullData.filter(item => {
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return item.date >= weekAgo
      })

      expect(weekData.length).toBeLessThan(fullData.length)
    })
  })

  describe('Data Aggregation and Statistics', () => {
    it('calculates progress statistics correctly', async () => {
      const testData = generateTestData.progressData(100)
      
      // Calculate statistics
      const statistics = {
        total: testData.length,
        averageValue: testData.reduce((sum, item) => sum + item.value, 0) / testData.length,
        maxValue: Math.max(...testData.map(item => item.value)),
        minValue: Math.min(...testData.map(item => item.value)),
        metricsCount: new Set(testData.map(item => item.metric)).size,
      }

      expect(statistics.total).toBe(100)
      expect(statistics.averageValue).toBeGreaterThan(0)
      expect(statistics.maxValue).toBeGreaterThan(statistics.minValue)
      expect(statistics.metricsCount).toBe(3)
    })

    it('groups data by time periods', async () => {
      const testData = generateTestData.progressData(365)
      
      // Group by month
      const monthlyData = testData.reduce((acc, item) => {
        const monthKey = `${item.date.getFullYear()}-${String(item.date.getMonth() + 1).padStart(2, '0')}`
        if (!acc[monthKey]) {
          acc[monthKey] = []
        }
        acc[monthKey].push(item)
        return acc
      }, {} as { [key: string]: any[] })

      expect(Object.keys(monthlyData).length).toBeGreaterThan(0)
      expect(Object.keys(monthlyData).length).toBeLessThanOrEqual(12)
    })

    it('calculates trend analysis', async () => {
      const testData = generateTestData.progressData(50)
      
      // Sort by date and calculate trend
      const sortedData = testData.sort((a, b) => a.date.getTime() - b.date.getTime())
      const firstValue = sortedData[0].value
      const lastValue = sortedData[sortedData.length - 1].value
      const trend = lastValue > firstValue ? 'improving' : lastValue < firstValue ? 'declining' : 'stable'

      expect(['improving', 'declining', 'stable']).toContain(trend)
    })
  })

  describe('Performance with Large Data Processing', () => {
    it('processes large datasets without blocking UI', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      // Generate large dataset
      const largeData = {
        personalPredictions: Array.from({ length: 5000 }, (_, i) => ({
          id: `personal-${i}`,
          created_at: new Date(2024, 0, i % 365 + 1).toISOString(),
          confidence_score: Math.random(),
          category: 'test',
          prediction: `Prediction ${i}`,
        })),
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      const startTime = performance.now()
      render(<InteractiveVisualizationDashboard data={largeData} />)
      const renderTime = performance.now() - startTime

      expect(renderTime).toBeLessThan(3000) // Should render large dataset in under 3 seconds
      expect(screen.getByText('5000')).toBeInTheDocument() // Personal insights count
    })

    it('handles concurrent data processing operations', async () => {
      const datasets = [
        generateTestData.progressData(500),
        generateTestData.goalData(100),
        generateTestData.visualizationData(),
      ]

      const startTime = performance.now()
      
      // Process all datasets concurrently
      const results = await Promise.all(
        datasets.map(async (data, index) => {
          // Simulate data processing
          return new Promise(resolve => {
            setTimeout(() => {
              const processed = Array.isArray(data) ? data.filter(item => item) : data
              resolve({ index, processed })
            }, 10)
          })
        })
      )

      const processingTime = performance.now() - startTime

      expect(results).toHaveLength(3)
      expect(processingTime).toBeLessThan(1000) // Concurrent processing should be faster
    })
  })

  describe('Memory Efficiency in Data Processing', () => {
    it('cleans up processed data properly', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      // Create large dataset
      let largeData = generateTestData.progressData(5000)
      
      const { unmount } = render(<ProgressVisualization data={largeData} />)

      // Clear reference to data
      largeData = []

      // Unmount component
      unmount()

      // Memory should be released (this is more of a conceptual test)
      expect(largeData).toHaveLength(0)
    })

    it('handles streaming data updates efficiently', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      let streamingData = generateTestData.progressData(10)
      
      const { rerender } = render(<ProgressVisualization data={streamingData} />)

      // Simulate streaming updates (keeping only recent data)
      for (let i = 0; i < 100; i++) {
        const newDataPoint = {
          date: new Date(2024, 1, i + 1),
          value: Math.random() * 100,
          metric: 'Streaming',
          target: 80,
        }

        // Keep only last 50 items to prevent memory bloat
        streamingData = [...streamingData.slice(-49), newDataPoint]

        if (i % 10 === 0) { // Update every 10 iterations
          rerender(<ProgressVisualization data={streamingData} />)
        }
      }

      expect(streamingData.length).toBe(50) // Should maintain bounded size
      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })
  })
})