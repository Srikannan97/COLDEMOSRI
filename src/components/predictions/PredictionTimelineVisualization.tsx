import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Clock, Filter, Target, Zap, ChevronLeft, ChevronRight } from 'lucide-react';

interface PredictionTimelineProps {
  predictions: any[];
  userId: string;
  timeRange?: '3months' | '1year' | '5years';
  showConfidenceIntervals?: boolean;
  interactive?: boolean;
}

interface TimelineDataPoint {
  date: string;
  month: string;
  career: number;
  health: number;
  personal_growth: number;
  life_goals: number;
  confidence_min: number;
  confidence_max: number;
  prediction_count: number;
  milestones: any[];
}

export const PredictionTimelineVisualization: React.FC<PredictionTimelineProps> = ({
  predictions,
  userId,
  timeRange = '1year',
  showConfidenceIntervals = true,
  interactive = true
}) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['career', 'health', 'personal_growth', 'life_goals']);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [currentViewIndex, setCurrentViewIndex] = useState(0);
  
  // Transform predictions data for timeline visualization
  const timelineData = useMemo(() => {
    const now = new Date();
    const endDate = new Date();
    
    switch (selectedTimeRange) {
      case '3months':
        endDate.setMonth(now.getMonth() + 3);
        break;
      case '1year':
        endDate.setFullYear(now.getFullYear() + 1);
        break;
      case '5years':
        endDate.setFullYear(now.getFullYear() + 5);
        break;
    }

    // Generate timeline points
    const timelinePoints: TimelineDataPoint[] = [];
    const monthsSpan = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30));
    
    for (let i = 0; i <= monthsSpan; i++) {
      const date = new Date(now.getTime() + (i * 30 * 24 * 60 * 60 * 1000));
      const dateStr = date.toISOString().split('T')[0];
      
      // Filter predictions relevant to this time period
      const relevantPredictions = predictions.filter(p => {
        if (!p.predicted_date) return i === 0; // Current predictions
        const predDate = new Date(p.predicted_date);
        const monthsDiff = Math.abs((predDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24 * 30));
        return monthsDiff < 0.5; // Within half a month
      });

      // Calculate category values based on predictions
      const careerPreds = relevantPredictions.filter(p => p.prediction_type === 'career');
      const healthPreds = relevantPredictions.filter(p => p.prediction_type === 'health');
      const growthPreds = relevantPredictions.filter(p => p.prediction_type === 'personal_growth');
      const goalsPreds = relevantPredictions.filter(p => p.prediction_type === 'life_goals');

      // Create milestones for significant events
      const milestones = relevantPredictions
        .filter(p => p.confidence_score > 75)
        .map(p => ({
          title: p.title,
          type: p.prediction_type,
          confidence: p.confidence_score,
          description: p.description.substring(0, 100) + '...'
        }));

      timelinePoints.push({
        date: dateStr,
        month: date.toLocaleDateString('en-US', { month: 'short', year: i % 12 === 0 ? 'numeric' : undefined }),
        career: careerPreds.length > 0 ? careerPreds.reduce((sum, p) => sum + p.probability * 100, 0) / careerPreds.length : 
                (i === 0 ? 60 : Math.max(0, 60 + (Math.random() - 0.5) * 20)), // Demo data with slight variation
        health: healthPreds.length > 0 ? healthPreds.reduce((sum, p) => sum + p.probability * 100, 0) / healthPreds.length :
                (i === 0 ? 75 : Math.max(0, 75 + (Math.random() - 0.5) * 15)),
        personal_growth: growthPreds.length > 0 ? growthPreds.reduce((sum, p) => sum + p.probability * 100, 0) / growthPreds.length :
                        (i === 0 ? 80 : Math.max(0, 80 + (Math.random() - 0.5) * 10)),
        life_goals: goalsPreds.length > 0 ? goalsPreds.reduce((sum, p) => sum + p.probability * 100, 0) / goalsPreds.length :
                    (i === 0 ? 65 : Math.max(0, 65 + (Math.random() - 0.5) * 25)),
        confidence_min: relevantPredictions.length > 0 ? Math.min(...relevantPredictions.map(p => p.confidence_score)) : 50,
        confidence_max: relevantPredictions.length > 0 ? Math.max(...relevantPredictions.map(p => p.confidence_score)) : 90,
        prediction_count: relevantPredictions.length,
        milestones
      });
    }

    return timelinePoints;
  }, [predictions, selectedTimeRange]);

  // Chart dimensions and scaling
  const chartWidth = 800;
  const chartHeight = 300;
  const margin = { top: 20, right: 30, bottom: 40, left: 50 };
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  // Scaling functions
  const xScale = (index: number) => (index * innerWidth) / (timelineData.length - 1);
  const yScale = (value: number) => innerHeight - (value * innerHeight) / 100;

  // Chart series configuration
  const chartSeries = [
    { key: 'career', name: 'Career', color: '#3B82F6', enabled: selectedCategories.includes('career') },
    { key: 'health', name: 'Health & Wellness', color: '#10B981', enabled: selectedCategories.includes('health') },
    { key: 'personal_growth', name: 'Personal Growth', color: '#8B5CF6', enabled: selectedCategories.includes('personal_growth') },
    { key: 'life_goals', name: 'Life Goals', color: '#F59E0B', enabled: selectedCategories.includes('life_goals') }
  ];

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const getVisibleData = () => {
    const itemsPerView = 12;
    const startIndex = currentViewIndex * itemsPerView;
    return timelineData.slice(startIndex, startIndex + itemsPerView);
  };

  const canNavigateLeft = currentViewIndex > 0;
  const canNavigateRight = (currentViewIndex + 1) * 12 < timelineData.length;

  return (
    <motion.div 
      className="prediction-timeline bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            <TrendingUp className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Future Trajectory Timeline
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Predicted outcomes across different life areas over time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value as any)}
            className="px-3 py-1 text-sm border border-gray-200 rounded-lg bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          >
            <option value="3months">Next 3 Months</option>
            <option value="1year">Next Year</option>
            <option value="5years">Next 5 Years</option>
          </select>
        </div>
      </div>

      {/* Legend and Category Toggles */}
      <div className="flex flex-wrap gap-3 mb-6">
        {chartSeries.map(series => (
          <button
            key={series.key}
            onClick={() => toggleCategory(series.key)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
              series.enabled
                ? 'border-transparent bg-gray-100 dark:bg-gray-700'
                : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <div 
              className={`w-3 h-3 rounded-full ${series.enabled ? '' : 'opacity-30'}`}
              style={{ backgroundColor: series.color }}
            />
            <span className={`text-sm font-medium ${
              series.enabled 
                ? 'text-gray-900 dark:text-white' 
                : 'text-gray-500 dark:text-gray-400'
            }`}>
              {series.name}
            </span>
          </button>
        ))}
      </div>

      {/* Timeline Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentViewIndex(prev => Math.max(0, prev - 1))}
          disabled={!canNavigateLeft}
          className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 dark:text-gray-400 disabled:opacity-30 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Earlier
        </button>
        
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Showing {getVisibleData()[0]?.month} - {getVisibleData()[getVisibleData().length - 1]?.month}
        </div>
        
        <button
          onClick={() => setCurrentViewIndex(prev => prev + 1)}
          disabled={!canNavigateRight}
          className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 dark:text-gray-400 disabled:opacity-30 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          Later
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Timeline Chart */}
      <div className="relative overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600">
        <svg width={chartWidth} height={chartHeight} className="bg-gray-50 dark:bg-gray-900">
          {/* Background grid */}
          <defs>
            <pattern id="grid" width="40" height="30" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 30" fill="none" stroke="#e5e7eb" strokeWidth="1" opacity="0.3"/>
            </pattern>
          </defs>
          <rect width={chartWidth} height={chartHeight} fill="url(#grid)" />
          
          {/* Y-axis labels */}
          {[0, 25, 50, 75, 100].map(value => (
            <g key={value}>
              <line
                x1={margin.left}
                y1={margin.top + yScale(value)}
                x2={margin.left + innerWidth}
                y2={margin.top + yScale(value)}
                stroke="#d1d5db"
                strokeWidth="1"
                opacity="0.3"
              />
              <text
                x={margin.left - 10}
                y={margin.top + yScale(value) + 5}
                textAnchor="end"
                fontSize="12"
                fill="#6b7280"
              >
                {value}%
              </text>
            </g>
          ))}

          {/* Confidence intervals */}
          {showConfidenceIntervals && (
            <path
              d={`M ${getVisibleData().map((d, i) => 
                `${margin.left + xScale(i)},${margin.top + yScale(d.confidence_min)}`
              ).join(' L ')} L ${getVisibleData().slice().reverse().map((d, i) => 
                `${margin.left + xScale(getVisibleData().length - 1 - i)},${margin.top + yScale(d.confidence_max)}`
              ).join(' L ')} Z`}
              fill="#e5e7eb"
              opacity="0.3"
            />
          )}

          {/* Data lines */}
          {chartSeries.filter(series => series.enabled).map(series => (
            <g key={series.key}>
              <path
                d={`M ${getVisibleData().map((d, i) => 
                  `${margin.left + xScale(i)},${margin.top + yScale(d[series.key as keyof TimelineDataPoint] as number)}`
                ).join(' L ')}`}
                fill="none"
                stroke={series.color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              
              {/* Data points */}
              {getVisibleData().map((d, i) => (
                <circle
                  key={i}
                  cx={margin.left + xScale(i)}
                  cy={margin.top + yScale(d[series.key as keyof TimelineDataPoint] as number)}
                  r="4"
                  fill={series.color}
                  stroke="white"
                  strokeWidth="2"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(i)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
              ))}
            </g>
          ))}

          {/* Milestones */}
          {getVisibleData().map((d, i) => 
            d.milestones.map((milestone, mi) => (
              <g key={`${i}-${mi}`}>
                <line
                  x1={margin.left + xScale(i)}
                  y1={margin.top}
                  x2={margin.left + xScale(i)}
                  y2={margin.top + innerHeight}
                  stroke="#f59e0b"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                  opacity="0.5"
                />
                <circle
                  cx={margin.left + xScale(i)}
                  cy={margin.top + 10}
                  r="6"
                  fill="#f59e0b"
                  stroke="white"
                  strokeWidth="2"
                />
                <Target className="h-3 w-3 text-white" style={{
                  x: margin.left + xScale(i) - 6,
                  y: margin.top + 4
                }} />
              </g>
            ))
          )}

          {/* X-axis labels */}
          {getVisibleData().map((d, i) => (
            <text
              key={i}
              x={margin.left + xScale(i)}
              y={chartHeight - 10}
              textAnchor="middle"
              fontSize="10"
              fill="#6b7280"
              className={i % 2 === 0 ? '' : 'opacity-60'}
            >
              {d.month}
            </text>
          ))}

          {/* Hover tooltip */}
          {hoveredPoint !== null && (
            <g>
              <rect
                x={margin.left + xScale(hoveredPoint) + 10}
                y={margin.top + 10}
                width="120"
                height="80"
                fill="white"
                stroke="#d1d5db"
                strokeWidth="1"
                rx="4"
                opacity="0.95"
              />
              <text
                x={margin.left + xScale(hoveredPoint) + 20}
                y={margin.top + 30}
                fontSize="12"
                fontWeight="bold"
                fill="#1f2937"
              >
                {getVisibleData()[hoveredPoint].month}
              </text>
              {chartSeries.filter(s => s.enabled).map((series, si) => (
                <text
                  key={series.key}
                  x={margin.left + xScale(hoveredPoint) + 20}
                  y={margin.top + 45 + (si * 12)}
                  fontSize="10"
                  fill={series.color}
                >
                  {series.name}: {Math.round(getVisibleData()[hoveredPoint][series.key as keyof TimelineDataPoint] as number)}%
                </text>
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* Timeline Statistics */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {chartSeries.filter(s => s.enabled).map((series) => {
          const currentValue = getVisibleData()[0]?.[series.key as keyof TimelineDataPoint] as number || 0;
          const futureValue = getVisibleData()[getVisibleData().length - 1]?.[series.key as keyof TimelineDataPoint] as number || 0;
          const trend = futureValue - currentValue;
          
          return (
            <div key={series.key} className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {Math.round(currentValue)}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Current {series.name}
              </div>
              <div className={`text-xs flex items-center justify-center gap-1 ${
                trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {trend > 0 ? '↗' : trend < 0 ? '↘' : '→'}
                {trend > 0 ? '+' : ''}{Math.round(trend)}% projected
              </div>
            </div>
          );
        })}
      </div>

      {/* Milestones Preview */}
      {getVisibleData().some(d => d.milestones.length > 0) && (
        <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-5 w-5 text-yellow-600" />
            <h4 className="font-medium text-yellow-900 dark:text-yellow-200">
              Upcoming Milestones
            </h4>
          </div>
          <div className="space-y-2">
            {getVisibleData().flatMap(d => d.milestones).slice(0, 3).map((milestone, i) => (
              <div key={i} className="flex items-start gap-3 text-sm">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                <div>
                  <div className="font-medium text-yellow-900 dark:text-yellow-200">
                    {milestone.title}
                  </div>
                  <div className="text-yellow-700 dark:text-yellow-300">
                    {milestone.confidence}% confidence • {milestone.type.replace('_', ' ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default PredictionTimelineVisualization;