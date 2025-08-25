import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  TimeScale
} from 'chart.js';
import { Line, Bar, Scatter } from 'react-chartjs-2';
import 'chartjs-adapter-date-fns';
import { Target, TrendingUp, Calendar, Award, Clock, Activity, CheckCircle, AlertCircle } from 'lucide-react';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Progress } from '../../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Button } from '../../ui/button';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface BehaviorMilestone {
  id: string;
  title: string;
  description: string;
  target_value: number;
  current_value: number;
  achieved_at?: string;
  category: 'communication' | 'intimacy' | 'conflict_resolution' | 'shared_activities' | 'personal_growth';
  priority: 'low' | 'medium' | 'high' | 'critical';
  is_recurring: boolean;
  streak_count?: number;
}

interface BehaviorChange {
  id: string;
  behavior_type: string;
  measurement_type: 'frequency' | 'duration' | 'quality_score' | 'binary';
  baseline_value: number;
  current_value: number;
  target_value: number;
  change_percentage: number;
  trend_direction: 'improving' | 'declining' | 'stable';
  consistency_score: number;
  last_recorded: string;
  data_points: {
    date: string;
    value: number;
    notes?: string;
  }[];
}

interface BehavioralPattern {
  pattern_name: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  strength: number; // 0-100
  confidence: number; // 0-1
  triggers: string[];
  outcomes: string[];
}

interface BehavioralChangeTrackingProps {
  userId?: string;
  coupleId?: string;
  timeRange: string;
}

const behaviorCategories = {
  communication: { 
    label: 'Communication', 
    color: '#8B5CF6', 
    icon: '💬',
    behaviors: ['active_listening', 'expressing_needs', 'conflict_discussion', 'appreciation_sharing']
  },
  intimacy: { 
    label: 'Intimacy', 
    color: '#EC4899', 
    icon: '💕',
    behaviors: ['physical_affection', 'emotional_vulnerability', 'quality_time', 'sexual_connection']
  },
  conflict_resolution: { 
    label: 'Conflict Resolution', 
    color: '#F59E0B', 
    icon: '🤝',
    behaviors: ['cooling_down', 'finding_compromise', 'apologizing', 'forgiveness']
  },
  shared_activities: { 
    label: 'Shared Activities', 
    color: '#10B981', 
    icon: '🎯',
    behaviors: ['date_nights', 'household_tasks', 'hobbies_together', 'exercise_together']
  },
  personal_growth: { 
    label: 'Personal Growth', 
    color: '#06B6D4', 
    icon: '🌱',
    behaviors: ['self_reflection', 'therapy_sessions', 'reading_together', 'meditation']
  }
};

