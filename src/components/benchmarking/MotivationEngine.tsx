/**
 * Motivation & Engagement Engine
 * 
 * Gamification and motivation system for relationship progress
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import {
  Trophy,
  Star,
  Target,
  TrendingUp,
  Zap,
  Heart,
  Users,
  Award,
  Calendar,
  CheckCircle,
  ArrowUp,
  Sparkles,
  Clock,
  Gift
} from 'lucide-react';
import { UserMetrics, ComparisonResult } from '../../lib/benchmarking/statistical-engine';

interface Achievement {
  id: string;
  title: string;
  description: string;
  type: 'milestone' | 'streak' | 'improvement' | 'engagement' | 'peer_recognition';
  icon: string;
  earnedAt?: Date;
  progress: number;
  maxProgress: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  points: number;
  category: string;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special';
  difficulty: 'easy' | 'medium' | 'hard';
  timeframe: string;
  rewards: {
    points: number;
    badge?: string;
    specialReward?: string;
  };
  progress: number;
  maxProgress: number;
  isActive: boolean;
  expiresAt?: Date;
  requirements: string[];
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  requiredValue: number;
  currentValue: number;
  metric: string;
  category: string;
  rewards: {
    points: number;
    title?: string;
    badge?: string;
  };
  isCompleted: boolean;
  completedAt?: Date;
  nextMilestone?: Milestone;
}

interface MotivationEngineProps {
  userMetrics: UserMetrics;
  comparisonResult: ComparisonResult;
  achievements: Achievement[];
  challenges: Challenge[];
  milestones: Milestone[];
  totalPoints: number;
  currentLevel: number;
  pointsToNextLevel: number;
  onCompleteChallenge: (challengeId: string) => void;
  onShareAchievement: (achievementId: string) => void;
}

const MotivationEngine: React.FC<MotivationEngineProps> = ({
  userMetrics,
  comparisonResult,
  achievements,
  challenges,
  milestones,
  totalPoints,
  currentLevel,
  pointsToNextLevel,
  onCompleteChallenge,
  onShareAchievement
}) => {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [celebratingAchievement, setCelebratingAchievement] = useState<Achievement | null>(null);
  const [showMotivationalQuote, setShowMotivationalQuote] = useState(true);

  const recentAchievements = achievements
    .filter(a => a.earnedAt && new Date(a.earnedAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000)
    .sort((a, b) => (b.earnedAt?.getTime() || 0) - (a.earnedAt?.getTime() || 0))
    .slice(0, 3);

  const activeChallenges = challenges.filter(c => c.isActive && (!c.expiresAt || c.expiresAt > new Date()));
  const upcomingMilestones = milestones.filter(m => !m.isCompleted).slice(0, 3);

  const getRarityColor = (rarity: Achievement['rarity']) => {
    const colors = {
      common: 'bg-gray-100 text-gray-800 border-gray-300',
      uncommon: 'bg-green-100 text-green-800 border-green-300',
      rare: 'bg-blue-100 text-blue-800 border-blue-300',
      legendary: 'bg-purple-100 text-purple-800 border-purple-300'
    };
    return colors[rarity];
  };

  const getDifficultyColor = (difficulty: Challenge['difficulty']) => {
    const colors = {
      easy: 'text-green-600',
      medium: 'text-yellow-600',
      hard: 'text-red-600'
    };
    return colors[difficulty];
  };

  const motivationalQuotes = [
    "Every small step forward is progress worth celebrating.",
    "Your relationship journey is unique and valuable.",
    "Growth happens one conversation at a time.",
    "The strongest relationships are built through continuous learning.",
    "Your commitment to improvement inspires others."
  ];

  const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Celebration Modal */}
      {celebratingAchievement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-md mx-4">
            <CardContent className="text-center p-6">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-bold mb-2">Achievement Unlocked!</h3>
              <h4 className="text-lg font-semibold text-purple-600 mb-2">
                {celebratingAchievement.title}
              </h4>
              <p className="text-muted-foreground mb-4">
                {celebratingAchievement.description}
              </p>
              <Badge className={getRarityColor(celebratingAchievement.rarity) + ' mb-4'}>
                {celebratingAchievement.rarity.toUpperCase()}
              </Badge>
              <div className="flex gap-2 justify-center">
                <Button onClick={() => setCelebratingAchievement(null)}>Continue</Button>
                <Button 
                  variant="outline" 
                  onClick={() => onShareAchievement(celebratingAchievement.id)}
                >
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Motivational Quote */}
      {showMotivationalQuote && (
        <Alert className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <Sparkles className="h-4 w-4 text-purple-600" />
          <AlertDescription className="text-purple-800 font-medium">
            {randomQuote}
            <Button 
              variant="ghost" 
              size="sm" 
              className="ml-2 h-auto p-0 text-purple-600"
              onClick={() => setShowMotivationalQuote(false)}
            >
              ×
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Level Progress */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Level {currentLevel}
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-purple-600">{totalPoints.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Total Points</div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>Progress to Level {currentLevel + 1}</span>
              <span className="font-medium">{pointsToNextLevel} points remaining</span>
            </div>
            <Progress 
              value={Math.max(0, 100 - (pointsToNextLevel / (totalPoints + pointsToNextLevel)) * 100)} 
              className="h-3"
            />
          </div>
        </CardContent>
      </Card>

      {/* Main Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Recent Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentAchievements.length > 0 ? (
              <div className="space-y-3">
                {recentAchievements.map(achievement => (
                  <div key={achievement.id} className="p-3 border rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm">{achievement.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {achievement.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={getRarityColor(achievement.rarity) + ' text-xs'}>
                            {achievement.rarity}
                          </Badge>
                          <span className="text-xs text-yellow-600 font-medium">
                            +{achievement.points} pts
                          </span>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setCelebratingAchievement(achievement)}
                      >
                        <Sparkles className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Trophy className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-muted-foreground">
                  Complete challenges to earn achievements!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Challenges */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-500" />
              Active Challenges
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeChallenges.length > 0 ? (
              <div className="space-y-4">
                {activeChallenges.slice(0, 3).map(challenge => (
                  <div key={challenge.id} className="p-3 border rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-sm">{challenge.title}</h4>
                      <Badge variant="outline" className={getDifficultyColor(challenge.difficulty)}>
                        {challenge.difficulty}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      {challenge.description}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span>{challenge.progress}/{challenge.maxProgress}</span>
                      </div>
                      <Progress value={(challenge.progress / challenge.maxProgress) * 100} className="h-2" />
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-blue-600 font-medium">
                          +{challenge.rewards.points} pts
                        </span>
                        {challenge.expiresAt && (
                          <span className="text-xs text-muted-foreground">
                            <Clock className="h-3 w-3 inline mr-1" />
                            {Math.ceil((challenge.expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000))}d
                          </span>
                        )}
                      </div>
                      {challenge.progress >= challenge.maxProgress && (
                        <Button 
                          size="sm" 
                          onClick={() => onCompleteChallenge(challenge.id)}
                        >
                          Claim
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Target className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-muted-foreground">
                  New challenges coming soon!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Milestones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-purple-500" />
              Next Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingMilestones.length > 0 ? (
              <div className="space-y-4">
                {upcomingMilestones.map(milestone => (
                  <div key={milestone.id} className="p-3 border rounded-lg bg-purple-50">
                    <h4 className="font-semibold text-sm text-purple-800">
                      {milestone.title}
                    </h4>
                    <p className="text-xs text-purple-600 mt-1">
                      {milestone.description}
                    </p>
                    
                    <div className="space-y-2 mt-3">
                      <div className="flex justify-between text-xs text-purple-700">
                        <span>Progress</span>
                        <span>{milestone.currentValue}/{milestone.requiredValue}</span>
                      </div>
                      <Progress 
                        value={(milestone.currentValue / milestone.requiredValue) * 100} 
                        className="h-2"
                      />
                    </div>

                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs text-purple-600 font-medium">
                        +{milestone.rewards.points} pts
                      </span>
                      {milestone.rewards.badge && (
                        <Badge className="text-xs bg-purple-100 text-purple-800">
                          Badge: {milestone.rewards.badge}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Star className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-muted-foreground">
                  You're making great progress!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Peer Recognition */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-green-500" />
            Community Recognition
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <TrendingUp className="h-8 w-8 mx-auto text-green-600 mb-2" />
              <div className="text-2xl font-bold text-green-600">
                {Math.round(comparisonResult.userRanking.overall)}th
              </div>
              <div className="text-sm text-muted-foreground">Percentile Rank</div>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Heart className="h-8 w-8 mx-auto text-blue-600 mb-2" />
              <div className="text-2xl font-bold text-blue-600">
                {comparisonResult.strengths.length}
              </div>
              <div className="text-sm text-muted-foreground">Key Strengths</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Zap className="h-8 w-8 mx-auto text-purple-600 mb-2" />
              <div className="text-2xl font-bold text-purple-600">
                {Math.round((userMetrics.progressVelocity || 0) * 100) / 100}
              </div>
              <div className="text-sm text-muted-foreground">Progress Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inspirational Stories */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-pink-500" />
            Success Stories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-lg border">
              <h4 className="font-semibold text-pink-800 mb-2">
                "From Struggles to Strength"
              </h4>
              <p className="text-sm text-pink-700 mb-3">
                A couple similar to you improved their communication score by 40 points over 6 months 
                through consistent daily check-ins and weekly coaching sessions.
              </p>
              <Badge className="bg-pink-100 text-pink-800 text-xs">
                Similar Demographics
              </Badge>
            </div>
            
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border">
              <h4 className="font-semibold text-blue-800 mb-2">
                "Milestone Achievement"
              </h4>
              <p className="text-sm text-blue-700 mb-3">
                Couples who reached Level {currentLevel} typically see 60% improvement in 
                overall relationship satisfaction within the next 3 months.
              </p>
              <Badge className="bg-blue-100 text-blue-800 text-xs">
                Statistical Insight
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Celebration */}
      {comparisonResult.strengths.length > 0 && (
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardContent className="text-center py-6">
            <div className="text-4xl mb-3">✨</div>
            <h3 className="text-lg font-bold text-yellow-800 mb-2">
              Celebrating Your Progress!
            </h3>
            <p className="text-yellow-700 mb-4">
              You're excelling in {comparisonResult.strengths.length} key area{comparisonResult.strengths.length > 1 ? 's' : ''} 
              compared to similar couples. Your dedication to growth is making a real difference!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {comparisonResult.strengths.slice(0, 3).map((strength, index) => (
                <Badge key={index} className="bg-yellow-100 text-yellow-800">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  {strength.metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MotivationEngine;
