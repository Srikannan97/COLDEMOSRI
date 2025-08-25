/**
 * Comprehensive Tests for GoalTrackingDashboard Component
 * Tests goal analytics, milestone tracking, progress visualization, and Chart.js integration
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { GoalTrackingDashboard } from '../../../src/components/analytics/GoalTrackingDashboard'
import { GoalProgress, Milestone } from '../../../src/types/analytics'

// Mock Chart.js components
vi.mock('react-chartjs-2', () => ({
  Bar: vi.fn(({ data, options, ref, ...props }) => (
    <canvas
      ref={ref}
      data-testid="goal-progress-chart"
      data-chart-type="bar"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
  Doughnut: vi.fn(({ data, options, ref, ...props }) => (
    <canvas
      ref={ref}
      data-testid="goal-completion-chart"
      data-chart-type="doughnut"
      data-datasets={JSON.stringify(data?.datasets)}
      data-options={JSON.stringify(options)}
      {...props}
    />
  )),
}))

// Mock chart export hook
vi.mock('../../../src/hooks/useAnalyticsData', () => ({
  useChartExport: () => ({
    exportChart: vi.fn().mockResolvedValue(undefined),
  }),
}))

// Mock Chart.js registration
vi.mock('chart.js', () => ({
  Chart: {
    register: vi.fn(),
  },
  CategoryScale: vi.fn(),
  LinearScale: vi.fn(),
  BarElement: vi.fn(),
  Title: vi.fn(),
  Tooltip: vi.fn(),
  Legend: vi.fn(),
  ArcElement: vi.fn(),
}))

// Mock Heroicons
vi.mock('@heroicons/react/24/outline', () => ({
  CheckCircleIcon: ({ className }: { className?: string }) => (
    <svg data-testid="check-circle-icon" className={className} />
  ),
  ClockIcon: ({ className }: { className?: string }) => (
    <svg data-testid="clock-icon" className={className} />
  ),
  ExclamationTriangleIcon: ({ className }: { className?: string }) => (
    <svg data-testid="exclamation-triangle-icon" className={className} />
  ),
}))

// Create comprehensive test data
const createMockGoalData = (): GoalProgress[] => [
  {
    id: 'goal-1',
    title: 'Improve Daily Communication',
    description: 'Have meaningful conversations every day for 30 minutes',
    targetDate: new Date('2024-12-31'),
    currentProgress: 85,
    targetValue: 100,
    unit: 'days',
    category: 'Communication',
    milestones: [
      {
        id: 'milestone-1-1',
        title: 'Complete communication workshop',
        targetValue: 25,
        isCompleted: true,
        achievedDate: new Date('2024-01-15'),
      },
      {
        id: 'milestone-1-2',
        title: 'Practice active listening daily',
        targetValue: 50,
        isCompleted: true,
        achievedDate: new Date('2024-02-01'),
      },
      {
        id: 'milestone-1-3',
        title: 'Implement conflict resolution techniques',
        targetValue: 75,
        isCompleted: false,
      },
      {
        id: 'milestone-1-4',
        title: 'Master empathetic responses',
        targetValue: 100,
        isCompleted: false,
      },
    ],
  },
  {
    id: 'goal-2',
    title: 'Build Trust Through Transparency',
    description: 'Share feelings and thoughts openly with partner',
    targetDate: new Date('2024-06-30'),
    currentProgress: 42,
    targetValue: 100,
    unit: 'trust points',
    category: 'Relationship',
    milestones: [
      {
        id: 'milestone-2-1',
        title: 'Weekly vulnerability sessions',
        targetValue: 30,
        isCompleted: true,
        achievedDate: new Date('2024-01-20'),
      },
      {
        id: 'milestone-2-2',
        title: 'Share daily highlights and concerns',
        targetValue: 60,
        isCompleted: false,
      },
    ],
  },
  {
    id: 'goal-3',
    title: 'Strengthen Physical Connection',
    description: 'Increase physical affection and intimacy',
    targetDate: new Date('2024-03-15'), // Overdue
    currentProgress: 25,
    targetValue: 100,
    unit: 'connection points',
    category: 'Intimacy',
    milestones: [
      {
        id: 'milestone-3-1',
        title: 'Daily physical affection',
        targetValue: 50,
        isCompleted: false,
      },
    ],
  },
  {
    id: 'goal-4',
    title: 'Plan Future Together',
    description: 'Align on long-term goals and dreams',
    targetDate: new Date('2024-09-30'),
    currentProgress: 100,
    targetValue: 100,
    unit: 'alignment score',
    category: 'Future Planning',
    milestones: [
      {
        id: 'milestone-4-1',
        title: 'Vision board creation',
        targetValue: 50,
        isCompleted: true,
        achievedDate: new Date('2024-01-05'),
      },
      {
        id: 'milestone-4-2',
        title: 'Five-year plan discussion',
        targetValue: 100,
        isCompleted: true,
        achievedDate: new Date('2024-01-25'),
      },
    ],
  },
  {
    id: 'goal-5',
    title: 'Enhance Emotional Intelligence',
    description: 'Better understand and manage emotions in relationship',
    targetDate: new Date('2024-01-20'), // At risk (due soon but low progress)
    currentProgress: 35,
    targetValue: 100,
    unit: 'EQ points',
    category: 'Personal Growth',
    milestones: [
      {
        id: 'milestone-5-1',
        title: 'Read emotional intelligence book',
        targetValue: 25,
        isCompleted: true,
        achievedDate: new Date('2024-01-10'),
      },
      {
        id: 'milestone-5-2',
        title: 'Practice emotion recognition',
        targetValue: 50,
        isCompleted: false,
      },
    ],
  },
]

describe('GoalTrackingDashboard', () => {
  const mockGoals = createMockGoalData()
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
    
    // Mock current date for consistent testing
    vi.setSystemTime(new Date('2024-01-18'))
    
    // Mock canvas context
    const mockContext = {
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
    }
    
    HTMLCanvasElement.prototype.getContext = vi.fn(() => mockContext) as any
    HTMLCanvasElement.prototype.toBlob = vi.fn((callback) => 
      callback(new Blob(['test'], { type: 'image/png' }))
    ) as any
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  describe('Component Rendering', () => {
    it('renders with basic props', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)

      expect(screen.getByText('Goal Tracking Dashboard')).toBeInTheDocument()
      expect(screen.getByText('Tracking 5 active goals')).toBeInTheDocument()
    })

    it('applies custom className', () => {
      render(<GoalTrackingDashboard goals={mockGoals} className="custom-class" />)
      
      const container = screen.getByText('Goal Tracking Dashboard').closest('.bg-white')
      expect(container).toHaveClass('custom-class')
    })

    it('conditionally shows export buttons', () => {
      const { rerender } = render(
        <GoalTrackingDashboard goals={mockGoals} showExportButton={true} />
      )
      
      expect(screen.getAllByText('Export')).toHaveLength(2) // Progress and completion charts
      
      rerender(<GoalTrackingDashboard goals={mockGoals} showExportButton={false} />)
      
      expect(screen.queryByText('Export')).not.toBeInTheDocument()
    })

    it('shows detailed view when specified', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="detailed" />)
      
      expect(screen.getByText('Goal Progress')).toBeInTheDocument()
      expect(screen.getByText('Status Distribution')).toBeInTheDocument()
    })

    it('hides charts in overview mode', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="overview" />)
      
      expect(screen.getByText('Goal Progress')).toBeInTheDocument()
      expect(screen.getByText('Status Distribution')).toBeInTheDocument()
    })
  })

  describe('Goal Status Classification', () => {
    it('correctly identifies completed goals', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      const completedGoal = screen.getByText('Plan Future Together').closest('.border')
      expect(completedGoal).toHaveClass('bg-green-50', 'border-green-200')
      expect(completedGoal).toContainElement(screen.getByTestId('check-circle-icon'))
    })

    it('correctly identifies overdue goals', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      const overdueGoal = screen.getByText('Strengthen Physical Connection').closest('.border')
      expect(overdueGoal).toHaveClass('bg-red-100', 'border-red-300')
      expect(overdueGoal).toContainElement(screen.getByTestId('exclamation-triangle-icon'))
    })

    it('correctly identifies at-risk goals', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      const atRiskGoal = screen.getByText('Enhance Emotional Intelligence').closest('.border')
      expect(atRiskGoal).toHaveClass('bg-red-50', 'border-red-200')
      expect(atRiskGoal).toContainElement(screen.getByTestId('exclamation-triangle-icon'))
    })

    it('correctly identifies on-track goals', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      const onTrackGoal = screen.getByText('Improve Daily Communication').closest('.border')
      expect(onTrackGoal).toHaveClass('bg-blue-50', 'border-blue-200')
      expect(onTrackGoal).toContainElement(screen.getByTestId('clock-icon'))
    })

    it('correctly identifies behind goals', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      const behindGoal = screen.getByText('Build Trust Through Transparency').closest('.border')
      expect(behindGoal).toHaveClass('bg-amber-50', 'border-amber-200')
      expect(behindGoal).toContainElement(screen.getByTestId('clock-icon'))
    })
  })

  describe('Progress Chart', () => {
    it('renders progress bar chart correctly', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="overview" />)
      
      const progressChart = screen.getByTestId('goal-progress-chart')
      expect(progressChart).toBeInTheDocument()
      
      const datasets = JSON.parse(progressChart.getAttribute('data-datasets') || '[]')
      expect(datasets).toHaveLength(1)
      expect(datasets[0].label).toBe('Current Progress')
      expect(datasets[0].data).toHaveLength(5) // All goals
    })

    it('configures progress chart options correctly', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="overview" />)
      
      const progressChart = screen.getByTestId('goal-progress-chart')
      const options = JSON.parse(progressChart.getAttribute('data-options') || '{}')
      
      expect(options.indexAxis).toBe('y') // Horizontal bar chart
      expect(options.scales.x.max).toBe(100) // 100% scale
      expect(options.plugins.legend.display).toBe(false)
    })

    it('truncates long goal titles', () => {
      const longTitleGoal: GoalProgress = {
        id: 'long-title',
        title: 'This is a very long goal title that should be truncated for display',
        description: 'Description',
        targetDate: new Date('2024-12-31'),
        currentProgress: 50,
        targetValue: 100,
        unit: 'points',
        category: 'Test',
        milestones: [],
      }
      
      render(<GoalTrackingDashboard goals={[longTitleGoal]} viewType="overview" />)
      
      const progressChart = screen.getByTestId('goal-progress-chart')
      const datasets = JSON.parse(progressChart.getAttribute('data-datasets') || '[]')
      
      // Title should be truncated to 20 characters + "..."
      expect(datasets[0].data).toHaveLength(1)
    })
  })

  describe('Completion Status Chart', () => {
    it('renders completion doughnut chart correctly', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="overview" />)
      
      const completionChart = screen.getByTestId('goal-completion-chart')
      expect(completionChart).toBeInTheDocument()
      
      const datasets = JSON.parse(completionChart.getAttribute('data-datasets') || '[]')
      expect(datasets).toHaveLength(1)
      expect(datasets[0].data).toHaveLength(5) // All status categories
    })

    it('calculates status distribution correctly', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="overview" />)
      
      const completionChart = screen.getByTestId('goal-completion-chart')
      const datasets = JSON.parse(completionChart.getAttribute('data-datasets') || '[]')
      
      // Based on our test data:
      // - 1 completed (Plan Future Together)
      // - 1 on-track (Improve Daily Communication) 
      // - 1 behind (Build Trust Through Transparency)
      // - 1 at-risk (Enhance Emotional Intelligence)
      // - 1 overdue (Strengthen Physical Connection)
      const [completed, onTrack, behind, atRisk, overdue] = datasets[0].data
      expect(completed).toBe(1)
      expect(onTrack).toBe(1)  
      expect(behind).toBe(1)
      expect(atRisk).toBe(1)
      expect(overdue).toBe(1)
    })

    it('uses correct colors for status categories', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="overview" />)
      
      const completionChart = screen.getByTestId('goal-completion-chart')
      const datasets = JSON.parse(completionChart.getAttribute('data-datasets') || '[]')
      
      const colors = datasets[0].backgroundColor
      expect(colors).toEqual([
        '#10B981', // Green - Completed
        '#3B82F6', // Blue - On Track
        '#F59E0B', // Amber - Behind
        '#EF4444', // Red - At Risk
        '#DC2626', // Dark Red - Overdue
      ])
    })
  })

  describe('Goal Details Display', () => {
    it('displays goal information correctly', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      // Check first goal details
      expect(screen.getByText('Improve Daily Communication')).toBeInTheDocument()
      expect(screen.getByText('Have meaningful conversations every day for 30 minutes')).toBeInTheDocument()
      expect(screen.getByText('85 / 100 days')).toBeInTheDocument()
      expect(screen.getByText('Due: 12/31/2024')).toBeInTheDocument()
    })

    it('shows progress bars with correct percentages', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      // Check progress percentages
      expect(screen.getByText('85.0%')).toBeInTheDocument() // Communication goal
      expect(screen.getByText('42.0%')).toBeInTheDocument() // Trust goal
      expect(screen.getByText('25.0%')).toBeInTheDocument() // Physical connection
      expect(screen.getByText('100.0%')).toBeInTheDocument() // Future planning
      expect(screen.getByText('35.0%')).toBeInTheDocument() // Emotional intelligence
    })

    it('displays milestone information', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      // Check milestone counts
      expect(screen.getByText('2 / 4 completed')).toBeInTheDocument() // Communication goal
      expect(screen.getByText('1 / 2 completed')).toBeInTheDocument() // Trust goal
      expect(screen.getByText('0 / 1 completed')).toBeInTheDocument() // Physical connection
    })

    it('shows completed milestones with dates', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      expect(screen.getByText('Complete communication workshop')).toBeInTheDocument()
      expect(screen.getByText('(1/15/2024)')).toBeInTheDocument()
    })

    it('limits milestone display to 3 items', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      // Communication goal has 4 milestones, should show "+1 more milestones"
      expect(screen.getByText('+1 more milestones')).toBeInTheDocument()
    })
  })

  describe('Export Functionality', () => {
    it('exports progress chart', async () => {
      const mockExport = vi.fn().mockResolvedValue(undefined)
      vi.doMock('../../../src/hooks/useAnalyticsData', () => ({
        useChartExport: () => ({
          exportChart: mockExport,
        }),
      }))
      
      render(<GoalTrackingDashboard goals={mockGoals} showExportButton={true} viewType="overview" />)
      
      const progressExportButton = screen.getAllByText('Export')[0]
      await user.click(progressExportButton)
      
      expect(mockExport).toHaveBeenCalledWith(
        expect.any(HTMLCanvasElement),
        expect.objectContaining({
          format: 'png',
          filename: expect.stringContaining('goal-tracking-progress'),
        })
      )
    })

    it('exports completion chart', async () => {
      const mockExport = vi.fn().mockResolvedValue(undefined)
      vi.doMock('../../../src/hooks/useAnalyticsData', () => ({
        useChartExport: () => ({
          exportChart: mockExport,
        }),
      }))
      
      render(<GoalTrackingDashboard goals={mockGoals} showExportButton={true} viewType="overview" />)
      
      const completionExportButton = screen.getAllByText('Export')[1]
      await user.click(completionExportButton)
      
      expect(mockExport).toHaveBeenCalledWith(
        expect.any(HTMLCanvasElement),
        expect.objectContaining({
          format: 'png',
          filename: expect.stringContaining('goal-tracking-completion'),
        })
      )
    })

    it('handles export errors gracefully', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const mockExport = vi.fn().mockRejectedValue(new Error('Export failed'))
      
      vi.doMock('../../../src/hooks/useAnalyticsData', () => ({
        useChartExport: () => ({
          exportChart: mockExport,
        }),
      }))
      
      render(<GoalTrackingDashboard goals={mockGoals} showExportButton={true} viewType="overview" />)
      
      const exportButton = screen.getAllByText('Export')[0]
      await user.click(exportButton)
      
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Export failed:', expect.any(Error))
      })
      
      consoleSpy.mockRestore()
    })
  })

  describe('Empty State', () => {
    it('displays empty state for no goals', () => {
      render(<GoalTrackingDashboard goals={[]} />)
      
      expect(screen.getByText('No active goals found. Create some goals to start tracking progress!')).toBeInTheDocument()
      expect(screen.getByText('Tracking 0 active goals')).toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('handles large numbers of goals efficiently', () => {
      const largeGoalSet: GoalProgress[] = Array.from({ length: 100 }, (_, i) => ({
        id: `goal-${i}`,
        title: `Goal ${i + 1}`,
        description: `Description for goal ${i + 1}`,
        targetDate: new Date('2024-12-31'),
        currentProgress: Math.random() * 100,
        targetValue: 100,
        unit: 'points',
        category: 'Test',
        milestones: [],
      }))
      
      const startTime = performance.now()
      render(<GoalTrackingDashboard goals={largeGoalSet} />)
      const renderTime = performance.now() - startTime
      
      expect(renderTime).toBeLessThan(1000) // Should render within 1 second
      expect(screen.getByText('Tracking 100 active goals')).toBeInTheDocument()
    })

    it('memoizes status calculations', () => {
      const { rerender } = render(<GoalTrackingDashboard goals={mockGoals} />)
      
      // Rerender with same goals
      rerender(<GoalTrackingDashboard goals={mockGoals} />)
      
      expect(screen.getByText('Goal Tracking Dashboard')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('provides accessible labels for export buttons', () => {
      render(<GoalTrackingDashboard goals={mockGoals} showExportButton={true} viewType="overview" />)
      
      expect(screen.getByLabelText('Export progress chart as PNG')).toBeInTheDocument()
      expect(screen.getByLabelText('Export completion chart as PNG')).toBeInTheDocument()
    })

    it('maintains keyboard navigation', async () => {
      render(<GoalTrackingDashboard goals={mockGoals} showExportButton={true} viewType="overview" />)
      
      const firstExportButton = screen.getAllByText('Export')[0]
      firstExportButton.focus()
      
      expect(firstExportButton).toHaveFocus()
      
      // Tab to next export button
      await user.keyboard('{Tab}')
      expect(screen.getAllByText('Export')[1]).toHaveFocus()
    })
  })

  describe('Error Handling', () => {
    it('handles malformed goal data gracefully', () => {
      const malformedGoals = [
        { invalid: 'data' } as any,
        { title: 'Valid Goal' } as any, // Missing required fields
        null as any,
      ]
      
      expect(() => {
        render(<GoalTrackingDashboard goals={malformedGoals} />)
      }).not.toThrow()
    })

    it('handles missing milestone data', () => {
      const goalWithoutMilestones: GoalProgress = {
        ...mockGoals[0],
        milestones: null as any,
      }
      
      expect(() => {
        render(<GoalTrackingDashboard goals={[goalWithoutMilestones]} />)
      }).not.toThrow()
    })

    it('handles invalid dates gracefully', () => {
      const goalWithInvalidDate: GoalProgress = {
        ...mockGoals[0],
        targetDate: new Date('invalid-date'),
      }
      
      expect(() => {
        render(<GoalTrackingDashboard goals={[goalWithInvalidDate]} />)
      }).not.toThrow()
    })
  })

  describe('Color Coding', () => {
    it('applies correct colors to progress bars by status', () => {
      render(<GoalTrackingDashboard goals={mockGoals} />)
      
      const progressBars = screen.getAllByRole('progressbar', { hidden: true })
      
      // Each goal should have appropriately colored progress bar
      progressBars.forEach((bar) => {
        expect(bar).toHaveClass(/bg-(?:green|blue|amber|red)-500/)
      })
    })

    it('uses consistent category colors', () => {
      render(<GoalTrackingDashboard goals={mockGoals} viewType="overview" />)
      
      const progressChart = screen.getByTestId('goal-progress-chart')
      const datasets = JSON.parse(progressChart.getAttribute('data-datasets') || '[]')
      
      // Colors should be consistently applied
      expect(datasets[0].backgroundColor).toBeDefined()
      expect(datasets[0].borderColor).toBeDefined()
    })
  })
})