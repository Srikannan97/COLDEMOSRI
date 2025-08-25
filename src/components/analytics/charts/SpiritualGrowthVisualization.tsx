import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';
import { Line, Radar, PolarArea, Doughnut } from 'react-chartjs-2';
import * as d3 from 'd3';
import { Sparkles, Eye, Calendar, TrendingUp, Compass, Star, Moon, Sun } from 'lucide-react';
import { Card } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Progress } from '../../ui/progress';

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface SpiritualInsight {
  id: string;
  type: 'palmistry' | 'astrology' | 'numerology' | 'handwriting';
  score: number;
  confidence: number;
  insights: string[];
  timestamp: string;
  growth_indicators: {
    self_awareness: number;
    emotional_intelligence: number;
    spiritual_connection: number;
    intuition: number;
    compassion: number;
    mindfulness: number;
  };
}

interface MultiModalAnalysis {
  palmistry_score?: number;
  astrology_compatibility?: number;
  numerology_harmony?: number;
  handwriting_insights?: number;
  combined_spiritual_score: number;
  growth_trajectory: 'ascending' | 'stable' | 'fluctuating';
  spiritual_themes: string[];
}

interface SpiritualGrowthVisualizationProps {
  userId?: string;
  coupleId?: string;
  timeRange: string;
  showMultiModal?: boolean;
}

const spiritualDimensions = [
  'self_awareness',
  'emotional_intelligence', 
  'spiritual_connection',
  'intuition',
  'compassion',
  'mindfulness'
];

const dimensionLabels = {
  self_awareness: 'Self Awareness',
  emotional_intelligence: 'Emotional Intelligence',
  spiritual_connection: 'Spiritual Connection',
  intuition: 'Intuition',
  compassion: 'Compassion',
  mindfulness: 'Mindfulness'
};

const insightTypeIcons = {
  palmistry: '🤲',
  astrology: '⭐',
  numerology: '🔢',
  handwriting: '✍️'
};

const insightTypeColors = {
  palmistry: '#8B5CF6',
  astrology: '#06B6D4', 
  numerology: '#10B981',
  handwriting: '#F59E0B'
};

