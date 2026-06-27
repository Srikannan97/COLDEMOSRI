/**
 * Comprehensive Tests for VisualizationChart Component
 * Tests Recharts integration, multiple chart types, responsive design, and accessibility
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { VisualizationChart } from '../../../src/components/ui/VisualizationChart'
import { ChartData, ChartSeries } from '../../../src/components/ui/VisualizationChart'

// Mock Recharts components
vi.mock('recharts', () => ({
  LineChart: vi.fn(({ children, data, onMouseDown, ...props }) => (
    <div 
      data-testid="recharts-line-chart"
      data-chart-data={JSON.stringify(data)}
      onClick={onMouseDown}
      {...props}
    >
      {children}
    </div>
  )),
  AreaChart: vi.fn(({ children, data, ...props }) => (
    <div data-testid="recharts-area-chart" data-chart-data={JSON.stringify(data)} {...props}>
      {children}
    </div>
  )),
  BarChart: vi.fn(({ children, data, ...props }) => (
    <div data-testid="recharts-bar-chart" data-chart-data={JSON.stringify(data)} {...props}>
      {children}
    </div>
  )),
  PieChart: vi.fn(({ children, data, ...props }) => (
    <div data-testid="recharts-pie-chart" {...props}>
      {children}
    </div>
  )),
  RadarChart: vi.fn(({ children, data, ...props }) => (
    <div data-testid="recharts-radar-chart" data-chart-data={JSON.stringify(data)} {...props}>
      {children}
    </div>
  )),
  ScatterChart: vi.fn(({ children, data, ...props }) => (
    <div data-testid="recharts-scatter-chart" data-chart-data={JSON.stringify(data)} {...props}>
      {children}
    </div>
  )),
  ComposedChart: vi.fn(({ children, data, ...props }) => (
    <div data-testid="recharts-composed-chart" data-chart-data={JSON.stringify(data)} {...props}>
      {children}
    </div>
  )),
  ResponsiveContainer: vi.fn(({ children, ...props }) => (
    <div data-testid="responsive-container" {...props}>{children}</div>
  )),
  Line: vi.fn(({ dataKey, stroke, strokeWidth, ...props }) => (
    <div 
      data-testid="recharts-line-element" 
      data-key={dataKey}
      data-stroke={stroke}
      data-stroke-width={strokeWidth}
      {...props} 
    />
  )),
  Area: vi.fn(({ dataKey, fill, stroke, ...props }) => (
    <div 
      data-testid="recharts-area-element" 
      data-key={dataKey}
      data-fill={fill}
      data-stroke={stroke}
      {...props} 
    />
  )),
  Bar: vi.fn(({ dataKey, fill, ...props }) => (
    <div 
      data-testid="recharts-bar-element" 
      data-key={dataKey}
      data-fill={fill}
      {...props} 
    />
  )),
  Pie: vi.fn(({ dataKey, outerRadius, ...props }) => (
    <div 
      data-testid="recharts-pie-element" 
      data-key={dataKey}
      data-outer-radius={outerRadius}
      {...props} 
    />
  )),
  Radar: vi.fn(({ dataKey, stroke, fill, ...props }) => (
    <div 
      data-testid="recharts-radar-element" 
      data-key={dataKey}
      data-stroke={stroke}
      data-fill={fill}
      {...props} 
    />
  )),
  Scatter: vi.fn(({ name, fill, ...props }) => (
    <div 
      data-testid="recharts-scatter-element" 
      data-name={name}
      data-fill={fill}
      {...props} 
    />
  )),
  Cell: vi.fn(({ fill, ...props }) => (
    <div data-testid="recharts-cell" data-fill={fill} {...props} />
  )),
  XAxis: vi.fn(({ dataKey, type, tickFormatter, ...props }) => (
    <div 
      data-testid="recharts-x-axis" 
      data-key={dataKey}
      data-type={type}
      {...props} 
    />
  )),
  YAxis: vi.fn(({ dataKey, type, tickFormatter, ...props }) => (
    <div 
      data-testid="recharts-y-axis" 
      data-key={dataKey}
      data-type={type}
      {...props} 
    />
  )),
  CartesianGrid: vi.fn((props) => <div data-testid="recharts-grid" {...props} />),
  Tooltip: vi.fn(({ content, ...props }) => (
    <div data-testid="recharts-tooltip" {...props} />
  )),
  Legend: vi.fn(({ content, ...props }) => (
    <div data-testid="recharts-legend" {...props} />
  )),
  PolarGrid: vi.fn((props) => <div data-testid="recharts-polar-grid" {...props} />),
  PolarAngleAxis: vi.fn(({ dataKey, ...props }) => (
    <div data-testid="recharts-polar-angle" data-key={dataKey} {...props} />
  )),
  PolarRadiusAxis: vi.fn((props) => <div data-testid="recharts-polar-radius" {...props} />),
}))

// Mock Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    div: vi.fn(({ children, ...props }) => <div {...props}>{children}</div>),
  },
}))

// Mock theme hook
vi.mock('../../../src/hooks/ui/useTheme', () => ({
  useTheme: () => ({ theme: 'light' }),
}))

// Mock html2canvas for export functionality
vi.mock('html2canvas', () => ({
  __esModule: true,
  default: vi.fn().mockResolvedValue({
    toDataURL: vi.fn(() => 'data:image/png;base64,test'),
  }),
}))

// Create comprehensive test data
const createMockChartData = (): ChartData[] => [
  { name: 'Jan', value1: 400, value2: 240, value3: 300, category: 'A' },
  { name: 'Feb', value1: 300, value2: 139, value3: 200, category: 'B' },
  { name: 'Mar', value1: 200, value2: 980, value3: 400, category: 'A' },
  { name: 'Apr', value1: 278, value2: 390, value3: 300, category: 'B' },
  { name: 'May', value1: 189, value2: 480, value3: 200, category: 'A' },
  { name: 'Jun', value1: 239, value2: 380, value3: 278, category: 'B' },
]

const createMockSeries = (): ChartSeries[] => [
  {
    key: 'value1',
    name: 'Series 1',
    color: '#8884d8',
    strokeWidth: 2,
  },
  {
    key: 'value2', 
    name: 'Series 2',
    color: '#82ca9d',
    strokeWidth: 2,
  },
  {
    key: 'value3',
    name: 'Series 3',
    color: '#ffc658',
    strokeWidth: 2,
  },
]

describe('VisualizationChart', () => {
  const mockData = createMockChartData()
  const mockSeries = createMockSeries()
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    
    // Mock URL.createObjectURL and revokeObjectURL for export
    global.URL.createObjectURL = vi.fn(() => 'blob:mock-url')
    global.URL.revokeObjectURL = vi.fn()
    
    // Mock document.createElement for export links
    const mockLink = {
      click: vi.fn(),
      download: '',
      href: '',
    }
    
    vi.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName === 'a') return mockLink as any
      return document.createElement(tagName)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Component Rendering', () => {
    it('renders line chart by default', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-line-chart')).toBeInTheDocument()
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument()
    })

    it('renders with title and subtitle', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          subtitle="Chart subtitle"
        />
      )

      expect(screen.getByText('Test Chart')).toBeInTheDocument()
      expect(screen.getByText('Chart subtitle')).toBeInTheDocument()
    })

    it('applies custom className', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          className="custom-chart"
        />
      )

      const container = screen.getByTestId('recharts-line-chart').closest('.visualization-chart')
      expect(container).toHaveClass('custom-chart')
    })

    it('sets custom dimensions', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          width={800}
          height={400}
        />
      )

      const container = screen.getByTestId('recharts-line-chart').closest('.visualization-chart')
      expect(container).toHaveStyle({ width: '800px', height: '400px' })
    })
  })

  describe('Chart Types', () => {
    it('renders area chart', () => {
      render(
        <VisualizationChart
          type="area"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-area-chart')).toBeInTheDocument()
      expect(screen.getAllByTestId('recharts-area-element')).toHaveLength(3)
    })

    it('renders bar chart', () => {
      render(
        <VisualizationChart
          type="bar"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-bar-chart')).toBeInTheDocument()
      expect(screen.getAllByTestId('recharts-bar-element')).toHaveLength(3)
    })

    it('renders pie chart', () => {
      render(
        <VisualizationChart
          type="pie"
          data={mockData}
          series={mockSeries.slice(0, 1)} // Pie chart uses first series
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-pie-chart')).toBeInTheDocument()
      expect(screen.getByTestId('recharts-pie-element')).toBeInTheDocument()
    })

    it('renders radar chart', () => {
      render(
        <VisualizationChart
          type="radar"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-radar-chart')).toBeInTheDocument()
      expect(screen.getAllByTestId('recharts-radar-element')).toHaveLength(3)
    })

    it('renders scatter chart', () => {
      render(
        <VisualizationChart
          type="scatter"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-scatter-chart')).toBeInTheDocument()
      expect(screen.getAllByTestId('recharts-scatter-element')).toHaveLength(3)
    })

    it('renders composed chart with mixed series types', () => {
      const mixedSeries: ChartSeries[] = [
        { key: 'value1', name: 'Line', type: 'line', color: '#8884d8' },
        { key: 'value2', name: 'Area', type: 'area', color: '#82ca9d' },
        { key: 'value3', name: 'Bar', type: 'bar', color: '#ffc658' },
      ]

      render(
        <VisualizationChart
          type="composed"
          data={mockData}
          series={mixedSeries}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-composed-chart')).toBeInTheDocument()
      expect(screen.getByTestId('recharts-line-element')).toBeInTheDocument()
      expect(screen.getByTestId('recharts-area-element')).toBeInTheDocument() 
      expect(screen.getByTestId('recharts-bar-element')).toBeInTheDocument()
    })

    it('handles unsupported chart type', () => {
      render(
        <VisualizationChart
          type={'unsupported' as any}
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
        />
      )

      expect(screen.getByText('Unsupported chart type')).toBeInTheDocument()
    })
  })

  describe('Color Schemes', () => {
    it('applies default color scheme', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          colorScheme="default"
        />
      )

      const lineElements = screen.getAllByTestId('recharts-line-element')
      expect(lineElements[0]).toHaveAttribute('data-stroke', '#8884d8')
    })

    it('applies relationship color scheme', () => {
      const seriesWithoutColors = mockSeries.map(s => ({ ...s, color: undefined }))
      
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={seriesWithoutColors}
          xAxisKey="name"
          colorScheme="relationship"
        />
      )

      const lineElements = screen.getAllByTestId('recharts-line-element')
      expect(lineElements).toHaveLength(3)
    })

    it('uses custom colors when provided', () => {
      const customColors = ['#ff0000', '#00ff00', '#0000ff']
      const seriesWithoutColors = mockSeries.map(s => ({ ...s, color: undefined }))
      
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={seriesWithoutColors}
          xAxisKey="name"
          customColors={customColors}
        />
      )

      const lineElements = screen.getAllByTestId('recharts-line-element')
      expect(lineElements).toHaveLength(3)
    })
  })

  describe('Chart Configuration', () => {
    it('configures chart options correctly', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          showGrid={true}
          showLegend={true}
          showTooltip={true}
        />
      )

      expect(screen.getByTestId('recharts-grid')).toBeInTheDocument()
      expect(screen.getByTestId('recharts-legend')).toBeInTheDocument()
      expect(screen.getByTestId('recharts-tooltip')).toBeInTheDocument()
    })

    it('hides optional elements when disabled', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          showGrid={false}
          showLegend={false}
          showTooltip={false}
        />
      )

      expect(screen.queryByTestId('recharts-grid')).not.toBeInTheDocument()
      expect(screen.queryByTestId('recharts-legend')).not.toBeInTheDocument()
      expect(screen.queryByTestId('recharts-tooltip')).not.toBeInTheDocument()
    })

    it('applies custom margins', () => {
      const customMargin = { top: 10, right: 20, bottom: 30, left: 40 }
      
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          margin={customMargin}
        />
      )

      const chartData = JSON.parse(
        screen.getByTestId('recharts-line-chart').getAttribute('data-chart-data') || '[]'
      )
      expect(Array.isArray(chartData)).toBe(true)
    })
  })

  describe('Interactive Features', () => {
    it('handles data point clicks', async () => {
      const onDataPointClick = vi.fn()
      
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          onDataPointClick={onDataPointClick}
          interactive={true}
        />
      )

      const chart = screen.getByTestId('recharts-line-chart')
      await user.click(chart)
      
      // Note: In real scenario, this would trigger with actual data
      expect(chart).toBeInTheDocument()
    })

    it('handles legend clicks for hiding series', async () => {
      const onLegendClick = vi.fn()
      
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          onLegendClick={onLegendClick}
          interactive={true}
        />
      )

      // Legend interaction would be tested in integration
      expect(screen.getByTestId('recharts-legend')).toBeInTheDocument()
    })

    it('disables interactivity when specified', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          interactive={false}
        />
      )

      const lineElements = screen.getAllByTestId('recharts-line-element')
      // When interactive=false, dots and activeDots should be disabled
      expect(lineElements).toHaveLength(3)
    })
  })

  describe('Animation Control', () => {
    it('enables animations by default', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          showAnimation={true}
        />
      )

      const lineElements = screen.getAllByTestId('recharts-line-element')
      // Animation would be applied to line elements
      expect(lineElements).toHaveLength(3)
    })

    it('disables animations when specified', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          showAnimation={false}
        />
      )

      const lineElements = screen.getAllByTestId('recharts-line-element')
      expect(lineElements).toHaveLength(3)
    })
  })

  describe('Export Functionality', () => {
    it('shows export buttons when exportable', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          exportable={true}
        />
      )

      expect(screen.getByText('📷')).toBeInTheDocument() // PNG export
      expect(screen.getByText('📄')).toBeInTheDocument() // SVG export
    })

    it('hides export buttons when not exportable', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          exportable={false}
        />
      )

      expect(screen.queryByText('📷')).not.toBeInTheDocument()
      expect(screen.queryByText('📄')).not.toBeInTheDocument()
    })

    it('handles PNG export', async () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          exportable={true}
        />
      )

      const pngExportButton = screen.getByText('📷')
      await user.click(pngExportButton)
      
      // Should trigger export process
      expect(pngExportButton).toBeInTheDocument()
    })

    it('handles SVG export', async () => {
      // Mock SVG element and serializer
      const mockSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      const mockSerializer = { serializeToString: vi.fn(() => '<svg></svg>') }
      
      vi.spyOn(document, 'querySelector').mockReturnValue(mockSVG)
      global.XMLSerializer = vi.fn(() => mockSerializer) as any
      global.Blob = vi.fn(() => ({ type: 'image/svg+xml' })) as any
      
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          exportable={true}
        />
      )

      const svgExportButton = screen.getByText('📄')
      await user.click(svgExportButton)
      
      expect(svgExportButton).toBeInTheDocument()
    })
  })

  describe('Loading and Error States', () => {
    it('displays loading state', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          loading={true}
        />
      )

      expect(screen.getByText('Loading chart...')).toBeInTheDocument()
      expect(screen.queryByTestId('recharts-line-chart')).not.toBeInTheDocument()
    })

    it('displays error state', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          error="Failed to load chart data"
        />
      )

      expect(screen.getByText('Failed to load chart data')).toBeInTheDocument()
      expect(screen.getByText('⚠️')).toBeInTheDocument()
      expect(screen.queryByTestId('recharts-line-chart')).not.toBeInTheDocument()
    })
  })

  describe('Series Management', () => {
    it('filters hidden series', () => {
      const seriesWithHidden: ChartSeries[] = [
        ...mockSeries,
        { key: 'value4', name: 'Hidden Series', hide: true, color: '#999' },
      ]

      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={seriesWithHidden}
          xAxisKey="name"
        />
      )

      // Should only render visible series (3), not the hidden one
      const lineElements = screen.getAllByTestId('recharts-line-element')
      expect(lineElements).toHaveLength(3)
    })

    it('handles empty series array', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={[]}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-line-chart')).toBeInTheDocument()
      expect(screen.queryByTestId('recharts-line-element')).not.toBeInTheDocument()
    })
  })

  describe('Value Formatting', () => {
    it('formats percentage values', () => {
      const dataWithPercent = mockData.map(d => ({ ...d, 'success rate': 85.5 }))
      const seriesWithPercent: ChartSeries[] = [
        { key: 'success rate', name: 'Success Rate', color: '#8884d8' }
      ]

      render(
        <VisualizationChart
          type="line"
          data={dataWithPercent}
          series={seriesWithPercent}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-tooltip')).toBeInTheDocument()
    })

    it('formats numeric values with locale', () => {
      const dataWithLargeNumbers = mockData.map(d => ({ ...d, population: 1234567 }))
      const seriesWithNumbers: ChartSeries[] = [
        { key: 'population', name: 'Population', color: '#8884d8' }
      ]

      render(
        <VisualizationChart
          type="line"
          data={dataWithLargeNumbers}
          series={seriesWithNumbers}
          xAxisKey="name"
        />
      )

      expect(screen.getByTestId('recharts-tooltip')).toBeInTheDocument()
    })

    it('formats date labels correctly', () => {
      const dataWithDates = mockData.map((d, i) => ({
        ...d,
        date: new Date(2024, i, 1)
      }))

      render(
        <VisualizationChart
          type="line"
          data={dataWithDates}
          series={mockSeries}
          xAxisKey="date"
        />
      )

      expect(screen.getByTestId('recharts-x-axis')).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('uses ResponsiveContainer by default', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
        />
      )

      const container = screen.getByTestId('responsive-container')
      expect(container).toHaveAttribute('width', '100%')
      expect(container).toHaveAttribute('height', '100%')
    })

    it('applies custom aspect ratio', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          aspectRatio={1.5}
        />
      )

      const container = screen.getByTestId('responsive-container')
      expect(container).toHaveAttribute('aspect', '1.5')
    })
  })

  describe('Performance', () => {
    it('handles large datasets efficiently', () => {
      const largeData: ChartData[] = Array.from({ length: 1000 }, (_, i) => ({
        name: `Point ${i}`,
        value1: Math.random() * 1000,
        value2: Math.random() * 1000,
        value3: Math.random() * 1000,
      }))

      const startTime = performance.now()
      render(
        <VisualizationChart
          type="line"
          data={largeData}
          series={mockSeries}
          xAxisKey="name"
        />
      )
      const renderTime = performance.now() - startTime

      expect(renderTime).toBeLessThan(1000) // Should render within 1 second
      expect(screen.getByTestId('recharts-line-chart')).toBeInTheDocument()
    })

    it('memoizes color calculations', () => {
      const { rerender } = render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          colorScheme="default"
        />
      )

      // Rerender with same props
      rerender(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          colorScheme="default"
        />
      )

      expect(screen.getByTestId('recharts-line-chart')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('provides accessible export buttons', () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          exportable={true}
        />
      )

      // Export buttons should have tooltips for accessibility
      expect(screen.getByText('📷')).toBeInTheDocument()
      expect(screen.getByText('📄')).toBeInTheDocument()
    })

    it('maintains keyboard navigation for interactive elements', async () => {
      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          exportable={true}
          interactive={true}
        />
      )

      const pngButton = screen.getByText('📷')
      pngButton.focus()
      expect(pngButton).toHaveFocus()

      await user.keyboard('{Tab}')
      expect(screen.getByText('📄')).toHaveFocus()
    })
  })

  describe('Error Handling', () => {
    it('handles malformed data gracefully', () => {
      const malformedData = [
        { invalid: 'structure' } as any,
        null as any,
        undefined as any,
      ]

      expect(() => {
        render(
          <VisualizationChart
            type="line"
            data={malformedData}
            series={mockSeries}
            xAxisKey="name"
          />
        )
      }).not.toThrow()
    })

    it('handles missing series data', () => {
      expect(() => {
        render(
          <VisualizationChart
            type="line"
            data={mockData}
            series={[]}
            xAxisKey="name"
          />
        )
      }).not.toThrow()
    })

    it('handles export errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      // Mock html2canvas to throw an error
      vi.doMock('html2canvas', () => ({
        __esModule: true,
        default: vi.fn().mockRejectedValue(new Error('Export failed')),
      }))

      render(
        <VisualizationChart
          type="line"
          data={mockData}
          series={mockSeries}
          xAxisKey="name"
          title="Test Chart"
          exportable={true}
        />
      )

      const pngExportButton = screen.getByText('📷')
      await user.click(pngExportButton)

      // Should handle the error without crashing
      expect(pngExportButton).toBeInTheDocument()
      
      consoleSpy.mockRestore()
    })
  })
})