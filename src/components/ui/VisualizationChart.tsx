import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ScatterChart, Scatter, ComposedChart
} from 'recharts';
import { useTheme } from '../../hooks/ui/useTheme';
import { InteractiveTooltip } from './InteractiveTooltip';

// Chart types
export type ChartType = 
  | 'line' | 'area' | 'bar' | 'pie' | 'radar' | 'scatter' | 'composed';

// Color schemes
export type ColorScheme = 
  | 'default' | 'relationship' | 'health' | 'progress' | 'emotional' | 'custom';

// Chart data interface
export interface ChartData {
  [key: string]: any;
}

// Chart series configuration
export interface ChartSeries {
  key: string;
  name: string;
  type?: 'line' | 'area' | 'bar';
  color?: string;
  strokeWidth?: number;
  fillOpacity?: number;
  stackId?: string;
  yAxisId?: string;
  hide?: boolean;
}

// Chart configuration
interface ChartConfig {
  type: ChartType;
  data: ChartData[];
  series: ChartSeries[];
  xAxisKey: string;
  colorScheme?: ColorScheme;
  customColors?: string[];
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  showAnimation?: boolean;
  aspectRatio?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
}

interface VisualizationChartProps extends ChartConfig {
  title?: string;
  subtitle?: string;
  height?: number;
  width?: number;
  loading?: boolean;
  error?: string | null;
  onDataPointClick?: (data: any, index: number) => void;
  onLegendClick?: (dataKey: string, value: any) => void;
  className?: string;
  interactive?: boolean;
  exportable?: boolean;
}

// Predefined color schemes
const colorSchemes: Record<ColorScheme, string[]> = {
  default: ['#4ecdc4', '#45b7d1', '#96ceb4', '#ffd93d', '#ff6b6b', '#a8e6cf'],
  relationship: ['#ff6b6b', '#ff8a80', '#ffab91', '#ffcc80', '#fff59d', '#f8bbd9'],
  health: ['#4caf50', '#66bb6a', '#81c784', '#a5d6a7', '#c8e6c9', '#e8f5e8'],
  progress: ['#2196f3', '#42a5f5', '#64b5f6', '#90caf9', '#bbdefb', '#e3f2fd'],
  emotional: ['#9c27b0', '#ab47bc', '#ba68c8', '#ce93d8', '#e1bee7', '#f3e5f5'],
  custom: []
};