export const SpiritualGrowthVisualization: React.FC<SpiritualGrowthVisualizationProps> = ({
  userId,
  coupleId,
  timeRange,
  showMultiModal = true
}) => {
  const [spiritualData, setSpiritualData] = useState<SpiritualInsight[]>([]);
  const [multiModalData, setMultiModalData] = useState<MultiModalAnalysis | null>(null);
  const [activeView, setActiveView] = useState<'timeline' | 'dimensions' | 'multimodal' | 'insights'>('timeline');
  const [selectedInsightType, setSelectedInsightType] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const chakraVisualizationRef = useRef<SVGSVGElement>(null);

  // Generate mock spiritual data
  useEffect(() => {
    const generateMockSpiritualData = () => {
      const data: SpiritualInsight[] = [];
      const timePoints = timeRange === 'weekly' ? 7 : timeRange === 'monthly' ? 30 : 90;
      const insightTypes = ['palmistry', 'astrology', 'numerology', 'handwriting'] as const;
      
      for (let i = 0; i < timePoints; i++) {
        const type = insightTypes[Math.floor(Math.random() * insightTypes.length)];
        const baseGrowth = 60 + (i / timePoints) * 25; // Progressive growth
        
        data.push({
          id: `insight_${i}`,
          type,
          score: Math.min(100, baseGrowth + Math.random() * 15),
          confidence: 0.7 + Math.random() * 0.3,
          insights: [
            'Increased emotional awareness',
            'Growing spiritual connection',
            'Enhanced intuitive abilities',
            'Deeper self-understanding'
          ],
          timestamp: new Date(Date.now() - (timePoints - i) * 24 * 60 * 60 * 1000).toISOString(),
          growth_indicators: {
            self_awareness: Math.min(100, baseGrowth + Math.random() * 20),
            emotional_intelligence: Math.min(100, baseGrowth + Math.random() * 15),
            spiritual_connection: Math.min(100, baseGrowth + Math.random() * 25),
            intuition: Math.min(100, baseGrowth + Math.random() * 18),
            compassion: Math.min(100, baseGrowth + Math.random() * 22),
            mindfulness: Math.min(100, baseGrowth + Math.random() * 20)
          }
        });
      }

      setSpiritualData(data);

      // Generate multi-modal analysis
      const avgScores = data.reduce((acc, insight) => {
        if (!acc[insight.type]) acc[insight.type] = [];
        acc[insight.type].push(insight.score);
        return acc;
      }, {} as Record<string, number[]>);

      const multiModal: MultiModalAnalysis = {
        palmistry_score: avgScores.palmistry ? avgScores.palmistry.reduce((a, b) => a + b) / avgScores.palmistry.length : undefined,
        astrology_compatibility: avgScores.astrology ? avgScores.astrology.reduce((a, b) => a + b) / avgScores.astrology.length : undefined,
        numerology_harmony: avgScores.numerology ? avgScores.numerology.reduce((a, b) => a + b) / avgScores.numerology.length : undefined,
        handwriting_insights: avgScores.handwriting ? avgScores.handwriting.reduce((a, b) => a + b) / avgScores.handwriting.length : undefined,
        combined_spiritual_score: data.reduce((sum, d) => sum + d.score, 0) / data.length,
        growth_trajectory: 'ascending',
        spiritual_themes: [
          'Emotional Integration',
          'Spiritual Awakening', 
          'Intuitive Development',
          'Compassionate Growth'
        ]
      };

      setMultiModalData(multiModal);
      setIsLoading(false);
    };

    generateMockSpiritualData();
  }, [timeRange]);

  // Create chakra visualization with D3
  const renderChakraVisualization = () => {
    if (!chakraVisualizationRef.current || !spiritualData.length) return;

    const svg = d3.select(chakraVisualizationRef.current);
    svg.selectAll("*").remove();

    const width = 400;
    const height = 600;
    const centerX = width / 2;

    // Chakra data with positions
    const chakras = [
      { name: 'Crown', color: '#8B5CF6', y: 50, energy: Math.random() * 100 },
      { name: 'Third Eye', color: '#6366F1', y: 120, energy: Math.random() * 100 },
      { name: 'Throat', color: '#06B6D4', y: 190, energy: Math.random() * 100 },
      { name: 'Heart', color: '#10B981', y: 260, energy: Math.random() * 100 },
      { name: 'Solar Plexus', color: '#F59E0B', y: 330, energy: Math.random() * 100 },
      { name: 'Sacral', color: '#EA580C', y: 400, energy: Math.random() * 100 },
      { name: 'Root', color: '#DC2626', y: 470, energy: Math.random() * 100 }
    ];

    // Draw chakras
    chakras.forEach((chakra, index) => {
      const radius = 20 + (chakra.energy / 100) * 15;
      
      // Outer glow
      svg.append('circle')
        .attr('cx', centerX)
        .attr('cy', chakra.y)
        .attr('r', radius + 10)
        .attr('fill', chakra.color)
        .attr('opacity', 0.2)
        .attr('filter', 'blur(5px)');

      // Main chakra circle
      svg.append('circle')
        .attr('cx', centerX)
        .attr('cy', chakra.y)
        .attr('r', radius)
        .attr('fill', chakra.color)
        .attr('opacity', 0.8)
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .style('cursor', 'pointer')
        .on('mouseover', function() {
          d3.select(this).transition().duration(200).attr('r', radius + 5);
        })
        .on('mouseout', function() {
          d3.select(this).transition().duration(200).attr('r', radius);
        });

      // Chakra label
      svg.append('text')
        .attr('x', centerX + 50)
        .attr('y', chakra.y + 5)
        .attr('fill', '#4B5563')
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .text(`${chakra.name} (${chakra.energy.toFixed(0)}%)`);

      // Energy flow line
      if (index < chakras.length - 1) {
        svg.append('line')
          .attr('x1', centerX)
          .attr('y1', chakra.y + radius)
          .attr('x2', centerX)
          .attr('y2', chakras[index + 1].y - 20 - (chakras[index + 1].energy / 100) * 15)
          .attr('stroke', '#D1D5DB')
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '5,5')
          .attr('opacity', 0.6);
      }
    });

    // Add central energy flow
    svg.append('line')
      .attr('x1', centerX)
      .attr('y1', 30)
      .attr('x2', centerX)
      .attr('y2', 490)
      .attr('stroke', 'url(#energyGradient)')
      .attr('stroke-width', 4)
      .attr('opacity', 0.3);

    // Define gradient
    const defs = svg.append('defs');
    const gradient = defs.append('linearGradient')
      .attr('id', 'energyGradient')
      .attr('x1', '0%')
      .attr('x2', '0%')
      .attr('y1', '0%')
      .attr('y2', '100%');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#8B5CF6')
      .attr('stop-opacity', 1);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#DC2626')
      .attr('stop-opacity', 1);
  };

  useEffect(() => {
    if (activeView === 'multimodal') {
      renderChakraVisualization();
    }
  }, [activeView, spiritualData]);

  // Chart data for different visualizations
  const timelineData = useMemo(() => {
    if (!spiritualData.length) return null;

    const dates = [...new Set(spiritualData.map(d => 
      new Date(d.timestamp).toLocaleDateString()
    ))].sort();

    return {
      labels: dates,
      datasets: Object.keys(insightTypeColors).map(type => ({
        label: type.charAt(0).toUpperCase() + type.slice(1),
        data: dates.map(date => {
          const insights = spiritualData.filter(d => 
            d.type === type && new Date(d.timestamp).toLocaleDateString() === date
          );
          return insights.length > 0 ? insights.reduce((sum, i) => sum + i.score, 0) / insights.length : null;
        }),
        borderColor: insightTypeColors[type as keyof typeof insightTypeColors],
        backgroundColor: insightTypeColors[type as keyof typeof insightTypeColors] + '20',
        borderWidth: 3,
        tension: 0.4,
        pointRadius: 6,
        pointBorderWidth: 2,
        pointBorderColor: '#fff'
      }))
    };
  }, [spiritualData]);

  const dimensionsData = useMemo(() => {
    if (!spiritualData.length) return null;

    // Get latest growth indicators
    const latestInsight = spiritualData
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

    return {
      labels: spiritualDimensions.map(d => dimensionLabels[d as keyof typeof dimensionLabels]),
      datasets: [{
        label: 'Spiritual Growth Dimensions',
        data: spiritualDimensions.map(dim => 
          latestInsight?.growth_indicators[dim as keyof typeof latestInsight.growth_indicators] || 0
        ),
        backgroundColor: [
          '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5A8C'
        ].map(color => color + '40'),
        borderColor: [
          '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5A8C'
        ],
        borderWidth: 2
      }]
    };
  }, [spiritualData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500 flex items-center gap-2">
          <Sparkles className="h-5 w-5 animate-spin" />
          Loading spiritual insights...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with spiritual score */}
      <Card className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Sparkles className="h-6 w-6" />
                Spiritual Growth Journey
              </h2>
              <p className="opacity-90">Multi-dimensional spiritual insights and growth tracking</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">
                {multiModalData?.combined_spiritual_score.toFixed(0) || '0'}%
              </div>
              <div className="text-sm opacity-80">Overall Spiritual Score</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Navigation tabs */}
      <Tabs value={activeView} onValueChange={(value) => setActiveView(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="timeline" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Timeline
          </TabsTrigger>
          <TabsTrigger value="dimensions" className="flex items-center gap-2">
            <Compass className="h-4 w-4" />
            Dimensions
          </TabsTrigger>
          <TabsTrigger value="multimodal" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Multi-Modal
          </TabsTrigger>
          <TabsTrigger value="insights" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Insights
          </TabsTrigger>
        </TabsList>

        {/* Timeline View */}
        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Spiritual Growth Timeline</h3>
              {timelineData ? (
                <div className="h-80">
                  <Line 
                    data={timelineData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top' as const
                        },
                        tooltip: {
                          callbacks: {
                            title: function(context) {
                              return `Date: ${context[0].label}`;
                            },
                            afterBody: function() {
                              return 'Spiritual growth across different insight modalities';
                            }
                          }
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          max: 100,
                          title: {
                            display: true,
                            text: 'Growth Score'
                          }
                        }
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="h-80 flex items-center justify-center text-gray-500">
                  No timeline data available
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Dimensions View */}
        <TabsContent value="dimensions" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Growth Dimensions Radar</h3>
                {dimensionsData ? (
                  <div className="h-80">
                    <Radar
                      data={dimensionsData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            display: false
                          }
                        },
                        scales: {
                          r: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                              stepSize: 20
                            }
                          }
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="h-80 flex items-center justify-center text-gray-500">
                    No dimensions data available
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Dimension Breakdown</h3>
                <div className="space-y-4">
                  {spiritualDimensions.map((dim, index) => {
                    const latestInsight = spiritualData
                      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
                    const score = latestInsight?.growth_indicators[dim as keyof typeof latestInsight.growth_indicators] || 0;
                    
                    return (
                      <div key={dim} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">
                            {dimensionLabels[dim as keyof typeof dimensionLabels]}
                          </span>
                          <span className="text-sm text-gray-600">{score.toFixed(0)}%</span>
                        </div>
                        <Progress value={score} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Multi-Modal View */}
        <TabsContent value="multimodal" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Insight Modalities
                </h3>
                {multiModalData && (
                  <div className="space-y-4">
                    {Object.entries(insightTypeColors).map(([type, color]) => {
                      const score = multiModalData[`${type}_score` as keyof MultiModalAnalysis] as number;
                      const icon = insightTypeIcons[type as keyof typeof insightTypeIcons];
                      
                      return score ? (
                        <div key={type} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{icon}</span>
                            <div>
                              <div className="font-medium capitalize">{type}</div>
                              <div className="text-sm text-gray-600">{score.toFixed(1)}% confidence</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold" style={{ color }}>
                              {score.toFixed(0)}%
                            </div>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Energy Centers</h3>
                <div className="flex justify-center">
                  <svg
                    ref={chakraVisualizationRef}
                    width="400"
                    height="600"
                    viewBox="0 0 400 600"
                    className="max-w-full h-auto"
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Spiritual Themes */}
          {multiModalData?.spiritual_themes && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Key Spiritual Themes</h3>
                <div className="flex flex-wrap gap-2">
                  {multiModalData.spiritual_themes.map((theme, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </TabsContent>

        {/* Insights View */}
        <TabsContent value="insights" className="space-y-4">
          {/* Filter by insight type */}
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedInsightType === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedInsightType(null)}
            >
              All Insights
            </Button>
            {Object.entries(insightTypeIcons).map(([type, icon]) => (
              <Button
                key={type}
                variant={selectedInsightType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedInsightType(type)}
              >
                <span className="mr-2">{icon}</span>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            ))}
          </div>

          {/* Insights list */}
          <div className="grid gap-4">
            {spiritualData
              .filter(insight => 
                selectedInsightType === null || insight.type === selectedInsightType
              )
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
              .slice(0, 10)
              .map((insight) => (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {insightTypeIcons[insight.type]}
                          </span>
                          <div>
                            <h4 className="font-medium capitalize">{insight.type} Insight</h4>
                            <p className="text-sm text-gray-600">
                              {new Date(insight.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold" style={{ 
                            color: insightTypeColors[insight.type] 
                          }}>
                            {insight.score.toFixed(0)}%
                          </div>
                          <div className="text-xs text-gray-500">
                            Confidence: {(insight.confidence * 100).toFixed(0)}%
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {insight.insights.slice(0, 2).map((insightText, index) => (
                          <p key={index} className="text-sm text-gray-700">
                            • {insightText}
                          </p>
                        ))}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SpiritualGrowthVisualization;