import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  Filler
} from 'chart.js';
import { Line, Doughnut, Radar, Polar } from 'react-chartjs-2';
import { Heart, AlertTriangle, TrendingUp, TrendingDown, Shield, Activity, Users, Brain } from 'lucide-react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Progress } from '../../ui/progress';
import { Alert, AlertDescription } from '../../ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  Filler
);

interface HealthMetric {
  domain: string;
  current_score: number;
  trend: 'improving' | 'stable' | 'declining';
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  contributing_factors: string[];
  recommendations: string[];
}

interface RiskFactor {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  probability: number;
  impact: number;
  description: string;
  mitigation_strategies: string[];
  is_trending: boolean;
}

interface HealthPrediction {
  timeframe: '1_month' | '3_months' | '6_months' | '1_year';
  predicted_score: number;
  confidence_level: number;
  key_factors: string[];
  improvement_scenarios: {
    optimistic: number;
    realistic: number;
    pessimistic: number;
  };
}

interface RelationshipHealthData {
  overall_health_score: number;
  health_metrics: HealthMetric[];
  risk_factors: RiskFactor[];
  health_predictions: HealthPrediction[];
  peer_comparison?: {
    percentile: number;
    similar_couples_avg: number;
  };
  last_updated: string;
}

interface RelationshipHealthMonitorProps {
  coupleId?: string;
  timeRange: string;
  compact?: boolean;
  showTrends?: boolean;
  showPredictive?: boolean;
  showRiskFactors?: boolean;
}

const healthDomains = {
  communication: { label: 'Communication', color: '#8B5CF6', icon: '💬' },
  trust: { label: 'Trust', color: '#06B6D4', icon: '🤝' },
  intimacy: { label: 'Intimacy', color: '#EC4899', icon: '💕' },
  conflict_resolution: { label: 'Conflict Resolution', color: '#F59E0B', icon: '⚖️' },
  shared_values: { label: 'Shared Values', color: '#10B981', icon: '🎯' },
  emotional_support: { label: 'Emotional Support', color: '#6366F1', icon: '🤗' },
  future_planning: { label: 'Future Planning', color: '#8B5A8C', icon: '🔮' },
  physical_intimacy: { label: 'Physical Intimacy', color: '#DC2626', icon: '❤️' }
};

const riskSeverityColors = {
  low: '#10B981',
  medium: '#F59E0B', 
  high: '#EF4444',
  critical: '#7C2D12'
};

