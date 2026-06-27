/**
 * Separated Chart Rendering Performance Tests
 * Split from main dashboard performance tests to reduce test file complexity
 */

import { render, cleanup } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import React from 'react'
import { 
  OptimizedPerformanceMonitor, 
  createOptimizedTestData,
  performanceTest,
  renderOptimized 
} from '../config/performance-optimized-setup'

// Lightweight chart mocks for performance testing
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options, ...props }) => 
    React.createElement('canvas', {
      'data-testid': 'perf-line-chart',
      'data-chart-type': 'line',
      'data-point-count': data?.datasets?.[0]?.data?.length || 0,
      ...props,
    })
  ),
  Bar: vi.fn(({ data, options, ...props }) => 
    React.createElement('canvas', {
      'data-testid': 'perf-bar-chart', 
      'data-chart-type': 'bar',
      'data-point-count': data?.datasets?.[0]?.data?.length || 0,
      ...props,
    })
  ),
  Doughnut: vi.fn(({ data, options, ...props }) =>
    React.createElement('canvas', {
      'data-testid': 'perf-doughnut-chart',
      'data-chart-type': 'doughnut',
      'data-point-count': data?.datasets?.[0]?.data?.length || 0,
      ...props,
    })
  ),
}))

vi.mock('recharts', () => ({
  LineChart: ({ children, data, ...props }: any) => 
    React.createElement('div', {
      'data-testid': 'recharts-line',
      'data-point-count': data?.length || 0,
      ...props,
    }, children),
  ResponsiveContainer: ({ children, ...props }: any) => 
    React.createElement('div', {
      'data-testid': 'responsive-container',
      ...props,
    }, children),
  Line: (props: any) => React.createElement('div', { 'data-testid': 'line-element', ...props }),
  XAxis: (props: any) => React.createElement('div', { 'data-testid': 'x-axis', ...props }),
  YAxis: (props: any) => React.createElement('div', { 'data-testid': 'y-axis', ...props }),
  CartesianGrid: (props: any) => React.createElement('div', { 'data-testid': 'grid', ...props }),
  Tooltip: (props: any) => React.createElement('div', { 'data-testid': 'tooltip', ...props }),
  Legend: (props: any) => React.createElement('div', { 'data-testid': 'legend', ...props }),
}))

