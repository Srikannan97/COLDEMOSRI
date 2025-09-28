import React, { useRef, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import 'chartjs-adapter-date-fns';
import { ProgressDataPoint } from '../../types/analytics';
import { useChartExport } from '../../hooks/useAnalyticsData';
import { useTheme } from '../../hooks/useTheme';
import { getChartOptions, getThemeAwareColors } from '../../lib/charts/theme-config';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
  Filler
);

interface ProgressVisualizationProps {
  data: ProgressDataPoint[];
  className?: string;
  height?: number;
  showExportButton?: boolean;
  timeRange?: 'week' | 'month' | '3months' | '6months' | 'year';
  selectedMetrics?: string[];
  showTargetLines?: boolean;
}

export const ProgressVisualization: React.FC<ProgressVisualizationProps> = ({
  data,
  className = '',
  height = 400,
  showExportButton = true,
  timeRange = 'month',
  selectedMetrics,
  showTargetLines = true
}) => {
  const chartRef = useRef<ChartJS<'line'>>(null);
  const { exportChart } = useChartExport();
  const { isDarkMode } = useTheme();

  const themeColors = getThemeAwareColors(isDarkMode);
  const metricColors = {
    'Communication': themeColors[0],
    'Trust': themeColors[1],
    'Intimacy': themeColors[2],
    'Compatibility': themeColors[3],
    'Goals': themeColors[4],
    'Support': themeColors[5],
    'Emotional Connection': themeColors[6],
    'Quality Time': themeColors[7],
  };

  const filteredData = useMemo(() => {
    const now = new Date();
    const ranges = {
      week: 7,
      month: 30,
      '3months': 90,
      '6months': 180,
      year: 365
    };

    const daysBack = ranges[timeRange];
    const startDate = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);

    return data.filter(point => point.date >= startDate);
  }, [data, timeRange]);

  const uniqueMetrics = useMemo(() => {
    const metrics = Array.from(new Set(filteredData.map(point => point.metric)));
    return selectedMetrics ? metrics.filter(metric => selectedMetrics.includes(metric)) : metrics;
  }, [filteredData, selectedMetrics]);

  const chartData = useMemo(() => {
    const datasets = uniqueMetrics.map((metric, index) => {
      const metricData = filteredData
        .filter(point => point.metric === metric)
        .sort((a, b) => a.date.getTime() - b.date.getTime());

      const color = metricColors[metric as keyof typeof metricColors] || `hsl(${index * 137.5}, 70%, 50%)`;
      
      return {
        label: metric,
        data: metricData.map(point => ({
          x: point.date,
          y: point.value
        })),
        borderColor: color,
        backgroundColor: color + '20',
        borderWidth: 2,
        pointBackgroundColor: color,
        pointBorderColor: isDarkMode ? '#374151' : '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: false,
        tension: 0.3,
      };
    });

    // Add target lines if enabled
    if (showTargetLines) {
      uniqueMetrics.forEach((metric, index) => {
        const metricData = filteredData.filter(point => point.metric === metric && point.target);
        if (metricData.length > 0) {
          const color = metricColors[metric as keyof typeof metricColors] || `hsl(${index * 137.5}, 70%, 50%)`;
          datasets.push({
            label: `${metric} Target`,
            data: metricData.map(point => ({
              x: point.date,
              y: point.target!
            })),
            borderColor: color,
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderDash: [5, 5],
            pointRadius: 0,
            pointHoverRadius: 0,
            fill: false,
            tension: 0,
          });
        }
      });
    }

    return { datasets };
  }, [filteredData, uniqueMetrics, showTargetLines]);

  const chartOptions = getChartOptions(isDarkMode, {
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          padding: 15,
          usePointStyle: true,
          filter: function(item: any) {
            // Hide target line labels in legend
            return !item.text.includes('Target');
          }
        },
      },
      tooltip: {
        displayColors: true,
        callbacks: {
          title: function(context: any) {
            if (context[0]) {
              return new Date(context[0].parsed.x).toLocaleDateString();
            }
            return '';
          },
          label: function(context: any) {
            const value = context.parsed.y.toFixed(1);
            const isTarget = context.dataset.label.includes('Target');
            return `${context.dataset.label}: ${value}${isTarget ? ' (target)' : ''}`;
          },
          afterBody: function(context: any) {
            if (context.length > 0) {
              const dataPoint = filteredData.find(point =>
                point.date.getTime() === context[0].parsed.x &&
                point.metric === context[0].dataset.label
              );
              return dataPoint?.notes ? [`Note: ${dataPoint.notes}`] : [];
            }
            return [];
          }
        }
      },
    },
    scales: {
      x: {
        type: 'time' as const,
        time: {
          unit: timeRange === 'week' ? 'day' : timeRange === 'month' ? 'day' : 'week',
          displayFormats: {
            day: 'MMM dd',
            week: 'MMM dd',
            month: 'MMM yyyy'
          }
        },
        title: {
          display: true,
          text: 'Date',
          font: {
            weight: 'bold' as const,
          }
        },
        suggestedMin: 0,
        suggestedMax: 100,
      },
      y: {
        title: {
          display: true,
          text: 'Score',
          font: {
            weight: 'bold' as const,
          }
        },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
  });

  const handleExport = async () => {
    if (chartRef.current) {
      try {
        await exportChart(chartRef.current.canvas!, {
          format: 'png',
          filename: `progress-visualization-${timeRange}-${new Date().toISOString().split('T')[0]}`,
          quality: 0.95
        });
      } catch (error) {
        console.error('Export failed:', error);
      }
    }
  };

  const getProgressInsights = () => {
    if (filteredData.length < 2) return null;

    const insights = uniqueMetrics.map(metric => {
      const metricData = filteredData
        .filter(point => point.metric === metric)
        .sort((a, b) => a.date.getTime() - b.date.getTime());

      if (metricData.length < 2) return null;

      const first = metricData[0];
      const last = metricData[metricData.length - 1];
      const change = last.value - first.value;
      const changePercent = (change / first.value) * 100;

      return {
        metric,
        change,
        changePercent,
        trend: change > 0 ? 'improving' : change < 0 ? 'declining' : 'stable',
        current: last.value
      };
    }).filter(Boolean);

    return insights;
  };

  const insights = getProgressInsights();

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Progress Visualization
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Tracking {uniqueMetrics.length} metrics over {timeRange}
          </p>
        </div>
        {showExportButton && (
          <button
            onClick={handleExport}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            aria-label="Export progress chart as PNG"
          >
            Export Chart
          </button>
        )}
      </div>

      <div style={{ height: height }} className="mb-6">
        <Line ref={chartRef} data={chartData} options={chartOptions} />
      </div>

      {/* Progress Insights */}
      {insights && insights.length > 0 && (
        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Progress Insights</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.map((insight: any, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {insight.metric}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    insight.trend === 'improving' 
                      ? 'bg-green-100 text-green-800' 
                      : insight.trend === 'declining'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {insight.trend}
                  </span>
                </div>
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {insight.current.toFixed(1)}
                </div>
                <div className={`text-sm ${
                  insight.change > 0 ? 'text-green-600' : insight.change < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {insight.change > 0 ? '+' : ''}{insight.change.toFixed(1)} 
                  ({insight.changePercent.toFixed(1)}%)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {filteredData.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">No data available for the selected time range.</p>
        </div>
      )}
    </div>
  );
};

export default ProgressVisualization;