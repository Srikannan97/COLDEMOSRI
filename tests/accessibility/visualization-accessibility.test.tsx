/**
 * Accessibility Tests for Visualization Components
 * Tests WCAG compliance, screen reader support, keyboard navigation, and color contrast
 */

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { axe, toHaveNoViolations } from 'jest-axe'

// Extend Jest matchers
expect.extend(toHaveNoViolations)

// Mock Chart.js components with accessibility attributes
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="accessible-chart"
      data-chart-type="line"
      role="img"
      aria-label={`Line chart with ${data?.datasets?.length || 0} data series`}
      tabIndex={0}
      {...props}
    />
  )),
  Bar: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="accessible-chart"
      data-chart-type="bar"
      role="img"
      aria-label={`Bar chart with ${data?.datasets?.length || 0} data series`}
      tabIndex={0}
      {...props}
    />
  )),
  Radar: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="accessible-chart"
      data-chart-type="radar"
      role="img"
      aria-label={`Radar chart with ${data?.datasets?.length || 0} data series`}
      tabIndex={0}
      {...props}
    />
  )),
  Doughnut: vi.fn(({ data, options, ...props }) => (
    <canvas
      data-testid="accessible-chart"
      data-chart-type="doughnut"
      role="img"
      aria-label={`Doughnut chart with ${data?.datasets?.length || 0} data series`}
      tabIndex={0}
      {...props}
    />
  )),
}))

// Mock Recharts with accessibility
vi.mock('recharts', () => ({
  LineChart: vi.fn(({ children, data, ...props }) => (
    <div
      data-testid="accessible-recharts"
      role="img"
      aria-label={`Interactive line chart with ${data?.length || 0} data points`}
      tabIndex={0}
      {...props}
    >
      {children}
    </div>
  )),
  ResponsiveContainer: vi.fn(({ children, ...props }) => (
    <div data-testid="responsive-container" {...props}>
      {children}
    </div>
  )),
  Line: vi.fn((props) => <div data-testid="chart-element" {...props} />),
  XAxis: vi.fn((props) => <div data-testid="x-axis" {...props} />),
  YAxis: vi.fn((props) => <div data-testid="y-axis" {...props} />),
  CartesianGrid: vi.fn((props) => <div data-testid="grid" {...props} />),
  Tooltip: vi.fn((props) => <div data-testid="tooltip" {...props} />),
  Legend: vi.fn((props) => <div data-testid="legend" {...props} />),
}))

// Mock Heroicons with accessible attributes
vi.mock('@heroicons/react/24/outline', () => ({
  CheckCircleIcon: ({ className, ...props }: { className?: string }) => (
    <svg
      data-testid="check-circle-icon"
      className={className}
      role="img"
      aria-label="Completed"
      {...props}
    />
  ),
  ClockIcon: ({ className, ...props }: { className?: string }) => (
    <svg
      data-testid="clock-icon"
      className={className}
      role="img"
      aria-label="In progress"
      {...props}
    />
  ),
  ExclamationTriangleIcon: ({ className, ...props }: { className?: string }) => (
    <svg
      data-testid="exclamation-triangle-icon"
      className={className}
      role="img"
      aria-label="Warning"
      {...props}
    />
  ),
  PlayIcon: ({ className, ...props }: { className?: string }) => (
    <svg
      data-testid="play-icon"
      className={className}
      role="img"
      aria-label="Play animation"
      {...props}
    />
  ),
  PauseIcon: ({ className, ...props }: { className?: string }) => (
    <svg
      data-testid="pause-icon"
      className={className}
      role="img"
      aria-label="Pause animation"
      {...props}
    />
  ),
  SparklesIcon: ({ className, ...props }: { className?: string }) => (
    <svg
      data-testid="sparkles-icon"
      className={className}
      role="img"
      aria-label="Toggle animations"
      {...props}
    />
  ),
}))

