import React, { useState, useEffect } from 'react';
import {
  Star,
  Award,
  TrendingUp,
  Users,
  Heart,
  MessageCircle,
  ThumbsUp,
  Crown,
  Shield,
  Zap,
  Target,
  Calendar,
  Activity,
  Badge,
  Gift,
  Flame,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import * as database from '../../lib/database';

interface ReputationScore {
  current_score: number;
  level: 'newcomer' | 'contributor' | 'valued_member' | 'community_leader' | 'expert';
  next_level_threshold: number;
  level_progress: number;
  total_earned: number;
  rank_percentile: number;
}

interface ReputationBreakdown {
  posts_created: { points: number; count: number };
  helpful_votes: { points: number; count: number };
  comments_made: { points: number; count: number };
  success_stories: { points: number; count: number };
  mentor_activities: { points: number; count: number };
  community_events: { points: number; count: number };
  consistency_bonus: { points: number; streak_days: number };
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'engagement' | 'helping' | 'sharing' | 'consistency' | 'special';
  points_awarded: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  earned_at: string;
  progress?: number;
  max_progress?: number;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  target_value: number;
  current_value: number;
  reward_points: number;
  completed: boolean;
  category: string;
}

const ReputationSystem: React.FC = () => {
  const { user } = useAuth();
  const [reputationScore, setReputationScore] = useState<ReputationScore | null>(null);
  const [breakdown, setBreakdown] = useState<ReputationBreakdown | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user?.id) {
      loadReputationData();
    }
  }, [user?.id]);

  const loadReputationData = async () => {
    try {
      setIsLoading(true);
      
      const [scoreData, breakdownData, achievementsData, milestonesData] = await Promise.all([
        database.getUserReputationScore(user!.id),
        database.getReputationBreakdown(user!.id),
        database.getUserAchievements(user!.id),
        database.getUserMilestones(user!.id)
      ]);
      
      setReputationScore(scoreData);
      setBreakdown(breakdownData);
      setAchievements(achievementsData);
      setMilestones(milestonesData);
    } catch (error) {
      console.error('Failed to load reputation data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLevelInfo = (level: string) => {
    const levels = {
      newcomer: {
        color: 'from-gray-400 to-gray-600',
        bgColor: 'bg-gray-100 dark:bg-gray-800',
        textColor: 'text-gray-800 dark:text-gray-200',
        icon: Users,
        title: 'Newcomer',
        description: 'Just getting started in the community'
      },
      contributor: {
        color: 'from-blue-400 to-blue-600',
        bgColor: 'bg-blue-100 dark:bg-blue-900/20',
        textColor: 'text-blue-800 dark:text-blue-200',
        icon: MessageCircle,
        title: 'Contributor',
        description: 'Actively participating in discussions'
      },
      valued_member: {
        color: 'from-green-400 to-green-600',
        bgColor: 'bg-green-100 dark:bg-green-900/20',
        textColor: 'text-green-800 dark:text-green-200',
        icon: Star,
        title: 'Valued Member',
        description: 'Trusted community member'
      },
      community_leader: {
        color: 'from-purple-400 to-purple-600',
        bgColor: 'bg-purple-100 dark:bg-purple-900/20',
        textColor: 'text-purple-800 dark:text-purple-200',
        icon: Crown,
        title: 'Community Leader',
        description: 'Inspiring and guiding others'
      },
      expert: {
        color: 'from-yellow-400 to-orange-500',
        bgColor: 'bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/20 dark:to-orange-900/20',
        textColor: 'text-yellow-800 dark:text-yellow-200',
        icon: Award,
        title: 'Community Expert',
        description: 'Recognized expert and mentor'
      }
    };
    return levels[level as keyof typeof levels] || levels.newcomer;
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-300 bg-gray-50';
      case 'uncommon': return 'border-green-300 bg-green-50';
      case 'rare': return 'border-blue-300 bg-blue-50';
      case 'epic': return 'border-purple-300 bg-purple-50';
      case 'legendary': return 'border-yellow-300 bg-yellow-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  const getAchievementIcon = (category: string) => {
    switch (category) {
      case 'engagement': return MessageCircle;
      case 'helping': return Heart;
      case 'sharing': return Users;
      case 'consistency': return Flame;
      case 'special': return Star;
      default: return Badge;
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Current Level Status */}
      <Card>
        <CardHeader>
          <CardTitle>Your Reputation Level</CardTitle>
          <CardDescription>
            Your current standing in the community
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reputationScore && (
            <div className="space-y-6">
              {/* Level Display */}
              <div className="text-center">
                <div className={`w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r ${getLevelInfo(reputationScore.level).color} flex items-center justify-center`}>
                  {React.createElement(getLevelInfo(reputationScore.level).icon, {
                    className: 'h-12 w-12 text-white'
                  })}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {getLevelInfo(reputationScore.level).title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {getLevelInfo(reputationScore.level).description}
                </p>
                <div className="text-3xl font-bold text-teal-600 mb-2">
                  {reputationScore.current_score.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Reputation Points
                </div>
              </div>

              {/* Progress to Next Level */}
              {reputationScore.level !== 'expert' && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Progress to {getLevelInfo(reputationScore.level).title}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {Math.round(reputationScore.level_progress)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-teal-500 to-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${reputationScore.level_progress}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {reputationScore.next_level_threshold - reputationScore.current_score} points to next level
                  </div>
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-gray-900 dark:text-white">
                    {reputationScore.rank_percentile}%
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Top Percentile
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <Award className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-gray-900 dark:text-white">
                    {achievements.filter(a => a.earned_at).length}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Achievements
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <Target className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-gray-900 dark:text-white">
                    {milestones.filter(m => m.completed).length}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Milestones
                  </div>
                </div>
                
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <Activity className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                  <div className="text-lg font-bold text-gray-900 dark:text-white">
                    {breakdown?.consistency_bonus.streak_days || 0}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Day Streak
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Achievements</CardTitle>
          <CardDescription>
            Your latest accomplishments in the community
          </CardDescription>
        </CardHeader>
        <CardContent>
          {achievements.filter(a => a.earned_at).slice(0, 6).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.filter(a => a.earned_at).slice(0, 6).map((achievement) => {
                const IconComponent = getAchievementIcon(achievement.category);
                return (
                  <div
                    key={achievement.id}
                    className={`p-4 rounded-lg border-2 ${getRarityColor(achievement.rarity)}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-full">
                        <IconComponent className="h-6 w-6 text-teal-600" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {achievement.title}
                        </div>
                        <div className="text-sm text-gray-600">
                          +{achievement.points_awarded} points
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {achievement.description}
                    </p>
                    <div className="text-xs text-gray-500 mt-2">
                      Earned {new Date(achievement.earned_at).toLocaleDateString()}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Award className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                No achievements yet. Start participating to earn your first achievement!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderBreakdownTab = () => (
    <div className="space-y-6">
      {/* Points Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Points Breakdown</CardTitle>
          <CardDescription>
            How you've earned your reputation points
          </CardDescription>
        </CardHeader>
        <CardContent>
          {breakdown && (
            <div className="space-y-4">
              {Object.entries(breakdown).map(([key, data]) => {
                if (key === 'consistency_bonus') {
                  return (
                    <div key={key} className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Flame className="h-6 w-6 text-orange-600" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            Consistency Bonus
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {(data as any).streak_days} day streak
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-orange-600">
                          +{(data as any).points}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          points
                        </div>
                      </div>
                    </div>
                  );
                }

                const activityIcons: Record<string, any> = {
                  posts_created: MessageCircle,
                  helpful_votes: ThumbsUp,
                  comments_made: MessageCircle,
                  success_stories: Heart,
                  mentor_activities: Users,
                  community_events: Calendar
                };

                const Icon = activityIcons[key] || Activity;
                const typedData = data as { points: number; count: number };

                return (
                  <div key={key} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Icon className="h-6 w-6 text-teal-600" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {typedData.count} {key.includes('vote') ? 'votes' : 'activities'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-teal-600">
                        +{typedData.points}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        points
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderAchievementsTab = () => (
    <div className="space-y-6">
      {/* Achievements Grid */}
      <Card>
        <CardHeader>
          <CardTitle>All Achievements</CardTitle>
          <CardDescription>
            Track your progress towards community recognition
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => {
              const IconComponent = getAchievementIcon(achievement.category);
              const isEarned = !!achievement.earned_at;
              
              return (
                <div
                  key={achievement.id}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    isEarned
                      ? getRarityColor(achievement.rarity)
                      : 'border-gray-200 bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-full ${isEarned ? 'bg-white' : 'bg-gray-200'}`}>
                      <IconComponent className={`h-6 w-6 ${isEarned ? 'text-teal-600' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex-1">
                      <div className={`font-medium ${isEarned ? 'text-gray-900' : 'text-gray-500'}`}>
                        {achievement.title}
                      </div>
                      {isEarned ? (
                        <div className="text-sm text-green-600 flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Earned +{achievement.points_awarded} points
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">
                          +{achievement.points_awarded} points when earned
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <p className={`text-sm mb-3 ${isEarned ? 'text-gray-600' : 'text-gray-500'}`}>
                    {achievement.description}
                  </p>
                  
                  {achievement.progress !== undefined && achievement.max_progress && (
                    <div className="mb-3">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-gray-500">Progress</span>
                        <span className="text-xs text-gray-500">
                          {achievement.progress}/{achievement.max_progress}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-teal-500 h-2 rounded-full"
                          style={{ width: `${(achievement.progress / achievement.max_progress) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      achievement.rarity === 'common' ? 'bg-gray-200 text-gray-700' :
                      achievement.rarity === 'uncommon' ? 'bg-green-200 text-green-700' :
                      achievement.rarity === 'rare' ? 'bg-blue-200 text-blue-700' :
                      achievement.rarity === 'epic' ? 'bg-purple-200 text-purple-700' :
                      'bg-yellow-200 text-yellow-700'
                    }`}>
                      {achievement.rarity}
                    </span>
                    {isEarned && (
                      <span className="text-xs text-gray-500">
                        {new Date(achievement.earned_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center animate-pulse mx-auto mb-4">
            <Star className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading reputation system...</p>
        </div>
      </div>
    );
  }

  const navigation = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'breakdown', label: 'Points Breakdown', icon: Activity },
    { id: 'achievements', label: 'Achievements', icon: Award }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Reputation System</h1>
            <p className="text-teal-100">
              Track your contributions and growth in the HeartConnect community
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <ul className="space-y-2">
                {navigation.map(({ id, label, icon: Icon }) => (
                  <li key={id}>
                    <button
                      onClick={() => setActiveTab(id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                        activeTab === id
                          ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 border border-teal-200 dark:border-teal-800'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      <span className="font-medium">{label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'overview' && renderOverviewTab()}
            {activeTab === 'breakdown' && renderBreakdownTab()}
            {activeTab === 'achievements' && renderAchievementsTab()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReputationSystem;