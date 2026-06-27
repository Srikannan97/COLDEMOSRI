/**
 * Mock Service Worker handlers for visualization component testing
 */

import { rest } from 'msw'

export const handlers = [
  // Mock analytics data endpoints
  rest.get('/api/analytics/:userId', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        compatibilityData: {
          userId: req.params.userId,
          partnerId: 'partner-123',
          metrics: [
            {
              id: 'communication',
              name: 'Communication',
              value: 85,
              maxValue: 100,
              category: 'communication',
              timestamp: new Date('2024-01-15')
            },
            {
              id: 'trust',
              name: 'Trust',
              value: 92,
              maxValue: 100,
              category: 'trust',
              timestamp: new Date('2024-01-15')
            }
          ],
          overallScore: 88,
          lastUpdated: new Date('2024-01-15')
        },
        progressData: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(2024, 0, i + 1),
          value: Math.sin(i / 5) * 20 + 70 + Math.random() * 10,
          metric: 'Overall Score',
          target: 80,
          notes: i % 10 === 0 ? 'Monthly review completed' : undefined
        })),
        goalData: [
          {
            id: 'goal-1',
            title: 'Improve Communication',
            description: 'Daily check-ins and active listening practice',
            targetDate: new Date('2024-12-31'),
            currentProgress: 65,
            targetValue: 100,
            unit: 'points',
            category: 'Communication',
            milestones: [
              {
                id: 'milestone-1',
                title: 'Complete relationship workshop',
                targetValue: 25,
                isCompleted: true,
                achievedDate: new Date('2024-01-10')
              },
              {
                id: 'milestone-2',
                title: 'Practice daily check-ins',
                targetValue: 50,
                isCompleted: true,
                achievedDate: new Date('2024-02-01')
              },
              {
                id: 'milestone-3',
                title: 'Advanced communication techniques',
                targetValue: 75,
                isCompleted: false
              }
            ]
          }
        ],
        healthScore: {
          overall: 84,
          categories: {
            communication: 88,
            emotional: 82,
            physical: 79,
            spiritual: 86,
            financial: 77,
            social: 91
          },
          trend: 'improving',
          lastCalculated: new Date('2024-01-15')
        }
      })
    )
  }),

  // Mock real-time data updates
  rest.get('/api/realtime/analytics/:userId', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        timestamp: Date.now(),
        data: {
          liveMetrics: {
            activeUsers: Math.floor(Math.random() * 1000),
            completedAssessments: Math.floor(Math.random() * 500),
            averageScore: Math.random() * 100
          }
        }
      })
    )
  }),

  // Mock export endpoints
  rest.post('/api/export/chart', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        downloadUrl: 'https://example.com/download/chart.png',
        expiresAt: new Date(Date.now() + 3600000) // 1 hour
      })
    )
  }),

  // Mock 3D visualization data
  rest.get('/api/visualization/3d/:type', (req, res, ctx) => {
    const type = req.params.type
    return res(
      ctx.status(200),
      ctx.json({
        type,
        data: {
          vertices: Array.from({ length: 100 }, () => ({
            x: Math.random() * 100,
            y: Math.random() * 100,
            z: Math.random() * 100,
            value: Math.random() * 100
          })),
          connections: Array.from({ length: 50 }, (_, i) => ({
            from: Math.floor(Math.random() * 100),
            to: Math.floor(Math.random() * 100),
            strength: Math.random()
          }))
        }
      })
    )
  }),

  // Mock performance metrics
  rest.get('/api/performance/metrics', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        renderTime: Math.random() * 100,
        memoryUsage: Math.random() * 50,
        frameRate: 60 - Math.random() * 10,
        loadTime: Math.random() * 2000
      })
    )
  })
]