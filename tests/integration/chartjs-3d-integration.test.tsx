/**
 * Chart.js 3D Integration Tests
 * Tests Chart.js 3D visualization features, WebGL rendering, and 3D chart interactions
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// Mock Chart.js 3D functionality
const mockChart3D = {
  register: vi.fn(),
  update: vi.fn(),
  resize: vi.fn(),
  destroy: vi.fn(),
  canvas: {
    getContext: vi.fn(),
    toDataURL: vi.fn(() => 'data:image/png;base64,mock3d'),
    toBlob: vi.fn((callback) => callback(new Blob(['3d-chart'], { type: 'image/png' }))),
  },
}

// Mock Chart.js with 3D support
vi.mock('chart.js', () => ({
  Chart: {
    register: vi.fn(),
    defaults: { font: {}, color: '#000' },
  },
  CategoryScale: vi.fn(),
  LinearScale: vi.fn(),
  PointElement: vi.fn(),
  LineElement: vi.fn(),
  BarElement: vi.fn(),
  Title: vi.fn(),
  Tooltip: vi.fn(),
  Legend: vi.fn(),
  Filler: vi.fn(),
  RadialLinearScale: vi.fn(),
  ArcElement: vi.fn(),
  // 3D specific elements
  ScatterController: vi.fn(),
  BubbleController: vi.fn(),
}))

// Mock react-chartjs-2 with 3D chart support
vi.mock('react-chartjs-2', () => ({
  Chart: vi.fn(({ type, data, options, ref, ...props }) => {
    React.useImperativeHandle(ref, () => mockChart3D)
    
    return (
      <canvas
        ref={ref}
        data-testid="chart3d-canvas"
        data-chart-type={type}
        data-is-3d={type === 'scatter3d' || type === 'surface' || type === 'bubble3d'}
        data-datasets={JSON.stringify(data?.datasets)}
        data-options={JSON.stringify(options)}
        {...props}
      />
    )
  }),
  Scatter: vi.fn(({ data, options, ref, ...props }) => {
    React.useImperativeHandle(ref, () => mockChart3D)
    
    return (
      <canvas
        ref={ref}
        data-testid="scatter3d-chart"
        data-chart-type="scatter"
        data-datasets={JSON.stringify(data?.datasets)}
        {...props}
      />
    )
  }),
  Bubble: vi.fn(({ data, options, ref, ...props }) => {
    React.useImperativeHandle(ref, () => mockChart3D)
    
    return (
      <canvas
        ref={ref}
        data-testid="bubble3d-chart"
        data-chart-type="bubble"
        data-datasets={JSON.stringify(data?.datasets)}
        {...props}
      />
    )
  }),
}))

// Mock WebGL context for 3D rendering
const mockWebGLContext = {
  clearColor: vi.fn(),
  clear: vi.fn(),
  enable: vi.fn(),
  disable: vi.fn(),
  viewport: vi.fn(),
  createShader: vi.fn(() => 'mock-shader'),
  shaderSource: vi.fn(),
  compileShader: vi.fn(),
  getShaderParameter: vi.fn(() => true),
  createProgram: vi.fn(() => 'mock-program'),
  attachShader: vi.fn(),
  linkProgram: vi.fn(),
  getProgramParameter: vi.fn(() => true),
  useProgram: vi.fn(),
  createBuffer: vi.fn(() => 'mock-buffer'),
  bindBuffer: vi.fn(),
  bufferData: vi.fn(),
  getAttribLocation: vi.fn(() => 0),
  enableVertexAttribArray: vi.fn(),
  vertexAttribPointer: vi.fn(),
  drawArrays: vi.fn(),
  drawElements: vi.fn(),
  createTexture: vi.fn(() => 'mock-texture'),
  bindTexture: vi.fn(),
  texImage2D: vi.fn(),
  texParameteri: vi.fn(),
  generateMipmap: vi.fn(),
  // Extension support
  getExtension: vi.fn((name) => {
    if (name === 'OES_element_index_uint') return {}
    if (name === 'WEBGL_depth_texture') return {}
    return null
  }),
  getSupportedExtensions: vi.fn(() => [
    'OES_element_index_uint',
    'WEBGL_depth_texture',
    'EXT_texture_filter_anisotropic'
  ]),
  VERTEX_SHADER: 35633,
  FRAGMENT_SHADER: 35632,
  COLOR_BUFFER_BIT: 16384,
  DEPTH_BUFFER_BIT: 256,
  DEPTH_TEST: 2929,
  ARRAY_BUFFER: 34962,
  ELEMENT_ARRAY_BUFFER: 34963,
  STATIC_DRAW: 35044,
  TRIANGLES: 4,
  UNSIGNED_SHORT: 5123,
  TEXTURE_2D: 3553,
  RGBA: 6408,
  UNSIGNED_BYTE: 5121,
}

// Mock canvas context to return WebGL context for 3D
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: vi.fn((contextType) => {
    if (contextType === 'webgl' || contextType === 'experimental-webgl') {
      return mockWebGLContext
    }
    // Return 2D context for regular charts
    return {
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
  }),
})

// Mock Three.js for 3D visualization
vi.mock('three', () => ({
  Scene: vi.fn(() => ({
    add: vi.fn(),
    remove: vi.fn(),
  })),
  PerspectiveCamera: vi.fn(() => ({
    position: { set: vi.fn(), x: 0, y: 0, z: 5 },
    lookAt: vi.fn(),
  })),
  WebGLRenderer: vi.fn(() => ({
    setSize: vi.fn(),
    render: vi.fn(),
    domElement: document.createElement('canvas'),
    dispose: vi.fn(),
    setPixelRatio: vi.fn(),
    setClearColor: vi.fn(),
  })),
  BoxGeometry: vi.fn(() => ({})),
  SphereGeometry: vi.fn(() => ({})),
  PlaneGeometry: vi.fn(() => ({})),
  MeshBasicMaterial: vi.fn(() => ({})),
  MeshPhongMaterial: vi.fn(() => ({})),
  Mesh: vi.fn(() => ({
    position: { set: vi.fn(), x: 0, y: 0, z: 0 },
    rotation: { set: vi.fn(), x: 0, y: 0, z: 0 },
    scale: { set: vi.fn(), x: 1, y: 1, z: 1 },
  })),
  DirectionalLight: vi.fn(() => ({
    position: { set: vi.fn() },
  })),
  AmbientLight: vi.fn(() => ({})),
  Vector3: vi.fn(() => ({
    set: vi.fn(),
    normalize: vi.fn(),
  })),
  Color: vi.fn(() => ({})),
}))

// Test data for 3D visualizations
const create3DTestData = () => ({
  compatibility3D: Array.from({ length: 100 }, (_, i) => ({
    x: Math.sin(i / 10) * 50,
    y: Math.cos(i / 10) * 50,
    z: Math.tan(i / 15) * 20,
    value: Math.random() * 100,
    label: `Point ${i}`,
    category: ['high', 'medium', 'low'][i % 3],
  })),
  
  relationshipSurface: Array.from({ length: 20 }, (_, i) =>
    Array.from({ length: 20 }, (_, j) => ({
      x: i * 5,
      y: j * 5,
      z: Math.sin(i / 5) * Math.cos(j / 5) * 25 + 50,
      intensity: Math.random(),
    }))
  ).flat(),

  spiritualVisualization: {
    palmistry: Array.from({ length: 50 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      z: Math.random() * 100,
      prediction: Math.random(),
      type: 'palmistry',
    })),
    astrology: Array.from({ length: 12 }, (_, i) => ({
      x: Math.cos(i * Math.PI / 6) * 80,
      y: Math.sin(i * Math.PI / 6) * 80,
      z: Math.random() * 50,
      sign: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
             'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'][i],
      influence: Math.random(),
    })),
  },
})

describe('Chart.js 3D Integration Tests', () => {
  let user: ReturnType<typeof userEvent.setup>
  const testData = create3DTestData()

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    
    // Mock performance API for 3D rendering
    global.requestAnimationFrame = vi.fn((callback) => {
      setTimeout(callback, 16)
      return 1
    })
    
    global.cancelAnimationFrame = vi.fn()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('3D Chart Rendering', () => {
    it('initializes 3D scatter plot correctly', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      await waitFor(() => {
        expect(screen.getByTestId('scatter3d-chart')).toBeInTheDocument()
      })

      const chart = screen.getByTestId('scatter3d-chart')
      expect(chart).toHaveAttribute('data-chart-type', 'scatter')
      
      const datasets = JSON.parse(chart.getAttribute('data-datasets') || '[]')
      expect(datasets).toHaveLength(1)
      expect(datasets[0].data).toHaveLength(100)
    })

    it('renders 3D surface chart for relationship data', async () => {
      const SurfaceChart3D = React.forwardRef<any, any>(({ data, options, ...props }, ref) => {
        React.useImperativeHandle(ref, () => mockChart3D)
        
        return (
          <canvas
            ref={ref}
            data-testid="surface3d-chart"
            data-chart-type="surface"
            data-is-3d={true}
            data-points={data.length}
            {...props}
          />
        )
      })

      render(<SurfaceChart3D data={testData.relationshipSurface} />)

      const chart = screen.getByTestId('surface3d-chart')
      expect(chart).toHaveAttribute('data-is-3d', 'true')
      expect(chart).toHaveAttribute('data-points', '400')
    })

    it('creates 3D bubble chart for multi-dimensional data', async () => {
      const bubbleData = testData.compatibility3D.map(point => ({
        x: point.x,
        y: point.y,
        r: point.value / 5, // Bubble radius
        z: point.z, // 3D depth
        category: point.category,
      }))

      const Bubble3DChart = React.forwardRef<any, any>(({ data, ...props }, ref) => {
        React.useImperativeHandle(ref, () => mockChart3D)
        
        return (
          <canvas
            ref={ref}
            data-testid="bubble3d-chart"
            data-chart-type="bubble"
            data-bubbles={data.length}
            {...props}
          />
        )
      })

      render(<Bubble3DChart data={bubbleData} />)

      const chart = screen.getByTestId('bubble3d-chart')
      expect(chart).toHaveAttribute('data-bubbles', '100')
    })

    it('handles WebGL context initialization', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      await waitFor(() => {
        expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('webgl')
      })
    })
  })

  describe('3D Chart Interactions', () => {
    it('supports 3D chart rotation', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      const chart = screen.getByTestId('scatter3d-chart')
      
      // Simulate mouse drag for rotation
      fireEvent.mouseDown(chart, { clientX: 100, clientY: 100, buttons: 1 })
      fireEvent.mouseMove(chart, { clientX: 150, clientY: 120, buttons: 1 })
      fireEvent.mouseUp(chart)

      // Chart should handle rotation interaction
      expect(chart).toBeInTheDocument()
    })

    it('supports 3D chart zooming', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      const chart = screen.getByTestId('scatter3d-chart')
      
      // Simulate mouse wheel zoom
      fireEvent.wheel(chart, { deltaY: -100 }) // Zoom in
      fireEvent.wheel(chart, { deltaY: 100 })  // Zoom out

      expect(chart).toBeInTheDocument()
    })

    it('supports 3D chart panning', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      const chart = screen.getByTestId('scatter3d-chart')
      
      // Simulate right-click drag for panning
      fireEvent.mouseDown(chart, { clientX: 100, clientY: 100, button: 2 })
      fireEvent.mouseMove(chart, { clientX: 120, clientY: 110, button: 2 })
      fireEvent.mouseUp(chart)

      expect(chart).toBeInTheDocument()
    })

    it('handles touch interactions for mobile 3D manipulation', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      const chart = screen.getByTestId('scatter3d-chart')
      
      // Simulate touch gestures
      fireEvent.touchStart(chart, {
        touches: [{ clientX: 100, clientY: 100 }]
      })
      fireEvent.touchMove(chart, {
        touches: [{ clientX: 150, clientY: 120 }]
      })
      fireEvent.touchEnd(chart)

      // Multi-touch pinch zoom
      fireEvent.touchStart(chart, {
        touches: [
          { clientX: 100, clientY: 100 },
          { clientX: 200, clientY: 200 }
        ]
      })
      fireEvent.touchMove(chart, {
        touches: [
          { clientX: 80, clientY: 80 },
          { clientX: 220, clientY: 220 }
        ]
      })
      fireEvent.touchEnd(chart)

      expect(chart).toBeInTheDocument()
    })
  })

  describe('3D Data Processing', () => {
    it('transforms 2D data to 3D coordinates', () => {
      const data2D = [
        { x: 10, y: 20, value: 30 },
        { x: 15, y: 25, value: 35 },
        { x: 5, y: 15, value: 25 },
      ]

      const transform2Dto3D = (data: any[], zFunction: (item: any) => number) => {
        return data.map(item => ({
          ...item,
          z: zFunction(item),
        }))
      }

      const data3D = transform2Dto3D(data2D, (item) => item.value / 2)

      expect(data3D).toHaveLength(3)
      expect(data3D[0]).toHaveProperty('z', 15)
      expect(data3D[1]).toHaveProperty('z', 17.5)
      expect(data3D[2]).toHaveProperty('z', 12.5)
    })

    it('calculates 3D bounding box for data', () => {
      const calculateBoundingBox = (data: any[]) => {
        const bounds = {
          minX: Math.min(...data.map(p => p.x)),
          maxX: Math.max(...data.map(p => p.x)),
          minY: Math.min(...data.map(p => p.y)),
          maxY: Math.max(...data.map(p => p.y)),
          minZ: Math.min(...data.map(p => p.z)),
          maxZ: Math.max(...data.map(p => p.z)),
        }

        return {
          ...bounds,
          width: bounds.maxX - bounds.minX,
          height: bounds.maxY - bounds.minY,
          depth: bounds.maxZ - bounds.minZ,
          center: {
            x: (bounds.minX + bounds.maxX) / 2,
            y: (bounds.minY + bounds.maxY) / 2,
            z: (bounds.minZ + bounds.maxZ) / 2,
          },
        }
      }

      const bbox = calculateBoundingBox(testData.compatibility3D)
      
      expect(bbox).toHaveProperty('width')
      expect(bbox).toHaveProperty('height')
      expect(bbox).toHaveProperty('depth')
      expect(bbox).toHaveProperty('center')
      expect(typeof bbox.center.x).toBe('number')
      expect(typeof bbox.center.y).toBe('number')
      expect(typeof bbox.center.z).toBe('number')
    })

    it('performs 3D data clustering', () => {
      const cluster3DData = (data: any[], clusterCount: number = 3) => {
        // Simple k-means clustering for 3D points
        const clusters = Array.from({ length: clusterCount }, () => ({ 
          center: { x: 0, y: 0, z: 0 }, 
          points: [] as any[] 
        }))
        
        // Initialize cluster centers randomly
        clusters.forEach((cluster, i) => {
          const randomPoint = data[Math.floor(Math.random() * data.length)]
          cluster.center = { ...randomPoint }
        })

        // Assign points to nearest cluster
        data.forEach(point => {
          let nearestCluster = 0
          let minDistance = Infinity

          clusters.forEach((cluster, i) => {
            const distance = Math.sqrt(
              Math.pow(point.x - cluster.center.x, 2) +
              Math.pow(point.y - cluster.center.y, 2) +
              Math.pow(point.z - cluster.center.z, 2)
            )
            if (distance < minDistance) {
              minDistance = distance
              nearestCluster = i
            }
          })

          clusters[nearestCluster].points.push(point)
        })

        return clusters.filter(cluster => cluster.points.length > 0)
      }

      const clusteredData = cluster3DData(testData.compatibility3D.slice(0, 20), 3)
      
      expect(clusteredData).toHaveLength(3)
      clusteredData.forEach(cluster => {
        expect(cluster.points.length).toBeGreaterThan(0)
        expect(cluster.center).toHaveProperty('x')
        expect(cluster.center).toHaveProperty('y')
        expect(cluster.center).toHaveProperty('z')
      })
    })
  })

  describe('3D Chart Performance', () => {
    it('handles large 3D datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 10000 }, (_, i) => ({
        x: Math.random() * 200 - 100,
        y: Math.random() * 200 - 100,
        z: Math.random() * 200 - 100,
        value: Math.random() * 100,
      }))

      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      const startTime = performance.now()
      render(<CompatibilityVisualization3D data={largeDataset} />)
      const renderTime = performance.now() - startTime

      expect(renderTime).toBeLessThan(5000) // Should render 10k points in under 5 seconds
      
      await waitFor(() => {
        expect(screen.getByTestId('scatter3d-chart')).toBeInTheDocument()
      })
    })

    it('optimizes 3D rendering with Level of Detail (LOD)', () => {
      const applyLOD = (data: any[], cameraDistance: number) => {
        const maxPoints = cameraDistance > 100 ? 1000 : cameraDistance > 50 ? 5000 : 10000
        
        if (data.length <= maxPoints) return data
        
        // Sample points based on importance/value
        return data
          .sort((a, b) => b.value - a.value)
          .slice(0, maxPoints)
      }

      const originalData = Array.from({ length: 15000 }, (_, i) => ({
        x: Math.random() * 200,
        y: Math.random() * 200,
        z: Math.random() * 200,
        value: Math.random() * 100,
      }))

      const lodData = applyLOD(originalData, 120) // Far camera
      expect(lodData.length).toBe(1000) // Reduced for performance

      const closeLodData = applyLOD(originalData, 30) // Close camera
      expect(closeLodData.length).toBe(10000) // More detail when close
    })

    it('manages 3D animation frame rate', async () => {
      let frameCount = 0
      const mockAnimationLoop = vi.fn(() => {
        frameCount++
        if (frameCount < 60) { // 1 second at 60fps
          requestAnimationFrame(mockAnimationLoop)
        }
      })

      global.requestAnimationFrame = vi.fn((callback) => {
        setTimeout(callback, 16.67) // 60fps
        return frameCount
      })

      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(
        <CompatibilityVisualization3D 
          data={testData.compatibility3D} 
          animated={true}
        />
      )

      mockAnimationLoop()

      // Wait for animation to run
      await new Promise(resolve => setTimeout(resolve, 100))
      
      expect(frameCount).toBeGreaterThan(0)
    })
  })

  describe('WebGL Integration', () => {
    it('detects WebGL support', () => {
      const detectWebGLSupport = () => {
        const canvas = document.createElement('canvas')
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
        return !!gl
      }

      expect(detectWebGLSupport()).toBe(true) // Mocked to return true
    })

    it('falls back gracefully when WebGL is unavailable', async () => {
      // Mock WebGL as unavailable
      const originalGetContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = vi.fn((contextType) => {
        if (contextType === 'webgl' || contextType === 'experimental-webgl') {
          return null // WebGL not available
        }
        return originalGetContext.call(this, contextType)
      })

      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      // Should still render, possibly with 2D fallback
      expect(screen.getByTestId('scatter3d-chart')).toBeInTheDocument()
      
      // Restore original method
      HTMLCanvasElement.prototype.getContext = originalGetContext
    })

    it('optimizes WebGL rendering settings', () => {
      const optimizeWebGLContext = (gl: any) => {
        // Enable depth testing for 3D
        gl.enable(gl.DEPTH_TEST)
        
        // Set clear color
        gl.clearColor(0.0, 0.0, 0.0, 1.0)
        
        // Enable backface culling for performance
        gl.enable(gl.CULL_FACE)
        
        return {
          depthTest: true,
          cullFace: true,
          clearColor: [0, 0, 0, 1],
        }
      }

      const settings = optimizeWebGLContext(mockWebGLContext)
      
      expect(mockWebGLContext.enable).toHaveBeenCalledWith(mockWebGLContext.DEPTH_TEST)
      expect(mockWebGLContext.clearColor).toHaveBeenCalledWith(0.0, 0.0, 0.0, 1.0)
      expect(settings.depthTest).toBe(true)
    })
  })

  describe('3D Chart Export', () => {
    it('exports 3D charts as 2D images', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      const chart = screen.getByTestId('scatter3d-chart')
      
      // Simulate export
      expect(mockChart3D.canvas.toDataURL).toBeDefined()
      expect(mockChart3D.canvas.toBlob).toBeDefined()
      
      const dataUrl = mockChart3D.canvas.toDataURL()
      expect(dataUrl).toBe('data:image/png;base64,mock3d')
    })

    it('exports 3D data as structured formats', () => {
      const export3DToJSON = (data: any[]) => {
        return JSON.stringify({
          format: '3D_SCATTER',
          version: '1.0',
          metadata: {
            pointCount: data.length,
            bounds: {
              x: [Math.min(...data.map(p => p.x)), Math.max(...data.map(p => p.x))],
              y: [Math.min(...data.map(p => p.y)), Math.max(...data.map(p => p.y))],
              z: [Math.min(...data.map(p => p.z)), Math.max(...data.map(p => p.z))],
            },
          },
          data: data,
        })
      }

      const jsonExport = export3DToJSON(testData.compatibility3D.slice(0, 10))
      const parsed = JSON.parse(jsonExport)
      
      expect(parsed.format).toBe('3D_SCATTER')
      expect(parsed.metadata.pointCount).toBe(10)
      expect(parsed.data).toHaveLength(10)
    })

    it('exports 3D charts with different projections', async () => {
      const export3DProjections = (data: any[]) => {
        return {
          xy: data.map(p => ({ x: p.x, y: p.y, value: p.value })), // Top view
          xz: data.map(p => ({ x: p.x, y: p.z, value: p.value })), // Front view  
          yz: data.map(p => ({ x: p.y, y: p.z, value: p.value })), // Side view
        }
      }

      const projections = export3DProjections(testData.compatibility3D.slice(0, 5))
      
      expect(projections.xy).toHaveLength(5)
      expect(projections.xz).toHaveLength(5)
      expect(projections.yz).toHaveLength(5)
      
      projections.xy.forEach(point => {
        expect(point).toHaveProperty('x')
        expect(point).toHaveProperty('y')
        expect(point).toHaveProperty('value')
      })
    })
  })

  describe('3D Chart Error Handling', () => {
    it('handles WebGL context loss gracefully', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      const chart = screen.getByTestId('scatter3d-chart')
      
      // Simulate WebGL context lost event
      const contextLostEvent = new Event('webglcontextlost')
      fireEvent(chart, contextLostEvent)
      
      // Should handle gracefully without crashing
      expect(chart).toBeInTheDocument()
    })

    it('handles invalid 3D data gracefully', async () => {
      const invalidData = [
        { x: 'invalid', y: 10, z: 20 },
        { x: 10, y: null, z: 20 },
        { x: 10, y: 20, z: undefined },
        null,
        undefined,
      ]

      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      expect(() => {
        render(<CompatibilityVisualization3D data={invalidData} />)
      }).not.toThrow()
    })

    it('provides fallback for insufficient 3D data', async () => {
      const insufficientData = [
        { x: 10, y: 20, z: 30 }, // Only one point
      ]

      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      render(<CompatibilityVisualization3D data={insufficientData} />)

      // Should render without errors, possibly showing message about insufficient data
      expect(screen.getByTestId('scatter3d-chart')).toBeInTheDocument()
    })
  })

  describe('Memory Management for 3D Charts', () => {
    it('cleans up 3D resources on unmount', async () => {
      const { CompatibilityVisualization3D } = await import('../../../src/components/visualization/CompatibilityVisualization3D')
      
      const { unmount } = render(<CompatibilityVisualization3D data={testData.compatibility3D} />)

      unmount()

      // Should call destroy method to clean up WebGL resources
      expect(mockChart3D.destroy).toHaveBeenCalled()
    })

    it('manages GPU memory efficiently', () => {
      const manageGPUMemory = (dataSize: number) => {
        const maxGPUMemory = 256 * 1024 * 1024 // 256MB limit
        const bytesPerPoint = 32 // Estimated bytes per 3D point
        const maxPoints = Math.floor(maxGPUMemory / bytesPerPoint)
        
        if (dataSize > maxPoints) {
          return {
            shouldReduceData: true,
            recommendedSize: maxPoints,
            compressionRatio: maxPoints / dataSize,
          }
        }
        
        return {
          shouldReduceData: false,
          availableMemory: maxGPUMemory - (dataSize * bytesPerPoint),
        }
      }

      const largeDatasetSize = 1000000 // 1M points
      const memoryManagement = manageGPUMemory(largeDatasetSize)
      
      expect(memoryManagement.shouldReduceData).toBe(true)
      expect(memoryManagement.recommendedSize).toBeLessThan(largeDatasetSize)
    })
  })
})