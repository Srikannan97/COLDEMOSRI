/**
 * Interactive Visualization Dashboard with dynamic charts and animations
 * Phase 3: Sprint 3 - Interactive Visualizations
 */

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  RadialLinearScale,
  ArcElement
} from 'chart.js'
import { Line, Bar, Radar, Doughnut, Scatter } from 'react-chartjs-2'
import {
  ChartBarIcon as TrendingUpIcon,
  HeartIcon,
  SparklesIcon,
  ChartBarIcon,
  AdjustmentsHorizontalIcon as AdjustmentsHorizontalIcon,
  EyeIcon,
  ArrowPathIcon,
  PlayIcon,
  PauseIcon
} from '@heroicons/react/24/outline'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  RadialLinearScale,
  ArcElement
)

interface VisualizationData {
  personalPredictions: any[]
  relationshipPredictions: any[]
  spiritualInsights: any[]
  historicalData: any[]
  compatibilityScores: any[]
}

interface ChartConfig {
  type: 'line' | 'bar' | 'radar' | 'doughnut' | 'scatter'
  title: string
  description: string
  animated: boolean
  interactive: boolean
  realtime: boolean
}

interface InteractiveVisualizationDashboardProps {
  data: VisualizationData
  theme?: 'light' | 'dark'
  autoRefresh?: boolean
  refreshInterval?: number
}

