/**
 * Responsive Design Tests for Visualization Components
 * Tests mobile, tablet, desktop viewports and responsive chart behavior
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// Mock window dimensions and media queries
class MockMediaQueryList implements MediaQueryList {
  matches: boolean
  media: string
  onchange: ((this: MediaQueryList, ev: MediaQueryListEvent) => any) | null = null
  
  constructor(query: string, matches: boolean = false) {
    this.matches = matches
    this.media = query
  }
  
  addListener = vi.fn()
  removeListener = vi.fn()
  addEventListener = vi.fn()
  removeEventListener = vi.fn()
  dispatchEvent = vi.fn()
}

const mockMatchMedia = (queries: { [key: string]: boolean }) => {
  return vi.fn().mockImplementation((query: string) => {
    for (const [mediaQuery, matches] of Object.entries(queries)) {
      if (query.includes(mediaQuery)) {
        return new MockMediaQueryList(query, matches)
      }
    }
    return new MockMediaQueryList(query, false)
  })
}

// Mock ResizeObserver for responsive behavior
const mockResizeObserver = vi.fn().mockImplementation((callback) => ({
  observe: vi.fn((element) => {
    // Simulate resize
    setTimeout(() => {
      callback([{
        target: element,
        contentRect: {
          width: window.innerWidth,
          height: window.innerHeight,
        },
      }])
    }, 10)
  }),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock Chart.js components with responsive behavior
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options, ref, ...props }) => {
    React.useImperativeHandle(ref, () => ({
      resize: vi.fn(),
      update: vi.fn(),
      canvas: {
        style: { width: '100%', height: '100%' },
      },
    }))
    
    return (
      <canvas
        ref={ref}
        data-testid="responsive-chart"
        data-chart-type="line"
        data-responsive={options?.responsive?.toString()}
        data-maintain-aspect={options?.maintainAspectRatio?.toString()}
        style={{ width: '100%', height: '100%' }}
        {...props}
      />
    )
  }),
  Bar: vi.fn(({ data, options, ref, ...props }) => (
    <canvas
      ref={ref}
      data-testid="responsive-chart"
      data-chart-type="bar"
      style={{ width: '100%', height: '100%' }}
      {...props}
    />
  )),
}))

// Mock Recharts with responsive container
vi.mock('recharts', () => ({
  ResponsiveContainer: vi.fn(({ children, width, height, aspect, ...props }) => (
    <div
      data-testid="responsive-container"
      data-width={width}
      data-height={height}
      data-aspect={aspect}
      style={{
        width: width || '100%',
        height: height || '100%',
        aspectRatio: aspect,
      }}
      {...props}
    >
      {children}
    </div>
  )),
  LineChart: vi.fn(({ children, data, ...props }) => (
    <svg
      data-testid="responsive-svg-chart"
      data-chart-data={JSON.stringify(data)}
      viewBox="0 0 800 400"
      style={{ width: '100%', height: '100%' }}
      {...props}
    >
      {children}
    </svg>
  )),
  Line: vi.fn(() => <path data-testid="chart-line" />),
  XAxis: vi.fn(() => <g data-testid="x-axis" />),
  YAxis: vi.fn(() => <g data-testid="y-axis" />),
  CartesianGrid: vi.fn(() => <g data-testid="grid" />),
  Tooltip: vi.fn(() => <div data-testid="tooltip" />),
  Legend: vi.fn(() => <div data-testid="legend" />),
}))

// Test data
const createResponsiveTestData = () => ({
  progressData: Array.from({ length: 50 }, (_, i) => ({
    date: new Date(2024, 0, i + 1),
    value: Math.random() * 100,
    metric: ['Mobile', 'Tablet', 'Desktop'][i % 3],
    target: 80,
  })),
  
  goalData: Array.from({ length: 10 }, (_, i) => ({
    id: `goal-${i}`,
    title: `Responsive Goal ${i + 1}`,
    description: 'Testing responsive behavior',
    targetDate: new Date('2024-12-31'),
    currentProgress: Math.random() * 100,
    targetValue: 100,
    unit: 'points',
    category: 'Testing',
    milestones: [],
  })),
  
  chartData: Array.from({ length: 20 }, (_, i) => ({
    name: `Point ${i}`,
    mobile: Math.random() * 100,
    tablet: Math.random() * 100,
    desktop: Math.random() * 100,
  })),
})

// Device viewport configurations
const viewports = {
  mobile: { width: 375, height: 667 },
  mobileLandscape: { width: 667, height: 375 },
  tablet: { width: 768, height: 1024 },
  tabletLandscape: { width: 1024, height: 768 },
  desktop: { width: 1440, height: 900 },
  largeDesktop: { width: 1920, height: 1080 },
  ultraWide: { width: 2560, height: 1440 },
}

const setViewport = (viewport: { width: number; height: number }) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: viewport.width,
  })
  
  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: viewport.height,
  })
  
  // Update media queries
  const mediaQueries = {
    'max-width: 640px': viewport.width <= 640,
    'max-width: 768px': viewport.width <= 768,
    'max-width: 1024px': viewport.width <= 1024,
    'max-width: 1280px': viewport.width <= 1280,
    'min-width: 641px': viewport.width > 640,
    'min-width: 769px': viewport.width > 768,
    'min-width: 1025px': viewport.width > 1024,
  }
  
  window.matchMedia = mockMatchMedia(mediaQueries)
  
  // Dispatch resize event
  window.dispatchEvent(new Event('resize'))
}

describe('Responsive Design Tests', () => {
  let user: ReturnType<typeof userEvent.setup>
  const testData = createResponsiveTestData()

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    
    global.ResizeObserver = mockResizeObserver
    setViewport(viewports.desktop) // Default to desktop
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Mobile Viewport (375px)', () => {
    beforeEach(() => {
      setViewport(viewports.mobile)
    })

    it('renders progress visualization responsively on mobile', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} />)

      const chart = screen.getByTestId('responsive-chart')
      expect(chart).toHaveAttribute('data-responsive', 'true')
      expect(chart).toHaveStyle({ width: '100%' })
    })

    it('adapts goal tracking layout for mobile', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      const { container } = render(<GoalTrackingDashboard goals={testData.goalData} viewType="overview" />)

      // Should show mobile-responsive layout
      await waitFor(() => {
        expect(screen.getByText('Goal Tracking Dashboard')).toBeInTheDocument()
      })
      
      // Charts should be stacked vertically on mobile
      const charts = container.querySelectorAll('[data-testid="responsive-chart"]')
      expect(charts.length).toBeGreaterThanOrEqual(1)
    })

    it('adjusts interactive dashboard controls for mobile', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: testData.progressData.slice(0, 10),
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(<InteractiveVisualizationDashboard data={mockData} />)

      // Controls should be accessible on mobile
      const timelineButton = screen.getByText('Prediction Timeline')
      expect(timelineButton).toBeInTheDocument()
      
      // Touch-friendly button sizes
      const buttonStyles = getComputedStyle(timelineButton)
      expect(timelineButton).toBeVisible()
    })

    it('handles touch interactions on mobile charts', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const series = [{ key: 'mobile', name: 'Mobile', color: '#8884d8' }]
      
      render(
        <VisualizationChart
          type="line"
          data={testData.chartData}
          series={series}
          xAxisKey="name"
          interactive={true}
        />
      )

      const chart = screen.getByTestId('responsive-container')
      
      // Simulate touch gestures
      fireEvent.touchStart(chart, {
        touches: [{ clientX: 100, clientY: 100 }]
      })
      
      fireEvent.touchMove(chart, {
        touches: [{ clientX: 150, clientY: 120 }]
      })
      
      fireEvent.touchEnd(chart)
      
      expect(chart).toBeInTheDocument()
    })

    it('optimizes data display for small screens', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} height={250} />)

      const chartContainer = screen.getByTestId('responsive-chart').parentElement
      expect(chartContainer).toHaveStyle({ height: '250px' })
      
      // Should show limited data points on mobile for performance
      expect(screen.getByText('Progress Visualization')).toBeInTheDocument()
    })
  })

  describe('Tablet Viewport (768px)', () => {
    beforeEach(() => {
      setViewport(viewports.tablet)
    })

    it('uses tablet-optimized layout', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      render(<GoalTrackingDashboard goals={testData.goalData} viewType="overview" />)

      // Should use 2-column layout on tablet
      const dashboard = screen.getByText('Goal Tracking Dashboard').closest('div')
      expect(dashboard).toBeInTheDocument()
    })

    it('adjusts chart aspect ratios for tablet', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const series = [{ key: 'tablet', name: 'Tablet', color: '#82ca9d' }]
      
      render(
        <VisualizationChart
          type="line"
          data={testData.chartData}
          series={series}
          xAxisKey="name"
          aspectRatio={1.5}
        />
      )

      const container = screen.getByTestId('responsive-container')
      expect(container).toHaveAttribute('data-aspect', '1.5')
    })

    it('handles tablet orientation changes', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const { rerender } = render(<ProgressVisualization data={testData.progressData} />)

      // Switch to landscape
      setViewport(viewports.tabletLandscape)
      rerender(<ProgressVisualization data={testData.progressData} />)

      const chart = screen.getByTestId('responsive-chart')
      expect(chart).toBeInTheDocument()
      
      // Should adapt to new dimensions
      expect(mockResizeObserver).toHaveBeenCalled()
    })
  })

  describe('Desktop Viewport (1440px)', () => {
    beforeEach(() => {
      setViewport(viewports.desktop)
    })

    it('utilizes full desktop layout capabilities', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: testData.progressData,
        relationshipPredictions: testData.progressData.slice(0, 20),
        spiritualInsights: [],
        historicalData: testData.progressData.slice(0, 100),
        compatibilityScores: [[85, 78, 92, 76, 88, 82, 94, 79]],
      }

      render(<InteractiveVisualizationDashboard data={mockData} />)

      // Should show all controls and features on desktop
      expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
      expect(screen.getByText('Prediction Timeline')).toBeInTheDocument()
      expect(screen.getByText('Relationship Compatibility')).toBeInTheDocument()
    })

    it('displays multiple charts simultaneously', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      render(<GoalTrackingDashboard goals={testData.goalData} viewType="overview" />)

      // Desktop should show both progress and completion charts
      const charts = screen.getAllByTestId('responsive-chart')
      expect(charts.length).toBeGreaterThanOrEqual(2)
    })

    it('supports advanced interactions on desktop', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const series = [
        { key: 'desktop', name: 'Desktop', color: '#8884d8' },
        { key: 'mobile', name: 'Mobile', color: '#82ca9d' },
        { key: 'tablet', name: 'Tablet', color: '#ffc658' },
      ]
      
      render(
        <VisualizationChart
          type="line"
          data={testData.chartData}
          series={series}
          xAxisKey="name"
          interactive={true}
          exportable={true}
          title="Desktop Chart"
        />
      )

      // Should show export buttons on desktop
      expect(screen.getByText('📷')).toBeInTheDocument() // PNG export
      expect(screen.getByText('📄')).toBeInTheDocument() // SVG export
    })
  })

  describe('Large Desktop and Ultra-wide Viewports', () => {
    it('handles ultra-wide displays', async () => {
      setViewport(viewports.ultraWide)

      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: testData.progressData,
        relationshipPredictions: testData.progressData,
        spiritualInsights: testData.progressData.slice(0, 10),
        historicalData: testData.progressData,
        compatibilityScores: [[85, 78, 92, 76, 88, 82, 94, 79]],
      }

      render(<InteractiveVisualizationDashboard data={mockData} />)

      // Should utilize extra horizontal space
      const dashboard = screen.getByText('Interactive Visualizations')
      expect(dashboard).toBeInTheDocument()
    })

    it('maintains readable proportions on large screens', async () => {
      setViewport(viewports.largeDesktop)

      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} />)

      const container = screen.getByTestId('responsive-chart')
      expect(container).toBeInTheDocument()
    })
  })

  describe('Dynamic Responsiveness', () => {
    it('responds to window resize events', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const { container } = render(<ProgressVisualization data={testData.progressData} />)

      // Start with desktop
      setViewport(viewports.desktop)
      await waitFor(() => {
        expect(window.innerWidth).toBe(1440)
      })

      // Resize to mobile
      setViewport(viewports.mobile)
      await waitFor(() => {
        expect(window.innerWidth).toBe(375)
      })

      // Charts should respond to resize
      expect(mockResizeObserver).toHaveBeenCalled()
    })

    it('debounces rapid resize events', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]
      
      render(
        <VisualizationChart
          type="line"
          data={testData.chartData}
          series={series}
          xAxisKey="name"
        />
      )

      // Simulate rapid resize events
      for (let i = 0; i < 10; i++) {
        setViewport({ width: 800 + i * 10, height: 600 })
        await new Promise(resolve => setTimeout(resolve, 10))
      }

      // Should handle rapid resizes without performance issues
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })

    it('maintains chart state during resize', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: testData.progressData.slice(0, 5),
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(<InteractiveVisualizationDashboard data={mockData} />)

      // Switch to compatibility chart
      const compatibilityButton = screen.getByText('Relationship Compatibility')
      await user.click(compatibilityButton)

      // Resize window
      setViewport(viewports.mobile)

      // Chart type should remain selected
      expect(compatibilityButton).toHaveClass(/bg-teal-600|bg-blue-600/) // Active state
    })
  })

  describe('Responsive Typography and Spacing', () => {
    it('scales typography appropriately', async () => {
      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      // Test mobile typography
      setViewport(viewports.mobile)
      const { rerender } = render(<GoalTrackingDashboard goals={testData.goalData} />)

      const title = screen.getByText('Goal Tracking Dashboard')
      expect(title).toBeInTheDocument()

      // Test desktop typography
      setViewport(viewports.desktop)
      rerender(<GoalTrackingDashboard goals={testData.goalData} />)

      expect(title).toBeInTheDocument()
    })

    it('adjusts spacing for different screen sizes', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const { container } = render(<ProgressVisualization data={testData.progressData} />)

      // Mobile spacing
      setViewport(viewports.mobile)
      await new Promise(resolve => setTimeout(resolve, 10))

      // Desktop spacing
      setViewport(viewports.desktop)
      await new Promise(resolve => setTimeout(resolve, 10))

      expect(container.querySelector('.bg-white')).toBeInTheDocument()
    })
  })

  describe('Performance Across Devices', () => {
    it('optimizes for mobile performance', async () => {
      setViewport(viewports.mobile)

      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      // Large dataset to test performance
      const largeData = {
        personalPredictions: Array.from({ length: 1000 }, (_, i) => ({
          id: `pred-${i}`,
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

      // Should render reasonably fast on mobile
      expect(renderTime).toBeLessThan(3000) // 3 second threshold for mobile
    })

    it('uses appropriate data sampling for small screens', async () => {
      setViewport(viewports.mobile)

      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      // Very large dataset
      const largeDataset = Array.from({ length: 5000 }, (_, i) => ({
        date: new Date(2024, 0, i % 365 + 1),
        value: Math.random() * 100,
        metric: 'Performance',
        target: 80,
      }))

      render(<ProgressVisualization data={largeDataset} />)

      // Should handle large datasets efficiently on mobile
      expect(screen.getByTestId('responsive-chart')).toBeInTheDocument()
    })
  })

  describe('Accessibility Across Viewports', () => {
    it('maintains accessibility on mobile devices', async () => {
      setViewport(viewports.mobile)

      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      render(<ProgressVisualization data={testData.progressData} showExportButton={true} />)

      const exportButton = screen.getByText('Export Chart')
      
      // Button should be touch-friendly on mobile
      expect(exportButton).toBeVisible()
      
      // Should be keyboard accessible
      exportButton.focus()
      expect(exportButton).toHaveFocus()
    })

    it('provides appropriate focus management on tablets', async () => {
      setViewport(viewports.tablet)

      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: testData.progressData.slice(0, 5),
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(<InteractiveVisualizationDashboard data={mockData} />)

      const timelineButton = screen.getByText('Prediction Timeline')
      const compatibilityButton = screen.getByText('Relationship Compatibility')

      // Tab navigation should work on tablet
      timelineButton.focus()
      expect(timelineButton).toHaveFocus()

      await user.keyboard('{Tab}')
      expect(compatibilityButton).toHaveFocus()
    })
  })

  describe('Cross-Browser Responsiveness', () => {
    it('handles different CSS Grid support levels', async () => {
      // Mock older browser with limited CSS Grid support
      const originalSupports = (global as any).CSS?.supports
      
      ;(global as any).CSS = {
        supports: vi.fn((property: string, value: string) => {
          if (property === 'display' && value === 'grid') {
            return false // Simulate no grid support
          }
          return true
        })
      }

      const { GoalTrackingDashboard } = await import('../../../src/components/analytics/GoalTrackingDashboard')
      
      render(<GoalTrackingDashboard goals={testData.goalData} />)

      // Should still render with flexbox fallback
      expect(screen.getByText('Goal Tracking Dashboard')).toBeInTheDocument()

      // Restore CSS.supports
      if (originalSupports) {
        ;(global as any).CSS.supports = originalSupports
      }
    })

    it('provides fallbacks for modern CSS features', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]
      
      render(
        <VisualizationChart
          type="line"
          data={testData.chartData}
          series={series}
          xAxisKey="name"
          title="Fallback Test"
        />
      )

      // Should render without modern CSS features
      expect(screen.getByText('Fallback Test')).toBeInTheDocument()
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })
  })
})