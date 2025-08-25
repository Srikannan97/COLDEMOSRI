import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  Calendar,
  Award,
  Zap,
  Clock,
  CheckCircle,
  AlertTriangle,
  Star,
  Flame,
  Heart
} from 'lucide-react';

interface ProgressData {
  id: string;
  tracking_type: string;
  metric_name: string;
  metric_value: number;
  target_value?: number;
  notes?: string;
  recorded_at: string;
  recorded_by?: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  target_value: number;
  achieved: boolean;
  achieved_at?: string;
  category: string;
  icon: React.ComponentType<any>;
  color: string;
}

interface ProgressTrackingWidgetProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
  progressData: ProgressData[];
  onMilestoneAchieved?: (milestone: Milestone) => void;
  showCelebration?: boolean;
}

const ProgressTrackingWidget: React.FC<ProgressTrackingWidgetProps> = ({
  coupleId,
  partnerLabel,
  progressData,
  onMilestoneAchieved,
  showCelebration
}) => {
  const [streakData, setStreakData] = useState<any>({});
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [recentAchievements, setRecentAchievements] = useState<Milestone[]>([]);
  const [selectedMetric, setSelectedMetric] = useState('overall_health');
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    calculateStreaks();
    checkMilestones();
  }, [progressData]);

  const calculateStreaks = () => {
    // Calculate various streak metrics
    const now = new Date();
    const streaks = {
      daily_check_in: 0,
      task_completion: 0,
      communication_practice: 0,
      goal_progress: 0
    };

    // Calculate daily check-in streak
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(now);
      checkDate.setDate(checkDate.getDate() - i);
      const dayData = progressData.filter(p => 
        p.recorded_at.startsWith(checkDate.toISOString().split('T')[0]) &&
        p.metric_name === 'daily_check_in'
      );
      
      if (dayData.length > 0) {
        streaks.daily_check_in++;
      } else {
        break;
      }
    }

    setStreakData(streaks);
  };

  const checkMilestones = () => {
    const milestoneDefinitions: Omit<Milestone, 'achieved' | 'achieved_at'>[] = [
      {
        id: 'first_week',
        title: 'First Week Complete',
        description: 'Complete 7 consecutive days of activities',
        target_value: 7,
        category: 'consistency',
        icon: Calendar,
        color: 'blue'
      },
      {
        id: 'communication_champion',
        title: 'Communication Champion',
        description: 'Complete 20 communication exercises',
        target_value: 20,
        category: 'communication',
        icon: Heart,
        color: 'red'
      },
      {
        id: 'streak_master',
        title: 'Streak Master',
        description: 'Maintain 30-day activity streak',
        target_value: 30,
        category: 'consistency',
        icon: Flame,
        color: 'orange'
      },
      {
        id: 'goal_achiever',
        title: 'Goal Achiever',
        description: 'Complete 5 relationship goals',
        target_value: 5,
        category: 'goals',
        icon: Target,
        color: 'green'
      },
      {
        id: 'improvement_expert',
        title: 'Improvement Expert',
        description: 'Show 25% improvement in overall scores',
        target_value: 25,
        category: 'improvement',
        icon: TrendingUp,
        color: 'purple'
      }
    ];

    const updatedMilestones = milestoneDefinitions.map(milestone => {
      let currentValue = 0;
      let achieved = false;
      let achieved_at = undefined;

      switch (milestone.id) {
        case 'first_week':
          currentValue = streakData.daily_check_in || 0;
          break;
        case 'communication_champion':
          currentValue = progressData.filter(p => 
            p.metric_name.includes('communication') && p.metric_value > 0
          ).length;
          break;
        case 'streak_master':
          currentValue = streakData.daily_check_in || 0;
          break;
        case 'goal_achiever':
          currentValue = progressData.filter(p => 
            p.metric_name.includes('goal') && p.metric_value >= 100
          ).length;
          break;
        case 'improvement_expert':
          const firstScore = progressData.find(p => p.metric_name === 'overall_health');
          const latestScore = [...progressData]
            .filter(p => p.metric_name === 'overall_health')
            .sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())[0];
          
          if (firstScore && latestScore) {
            const improvement = ((latestScore.metric_value - firstScore.metric_value) / firstScore.metric_value) * 100;
            currentValue = Math.max(0, improvement);
          }
          break;
      }

      achieved = currentValue >= milestone.target_value;
      if (achieved && !milestones.find(m => m.id === milestone.id && m.achieved)) {
        achieved_at = new Date().toISOString();
        // Trigger celebration
        setTimeout(() => {
          onMilestoneAchieved?.({ ...milestone, achieved, achieved_at });
        }, 100);
      }

      return {
        ...milestone,
        achieved,
        achieved_at
      };
    });

    setMilestones(updatedMilestones);
    
    // Update recent achievements
    const recent = updatedMilestones.filter(m => 
      m.achieved && m.achieved_at && 
      new Date(m.achieved_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    );
    setRecentAchievements(recent);
  };

  const getProgressTrend = (metricName: string) => {
    const metricData = progressData
      .filter(p => p.metric_name === metricName)
      .sort((a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime());
    
    if (metricData.length < 2) return { trend: 'neutral', change: 0 };
    
    const recent = metricData.slice(-5);
    const older = metricData.slice(-10, -5);
    
    if (recent.length === 0 || older.length === 0) return { trend: 'neutral', change: 0 };
    
    const recentAvg = recent.reduce((sum, d) => sum + d.metric_value, 0) / recent.length;
    const olderAvg = older.reduce((sum, d) => sum + d.metric_value, 0) / older.length;
    
    const change = ((recentAvg - olderAvg) / olderAvg) * 100;
    
    return {
      trend: change > 5 ? 'up' : change < -5 ? 'down' : 'neutral',
      change: Math.round(change)
    };
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 dark:bg-green-900/20';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
    return 'text-red-600 bg-red-50 dark:bg-red-900/20';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  // Key metrics to display
  const keyMetrics = [
    { name: 'overall_health', label: 'Overall Health', icon: Heart },
    { name: 'communication_score', label: 'Communication', icon: Heart },
    { name: 'intimacy_score', label: 'Intimacy', icon: Heart },
    { name: 'task_completion', label: 'Task Progress', icon: CheckCircle }
  ];

  return (
    <div className="space-y-6">
      {/* Live Progress Metrics */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-teal-600" />
            Live Progress Tracking
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 dark:bg-gray-700 dark:text-white"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {keyMetrics.map(metric => {
            const latestData = progressData
              .filter(p => p.metric_name === metric.name)
              .sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime())[0];
            
            const trend = getProgressTrend(metric.name);
            const score = latestData?.metric_value || 0;
            
            return (
              <div key={metric.name} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <metric.icon className="h-5 w-5 text-teal-600" />
                  <div className="flex items-center gap-1">
                    {getTrendIcon(trend.trend)}
                    <span className={`text-xs font-medium ${
                      trend.trend === 'up' ? 'text-green-600' : 
                      trend.trend === 'down' ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {trend.change > 0 ? '+' : ''}{trend.change}%
                    </span>
                  </div>
                </div>
                <div className="mb-1">
                  <span className={`text-2xl font-bold ${getScoreColor(score).split(' ')[0]}`}>
                    {score}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                    / 100
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{metric.label}</p>
                <div className={`mt-2 px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(score)}`}>
                  {score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Attention'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Streak Tracking */}
      <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/10 dark:to-red-900/10 rounded-2xl p-6 border border-orange-200 dark:border-orange-800">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" />
          Current Streaks & Consistency
        </h3>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-1">
              {streakData.daily_check_in || 0}
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Day Streak</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Daily check-ins</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-1">
              {Math.round((progressData.filter(p => p.metric_value >= 100).length / Math.max(progressData.length, 1)) * 100)}%
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Completion Rate</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Tasks & goals</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {progressData.filter(p => 
                new Date(p.recorded_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
              ).length}
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Weekly Activity</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Actions taken</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-1">
              {milestones.filter(m => m.achieved).length}
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Achievements</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">Milestones unlocked</p>
          </div>
        </div>
      </div>

      {/* Milestone Progress */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-600" />
          Milestone Progress
        </h3>
        
        <div className="space-y-4">
          {milestones.map(milestone => {
            const progress = Math.min((progressData.filter(p => 
              p.metric_name.includes(milestone.category) && p.metric_value > 0
            ).length / milestone.target_value) * 100, 100);
            
            return (
              <div key={milestone.id} className={`p-4 rounded-xl border ${
                milestone.achieved 
                  ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20' 
                  : 'border-gray-200 dark:border-gray-700'
              }`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      milestone.achieved 
                        ? 'bg-green-100 dark:bg-green-900/20' 
                        : 'bg-gray-100 dark:bg-gray-700'
                    }`}>
                      <milestone.icon className={`h-5 w-5 ${
                        milestone.achieved 
                          ? 'text-green-600' 
                          : 'text-gray-500'
                      }`} />
                    </div>
                    <div>
                      <h4 className={`font-medium ${
                        milestone.achieved 
                          ? 'text-green-900 dark:text-green-100' 
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        {milestone.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                  {milestone.achieved && (
                    <div className="flex items-center gap-1">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <Star className="h-4 w-4 text-yellow-500" />
                    </div>
                  )}
                </div>

                {!milestone.achieved && (
                  <div className="mt-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Progress</span>
                      <span className="font-medium">{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 bg-${milestone.color}-500`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {milestone.achieved && milestone.achieved_at && (
                  <div className="mt-2 text-sm text-green-700 dark:text-green-300">
                    ✨ Achieved on {new Date(milestone.achieved_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Achievements Celebration */}
      {recentAchievements.length > 0 && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-2xl p-6 border border-yellow-200 dark:border-yellow-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Recent Achievements 🎉
          </h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            {recentAchievements.map(achievement => (
              <div key={achievement.id} className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <div className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-900/20">
                  <achievement.icon className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {achievement.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {achievement.achieved_at && new Date(achievement.achieved_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="ml-auto">
                  <Zap className="h-5 w-5 text-yellow-500" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressTrackingWidget;