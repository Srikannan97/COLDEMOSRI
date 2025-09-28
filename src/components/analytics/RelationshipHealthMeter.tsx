import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { HealthScore } from '../../types/analytics';
import { useChartExport } from '../../hooks/useAnalyticsData';
import { useTheme } from '../../hooks/useTheme';
import { getThemeAwareColors } from '../../lib/charts/theme-config';

interface RelationshipHealthMeterProps {
  healthScore: HealthScore;
  className?: string;
  showExportButton?: boolean;
  size?: number;
  showDetails?: boolean;
  animated?: boolean;
}

export const RelationshipHealthMeter: React.FC<RelationshipHealthMeterProps> = ({
  healthScore,
  className = '',
  showExportButton = true,
  size = 300,
  showDetails = true,
  animated = true
}) => {
  const { isDarkMode } = useTheme();
  const themeColors = getThemeAwareColors(isDarkMode);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { exportChart } = useChartExport();
  const [animationComplete, setAnimationComplete] = useState(false);

  const categoryColors = {
    communication: themeColors[0],
    emotional: themeColors[1],
    physical: themeColors[2],
    spiritual: themeColors[3],
    financial: themeColors[4],
    social: themeColors[5],
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 60) return '#F59E0B'; // Amber
    if (score >= 40) return '#EF4444'; // Red
    return '#DC2626'; // Dark Red
  };

  const getHealthStatus = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Needs Attention';
    return 'Critical';
  };

  const getTrendIcon = (trend: 'improving' | 'stable' | 'declining') => {
    switch (trend) {
      case 'improving': return '↗️';
      case 'declining': return '↘️';
      default: return '→';
    }
  };

  const getTrendColor = (trend: 'improving' | 'stable' | 'declining') => {
    switch (trend) {
      case 'improving': return 'text-green-600';
      case 'declining': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = 20;
    const radius = (size - margin * 2) / 2;
    const centerX = size / 2;
    const centerY = size / 2;

    // Main health meter (outer circle)
    const mainArc = d3.arc()
      .innerRadius(radius * 0.7)
      .outerRadius(radius * 0.9)
      .startAngle(-Math.PI / 2)
      .cornerRadius(5);

    // Background arc
    svg.append('path')
      .datum({ endAngle: Math.PI / 2 })
      .style('fill', isDarkMode ? '#374151' : '#E5E7EB')
      .attr('d', mainArc as any)
      .attr('transform', `translate(${centerX}, ${centerY})`);

    // Main score arc
    const mainScoreArc = svg.append('path')
      .datum({ endAngle: -Math.PI / 2 })
      .style('fill', getHealthColor(healthScore.overall))
      .attr('d', mainArc as any)
      .attr('transform', `translate(${centerX}, ${centerY})`);

    // Category rings
    const categories = Object.entries(healthScore.categories);
    const ringWidth = radius * 0.15;
    const startRadius = radius * 0.4;

    categories.forEach(([category, score], index) => {
      const innerRadius = startRadius - (index * ringWidth / categories.length);
      const outerRadius = innerRadius + ringWidth / categories.length - 2;

      const categoryArc = d3.arc()
        .innerRadius(innerRadius)
        .outerRadius(outerRadius)
        .startAngle(-Math.PI / 2)
        .cornerRadius(2);

      // Background
      svg.append('path')
        .datum({ endAngle: Math.PI / 2 })
        .style('fill', '#F3F4F6')
        .attr('d', categoryArc as any)
        .attr('transform', `translate(${centerX}, ${centerY})`);

      // Score arc
      const scoreArc = svg.append('path')
        .datum({ endAngle: -Math.PI / 2 })
        .style('fill', categoryColors[category as keyof typeof categoryColors])
        .attr('d', categoryArc as any)
        .attr('transform', `translate(${centerX}, ${centerY})`)
        .on('mouseover', function(event) {
          // Tooltip
          const tooltip = svg.append('g')
            .attr('class', 'tooltip')
            .attr('transform', `translate(${centerX + radius * 0.3}, ${centerY - radius * 0.3})`);

          tooltip.append('rect')
            .attr('width', 120)
            .attr('height', 40)
            .attr('rx', 4)
            .attr('fill', 'rgba(0, 0, 0, 0.8)')
            .attr('x', -60)
            .attr('y', -20);

          tooltip.append('text')
            .attr('text-anchor', 'middle')
            .attr('fill', 'white')
            .attr('font-size', '12px')
            .attr('y', -5)
            .text(category.charAt(0).toUpperCase() + category.slice(1));

          tooltip.append('text')
            .attr('text-anchor', 'middle')
            .attr('fill', 'white')
            .attr('font-size', '14px')
            .attr('font-weight', 'bold')
            .attr('y', 10)
            .text(`${score.toFixed(1)}%`);
        })
        .on('mouseout', function() {
          svg.selectAll('.tooltip').remove();
        });

      if (animated) {
        const targetAngle = -Math.PI / 2 + (score / 100) * Math.PI;
        scoreArc
          .transition()
          .duration(1500)
          .delay(index * 200)
          .attrTween('d', function() {
            const interpolate = d3.interpolate(-Math.PI / 2, targetAngle);
            return function(t: number) {
              return categoryArc({ ...{ endAngle: interpolate(t) } } as any) || '';
            };
          });
      } else {
        const targetAngle = -Math.PI / 2 + (score / 100) * Math.PI;
        scoreArc.datum({ endAngle: targetAngle }).attr('d', categoryArc as any);
      }
    });

    // Animate main arc
    if (animated) {
      const targetAngle = -Math.PI / 2 + (healthScore.overall / 100) * Math.PI;
      mainScoreArc
        .transition()
        .duration(2000)
        .attrTween('d', function() {
          const interpolate = d3.interpolate(-Math.PI / 2, targetAngle);
          return function(t: number) {
            return mainArc({ ...{ endAngle: interpolate(t) } } as any) || '';
          };
        })
        .on('end', () => setAnimationComplete(true));
    } else {
      const targetAngle = -Math.PI / 2 + (healthScore.overall / 100) * Math.PI;
      mainScoreArc.datum({ endAngle: targetAngle }).attr('d', mainArc as any);
      setAnimationComplete(true);
    }

    // Center text
    const centerText = svg.append('g')
      .attr('transform', `translate(${centerX}, ${centerY})`);

    centerText.append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', '32px')
      .attr('font-weight', 'bold')
      .attr('fill', getHealthColor(healthScore.overall))
      .attr('dy', '-0.2em')
      .text(animated ? '0' : healthScore.overall.toFixed(0));

    centerText.append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', '14px')
      .attr('fill', '#6B7280')
      .attr('dy', '1.2em')
      .text('Overall Health');

    // Animate center text
    if (animated) {
      centerText.select('text:first-child')
        .transition()
        .duration(2000)
        .tween('text', function() {
          const interpolate = d3.interpolate(0, healthScore.overall);
          return function(t: number) {
            d3.select(this).text(interpolate(t).toFixed(0));
          };
        });
    }

  }, [healthScore, size, animated]);

  const handleExport = async () => {
    if (containerRef.current) {
      try {
        await exportChart(containerRef.current, {
          format: 'png',
          filename: `relationship-health-meter-${new Date().toISOString().split('T')[0]}`,
          quality: 0.95
        });
      } catch (error) {
        console.error('Export failed:', error);
      }
    }
  };

  return (
    <div ref={containerRef} className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            Relationship Health Meter
          </h3>
          <div className="flex items-center space-x-2 mt-1">
            <p className="text-sm text-gray-600">
              Status: <span className={`font-medium ${
                healthScore.overall >= 80 ? 'text-green-600' :
                healthScore.overall >= 60 ? 'text-amber-600' :
                healthScore.overall >= 40 ? 'text-red-600' : 'text-red-700'
              }`}>
                {getHealthStatus(healthScore.overall)}
              </span>
            </p>
            <span className={`text-sm ${getTrendColor(healthScore.trend)}`}>
              {getTrendIcon(healthScore.trend)}
            </span>
          </div>
        </div>
        {showExportButton && (
          <button
            onClick={handleExport}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            aria-label="Export health meter as PNG"
          >
            Export Meter
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-center space-y-6 lg:space-y-0 lg:space-x-8">
        {/* Health Meter Visualization */}
        <div className="flex-shrink-0">
          <svg
            ref={svgRef}
            width={size}
            height={size}
            className="drop-shadow-sm"
          />
        </div>

        {/* Category Details */}
        {showDetails && (
          <div className="flex-1 max-w-md">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Category Breakdown</h4>
            <div className="space-y-3">
              {Object.entries(healthScore.categories).map(([category, score]) => (
                <div key={category} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: categoryColors[category as keyof typeof categoryColors] }}
                    />
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {category}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${score}%`,
                          backgroundColor: categoryColors[category as keyof typeof categoryColors]
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-10 text-right">
                      {score.toFixed(0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Health Recommendations */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h5 className="font-medium text-blue-800 mb-2">Health Insights</h5>
              <div className="space-y-1 text-sm text-blue-700">
                {healthScore.overall >= 80 && (
                  <p>• Excellent relationship health! Keep maintaining your strong connection.</p>
                )}
                {healthScore.overall >= 60 && healthScore.overall < 80 && (
                  <p>• Good relationship health with room for improvement in some areas.</p>
                )}
                {healthScore.overall >= 40 && healthScore.overall < 60 && (
                  <p>• Some areas need attention. Focus on communication and trust building.</p>
                )}
                {healthScore.overall < 40 && (
                  <p>• Critical areas need immediate attention. Consider professional guidance.</p>
                )}
                
                {Object.entries(healthScore.categories)
                  .filter(([, score]) => score < 50)
                  .slice(0, 2)
                  .map(([category]) => (
                    <p key={category}>• Focus on improving {category} for better overall health.</p>
                  ))}
              </div>
            </div>

            {/* Last Updated */}
            <div className="mt-4 text-xs text-gray-500">
              Last updated: {healthScore.lastCalculated.toLocaleDateString()} at{' '}
              {healthScore.lastCalculated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RelationshipHealthMeter;