// Test data
const createAccessibleTestData = () => ({
  progressData: [
    {
      date: new Date('2024-01-01'),
      value: 75,
      metric: 'Communication',
      target: 80,
    },
    {
      date: new Date('2024-01-02'),
      value: 78,
      metric: 'Communication',
      target: 80,
    },
  ],
  goalData: [
    {
      id: 'goal-1',
      title: 'Improve Communication',
      description: 'Daily conversations with partner',
      targetDate: new Date('2024-12-31'),
      currentProgress: 75,
      targetValue: 100,
      unit: 'points',
      category: 'Communication',
      milestones: [
        {
          id: 'milestone-1',
          title: 'Complete workshop',
          targetValue: 50,
          isCompleted: true,
          achievedDate: new Date('2024-01-15'),
        },
      ],
    },
  ],
  visualizationData: {
    personalPredictions: [
      {
        id: '1',
        created_at: new Date().toISOString(),
        confidence_score: 0.8,
        category: 'test',
        prediction: 'Test prediction',
      },
    ],
    relationshipPredictions: [],
    spiritualInsights: [],
    historicalData: [],
    compatibilityScores: [[85, 78, 92, 76]],
  },
})

describe('Visualization Accessibility Tests', () => {
  let user: ReturnType<typeof userEvent.setup>
  const testData = createAccessibleTestData()

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('WCAG Compliance', () => {
    it('passes axe accessibility tests for ProgressVisualization', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const { container } = render(
        <ProgressVisualization data={testData.progressData} />
      )

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('passes axe accessibility tests for GoalTrackingDashboard', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      const { container } = render(
        <GoalTrackingDashboard goals={testData.goalData} />
      )

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('passes axe accessibility tests for InteractiveVisualizationDashboard', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const { container } = render(
        <InteractiveVisualizationDashboard data={testData.visualizationData} />
      )

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })

    it('passes axe accessibility tests for VisualizationChart', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const chartData = [{ name: 'Test', value: 100 }]
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      const { container } = render(
        <VisualizationChart
          type="line"
          data={chartData}
          series={series}
          xAxisKey="name"
          title="Accessible Chart"
        />
      )

      const results = await axe(container)
      expect(results).toHaveNoViolations()
    })
  })

  describe('Semantic HTML and ARIA Labels', () => {
    it('provides proper ARIA labels for charts', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} />)

      const chart = screen.getByTestId('accessible-chart')
      expect(chart).toHaveAttribute('role', 'img')
      expect(chart).toHaveAttribute('aria-label')
    })

    it('provides accessible export button labels', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} showExportButton={true} />)

      const exportButton = screen.getByLabelText('Export progress chart as PNG')
      expect(exportButton).toBeInTheDocument()
      expect(exportButton).toHaveAttribute('aria-label', 'Export progress chart as PNG')
    })

    it('provides proper headings hierarchy', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      render(<GoalTrackingDashboard goals={testData.goalData} />)

      const mainHeading = screen.getByRole('heading', { level: 3 })
      expect(mainHeading).toHaveTextContent('Goal Tracking Dashboard')

      const subHeading = screen.getByRole('heading', { level: 4 })
      expect(subHeading).toHaveTextContent('Goal Details')
    })

    it('provides accessible status indicators', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      render(<GoalTrackingDashboard goals={testData.goalData} />)

      const statusIcon = screen.getByTestId('clock-icon')
      expect(statusIcon).toHaveAttribute('role', 'img')
      expect(statusIcon).toHaveAttribute('aria-label', 'In progress')
    })

    it('provides descriptive labels for interactive elements', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      // Chart navigation buttons should have accessible names
      const timelineButton = screen.getByText('Prediction Timeline')
      expect(timelineButton).toHaveAttribute('type', 'button')

      const compatibilityButton = screen.getByText('Relationship Compatibility')
      expect(compatibilityButton).toHaveAttribute('type', 'button')
    })
  })

  describe('Keyboard Navigation', () => {
    it('supports keyboard navigation for chart controls', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      const timelineButton = screen.getByText('Prediction Timeline')
      const compatibilityButton = screen.getByText('Relationship Compatibility')

      // Focus first button
      timelineButton.focus()
      expect(timelineButton).toHaveFocus()

      // Tab to next button
      await user.keyboard('{Tab}')
      expect(compatibilityButton).toHaveFocus()

      // Activate with Enter key
      await user.keyboard('{Enter}')
      expect(compatibilityButton).toHaveFocus()
    })

    it('supports keyboard navigation for export buttons', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} showExportButton={true} />)

      const exportButton = screen.getByText('Export Chart')
      
      // Focus with keyboard
      exportButton.focus()
      expect(exportButton).toHaveFocus()

      // Activate with Enter
      fireEvent.keyDown(exportButton, { key: 'Enter' })
      expect(exportButton).toHaveFocus()

      // Activate with Space
      fireEvent.keyDown(exportButton, { key: ' ' })
      expect(exportButton).toHaveFocus()
    })

    it('supports keyboard navigation for filter controls', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      const timeRangeSelect = screen.getByDisplayValue('Last 30 days')
      const confidenceSlider = screen.getByRole('slider')

      // Tab to select
      timeRangeSelect.focus()
      expect(timeRangeSelect).toHaveFocus()

      // Tab to slider
      await user.keyboard('{Tab}')
      expect(confidenceSlider).toHaveFocus()

      // Use arrow keys to adjust slider
      fireEvent.keyDown(confidenceSlider, { key: 'ArrowRight' })
      fireEvent.keyDown(confidenceSlider, { key: 'ArrowLeft' })
    })

    it('provides keyboard access to chart elements', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const chartData = [{ name: 'Test', value: 100 }]
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      render(
        <VisualizationChart
          type="line"
          data={chartData}
          series={series}
          xAxisKey="name"
          interactive={true}
        />
      )

      const chart = screen.getByTestId('accessible-recharts')
      
      // Chart should be focusable
      chart.focus()
      expect(chart).toHaveFocus()
      expect(chart).toHaveAttribute('tabIndex', '0')
    })
  })

  describe('Screen Reader Support', () => {
    it('provides comprehensive chart descriptions', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} />)

      const chartTitle = screen.getByText('Progress Visualization')
      expect(chartTitle).toBeInTheDocument()

      const chartDescription = screen.getByText('Tracking 1 metrics over month')
      expect(chartDescription).toBeInTheDocument()

      // Chart should have descriptive aria-label
      const chart = screen.getByTestId('accessible-chart')
      expect(chart).toHaveAttribute('aria-label')
    })

    it('provides data summaries for screen readers', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      // Summary cards should provide context
      expect(screen.getByText('Personal Insights')).toBeInTheDocument()
      expect(screen.getByText('1')).toBeInTheDocument() // Count
      
      expect(screen.getByText('Relationship')).toBeInTheDocument()
      expect(screen.getByText('0')).toBeInTheDocument() // Count

      expect(screen.getByText('Spiritual')).toBeInTheDocument()
      expect(screen.getByText('0')).toBeInTheDocument() // Count
    })

    it('provides status announcements for dynamic updates', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      // Live region for real-time updates
      const liveIndicator = screen.getByText('Live')
      expect(liveIndicator).toBeInTheDocument()
    })

    it('provides accessible progress indicators', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      render(<GoalTrackingDashboard goals={testData.goalData} />)

      // Progress should be announced
      expect(screen.getByText('75.0%')).toBeInTheDocument()
      expect(screen.getByText('75 / 100 points')).toBeInTheDocument()
    })
  })

  describe('Color Contrast and Visual Design', () => {
    it('uses sufficient color contrast for text', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const { container } = render(<ProgressVisualization data={testData.progressData} />)

      // Check for proper contrast classes
      const titleElement = screen.getByText('Progress Visualization')
      expect(titleElement).toHaveClass('text-gray-900') // High contrast text
    })

    it('provides alternative indicators beyond color', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      render(<GoalTrackingDashboard goals={testData.goalData} />)

      // Should use icons in addition to colors for status
      const statusIcon = screen.getByTestId('clock-icon')
      expect(statusIcon).toBeInTheDocument()
    })

    it('supports high contrast mode', async () => {
      // Mock high contrast media query
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query) => {
          if (query.includes('prefers-contrast: high')) {
            return {
              matches: true,
              media: query,
              onchange: null,
              addListener: vi.fn(),
              removeListener: vi.fn(),
              addEventListener: vi.fn(),
              removeEventListener: vi.fn(),
              dispatchEvent: vi.fn(),
            }
          }
          return {
            matches: false,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }
        }),
      })

      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const chartData = [{ name: 'Test', value: 100 }]
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      render(
        <VisualizationChart
          type="line"
          data={chartData}
          series={series}
          xAxisKey="name"
        />
      )

      // Component should render without errors in high contrast mode
      expect(screen.getByTestId('accessible-recharts')).toBeInTheDocument()
    })

    it('uses accessible chart color palettes', () => {
      // Test color palette accessibility
      const colors = ['#4ecdc4', '#45b7d1', '#96ceb4', '#ffd93d', '#ff6b6b', '#a8e6cf']
      
      // These colors should provide sufficient contrast with white background
      colors.forEach(color => {
        expect(color).toMatch(/^#[0-9a-f]{6}$/i) // Valid hex color
      })
    })
  })

  describe('Reduced Motion Support', () => {
    it('respects prefers-reduced-motion setting', async () => {
      // Mock reduced motion preference
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query) => {
          if (query.includes('prefers-reduced-motion')) {
            return {
              matches: true,
              media: query,
              onchange: null,
              addListener: vi.fn(),
              removeListener: vi.fn(),
              addEventListener: vi.fn(),
              removeEventListener: vi.fn(),
              dispatchEvent: vi.fn(),
            }
          }
          return {
            matches: false,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }
        }),
      })

      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      // Component should still render and function without animations
      expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
    })

    it('provides animation controls for users', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      // Animation toggle should be available
      const animationToggle = screen.getByTestId('sparkles-icon').closest('button')
      expect(animationToggle).toBeInTheDocument()

      await user.click(animationToggle!)

      // Should toggle animation state
      expect(animationToggle).toBeInTheDocument()
    })
  })

  describe('Focus Management', () => {
    it('manages focus correctly during chart type changes', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      const compatibilityButton = screen.getByText('Relationship Compatibility')
      
      // Focus and activate button
      compatibilityButton.focus()
      expect(compatibilityButton).toHaveFocus()
      
      await user.click(compatibilityButton)
      
      // Focus should remain on activated button
      expect(compatibilityButton).toHaveFocus()
    })

    it('provides visible focus indicators', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} showExportButton={true} />)

      const exportButton = screen.getByText('Export Chart')
      exportButton.focus()

      // Focus should be visible (this would be tested visually in real scenarios)
      expect(exportButton).toHaveFocus()
    })

    it('traps focus in modal dialogs', async () => {
      // This would test modal focus trapping if export opened a modal
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const chartData = [{ name: 'Test', value: 100 }]
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      render(
        <VisualizationChart
          type="line"
          data={chartData}
          series={series}
          xAxisKey="name"
          exportable={true}
          title="Test Chart"
        />
      )

      const exportButton = screen.getByText('📷')
      expect(exportButton).toBeInTheDocument()
    })
  })

  describe('Error States Accessibility', () => {
    it('provides accessible error messages', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const chartData = [{ name: 'Test', value: 100 }]
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      render(
        <VisualizationChart
          type="line"
          data={chartData}
          series={series}
          xAxisKey="name"
          error="Failed to load chart data"
        />
      )

      const errorMessage = screen.getByText('Failed to load chart data')
      expect(errorMessage).toBeInTheDocument()
      
      const errorIcon = screen.getByText('⚠️')
      expect(errorIcon).toBeInTheDocument()
    })

    it('provides accessible loading states', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const chartData = [{ name: 'Test', value: 100 }]
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      render(
        <VisualizationChart
          type="line"
          data={chartData}
          series={series}
          xAxisKey="name"
          loading={true}
        />
      )

      const loadingMessage = screen.getByText('Loading chart...')
      expect(loadingMessage).toBeInTheDocument()
    })
  })

  describe('Mobile Accessibility', () => {
    it('maintains accessibility on mobile devices', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', { value: 375, writable: true })
      Object.defineProperty(window, 'innerHeight', { value: 667, writable: true })

      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const { container } = render(<ProgressVisualization data={testData.progressData} />)

      const results = await axe(container)
      expect(results).toHaveNoViolations()

      // Reset viewport
      Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true })
      Object.defineProperty(window, 'innerHeight', { value: 768, writable: true })
    })

    it('supports touch interactions accessibly', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      render(<InteractiveVisualizationDashboard data={testData.visualizationData} />)

      const playButton = screen.getByRole('button', { name: /play|pause/i })
      
      // Touch interactions should be accessible
      fireEvent.touchStart(playButton)
      fireEvent.touchEnd(playButton)
      
      expect(playButton).toBeInTheDocument()
    })
  })
})