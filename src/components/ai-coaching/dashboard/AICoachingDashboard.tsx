import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Activity, 
  Brain, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  BookOpen,
  Target,
  BarChart3,
  Lightbulb,
  Shield,
  Globe
} from 'lucide-react';

interface RealTimeInsight {
  id: string;
  type: 'intervention_timing' | 'cultural_sensitivity' | 'engagement_pattern' | 'progress_indicator';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  message: string;
  recommendations: string[];
  timestamp: Date;
  culturalConsiderations?: string[];
}

interface SessionAnalysis {
  sessionId: string;
  overallScore: number;
  dimensions: {
    objectiveAchievement: number;
    clientEngagement: number;
    interventionEffectiveness: number;
    culturalSensitivity: number;
    coachingSkills: number;
    clientProgress: number;
  };
  strengths: string[];
  improvementAreas: string[];
  culturalEffectiveness?: {
    culturalAwareness: number;
    adaptationQuality: number;
    sensitivityDemonstrated: boolean;
  };
}

interface DevelopmentPlan {
  planId: string;
  overallGoal: string;
  progress: {
    overallCompletion: number;
    competencyProgress: Record<string, number>;
    activitiesCompleted: number;
    totalActivities: number;
  };
  priorityCompetencies: Array<{
    competencyId: string;
    name: string;
    currentLevel: number;
    targetLevel: number;
    priority: 'critical' | 'high' | 'medium' | 'low';
  }>;
}

interface BiasDetectionResult {
  overallBiasScore: number;
  detectedBiases: Array<{
    biasType: string;
    severity: 'low' | 'moderate' | 'high' | 'critical';
    affectedGroups: string[];
  }>;
  culturalSensitivityScore: number;
  recommendations: Array<{
    priority: 'critical' | 'high' | 'medium' | 'low';
    recommendation: string;
  }>;
}

interface ResearchStudy {
  id: string;
  title: string;
  status: 'planning' | 'in_progress' | 'analysis' | 'completed';
  participants: number;
  culturalGroups: string[];
  expectedOutcomes: string[];
}

