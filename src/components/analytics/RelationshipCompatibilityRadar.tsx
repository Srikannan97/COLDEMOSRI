import React, { useRef, useEffect } from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { CompatibilityData, RelationshipMetric } from '../../types/analytics';
import { useChartExport } from '../../hooks/useAnalyticsData';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface RelationshipCompatibilityRadarProps {
  data: CompatibilityData;
  partnerData?: CompatibilityData;
  className?: string;
  height?: number;
  showExportButton?: boolean;
  interactive?: boolean;
}

export const RelationshipCompatibilityRadar: React.FC<RelationshipCompatibilityRadarProps> = ({
  data,
  partnerData,
  className = '',
  height = 400,
  showExportButton = true,
  interactive = true
}) => {
  const chartRef = useRef<ChartJS<'radar'>>(null);
  const { exportChart } = useChartExport();

  const categoryColors = {
    communication: '#3B82F6', // blue
    intimacy: '#EC4899',       // pink
    trust: '#10B981',          // green
    compatibility: '#F59E0B',  // amber
    goals: '#8B5CF6',          // purple
    support: '#06B6D4'         // cyan
  };

  const formatMetricsForChart = (metrics: RelationshipMetric[]) => {
    const categories = ['communication', 'intimacy', 'trust', 'compatibility', 'goals', 'support'];
    return categories.map(category => {
      const metric = metrics.find(m => m.category === category);
      return metric ? (metric.value / metric.maxValue) * 100 : 0;
    });
  };

  const chartData = {
    labels: ['Communication', 'Intimacy', 'Trust', 'Compatibility', 'Goals', 'Support'],
    datasets: [
      {
        label: 'Your Scores',
        data: formatMetricsForChart(data.metrics),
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
      ...(partnerData ? [{
        label: 'Partner Scores',
        data: formatMetricsForChart(partnerData.metrics),
        backgroundColor: 'rgba(236, 72, 153, 0.2)',
        borderColor: 'rgba(236, 72, 153, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(236, 72, 153, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(236, 72, 153, 1)',
        pointRadius: 6,
        pointHoverRadius: 8,
      }] : [])
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
        },
      },
      tooltip: {
        enabled: interactive,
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
            size: 14,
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

  const handleExport = async () => {
    if (chartRef.current) {
      try {
        await exportChart(chartRef.current.canvas!, {
          format: 'png',
          filename: `relationship-compatibility-${new Date().toISOString().split('T')[0]}`,
          quality: 0.95
        });
      } catch (error) {
        console.error('Export failed:', error);
      }
    }
  };

  const getCompatibilityInsights = () => {
    const scores = formatMetricsForChart(data.metrics);
    const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    
    const strengths = scores
      .map((score, index) => ({ category: chartData.labels[index], score }))
      .filter(item => item.score >= 80)
      .sort((a, b) => b.score - a.score);
    
    const improvements = scores
      .map((score, index) => ({ category: chartData.labels[index], score }))
      .filter(item => item.score < 60)
      .sort((a, b) => a.score - b.score);

    return { avgScore, strengths, improvements };
  };

  const insights = getCompatibilityInsights();

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            Relationship Compatibility Analysis
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Overall Score: <span className="font-medium text-blue-600">
              {insights.avgScore.toFixed(1)}%
            </span>
          </p>
        </div>
        {showExportButton && (
          <button
            onClick={handleExport}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            aria-label="Export chart as PNG"
          >
            Export Chart
          </button>
        )}
      </div>

      <div style={{ height: height }} className="mb-6">
        <Radar 
          ref={chartRef}
          data={chartData} 
          options={chartOptions}
        />
      </div>

      {/* Insights Panel */}
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        {insights.strengths.length > 0 && (
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-medium text-green-800 mb-2">Strengths</h4>
            <ul className="space-y-1">
              {insights.strengths.slice(0, 3).map((strength, index) => (
                <li key={index} className="text-sm text-green-700">
                  <span className="font-medium">{strength.category}</span>: {strength.score.toFixed(1)}%
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {insights.improvements.length > 0 && (
          <div className="bg-amber-50 p-4 rounded-lg">
            <h4 className="font-medium text-amber-800 mb-2">Areas for Growth</h4>
            <ul className="space-y-1">
              {insights.improvements.slice(0, 3).map((improvement, index) => (
                <li key={index} className="text-sm text-amber-700">
                  <span className="font-medium">{improvement.category}</span>: {improvement.score.toFixed(1)}%
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {partnerData && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            Comparing with partner data from{' '}
            <span className="font-medium">
              {partnerData.lastUpdated.toLocaleDateString()}
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default RelationshipCompatibilityRadar;