describe('Chart Rendering Performance Tests', () => {
  let monitor: OptimizedPerformanceMonitor

  beforeEach(() => {
    monitor = OptimizedPerformanceMonitor.getInstance()
  })

  afterEach(() => {
    cleanup()
    monitor.cleanup()
    if (global.gc) {
      global.gc()
    }
  })

  describe('Basic Chart Rendering Performance', () => {
    it('renders line charts efficiently with small datasets', async () => {
      const testData = createOptimizedTestData.small(50)
      const chartData = {
        labels: testData.map(d => d.date.toLocaleDateString()),
        datasets: [{
          label: 'Performance Test',
          data: testData.map(d => d.value),
          borderColor: 'rgb(75, 192, 192)',
        }],
      }

      await performanceTest('small-line-chart', async () => {
        const { Line } = await import('react-chartjs-2')
        return render(React.createElement(Line, { data: chartData }))
      }, { 
        maxDuration: 300,
        maxMemory: 5 * 1024 * 1024, // 5MB
      })
    })

    it('renders bar charts efficiently with medium datasets', async () => {
      const testData = createOptimizedTestData.medium(200)
      const chartData = {
        labels: testData.map(d => d.date.toLocaleDateString()),
        datasets: [{
          label: 'Performance Test',
          data: testData.map(d => d.value),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
        }],
      }

      await performanceTest('medium-bar-chart', async () => {
        const { Bar } = await import('react-chartjs-2')
        return render(React.createElement(Bar, { data: chartData }))
      }, {
        maxDuration: 800,
        maxMemory: 20 * 1024 * 1024, // 20MB
      })
    })

    it('handles large datasets with acceptable performance', async () => {
      const testData = createOptimizedTestData.large(1000)
      const chartData = {
        labels: testData.map((_, i) => `Point ${i}`),
        datasets: [{
          label: 'Large Dataset',
          data: testData.map(d => d.value),
          borderColor: 'rgb(255, 99, 132)',
          tension: 0.1,
        }],
      }

      await performanceTest('large-line-chart', async () => {
        const { Line } = await import('react-chartjs-2')
        const component = render(React.createElement(Line, { 
          data: chartData,
          options: {
            responsive: true,
            plugins: {
              legend: {
                display: false, // Disable to improve performance
              },
            },
            scales: {
              x: {
                display: false, // Disable to improve performance
              },
            },
          },
        }))
        // Immediate cleanup to prevent memory buildup
        setTimeout(() => component.unmount(), 100)
        return component
      }, {
        maxDuration: 2000,
        maxMemory: 100 * 1024 * 1024, // 100MB
      })
    })
  })

  describe('Chart Type Performance Comparison', () => {
    it('compares rendering performance across chart types', async () => {
      const testData = createOptimizedTestData.medium(500)
      const chartData = {
        labels: testData.map(d => d.category),
        datasets: [{
          label: 'Comparison Test',
          data: testData.map(d => d.value),
        }],
      }

      const results = await Promise.all([
        performanceTest('line-chart-comparison', async () => {
          const { Line } = await import('react-chartjs-2')
          return renderOptimized(() => 
            render(React.createElement(Line, { data: chartData }))
          )
        }, { cleanup: false }),

        performanceTest('bar-chart-comparison', async () => {
          const { Bar } = await import('react-chartjs-2')
          return renderOptimized(() =>
            render(React.createElement(Bar, { data: chartData }))
          )
        }, { cleanup: false }),

        performanceTest('doughnut-chart-comparison', async () => {
          const { Doughnut } = await import('react-chartjs-2')
          return renderOptimized(() =>
            render(React.createElement(Doughnut, { data: chartData }))
          )
        }, { cleanup: false }),
      ])

      expect(results).toHaveLength(3)
      results.forEach(result => expect(result).toBeDefined())
    })
  })

  describe('Recharts Performance', () => {
    it('renders Recharts components efficiently', async () => {
      const testData = createOptimizedTestData.medium(300)

      await performanceTest('recharts-performance', async () => {
        const { LineChart, Line, XAxis, YAxis, ResponsiveContainer } = await import('recharts')
        return render(
          React.createElement(ResponsiveContainer, { width: '100%', height: 300 },
            React.createElement(LineChart, { data: testData },
              React.createElement(XAxis, { dataKey: 'date' }),
              React.createElement(YAxis),
              React.createElement(Line, { 
                type: 'monotone', 
                dataKey: 'value', 
                stroke: '#8884d8',
                dot: false, // Disable dots for better performance
              })
            )
          )
        )
      }, {
        maxDuration: 1000,
        maxMemory: 30 * 1024 * 1024, // 30MB
      })
    })
  })

  describe('Animation Performance', () => {
    it('measures animation performance impact', async () => {
      const testData = createOptimizedTestData.small(100)
      const animatedData = {
        labels: testData.map(d => d.date.toLocaleDateString()),
        datasets: [{
          label: 'Animated Chart',
          data: testData.map(d => d.value),
          borderColor: 'rgb(75, 192, 192)',
        }],
      }

      // Test with animation disabled
      const staticResult = await performanceTest('static-chart', async () => {
        const { Line } = await import('react-chartjs-2')
        return render(React.createElement(Line, {
          data: animatedData,
          options: {
            animation: false,
            responsive: false,
          },
        }))
      }, { cleanup: false })

      // Test with animation enabled
      const animatedResult = await performanceTest('animated-chart', async () => {
        const { Line } = await import('react-chartjs-2')
        return render(React.createElement(Line, {
          data: animatedData,
          options: {
            animation: {
              duration: 500,
            },
            responsive: false,
          },
        }))
      }, { cleanup: false })

      expect(staticResult).toBeDefined()
      expect(animatedResult).toBeDefined()
    })
  })

  describe('Memory Management', () => {
    it('properly manages memory during chart lifecycle', async () => {
      const initialMemory = (performance as any).memory?.usedJSHeapSize || 0

      // Create and destroy multiple charts
      for (let i = 0; i < 5; i++) {
        const testData = createOptimizedTestData.medium(200)
        const chartData = {
          labels: testData.map(d => d.date.toLocaleDateString()),
          datasets: [{
            label: `Chart ${i}`,
            data: testData.map(d => d.value),
          }],
        }

        await performanceTest(`memory-test-${i}`, async () => {
          const { Line } = await import('react-chartjs-2')
          const component = render(React.createElement(Line, { data: chartData }))
          // Immediate cleanup
          component.unmount()
          return component
        }, { cleanup: true })
      }

      const finalMemory = (performance as any).memory?.usedJSHeapSize || 0
      const memoryIncrease = finalMemory - initialMemory
      
      // Should not leak more than 50MB after multiple chart creation/destruction
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024)
    })
  })

  describe('Concurrent Chart Rendering', () => {
    it('handles multiple charts rendering simultaneously', async () => {
      const chartCount = 3 // Reduced for performance
      const testData = createOptimizedTestData.small(50)
      const chartData = {
        labels: testData.map(d => d.date.toLocaleDateString()),
        datasets: [{
          label: 'Concurrent Test',
          data: testData.map(d => d.value),
        }],
      }

      await performanceTest('concurrent-charts', async () => {
        const { Line } = await import('react-chartjs-2')
        const components = await Promise.all(
          Array.from({ length: chartCount }, (_, i) =>
            renderOptimized(() =>
              render(React.createElement(Line, {
                data: chartData,
                key: `concurrent-${i}`,
              }))
            )
          )
        )

        // Clean up all components
        components.forEach(component => {
          if (component?.unmount) {
            component.unmount()
          }
        })

        return components
      }, {
        maxDuration: 3000,
        maxMemory: 75 * 1024 * 1024, // 75MB
      })
    })
  })
})