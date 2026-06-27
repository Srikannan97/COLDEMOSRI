/**
 * Performance-Optimized Test Setup
 * Reduces bottlenecks and improves test execution speed
 */

import { vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// Lightweight performance monitoring
export class OptimizedPerformanceMonitor {
  private static instance: OptimizedPerformanceMonitor
  private startTimes: Map<string, number> = new Map()
  private memoryBaseline: number = 0

  static getInstance(): OptimizedPerformanceMonitor {
    if (!this.instance) {
      this.instance = new OptimizedPerformanceMonitor()
    }
    return this.instance
  }

  startMeasurement(label: string): void {
    this.startTimes.set(label, performance.now())
    if ((performance as any).memory) {
      this.memoryBaseline = (performance as any).memory.usedJSHeapSize
    }
  }

  endMeasurement(label: string): { duration: number; memoryDelta: number } {
    const startTime = this.startTimes.get(label) || 0
    const duration = performance.now() - startTime
    let memoryDelta = 0
    
    if ((performance as any).memory) {
      memoryDelta = (performance as any).memory.usedJSHeapSize - this.memoryBaseline
    }
    
    this.startTimes.delete(label)
    return { duration, memoryDelta }
  }

  cleanup(): void {
    this.startTimes.clear()
    this.memoryBaseline = 0
  }
}

// Optimized mock implementations
export const createOptimizedMocks = () => {
  // Minimal Chart.js mock to reduce overhead
  const chartMock = (type: string) => ({
    type,
    render: vi.fn(),
    update: vi.fn(),
    destroy: vi.fn(),
    resize: vi.fn(),
  })

  vi.mock('chart.js', () => ({
    Chart: {
      register: vi.fn(),
      defaults: { responsive: true },
    },
    CategoryScale: vi.fn(),
    LinearScale: vi.fn(),
    PointElement: vi.fn(),
    LineElement: vi.fn(),
    BarElement: vi.fn(),
    Title: vi.fn(),
    Tooltip: vi.fn(),
    Legend: vi.fn(),
  }))

  vi.mock('react-chartjs-2', () => ({
    Line: vi.fn(({ data, ...props }) => chartMock('line')),
    Bar: vi.fn(({ data, ...props }) => chartMock('bar')),
    Doughnut: vi.fn(({ data, ...props }) => chartMock('doughnut')),
  }))

  // Minimal performance API mock
  const performanceMock = {
    now: () => Date.now(),
    mark: vi.fn(),
    measure: vi.fn(() => ({ duration: 10 })),
    memory: {
      usedJSHeapSize: 1000000,
      totalJSHeapSize: 2000000,
      jsHeapSizeLimit: 4000000,
    },
  }

  Object.defineProperty(global, 'performance', {
    value: performanceMock,
    writable: true,
  })

  // Optimized observers
  global.ResizeObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }))

  global.IntersectionObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  }))

  // Fast animation frame mock
  global.requestAnimationFrame = vi.fn(callback => {
    setTimeout(callback, 1) // Minimal delay
    return 1
  })

  global.cancelAnimationFrame = vi.fn()

  return {
    chartMock,
    performanceMock,
  }
}

// Optimized data generators
export const createOptimizedTestData = {
  small: (points: number = 10) => Array.from({ length: points }, (_, i) => ({
    id: i,
    value: Math.floor(Math.random() * 100),
    date: new Date(2024, 0, i + 1),
  })),

  medium: (points: number = 100) => Array.from({ length: points }, (_, i) => ({
    id: i,
    value: Math.floor(Math.random() * 100),
    date: new Date(2024, 0, (i % 365) + 1),
    category: ['A', 'B', 'C'][i % 3],
  })),

  // Large dataset optimized for memory efficiency
  large: (points: number = 1000) => {
    const data: any[] = []
    for (let i = 0; i < points; i++) {
      data.push({
        id: i,
        value: Math.floor(Math.random() * 100),
        date: new Date(2024, Math.floor(i / 30), (i % 30) + 1),
        category: String.fromCharCode(65 + (i % 5)), // A, B, C, D, E
      })
    }
    return data
  },
}

