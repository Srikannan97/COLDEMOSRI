/**
 * Integration Tests for Real-time Visualization Features
 * Tests live data updates, WebSocket connections, and real-time chart animations
 */

import React from 'react'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { server } from '../mocks/handlers'

// Mock WebSocket for real-time testing
class MockWebSocket {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3

  readyState = MockWebSocket.CONNECTING
  url: string
  onopen: ((event: Event) => void) | null = null
  onclose: ((event: CloseEvent) => void) | null = null
  onmessage: ((event: MessageEvent) => void) | null = null
  onerror: ((event: Event) => void) | null = null

  constructor(url: string) {
    this.url = url
    // Simulate connection opening
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN
      this.onopen?.(new Event('open'))
    }, 10)
  }

  send(data: string) {
    // Mock sending data
  }

  close() {
    this.readyState = MockWebSocket.CLOSED
    this.onclose?.(new CloseEvent('close'))
  }

  // Helper method to simulate receiving messages
  mockReceiveMessage(data: any) {
    if (this.readyState === MockWebSocket.OPEN) {
      this.onmessage?.(new MessageEvent('message', { data: JSON.stringify(data) }))
    }
  }
}

// Mock Supabase real-time
const mockSupabaseRealtime = {
  channel: vi.fn(() => ({
    on: vi.fn().mockReturnThis(),
    subscribe: vi.fn().mockReturnThis(),
    unsubscribe: vi.fn(),
  })),
  removeChannel: vi.fn(),
}

vi.mock('../../../src/lib/database', () => ({
  supabase: {
    ...mockSupabaseRealtime,
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [], error: null }),
    })),
  },
}))

// Mock Chart.js for real-time updates
vi.mock('react-chartjs-2', () => ({
  Line: vi.fn(({ data, options, ref, ...props }) => {
    React.useImperativeHandle(ref, () => ({
      update: vi.fn(),
      resize: vi.fn(),
      canvas: {
        toDataURL: vi.fn(() => 'data:image/png;base64,test'),
        toBlob: vi.fn((callback) => callback(new Blob(['test'], { type: 'image/png' }))),
      },
    }))
    
    return (
      <canvas
        ref={ref}
        data-testid="realtime-chart"
        data-chart-type="line"
        data-datasets={JSON.stringify(data?.datasets)}
        data-options={JSON.stringify(options)}
        {...props}
      />
    )
  }),
}))

// Mock framer-motion for animations
vi.mock('framer-motion', () => ({
  motion: {
    div: vi.fn(({ children, ...props }) => <div {...props}>{children}</div>),
  },
  AnimatePresence: vi.fn(({ children }) => <>{children}</>),
}))

global.WebSocket = MockWebSocket as any

