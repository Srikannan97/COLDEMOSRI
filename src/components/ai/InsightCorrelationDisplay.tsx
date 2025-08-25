// Component to display AI-discovered correlations and patterns

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Calendar, 
  Cloud, 
  Heart, 
  Brain,
  Moon,
  Sun,
  Users,
  Activity,
  Zap,
  Target,
  Info,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import type { 
  InsightCorrelation, 
  WeatherCorrelation, 
  PatternDetection,
  EnvironmentalContext
} from '../../types/ai-insights';

interface InsightCorrelationDisplayProps {
  coupleId: string;
  timeframe?: 'week' | 'month' | 'quarter' | 'year';
  className?: string;
  onCorrelationSelect?: (correlation: InsightCorrelation) => void;
}

interface CorrelationState {
  correlations: InsightCorrelation[];
  weatherCorrelations: WeatherCorrelation[];
  patterns: PatternDetection[];
  environmentalContext: EnvironmentalContext | null;
  loading: boolean;
  error: string | null;
  selectedTab: 'relationship' | 'weather' | 'patterns' | 'seasonal';
}

export const InsightCorrelationDisplay: React.FC<InsightCorrelationDisplayProps> = ({
  coupleId,
  timeframe = 'month',
  className = '',
  onCorrelationSelect
}) => {
  const [state, setState] = useState<CorrelationState>({
    correlations: [],
    weatherCorrelations: [],
    patterns: [],
    environmentalContext: null,
    loading: true,
    error: null,
    selectedTab: 'relationship'
  });

  useEffect(() => {
    loadCorrelationData();
  }, [coupleId, timeframe]);

  const loadCorrelationData = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      const response = await fetch('/api/ai/correlations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupleId,
          timeframe,
          includeWeather: true,
          includePatterns: true,
          includeSeasonal: true
        })
      });

      if (!response.ok) throw new Error('Failed to load correlation data');

      const data = await response.json();
      
      setState(prev => ({
        ...prev,
        correlations: data.correlations || [],
        weatherCorrelations: data.weatherCorrelations || [],
        patterns: data.patterns || [],
        environmentalContext: data.environmentalContext || null,
        loading: false
      }));
    } catch (error) {
      console.error('Error loading correlation data:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load correlations',
        loading: false
      }));
    }
  };

  const getCorrelationStrength = (strength: number) => {
    if (Math.abs(strength) >= 0.7) return 'strong';
    if (Math.abs(strength) >= 0.4) return 'moderate';
    return 'weak';
  };

  const getCorrelationColor = (strength: number) => {
    const level = getCorrelationStrength(strength);
    const isPositive = strength > 0;
    
    if (level === 'strong') {
      return isPositive ? 'text-green-700 bg-green-100' : 'text-red-700 bg-red-100';
    } else if (level === 'moderate') {
      return isPositive ? 'text-blue-700 bg-blue-100' : 'text-orange-700 bg-orange-100';
    }
    return 'text-gray-700 bg-gray-100';
  };

  const renderRelationshipCorrelations = () => (
    <div className="space-y-4">
      {state.correlations.length === 0 ? (
        <div className="text-center py-8">
          <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No relationship correlations found.</p>
          <p className="text-gray-400 text-sm mt-2">
            More data is needed to identify patterns.
          </p>
        </div>
      ) : (
        state.correlations.map((correlation, index) => (
          <CorrelationCard
            key={index}
            correlation={correlation}
            onSelect={() => onCorrelationSelect?.(correlation)}
          />
        ))
      )}
    </div>
  );

  const renderWeatherCorrelations = () => (
    <div className="space-y-4">
      {state.weatherCorrelations.length === 0 ? (
        <div className="text-center py-8">
          <Cloud className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No weather correlations found.</p>
          <p className="text-gray-400 text-sm mt-2">
            Continue tracking to discover weather patterns.
          </p>
        </div>
      ) : (
        state.weatherCorrelations.map((correlation, index) => (
          <WeatherCorrelationCard
            key={index}
            correlation={correlation}
          />
        ))
      )}
    </div>
  );

  const renderPatterns = () => (
    <div className="space-y-4">
      {state.patterns.length === 0 ? (
        <div className="text-center py-8">
          <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No patterns detected yet.</p>
          <p className="text-gray-400 text-sm mt-2">
            Patterns will emerge as you continue using the platform.
          </p>
        </div>
      ) : (
        state.patterns.map((pattern, index) => (
          <PatternCard
            key={index}
            pattern={pattern}
          />
        ))
      )}
    </div>
  );

  const renderSeasonalInsights = () => (
    <div className="space-y-4">
      {state.environmentalContext ? (
        <SeasonalContextCard context={state.environmentalContext} />
      ) : (
        <div className="text-center py-8">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No seasonal data available.</p>
        </div>
      )}
    </div>
  );

  if (state.loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-6"></div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="mb-4 p-4 border rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900">Relationship Insights</h2>
          </div>
          <select
            value={timeframe}
            onChange={(e) => {
              // This would trigger a re-load with new timeframe
              window.location.search = new URLSearchParams({ 
                ...Object.fromEntries(new URLSearchParams(window.location.search)),
                timeframe: e.target.value 
              }).toString();
            }}
            className="border rounded-md px-3 py-1 text-sm"
          >
            <option value="week">Past Week</option>
            <option value="month">Past Month</option>
            <option value="quarter">Past 3 Months</option>
            <option value="year">Past Year</option>
          </select>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4">
          {[
            { key: 'relationship', label: 'Relationships', icon: Heart },
            { key: 'weather', label: 'Weather', icon: Cloud },
            { key: 'patterns', label: 'Patterns', icon: Activity },
            { key: 'seasonal', label: 'Seasonal', icon: Calendar }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setState(prev => ({ ...prev, selectedTab: key as any }))}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                state.selectedTab === key
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {state.error && (
        <div className="p-4 bg-red-50 border-l-4 border-red-400">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-700">{state.error}</p>
              <button
                onClick={loadCorrelationData}
                className="text-red-600 hover:text-red-500 text-sm underline mt-1"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="p-6">
        {state.selectedTab === 'relationship' && renderRelationshipCorrelations()}
        {state.selectedTab === 'weather' && renderWeatherCorrelations()}
        {state.selectedTab === 'patterns' && renderPatterns()}
        {state.selectedTab === 'seasonal' && renderSeasonalInsights()}
      </div>
    </div>
  );
};

// Individual correlation card component
const CorrelationCard: React.FC<{
  correlation: InsightCorrelation;
  onSelect?: () => void;
}> = ({ correlation, onSelect }) => {
  const getCorrelationStrength = (strength: number) => {
    if (Math.abs(strength) >= 0.7) return 'strong';
    if (Math.abs(strength) >= 0.4) return 'moderate';
    return 'weak';
  };

  const getCorrelationColor = (strength: number) => {
    const level = getCorrelationStrength(strength);
    const isPositive = strength > 0;
    
    if (level === 'strong') {
      return isPositive ? 'text-green-700 bg-green-100 border-green-200' : 'text-red-700 bg-red-100 border-red-200';
    } else if (level === 'moderate') {
      return isPositive ? 'text-blue-700 bg-blue-100 border-blue-200' : 'text-orange-700 bg-orange-100 border-orange-200';
    }
    return 'text-gray-700 bg-gray-100 border-gray-200';
  };

  const strengthLevel = getCorrelationStrength(correlation.correlation_strength);
  const isPositive = correlation.correlation_strength > 0;

  return (
    <div 
      className={`border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow ${
        getCorrelationColor(correlation.correlation_strength)
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">
            {isPositive ? (
              <TrendingUp className="w-6 h-6 text-current" />
            ) : (
              <TrendingDown className="w-6 h-6 text-current" />
            )}
          </div>
          <div>
            <h3 className="font-medium text-current">
              {correlation.factor_1} ↔ {correlation.factor_2}
            </h3>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs font-medium px-2 py-1 rounded bg-white bg-opacity-50">
                {strengthLevel} correlation
              </span>
              <span className="text-xs opacity-75">
                {Math.abs(correlation.correlation_strength * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-current text-sm opacity-90 mb-3">
        {correlation.description}
      </p>

      {correlation.statistical_significance !== undefined && (
        <div className="text-xs opacity-75">
          Statistical significance: p = {correlation.statistical_significance.toFixed(3)}
        </div>
      )}
    </div>
  );
};

// Weather correlation card component
const WeatherCorrelationCard: React.FC<{
  correlation: WeatherCorrelation;
}> = ({ correlation }) => {
  const getWeatherIcon = (factor: string) => {
    const icons = {
      temperature: Sun,
      humidity: Cloud,
      pressure: Activity,
      precipitation: Cloud,
      season: Calendar
    };
    return icons[factor as keyof typeof icons] || Cloud;
  };

  const Icon = getWeatherIcon(correlation.weather_factor);

  return (
    <div className="border rounded-lg p-4 bg-blue-50 border-blue-200">
      <div className="flex items-start space-x-3 mb-3">
        <Icon className="w-5 h-5 text-blue-600 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium text-gray-900">
            {correlation.weather_factor.replace('_', ' ').toUpperCase()} & {correlation.relationship_metric}
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded font-medium">
              {(correlation.correlation_strength * 100).toFixed(1)}% correlation
            </span>
            <span className="text-xs text-gray-500">
              {correlation.sample_size} data points
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-700">
        {correlation.insights.map((insight, index) => (
          <div key={index} className="flex items-start space-x-2">
            <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <span>{insight}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 text-xs text-gray-500">
        Significance: p = {correlation.statistical_significance.toFixed(3)}
      </div>
    </div>
  );
};

// Pattern detection card component
const PatternCard: React.FC<{
  pattern: PatternDetection;
}> = ({ pattern }) => {
  const getTrendIcon = (trend: string) => {
    const icons = {
      improving: TrendingUp,
      declining: TrendingDown,
      stable: Activity,
      cyclical: Activity
    };
    return icons[trend as keyof typeof icons] || Activity;
  };

  const getTrendColor = (trend: string) => {
    const colors = {
      improving: 'text-green-600 bg-green-50 border-green-200',
      declining: 'text-red-600 bg-red-50 border-red-200',
      stable: 'text-blue-600 bg-blue-50 border-blue-200',
      cyclical: 'text-purple-600 bg-purple-50 border-purple-200'
    };
    return colors[trend as keyof typeof colors] || colors.stable;
  };

  const TrendIcon = getTrendIcon(pattern.trend_direction);

  return (
    <div className={`border rounded-lg p-4 ${getTrendColor(pattern.trend_direction)}`}>
      <div className="flex items-start space-x-3 mb-3">
        <TrendIcon className="w-5 h-5 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium text-current">
            {pattern.pattern_type.replace('_', ' ').toUpperCase()}
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-xs bg-white bg-opacity-50 px-2 py-1 rounded font-medium">
              {pattern.strength.toFixed(1)}% confidence
            </span>
            <span className="text-xs opacity-75">
              {pattern.frequency}
            </span>
          </div>
        </div>
      </div>

      <p className="text-current text-sm opacity-90 mb-3">
        {pattern.description}
      </p>

      {pattern.related_domains.length > 0 && (
        <div className="mb-3">
          <div className="text-xs font-medium mb-1 opacity-75">Related areas:</div>
          <div className="flex flex-wrap gap-1">
            {pattern.related_domains.map((domain, index) => (
              <span 
                key={index}
                className="text-xs bg-white bg-opacity-50 px-2 py-1 rounded"
              >
                {domain.replace('_', ' ')}
              </span>
            ))}
          </div>
        </div>
      )}

      {pattern.actionable_insights.length > 0 && (
        <div>
          <div className="text-xs font-medium mb-2 opacity-75">Actionable insights:</div>
          <div className="space-y-1">
            {pattern.actionable_insights.map((insight, index) => (
              <div key={index} className="flex items-start space-x-2">
                <Target className="w-3 h-3 mt-0.5 opacity-75 flex-shrink-0" />
                <span className="text-xs opacity-90">{insight}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Seasonal context card component
const SeasonalContextCard: React.FC<{
  context: EnvironmentalContext;
}> = ({ context }) => {
  const getSeasonIcon = (season: string) => {
    const icons = {
      spring: Sun,
      summer: Sun,
      autumn: Moon,
      winter: Moon
    };
    return icons[season as keyof typeof icons] || Calendar;
  };

  const SeasonIcon = getSeasonIcon(context.season);

  return (
    <div className="border rounded-lg p-4 bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200">
      <div className="flex items-start space-x-3 mb-4">
        <SeasonIcon className="w-6 h-6 text-orange-600" />
        <div>
          <h3 className="font-medium text-gray-900 capitalize">
            {context.season} Relationship Context
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Current environmental factors affecting your relationship
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Weather Conditions</h4>
          <div className="space-y-1 text-sm text-gray-600">
            <div>Temperature: {context.weather_data.temperature}°C</div>
            <div>Humidity: {context.weather_data.humidity}%</div>
            <div>Conditions: {context.weather_data.weather_type.replace('_', ' ')}</div>
          </div>
        </div>

        {context.lunar_phase && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Lunar Phase</h4>
            <div className="flex items-center space-x-2">
              <Moon className="w-4 h-4 text-indigo-500" />
              <span className="text-sm text-gray-600 capitalize">
                {context.lunar_phase.replace('_', ' ')}
              </span>
            </div>
          </div>
        )}
      </div>

      {context.holidays_events.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Upcoming Events</h4>
          <div className="flex flex-wrap gap-2">
            {context.holidays_events.map((event, index) => (
              <span 
                key={index}
                className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded"
              >
                {event}
              </span>
            ))}
          </div>
        </div>
      )}

      {context.couple_significant_dates.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Your Special Dates</h4>
          <div className="flex flex-wrap gap-2">
            {context.couple_significant_dates.map((date, index) => (
              <span 
                key={index}
                className="text-xs bg-pink-200 text-pink-800 px-2 py-1 rounded"
              >
                {date}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InsightCorrelationDisplay;