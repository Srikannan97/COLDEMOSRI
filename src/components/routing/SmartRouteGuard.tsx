import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { logger } from '../../lib/logger';
import JourneyTransitionManager from '../journey/JourneyTransitionManager';

interface SmartRouteGuardProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requiresJourney?: 'individual' | 'couples' | 'matchmaking' | 'any';
}

const SmartRouteGuard: React.FC<SmartRouteGuardProps> = ({
  children,
  allowedRoles = [],
  requiresJourney
}) => {
  const { user, loading, userJourney, determineUserJourney } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showJourneyTransition, setShowJourneyTransition] = useState(false);
  const [suggestedJourney, setSuggestedJourney] = useState<'individual' | 'couples' | 'matchmaking' | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    analyzeRouteAndJourney();
  }, [user, userJourney, location.pathname]);

  const analyzeRouteAndJourney = async () => {
    if (loading || !user || isAnalyzing) return;

    try {
      setIsAnalyzing(true);

      // Check if user needs journey determination
      let currentJourney = userJourney;
      if (!currentJourney && determineUserJourney) {
        currentJourney = await determineUserJourney(user, false);
      }

      // Analyze route compatibility with journey
      const routeJourneyMapping = {
        '/dashboard': 'couples',
        '/individual/dashboard': ['individual', 'matchmaking'],
        '/compatibility': ['individual', 'matchmaking'], // Partner-specific compatibility dashboards
        '/partners': ['individual', 'matchmaking'], // Partner management overview
        '/assessment': 'any',
        '/enhanced-assessment': 'any',
        '/profile': 'any',
        '/consents': 'any', // Allow any journey for consent form (users start as individual)
        '/onboarding': 'any', // Allow any journey for onboarding
        '/spiritual-data': 'any'
      } as const;

      const currentPath = location.pathname;

      // Handle parameterized routes like /compatibility/:partnerId
      let pathKey = currentPath;
      if (currentPath.startsWith('/compatibility/')) {
        pathKey = '/compatibility';
      }

      const expectedJourney = routeJourneyMapping[pathKey as keyof typeof routeJourneyMapping];
      
      if (currentJourney && expectedJourney && expectedJourney !== 'any') {
        const currentJourneyType = currentJourney.journeyType;
        
        // Check for journey mismatch
        if (Array.isArray(expectedJourney)) {
          if (!expectedJourney.includes(currentJourneyType)) {
            handleJourneyMismatch(currentJourneyType, expectedJourney[0], currentPath);
          }
        } else if (expectedJourney !== currentJourneyType) {
          handleJourneyMismatch(currentJourneyType, expectedJourney, currentPath);
        }
      }

      // Check for special routing scenarios
      checkSpecialRoutingScenarios(currentPath, currentJourney);

    } catch (error) {
      logger.error('route-guard', 'Failed to analyze route and journey', { error });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleJourneyMismatch = (
    currentJourney: string,
    expectedJourney: string,
    currentPath: string
  ) => {
    logger.info('route-guard', 'Journey mismatch detected', {
      currentJourney,
      expectedJourney,
      currentPath
    });

    // For critical mismatches, redirect immediately
    if (currentPath === '/dashboard' && currentJourney !== 'couples') {
      // User is on couples dashboard but not on couples journey
      logger.info('route-guard', 'Redirecting from couples dashboard to individual dashboard');
      navigate('/individual/dashboard?reason=journey_mismatch');
      return;
    }

    if (currentPath === '/individual/dashboard' && currentJourney === 'couples') {
      // User is on individual dashboard but on couples journey
      logger.info('route-guard', 'Redirecting from individual dashboard to couples dashboard');
      navigate('/dashboard?reason=journey_mismatch');
      return;
    }

    // For non-critical mismatches, show transition option
    setSuggestedJourney(expectedJourney as 'individual' | 'couples' | 'matchmaking');
  };

  const checkSpecialRoutingScenarios = (currentPath: string, currentJourney: any) => {
    // Check URL parameters for routing hints
    const urlParams = new URLSearchParams(location.search);
    const source = urlParams.get('source');
    const reason = urlParams.get('reason');
    const suggested = urlParams.get('suggested');

    // Handle assessment completion routing
    if (source === 'assessment_complete' && currentJourney) {
      const assessmentType = urlParams.get('type');
      const highlight = urlParams.get('highlight');

      // Set up dashboard to highlight relevant sections
      if (highlight && currentPath.includes('/dashboard')) {
        sessionStorage.setItem('dashboardHighlight', highlight);
      }
    }

    // Handle journey mismatch from URL
    if (reason === 'journey_mismatch' && suggested) {
      setSuggestedJourney(suggested as 'individual' | 'couples' | 'matchmaking');
      setShowJourneyTransition(true);
    }

    // Handle new user onboarding
    if (source === 'registration' || source === 'signup') {
      // For new users, we might want to show journey selection
      const isNewUser = !currentJourney?.completionStatus.assessmentComplete;
      if (isNewUser && currentPath.includes('/dashboard')) {
        sessionStorage.setItem('showOnboarding', 'true');
      }
    }
  };

  // If loading, show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // If no user, redirect to login/landing
  if (!user) {
    const publicRoutes = ['/', '/landing', '/landing/individual', '/landing/couples', '/landing/matchmaking'];
    if (!publicRoutes.includes(location.pathname)) {
      return <Navigate to="/" replace />;
    }
  }

  // Check role-based access
  if (user && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    logger.warn('route-guard', 'Access denied - insufficient role', {
      userRole: user.role,
      allowedRoles
    });
    return <Navigate to="/" replace />;
  }

  // Check journey requirements
  if (user && requiresJourney && requiresJourney !== 'any' && userJourney) {
    if (userJourney.journeyType !== requiresJourney) {
      const redirectPath = requiresJourney === 'couples' ? '/dashboard' : '/individual/dashboard';
      return <Navigate to={redirectPath} replace />;
    }
  }

  return (
    <>
      {children}
      
      {/* Journey Transition Modal */}
      {showJourneyTransition && suggestedJourney && userJourney && (
        <JourneyTransitionManager
          currentJourney={userJourney.journeyType}
          suggestedJourney={suggestedJourney}
          reason="route_mismatch"
          onClose={() => {
            setShowJourneyTransition(false);
            setSuggestedJourney(null);
          }}
          showAsModal={true}
        />
      )}
    </>
  );
};

export default SmartRouteGuard;