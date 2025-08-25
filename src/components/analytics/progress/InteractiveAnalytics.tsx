import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Download, Share2, Maximize2, Filter, Eye, EyeOff, RefreshCw, Search, X } from 'lucide-react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Progress } from '../../ui/progress';
import { MultiDimensionalProgressViz } from '../charts/MultiDimensionalProgressViz';
import { SpiritualGrowthVisualization } from '../charts/SpiritualGrowthVisualization';
import { BehavioralChangeTracking } from '../charts/BehavioralChangeTracking';
import { RelationshipHealthMonitor } from '../health/RelationshipHealthMonitor';

interface FilterOptions {
  domains: string[];
  metrics: string[];
  timeRange: string;
  showPredictions: boolean;
  showComparisons: boolean;
}

interface CustomAnalyticsView {
  id: string;
  name: string;
  description: string;
  configuration: {
    charts: {
      type: string;
      settings: Record<string, any>;
      position: { x: number; y: number; w: number; h: number };
    }[];
    filters: FilterOptions;
    layout: 'grid' | 'columns' | 'dashboard';
  };
  is_favorite: boolean;
}

interface InteractiveAnalyticsProps {
  userId?: string;
  coupleId?: string;
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  timeRange: string;
}

const availableChartTypes = [
  { id: 'progress', label: 'Progress Visualization', component: MultiDimensionalProgressViz },
  { id: 'spiritual', label: 'Spiritual Growth', component: SpiritualGrowthVisualization },
  { id: 'behavioral', label: 'Behavioral Tracking', component: BehavioralChangeTracking },
  { id: 'health', label: 'Health Monitor', component: RelationshipHealthMonitor }
];

const predefinedViews: CustomAnalyticsView[] = [
  {
    id: 'comprehensive',
    name: 'Comprehensive Overview',
    description: 'All major analytics in a unified dashboard',
    configuration: {
      charts: [
        { type: 'progress', settings: {}, position: { x: 0, y: 0, w: 6, h: 4 } },
        { type: 'health', settings: { compact: true }, position: { x: 6, y: 0, w: 6, h: 4 } },
        { type: 'spiritual', settings: {}, position: { x: 0, y: 4, w: 12, h: 4 } },
        { type: 'behavioral', settings: {}, position: { x: 0, y: 8, w: 12, h: 4 } }
      ],
      filters: { domains: [], metrics: ['progress', 'health_score'], timeRange: 'monthly', showPredictions: true, showComparisons: true },
      layout: 'grid'
    },
    is_favorite: true
  },
  {
    id: 'progress_focus',
    name: 'Progress Focus',
    description: 'Detailed progress tracking and behavioral analysis',
    configuration: {
      charts: [
        { type: 'progress', settings: { interactive: true }, position: { x: 0, y: 0, w: 12, h: 6 } },
        { type: 'behavioral', settings: {}, position: { x: 0, y: 6, w: 12, h: 6 } }
      ],
      filters: { domains: [], metrics: ['progress'], timeRange: 'weekly', showPredictions: true, showComparisons: true },
      layout: 'columns'
    },
    is_favorite: false
  },
  {
    id: 'spiritual_journey',
    name: 'Spiritual Journey',
    description: 'Focus on spiritual growth and multi-modal insights',
    configuration: {
      charts: [
        { type: 'spiritual', settings: { showMultiModal: true }, position: { x: 0, y: 0, w: 12, h: 8 } }
      ],
      filters: { domains: [], metrics: ['spiritual'], timeRange: 'monthly', showPredictions: false, showComparisons: false },
      layout: 'dashboard'
    },
    is_favorite: true
  }
];