export const RelationshipHealthMonitor: React.FC<RelationshipHealthMonitorProps> = ({
  coupleId,
  timeRange,
  compact = false,
  showTrends = true,
  showPredictive = true,
  showRiskFactors = true
}) => {
  const [healthData, setHealthData] = useState<RelationshipHealthData | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'risks' | 'predictions'>('overview');
  const [isLoading, setIsLoading] = useState(true);

  // Generate mock health data
  useEffect(() => {
    const generateMockHealthData = (): RelationshipHealthData => {
      const healthMetrics: HealthMetric[] = Object.entries(healthDomains).map(([domain, config]) => {
        const currentScore = 60 + Math.random() * 35;
        const riskLevel = currentScore > 85 ? 'low' : currentScore > 70 ? 'medium' : currentScore > 55 ? 'high' : 'critical';
        
        return {
          domain,
          current_score: Math.round(currentScore * 10) / 10,
          trend: Math.random() > 0.6 ? 'improving' : Math.random() > 0.3 ? 'stable' : 'declining',
          risk_level: riskLevel,
          contributing_factors: [
            'Recent positive interactions',
            'Consistent communication patterns',
            'Shared goal achievement'
          ],
          recommendations: [
            'Continue current positive practices',
            'Consider deepening emotional connection',
            'Schedule regular check-ins'
          ]
        };
      });

      const riskFactors: RiskFactor[] = [
        {
          id: 'communication_gap',
          name: 'Communication Gap',
          severity: 'medium',
          probability: 0.35,
          impact: 7,
          description: 'Decreasing frequency of meaningful conversations',
          mitigation_strategies: [
            'Schedule daily check-ins',
            'Practice active listening',
            'Use structured communication techniques'
          ],
          is_trending: true
        },
        {
          id: 'stress_external',
          name: 'External Stress Factors',
          severity: 'high',
          probability: 0.6,
          impact: 8,
          description: 'Work and family pressures affecting relationship',
          mitigation_strategies: [
            'Stress management techniques',
            'Boundary setting',
            'Professional counseling support'
          ],
          is_trending: false
        },
        {
          id: 'intimacy_decline',
          name: 'Physical Intimacy Concerns',
          severity: 'medium',
          probability: 0.28,
          impact: 6,
          description: 'Gradual decrease in physical affection and intimacy',
          mitigation_strategies: [
            'Open discussion about needs',
            'Schedule quality time',
            'Consider couples therapy'
          ],
          is_trending: true
        }
      ];

      const healthPredictions: HealthPrediction[] = [
        {
          timeframe: '1_month',
          predicted_score: 78.5,
          confidence_level: 0.85,
          key_factors: ['Communication improvements', 'Stress reduction'],
          improvement_scenarios: {
            optimistic: 85,
            realistic: 78,
            pessimistic: 72
          }
        },
        {
          timeframe: '3_months',
          predicted_score: 82.3,
          confidence_level: 0.72,
          key_factors: ['Sustained positive behaviors', 'External stress management'],
          improvement_scenarios: {
            optimistic: 90,
            realistic: 82,
            pessimistic: 75
          }
        }
      ];

      return {
        overall_health_score: healthMetrics.reduce((sum, m) => sum + m.current_score, 0) / healthMetrics.length,
        health_metrics: healthMetrics,
        risk_factors: riskFactors,
        health_predictions: healthPredictions,
        peer_comparison: {
          percentile: 72,
          similar_couples_avg: 74.2
        },
        last_updated: new Date().toISOString()
      };
    };

    setTimeout(() => {
      setHealthData(generateMockHealthData());
      setIsLoading(false);
    }, 1000);
  }, [coupleId, timeRange]);

  // Health score visualization data
  const healthScoreData = useMemo(() => {
    if (!healthData) return null;

    const score = healthData.overall_health_score;
    const remaining = 100 - score;

    return {
      labels: ['Health Score', 'Remaining'],
      datasets: [{
        data: [score, remaining],
        backgroundColor: [
          score > 80 ? '#10B981' : score > 60 ? '#F59E0B' : '#EF4444',
          '#E5E7EB'
        ],
        borderWidth: 0,
        cutout: '70%'
      }]
    };
  }, [healthData]);

  // Domain radar chart data
  const domainRadarData = useMemo(() => {
    if (!healthData) return null;

    return {
      labels: healthData.health_metrics.map(m => healthDomains[m.domain as keyof typeof healthDomains]?.label || m.domain),
      datasets: [{
        label: 'Current Health',
        data: healthData.health_metrics.map(m => m.current_score),
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        borderColor: '#8B5CF6',
        borderWidth: 2,
        pointBackgroundColor: '#8B5CF6',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6
      }]
    };
  }, [healthData]);

  // Risk factors severity distribution
  const riskDistributionData = useMemo(() => {
    if (!healthData) return null;

    const severityCounts = healthData.risk_factors.reduce((acc, risk) => {
      acc[risk.severity] = (acc[risk.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      labels: Object.keys(severityCounts).map(s => s.charAt(0).toUpperCase() + s.slice(1)),
      datasets: [{
        data: Object.values(severityCounts),
        backgroundColor: Object.keys(severityCounts).map(severity => 
          riskSeverityColors[severity as keyof typeof riskSeverityColors] + '80'
        ),
        borderColor: Object.keys(severityCounts).map(severity => 
          riskSeverityColors[severity as keyof typeof riskSeverityColors]
        ),
        borderWidth: 2
      }]
    };
  }, [healthData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500 flex items-center gap-2">
          <Heart className="h-5 w-5 animate-pulse text-red-500" />
          Analyzing relationship health...
        </div>
      </div>
    );
  }

  if (!healthData) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Unable to load health data
      </div>
    );
  }

  if (compact) {
    return (
      <div className="space-y-4">
        {/* Compact health score display */}
        <div className="flex items-center justify-center">
          <div className="relative w-32 h-32">
            {healthScoreData && <Doughnut data={healthScoreData} options={{ plugins: { legend: { display: false } } }} />}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">
                  {healthData.overall_health_score.toFixed(0)}
                </div>
                <div className="text-xs text-gray-600">Health Score</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick metrics */}
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center p-2 bg-green-50 rounded">
            <div className="text-sm font-medium text-green-800">
              {healthData.health_metrics.filter(m => m.trend === 'improving').length}
            </div>
            <div className="text-xs text-green-600">Improving</div>
          </div>
          <div className="text-center p-2 bg-red-50 rounded">
            <div className="text-sm font-medium text-red-800">
              {healthData.risk_factors.filter(r => r.severity === 'high' || r.severity === 'critical').length}
            </div>
            <div className="text-xs text-red-600">High Risks</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Health Score Header */}
      <Card className="bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <Heart className="h-6 w-6" />
                Relationship Health Monitor
              </h2>
              <p className="opacity-90">Real-time relationship health tracking and predictive insights</p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">
                {healthData.overall_health_score.toFixed(0)}%
              </div>
              <div className="text-sm opacity-80">Overall Health Score</div>
              {healthData.peer_comparison && (
                <div className="text-xs opacity-70 mt-1">
                  {healthData.peer_comparison.percentile}th percentile
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Critical alerts */}
      {healthData.risk_factors.some(r => r.severity === 'critical') && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-500" />
          <AlertDescription className="text-red-800">
            <strong>Critical Risk Alert:</strong> Immediate attention needed for relationship stability.
            <div className="mt-2">
              {healthData.risk_factors
                .filter(r => r.severity === 'critical')
                .map(r => (
                  <div key={r.id} className="text-sm">
                    • {r.description}
                  </div>
                ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Main content tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Overview
          </TabsTrigger>
          {showTrends && (
            <TabsTrigger value="trends" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Trends
            </TabsTrigger>
          )}
          {showRiskFactors && (
            <TabsTrigger value="risks" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Risk Factors
            </TabsTrigger>
          )}
          {showPredictive && (
            <TabsTrigger value="predictions" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Predictions
            </TabsTrigger>
          )}
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Health score breakdown */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Health Score Breakdown</h3>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-48 h-48">
                    {healthScoreData && (
                      <Doughnut 
                        data={healthScoreData}
                        options={{
                          plugins: {
                            legend: { display: false }
                          }
                        }}
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-gray-800">
                          {healthData.overall_health_score.toFixed(0)}
                        </div>
                        <div className="text-sm text-gray-600">Health Score</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {healthData.peer_comparison && (
                  <div className="text-center text-sm text-gray-600">
                    You're in the <strong>{healthData.peer_comparison.percentile}th percentile</strong><br/>
                    Average for similar couples: {healthData.peer_comparison.similar_couples_avg.toFixed(1)}
                  </div>
                )}
              </div>
            </Card>

            {/* Domain radar */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Health by Domain</h3>
                <div className="h-64">
                  {domainRadarData && (
                    <Radar
                      data={domainRadarData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false }
                        },
                        scales: {
                          r: {
                            beginAtZero: true,
                            max: 100,
                            ticks: { stepSize: 20 }
                          }
                        }
                      }}
                    />
                  )}
                </div>
              </div>
            </Card>
          </div>

          {/* Domain details */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {healthData.health_metrics.map((metric) => {
              const domain = healthDomains[metric.domain as keyof typeof healthDomains];
              return (
                <Card key={metric.domain} className="p-4 cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => setSelectedDomain(selectedDomain === metric.domain ? null : metric.domain)}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span>{domain?.icon}</span>
                      <h4 className="font-medium text-sm">{domain?.label}</h4>
                    </div>
                    <Badge 
                      variant={metric.trend === 'improving' ? 'default' : 
                              metric.trend === 'declining' ? 'destructive' : 'secondary'}
                      className="text-xs"
                    >
                      {metric.trend === 'improving' && <TrendingUp className="h-3 w-3 mr-1" />}
                      {metric.trend === 'declining' && <TrendingDown className="h-3 w-3 mr-1" />}
                      {metric.trend}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Score</span>
                      <span className="font-medium">{metric.current_score.toFixed(1)}</span>
                    </div>
                    <Progress value={metric.current_score} className="h-2" />
                    <Badge 
                      variant={
                        metric.risk_level === 'low' ? 'default' :
                        metric.risk_level === 'medium' ? 'secondary' :
                        metric.risk_level === 'high' ? 'destructive' : 'destructive'
                      }
                      className="text-xs"
                    >
                      {metric.risk_level} risk
                    </Badge>
                  </div>

                  <AnimatePresence>
                    {selectedDomain === metric.domain && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 pt-3 border-t space-y-2"
                      >
                        <div>
                          <h5 className="text-xs font-medium text-gray-700 mb-1">Contributing Factors:</h5>
                          {metric.contributing_factors.slice(0, 2).map((factor, idx) => (
                            <p key={idx} className="text-xs text-gray-600">• {factor}</p>
                          ))}
                        </div>
                        <div>
                          <h5 className="text-xs font-medium text-gray-700 mb-1">Recommendations:</h5>
                          {metric.recommendations.slice(0, 2).map((rec, idx) => (
                            <p key={idx} className="text-xs text-green-700">• {rec}</p>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Risk Factors Tab */}
        {showRiskFactors && (
          <TabsContent value="risks" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Risk distribution */}
              <Card>
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Risk Distribution</h3>
                  <div className="h-48">
                    {riskDistributionData && (
                      <Doughnut 
                        data={riskDistributionData}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              position: 'bottom' as const
                            }
                          }
                        }}
                      />
                    )}
                  </div>
                </div>
              </Card>

              {/* Risk factors list */}
              <Card className="lg:col-span-2">
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Active Risk Factors</h3>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {healthData.risk_factors
                      .sort((a, b) => {
                        const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
                        return severityOrder[b.severity] - severityOrder[a.severity];
                      })
                      .map((risk) => (
                        <div key={risk.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h4 className="font-medium flex items-center gap-2">
                                {risk.name}
                                {risk.is_trending && (
                                  <Badge variant="destructive" className="text-xs">
                                    Trending
                                  </Badge>
                                )}
                              </h4>
                              <p className="text-sm text-gray-600 mt-1">{risk.description}</p>
                            </div>
                            <div className="text-right">
                              <Badge 
                                variant={
                                  risk.severity === 'critical' ? 'destructive' :
                                  risk.severity === 'high' ? 'destructive' :
                                  risk.severity === 'medium' ? 'secondary' : 'outline'
                                }
                              >
                                {risk.severity}
                              </Badge>
                              <div className="text-xs text-gray-500 mt-1">
                                {(risk.probability * 100).toFixed(0)}% probability
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mt-3">
                            <div>
                              <h5 className="text-xs font-medium text-gray-700 mb-1">Impact Level:</h5>
                              <Progress value={risk.impact * 10} className="h-2" />
                            </div>
                            <div>
                              <h5 className="text-xs font-medium text-gray-700 mb-1">Probability:</h5>
                              <Progress value={risk.probability * 100} className="h-2" />
                            </div>
                          </div>

                          <div className="mt-3">
                            <h5 className="text-xs font-medium text-gray-700 mb-2">Mitigation Strategies:</h5>
                            <div className="space-y-1">
                              {risk.mitigation_strategies.slice(0, 3).map((strategy, idx) => (
                                <p key={idx} className="text-xs text-green-700">• {strategy}</p>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        )}

        {/* Predictions Tab */}
        {showPredictive && (
          <TabsContent value="predictions" className="space-y-6">
            <div className="grid gap-6">
              {healthData.health_predictions.map((prediction, index) => (
                <Card key={index}>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">
                        {prediction.timeframe.replace('_', ' ').charAt(0).toUpperCase() + 
                         prediction.timeframe.replace('_', ' ').slice(1)} Prediction
                      </h3>
                      <Badge variant="outline">
                        {(prediction.confidence_level * 100).toFixed(0)}% confidence
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <h4 className="font-medium mb-2">Predicted Health Score</h4>
                        <div className="text-3xl font-bold text-blue-600 mb-2">
                          {prediction.predicted_score.toFixed(1)}%
                        </div>
                        <Progress value={prediction.predicted_score} className="h-2" />
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Scenario Range</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-green-600">Optimistic:</span>
                            <span className="font-medium">{prediction.improvement_scenarios.optimistic}%</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-blue-600">Realistic:</span>
                            <span className="font-medium">{prediction.improvement_scenarios.realistic}%</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-red-600">Pessimistic:</span>
                            <span className="font-medium">{prediction.improvement_scenarios.pessimistic}%</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Key Factors</h4>
                        <div className="space-y-1">
                          {prediction.key_factors.map((factor, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs mr-1 mb-1">
                              {factor}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default RelationshipHealthMonitor;