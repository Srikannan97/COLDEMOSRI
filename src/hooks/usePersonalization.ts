import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { personalizationEngine, BehaviorEvent } from '../lib/personalization-engine';

interface UsePersonalizationReturn {
  recommendations: any[];
  uiAdaptations: any;
  preferences: any;
  loading: boolean;
  trackEvent: (event: BehaviorEvent) => void;
  getPersonalizedContent: (content: any) => Promise<any>;
  refreshRecommendations: (context?: any) => Promise<void>;
}

export function usePersonalization(): UsePersonalizationReturn {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [uiAdaptations, setUiAdaptations] = useState<any>(null);
  const [preferences, setPreferences] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sessionStart] = useState(Date.now());

  // Initialize personalization on mount
  useEffect(() => {
    if (user) {
      initializePersonalization();
    }
  }, [user]);

  // Track session duration on unmount
  useEffect(() => {
    return () => {
      if (user) {
        const sessionDuration = Date.now() - sessionStart;
        trackEvent({
          type: 'session',
          timestamp: new Date(),
          duration: sessionDuration
        });
      }
    };
  }, [user, sessionStart]);

  const initializePersonalization = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Initialize profile
      const profile = await personalizationEngine.initializeProfile(user.id);
      
      // Set initial state
      setPreferences(profile.preferences);
      setUiAdaptations(profile.adaptations);
      setRecommendations(profile.recommendations.suggestedContent);
      
      // Apply UI adaptations
      applyUIAdaptations(profile.adaptations);
    } catch (error) {
      console.error('Error initialising personalisation:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyUIAdaptations = (adaptations: any) => {
    if (!adaptations) return;

    // Apply theme
    if (adaptations.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (adaptations.theme === 'light') {
      document.documentElement.classList.remove('dark');
    }

    // Apply font size
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px'
    };
    if (adaptations.fontSize) {
      document.documentElement.style.fontSize = fontSizeMap[adaptations.fontSize];
    }

    // Store complexity preference for components to use
    localStorage.setItem('ui-complexity', adaptations.complexity || 'standard');
  };

  const trackEvent = useCallback(async (event: BehaviourEvent) => {
    if (!user) return;

    try {
      await personalizationEngine.updateBehavior(user.id, event);
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  }, [user]);

  const getPersonalizedContent = useCallback(async (content: any) => {
    if (!user) return content;

    try {
      return await personalizationEngine.personalizeContent(user.id, content);
    } catch (error) {
      console.error('Error personalising content:', error);
      return content;
    }
  }, [user]);

  const refreshRecommendations = useCallback(async (context?: any) => {
    if (!user) return;

    try {
      const newRecommendations = await personalizationEngine.getRecommendations(
        user.id,
        context
      );
      setRecommendations(newRecommendations);
    } catch (error) {
      console.error('Error refreshing recommendations:', error);
    }
  }, [user]);

  return {
    recommendations,
    uiAdaptations,
    preferences,
    loading,
    trackEvent,
    getPersonalizedContent,
    refreshRecommendations
  };
}

// Hook for tracking feature usage
export function useFeatureTracking(featureName: string) {
  const { trackEvent } = usePersonalization();
  const [startTime] = useState(Date.now());

  useEffect(() => {
    // Track feature access
    trackEvent({
      type: 'feature_use',
      timestamp: new Date(),
      feature: featureName
    });

    // Track time spent on feature
    return () => {
      const timeSpent = Date.now() - startTime;
      trackEvent({
        type: 'interaction',
        timestamp: new Date(),
        pattern: `${featureName}_duration`,
        metadata: { duration: timeSpent }
      });
    };
  }, [featureName, trackEvent, startTime]);
}

// Hook for adaptive content loading
export function useAdaptiveContent(contentId: string) {
  const { getPersonalizedContent, preferences } = usePersonalization();
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContent();
  }, [contentId, preferences]);

  const loadContent = async () => {
    try {
      setLoading(true);
      
      // Fetch base content (mock implementation)
      const baseContent = await fetchContent(contentId);
      
      // Personalise it
      const personalizedContent = await getPersonalizedContent(baseContent);
      
      setContent(personalizedContent);
    } catch (error) {
      console.error('Error loading adaptive content:', error);
    } finally {
      setLoading(false);
    }
  };

  return { content, loading };
}

// Mock content fetcher - replace with actual implementation
async function fetchContent(contentId: string): Promise<any> {
  // This would fetch from your content API
  return {
    id: contentId,
    title: 'Sample Content',
    text: 'This is sample content that will be personalised.',
    type: 'article'
  };
}