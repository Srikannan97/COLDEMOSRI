import React, { useRef, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { GoalProgress, Milestone } from '../../types/analytics';
import { useChartExport } from '../../hooks/useAnalyticsData';
import { CheckCircleIcon, ClockIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface GoalTrackingDashboardProps {
  goals: GoalProgress[];
  className?: string;
  showExportButton?: boolean;
  viewType?: 'overview' | 'detailed';
}

export const GoalTrackingDashboard: React.FC<GoalTrackingDashboardProps> = ({
  goals,
  className = '',
  showExportButton = true,
  viewType = 'overview'
}) => {
  const progressChartRef = useRef<ChartJS<'bar'>>(null);
  const completionChartRef = useRef<ChartJS<'doughnut'>>(null);
  const { exportChart } = useChartExport();

  const categoryColors = {
    'Relationship': '#EC4899',
    'Communication': '#3B82F6',
    'Personal Growth': '#10B981',
    'Health & Wellness': '#F59E0B',
    'Career': '#8B5CF6',
    'Financial': '#06B6D4',
    'Family': '#EF4444',
    'Social': '#84CC16',
  };

  const getProgressStatus = (goal: GoalProgress) => {
    const progressPercent = (goal.currentProgress / goal.targetValue) * 100;
    const daysToTarget = Math.ceil((goal.targetDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    
    if (progressPercent >= 100) return 'completed';
    if (daysToTarget < 0) return 'overdue';
    if (daysToTarget <= 7 && progressPercent < 80) return 'at-risk';
    if (progressPercent >= 75) return 'on-track';
    return 'behind';
  };

  const goalsByStatus = useMemo(() => {
    return goals.reduce((acc, goal) => {
      const status = getProgressStatus(goal);
      if (!acc[status]) acc[status] = [];
      acc[status].push(goal);
      return acc;
    }, {} as Record<string, GoalProgress[]>);
  }, [goals]);

  const progressChartData = {
    labels: goals.map(goal => goal.title.length > 20 ? goal.title.substring(0, 20) + '...' : goal.title),
    datasets: [
      {
        label: 'Current Progress',
        data: goals.map(goal => (goal.currentProgress / goal.targetValue) * 100),
        backgroundColor: goals.map(goal => {
          const color = categoryColors[goal.category as keyof typeof categoryColors] || '#6B7280';
          return color + '80';
        }),
        borderColor: goals.map(goal => {
          return categoryColors[goal.category as keyof typeof categoryColors] || '#6B7280';
        }),
        borderWidth: 2,
        borderRadius: 4,
      }
    ],
  };

  const completionChartData = {
    labels: ['Completed', 'On Track', 'Behind', 'At Risk', 'Overdue'],
    datasets: [
      {
        data: [
          goalsByStatus.completed?.length || 0,
          goalsByStatus['on-track']?.length || 0,
          goalsByStatus.behind?.length || 0,
          goalsByStatus['at-risk']?.length || 0,
          goalsByStatus.overdue?.length || 0,
        ],
        backgroundColor: [
          '#10B981', // Green - Completed
          '#3B82F6', // Blue - On Track  
          '#F59E0B', // Amber - Behind
          '#EF4444', // Red - At Risk
          '#DC2626', // Dark Red - Overdue
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const progressChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context: any) {
            const goal = goals[context.dataIndex];
            return [
              `Progress: ${context.raw.toFixed(1)}%`,
              `Current: ${goal.currentProgress} ${goal.unit}`,
              `Target: ${goal.targetValue} ${goal.unit}`,
              `Due: ${goal.targetDate.toLocaleDateString()}`
            ];
          }
        }
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Progress (%)',
          color: '#374151',
          font: {
            weight: 'bold' as const,
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: '#6B7280',
          callback: function(value: any) {
            return value + '%';
          }
        }
      },
      y: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6B7280',
        }
      },
    },
  };

  const completionChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: function(context: any) {
            const total = context.dataset.data.reduce((sum: number, value: number) => sum + value, 0);
            const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
            return `${context.label}: ${context.raw} goals (${percentage}%)`;
          }
        }
      },
    },
    cutout: '60%',
  };

  const handleExport = async (chartType: 'progress' | 'completion') => {
    const chartRef = chartType === 'progress' ? progressChartRef : completionChartRef;
    if (chartRef.current) {
      try {
        await exportChart(chartRef.current.canvas!, {
          format: 'png',
          filename: `goal-tracking-${chartType}-${new Date().toISOString().split('T')[0]}`,
          quality: 0.95
        });
      } catch (error) {
        console.error('Export failed:', error);
      }
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'at-risk':
      case 'overdue':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-50 border-green-200';
      case 'on-track': return 'bg-blue-50 border-blue-200';
      case 'behind': return 'bg-amber-50 border-amber-200';
      case 'at-risk': return 'bg-red-50 border-red-200';
      case 'overdue': return 'bg-red-100 border-red-300';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            Goal Tracking Dashboard
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Tracking {goals.length} active goals
          </p>
        </div>
      </div>

      {viewType === 'overview' && (
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Progress Chart */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-medium text-gray-900">Goal Progress</h4>
              {showExportButton && (
                <button
                  onClick={() => handleExport('progress')}
                  className="px-3 py-1 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                  aria-label="Export progress chart as PNG"
                >
                  Export
                </button>
              )}
            </div>
            <div style={{ height: 300 }}>
              <Bar ref={progressChartRef} data={progressChartData} options={progressChartOptions} />
            </div>
          </div>

          {/* Completion Status */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-medium text-gray-900">Status Distribution</h4>
              {showExportButton && (
                <button
                  onClick={() => handleExport('completion')}
                  className="px-3 py-1 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                  aria-label="Export completion chart as PNG"
                >
                  Export
                </button>
              )}
            </div>
            <div style={{ height: 300 }}>
              <Doughnut ref={completionChartRef} data={completionChartData} options={completionChartOptions} />
            </div>
          </div>
        </div>
      )}

      {/* Goal List */}
      <div className="space-y-4">
        <h4 className="text-lg font-medium text-gray-900">Goal Details</h4>
        {goals.map((goal) => {
          const status = getProgressStatus(goal);
          const progressPercent = (goal.currentProgress / goal.targetValue) * 100;
          const completedMilestones = goal.milestones.filter(m => m.isCompleted).length;
          
          return (
            <div
              key={goal.id}
              className={`border rounded-lg p-4 ${getStatusColor(status)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(status)}
                  <div>
                    <h5 className="font-medium text-gray-900">{goal.title}</h5>
                    <p className="text-sm text-gray-600">{goal.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {goal.currentProgress} / {goal.targetValue} {goal.unit}
                  </div>
                  <div className="text-xs text-gray-500">
                    Due: {goal.targetDate.toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-3">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Progress</span>
                  <span>{progressPercent.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      status === 'completed' ? 'bg-green-500' :
                      status === 'on-track' ? 'bg-blue-500' :
                      status === 'behind' ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(progressPercent, 100)}%` }}
                  />
                </div>
              </div>

              {/* Milestones */}
              {goal.milestones.length > 0 && (
                <div className="mt-3">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Milestones</span>
                    <span>{completedMilestones} / {goal.milestones.length} completed</span>
                  </div>
                  <div className="space-y-1">
                    {goal.milestones.slice(0, 3).map((milestone) => (
                      <div key={milestone.id} className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          milestone.isCompleted ? 'bg-green-500' : 'bg-gray-300'
                        }`} />
                        <span className={`text-xs ${
                          milestone.isCompleted ? 'text-gray-500 line-through' : 'text-gray-700'
                        }`}>
                          {milestone.title}
                        </span>
                        {milestone.achievedDate && (
                          <span className="text-xs text-green-600">
                            ({milestone.achievedDate.toLocaleDateString()})
                          </span>
                        )}
                      </div>
                    ))}
                    {goal.milestones.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{goal.milestones.length - 3} more milestones
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {goals.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No active goals found. Create some goals to start tracking progress!</p>
        </div>
      )}
    </div>
  );
};

export default GoalTrackingDashboard;