export const BehavioralChangeTracking: React.FC<BehavioralChangeTrackingProps> = ({
  userId,
  coupleId,
  timeRange
}) => {
  const [behaviorChanges, setBehaviorChanges] = useState<BehaviorChange[]>([]);
  const [milestones, setMilestones] = useState<BehaviorMilestone[]>([]);
  const [patterns, setPatterns] = useState<BehavioralPattern[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeView, setActiveView] = useState<'overview' | 'timeline' | 'milestones' | 'patterns'>('overview');
  const [isLoading, setIsLoading] = useState(true);

  // Generate mock data
  useEffect(() => {
    const generateMockData = () => {
      // Generate behavior changes
      const changes: BehaviorChange[] = [];
      const timePoints = timeRange === 'weekly' ? 7 : timeRange === 'monthly' ? 30 : 90;
      
      Object.entries(behaviorCategories).forEach(([category, config]) => {
        config.behaviors.forEach(behavior => {
          const baselineValue = 20 + Math.random() * 30;
          const improvementRate = 0.5 + Math.random() * 1.5;
          
          const dataPoints = Array.from({ length: timePoints }, (_, i) => {
            const date = new Date(Date.now() - (timePoints - i - 1) * 24 * 60 * 60 * 1000);
            const progressFactor = (i / timePoints) * improvementRate;
            const randomFactor = (Math.random() - 0.5) * 10;
            const value = Math.max(0, baselineValue + (progressFactor * 20) + randomFactor);
            
            return {
              date: date.toISOString(),
              value: Math.round(value * 10) / 10,
              notes: Math.random() > 0.8 ? 'Notable progress today' : undefined
            };
          });

          const currentValue = dataPoints[dataPoints.length - 1].value;
          const targetValue = baselineValue * 1.8;
          const changePercentage = ((currentValue - baselineValue) / baselineValue) * 100;

          changes.push({
            id: `${category}_${behavior}`,
            behavior_type: behavior.replace(/_/g, ' '),
            measurement_type: Math.random() > 0.5 ? 'frequency' : 'quality_score',
            baseline_value: baselineValue,
            current_value: currentValue,
            target_value: targetValue,
            change_percentage: changePercentage,
            trend_direction: changePercentage > 10 ? 'improving' : changePercentage < -10 ? 'declining' : 'stable',
            consistency_score: 60 + Math.random() * 40,
            last_recorded: dataPoints[dataPoints.length - 1].date,
            data_points: dataPoints
          });
        });
      });

      setBehaviorChanges(changes);

      // Generate milestones
      const milestonesData: BehaviorMilestone[] = [];
      Object.entries(behaviorCategories).forEach(([category, config]) => {
        for (let i = 0; i < 3; i++) {
          const targetValue = 50 + Math.random() * 50;
          const currentValue = Math.random() * targetValue;
          const isAchieved = currentValue >= targetValue;
          
          milestonesData.push({
            id: `milestone_${category}_${i}`,
            title: `${config.label} Milestone ${i + 1}`,
            description: `Achieve consistent ${config.label.toLowerCase()} improvement`,
            target_value: targetValue,
            current_value: currentValue,
            achieved_at: isAchieved ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : undefined,
            category: category as any,
            priority: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] as any,
            is_recurring: Math.random() > 0.7,
            streak_count: Math.floor(Math.random() * 30)
          });
        }
      });

      setMilestones(milestonesData);

      // Generate behavioral patterns
      const patternData: BehavioralPattern[] = [
        {
          pattern_name: 'Weekend Quality Time',
          frequency: 'weekly',
          strength: 85,
          confidence: 0.9,
          triggers: ['Weekend mornings', 'After household chores'],
          outcomes: ['Improved intimacy', 'Better communication']
        },
        {
          pattern_name: 'Conflict Resolution Cycle',
          frequency: 'monthly',
          strength: 70,
          confidence: 0.75,
          triggers: ['Financial stress', 'Work pressure'],
          outcomes: ['Temporary distance', 'Eventual understanding']
        },
        {
          pattern_name: 'Daily Check-ins',
          frequency: 'daily',
          strength: 92,
          confidence: 0.95,
          triggers: ['Evening routine', 'Before bed'],
          outcomes: ['Emotional connection', 'Problem prevention']
        }
      ];

      setPatterns(patternData);
      setIsLoading(false);
    };

    generateMockData();
  }, [timeRange]);

  // Filter data by category
  const filteredBehaviorChanges = useMemo(() => {
    if (activeCategory === 'all') return behaviorChanges;
    
    const categoryBehaviors = behaviorCategories[activeCategory as keyof typeof behaviorCategories]?.behaviors || [];
    return behaviorChanges.filter(change => 
      categoryBehaviors.some(behavior => 
        change.behavior_type.replace(/ /g, '_') === behavior
      )
    );
  }, [behaviorChanges, activeCategory]);

  // Timeline chart data
  const timelineChartData = useMemo(() => {
    if (!filteredBehaviorChanges.length) return null;

    const datasets = filteredBehaviorChanges.slice(0, 5).map((change, index) => {
      const category = Object.entries(behaviorCategories).find(([_, config]) =>
        config.behaviors.some(b => change.behavior_type.replace(/ /g, '_') === b)
      );
      
      return {
        label: change.behavior_type.replace(/_/g, ' '),
        data: change.data_points.map(point => ({
          x: point.date,
          y: point.value
        })),
        borderColor: category?.[1].color || '#8B5CF6',
        backgroundColor: (category?.[1].color || '#8B5CF6') + '20',
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 4,
        pointBorderWidth: 2,
        pointBorderColor: '#fff'
      };
    });

    return { datasets };
  }, [filteredBehaviorChanges]);

  // Progress overview data
  const progressOverviewData = useMemo(() => {
    const categoryProgress = Object.entries(behaviorCategories).map(([categoryKey, config]) => {
      const categoryChanges = behaviorChanges.filter(change =>
        config.behaviors.some(behavior =>
          change.behavior_type.replace(/ /g, '_') === behavior
        )
      );

      const avgProgress = categoryChanges.length > 0 
        ? categoryChanges.reduce((sum, change) => sum + Math.max(0, change.change_percentage), 0) / categoryChanges.length
        : 0;

      return {
        category: config.label,
        progress: Math.min(100, avgProgress),
        color: config.color,
        icon: config.icon,
        behaviorCount: categoryChanges.length
      };
    });

    return {
      labels: categoryProgress.map(c => c.category),
      datasets: [{
        data: categoryProgress.map(c => c.progress),
        backgroundColor: categoryProgress.map(c => c.color + '80'),
        borderColor: categoryProgress.map(c => c.color),
        borderWidth: 2
      }]
    };
  }, [behaviorChanges]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500 flex items-center gap-2">
          <Activity className="h-5 w-5 animate-bounce" />
          Loading behavioral data...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Behaviors Improving</p>
              <p className="text-2xl font-bold">
                {behaviorChanges.filter(c => c.trend_direction === 'improving').length}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-100" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Milestones Achieved</p>
              <p className="text-2xl font-bold">
                {milestones.filter(m => m.achieved_at).length}
              </p>
            </div>
            <Award className="h-8 w-8 text-blue-100" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Active Streaks</p>
              <p className="text-2xl font-bold">
                {milestones.filter(m => m.streak_count && m.streak_count > 0).length}
              </p>
            </div>
            <Target className="h-8 w-8 text-purple-100" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-r from-orange-500 to-red-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Patterns Identified</p>
              <p className="text-2xl font-bold">{patterns.length}</p>
            </div>
            <Activity className="h-8 w-8 text-orange-100" />
          </div>
        </Card>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={activeCategory === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setActiveCategory('all')}
        >
          All Categories
        </Button>
        {Object.entries(behaviorCategories).map(([key, config]) => (
          <Button
            key={key}
            variant={activeCategory === key ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveCategory(key)}
            className="flex items-center gap-2"
          >
            <span>{config.icon}</span>
            {config.label}
          </Button>
        ))}
      </div>

      {/* Main content tabs */}
      <Tabs value={activeView} onValueChange={(value) => setActiveView(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="patterns">Patterns</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Progress by category */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Progress by Category</h3>
                <div className="h-64">
                  <Bar
                    data={progressOverviewData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          max: 100,
                          title: { display: true, text: 'Progress %' }
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </Card>

            {/* Recent behavior changes */}
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Behavior Changes</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {filteredBehaviorChanges.slice(0, 5).map((change) => (
                    <div key={change.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">
                          {change.behavior_type.replace(/_/g, ' ')}
                        </h4>
                        <p className="text-xs text-gray-600">
                          {change.current_value.toFixed(1)} / {change.target_value.toFixed(1)}
                          {change.measurement_type === 'frequency' ? ' times' : 
                           change.measurement_type === 'quality_score' ? ' score' : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={change.trend_direction === 'improving' ? 'default' : 
                                  change.trend_direction === 'declining' ? 'destructive' : 'secondary'}
                          className="text-xs"
                        >
                          {change.trend_direction === 'improving' && <TrendingUp className="h-3 w-3 mr-1" />}
                          {change.change_percentage > 0 ? '+' : ''}{change.change_percentage.toFixed(0)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Behavioral Change Timeline</h3>
              {timelineChartData ? (
                <div className="h-96">
                  <Line
                    data={timelineChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'top' as const }
                      },
                      scales: {
                        x: {
                          type: 'time',
                          time: {
                            displayFormats: {
                              day: 'MMM dd',
                              week: 'MMM dd',
                              month: 'MMM yyyy'
                            }
                          }
                        },
                        y: {
                          beginAtZero: true,
                          title: { display: true, text: 'Measurement Value' }
                        }
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="h-96 flex items-center justify-center text-gray-500">
                  No timeline data available
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Milestones Tab */}
        <TabsContent value="milestones" className="space-y-4">
          <div className="grid gap-4">
            {milestones
              .filter(m => activeCategory === 'all' || m.category === activeCategory)
              .map((milestone) => (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className={`p-4 ${milestone.achieved_at ? 'bg-green-50 border-green-200' : ''}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold">{milestone.title}</h4>
                          {milestone.achieved_at ? (
                            <Badge variant="default" className="bg-green-500">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Achieved
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <Clock className="h-3 w-3 mr-1" />
                              In Progress
                            </Badge>
                          )}
                          <Badge variant={
                            milestone.priority === 'critical' ? 'destructive' :
                            milestone.priority === 'high' ? 'default' : 'secondary'
                          }>
                            {milestone.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{milestone.description}</p>
                        
                        {/* Progress bar */}
                        <div className="space-y-1 mb-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>
                              {milestone.current_value.toFixed(1)} / {milestone.target_value.toFixed(1)}
                            </span>
                          </div>
                          <Progress 
                            value={(milestone.current_value / milestone.target_value) * 100}
                            className="h-2"
                          />
                        </div>

                        {milestone.streak_count && milestone.streak_count > 0 && (
                          <div className="flex items-center gap-1 text-sm text-orange-600">
                            <Target className="h-4 w-4" />
                            <span>{milestone.streak_count} day streak</span>
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-2xl">
                          {behaviorCategories[milestone.category as keyof typeof behaviorCategories]?.icon}
                        </span>
                        {milestone.achieved_at && (
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(milestone.achieved_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
          </div>
        </TabsContent>

        {/* Patterns Tab */}
        <TabsContent value="patterns" className="space-y-4">
          <div className="grid gap-4">
            {patterns.map((pattern, index) => (
              <Card key={index}>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold">{pattern.pattern_name}</h4>
                      <div className="flex items-center gap-4 mt-2">
                        <Badge variant="secondary">
                          <Calendar className="h-3 w-3 mr-1" />
                          {pattern.frequency}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          Strength: {pattern.strength}% | Confidence: {(pattern.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <Progress value={pattern.strength} className="w-20 h-2 mb-1" />
                      <span className="text-xs text-gray-500">Pattern Strength</span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-sm text-gray-700 mb-2">Common Triggers:</h5>
                      <div className="flex flex-wrap gap-1">
                        {pattern.triggers.map((trigger, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {trigger}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h5 className="font-medium text-sm text-gray-700 mb-2">Typical Outcomes:</h5>
                      <div className="flex flex-wrap gap-1">
                        {pattern.outcomes.map((outcome, idx) => (
                          <Badge key={idx} variant="default" className="text-xs bg-green-100 text-green-800">
                            {outcome}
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
      </Tabs>
    </div>
  );
};

export default BehavioralChangeTracking;