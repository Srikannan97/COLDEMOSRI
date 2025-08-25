/**
 * Peer Comparison Dashboard
 * 
 * Provides anonymous benchmarking and peer comparison with privacy protection
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Target,
  Star,
  AlertCircle,
  BarChart3,
  Zap,
  Clock,
  Trophy,
  Heart,
  Brain,
  MessageCircle
} from 'lucide-react';
import { UserMetrics, BenchmarkGroup, ComparisonResult } from '../../lib/benchmarking/statistical-engine';
import { OutcomePrediction } from '../../lib/benchmarking/predictive-models';

interface PeerComparisonDashboardProps {
  userMetrics: UserMetrics;
  comparisonResult: ComparisonResult;
  prediction?: OutcomePrediction;
  onRefreshData: () => void;
  privacyLevel: 'full' | 'moderate' | 'minimal';
}

const PeerComparisonDashboard: React.FC<PeerComparisonDashboardProps> = ({
  userMetrics,
  comparisonResult,
  prediction,
  onRefreshData,
  privacyLevel
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showDetails, setShowDetails] = useState(false);

  const { peerGroup, userRanking, improvements, strengths, motivationalInsights } = comparisonResult;

  const getPercentileColor = (percentile: number) => {
    if (percentile >= 75) return 'text-green-600 bg-green-50';
    if (percentile >= 50) return 'text-blue-600 bg-blue-50';
    if (percentile >= 25) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getPercentileIcon = (percentile: number) => {
    if (percentile >= 75) return <TrendingUp className="w-4 h-4" />;
    if (percentile >= 50) return <Target className="w-4 h-4" />;
    return <TrendingDown className="w-4 h-4" />;
  };

  const getStrengthBadge = (level: string) => {
    const colors = {
      exceptional: 'bg-purple-100 text-purple-800',
      high: 'bg-green-100 text-green-800',
      above_average: 'bg-blue-100 text-blue-800'
    };
    return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Privacy Notice */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Your comparison uses anonymized data from {peerGroup.memberCount} similar couples. 
          All data is privacy-protected and cannot be traced back to individual users.
        </AlertDescription>
      </Alert>

      {/* Header Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Ranking</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(userRanking.overall)}th percentile</div>
            <div className="text-xs text-muted-foreground mt-1">
              Among {peerGroup.name.toLowerCase()}
            </div>
            <Progress value={userRanking.overall} className="mt-3" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peer Group Size</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{peerGroup.memberCount}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Similar couples for comparison
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Prediction</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {prediction ? (
              <>
                <div className="text-2xl font-bold">
                  {Math.round(prediction.probability * 100)}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {prediction.outcome.replace('_', ' ')}
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">Loading prediction...</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Motivational Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Your Journey Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Progress Recognition</h4>
              <p className="text-sm text-green-700">{motivationalInsights.progressRecognition}</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Peer Context</h4>
              <p className="text-sm text-blue-700">{motivationalInsights.peerContext}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">Next Milestone</h4>
              <p className="text-sm text-purple-700">{motivationalInsights.nextMilestone}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">Encouragement</h4>
              <p className="text-sm text-orange-700">{motivationalInsights.encouragement}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="strengths">Strengths</TabsTrigger>
          <TabsTrigger value="improvements">Growth Areas</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Detailed Metrics Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(userRanking.byMetric).map(([metric, percentile]) => {
                  const avgValue = (peerGroup.avgMetrics as any)[metric] || 0;
                  const userValue = (userMetrics as any)[metric] || 0;
                  
                  return (
                    <div key={metric} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{formatMetricName(metric)}</span>
                          <Badge className={getPercentileColor(percentile)}>
                            {getPercentileIcon(percentile)}
                            {Math.round(percentile)}th percentile
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          You: {Math.round(userValue)} | Peer Avg: {Math.round(avgValue)}
                        </div>
                      </div>
                      <Progress value={percentile} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Peer Group Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Group Description:</span>
                  <span className="text-sm text-muted-foreground">{peerGroup.description}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Member Count:</span>
                  <span className="text-sm text-muted-foreground">{peerGroup.memberCount} couples</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Privacy Level:</span>
                  <Badge variant="outline">{privacyLevel} anonymization</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="strengths" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                Your Relationship Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              {strengths.length > 0 ? (
                <div className="space-y-4">
                  {strengths.map((strength, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-green-50">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-green-800">
                          {formatMetricName(strength.metric)}
                        </h4>
                        <Badge className={getStrengthBadge(strength.strengthLevel)}>
                          {strength.strengthLevel.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Your Score:</span>
                          <div className="font-medium">{Math.round(strength.currentValue)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Peer Average:</span>
                          <div className="font-medium">{Math.round(strength.peerAverage)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Percentile Rank:</span>
                          <div className="font-medium text-green-600">{Math.round(strength.percentileRank)}th</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Star className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="font-medium text-gray-900 mb-2">Building Your Strengths</h3>
                  <p className="text-gray-500">Keep working on your relationship - strengths will emerge as you grow together.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="improvements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                Growth Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent>
              {improvements.length > 0 ? (
                <div className="space-y-4">
                  {improvements.map((improvement, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-blue-50">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-blue-800">
                          {formatMetricName(improvement.metric)}
                        </h4>
                        <Badge variant="outline" className="text-blue-600">
                          {Math.round(improvement.percentileRank)}th percentile
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-muted-foreground">Your Score:</span>
                          <div className="font-medium">{Math.round(improvement.currentValue)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Peer Average:</span>
                          <div className="font-medium">{Math.round(improvement.peerAverage)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Potential Gain:</span>
                          <div className="font-medium text-blue-600">+{Math.round(improvement.improvementPotential)}</div>
                        </div>
                      </div>

                      <div>
                        <h5 className="font-medium text-blue-800 mb-2">Suggested Actions:</h5>
                        <ul className="space-y-1">
                          {improvement.actionSuggestions.map((suggestion, idx) => (
                            <li key={idx} className="text-sm text-blue-700 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full flex-shrink-0" />
                              {suggestion}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Trophy className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="font-medium text-gray-900 mb-2">Great Job!</h3>
                  <p className="text-gray-500">You're performing well across all measured areas compared to your peers.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          {prediction ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-500" />
                    Outcome Prediction
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-purple-600 mb-2">
                          {Math.round(prediction.probability * 100)}%
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Success Probability
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Range: {Math.round(prediction.confidenceInterval.lower * 100)}% - 
                          {Math.round(prediction.confidenceInterval.upper * 100)}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <h5 className="font-medium">Timeline Predictions:</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-blue-500" />
                          <span>{prediction.timeframe.shortTerm}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-green-500" />
                          <span>{prediction.timeframe.mediumTerm}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-purple-500" />
                          <span>{prediction.timeframe.longTerm}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-orange-500" />
                    Contributing Factors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {prediction.contributingFactors.map((factor, index) => {
                      const impactColors = {
                        positive: 'text-green-600 bg-green-50',
                        negative: 'text-red-600 bg-red-50',
                        neutral: 'text-gray-600 bg-gray-50'
                      };
                      
                      return (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <span className="font-medium">{factor.factor}</span>
                            <p className="text-sm text-muted-foreground mt-1">{factor.description}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={impactColors[factor.impact]}>
                              {factor.impact}
                            </Badge>
                            <span className="text-sm font-medium">{Math.round(factor.weight * 100)}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    Recommended Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {prediction.recommendations.map((rec, index) => {
                      const priorityColors = {
                        high: 'text-red-600 bg-red-50 border-red-200',
                        medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
                        low: 'text-blue-600 bg-blue-50 border-blue-200'
                      };
                      
                      return (
                        <div key={index} className={`p-4 border rounded-lg ${priorityColors[rec.priority]}`}>
                          <div className="flex justify-between items-start mb-2">
                            <h5 className="font-medium">{rec.action}</h5>
                            <Badge variant="outline" className={`border-current`}>
                              {rec.priority} priority
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Expected Impact:</span>
                              <div className="font-medium">+{Math.round(rec.expectedImpact * 100)}%</div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Time to Results:</span>
                              <div className="font-medium">{rec.timeToResults}</div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Brain className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="font-medium text-gray-900 mb-2">Prediction Loading</h3>
                <p className="text-gray-500">Analyzing your relationship data to generate personalized predictions...</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onRefreshData}>
          Refresh Data
        </Button>
        <Button onClick={() => setShowDetails(!showDetails)}>
          {showDetails ? 'Hide' : 'Show'} Technical Details
        </Button>
      </div>

      {/* Technical Details (when enabled) */}
      {showDetails && (
        <Card>
          <CardHeader>
            <CardTitle>Privacy & Technical Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <h5 className="font-medium mb-2">Privacy Protection:</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Differential privacy (ε = 1.0)</li>
                  <li>• K-anonymity (k ≥ 5)</li>
                  <li>• Statistical noise applied</li>
                  <li>• No individual identification</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-2">Model Accuracy:</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Prediction accuracy: ~78%</li>
                  <li>• Confidence intervals: 95%</li>
                  <li>• Sample size: {peerGroup.memberCount}</li>
                  <li>• Last updated: {new Date().toLocaleDateString()}</li>
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-2">Data Sources:</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Anonymous assessments</li>
                  <li>• Progress tracking data</li>
                  <li>• Coaching engagement metrics</li>
                  <li>• Statistical aggregations</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Helper function to format metric names
const formatMetricName = (metric: string): string => {
  const names: Record<string, string> = {
    compatibilityScore: 'Overall Compatibility',
    communicationScore: 'Communication Quality',
    conflictResolutionScore: 'Conflict Resolution',
    intimacyScore: 'Intimacy Level',
    trustScore: 'Trust Foundation',
    overallRelationshipHealth: 'Relationship Health',
    coachingEngagement: 'Coaching Engagement',
    progressVelocity: 'Progress Velocity'
  };
  
  return names[metric] || metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
};

export default PeerComparisonDashboard;
