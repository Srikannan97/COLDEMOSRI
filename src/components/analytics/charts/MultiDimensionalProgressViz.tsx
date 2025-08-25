import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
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
  RadialLinearScale,
  Filler
} from 'chart.js';
import { Line, Bar, Radar, Doughnut } from 'react-chartjs-2';
import * as d3 from 'd3';
import { TrendingUp, TrendingDown, Minus, Eye, EyeOff, Settings, Maximize2 } from 'lucide-react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  Filler
);

interface ProgressDataPoint {
  domain: string;
  score: number;
  timestamp: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  milestone?: boolean;
}

interface MultiDimensionalProgressVizProps {
  domains: string[];
  timeRange: string;
  userId?: string;
  coupleId?: string;
  showPredictions?: boolean;
  showComparisons?: boolean;
  interactive?: boolean;
}

interface VisualizationConfig {
  type: 'radar' | 'line' | 'bar' | 'heatmap' | 'timeline';
  showTrends: boolean;
  showMilestones: boolean;
  showPredictions: boolean;
  colorScheme: 'default' | 'warm' | 'cool' | 'vibrant';
}

const domainLabels: Record<string, string> = {
  communication: 'Communication',
  trust: 'Trust',
  conflict: 'Conflict Resolution',
  intimacy: 'Intimacy',
  time: 'Time Management',
  money: 'Financial Harmony',
  family: 'Family Dynamics',
  responsibility: 'Responsibility',
  repair: 'Relationship Repair',
  wellbeing: 'Wellbeing',
  sexual_intimacy: 'Sexual Intimacy',
  affection: 'Affection',
  power_equity: 'Power & Equity',
  boundaries: 'Boundaries',
  digital_life: 'Digital Life',
  parenting: 'Parenting',
  household: 'Household Management',
  culture_spirituality: 'Culture & Spirituality',
  mental_health: 'Mental Health',
  substance_use: 'Substance Use',
  safety: 'Safety',
  commitment: 'Commitment'
};

