import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { performance } from 'perf_hooks';
import { CouplesDashboard } from '../../src/components/dashboards/CouplesDashboard';
import { CoachDashboard } from '../../src/components/dashboards/CoachDashboard';
import { createMockSupabaseClient } from '../utils/supabase-mock';
import { MockRealtimeChannel } from '../utils/realtime-mock';

// Mock performance APIs
const mockPerformanceObserver = jest.fn();
const mockPerformanceMark = jest.fn();
const mockPerformanceMeasure = jest.fn();

Object.defineProperty(global, 'PerformanceObserver', {
  writable: true,
  value: jest.fn().mockImplementation(() => ({
    observe: mockPerformanceObserver,
    disconnect: jest.fn(),
  })),
});

Object.defineProperty(performance, 'mark', {
  writable: true,
  value: mockPerformanceMark,
});

Object.defineProperty(performance, 'measure', {
  writable: true,
  value: mockPerformanceMeasure,
});

// Mock Chart.js for performance testing
jest.mock('react-chartjs-2', () => ({
  Line: ({ data }: any) => {
    // Simulate chart rendering delay
    const renderStart = performance.now();
    while (performance.now() - renderStart < 50) {
      // Simulate rendering work
    }
    return <div data-testid="perf-line-chart">Performance Line Chart</div>;
  },
  Bar: ({ data }: any) => {
    const renderStart = performance.now();
    while (performance.now() - renderStart < 30) {
      // Simulate rendering work
    }
    return <div data-testid="perf-bar-chart">Performance Bar Chart</div>;
  },
  Doughnut: ({ data }: any) => {
    const renderStart = performance.now();
    while (performance.now() - renderStart < 25) {
      // Simulate rendering work
    }
    return <div data-testid="perf-doughnut-chart">Performance Doughnut Chart</div>;
  },
}));