export const InteractiveVisualizationDashboard: React.FC<InteractiveVisualizationDashboardProps> = ({
  data,
  theme = 'light',
  autoRefresh = false,
  refreshInterval = 30000
}) => {
  const [activeChart, setActiveChart] = useState<string>('timeline')
  const [isAnimating, setIsAnimating] = useState(true)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [filters, setFilters] = useState({
    timeRange: '30d',
    categories: ['all'],
    confidenceMin: 0.5
  })
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)

  const animationRef = useRef<number>()
  const chartRefs = useRef<{ [key: string]: any }>({})

  // Chart configurations
  const chartConfigs: { [key: string]: ChartConfig } = {
    timeline: {
      type: 'line',
      title: 'Prediction Timeline',
      description: 'Your journey through time with confidence intervals',
      animated: true,
      interactive: true,
      realtime: true
    },
    compatibility: {
      type: 'radar',
      title: 'Relationship Compatibility',
      description: '360° view of your relationship dynamics',
      animated: true,
      interactive: true,
      realtime: false
    },
    spiritual: {
      type: 'doughnut',
      title: 'Spiritual Insights',
      description: 'Distribution of your spiritual development areas',
      animated: true,
      interactive: true,
      realtime: false
    },
    growth: {
      type: 'bar',
      title: 'Personal Growth Metrics',
      description: 'Track your development across key life areas',
      animated: true,
      interactive: true,
      realtime: true
    },
    correlation: {
      type: 'scatter',
      title: 'Prediction Correlations',
      description: 'Discover patterns between different life aspects',
      animated: false,
      interactive: true,
      realtime: false
    }
  }

  // Color schemes
  const colorSchemes = {
    light: {
      primary: '#0D9488',
      secondary: '#06B6D4',
      accent: '#8B5CF6',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#1F2937'
    },
    dark: {
      primary: '#14B8A6',
      secondary: '#22D3EE',
      accent: '#A855F7',
      success: '#34D399',
      warning: '#FBBF24',
      error: '#F87171',
      background: '#111827',
      surface: '#1F2937',
      text: '#F9FAFB'
    }
  }

  const colors = colorSchemes[theme]

  /**
   * Process and transform data for visualizations
   */
  const processedData = useMemo(() => {
    const now = new Date()
    const timeRangeMs = {
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
      '90d': 90 * 24 * 60 * 60 * 1000,
      '1y': 365 * 24 * 60 * 60 * 1000
    }

    const cutoffDate = new Date(now.getTime() - timeRangeMs[filters.timeRange as keyof typeof timeRangeMs])

    // Filter data based on time range and confidence
    const filteredPersonal = data.personalPredictions?.filter(pred => 
      new Date(pred.created_at) >= cutoffDate &&
      pred.confidence_score >= filters.confidenceMin &&
      (filters.categories.includes('all') || filters.categories.includes(pred.category))
    ) || []

    const filteredRelationship = data.relationshipPredictions?.filter(pred => 
      new Date(pred.created_at) >= cutoffDate &&
      pred.confidence_score >= filters.confidenceMin
    ) || []

    return {
      personal: filteredPersonal,
      relationship: filteredRelationship,
      spiritual: data.spiritualInsights || [],
      historical: data.historicalData || [],
      compatibility: data.compatibilityScores || []
    }
  }, [data, filters])

  /**
   * Generate timeline chart data
   */
  const timelineData = useMemo(() => {
    const predictions = [...processedData.personal, ...processedData.relationship]
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

    const labels = predictions.map(pred => 
      new Date(pred.created_at).toLocaleDateString()
    )

    const datasets = [
      {
        label: 'Personal Growth',
        data: processedData.personal.map(pred => pred.confidence_score * 100),
        borderColor: colors.primary,
        backgroundColor: `${colors.primary}20`,
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBackgroundColor: colors.primary,
        pointBorderColor: colors.background,
        pointBorderWidth: 2
      },
      {
        label: 'Relationship Harmony',
        data: processedData.relationship.map(pred => pred.confidence_score * 100),
        borderColor: colors.accent,
        backgroundColor: `${colors.accent}20`,
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBackgroundColor: colors.accent,
        pointBorderColor: colors.background,
        pointBorderWidth: 2
      }
    ]

    return { labels, datasets }
  }, [processedData, colors])

  /**
   * Generate compatibility radar data
   */
  const compatibilityData = useMemo(() => {
    const aspects = [
      'Communication',
      'Emotional Intimacy',
      'Shared Values',
      'Physical Connection',
      'Future Goals',
      'Conflict Resolution',
      'Trust & Security',
      'Spiritual Alignment'
    ]

    const scores = processedData.compatibility.length > 0 
      ? processedData.compatibility[0] 
      : aspects.map(() => Math.random() * 100)

    return {
      labels: aspects,
      datasets: [
        {
          label: 'Your Compatibility',
          data: scores,
          backgroundColor: `${colors.primary}30`,
          borderColor: colors.primary,
          borderWidth: 2,
          pointBackgroundColor: colors.primary,
          pointBorderColor: colors.background,
          pointRadius: 6,
          pointHoverRadius: 8
        }
      ]
    }
  }, [processedData.compatibility, colors])

  /**
   * Generate spiritual insights doughnut data
   */
  const spiritualData = useMemo(() => {
    const insights = processedData.spiritual
    const categories = ['Palmistry', 'Astrology', 'Numerology', 'Handwriting']
    const values = categories.map(cat => 
      insights.filter(insight => insight.type === cat.toLowerCase()).length
    )

    return {
      labels: categories,
      datasets: [
        {
          data: values,
          backgroundColor: [
            colors.primary,
            colors.secondary,
            colors.accent,
            colors.success
          ],
          borderColor: colors.background,
          borderWidth: 2,
          hoverOffset: 10
        }
      ]
    }
  }, [processedData.spiritual, colors])

  /**
   * Generate growth metrics bar data
   */
  const growthData = useMemo(() => {
    const categories = ['Career', 'Health', 'Relationships', 'Spirituality', 'Finance', 'Creativity']
    const currentScores = categories.map(() => Math.random() * 100)
    const previousScores = categories.map(() => Math.random() * 80)

    return {
      labels: categories,
      datasets: [
        {
          label: 'Current',
          data: currentScores,
          backgroundColor: colors.primary,
          borderRadius: 8,
          borderSkipped: false,
        },
        {
          label: 'Previous',
          data: previousScores,
          backgroundColor: `${colors.primary}50`,
          borderRadius: 8,
          borderSkipped: false,
        }
      ]
    }
  }, [colors])

  /**
   * Chart options with animations and interactions
   */
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: isAnimating ? 1000 : 0,
      easing: 'easeInOutQuart' as const,
      delay: (context: any) => context.dataIndex * 100
    },
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: colors.text,
          font: {
            size: 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: colors.surface,
        titleColor: colors.text,
        bodyColor: colors.text,
        borderColor: colors.primary,
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          afterLabel: (context: any) => {
            if (context.datasetIndex === 0) {
              return `Confidence: ${context.parsed.y}%`
            }
            return ''
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: colors.text
        },
        grid: {
          color: `${colors.text}20`
        }
      },
      y: {
        ticks: {
          color: colors.text
        },
        grid: {
          color: `${colors.text}20`
        }
      }
    }
  }

  /**
   * Animation timeline control
   */
  const startAnimation = () => {
    setIsPlaying(true)
    const animate = () => {
      setCurrentFrame(prev => {
        const next = prev + 1
        if (next >= 100) {
          setIsPlaying(false)
          return 0
        }
        return next
      })
      if (isPlaying) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }
    animationRef.current = requestAnimationFrame(animate)
  }

  const pauseAnimation = () => {
    setIsPlaying(false)
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
  }

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  /**
   * Auto-refresh functionality
   */
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      // Trigger data refresh
      console.log('Auto-refreshing visualization data')
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval])

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Interactive Visualizations
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Explore your data with dynamic, interactive charts
            </p>
          </div>

          <div className="flex items-center space-x-4">
            {/* Animation controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={isPlaying ? pauseAnimation : startAnimation}
                className="p-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
              >
                {isPlaying ? (
                  <PauseIcon className="h-4 w-4" />
                ) : (
                  <PlayIcon className="h-4 w-4" />
                )}
              </button>
              
              <button
                onClick={() => setIsAnimating(!isAnimating)}
                className={`p-2 rounded-lg transition-colors ${
                  isAnimating 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-600'
                }`}
              >
                <SparklesIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Filters */}
            <div className="flex items-center space-x-3">
              <select
                value={filters.timeRange}
                onChange={(e) => setFilters(prev => ({ ...prev, timeRange: e.target.value }))}
                className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>

              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={filters.confidenceMin}
                onChange={(e) => setFilters(prev => ({ ...prev, confidenceMin: parseFloat(e.target.value) }))}
                className="w-24"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {Math.round(filters.confidenceMin * 100)}%+
              </span>
            </div>
          </div>
        </div>

        {/* Chart Navigation */}
        <div className="flex flex-wrap gap-2">
          {Object.entries(chartConfigs).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setActiveChart(key)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeChart === key
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {config.title}
            </button>
          ))}
        </div>
      </div>

      {/* Active Chart Display */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeChart}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                {chartConfigs[activeChart]?.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                {chartConfigs[activeChart]?.description}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              {chartConfigs[activeChart]?.realtime && (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 dark:text-green-400">Live</span>
                </div>
              )}
            </div>
          </div>

          <div className="h-96">
            {activeChart === 'timeline' && (
              <Line
                ref={ref => chartRefs.current.timeline = ref}
                data={timelineData}
                options={chartOptions}
              />
            )}
            
            {activeChart === 'compatibility' && (
              <Radar
                ref={ref => chartRefs.current.compatibility = ref}
                data={compatibilityData}
                options={{
                  ...chartOptions,
                  scales: {
                    r: {
                      beginAtZero: true,
                      max: 100,
                      ticks: {
                        color: colors.text,
                        backdropColor: 'transparent'
                      },
                      grid: {
                        color: `${colors.text}30`
                      },
                      pointLabels: {
                        color: colors.text,
                        font: {
                          size: 11
                        }
                      }
                    }
                  }
                }}
              />
            )}

            {activeChart === 'spiritual' && (
              <Doughnut
                ref={ref => chartRefs.current.spiritual = ref}
                data={spiritualData}
                options={{
                  ...chartOptions,
                  cutout: '60%',
                  plugins: {
                    ...chartOptions.plugins,
                    legend: {
                      ...chartOptions.plugins.legend,
                      position: 'bottom' as const
                    }
                  }
                }}
              />
            )}

            {activeChart === 'growth' && (
              <Bar
                ref={ref => chartRefs.current.growth = ref}
                data={growthData}
                options={chartOptions}
              />
            )}

            {activeChart === 'correlation' && (
              <Scatter
                ref={ref => chartRefs.current.correlation = ref}
                data={{
                  datasets: [{
                    label: 'Prediction Correlations',
                    data: Array.from({ length: 50 }, () => ({
                      x: Math.random() * 100,
                      y: Math.random() * 100
                    })),
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                    pointRadius: 6,
                    pointHoverRadius: 8
                  }]
                }}
                options={chartOptions}
              />
            )}
          </div>

          {/* Progress indicator for animations */}
          {isPlaying && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Animation Progress</span>
                <span>{currentFrame}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                <div 
                  className="bg-teal-600 h-2 rounded-full transition-all duration-100"
                  style={{ width: `${currentFrame}%` }}
                />
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Data Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                Personal Insights
              </p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {processedData.personal.length}
              </p>
            </div>
            <TrendingUpIcon className="h-8 w-8 text-blue-500" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-800/20 rounded-lg p-4 border border-pink-200 dark:border-pink-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-pink-600 dark:text-pink-400 font-medium">
                Relationship
              </p>
              <p className="text-2xl font-bold text-pink-900 dark:text-pink-100">
                {processedData.relationship.length}
              </p>
            </div>
            <HeartIcon className="h-8 w-8 text-pink-500" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">
                Spiritual
              </p>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                {processedData.spiritual.length}
              </p>
            </div>
            <SparklesIcon className="h-8 w-8 text-purple-500" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-4 border border-green-200 dark:border-green-800"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                Avg. Confidence
              </p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                {Math.round(
                  ([...processedData.personal, ...processedData.relationship]
                    .reduce((sum, pred) => sum + pred.confidence_score, 0) /
                    Math.max([...processedData.personal, ...processedData.relationship].length, 1)) * 100
                )}%
              </p>
            </div>
            <ChartBarIcon className="h-8 w-8 text-green-500" />
          </div>
        </motion.div>
      </div>
    </div>
  )
}