export const InteractiveAnalytics: React.FC<InteractiveAnalyticsProps> = ({
  userId,
  coupleId,
  filters,
  onFiltersChange,
  timeRange
}) => {
  const [activeView, setActiveView] = useState<CustomAnalyticsView | null>(predefinedViews[0]);
  const [customViews, setCustomViews] = useState<CustomAnalyticsView[]>([]);
  const [isCreatingView, setIsCreatingView] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChart, setExpandedChart] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Chart visibility toggle
  const [chartVisibility, setChartVisibility] = useState<Record<string, boolean>>({
    progress: true,
    spiritual: true,
    behavioral: true,
    health: true
  });

  // Filter management
  const handleFilterChange = useCallback((key: keyof FilterOptions, value: any) => {
    const newFilters = { ...filters, [key]: value };
    onFiltersChange(newFilters);
  }, [filters, onFiltersChange]);

  // Toggle chart visibility
  const toggleChartVisibility = useCallback((chartId: string) => {
    setChartVisibility(prev => ({
      ...prev,
      [chartId]: !prev[chartId]
    }));
  }, []);

  // Export functionality
  const handleExport = async (format: 'json' | 'pdf' | 'png') => {
    setIsExporting(true);
    try {
      // Implementation would depend on the export format
      const exportData = {
        view: activeView,
        filters,
        timestamp: new Date().toISOString(),
        userId,
        coupleId
      };

      switch (format) {
        case 'json':
          const dataStr = JSON.stringify(exportData, null, 2);
          const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
          const exportFileDefaultName = `analytics-view-${Date.now()}.json`;
          const linkElement = document.createElement('a');
          linkElement.setAttribute('href', dataUri);
          linkElement.setAttribute('download', exportFileDefaultName);
          linkElement.click();
          break;
        
        case 'pdf':
          // PDF export implementation would go here
          console.log('PDF export not yet implemented');
          break;
        
        case 'png':
          // PNG export implementation would go here
          console.log('PNG export not yet implemented');
          break;
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Custom view creation
  const createCustomView = () => {
    const newView: CustomAnalyticsView = {
      id: `custom_${Date.now()}`,
      name: `Custom View ${customViews.length + 1}`,
      description: 'User-created custom analytics view',
      configuration: {
        charts: availableChartTypes
          .filter(chart => chartVisibility[chart.id])
          .map((chart, index) => ({
            type: chart.id,
            settings: {},
            position: { x: 0, y: index * 4, w: 12, h: 4 }
          })),
        filters,
        layout: 'grid'
      },
      is_favorite: false
    };

    setCustomViews(prev => [...prev, newView]);
    setActiveView(newView);
    setIsCreatingView(false);
  };

  // Filter available views based on search
  const filteredViews = useMemo(() => {
    const allViews = [...predefinedViews, ...customViews];
    if (!searchQuery) return allViews;
    
    return allViews.filter(view => 
      view.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      view.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [customViews, searchQuery]);

  // Render individual chart component
  const renderChart = (chartConfig: any, index: number) => {
    const chartType = availableChartTypes.find(c => c.id === chartConfig.type);
    if (!chartType || !chartVisibility[chartConfig.type]) return null;

    const ChartComponent = chartType.component;
    const isExpanded = expandedChart === `${chartConfig.type}_${index}`;

    return (
      <motion.div
        key={`${chartConfig.type}_${index}`}
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={`relative ${isExpanded ? 'fixed inset-0 z-50 bg-white p-4' : ''}`}
      >
        <Card className={`h-full ${isExpanded ? 'h-full overflow-auto' : ''}`}>
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-semibold">{chartType.label}</h3>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setExpandedChart(
                  isExpanded ? null : `${chartConfig.type}_${index}`
                )}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleChartVisibility(chartConfig.type)}
              >
                <EyeOff className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="p-4">
            <ChartComponent
              userId={userId}
              coupleId={coupleId}
              timeRange={timeRange}
              {...chartConfig.settings}
            />
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <Card>
        <div className="p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* View Selection */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-gray-500" />
                <Input
                  placeholder="Search analytics views..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="max-w-xs"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchQuery('')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2">
                {filteredViews.slice(0, 5).map((view) => (
                  <Button
                    key={view.id}
                    variant={activeView?.id === view.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveView(view)}
                    className="flex items-center gap-1"
                  >
                    {view.name}
                    {view.is_favorite && <span>⭐</span>}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreatingView(!isCreatingView)}
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Custom
                </Button>
              </div>
            </div>

            {/* Export and Actions */}
            <div className="flex items-center gap-2">
              <Select
                onValueChange={(format) => handleExport(format as any)}
                disabled={isExporting}
              >
                <SelectTrigger className="w-32">
                  <Download className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Export" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="json">JSON Data</SelectItem>
                  <SelectItem value="pdf">PDF Report</SelectItem>
                  <SelectItem value="png">PNG Image</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-1" />
                Share
              </Button>
              
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-1" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Custom View Creation Panel */}
      <AnimatePresence>
        {isCreatingView && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card>
              <div className="p-4">
                <h3 className="font-semibold mb-4">Create Custom View</h3>
                
                {/* Chart Selection */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Select Charts to Include:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {availableChartTypes.map((chart) => (
                        <Button
                          key={chart.id}
                          variant={chartVisibility[chart.id] ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleChartVisibility(chart.id)}
                          className="justify-start"
                        >
                          {chartVisibility[chart.id] ? <Eye className="h-4 w-4 mr-1" /> : <EyeOff className="h-4 w-4 mr-1" />}
                          {chart.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Filter Configuration */}
                  <div>
                    <h4 className="font-medium mb-2">Configure Filters:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">Time Range:</label>
                        <Select value={filters.timeRange} onValueChange={(value) => handleFilterChange('timeRange', value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center gap-4 pt-6">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.showPredictions}
                            onChange={(e) => handleFilterChange('showPredictions', e.target.checked)}
                          />
                          <span className="text-sm">Show Predictions</span>
                        </label>
                        
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={filters.showComparisons}
                            onChange={(e) => handleFilterChange('showComparisons', e.target.checked)}
                          />
                          <span className="text-sm">Show Comparisons</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button onClick={createCustomView}>
                      Create View
                    </Button>
                    <Button variant="outline" onClick={() => setIsCreatingView(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active View Display */}
      {activeView && (
        <div className="space-y-4">
          {/* View Info */}
          <Card>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    {activeView.name}
                    {activeView.is_favorite && <span>⭐</span>}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{activeView.description}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    {activeView.configuration.charts.length} charts
                  </Badge>
                  <Badge variant="outline">
                    {activeView.configuration.layout}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Charts Grid */}
          <div className={`grid gap-6 ${
            activeView.configuration.layout === 'grid' ? 'grid-cols-1 lg:grid-cols-2' :
            activeView.configuration.layout === 'columns' ? 'grid-cols-1' :
            'grid-cols-1 xl:grid-cols-3'
          }`}>
            <AnimatePresence>
              {activeView.configuration.charts.map((chartConfig, index) => 
                renderChart(chartConfig, index)
              )}
            </AnimatePresence>
          </div>

          {/* No charts message */}
          {activeView.configuration.charts.filter(c => chartVisibility[c.type]).length === 0 && (
            <Card>
              <div className="p-8 text-center text-gray-500">
                <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No Charts Selected</h3>
                <p className="text-sm">Enable some charts in the configuration panel to see analytics.</p>
                <Button 
                  className="mt-4" 
                  onClick={() => setIsCreatingView(true)}
                >
                  Configure View
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Loading overlay */}
      {isExporting && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <RefreshCw className="h-5 w-5 animate-spin" />
              <span>Exporting analytics...</span>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default InteractiveAnalytics;