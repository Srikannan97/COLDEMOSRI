import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { logger } from '../../lib/logger';

const SmartDashboardSelector: React.FC = () => {
  const { user, userJourney, determineUserJourney, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      routeToAppropriateDashboard();
    }
  }, [user, userJourney, loading]);

  const routeToAppropriateDashboard = async () => {
    try {
      // If user not logged in, redirect to landing selector
      if (!user) {
        logger.info('dashboard-selector', 'No user found, redirecting to landing');
        navigate('/landing');
        return;
      }

      // Get or determine user journey
      let targetJourney = userJourney;
      if (!targetJourney && determineUserJourney) {
        logger.info('dashboard-selector', 'Determining user journey');
        targetJourney = await determineUserJourney(user, false);
      }

      // Route based on journey type
      if (targetJourney) {
        const dashboardPath = targetJourney.dashboardPath;
        const searchParams = new URLSearchParams({
          source: 'smart_routing',
          journey: targetJourney.journeyType,
          ...(targetJourney.isTransition && { transition: 'true' })
        });
        
        logger.info('dashboard-selector', 'Routing to dashboard', {
          journey: targetJourney.journeyType,
          path: dashboardPath,
          isTransition: targetJourney.isTransition
        });
        
        navigate(`${dashboardPath}?${searchParams.toString()}`, { replace: true });
      } else {
        // Fallback to individual dashboard if journey determination fails
        logger.warn('dashboard-selector', 'No journey determined, using individual dashboard fallback');
        navigate('/individual/dashboard?source=fallback');
      }
    } catch (error) {
      logger.error('dashboard-selector', 'Error in smart routing', { error });
      // Fallback routing
      navigate('/individual/dashboard?source=error_fallback');
    }
  };

  // Show loading state while determining route
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">
          {loading ? 'Loading your profile...' : 'Finding your perfect dashboard...'}
        </p>
      </div>
    </div>
  );
};

export default SmartDashboardSelector;