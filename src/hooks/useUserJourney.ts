import { useAuth } from '../contexts/AuthContext';
import { logger } from '../lib/logger';

export interface JourneyAnalysis {
  suggestedJourney: 'individual' | 'couples' | 'matchmaking';
  confidence: number; // 0-1 scale
  reasons: string[];
  nextSteps: string[];
}

export const useUserJourney = () => {
  const { user, userJourney, updateUserJourney, determineUserJourney } = useAuth();

  const analyzeUserIntent = async (): Promise<JourneyAnalysis> => {
    if (!user) {
      return {
        suggestedJourney: 'individual',
        confidence: 0.5,
        reasons: ['No user data available'],
        nextSteps: ['Complete profile setup']
      };
    }

    try {
      // Get current journey info
      const currentJourney = userJourney || await determineUserJourney?.(user, true);
      
      if (!currentJourney) {
        return {
          suggestedJourney: 'individual',
          confidence: 0.6,
          reasons: ['Unable to determine current journey'],
          nextSteps: ['Take personality assessment']
        };
      }

      const analysis: JourneyAnalysis = {
        suggestedJourney: currentJourney.journeyType,
        confidence: 0.7,
        reasons: [],
        nextSteps: []
      };

      // Analyze profile completion
      const { profileComplete, assessmentComplete, spiritualDataComplete } = currentJourney.completionStatus;
      
      if (!profileComplete) {
        analysis.nextSteps.push('Complete your profile (80%+ completion recommended)');
        analysis.confidence -= 0.1;
      }

      if (!assessmentComplete) {
        analysis.nextSteps.push('Take personality and relationship assessments');
        analysis.confidence -= 0.15;
      }

      // Analyze journey type recommendations
      if (currentJourney.journeyType === 'individual') {
        analysis.reasons.push('Focused on personal growth and self-discovery');
        
        if (profileComplete && assessmentComplete) {
          analysis.nextSteps.push('Consider exploring matchmaking features');
          analysis.nextSteps.push('Add spiritual insights for deeper analysis');
        } else {
          analysis.nextSteps.push('Complete assessments for personalized insights');
        }
      }

      if (currentJourney.journeyType === 'matchmaking') {
        analysis.reasons.push('Ready to find compatible matches');
        
        if (profileComplete && assessmentComplete) {
          analysis.confidence = 0.9;
          analysis.nextSteps.push('Browse compatibility gallery');
          analysis.nextSteps.push('Generate pair codes to connect with matches');
        } else {
          analysis.nextSteps.push('Complete profile and assessments for better matches');
          analysis.confidence = 0.6;
        }
      }

      if (currentJourney.journeyType === 'couples') {
        analysis.reasons.push('Working on relationship with partner');
        analysis.confidence = 0.9;
        analysis.nextSteps.push('Take couples assessments together');
        analysis.nextSteps.push('Explore relationship coaching features');
      }

      // Check for journey transition opportunities
      if (currentJourney.journeyType === 'individual' && profileComplete && assessmentComplete) {
        // Suggest matchmaking if profile is complete
        const matchmakingAnalysis: JourneyAnalysis = {
          suggestedJourney: 'matchmaking',
          confidence: 0.8,
          reasons: ['Profile is complete and ready for matching', 'Assessment provides compatibility data'],
          nextSteps: ['Switch to matchmaking journey', 'Explore compatibility features']
        };
        
        // Return matchmaking suggestion if current journey confidence is lower
        if (matchmakingAnalysis.confidence > analysis.confidence) {
          return matchmakingAnalysis;
        }
      }

      return analysis;

    } catch (error) {
      logger.error('user-journey-hook', 'Failed to analyze user intent', { error });
      return {
        suggestedJourney: 'individual',
        confidence: 0.5,
        reasons: ['Error analyzing user data'],
        nextSteps: ['Try refreshing or contact support']
      };
    }
  };

  const getJourneyTransitionRecommendation = async (): Promise<{
    shouldTransition: boolean;
    fromJourney: string;
    toJourney: string;
    reason: string;
  } | null> => {
    if (!userJourney) return null;

    const analysis = await analyzeUserIntent();
    
    if (analysis.suggestedJourney !== userJourney.journeyType && analysis.confidence > 0.75) {
      return {
        shouldTransition: true,
        fromJourney: userJourney.journeyType,
        toJourney: analysis.suggestedJourney,
        reason: analysis.reasons.join(', ')
      };
    }

    return null;
  };

  const getNextStepsForCurrentJourney = async (): Promise<string[]> => {
    const analysis = await analyzeUserIntent();
    return analysis.nextSteps;
  };

  return {
    userJourney,
    analyzeUserIntent,
    updateUserJourney,
    getJourneyTransitionRecommendation,
    getNextStepsForCurrentJourney,
    isJourneyComplete: userJourney?.completionStatus.profileComplete && userJourney?.completionStatus.assessmentComplete
  };
};

export default useUserJourney;