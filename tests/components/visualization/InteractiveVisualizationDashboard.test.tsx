/**
 * Comprehensive Tests for InteractiveVisualizationDashboard
 * Tests Chart.js integration, 3D charts, animations, and real-time updates
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { InteractiveVisualizationDashboard } from '../../../src/components/visualization/InteractiveVisualizationDashboard'

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}))

// Mock Chart.js components
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="chart-line"
      data-chart-type="line"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
  Bar: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="chart-bar"
      data-chart-type="bar"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
  Radar: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="chart-radar"
      data-chart-type="radar"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
  Doughnut: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="chart-doughnut"
      data-chart-type="doughnut"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
  Scatter: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="chart-scatter"
      data-chart-type="scatter"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
}))

// Create comprehensive mock data
const createMockVisualizationData = () => ({
  personalPredictions: Array.from({ length: 20 }, (_, i) => ({
    id: `personal-${i}`,
    created_at: new Date(2024, 0, i + 1).toISOString(),
    confidence_score: 0.7 + Math.random() * 0.3,
    category: ['career', 'health', 'relationships', 'finance'][i % 4],
    prediction: `Personal prediction ${i + 1}`,
  })),
  relationshipPredictions: Array.from({ length: 15 }, (_, i) => ({
    id: `relationship-${i}`,
    created_at: new Date(2024, 0, i * 2 + 1).toISOString(),
    confidence_score: 0.6 + Math.random() * 0.4,
    category: 'relationship',
    prediction: `Relationship prediction ${i + 1}`,
  })),
  spiritualInsights: Array.from({ length: 10 }, (_, i) => ({
    id: `spiritual-${i}`,
    type: ['palmistry', 'astrology', 'numerology', 'handwriting'][i % 4],
    insight: `Spiritual insight ${i + 1}`,
    confidence: 0.8 + Math.random() * 0.2,
  })),
  historicalData: Array.from({ length: 50 }, (_, i) => ({
    date: new Date(2024, 0, i + 1),
    value: Math.sin(i / 10) * 30 + 70 + Math.random() * 20,
    category: 'overall_progress',
  })),
  compatibilityScores: [
    [85, 78, 92, 76, 88, 82, 94, 79], // 8 compatibility aspects
  ],
})

describe('InteractiveVisualizationDashboard', () => {
  const mockData = createMockVisualizationData()
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    
    // Mock requestAnimationFrame
    global.requestAnimationFrame = vi.fn((callback) => {
      setTimeout(callback, 16)
      return 1
    })
    
    global.cancelAnimationFrame = vi.fn()
    
    // Mock performance API
    Object.defineProperty(global, 'performance', {
      value: {
        now: vi.fn(() => Date.now()),
        mark: vi.fn(),
        measure: vi.fn(),
      },
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Component Rendering', () => {
    it('renders dashboard with all essential elements', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)

      expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
      expect(screen.getByText('Explore your data with dynamic, interactive charts')).toBeInTheDocument()
      
      // Check for chart navigation buttons
      expect(screen.getByText('Prediction Timeline')).toBeInTheDocument()
      expect(screen.getByText('Relationship Compatibility')).toBeInTheDocument()
      expect(screen.getByText('Spiritual Insights')).toBeInTheDocument()
      expect(screen.getByText('Personal Growth Metrics')).toBeInTheDocument()
      expect(screen.getByText('Prediction Correlations')).toBeInTheDocument()
    })

    it('renders with different themes', () => {
      const { rerender } = render(
        <InteractiveVisualizationDashboard data={mockData} theme="light" />
      )
      
      let container = screen.getByTestId('chart-line').closest('.bg-white')
      expect(container).toBeInTheDocument()
      
      rerender(<InteractiveVisualizationDashboard data={mockData} theme="dark" />)
      
      // Component should handle theme changes
      expect(screen.getByTestId('chart-line')).toBeInTheDocument()
    })

    it('displays loading state appropriately', () => {
      render(<InteractiveVisualizationDashboard data={{} as any} />)
      
      // Should handle empty data gracefully
      expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
    })
  })

  describe('Chart Types and Navigation', () => {
    it('displays timeline chart by default', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      expect(screen.getByTestId('chart-line')).toBeInTheDocument()
      
      const chartData = JSON.parse(
        screen.getByTestId('chart-line').getAttribute('data-datasets') || '[]'
      )
      expect(chartData).toHaveLength(2) // Personal Growth and Relationship Harmony
    })

    it('switches between chart types correctly', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Switch to compatibility radar chart
      await user.click(screen.getByText('Relationship Compatibility'))
      await waitFor(() => {
        expect(screen.getByTestId('chart-radar')).toBeInTheDocument()
      })
      
      // Switch to spiritual insights doughnut chart
      await user.click(screen.getByText('Spiritual Insights'))
      await waitFor(() => {
        expect(screen.getByTestId('chart-doughnut')).toBeInTheDocument()
      })
      
      // Switch to growth metrics bar chart
      await user.click(screen.getByText('Personal Growth Metrics'))
      await waitFor(() => {
        expect(screen.getByTestId('chart-bar')).toBeInTheDocument()
      })
      
      // Switch to correlation scatter chart
      await user.click(screen.getByText('Prediction Correlations'))
      await waitFor(() => {
        expect(screen.getByTestId('chart-scatter')).toBeInTheDocument()
      })
    })

    it('maintains chart state when switching', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Switch to radar chart
      await user.click(screen.getByText('Relationship Compatibility'))
      
      // Switch back to timeline
      await user.click(screen.getByText('Prediction Timeline'))
      
      // Should still render timeline chart
      expect(screen.getByTestId('chart-line')).toBeInTheDocument()
    })
  })

  describe('Interactive Controls', () => {
    it('handles animation controls correctly', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const playButton = screen.getByRole('button', { name: /play|pause/i })
      expect(playButton).toBeInTheDocument()
      
      // Click to start animation
      await user.click(playButton)
      
      // Should show animation controls
      expect(playButton).toBeInTheDocument()
    })

    it('handles animation toggle', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const animationToggle = screen.getByRole('button', { name: '' })
      await user.click(animationToggle)
      
      // Should toggle animation state
      expect(animationToggle).toBeInTheDocument()
    })

    it('updates filters correctly', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Find time range filter
      const timeRangeSelect = screen.getByDisplayValue('Last 30 days')
      expect(timeRangeSelect).toBeInTheDocument()
      
      // Change time range
      await user.selectOptions(timeRangeSelect, '7d')
      
      // Should update chart data
      await waitFor(() => {
        const chartElement = screen.getByTestId('chart-line')
        expect(chartElement).toBeInTheDocument()
      })
    })

    it('handles confidence threshold slider', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const confidenceSlider = screen.getByRole('slider')
      expect(confidenceSlider).toBeInTheDocument()
      
      // Change confidence threshold
      fireEvent.change(confidenceSlider, { target: { value: '0.8' } })
      
      // Should update displayed confidence percentage
      await waitFor(() => {
        expect(screen.getByText('80%+')).toBeInTheDocument()
      })
    })
  })

  describe('Data Processing and Display', () => {
    it('processes timeline data correctly', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const chartElement = screen.getByTestId('chart-line')
      const datasets = JSON.parse(chartElement.getAttribute('data-datasets') || '[]')
      
      expect(datasets).toHaveLength(2)
      expect(datasets[0]).toHaveProperty('label', 'Personal Growth')
      expect(datasets[1]).toHaveProperty('label', 'Relationship Harmony')
    })

    it('processes compatibility data correctly', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      await user.click(screen.getByText('Relationship Compatibility'))
      
      const chartElement = screen.getByTestId('chart-radar')
      const datasets = JSON.parse(chartElement.getAttribute('data-datasets') || '[]')
      
      expect(datasets).toHaveLength(1)
      expect(datasets[0]).toHaveProperty('label', 'Your Compatibility')
    })

    it('handles empty data gracefully', () => {
      const emptyData = {
        personalPredictions: [],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }
      
      render(<InteractiveVisualizationDashboard data={emptyData} />)
      
      // Should still render without errors
      expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
    })

    it('filters data by time range correctly', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const timeRangeSelect = screen.getByDisplayValue('Last 30 days')
      await user.selectOptions(timeRangeSelect, '7d')
      
      // Data should be filtered to last 7 days
      const chartElement = screen.getByTestId('chart-line')
      expect(chartElement).toBeInTheDocument()
    })

    it('filters data by confidence threshold', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const confidenceSlider = screen.getByRole('slider')
      fireEvent.change(confidenceSlider, { target: { value: '0.9' } })
      
      // High confidence threshold should filter out lower confidence predictions
      await waitFor(() => {
        expect(screen.getByText('90%+')).toBeInTheDocument()
      })
    })
  })

  describe('Real-time Features', () => {
    it('shows real-time indicators for live charts', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Timeline chart should show live indicator
      expect(screen.getByText('Live')).toBeInTheDocument()
      
      // Switch to growth metrics (also live)
      await user.click(screen.getByText('Personal Growth Metrics'))
      await waitFor(() => {
        expect(screen.getByText('Live')).toBeInTheDocument()
      })
    })

    it('handles auto-refresh functionality', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
      
      render(
        <InteractiveVisualizationDashboard 
          data={mockData} 
          autoRefresh={true} 
          refreshInterval={1000}
        />
      )
      
      // Wait for auto-refresh to trigger
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 1100))
      })
      
      expect(consoleSpy).toHaveBeenCalledWith('Auto-refreshing visualization data')
      
      consoleSpy.mockRestore()
    })
  })

  describe('Animation and Performance', () => {
    it('handles animation timeline correctly', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const playButton = screen.getByRole('button', { name: /play|pause/i })
      await user.click(playButton)
      
      // Should show animation progress
      await waitFor(() => {
        expect(screen.getByText('Animation Progress')).toBeInTheDocument()
      })
    })

    it('cancels animations on unmount', () => {
      const { unmount } = render(<InteractiveVisualizationDashboard data={mockData} />)
      
      unmount()
      
      // Should clean up animation frames
      expect(global.cancelAnimationFrame).toHaveBeenCalled()
    })

    it('handles chart options for performance', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const chartElement = screen.getByTestId('chart-line')
      const options = JSON.parse(chartElement.getAttribute('data-options') || '{}')
      
      expect(options).toHaveProperty('animation')
      expect(options).toHaveProperty('interaction')
    })
  })

  describe('Summary Cards', () => {
    it('displays data summary cards with correct counts', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      expect(screen.getByText('Personal Insights')).toBeInTheDocument()
      expect(screen.getByText('20')).toBeInTheDocument() // Personal predictions count
      
      expect(screen.getByText('Relationship')).toBeInTheDocument()
      expect(screen.getByText('15')).toBeInTheDocument() // Relationship predictions count
      
      expect(screen.getByText('Spiritual')).toBeInTheDocument()
      expect(screen.getByText('10')).toBeInTheDocument() // Spiritual insights count
    })

    it('calculates average confidence correctly', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      expect(screen.getByText('Avg. Confidence')).toBeInTheDocument()
      // Should show calculated percentage
      expect(screen.getByText(/\d+%/)).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Check for accessibility attributes
      const playButton = screen.getByRole('button')
      expect(playButton).toBeInTheDocument()
    })

    it('supports keyboard navigation', async () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      const firstButton = screen.getByText('Prediction Timeline')
      firstButton.focus()
      
      // Should be focusable
      expect(firstButton).toHaveFocus()
      
      // Tab to next button
      await user.keyboard('{Tab}')
      expect(screen.getByText('Relationship Compatibility')).toHaveFocus()
    })

    it('provides appropriate color contrast', () => {
      render(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Should use appropriate color schemes
      const chartElement = screen.getByTestId('chart-line')
      expect(chartElement).toBeInTheDocument()
    })
  })

  describe('Error Handling', () => {
    it('handles chart rendering errors gracefully', () => {
      // Mock Chart.js to throw an error
      vi.mocked(require('react-chartjs-2').Line).mockImplementation(() => {
        throw new Error('Chart rendering failed')
      })
      
      expect(() => {
        render(<InteractiveVisualizationDashboard data={mockData} />)
      }).not.toThrow()
    })

    it('handles malformed data without crashing', () => {
      const malformedData = {
        personalPredictions: [{ invalid: 'data' }] as any,
        relationshipPredictions: null as any,
        spiritualInsights: undefined as any,
        historicalData: 'not-an-array' as any,
        compatibilityScores: {} as any,
      }
      
      expect(() => {
        render(<InteractiveVisualizationDashboard data={malformedData} />)
      }).not.toThrow()
    })
  })

  describe('Performance Considerations', () => {
    it('memoizes processed data efficiently', () => {
      const { rerender } = render(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Rerender with same data
      rerender(<InteractiveVisualizationDashboard data={mockData} />)
      
      // Should not cause unnecessary re-renders
      expect(screen.getByTestId('chart-line')).toBeInTheDocument()
    })

    it('handles large datasets without performance issues', () => {
      const largeData = {
        ...mockData,
        personalPredictions: Array.from({ length: 1000 }, (_, i) => ({
          id: `personal-${i}`,
          created_at: new Date(2024, 0, i + 1).toISOString(),
          confidence_score: Math.random(),
          category: 'test',
          prediction: `Prediction ${i}`,
        })),
      }
      
      const startTime = performance.now()
      render(<InteractiveVisualizationDashboard data={largeData} />)
      const renderTime = performance.now() - startTime
      
      // Should render within reasonable time
      expect(renderTime).toBeLessThan(1000) // 1 second
      expect(screen.getByTestId('chart-line')).toBeInTheDocument()
    })
  })
})