export const MultiDimensionalProgressViz: React.FC<MultiDimensionalProgressVizProps> = ({
  domains,
  timeRange,
  userId,
  coupleId,
  showPredictions = true,
  showComparisons = true,
  interactive = false
}) => {
  const [config, setConfig] = useState<VisualizationConfig>({
    type: 'radar',
    showTrends: true,
    showMilestones: true,
    showPredictions,
    colorScheme: 'default'
  });
  
  const [progressData, setProgressData] = useState<ProgressDataPoint[]>([]);
  const [selectedDomains, setSelectedDomains] = useState<string[]>(domains);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredDomain, setHoveredDomain] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Color schemes
  const colorSchemes = {
    default: [
      '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444',
      '#8B5A8C', '#0891B2', '#059669', '#D97706', '#DC2626'
    ],
    warm: [
      '#DC2626', '#EA580C', '#D97706', '#CA8A04', '#65A30D',
      '#16A34A', '#059669', '#0D9488', '#0891B2', '#0284C7'
    ],
    cool: [
      '#0284C7', '#0891B2', '#0D9488', '#059669', '#16A34A',
      '#65A30D', '#CA8A04', '#D97706', '#EA580C', '#DC2626'
    ],
    vibrant: [
      '#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF',
      '#06FFA5', '#FF4081', '#00BCD4', '#4CAF50', '#FFC107'
    ]
  };

  // Generate mock data - replace with actual API call
  useEffect(() => {
    const generateMockData = () => {
      const data: ProgressDataPoint[] = [];
      const timePoints = timeRange === 'weekly' ? 7 : timeRange === 'monthly' ? 30 : 90;
      
      selectedDomains.forEach((domain, domainIndex) => {
        for (let i = 0; i < timePoints; i++) {
          const baseScore = 65 + Math.random() * 25;
          const trendFactor = Math.sin((i / timePoints) * Math.PI * 2) * 10;
          const score = Math.max(0, Math.min(100, baseScore + trendFactor));
          
          const previousScore = i > 0 ? data.find(d => 
            d.domain === domain && 
            d.timestamp === new Date(Date.now() - (timePoints - i + 1) * 24 * 60 * 60 * 1000).toISOString()
          )?.score : score;
          
          const change = previousScore ? score - previousScore : 0;
          
          data.push({
            domain,
            score: Math.round(score * 10) / 10,
            timestamp: new Date(Date.now() - (timePoints - i) * 24 * 60 * 60 * 1000).toISOString(),
            trend: change > 2 ? 'up' : change < -2 ? 'down' : 'stable',
            change: Math.round(change * 10) / 10,
            milestone: Math.random() > 0.9 && score > 80
          });
        }
      });
      
      setProgressData(data);
      setIsLoading(false);
    };

    generateMockData();
  }, [selectedDomains, timeRange]);

  // Prepare chart data based on visualization type
  const chartData = useMemo(() => {
    if (!progressData.length) return null;

    const currentData = progressData.filter((d, index, arr) => 
      arr.findIndex(item => item.domain === d.domain) === index ||
      index >= arr.length - selectedDomains.length
    );

    const colors = colorSchemes[config.colorScheme];

    switch (config.type) {
      case 'radar':
        return {
          labels: selectedDomains.map(d => domainLabels[d] || d),
          datasets: [
            {
              label: 'Current Progress',
              data: selectedDomains.map(domain => {
                const latestPoint = progressData
                  .filter(d => d.domain === domain)
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
                return latestPoint?.score || 0;
              }),
              backgroundColor: colors[0] + '20',
              borderColor: colors[0],
              borderWidth: 2,
              pointBackgroundColor: colors[0],
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 6,
            },
            ...(showComparisons ? [{
              label: 'Previous Period',
              data: selectedDomains.map(domain => {
                const points = progressData.filter(d => d.domain === domain);
                const midPoint = Math.floor(points.length / 2);
                return points[midPoint]?.score || 0;
              }),
              backgroundColor: colors[1] + '20',
              borderColor: colors[1],
              borderWidth: 2,
              borderDash: [5, 5],
              pointBackgroundColor: colors[1],
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 4,
            }] : [])
          ]
        };

      case 'line':
        const timeLabels = [...new Set(progressData.map(d => 
          new Date(d.timestamp).toLocaleDateString()
        ))].sort();

        return {
          labels: timeLabels,
          datasets: selectedDomains.map((domain, index) => ({
            label: domainLabels[domain] || domain,
            data: timeLabels.map(date => {
              const point = progressData.find(d => 
                d.domain === domain && 
                new Date(d.timestamp).toLocaleDateString() === date
              );
              return point?.score || null;
            }),
            borderColor: colors[index % colors.length],
            backgroundColor: colors[index % colors.length] + '20',
            borderWidth: 2,
            pointBackgroundColor: colors[index % colors.length],
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 4,
            tension: 0.4,
            fill: false
          }))
        };

      case 'bar':
        return {
          labels: selectedDomains.map(d => domainLabels[d] || d),
          datasets: [
            {
              label: 'Progress Score',
              data: selectedDomains.map(domain => {
                const latestPoint = progressData
                  .filter(d => d.domain === domain)
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
                return latestPoint?.score || 0;
              }),
              backgroundColor: selectedDomains.map((_, index) => colors[index % colors.length] + '80'),
              borderColor: selectedDomains.map((_, index) => colors[index % colors.length]),
              borderWidth: 2,
              borderRadius: 8,
            }
          ]
        };

      default:
        return null;
    }
  }, [progressData, selectedDomains, config, showComparisons]);

  // D3 Heatmap visualization
  const renderHeatmap = () => {
    if (!svgRef.current || !progressData.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const margin = { top: 50, right: 150, bottom: 100, left: 150 };
    const width = 800 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Prepare data for heatmap
    const dates = [...new Set(progressData.map(d => d.timestamp.split('T')[0]))].sort();
    const domains = [...new Set(progressData.map(d => d.domain))];

    const xScale = d3.scaleBand()
      .domain(dates)
      .range([0, width])
      .padding(0.05);

    const yScale = d3.scaleBand()
      .domain(domains)
      .range([0, height])
      .padding(0.05);

    const colorScale = d3.scaleSequential(d3.interpolateViridis)
      .domain([0, 100]);

    // Draw heatmap cells
    g.selectAll('.cell')
      .data(progressData)
      .enter()
      .append('rect')
      .attr('class', 'cell')
      .attr('x', d => xScale(d.timestamp.split('T')[0]) || 0)
      .attr('y', d => yScale(d.domain) || 0)
      .attr('width', xScale.bandwidth())
      .attr('height', yScale.bandwidth())
      .attr('fill', d => colorScale(d.score))
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .on('mouseover', function(event, d) {
        setHoveredDomain(d.domain);
        // Add tooltip
        const tooltip = d3.select('body').append('div')
          .attr('class', 'tooltip')
          .style('opacity', 0)
          .style('position', 'absolute')
          .style('background', 'rgba(0,0,0,0.8)')
          .style('color', 'white')
          .style('padding', '8px')
          .style('border-radius', '4px')
          .style('font-size', '12px');

        tooltip.transition().duration(200).style('opacity', .9);
        tooltip.html(`${domainLabels[d.domain] || d.domain}<br/>Score: ${d.score}<br/>Date: ${new Date(d.timestamp).toLocaleDateString()}`)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 28) + 'px');
      })
      .on('mouseout', function() {
        setHoveredDomain(null);
        d3.selectAll('.tooltip').remove();
      });

    // Add axes
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('text-anchor', 'end')
      .attr('dx', '-.8em')
      .attr('dy', '.15em')
      .attr('transform', 'rotate(-45)');

    g.append('g')
      .call(d3.axisLeft(yScale));
  };

  useEffect(() => {
    if (config.type === 'heatmap') {
      renderHeatmap();
    }
  }, [config.type, progressData, selectedDomains]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `Progress Tracking - ${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)} View`
      },
      tooltip: {
        callbacks: {
          afterLabel: function(context: any) {
            const domain = selectedDomains[context.dataIndex];
            const latestPoint = progressData
              .filter(d => d.domain === domain)
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
            
            if (latestPoint) {
              const trendIcon = latestPoint.trend === 'up' ? '↗️' : 
                              latestPoint.trend === 'down' ? '↘️' : '➡️';
              return `Trend: ${trendIcon} ${latestPoint.change > 0 ? '+' : ''}${latestPoint.change.toFixed(1)}`;
            }
            return '';
          }
        }
      }
    },
    scales: config.type === 'radar' ? {} : {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(0,0,0,0.1)'
        }
      },
      x: {
        grid: {
          color: 'rgba(0,0,0,0.05)'
        }
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500">Loading progress data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      {interactive && (
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            <Select value={config.type} onValueChange={(value) => 
              setConfig(prev => ({ ...prev, type: value as any }))
            }>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="radar">Radar Chart</SelectItem>
                <SelectItem value="line">Line Chart</SelectItem>
                <SelectItem value="bar">Bar Chart</SelectItem>
                <SelectItem value="heatmap">Heatmap</SelectItem>
              </SelectContent>
            </Select>

            <Select value={config.colorScheme} onValueChange={(value) =>
              setConfig(prev => ({ ...prev, colorScheme: value as any }))
            }>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="warm">Warm</SelectItem>
                <SelectItem value="cool">Cool</SelectItem>
                <SelectItem value="vibrant">Vibrant</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              variant={config.showTrends ? "default" : "outline"}
              size="sm"
              onClick={() => setConfig(prev => ({ ...prev, showTrends: !prev.showTrends }))}
            >
              <TrendingUp className="h-4 w-4 mr-1" />
              Trends
            </Button>
            <Button
              variant={config.showMilestones ? "default" : "outline"}
              size="sm"
              onClick={() => setConfig(prev => ({ ...prev, showMilestones: !prev.showMilestones }))}
            >
              🎯 Milestones
            </Button>
          </div>
        </div>
      )}

      {/* Domain Selection */}
      <div className="flex flex-wrap gap-2">
        {domains.map(domain => {
          const isSelected = selectedDomains.includes(domain);
          const latestPoint = progressData
            .filter(d => d.domain === domain)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

          return (
            <Badge
              key={domain}
              variant={isSelected ? "default" : "outline"}
              className={`cursor-pointer transition-all hover:scale-105 ${
                isSelected ? 'bg-purple-600 hover:bg-purple-700' : ''
              }`}
              onClick={() => {
                setSelectedDomains(prev => 
                  isSelected 
                    ? prev.filter(d => d !== domain)
                    : [...prev, domain]
                );
              }}
            >
              {domainLabels[domain] || domain}
              {isSelected && latestPoint && (
                <span className="ml-2 flex items-center">
                  {latestPoint.trend === 'up' && <TrendingUp className="h-3 w-3" />}
                  {latestPoint.trend === 'down' && <TrendingDown className="h-3 w-3" />}
                  {latestPoint.trend === 'stable' && <Minus className="h-3 w-3" />}
                </span>
              )}
            </Badge>
          );
        })}
      </div>

      {/* Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-lg border p-6"
      >
        {config.type === 'heatmap' ? (
          <div className="w-full overflow-x-auto">
            <svg
              ref={svgRef}
              width="800"
              height="500"
              className="w-full h-auto"
            />
          </div>
        ) : chartData ? (
          <div className="h-96 w-full">
            {config.type === 'radar' && <Radar data={chartData} options={chartOptions} />}
            {config.type === 'line' && <Line data={chartData} options={chartOptions} />}
            {config.type === 'bar' && <Bar data={chartData} options={chartOptions} />}
          </div>
        ) : (
          <div className="h-96 flex items-center justify-center text-gray-500">
            No data available for selected domains
          </div>
        )}
      </motion.div>

      {/* Statistics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <h4 className="font-semibold text-sm text-gray-600 mb-2">Average Progress</h4>
          <div className="text-2xl font-bold text-green-600">
            {selectedDomains.length > 0 ? 
              Math.round(selectedDomains.reduce((sum, domain) => {
                const latestPoint = progressData
                  .filter(d => d.domain === domain)
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
                return sum + (latestPoint?.score || 0);
              }, 0) / selectedDomains.length) : 0}%
          </div>
        </Card>

        <Card className="p-4">
          <h4 className="font-semibold text-sm text-gray-600 mb-2">Trending Up</h4>
          <div className="text-2xl font-bold text-blue-600">
            {progressData.filter(d => 
              selectedDomains.includes(d.domain) && d.trend === 'up'
            ).length}
          </div>
        </Card>

        <Card className="p-4">
          <h4 className="font-semibold text-sm text-gray-600 mb-2">Milestones Reached</h4>
          <div className="text-2xl font-bold text-purple-600">
            {progressData.filter(d => 
              selectedDomains.includes(d.domain) && d.milestone
            ).length}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MultiDimensionalProgressViz;