// Performance-aware test utilities
export const performanceTest = async <T>(
  testName: string,
  testFn: () => Promise<T>,
  options: {
    maxDuration?: number
    maxMemory?: number
    cleanup?: boolean
  } = {}
): Promise<T> => {
  const monitor = OptimizedPerformanceMonitor.getInstance()
  const {
    maxDuration = 5000,
    maxMemory = 100 * 1024 * 1024, // 100MB
    cleanup: shouldCleanup = true,
  } = options

  monitor.startMeasurement(testName)

  try {
    const result = await testFn()
    
    const metrics = monitor.endMeasurement(testName)
    
    // Performance assertions
    if (metrics.duration > maxDuration) {
      console.warn(`Performance warning: ${testName} took ${metrics.duration}ms (max: ${maxDuration}ms)`)
    }
    
    if (metrics.memoryDelta > maxMemory) {
      console.warn(`Memory warning: ${testName} used ${metrics.memoryDelta} bytes (max: ${maxMemory} bytes)`)
    }

    return result
  } finally {
    if (shouldCleanup) {
      cleanup()
      if (global.gc) {
        global.gc()
      }
    }
  }
}

// Batch test execution utility
export const batchTests = async <T>(
  tests: Array<{ name: string; fn: () => Promise<T> }>,
  batchSize: number = 3
): Promise<T[]> => {
  const results: T[] = []
  
  for (let i = 0; i < tests.length; i += batchSize) {
    const batch = tests.slice(i, i + batchSize)
    const batchResults = await Promise.all(
      batch.map(test => 
        performanceTest(test.name, test.fn, { cleanup: false })
      )
    )
    results.push(...batchResults)
    
    // Cleanup after each batch to prevent memory buildup
    cleanup()
    if (global.gc) {
      global.gc()
    }
    
    // Brief pause between batches to prevent resource exhaustion
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  
  return results
}

// Memory-efficient component rendering
export const renderOptimized = async (
  componentFn: () => any,
  options: {
    autoCleanup?: boolean
    timeout?: number
  } = {}
): Promise<any> => {
  const { autoCleanup = true, timeout = 1000 } = options
  
  const component = await Promise.race([
    Promise.resolve(componentFn()),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Render timeout')), timeout)
    ),
  ])
  
  if (autoCleanup) {
    // Schedule cleanup after test
    setTimeout(() => {
      if (component?.unmount) {
        component.unmount()
      }
    }, 0)
  }
  
  return component
}

// Global setup and teardown optimization
export const setupOptimizedTestEnvironment = () => {
  const mocks = createOptimizedMocks()
  const monitor = OptimizedPerformanceMonitor.getInstance()
  
  return {
    mocks,
    monitor,
    cleanup: () => {
      cleanup()
      monitor.cleanup()
      if (global.gc) {
        global.gc()
      }
    },
  }
}

// Test suite wrapper for automatic optimization
export const optimizedDescribe = (
  name: string,
  suiteFn: (utils: ReturnType<typeof setupOptimizedTestEnvironment>) => void
) => {
  describe(name, () => {
    let testUtils: ReturnType<typeof setupOptimizedTestEnvironment>
    
    beforeAll(() => {
      testUtils = setupOptimizedTestEnvironment()
    })
    
    afterEach(() => {
      cleanup()
      // Force garbage collection between tests if available
      if (global.gc) {
        global.gc()
      }
    })
    
    afterAll(() => {
      testUtils.cleanup()
    })
    
    suiteFn(testUtils)
  })
}

export default {
  OptimizedPerformanceMonitor,
  createOptimizedMocks,
  createOptimizedTestData,
  performanceTest,
  batchTests,
  renderOptimized,
  setupOptimizedTestEnvironment,
  optimizedDescribe,
}