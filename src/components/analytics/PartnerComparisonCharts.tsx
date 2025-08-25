import React, { useRef, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { Bar, Radar } from 'react-chartjs-2';
import { ComparisonData, RelationshipMetric } from '../../types/analytics';
import { useChartExport } from '../../hooks/useAnalyticsData';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
);

interface PartnerComparisonChartsProps {
  comparisonData: ComparisonData;
  viewType?: 'bar' | 'radar' | 'both';
  className?: string;
  showExportButton?: boolean;
  showInsights?: boolean;
}

export const PartnerComparisonCharts: React.FC<PartnerComparisonChartsProps> = ({
  comparisonData,
  viewType = 'both',
  className = '',
  showExportButton = true,
  showInsights = true
}) => {
  const barChartRef = useRef<ChartJS<'bar'>>(null);
  const radarChartRef = useRef<ChartJS<'radar'>>(null);
  const { exportChart } = useChartExport();

  const categories = ['Communication', 'Trust', 'Intimacy', 'Compatibility', 'Goals', 'Support'];
  const categoryMapping = ['communication', 'trust', 'intimacy', 'compatibility', 'goals', 'support'];

  const formatMetricsForComparison = (metrics: RelationshipMetric[]) => {
    return categoryMapping.map(category => {
      const metric = metrics.find(m => m.category === category);
      return metric ? (metric.value / metric.maxValue) * 100 : 0;
    });
  };

  const partner1Data = formatMetricsForComparison(comparisonData.partner1.metrics);
  const partner2Data = formatMetricsForComparison(comparisonData.partner2.metrics);

  const barChartData = {
    labels: categories,
    datasets: [
      {
        label: comparisonData.partner1.name,
        data: partner1Data,
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: comparisonData.partner2.name,
        data: partner2Data,
        backgroundColor: 'rgba(236, 72, 153, 0.7)',
        borderColor: 'rgba(236, 72, 153, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const radarChartData = {
    labels: categories,
    datasets: [
      {
        label: comparisonData.partner1.name,
        data: partner1Data,
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(59, 130, 246, 1)',
        pointRadius: 6,
        pointHoverRadius: 8,
      },
      {
        label: comparisonData.partner2.name,
        data: partner2Data,
        backgroundColor: 'rgba(236, 72, 153, 0.2)',
        borderColor: 'rgba(236, 72, 153, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(236, 72, 153, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(236, 72, 153, 1)',
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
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
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            const value = context.raw.toFixed(1);
            return `${context.dataset.label}: ${value}%`;
          }
        }
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Relationship Categories',
          color: '#374151',
          font: {
            weight: 'bold' as const,
          }
        },
        grid: {
          display: false,
        },
        ticks: {
          color: '#6B7280',
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Score (%)',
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
    },
  };

  const radarChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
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
        displayColors: true,
        callbacks: {
          label: function(context: any) {
            const value = context.raw.toFixed(1);
            return `${context.dataset.label}: ${value}%`;
          }
        }
      },
    },
    scales: {
      r: {
        angleLines: {
          display: true,
          color: 'rgba(0, 0, 0, 0.1)',
        },
        grid: {
          circular: true,
          color: 'rgba(0, 0, 0, 0.1)',
        },
        pointLabels: {
          font: {
            size: 12,
            weight: 'bold' as const,
          },
          color: '#374151',
        },
        ticks: {
          display: true,
          stepSize: 20,
          maxTicksLimit: 6,
          color: '#6B7280',
          backdropColor: 'transparent',
        },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
    elements: {
      line: {
        tension: 0.2,
      },
    },
  };

  const handleExport = async (chartType: 'bar' | 'radar') => {
    const chartRef = chartType === 'bar' ? barChartRef : radarChartRef;
    if (chartRef.current) {
      try {
        await exportChart(chartRef.current.canvas!, {
          format: 'png',
          filename: `partner-comparison-${chartType}-${new Date().toISOString().split('T')[0]}`,
          quality: 0.95
        });
      } catch (error) {
        console.error('Export failed:', error);
      }
    }
  };

  const getComparisonInsights = useMemo(() => {
    const differences = partner1Data.map((value, index) => ({
      category: categories[index],
      partner1: value,
      partner2: partner2Data[index],
      difference: Math.abs(value - partner2Data[index]),
      leader: value > partner2Data[index] ? comparisonData.partner1.name : 
              value < partner2Data[index] ? comparisonData.partner2.name : 'Tied'
    }));

    const similarities = differences.filter(diff => diff.difference <= 10);
    const majorDifferences = differences.filter(diff => diff.difference > 20)
      .sort((a, b) => b.difference - a.difference);
    
    const averageScore1 = partner1Data.reduce((sum, score) => sum + score, 0) / partner1Data.length;
    const averageScore2 = partner2Data.reduce((sum, score) => sum + score, 0) / partner2Data.length;

    return {
      similarities,
      majorDifferences,
      averageScore1,
      averageScore2,
      overallCompatibility: comparisonData.similarities
    };
  }, [partner1Data, partner2Data, categories, comparisonData]);

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            Partner Comparison Analysis
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {comparisonData.partner1.name} vs {comparisonData.partner2.name}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="space-y-8">
        {(viewType === 'bar' || viewType === 'both') && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-medium text-gray-900">Bar Comparison</h4>
              {showExportButton && (
                <button
                  onClick={() => handleExport('bar')}
                  className="px-3 py-1 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  aria-label="Export bar chart as PNG"
                >
                  Export Bar Chart
                </button>
              )}
            </div>
            <div style={{ height: 400 }}>
              <Bar ref={barChartRef} data={barChartData} options={barChartOptions} />
            </div>
          </div>
        )}

        {(viewType === 'radar' || viewType === 'both') && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-medium text-gray-900">Radar Comparison</h4>
              {showExportButton && (
                <button
                  onClick={() => handleExport('radar')}
                  className="px-3 py-1 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  aria-label="Export radar chart as PNG"
                >
                  Export Radar Chart
                </button>
              )}
            </div>
            <div style={{ height: 400 }}>
              <Radar ref={radarChartRef} data={radarChartData} options={radarChartOptions} />
            </div>
          </div>
        )}
      </div>

      {/* Insights Panel */}
      {showInsights && (
        <div className="mt-8 border-t pt-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Comparison Insights</h4>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Overall Scores */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h5 className="font-medium text-blue-800 mb-3">Overall Averages</h5>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-blue-700">{comparisonData.partner1.name}:</span>
                  <span className="font-medium text-blue-900">
                    {getComparisonInsights.averageScore1.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-blue-700">{comparisonData.partner2.name}:</span>
                  <span className="font-medium text-blue-900">
                    {getComparisonInsights.averageScore2.toFixed(1)}%
                  </span>
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-blue-700">Compatibility:</span>
                    <span className="font-medium text-blue-900">
                      {getComparisonInsights.overallCompatibility.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Similarities */}
            {getComparisonInsights.similarities.length > 0 && (
              <div className="bg-green-50 p-4 rounded-lg">
                <h5 className="font-medium text-green-800 mb-3">Strong Similarities</h5>
                <ul className="space-y-1">
                  {getComparisonInsights.similarities.slice(0, 3).map((similarity, index) => (
                    <li key={index} className="text-sm text-green-700">
                      <span className="font-medium">{similarity.category}</span>
                      {' '}({similarity.difference.toFixed(1)}% difference)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Major Differences */}
          {getComparisonInsights.majorDifferences.length > 0 && (
            <div className="mt-4 bg-amber-50 p-4 rounded-lg">
              <h5 className="font-medium text-amber-800 mb-3">Areas of Difference</h5>
              <div className="space-y-2">
                {getComparisonInsights.majorDifferences.slice(0, 3).map((diff, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm text-amber-700 font-medium">
                      {diff.category}
                    </span>
                    <div className="text-xs text-amber-600">
                      {diff.leader} leads by {diff.difference.toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {comparisonData.recommendations.length > 0 && (
            <div className="mt-4 bg-purple-50 p-4 rounded-lg">
              <h5 className="font-medium text-purple-800 mb-3">Recommendations</h5>
              <ul className="space-y-1">
                {comparisonData.recommendations.slice(0, 3).map((recommendation, index) => (
                  <li key={index} className="text-sm text-purple-700">
                    • {recommendation}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PartnerComparisonCharts;