const AICoachingDashboard: React.FC = () => {
  const [activeInsights, setActiveInsights] = useState<RealTimeInsight[]>([]);
  const [latestAnalysis, setLatestAnalysis] = useState<SessionAnalysis | null>(null);
  const [developmentPlan, setDevelopmentPlan] = useState<DevelopmentPlan | null>(null);
  const [biasResults, setBiasResults] = useState<BiasDetectionResult | null>(null);
  const [activeStudies, setActiveStudies] = useState<ResearchStudy[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading demo data
    const loadDemoData = () => {
      setActiveInsights([
        {
          id: '1',
          type: 'intervention_timing',
          priority: 'high',
          message: 'Client showing signs of breakthrough - optimal moment for deeper questioning',
          recommendations: [
            'Ask about underlying patterns',
            'Explore emotional connections',
            'Consider cultural context in responses'
          ],
          timestamp: new Date(),
          culturalConsiderations: ['High-context communication style', 'Collectivist values']
        },
        {
          id: '2',
          type: 'cultural_sensitivity',
          priority: 'medium',
          message: 'Cultural adaptation opportunity identified',
          recommendations: [
            'Acknowledge family dynamics importance',
            'Adjust communication style to be less direct',
            'Include cultural strengths in discussion'
          ],
          timestamp: new Date(),
          culturalConsiderations: ['Family hierarchy respect', 'Indirect communication preference']
        },
        {
          id: '3',
          type: 'engagement_pattern',
          priority: 'low',
          message: 'Client engagement increasing throughout session',
          recommendations: [
            'Continue current approach',
            'Monitor for sustained engagement',
            'Document successful techniques'
          ],
          timestamp: new Date()
        }
      ]);

      setLatestAnalysis({
        sessionId: 'session_123',
        overallScore: 84,
        dimensions: {
          objectiveAchievement: 88,
          clientEngagement: 82,
          interventionEffectiveness: 85,
          culturalSensitivity: 78,
          coachingSkills: 90,
          clientProgress: 81
        },
        strengths: [
          'Excellent active listening demonstrated',
          'Culturally sensitive intervention timing',
          'Strong rapport building',
          'Effective use of reframing techniques'
        ],
        improvementAreas: [
          'More explicit cultural acknowledgment needed',
          'Consider family system perspectives',
          'Increase use of culturally relevant examples'
        ],
        culturalEffectiveness: {
          culturalAwareness: 8,
          adaptationQuality: 7,
          sensitivityDemonstrated: true
        }
      });

      setDevelopmentPlan({
        planId: 'plan_456',
        overallGoal: 'Enhance cultural competence and coaching effectiveness',
        progress: {
          overallCompletion: 65,
          competencyProgress: {
            'cultural_competence': 45,
            'active_listening': 85,
            'powerful_questioning': 70,
            'creating_awareness': 75
          },
          activitiesCompleted: 8,
          totalActivities: 12
        },
        priorityCompetencies: [
          {
            competencyId: 'cultural_competence',
            name: 'Cultural Competence',
            currentLevel: 6,
            targetLevel: 8,
            priority: 'critical'
          },
          {
            competencyId: 'powerful_questioning',
            name: 'Powerful Questioning',
            currentLevel: 7,
            targetLevel: 8,
            priority: 'high'
          },
          {
            competencyId: 'creating_awareness',
            name: 'Creating Awareness',
            currentLevel: 7,
            targetLevel: 9,
            priority: 'medium'
          }
        ]
      });

      setBiasResults({
        overallBiasScore: 15, // Lower is better
        detectedBiases: [
          {
            biasType: 'cultural_bias',
            severity: 'low',
            affectedGroups: ['Asian American clients']
          }
        ],
        culturalSensitivityScore: 78,
        recommendations: [
          {
            priority: 'medium',
            recommendation: 'Increase awareness of collectivist cultural values'
          },
          {
            priority: 'low',
            recommendation: 'Practice culturally adapted communication styles'
          }
        ]
      });

      setActiveStudies([
        {
          id: 'study_1',
          title: 'Cultural Adaptation in Couples Coaching',
          status: 'in_progress',
          participants: 156,
          culturalGroups: ['Latino/Hispanic', 'Asian American', 'African American'],
          expectedOutcomes: ['Improved relationship satisfaction', 'Increased cultural responsiveness']
        },
        {
          id: 'study_2',
          title: 'AI-Enhanced Coaching Effectiveness',
          status: 'analysis',
          participants: 89,
          culturalGroups: ['Diverse sample'],
          expectedOutcomes: ['Enhanced coaching outcomes', 'Bias reduction validation']
        }
      ]);

      setIsLoading(false);
    };

    setTimeout(loadDemoData, 1000);
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-sm text-muted-foreground">Loading AI Coaching Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Coaching Assistant</h1>
          <p className="text-muted-foreground">
            Professional development and effectiveness tracking with cultural competence
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Activity className="h-3 w-3" />
            <span>Live Session</span>
          </Badge>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure AI
          </Button>
        </div>
      </div>

      <Tabs defaultValue="realtime" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="realtime">Real-time Insights</TabsTrigger>
          <TabsTrigger value="analysis">Session Analysis</TabsTrigger>
          <TabsTrigger value="development">Professional Development</TabsTrigger>
          <TabsTrigger value="ethics">Ethical AI</TabsTrigger>
          <TabsTrigger value="research">Research</TabsTrigger>
          <TabsTrigger value="cultural">Cultural Competence</TabsTrigger>
        </TabsList>

        {/* Real-time Insights Tab */}
        <TabsContent value="realtime" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Insights</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeInsights.length}</div>
                <p className="text-xs text-muted-foreground">Real-time recommendations</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cultural Adaptations</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {activeInsights.filter(i => i.culturalConsiderations?.length).length}
                </div>
                <p className="text-xs text-muted-foreground">Active cultural guidance</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Priority</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {activeInsights.filter(i => i.priority === 'high' || i.priority === 'urgent').length}
                </div>
                <p className="text-xs text-muted-foreground">Requiring attention</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            {activeInsights.map((insight) => (
              <Alert key={insight.id} className="relative">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {insight.type === 'intervention_timing' && <Target className="h-5 w-5 text-blue-500" />}
                      {insight.type === 'cultural_sensitivity' && <Globe className="h-5 w-5 text-purple-500" />}
                      {insight.type === 'engagement_pattern' && <Users className="h-5 w-5 text-green-500" />}
                      {insight.type === 'progress_indicator' && <TrendingUp className="h-5 w-5 text-orange-500" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertTitle className="text-sm">{insight.message}</AlertTitle>
                        <Badge variant={getPriorityColor(insight.priority)} className="text-xs">
                          {insight.priority}
                        </Badge>
                      </div>
                      <AlertDescription>
                        <div className="space-y-2">
                          <div>
                            <p className="font-medium text-xs mb-1">Recommendations:</p>
                            <ul className="text-xs space-y-1">
                              {insight.recommendations.map((rec, idx) => (
                                <li key={idx} className="flex items-start">
                                  <span className="w-1 h-1 bg-current rounded-full mt-1.5 mr-2 flex-shrink-0" />
                                  {rec}
                                </li>
                              ))}
                            </ul>
                          </div>
                          {insight.culturalConsiderations && (
                            <div>
                              <p className="font-medium text-xs mb-1">Cultural Considerations:</p>
                              <div className="flex flex-wrap gap-1">
                                {insight.culturalConsiderations.map((consideration, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {consideration}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </AlertDescription>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground flex-shrink-0">
                    {insight.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        </TabsContent>

        {/* Session Analysis Tab */}
        <TabsContent value="analysis" className="space-y-4">
          {latestAnalysis && (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Overall Effectiveness</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{latestAnalysis.overallScore}%</div>
                    <Progress value={latestAnalysis.overallScore} className="mt-2" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Cultural Sensitivity</CardTitle>
                    <Globe className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {latestAnalysis.dimensions.culturalSensitivity}%
                    </div>
                    <Progress value={latestAnalysis.dimensions.culturalSensitivity} className="mt-2" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Client Progress</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {latestAnalysis.dimensions.clientProgress}%
                    </div>
                    <Progress value={latestAnalysis.dimensions.clientProgress} className="mt-2" />
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Coaching Dimensions</CardTitle>
                    <CardDescription>Detailed effectiveness breakdown</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(latestAnalysis.dimensions).map(([dimension, score]) => (
                      <div key={dimension} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="capitalize">
                            {dimension.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                          <span className={getProgressColor(score)}>{score}%</span>
                        </div>
                        <Progress value={score} className="h-2" />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Cultural Effectiveness</CardTitle>
                    <CardDescription>Cultural competence assessment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {latestAnalysis.culturalEffectiveness && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Cultural Awareness</span>
                          <span className="font-medium">
                            {latestAnalysis.culturalEffectiveness.culturalAwareness}/10
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Adaptation Quality</span>
                          <span className="font-medium">
                            {latestAnalysis.culturalEffectiveness.adaptationQuality}/10
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Sensitivity Demonstrated</span>
                          <Badge variant={latestAnalysis.culturalEffectiveness.sensitivityDemonstrated ? 'default' : 'destructive'}>
                            {latestAnalysis.culturalEffectiveness.sensitivityDemonstrated ? 'Yes' : 'No'}
                          </Badge>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Strengths</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {latestAnalysis.strengths.map((strength, idx) => (
                        <li key={idx} className="flex items-start text-sm">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Areas for Improvement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {latestAnalysis.improvementAreas.map((area, idx) => (
                        <li key={idx} className="flex items-start text-sm">
                          <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                          {area}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Professional Development Tab */}
        <TabsContent value="development" className="space-y-4">
          {developmentPlan && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Development Plan Progress</CardTitle>
                  <CardDescription>{developmentPlan.overallGoal}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Overall Completion</span>
                        <span className="text-sm text-muted-foreground">
                          {developmentPlan.progress.overallCompletion}%
                        </span>
                      </div>
                      <Progress value={developmentPlan.progress.overallCompletion} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Activities Completed</span>
                      <span>
                        {developmentPlan.progress.activitiesCompleted} / {developmentPlan.progress.totalActivities}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Priority Competencies</CardTitle>
                  <CardDescription>Focus areas for professional growth</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {developmentPlan.priorityCompetencies.map((competency) => (
                    <div key={competency.competencyId} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-sm">{competency.name}</span>
                          <Badge variant={getPriorityColor(competency.priority)} className="text-xs">
                            {competency.priority}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {competency.currentLevel} → {competency.targetLevel}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span>Progress</span>
                          <span>
                            {developmentPlan.progress.competencyProgress[competency.competencyId] || 0}%
                          </span>
                        </div>
                        <Progress 
                          value={developmentPlan.progress.competencyProgress[competency.competencyId] || 0} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Ethical AI Tab */}
        <TabsContent value="ethics" className="space-y-4">
          {biasResults && (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Bias Score</CardTitle>
                    <Shield className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${biasResults.overallBiasScore < 30 ? 'text-green-600' : biasResults.overallBiasScore < 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {biasResults.overallBiasScore}
                    </div>
                    <p className="text-xs text-muted-foreground">Lower is better</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Cultural Sensitivity</CardTitle>
                    <Globe className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{biasResults.culturalSensitivityScore}%</div>
                    <Progress value={biasResults.culturalSensitivityScore} className="mt-2" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Detected Issues</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{biasResults.detectedBiases.length}</div>
                    <p className="text-xs text-muted-foreground">Requiring attention</p>
                  </CardContent>
                </Card>
              </div>

              {biasResults.detectedBiases.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Detected Biases</CardTitle>
                    <CardDescription>Issues identified in AI recommendations</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {biasResults.detectedBiases.map((bias, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium capitalize">
                              {bias.biasType.replace('_', ' ')}
                            </span>
                            <Badge variant={getPriorityColor(bias.severity)}>
                              {bias.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Affects: {bias.affectedGroups.join(', ')}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Bias Mitigation Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {biasResults.recommendations.map((rec, idx) => (
                      <div key={idx} className="flex items-start space-x-3 p-3 border rounded">
                        <Lightbulb className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <Badge variant={getPriorityColor(rec.priority)} className="text-xs">
                              {rec.priority}
                            </Badge>
                          </div>
                          <p className="text-sm">{rec.recommendation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Research Tab */}
        <TabsContent value="research" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Studies</CardTitle>
                <CardDescription>Ongoing research initiatives</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {activeStudies.map((study) => (
                  <div key={study.id} className="space-y-2 p-3 border rounded">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">{study.title}</h4>
                      <Badge variant={study.status === 'completed' ? 'default' : 'secondary'}>
                        {study.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Participants: {study.participants}</p>
                      <p>Cultural Groups: {study.culturalGroups.join(', ')}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium">Expected Outcomes:</p>
                      <ul className="text-xs space-y-0.5">
                        {study.expectedOutcomes.map((outcome, idx) => (
                          <li key={idx} className="flex items-start">
                            <span className="w-1 h-1 bg-current rounded-full mt-1.5 mr-2 flex-shrink-0" />
                            {outcome}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Research Tools</CardTitle>
                <CardDescription>Analytics and study design resources</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Design New Study
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analyze Outcomes
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Meta-Analysis Tools
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Cultural Validation
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Cultural Competence Tab */}
        <TabsContent value="cultural" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cultural Awareness</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8.2/10</div>
                <p className="text-xs text-muted-foreground">Cross-cultural understanding</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Adaptation Skills</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">7.5/10</div>
                <p className="text-xs text-muted-foreground">Cultural responsiveness</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cultural Groups</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground">Successfully served</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Cultural Competence Development</CardTitle>
              <CardDescription>Enhance your ability to work across cultures</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">High-Context Communication</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={75} className="w-20 h-2" />
                    <span className="text-sm text-muted-foreground">75%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Collectivist Values Integration</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={60} className="w-20 h-2" />
                    <span className="text-sm text-muted-foreground">60%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Religious Sensitivity</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={85} className="w-20 h-2" />
                    <span className="text-sm text-muted-foreground">85%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">LGBTQ+ Inclusivity</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={90} className="w-20 h-2" />
                    <span className="text-sm text-muted-foreground">90%</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t space-y-2">
                <h4 className="font-medium text-sm">Recommended Actions</h4>
                <ul className="text-sm space-y-1">
                  <li className="flex items-start">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                    Complete cultural competency training for Latin American clients
                  </li>
                  <li className="flex items-start">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                    Practice indirect communication techniques
                  </li>
                  <li className="flex items-start">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 mr-2 flex-shrink-0" />
                    Seek mentorship from culturally diverse supervisors
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AICoachingDashboard;