describe('Dashboard Performance Tests', () => {
  let mockSupabase: any;
  let mockRealtimeChannel: MockRealtimeChannel;
  let performanceMonitor: OptimizedPerformanceMonitor;

  // Optimized data generation with reduced memory footprint
  const generateLargeDataset = (size: number) => {
    const baseDate = new Date(2024, 0, 1);
    return {
      communication_scores: new Array(size).fill(0).map(() => Math.floor(Math.random() * 100)),
      trust_levels: new Array(size).fill(0).map(() => Math.floor(Math.random() * 100)),
      intimacy_levels: new Array(size).fill(0).map(() => Math.floor(Math.random() * 100)),
      dates: new Array(size).fill(0).map((_, i) => {
        const date = new Date(baseDate);
        date.setDate(date.getDate() + i);
        return date.toISOString().split('T')[0];
      }),
    };
  };

  const mockCoupleData = {
    id: 'couple-123',
    partner1_name: 'John',
    partner2_name: 'Jane',
    relationship_start: '2023-01-01',
  };

  beforeAll(() => {
    performanceMonitor = OptimizedPerformanceMonitor.getInstance();
  });

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    mockRealtimeChannel = new MockRealtimeChannel();
    mockSupabase.channel.mockReturnValue(mockRealtimeChannel);

    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockCoupleData, error: null }),
        }),
      }),
    });

    jest.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    // Force garbage collection to prevent memory buildup
    if (global.gc) {
      global.gc();
    }
  });

  describe('Initial Load Performance', () => {
    it('loads dashboard within acceptable time limits', async () => {
      const startTime = performance.now();

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const loadTime = performance.now() - startTime;
      expect(loadTime).toBeLessThan(2000); // Under 2 seconds
    });

    it('implements progressive loading for better perceived performance', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      // Profile section should load first
      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      }, { timeout: 500 });

      // Charts should load progressively
      await waitFor(() => {
        expect(screen.getByTestId('perf-line-chart')).toBeInTheDocument();
      }, { timeout: 1000 });

      // AI insights load last
      await waitFor(() => {
        expect(screen.getByTestId('ai-insights-section')).toBeInTheDocument();
      }, { timeout: 1500 });
    });

    it('lazy loads non-critical components', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      // Critical components load immediately
      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Non-critical components are lazy loaded
      expect(screen.queryByTestId('export-modal')).not.toBeInTheDocument();
      expect(screen.queryByTestId('settings-panel')).not.toBeInTheDocument();

      // Trigger lazy loading
      fireEvent.click(screen.getByText('Export Data'));

      await waitFor(() => {
        expect(screen.getByTestId('export-modal')).toBeInTheDocument();
      });
    });

    it('preloads critical resources', async () => {
      const preloadSpy = jest.spyOn(document.head, 'appendChild');

      render(<CouplesDashboard coupleId="couple-123" />);

      // Verify preload links are added
      expect(preloadSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          rel: 'preload',
          as: 'script',
        })
      );

      preloadSpy.mockRestore();
    });
  });

  describe('Chart Rendering Performance', () => {
    it('renders charts efficiently with large datasets', async () => {
      const largeDataset = generateLargeDataset(1000);
      
      mockSupabase.rpc.mockResolvedValue({
        data: largeDataset,
        error: null,
      });

      const startTime = performance.now();

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByTestId('perf-line-chart')).toBeInTheDocument();
      });

      const renderTime = performance.now() - startTime;
      expect(renderTime).toBeLessThan(3000); // Under 3 seconds even with 1000 data points
    });

    it('implements virtualization for large datasets', async () => {
      const veryLargeDataset = generateLargeDataset(10000);
      
      mockSupabase.rpc.mockResolvedValue({
        data: veryLargeDataset,
        error: null,
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByTestId('perf-line-chart')).toBeInTheDocument();
      });

      // Chart should only render visible data points
      const chart = screen.getByTestId('perf-line-chart');
      expect(chart).toHaveAttribute('data-virtualized', 'true');
    });

    it('debounces chart updates during rapid data changes', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByTestId('perf-line-chart')).toBeInTheDocument();
      });

      const chartUpdateSpy = jest.fn();
      const originalUpdateChart = (global as any).updateChart;
      (global as any).updateChart = chartUpdateSpy;

      // Send rapid updates
      for (let i = 0; i < 10; i++) {
        mockRealtimeChannel.triggerUpdate('analytics_update', {
          communication_scores: [85, 88, 90 + i],
        });
      }

      await waitFor(() => {
        // Should be debounced to prevent excessive re-renders
        expect(chartUpdateSpy).toHaveBeenCalledTimes(1);
      });

      (global as any).updateChart = originalUpdateChart;
    });

    it('uses requestAnimationFrame for smooth animations', async () => {
      const rafSpy = jest.spyOn(window, 'requestAnimationFrame');

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByTestId('perf-line-chart')).toBeInTheDocument();
      });

      // Trigger animation
      mockRealtimeChannel.triggerUpdate('analytics_update', {
        communication_scores: [85, 88, 95],
      });

      expect(rafSpy).toHaveBeenCalled();
      rafSpy.mockRestore();
    });
  });

  describe('Memory Management', () => {
    it('prevents memory leaks from real-time subscriptions', async () => {
      const initialMemory = (performance as any).memory?.usedJSHeapSize || 0;

      const { unmount } = render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Simulate high-frequency updates
      for (let i = 0; i < 100; i++) {
        mockRealtimeChannel.triggerUpdate('analytics_update', {
          communication_scores: Array(100).fill(0).map(() => Math.random() * 100),
        });
      }

      unmount();

      // Force garbage collection if available
      if ((global as any).gc) {
        (global as any).gc();
      }

      const finalMemory = (performance as any).memory?.usedJSHeapSize || 0;
      const memoryIncrease = finalMemory - initialMemory;

      expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024); // Less than 10MB increase
    });

    it('cleans up event listeners on component unmount', async () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

      const { unmount } = render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const addedListeners = addEventListenerSpy.mock.calls.length;

      unmount();

      const removedListeners = removeEventListenerSpy.mock.calls.length;

      expect(removedListeners).toBe(addedListeners);

      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    });

    it('implements efficient data caching strategy', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const initialAPICalls = mockSupabase.rpc.mock.calls.length;

      // Trigger re-render with same data
      mockRealtimeChannel.triggerUpdate('analytics_update', generateLargeDataset(100));
      
      // Immediate subsequent call should use cache
      mockRealtimeChannel.triggerUpdate('analytics_update', generateLargeDataset(100));

      // Should not make additional API calls due to caching
      expect(mockSupabase.rpc.mock.calls.length).toBe(initialAPICalls);
    });

    it('limits concurrent real-time connections', async () => {
      const dashboards = [];

      // Try to create many dashboard instances
      for (let i = 0; i < 20; i++) {
        dashboards.push(render(<CouplesDashboard coupleId={`couple-${i}`} />));
      }

      await waitFor(() => {
        expect(screen.getAllByText(/John & Jane|Loading/)).toHaveLength(20);
      });

      // Should limit concurrent connections to prevent resource exhaustion
      const activeConnections = mockRealtimeChannel.getActiveConnectionCount();
      expect(activeConnections).toBeLessThanOrEqual(10);

      // Clean up
      dashboards.forEach(dashboard => dashboard.unmount());
    });
  });

  describe('Real-time Performance', () => {
    it('handles high-frequency real-time updates efficiently', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const startTime = performance.now();

      // Send 100 rapid updates
      for (let i = 0; i < 100; i++) {
        mockRealtimeChannel.triggerUpdate('analytics_update', {
          communication_scores: [85 + i % 10],
          timestamp: Date.now() + i,
        });
      }

      const endTime = performance.now();
      
      expect(endTime - startTime).toBeLessThan(500); // Under 500ms for 100 updates
    });

    it('implements message throttling under high load', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const updateHandler = jest.fn();
      mockRealtimeChannel.onUpdate = updateHandler;

      // Send messages faster than processing capacity
      for (let i = 0; i < 1000; i++) {
        mockRealtimeChannel.triggerUpdate('analytics_update', { sequence: i });
      }

      await waitFor(() => {
        // Should throttle to prevent overwhelming the UI
        expect(updateHandler).toHaveBeenCalledTimes(lessThan(1000));
      });
    });

    it('prioritizes critical updates over non-critical ones', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const processedUpdates: string[] = [];
      const originalTriggerUpdate = mockRealtimeChannel.triggerUpdate;
      
      mockRealtimeChannel.triggerUpdate = (type: string, data: any) => {
        processedUpdates.push(type);
        return originalTriggerUpdate.call(mockRealtimeChannel, type, data);
      };

      // Send mixed priority updates
      mockRealtimeChannel.triggerUpdate('analytics_update', {}); // Low priority
      mockRealtimeChannel.triggerUpdate('emergency_alert', {}); // High priority
      mockRealtimeChannel.triggerUpdate('goal_progress', {});   // Medium priority
      mockRealtimeChannel.triggerUpdate('system_notification', {}); // Low priority

      await waitFor(() => {
        // High priority updates should be processed first
        expect(processedUpdates[0]).toBe('emergency_alert');
      });
    });

    it('maintains responsiveness during data processing', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Start heavy data processing
      mockRealtimeChannel.triggerUpdate('analytics_update', generateLargeDataset(5000));

      // UI should remain responsive
      const startTime = performance.now();
      
      fireEvent.click(screen.getByText('Add Goal'));
      
      const responseTime = performance.now() - startTime;
      expect(responseTime).toBeLessThan(100); // Under 100ms response time
    });
  });

  describe('Network Performance', () => {
    it('implements efficient data compression', async () => {
      const compressionSpy = jest.fn();
      (global as any).CompressionStream = jest.fn().mockImplementation(() => ({
        compress: compressionSpy,
      }));

      render(<CouplesDashboard coupleId="couple-123" />);

      // Send large update that should be compressed
      const largeUpdate = {
        analytics_data: generateLargeDataset(1000),
        session_notes: Array(100).fill('This is a long session note that should be compressed'),
      };

      mockRealtimeChannel.triggerUpdate('bulk_data_update', largeUpdate);

      await waitFor(() => {
        expect(compressionSpy).toHaveBeenCalled();
      });
    });

    it('implements request batching to reduce network calls', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const initialAPICallCount = mockSupabase.from.mock.calls.length;

      // Trigger multiple operations that could be batched
      fireEvent.click(screen.getByText('Add Goal'));
      fireEvent.click(screen.getByText('Update Progress'));
      fireEvent.click(screen.getByText('Save Changes'));

      await waitFor(() => {
        // Should batch requests instead of making individual calls
        const finalAPICallCount = mockSupabase.from.mock.calls.length;
        expect(finalAPICallCount - initialAPICallCount).toBeLessThanOrEqual(2);
      });
    });

    it('implements intelligent prefetching', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Should prefetch likely-to-be-needed data
      expect(mockSupabase.rpc).toHaveBeenCalledWith('prefetch_related_data', {
        couple_id: 'couple-123',
        prefetch_types: ['recent_sessions', 'upcoming_goals', 'coach_notes'],
      });
    });

    it('handles offline scenarios gracefully', async () => {
      // Mock offline state
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('Offline mode')).toBeInTheDocument();
        expect(screen.getByText('Some features may be limited')).toBeInTheDocument();
      });

      // Should still show cached data
      expect(screen.getByText('John & Jane')).toBeInTheDocument();

      // Reset
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });
    });
  });

  describe('Resource Optimization', () => {
    it('implements code splitting for better bundle size', async () => {
      const originalImport = (global as any).import;
      const dynamicImportSpy = jest.fn().mockResolvedValue({ default: () => null });
      (global as any).import = dynamicImportSpy;

      render(<CouplesDashboard coupleId="couple-123" />);

      // Should dynamically import non-critical components
      expect(dynamicImportSpy).toHaveBeenCalledWith(
        expect.stringContaining('ExportModal')
      );

      (global as any).import = originalImport;
    });

    it('optimizes image loading and rendering', async () => {
      const intersectionObserverSpy = jest.fn();
      (global as any).IntersectionObserver = jest.fn().mockImplementation(() => ({
        observe: intersectionObserverSpy,
        disconnect: jest.fn(),
      }));

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Should use intersection observer for lazy loading images
      expect(intersectionObserverSpy).toHaveBeenCalled();
    });

    it('implements service worker for caching strategies', async () => {
      const serviceWorkerSpy = jest.fn();
      Object.defineProperty(navigator, 'serviceWorker', {
        value: {
          register: serviceWorkerSpy,
          ready: Promise.resolve({}),
        },
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      expect(serviceWorkerSpy).toHaveBeenCalledWith('/sw.js');
    });
  });

  describe('Performance Monitoring', () => {
    it('tracks core web vitals metrics', async () => {
      const vitalsTracker = jest.fn();
      (global as any).trackWebVitals = vitalsTracker;

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      expect(vitalsTracker).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'LCP', // Largest Contentful Paint
          value: expect.any(Number),
        })
      );
    });

    it('reports performance issues automatically', async () => {
      const errorReporter = jest.fn();
      (global as any).reportError = errorReporter;

      // Mock slow rendering
      const slowRenderComponent = () => {
        const start = performance.now();
        while (performance.now() - start < 2000) {
          // Simulate blocking operation
        }
        return <div>Slow Component</div>;
      };

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(errorReporter).toHaveBeenCalledWith({
          type: 'performance_issue',
          metric: 'slow_render',
          value: expect.any(Number),
        });
      });
    });

    it('implements performance budgets and alerts', async () => {
      const budgetAlert = jest.fn();
      (global as any).performanceBudgetAlert = budgetAlert;

      render(<CouplesDashboard coupleId="couple-123" />);

      // Simulate exceeding performance budget
      const largePayload = generateLargeDataset(50000);
      mockRealtimeChannel.triggerUpdate('analytics_update', largePayload);

      await waitFor(() => {
        expect(budgetAlert).toHaveBeenCalledWith({
          metric: 'bundle_size',
          threshold: '500KB',
          actual: expect.any(String),
        });
      });
    });
  });

  describe('Load Testing', () => {
    it('handles concurrent user load efficiently', async () => {
      const dashboardInstances = [];

      const startTime = performance.now();

      // Simulate 50 concurrent users
      for (let i = 0; i < 50; i++) {
        dashboardInstances.push(
          render(<CouplesDashboard coupleId={`couple-${i}`} />)
        );
      }

      // Wait for all to load
      await waitFor(() => {
        expect(screen.getAllByText(/John & Jane|Loading/)).toHaveLength(50);
      });

      const loadTime = performance.now() - startTime;
      expect(loadTime).toBeLessThan(5000); // Under 5 seconds for 50 concurrent loads

      // Clean up
      dashboardInstances.forEach(instance => instance.unmount());
    });

    it('maintains performance under stress conditions', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const operations = [];

      // Simulate stress conditions
      for (let i = 0; i < 1000; i++) {
        operations.push(
          mockRealtimeChannel.triggerUpdate('analytics_update', {
            communication_scores: Array(10).fill(0).map(() => Math.random() * 100),
          })
        );
      }

      const startTime = performance.now();
      await Promise.all(operations);
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(10000); // Under 10 seconds for 1000 operations

      // UI should remain responsive
      fireEvent.click(screen.getByText('Add Goal'));
      expect(screen.getByTestId('goal-modal')).toBeInTheDocument();
    });
  });
});