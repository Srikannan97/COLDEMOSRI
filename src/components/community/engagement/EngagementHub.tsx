import React, { useState, useEffect } from 'react';
import { Trophy, Star, Award, Target, TrendingUp, Users, Heart, Calendar } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';

interface UserStats {
  points: number;
  level: number;
  contributions: number;
  helpful_votes: number;
  streak_days: number;
  badges: Badge[];
  rank: number;
  next_level_points: number;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special';
  points_reward: number;
  progress: number;
  target: number;
  expires_at: string;
  is_completed: boolean;
}

interface Leaderboard {
  rank: number;
  anonymous_name: string;
  points: number;
  level: number;
  badges_count: number;
}

export default function EngagementHub() {
  const { user } = useUser();
  const [userStats, setUserStats] = useState<UserStats>({
    points: 0,
    level: 1,
    contributions: 0,
    helpful_votes: 0,
    streak_days: 0,
    badges: [],
    rank: 0,
    next_level_points: 100
  });
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [leaderboard, setLeaderboard] = useState<Leaderboard[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'challenges' | 'leaderboard' | 'badges'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserStats();
      fetchChallenges();
      fetchLeaderboard();
    }
  }, [user]);

  const fetchUserStats = async () => {
    if (!user) return;

    try {
      // Get user engagement data
      const { data: engagementData } = await supabase
        .from('user_engagement')
        .select(`
          *,
          user_badges!left(
            badges(*)
          )
        `)
        .eq('user_id', user.id)
        .single();

      if (engagementData) {
        const level = Math.floor(engagementData.total_points / 100) + 1;
        const nextLevelPoints = level * 100;
        
        setUserStats({
          points: engagementData.total_points || 0,
          level: level,
          contributions: engagementData.contributions_count || 0,
          helpful_votes: engagementData.helpful_votes_count || 0,
          streak_days: engagementData.streak_days || 0,
          badges: engagementData.user_badges?.map((ub: any) => ({
            ...ub.badges,
            earned_at: ub.earned_at
          })) || [],
          rank: engagementData.current_rank || 0,
          next_level_points: nextLevelPoints
        });
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const fetchChallenges = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('community_challenges')
        .select(`
          *,
          user_challenge_progress!left(progress, completed_at)
        `)
        .eq('active', true)
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      const processedChallenges = data?.map(challenge => {
        const userProgress = challenge.user_challenge_progress?.find(
          (p: any) => p.user_id === user.id
        );
        
        return {
          ...challenge,
          progress: userProgress?.progress || 0,
          is_completed: !!userProgress?.completed_at
        };
      }) || [];

      setChallenges(processedChallenges);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('community_leaderboard')
        .select('*')
        .order('total_points', { ascending: false })
        .limit(10);

      if (error) throw error;
      setLeaderboard(data || []);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeChallenge = async (challengeId: string) => {
    if (!user) return;

    try {
      const challenge = challenges.find(c => c.id === challengeId);
      if (!challenge || challenge.is_completed) return;

      // Mark challenge as completed
      await supabase
        .from('user_challenge_progress')
        .upsert([{
          user_id: user.id,
          challenge_id: challengeId,
          progress: challenge.target,
          completed_at: new Date().toISOString()
        }]);

      // Award points
      await supabase
        .from('user_engagement')
        .upsert([{
          user_id: user.id,
          total_points: userStats.points + challenge.points_reward,
          last_activity: new Date().toISOString()
        }]);

      // Check for new badges
      await checkForNewBadges();

      fetchUserStats();
      fetchChallenges();
    } catch (error) {
      console.error('Error completing challenge:', error);
    }
  };

  const checkForNewBadges = async () => {
    if (!user) return;

    try {
      // Check for various badge conditions
      const badges = await supabase.from('badges').select('*');
      
      for (const badge of badges.data || []) {
        const hasEarned = await checkBadgeCondition(badge);
        
        if (hasEarned) {
          await supabase
            .from('user_badges')
            .upsert([{
              user_id: user.id,
              badge_id: badge.id,
              earned_at: new Date().toISOString()
            }]);
        }
      }
    } catch (error) {
      console.error('Error checking badges:', error);
    }
  };

  const checkBadgeCondition = async (badge: any) => {
    // Implement badge condition checking logic
    switch (badge.condition_type) {
      case 'points_total':
        return userStats.points >= badge.condition_value;
      case 'contributions':
        return userStats.contributions >= badge.condition_value;
      case 'helpful_votes':
        return userStats.helpful_votes >= badge.condition_value;
      case 'streak_days':
        return userStats.streak_days >= badge.condition_value;
      default:
        return false;
    }
  };

  const getBadgeRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'from-yellow-400 to-orange-500';
      case 'epic': return 'from-purple-400 to-pink-500';
      case 'rare': return 'from-blue-400 to-indigo-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const formatTimeLeft = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diffInHours = Math.floor((expires.getTime() - now.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) return `${diffInHours}h left`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d left`;
  };

  return (
    <div className="p-6">
      {/* Header with User Stats */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Community Hub</h2>
              <p className="text-blue-100">Track your impact and celebrate achievements</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold mb-1">{userStats.level}</div>
              <div className="text-sm text-blue-100">Level</div>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{userStats.points.toLocaleString()}</div>
              <div className="text-sm text-blue-100">Points</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">#{userStats.rank}</div>
              <div className="text-sm text-blue-100">Rank</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{userStats.streak_days}</div>
              <div className="text-sm text-blue-100">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{userStats.badges.length}</div>
              <div className="text-sm text-blue-100">Badges</div>
            </div>
          </div>
          
          {/* Progress to Next Level */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-1">
              <span>Level {userStats.level}</span>
              <span>{userStats.points}/{userStats.next_level_points} points</span>
            </div>
            <div className="w-full bg-blue-400 bg-opacity-30 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ 
                  width: `${(userStats.points % 100) / 100 * 100}%` 
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'challenges', label: 'Challenges', icon: Target },
          { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
          { id: 'badges', label: 'Badges', icon: Award }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors flex-1 justify-center ${
              activeTab === id
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Icon className="h-4 w-4 mr-2" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
                Your Impact
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <Heart className="h-5 w-5 text-green-600 mr-3" />
                    <span className="text-green-800">Helpful responses</span>
                  </div>
                  <span className="text-green-800 font-medium">{userStats.helpful_votes}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-blue-600 mr-3" />
                    <span className="text-blue-800">Community contributions</span>
                  </div>
                  <span className="text-blue-800 font-medium">{userStats.contributions}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-purple-600 mr-3" />
                    <span className="text-purple-800">Active streak</span>
                  </div>
                  <span className="text-purple-800 font-medium">{userStats.streak_days} days</span>
                </div>
              </div>
            </div>

            {/* Recent Badges */}
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Award className="h-5 w-5 mr-2 text-gold-600" />
                Recent Achievements
              </h3>
              {userStats.badges.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Complete challenges to earn your first badges!
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {userStats.badges.slice(0, 4).map((badge) => (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-lg bg-gradient-to-br ${getBadgeRarityColor(badge.rarity)} text-white text-center`}
                    >
                      <div className="text-2xl mb-1">{badge.icon}</div>
                      <div className="text-sm font-medium">{badge.name}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'challenges' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Active Challenges</h3>
              <div className="text-sm text-gray-600">
                Complete challenges to earn points and badges
              </div>
            </div>
            
            {challenges.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border">
                <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No active challenges</h3>
                <p className="text-gray-600">New challenges will appear here regularly!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {challenges.map((challenge) => (
                  <div
                    key={challenge.id}
                    className={`bg-white rounded-lg border p-6 ${
                      challenge.is_completed ? 'border-green-200 bg-green-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-1">
                          {challenge.title}
                        </h4>
                        <p className="text-gray-600 text-sm">{challenge.description}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${
                          challenge.type === 'daily' ? 'bg-blue-100 text-blue-800' :
                          challenge.type === 'weekly' ? 'bg-purple-100 text-purple-800' :
                          challenge.type === 'monthly' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {challenge.type}
                        </span>
                        
                        {challenge.is_completed && (
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <Award className="h-4 w-4 text-white" />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span>{challenge.progress}/{challenge.target}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`rounded-full h-2 transition-all duration-500 ${
                            challenge.is_completed ? 'bg-green-500' : 'bg-blue-500'
                          }`}
                          style={{ 
                            width: `${Math.min((challenge.progress / challenge.target) * 100, 100)}%` 
                          }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-yellow-600">
                        <Star className="h-4 w-4 mr-1" />
                        {challenge.points_reward} points
                      </div>
                      
                      <span className="text-gray-500">
                        {formatTimeLeft(challenge.expires_at)}
                      </span>
                    </div>
                    
                    {challenge.progress >= challenge.target && !challenge.is_completed && (
                      <button
                        onClick={() => completeChallenge(challenge.id)}
                        className="w-full mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Claim Reward
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="bg-white rounded-lg border">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Trophy className="h-5 w-5 mr-2 text-yellow-600" />
                Community Leaderboard
              </h3>
              <p className="text-gray-600 text-sm">Top contributors this month</p>
            </div>
            
            <div className="divide-y divide-gray-200">
              {leaderboard.map((entry, index) => (
                <div key={entry.rank} className="p-6 flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-100 text-gray-800' :
                      index === 2 ? 'bg-orange-100 text-orange-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {entry.rank}
                    </div>
                    
                    <div className="ml-4">
                      <p className="font-medium text-gray-900">{entry.anonymous_name}</p>
                      <p className="text-sm text-gray-600">
                        Level {entry.level} • {entry.badges_count} badges
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {entry.points.toLocaleString()} pts
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'badges' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Your Badge Collection</h3>
              <div className="text-sm text-gray-600">
                {userStats.badges.length} badges earned
              </div>
            </div>
            
            {userStats.badges.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border">
                <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No badges yet</h3>
                <p className="text-gray-600">Participate in the community to earn your first badges!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {userStats.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`p-6 rounded-lg bg-gradient-to-br ${getBadgeRarityColor(badge.rarity)} text-white text-center hover:scale-105 transition-transform cursor-pointer`}
                  >
                    <div className="text-4xl mb-3">{badge.icon}</div>
                    <h4 className="font-semibold mb-1">{badge.name}</h4>
                    <p className="text-sm opacity-90 mb-2">{badge.description}</p>
                    <p className="text-xs opacity-75">
                      Earned {new Date(badge.earned_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}