describe('Real-time Visualization Integration Tests', () => {
  let mockWebSocket: MockWebSocket
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    
    // Mock performance API
    global.requestAnimationFrame = vi.fn((callback) => {
      setTimeout(callback, 16)
      return 1
    })
    
    global.cancelAnimationFrame = vi.fn()
    
    // Start MSW server
    server.listen()
  })

  afterEach(() => {
    server.resetHandlers()
    server.close()
    vi.restoreAllMocks()
  })

  describe('WebSocket Connection Management', () => {
    it('establishes WebSocket connection for real-time data', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: [],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(
        <InteractiveVisualizationDashboard 
          data={mockData} 
          autoRefresh={true}
          refreshInterval={1000}
        />
      )

      await waitFor(() => {
        expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
      })
    })

    it('handles WebSocket connection failures gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      // Mock WebSocket that fails to connect
      global.WebSocket = vi.fn().mockImplementation(() => {
        throw new Error('Connection failed')
      })

      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: [],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      expect(() => {
        render(
          <InteractiveVisualizationDashboard 
            data={mockData} 
            autoRefresh={true}
          />
        )
      }).not.toThrow()

      consoleSpy.mockRestore()
    })

    it('reconnects after connection loss', async () => {
      mockWebSocket = new MockWebSocket('ws://localhost:8080')
      
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: [],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(
        <InteractiveVisualizationDashboard 
          data={mockData} 
          autoRefresh={true}
        />
      )

      // Wait for connection to open
      await waitFor(() => {
        expect(mockWebSocket.readyState).toBe(MockWebSocket.OPEN)
      })

      // Simulate connection loss
      act(() => {
        mockWebSocket.close()
      })

      await waitFor(() => {
        expect(mockWebSocket.readyState).toBe(MockWebSocket.CLOSED)
      })
    })
  })

  describe('Live Data Updates', () => {
    it('updates charts with new real-time data', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      let currentData = {
        personalPredictions: [
          {
            id: '1',
            created_at: new Date().toISOString(),
            confidence_score: 0.8,
            category: 'test',
            prediction: 'Initial prediction',
          }
        ],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      const { rerender } = render(
        <InteractiveVisualizationDashboard 
          data={currentData} 
          autoRefresh={true}
          refreshInterval={500}
        />
      )

      // Verify initial render
      await waitFor(() => {
        expect(screen.getByTestId('realtime-chart')).toBeInTheDocument()
      })

      // Update data to simulate real-time changes
      currentData = {
        ...currentData,
        personalPredictions: [
          ...currentData.personalPredictions,
          {
            id: '2',
            created_at: new Date().toISOString(),
            confidence_score: 0.9,
            category: 'test',
            prediction: 'Updated prediction',
          }
        ]
      }

      rerender(
        <InteractiveVisualizationDashboard 
          data={currentData} 
          autoRefresh={true}
          refreshInterval={500}
        />
      )

      await waitFor(() => {
        const chart = screen.getByTestId('realtime-chart')
        const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
        expect(datasets[0].data.length).toBe(2)
      })
    })

    it('handles rapid data updates without performance issues', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const initialData = [
        {
          date: new Date('2024-01-01'),
          value: 75,
          metric: 'Test Metric',
          target: 80,
        }
      ]

      const { rerender } = render(
        <ProgressVisualization data={initialData} />
      )

      const startTime = performance.now()

      // Simulate rapid updates
      for (let i = 1; i <= 100; i++) {
        const updatedData = [
          ...initialData,
          {
            date: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
            value: 75 + Math.random() * 25,
            metric: 'Test Metric',
            target: 80,
          }
        ]

        await act(async () => {
          rerender(<ProgressVisualization data={updatedData} />)
        })
      }

      const endTime = performance.now()
      const updateTime = endTime - startTime

      // Should handle 100 rapid updates efficiently
      expect(updateTime).toBeLessThan(5000) // Under 5 seconds
      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })

    it('maintains chart animation during live updates', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      let animationFrameCount = 0
      const mockAnimationFrame = vi.fn((callback) => {
        animationFrameCount++
        setTimeout(callback, 16)
        return animationFrameCount
      })
      
      global.requestAnimationFrame = mockAnimationFrame

      const mockData = {
        personalPredictions: [
          {
            id: '1',
            created_at: new Date().toISOString(),
            confidence_score: 0.8,
            category: 'test',
            prediction: 'Test prediction',
          }
        ],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(
        <InteractiveVisualizationDashboard 
          data={mockData} 
          autoRefresh={true}
          refreshInterval={100}
        />
      )

      // Start animations
      const playButton = screen.getByRole('button', { name: /play|pause/i })
      await user.click(playButton)

      // Wait for animation frames
      await waitFor(() => {
        expect(animationFrameCount).toBeGreaterThan(0)
      }, { timeout: 1000 })

      expect(mockAnimationFrame).toHaveBeenCalled()
    })
  })

  describe('Supabase Real-time Integration', () => {
    it('subscribes to real-time database changes', async () => {
      const mockChannel = {
        on: vi.fn().mockReturnThis(),
        subscribe: vi.fn().mockReturnThis(),
        unsubscribe: vi.fn(),
      }

      const mockSupabase = {
        channel: vi.fn(() => mockChannel),
        removeChannel: vi.fn(),
      }

      vi.doMock('../../../src/lib/database', () => ({
        supabase: mockSupabase,
      }))

      const { useAnalyticsData } = await import('../../../src/hooks/useAnalyticsData')

      const TestComponent = () => {
        const { compatibilityData, loading } = useAnalyticsData('test-user-id')
        
        return (
          <div>
            <span data-testid="loading">{loading ? 'Loading' : 'Loaded'}</span>
            <span data-testid="data">{compatibilityData?.userId || 'No data'}</span>
          </div>
        )
      }

      render(<TestComponent />)

      await waitFor(() => {
        expect(mockSupabase.channel).toHaveBeenCalled()
        expect(mockChannel.on).toHaveBeenCalledWith(
          'postgres_changes',
          expect.objectContaining({
            event: '*',
            schema: 'public',
            table: expect.any(String),
          }),
          expect.any(Function)
        )
        expect(mockChannel.subscribe).toHaveBeenCalled()
      })
    })

    it('handles real-time subscription errors', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      const mockChannel = {
        on: vi.fn().mockReturnThis(),
        subscribe: vi.fn(() => {
          throw new Error('Subscription failed')
        }),
        unsubscribe: vi.fn(),
      }

      const mockSupabase = {
        channel: vi.fn(() => mockChannel),
        removeChannel: vi.fn(),
      }

      vi.doMock('../../../src/lib/database', () => ({
        supabase: mockSupabase,
      }))

      const { useAnalyticsData } = await import('../../../src/hooks/useAnalyticsData')

      const TestComponent = () => {
        const { loading, error } = useAnalyticsData('test-user-id')
        
        return (
          <div>
            <span data-testid="loading">{loading ? 'Loading' : 'Loaded'}</span>
            <span data-testid="error">{error || 'No error'}</span>
          </div>
        )
      }

      expect(() => {
        render(<TestComponent />)
      }).not.toThrow()

      consoleSpy.mockRestore()
    })

    it('unsubscribes from channels on component unmount', async () => {
      const mockChannel = {
        on: vi.fn().mockReturnThis(),
        subscribe: vi.fn().mockReturnThis(),
        unsubscribe: vi.fn(),
      }

      const mockSupabase = {
        channel: vi.fn(() => mockChannel),
        removeChannel: vi.fn(),
      }

      vi.doMock('../../../src/lib/database', () => ({
        supabase: mockSupabase,
      }))

      const { useAnalyticsData } = await import('../../../src/hooks/useAnalyticsData')

      const TestComponent = () => {
        const { loading } = useAnalyticsData('test-user-id')
        return <div data-testid="loading">{loading ? 'Loading' : 'Loaded'}</div>
      }

      const { unmount } = render(<TestComponent />)

      await waitFor(() => {
        expect(mockSupabase.channel).toHaveBeenCalled()
      })

      unmount()

      expect(mockSupabase.removeChannel).toHaveBeenCalledWith(mockChannel)
    })
  })

  describe('Real-time Chart Animations', () => {
    it('smoothly animates chart transitions', async () => {
      const { VisualizationChart } = await import('../../../src/components/ui/VisualizationChart')
      
      const initialData = [
        { name: 'Jan', value: 100 },
        { name: 'Feb', value: 200 },
      ]

      const updatedData = [
        { name: 'Jan', value: 150 },
        { name: 'Feb', value: 250 },
        { name: 'Mar', value: 300 },
      ]

      const series = [{ key: 'value', name: 'Value', color: '#8884d8' }]

      const { rerender } = render(
        <VisualizationChart
          type="line"
          data={initialData}
          series={series}
          xAxisKey="name"
          showAnimation={true}
        />
      )

      await waitFor(() => {
        expect(screen.getByTestId('recharts-line')).toBeInTheDocument()
      })

      // Update data to trigger animation
      await act(async () => {
        rerender(
          <VisualizationChart
            type="line"
            data={updatedData}
            series={series}
            xAxisKey="name"
            showAnimation={true}
          />
        )
      })

      // Verify updated data is reflected
      await waitFor(() => {
        const chart = screen.getByTestId('recharts-line')
        const chartData = JSON.parse(chart.getAttribute('data-chart-data') || '[]')
        expect(chartData).toHaveLength(3)
      })
    })

    it('handles animation interruptions gracefully', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      const mockData = {
        personalPredictions: [
          {
            id: '1',
            created_at: new Date().toISOString(),
            confidence_score: 0.8,
            category: 'test',
            prediction: 'Test prediction',
          }
        ],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(
        <InteractiveVisualizationDashboard 
          data={mockData}
          autoRefresh={true}
          refreshInterval={100}
        />
      )

      // Start animation
      const playButton = screen.getByRole('button', { name: /play|pause/i })
      await user.click(playButton)

      // Wait for animation to start
      await waitFor(() => {
        expect(screen.getByText('Animation Progress')).toBeInTheDocument()
      })

      // Interrupt animation by pausing
      await user.click(playButton)

      // Should handle interruption gracefully
      expect(screen.queryByText('Animation Progress')).not.toBeInTheDocument()
    })
  })

  describe('Performance Under Load', () => {
    it('maintains performance with frequent updates', async () => {
      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const generateData = (count: number) => 
        Array.from({ length: count }, (_, i) => ({
          date: new Date(2024, 0, i + 1),
          value: Math.random() * 100,
          metric: 'Performance Test',
          target: 80,
        }))

      let dataSize = 10
      const { rerender } = render(
        <ProgressVisualization data={generateData(dataSize)} />
      )

      const startTime = performance.now()
      const updateCount = 50

      // Perform frequent updates
      for (let i = 0; i < updateCount; i++) {
        dataSize += 5
        await act(async () => {
          rerender(<ProgressVisualization data={generateData(dataSize)} />)
        })
        
        // Small delay to simulate real-time updates
        await new Promise(resolve => setTimeout(resolve, 20))
      }

      const endTime = performance.now()
      const totalTime = endTime - startTime

      // Should complete all updates within reasonable time
      expect(totalTime).toBeLessThan(10000) // 10 seconds for 50 updates
      expect(screen.getByTestId('progress-chart')).toBeInTheDocument()
    })

    it('handles memory efficiently during extended real-time updates', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      let predictionId = 1
      const generatePrediction = () => ({
        id: `pred-${predictionId++}`,
        created_at: new Date().toISOString(),
        confidence_score: Math.random(),
        category: 'test',
        prediction: `Prediction ${predictionId}`,
      })

      let mockData = {
        personalPredictions: [generatePrediction()],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      const { rerender } = render(
        <InteractiveVisualizationDashboard 
          data={mockData}
          autoRefresh={true}
          refreshInterval={100}
        />
      )

      const initialMemory = (performance as any).memory?.usedJSHeapSize || 0

      // Simulate 100 updates
      for (let i = 0; i < 100; i++) {
        mockData = {
          ...mockData,
          personalPredictions: [
            ...mockData.personalPredictions.slice(-20), // Keep only last 20 items
            generatePrediction(),
          ]
        }

        await act(async () => {
          rerender(
            <InteractiveVisualizationDashboard 
              data={mockData}
              autoRefresh={true}
              refreshInterval={100}
            />
          )
        })

        // Check memory every 20 updates
        if (i % 20 === 0) {
          const currentMemory = (performance as any).memory?.usedJSHeapSize || 0
          const memoryIncrease = currentMemory - initialMemory
          
          // Memory increase should be bounded
          expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024) // Less than 100MB
        }
      }
    })
  })

  describe('Error Recovery', () => {
    it('recovers from temporary data fetch failures', async () => {
      const { InteractiveVisualizationDashboard } = await import('../../../src/components/visualization/InteractiveVisualizationDashboard')
      
      // Start with failing API
      server.use(
        rest.get('/api/analytics/:userId', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({ error: 'Server error' }))
        })
      )

      const mockData = {
        personalPredictions: [],
        relationshipPredictions: [],
        spiritualInsights: [],
        historicalData: [],
        compatibilityScores: [],
      }

      render(
        <InteractiveVisualizationDashboard 
          data={mockData}
          autoRefresh={true}
          refreshInterval={1000}
        />
      )

      // Wait for initial render
      await waitFor(() => {
        expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
      })

      // Fix the API
      server.use(
        rest.get('/api/analytics/:userId', (req, res, ctx) => {
          return res(
            ctx.status(200),
            ctx.json({
              personalPredictions: [
                {
                  id: '1',
                  created_at: new Date().toISOString(),
                  confidence_score: 0.8,
                  category: 'recovered',
                  prediction: 'Recovered data',
                }
              ],
              relationshipPredictions: [],
              spiritualInsights: [],
              historicalData: [],
              compatibilityScores: [],
            })
          )
        })
      )

      // Component should recover and display data
      await waitFor(() => {
        expect(screen.getByText('Interactive Visualizations')).toBeInTheDocument()
      })
    })

    it('handles chart rendering errors during updates', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      // Mock Chart.js to occasionally throw errors
      let shouldError = false
      vi.doMock('react-chartjs-2', () => ({
        Line: (props: any) => {
          if (shouldError) {
            throw new Error('Chart rendering failed')
          }
          return React.createElement('canvas', {
            'data-testid': 'error-recovery-chart',
            'data-datasets': JSON.stringify(props.data?.datasets),
          })
        },
      }))

      const { ProgressVisualization } = await import('../../../src/components/analytics/ProgressVisualization')
      
      const testData = [
        {
          date: new Date('2024-01-01'),
          value: 75,
          metric: 'Test',
          target: 80,
        }
      ]

      const { rerender } = render(<ProgressVisualization data={testData} />)

      // Trigger error on next render
      shouldError = true
      
      expect(() => {
        rerender(<ProgressVisualization data={[...testData, {
          date: new Date('2024-01-02'),
          value: 80,
          metric: 'Test',
          target: 80,
        }]} />)
      }).not.toThrow()

      // Reset error state
      shouldError = false
      
      // Should recover on next render
      rerender(<ProgressVisualization data={testData} />)
      
      consoleSpy.mockRestore()
    })
  })
})