// Custom tooltip component
const CustomTooltip: React.FC<any> = ({ active, payload, label, formatValue, formatLabel }) => {
  const { theme } = useTheme();
  
  if (!active || !payload || !payload.length) return null;
  
  return (
    <motion.div
      className={`chart-tooltip ${theme}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.15 }}
    >
      {label && (
        <div className="tooltip-label">
          {formatLabel ? formatLabel(label) : label}
        </div>
      )}
      <div className="tooltip-content">
        {payload.map((entry: any, index: number) => (
          <div key={index} className="tooltip-entry">
            <div 
              className="tooltip-indicator" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="tooltip-name">{entry.name}:</span>
            <span className="tooltip-value">
              {formatValue ? formatValue(entry.value, entry.name) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// Custom legend component
const CustomLegend: React.FC<any> = ({ payload, onLegendClick }) => {
  const { theme } = useTheme();
  
  return (
    <div className={`chart-legend ${theme}`}>
      {payload.map((entry: any, index: number) => (
        <motion.div
          key={index}
          className="legend-item"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onLegendClick?.(entry.dataKey, entry)}
        >
          <div 
            className="legend-indicator" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="legend-label">{entry.value}</span>
        </motion.div>
      ))}
    </div>
  );
};

// Animated chart wrapper
const AnimatedChart: React.FC<{ children: React.ReactNode; showAnimation: boolean }> = ({ 
  children, 
  showAnimation 
}) => {
  if (!showAnimation) return <>{children}</>;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
};

// Chart export functionality
const useChartExport = (chartRef: React.RefObject<HTMLDivElement>, title?: string) => {
  const exportAsPNG = useCallback(async () => {
    if (!chartRef.current) return;
    
    try {
      const canvas = await import('html2canvas');
      const canvasElement = await canvas.default(chartRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true
      });
      
      const link = document.createElement('a');
      link.download = `${title || 'chart'}-${Date.now()}.png`;
      link.href = canvasElement.toDataURL();
      link.click();
    } catch (error) {
      console.error('Failed to export chart:', error);
    }
  }, [chartRef, title]);
  
  const exportAsSVG = useCallback(() => {
    if (!chartRef.current) return;
    
    try {
      const svgElement = chartRef.current.querySelector('svg');
      if (!svgElement) return;
      
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgElement);
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      
      const link = document.createElement('a');
      link.download = `${title || 'chart'}-${Date.now()}.svg`;
      link.href = URL.createObjectURL(blob);
      link.click();
      
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('Failed to export SVG:', error);
    }
  }, [chartRef, title]);
  
  return { exportAsPNG, exportAsSVG };
};

// Main visualization chart component
export const VisualizationChart: React.FC<VisualizationChartProps> = ({
  type,
  data,
  series,
  xAxisKey,
  colorScheme = 'default',
  customColors,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  showAnimation = true,
  aspectRatio = 2,
  margin = { top: 20, right: 30, bottom: 20, left: 20 },
  title,
  subtitle,
  height = 400,
  width,
  loading = false,
  error = null,
  onDataPointClick,
  onLegendClick,
  className = '',
  interactive = true,
  exportable = false
}) => {
  const { theme } = useTheme();
  const chartRef = useRef<HTMLDivElement>(null);
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(new Set());
  const { exportAsPNG, exportAsSVG } = useChartExport(chartRef, title);
  
  // Get colors based on scheme
  const colors = useMemo(() => {
    if (customColors && customColors.length > 0) return customColors;
    return colorSchemes[colorScheme];
  }, [colorScheme, customColors]);
  
  // Filter visible series
  const visibleSeries = useMemo(() => {
    return series.filter(s => !s.hide && !hiddenSeries.has(s.key));
  }, [series, hiddenSeries]);
  
  // Handle legend click
  const handleLegendClick = useCallback((dataKey: string, value: any) => {
    if (interactive) {
      setHiddenSeries(prev => {
        const newSet = new Set(prev);
        if (newSet.has(dataKey)) {
          newSet.delete(dataKey);
        } else {
          newSet.add(dataKey);
        }
        return newSet;
      });
    }
    onLegendClick?.(dataKey, value);
  }, [interactive, onLegendClick]);
  
  // Format functions
  const formatValue = useCallback((value: any, name?: string) => {
    if (typeof value === 'number') {
      if (name?.toLowerCase().includes('percent') || name?.toLowerCase().includes('%')) {
        return `${value}%`;
      }
      return value.toLocaleString();
    }
    return value;
  }, []);
  
  const formatLabel = useCallback((label: string) => {
    if (label instanceof Date) {
      return label.toLocaleDateString();
    }
    return label;
  }, []);
  
  // Render different chart types
  const renderChart = () => {
    const commonProps = {
      data,
      margin,
      onMouseDown: onDataPointClick ? (data: any, index: number) => onDataPointClick(data, index) : undefined
    };
    
    switch (type) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" opacity={0.3} />}
            <XAxis 
              dataKey={xAxisKey} 
              tickFormatter={formatLabel}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tickFormatter={formatValue}
            />
            {showTooltip && (
              <Tooltip 
                content={<CustomTooltip formatValue={formatValue} formatLabel={formatLabel} />}
              />
            )}
            {showLegend && (
              <Legend content={<CustomLegend onLegendClick={handleLegendClick} />} />
            )}
            {visibleSeries.map((s, index) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                stroke={s.color || colors[index % colors.length]}
                strokeWidth={s.strokeWidth || 2}
                dot={interactive ? { r: 4 } : false}
                activeDot={interactive ? { r: 6 } : false}
                animationDuration={showAnimation ? 750 : 0}
              />
            ))}
          </LineChart>
        );
      
      case 'area':
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" opacity={0.3} />}
            <XAxis dataKey={xAxisKey} tickFormatter={formatLabel} />
            <YAxis tickFormatter={formatValue} />
            {showTooltip && (
              <Tooltip 
                content={<CustomTooltip formatValue={formatValue} formatLabel={formatLabel} />}
              />
            )}
            {showLegend && (
              <Legend content={<CustomLegend onLegendClick={handleLegendClick} />} />
            )}
            {visibleSeries.map((s, index) => (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                stackId={s.stackId}
                stroke={s.color || colors[index % colors.length]}
                fill={s.color || colors[index % colors.length]}
                fillOpacity={s.fillOpacity || 0.6}
                animationDuration={showAnimation ? 750 : 0}
              />
            ))}
          </AreaChart>
        );
      
      case 'bar':
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" opacity={0.3} />}
            <XAxis dataKey={xAxisKey} tickFormatter={formatLabel} />
            <YAxis tickFormatter={formatValue} />
            {showTooltip && (
              <Tooltip 
                content={<CustomTooltip formatValue={formatValue} formatLabel={formatLabel} />}
              />
            )}
            {showLegend && (
              <Legend content={<CustomLegend onLegendClick={handleLegendClick} />} />
            )}
            {visibleSeries.map((s, index) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                fill={s.color || colors[index % colors.length]}
                stackId={s.stackId}
                animationDuration={showAnimation ? 750 : 0}
              />
            ))}
          </BarChart>
        );
      
      case 'pie':
        const pieData = data.map((item, index) => ({
          ...item,
          fill: colors[index % colors.length]
        }));
        
        return (
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey={series[0]?.key}
              animationDuration={showAnimation ? 750 : 0}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            {showTooltip && (
              <Tooltip 
                content={<CustomTooltip formatValue={formatValue} />}
              />
            )}
            {showLegend && <Legend />}
          </PieChart>
        );
      
      case 'radar':
        return (
          <RadarChart {...commonProps}>
            <PolarGrid />
            <PolarAngleAxis dataKey={xAxisKey} />
            <PolarRadiusAxis />
            {showTooltip && (
              <Tooltip 
                content={<CustomTooltip formatValue={formatValue} />}
              />
            )}
            {showLegend && (
              <Legend content={<CustomLegend onLegendClick={handleLegendClick} />} />
            )}
            {visibleSeries.map((s, index) => (
              <Radar
                key={s.key}
                name={s.name}
                dataKey={s.key}
                stroke={s.color || colors[index % colors.length]}
                fill={s.color || colors[index % colors.length]}
                fillOpacity={s.fillOpacity || 0.3}
                animationDuration={showAnimation ? 750 : 0}
              />
            ))}
          </RadarChart>
        );
      
      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            {showGrid && <CartesianGrid />}
            <XAxis dataKey={xAxisKey} type="number" />
            <YAxis dataKey={series[0]?.key} type="number" />
            {showTooltip && (
              <Tooltip 
                content={<CustomTooltip formatValue={formatValue} />}
              />
            )}
            {showLegend && (
              <Legend content={<CustomLegend onLegendClick={handleLegendClick} />} />
            )}
            {visibleSeries.map((s, index) => (
              <Scatter
                key={s.key}
                name={s.name}
                data={data}
                fill={s.color || colors[index % colors.length]}
                animationDuration={showAnimation ? 750 : 0}
              />
            ))}
          </ScatterChart>
        );
      
      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" opacity={0.3} />}
            <XAxis dataKey={xAxisKey} tickFormatter={formatLabel} />
            <YAxis tickFormatter={formatValue} />
            {showTooltip && (
              <Tooltip 
                content={<CustomTooltip formatValue={formatValue} formatLabel={formatLabel} />}
              />
            )}
            {showLegend && (
              <Legend content={<CustomLegend onLegendClick={handleLegendClick} />} />
            )}
            {visibleSeries.map((s, index) => {
              const color = s.color || colors[index % colors.length];
              
              switch (s.type || 'line') {
                case 'area':
                  return (
                    <Area
                      key={s.key}
                      type="monotone"
                      dataKey={s.key}
                      fill={color}
                      fillOpacity={s.fillOpacity || 0.6}
                      animationDuration={showAnimation ? 750 : 0}
                    />
                  );
                case 'bar':
                  return (
                    <Bar
                      key={s.key}
                      dataKey={s.key}
                      fill={color}
                      animationDuration={showAnimation ? 750 : 0}
                    />
                  );
                case 'line':
                default:
                  return (
                    <Line
                      key={s.key}
                      type="monotone"
                      dataKey={s.key}
                      stroke={color}
                      strokeWidth={s.strokeWidth || 2}
                      dot={false}
                      animationDuration={showAnimation ? 750 : 0}
                    />
                  );
              }
            })}
          </ComposedChart>
        );
      
      default:
        return <div>Unsupported chart type</div>;
    }
  };
  
  if (loading) {
    return (
      <div className={`chart-loading ${theme} ${className}`} style={{ height }}>
        <div className="loading-spinner">Loading chart...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className={`chart-error ${theme} ${className}`} style={{ height }}>
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
        </div>
      </div>
    );
  }
  
  return (
    <div 
      ref={chartRef}
      className={`visualization-chart ${theme} ${className}`}
      style={{ width, height }}
    >
      {(title || subtitle || exportable) && (
        <div className="chart-header">
          <div className="chart-titles">
            {title && <h3 className="chart-title">{title}</h3>}
            {subtitle && <p className="chart-subtitle">{subtitle}</p>}
          </div>
          
          {exportable && (
            <div className="chart-actions">
              <InteractiveTooltip content="Export as PNG">
                <button className="export-btn" onClick={exportAsPNG}>
                  📷
                </button>
              </InteractiveTooltip>
              <InteractiveTooltip content="Export as SVG">
                <button className="export-btn" onClick={exportAsSVG}>
                  📄
                </button>
              </InteractiveTooltip>
            </div>
          )}
        </div>
      )}
      
      <div className="chart-container">
        <AnimatedChart showAnimation={showAnimation}>
          <ResponsiveContainer width="100%" height="100%" aspect={aspectRatio}>
            {renderChart()}
          </ResponsiveContainer>
        </AnimatedChart>
      </div>
    </div>
  );
};

export default VisualizationChart;