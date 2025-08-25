/**
 * Navigation Logging Hook
 * Provides comprehensive logging for all navigation actions
 */

import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { logger } from '../lib/logger';

export const useNavigationLogger = (componentName: string) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Log route changes
  useEffect(() => {
    logger.navigation('route_change', location.pathname, {
      search: location.search,
      hash: location.hash,
      state: location.state,
      component: componentName
    });

    // Log performance for route changes
    const startTime = performance.now();
    const timeoutId = setTimeout(() => {
      const loadTime = performance.now() - startTime;
      logger.performance(`route_load_${location.pathname.replace('/', '_')}`, loadTime);
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [location, componentName]);

  // Enhanced navigate function with logging
  const loggedNavigate = (to: string | number, options?: any, context?: string) => {
    if (typeof to === 'string') {
      logger.navigation('navigate_request', to, {
        from: location.pathname,
        context: context || componentName,
        options: options
      });
      const startTime = performance.now();
      
      navigate(to, options);
      
      // Log navigation performance
      setTimeout(() => {
        const navigationTime = performance.now() - startTime;
        logger.performance('navigation', navigationTime);
      }, 10);
    } else {
      logger.navigation('navigate_back', to.toString(), {
        from: location.pathname,
        context: context || componentName
      });
      navigate(to);
    }
  };

  return {
    loggedNavigate,
    currentPath: location.pathname,
    currentSearch: location.search,
    currentHash: location.hash
  };
};