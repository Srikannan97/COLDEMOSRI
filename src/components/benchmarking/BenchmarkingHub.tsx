/**
 * Benchmarking Hub - Main Integration Component
 * 
 * Integrates all benchmarking features with privacy protection
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, Shield, Users, TrendingUp, Brain, Target, Star } from 'lucide-react';

import PeerComparisonDashboard from './PeerComparisonDashboard';
import MotivationEngine from './MotivationEngine';
import { benchmarkingService } from '../../lib/benchmarking/benchmarking-service';
import { UserMetrics, ComparisonResult } from '../../lib/benchmarking/statistical-engine';
import { OutcomePrediction } from '../../lib/benchmarking/predictive-models';
import { supabase } from '../../lib/database';

interface BenchmarkingHubProps {
  userId: string;
  coupleId?: string;
}

interface BenchmarkingData {
  comparison: ComparisonResult;
  prediction?: OutcomePrediction;
  anonymizedId: string;
  privacyMetadata: {
    epsilon: number;
    peerGroupSize: number;
    confidenceLevel: number;
  };
}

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

const BenchmarkingHub: React.FC<BenchmarkingHubProps> = ({ userId, coupleId }) => {
  const [benchmarkingData, setBenchmarkingData] = useState<BenchmarkingData | null>(null);
  const [userMetrics, setUserMetrics] = useState<UserMetrics | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [gamificationData, setGamificationData] = useState({
    totalPoints: 0,
    currentLevel: 1,
    pointsToNextLevel: 100
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    initializeBenchmarking();
  }, [userId]);

  const initializeBenchmarking = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check privacy consent
      const { data: consentData } = await supabase
        .from('consents')
        .select('allow_analytics, allow_peer_comparison')
        .eq('user_id', userId)
        .single();

      if (!consentData?.allow_analytics || !consentData?.allow_peer_comparison) {
        setError('Privacy consent required for benchmarking features');
        return;
      }

      setPrivacyConsent(true);

      // Load benchmarking data
      await loadBenchmarkingData();
      await loadGamificationData();
      await loadAchievements();
      await loadChallenges();
      await loadMilestones();

    } catch (err) {
      console.error('Failed to initialize benchmarking:', err);
      setError('Failed to load benchmarking data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadBenchmarkingData = async () => {
    try {
      // First check cache
      const { data: cachedData } = await supabase
        .from('benchmarking_cache')
        .select('results')
        .eq('user_id', userId)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (cachedData) {
        const parsed = JSON.parse(cachedData.results);
        setBenchmarkingData(parsed);
        // Extract user metrics from comparison result
        setUserMetrics(createUserMetricsFromComparison(parsed.comparison));
        return;
      }

      // Generate new benchmarking report
      const data = await benchmarkingService.generateBenchmarkingReport(userId);
      setBenchmarkingData(data);
      
      // Extract user metrics
      const metrics = createUserMetricsFromComparison(data.comparison);
      setUserMetrics(metrics);

    } catch (err) {
      console.error('Failed to load benchmarking data:', err);
      throw err;
    }
  };

  const loadGamificationData = async () => {
    try {
      let { data: gamData, error } = await supabase
        .from('user_gamification')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code === 'PGRST116') {
        // Create new gamification record
        const { data: newGamData, error: insertError } = await supabase
          .from('user_gamification')
          .insert({
            user_id: userId,
            total_points: 0,
            current_level: 1,
            points_to_next_level: 100
          })
          .select()
          .single();
        
        if (insertError) throw insertError;
        gamData = newGamData;
      } else if (error) {
        throw error;
      }

      if (gamData) {
        setGamificationData({
          totalPoints: gamData.total_points,
          currentLevel: gamData.current_level,
          pointsToNextLevel: gamData.points_to_next_level
        });
      }
    } catch (err) {
      console.error('Failed to load gamification data:', err);
    }
  };

  const loadAchievements = async () => {
    try {
      const { data, error } = await supabase
        .from('user_achievements')
        .select('*')
        .eq('user_id', userId)
        .order('earned_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      const achievementList: Achievement[] = (data || []).map(item => ({
        id: item.achievement_id,
        title: item.title,
        description: item.description,
        type: item.achievement_type as Achievement['type'],
        icon: '🏆', // Would be based on category/type
        earnedAt: item.earned_at ? new Date(item.earned_at) : undefined,
        progress: item.progress,
        maxProgress: item.max_progress,
        rarity: item.rarity as Achievement['rarity'],
        points: item.points,
        category: item.category
      }));

      setAchievements(achievementList);

      // Add default achievements if none exist
      if (achievementList.length === 0) {
        await createDefaultAchievements();
      }
    } catch (err) {
      console.error('Failed to load achievements:', err);
    }
  };

  const loadChallenges = async () => {
    try {
      const { data, error } = await supabase
        .from('user_challenges')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const challengeList: Challenge[] = (data || []).map(item => ({
        id: item.challenge_id,
        title: item.title,
        description: item.description,
        type: item.challenge_type as Challenge['type'],
        difficulty: item.difficulty as Challenge['difficulty'],
        timeframe: item.timeframe,
        rewards: item.rewards as Challenge['rewards'],
        progress: item.progress,
        maxProgress: item.max_progress,
        isActive: item.is_active,
        expiresAt: item.expires_at ? new Date(item.expires_at) : undefined,
        requirements: item.requirements as string[]
      }));

      setChallenges(challengeList);

      // Create default challenges if none exist
      if (challengeList.length === 0) {
        await createDefaultChallenges();
      }
    } catch (err) {
      console.error('Failed to load challenges:', err);
    }
  };

  const loadMilestones = async () => {
    try {
      const { data, error } = await supabase
        .from('user_milestones')
        .select('*')
        .eq('user_id', userId)
        .order('is_completed', { ascending: true })
        .order('required_value', { ascending: true });

      if (error) throw error;

      const milestoneList: Milestone[] = (data || []).map(item => ({
        id: item.milestone_id,
        title: item.title,
        description: item.description,
        requiredValue: item.required_value,
        currentValue: item.current_value,
        metric: item.metric,
        category: item.category,
        rewards: item.rewards as Milestone['rewards'],
        isCompleted: item.is_completed,
        completedAt: item.completed_at ? new Date(item.completed_at) : undefined
      }));

      setMilestones(milestoneList);

      // Create default milestones if none exist
      if (milestoneList.length === 0) {
        await createDefaultMilestones();
      }
    } catch (err) {
      console.error('Failed to load milestones:', err);
    }
  };

  const createDefaultAchievements = async () => {
    const defaultAchievements = [
      {
        achievement_id: 'first_assessment',
        title: 'First Steps',
        description: 'Complete your first relationship assessment',
        achievement_type: 'milestone',
        category: 'assessment',
        rarity: 'common',
        points: 50,
        progress: 0,
        max_progress: 1
      },
      {
        achievement_id: 'week_streak',
        title: 'Consistent Learner',
        description: 'Complete activities for 7 days in a row',
        achievement_type: 'streak',
        category: 'engagement',
        rarity: 'uncommon',
        points: 100,
        progress: 0,
        max_progress: 7
      },
      {
        achievement_id: 'peer_top_25',
        title: 'Above Average',
        description: 'Rank in top 25% of your peer group',
        achievement_type: 'peer_recognition',
        category: 'performance',
        rarity: 'rare',
        points: 200,
        progress: 0,
        max_progress: 1
      }
    ];

    try {
      const { error } = await supabase
        .from('user_achievements')
        .insert(
          defaultAchievements.map(achievement => ({
            user_id: userId,
            ...achievement
          }))
        );

      if (error) throw error;
      await loadAchievements(); // Reload to get the created achievements
    } catch (err) {
      console.error('Failed to create default achievements:', err);
    }
  };

  const createDefaultChallenges = async () => {
    const defaultChallenges = [
      {
        challenge_id: 'daily_checkin',
        title: 'Daily Connection',
        description: 'Have a 10-minute check-in conversation with your partner',
        challenge_type: 'daily',
        difficulty: 'easy',
        timeframe: 'Today',
        progress: 0,
        max_progress: 1,
        rewards: { points: 25 },
        requirements: ['Both partners participate', 'Minimum 10 minutes'],
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      },
      {
        challenge_id: 'weekly_assessment',
        title: 'Progress Check',
        description: 'Complete a relationship assessment this week',
        challenge_type: 'weekly',
        difficulty: 'medium',
        timeframe: 'This Week',
        progress: 0,
        max_progress: 1,
        rewards: { points: 75, badge: 'Committed Learner' },
        requirements: ['Complete full assessment', 'Answer all questions honestly'],
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    try {
      const { error } = await supabase
        .from('user_challenges')
        .insert(
          defaultChallenges.map(challenge => ({
            user_id: userId,
            ...challenge
          }))
        );

      if (error) throw error;
      await loadChallenges(); // Reload to get the created challenges
    } catch (err) {
      console.error('Failed to create default challenges:', err);
    }
  };

  const createDefaultMilestones = async () => {
    const defaultMilestones = [
      {
        milestone_id: 'assessments_5',
        title: 'Assessment Explorer',
        description: 'Complete 5 relationship assessments',
        metric: 'assessment_count',
        category: 'learning',
        required_value: 5,
        current_value: 0,
        rewards: { points: 150, badge: 'Explorer' }
      },
      {
        milestone_id: 'communication_75',
        title: 'Communication Champion',
        description: 'Achieve communication score of 75 or higher',
        metric: 'communication_score',
        category: 'skills',
        required_value: 75,
        current_value: 0,
        rewards: { points: 200, title: 'Great Communicator' }
      },
      {
        milestone_id: 'coaching_sessions_10',
        title: 'Coaching Commitment',
        description: 'Complete 10 coaching tasks',
        metric: 'coaching_tasks',
        category: 'growth',
        required_value: 10,
        current_value: 0,
        rewards: { points: 250, badge: 'Dedicated Partner' }
      }
    ];

    try {
      const { error } = await supabase
        .from('user_milestones')
        .insert(
          defaultMilestones.map(milestone => ({
            user_id: userId,
            ...milestone
          }))
        );

      if (error) throw error;
      await loadMilestones(); // Reload to get the created milestones
    } catch (err) {
      console.error('Failed to create default milestones:', err);
    }
  };

  const createUserMetricsFromComparison = (comparison: ComparisonResult): UserMetrics => {
    // This would extract actual metrics from the comparison
    // For now, create placeholder metrics
    return {
      userId,
      anonymizedId: `anon_${Date.now()}`,
      profileCompleteness: 75,
      compatibilityScore: comparison.userRanking.byMetric.compatibilityScore || 65,
      communicationScore: comparison.userRanking.byMetric.communicationScore || 70,
      conflictResolutionScore: comparison.userRanking.byMetric.conflictResolutionScore || 60,
      intimacyScore: comparison.userRanking.byMetric.intimacyScore || 65,
      trustScore: comparison.userRanking.byMetric.trustScore || 70,
      overallRelationshipHealth: comparison.userRanking.overall,
      assessmentCount: 8,
      coachingEngagement: 65,
      progressVelocity: 5.2,
      demographicGroup: 'general',
      relationshipType: 'committed',
      goals: ['communication', 'trust', 'intimacy'],
      challenges: ['conflict_resolution'],
      timestamp: new Date()
    };
  };

  const handleCompleteChallenge = async (challengeId: string) => {
    try {
      // Mark challenge as completed
      const { error } = await supabase
        .from('user_challenges')
        .update({ 
          is_completed: true, 
          completed_at: new Date().toISOString() 
        })
        .eq('user_id', userId)
        .eq('challenge_id', challengeId);

      if (error) throw error;

      // Find the challenge to get reward points
      const challenge = challenges.find(c => c.id === challengeId);
      if (challenge) {
        // Update user points
        await updateUserPoints(challenge.rewards.points, `Completed challenge: ${challenge.title}`);
      }

      // Reload data
      await loadChallenges();
      await loadGamificationData();
    } catch (err) {
      console.error('Failed to complete challenge:', err);
    }
  };

  const handleShareAchievement = async (achievementId: string) => {
    // This would integrate with social sharing or internal sharing system
    console.log('Sharing achievement:', achievementId);
    // Could update achievement with share count, etc.
  };

  const updateUserPoints = async (points: number, reason: string) => {
    try {
      const { data, error } = await supabase
        .rpc('update_user_points', {
          user_uuid: userId,
          points_to_add: points,
          reason
        });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Failed to update user points:', err);
    }
  };

  const handleRefreshData = async () => {
    await initializeBenchmarking();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <h3 className="font-semibold mb-2">Analyzing Your Relationship Data</h3>
          <p className="text-muted-foreground">Generating privacy-protected benchmarks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="max-w-md mx-auto">
        <AlertDescription>
          {error}
          <Button variant="outline" className="mt-2 w-full" onClick={initializeBenchmarking}>
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!privacyConsent) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privacy Consent Required
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            Our benchmarking features help you understand your progress compared to similar couples 
            while maintaining complete privacy protection through:
          </p>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-600" />
              Differential privacy with statistical noise
            </li>
            <li className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-600" />
              K-anonymity ensuring groups of 5+ similar users
            </li>
            <li className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-600" />
              No individual identification possible
            </li>
          </ul>
          <Button onClick={() => setPrivacyConsent(true)} className="w-full">
            Enable Benchmarking Features
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!benchmarkingData || !userMetrics) {
    return (
      <Alert>
        <AlertDescription>
          Unable to generate benchmarking data. Please ensure you have completed at least one assessment.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Relationship Benchmarking</h1>
        <p className="text-muted-foreground">
          Compare your progress with similar couples while maintaining complete privacy protection.
        </p>
        <div className="flex items-center gap-4 mt-4">
          <Badge className="bg-green-100 text-green-800">
            <Shield className="h-3 w-3 mr-1" />
            Privacy Protected
          </Badge>
          <Badge variant="outline">
            <Users className="h-3 w-3 mr-1" />
            {benchmarkingData.privacyMetadata.peerGroupSize} peer couples
          </Badge>
          <Badge variant="outline">
            <TrendingUp className="h-3 w-3 mr-1" />
            {Math.round(benchmarkingData.privacyMetadata.confidenceLevel * 100)}% confidence
          </Badge>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Comparison
          </TabsTrigger>
          <TabsTrigger value="motivation" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Progress & Rewards
          </TabsTrigger>
          <TabsTrigger value="predictions" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Future Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <PeerComparisonDashboard
            userMetrics={userMetrics}
            comparisonResult={benchmarkingData.comparison}
            prediction={benchmarkingData.prediction}
            onRefreshData={handleRefreshData}
            privacyLevel="full"
          />
        </TabsContent>

        <TabsContent value="motivation">
          <MotivationEngine
            userMetrics={userMetrics}
            comparisonResult={benchmarkingData.comparison}
            achievements={achievements}
            challenges={challenges}
            milestones={milestones}
            totalPoints={gamificationData.totalPoints}
            currentLevel={gamificationData.currentLevel}
            pointsToNextLevel={gamificationData.pointsToNextLevel}
            onCompleteChallenge={handleCompleteChallenge}
            onShareAchievement={handleShareAchievement}
          />
        </TabsContent>

        <TabsContent value="predictions">
          <div className="space-y-6">
            {benchmarkingData.prediction ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-500" />
                    Predictive Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-2">
                        {Math.round(benchmarkingData.prediction.probability * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Success Probability
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {benchmarkingData.prediction.recommendations.length}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Recommended Actions
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600 mb-2">
                        {benchmarkingData.prediction.contributingFactors.filter(f => f.impact === 'positive').length}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Positive Factors
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Brain className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="font-medium text-gray-900 mb-2">Predictions Loading</h3>
                  <p className="text-gray-500">Complete more assessments to unlock predictive insights.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BenchmarkingHub;
