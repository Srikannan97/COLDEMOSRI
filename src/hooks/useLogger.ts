/**
 * Enhanced Logging Hook for HeartConnect Components
 * Provides structured logging utilities for React components with user context
 */

import { useCallback, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { logger } from '../lib/logger';

interface UseLoggerOptions {
  componentName: string;
  enablePerformanceTracking?: boolean;
  enableUserFlowTracking?: boolean;
  enableRenderTracking?: boolean;
}

export const useLogger = (options: UseLoggerOptions) => {
  const { user } = useAuth();
  const { 
    componentName, 
    enablePerformanceTracking = true,
    enableUserFlowTracking = true,
    enableRenderTracking = false 
  } = options;
  
  const renderCount = useRef(0);
  const mountTime = useRef<number>(0);
  const activeTimers = useRef<Set<string>>(new Set());
  const activeFlows = useRef<Set<string>>(new Set());

  // Component lifecycle logging
  useEffect(() => {
    mountTime.current = performance.now();
    logger.componentMount(componentName, { userId: user?.id });
    
    return () => {
      // Log component unmount
      const lifetimeDuration = performance.now() - mountTime.current;
      logger.componentUnmount(componentName);
      
      logger.performance(`component_lifetime_${componentName}`, lifetimeDuration);
      
      // Clean up any active timers and flows
      activeTimers.current.forEach(timer => {
        logger.endTimer(timer);
      });
      
      activeFlows.current.forEach(flow => {
        logger.endUserFlow(flow, 'abandoned', { reason: 'component_unmount' });
      });
      
      activeTimers.current.clear();
      activeFlows.current.clear();
    };
  }, [componentName, user?.id]);

  // Render tracking
  if (enableRenderTracking) {
    renderCount.current++;
    logger.renderCycle(componentName, 'render', { 
      renderCount: renderCount.current,
      userId: user?.id 
    });
  }

  // Enhanced logging methods with component context
  const logUserAction = useCallback((action: string, data?: any) => {
    logger.userAction(action, componentName, {
      ...data,
      userId: user?.id,
      timestamp: Date.now()
    });
  }, [componentName, user?.id]);

  const logError = useCallback((message: string, error?: any, data?: any) => {
    logger.error('component', `${componentName}: ${message}`, {
      error,
      ...data,
      userId: user?.id,
      componentName,
      stackTrace: error instanceof Error ? error.stack : undefined
    });
  }, [componentName, user?.id]);

  const logInfo = useCallback((message: string, data?: any) => {
    logger.info('component', `${componentName}: ${message}`, {
      ...data,
      userId: user?.id,
      componentName
    });
  }, [componentName, user?.id]);

  const logWarning = useCallback((message: string, data?: any) => {
    logger.warn('component', `${componentName}: ${message}`, {
      ...data,
      userId: user?.id,
      componentName
    });
  }, [componentName, user?.id]);

  const logDebug = useCallback((message: string, data?: any) => {
    logger.debug('component', `${componentName}: ${message}`, {
      ...data,
      userId: user?.id,
      componentName
    });
  }, [componentName, user?.id]);

  // Performance tracking
  const startTimer = useCallback((label: string) => {
    if (!enablePerformanceTracking) return '';
    
    const timerLabel = `${componentName}_${label}`;
    activeTimers.current.add(timerLabel);
    logger.startTimer(timerLabel);
    return timerLabel;
  }, [componentName, enablePerformanceTracking]);

  const endTimer = useCallback((timerLabel: string) => {
    if (!enablePerformanceTracking) return 0;
    
    activeTimers.current.delete(timerLabel);
    return logger.endTimer(timerLabel);
  }, [enablePerformanceTracking]);

  // User flow tracking
  const startUserFlow = useCallback((flowName: string, initialData?: any) => {
    if (!enableUserFlowTracking) return '';
    
    const fullFlowName = `${componentName}_${flowName}`;
    activeFlows.current.add(fullFlowName);
    logger.startUserFlow(fullFlowName, user?.id, {
      component: componentName,
      ...initialData
    });
    return fullFlowName;
  }, [componentName, user?.id, enableUserFlowTracking]);

  const trackFlowStep = useCallback((flowName: string, stepName: string, data?: any) => {
    if (!enableUserFlowTracking) return;
    
    const fullFlowName = flowName.includes(componentName) ? flowName : `${componentName}_${flowName}`;
    logger.trackFlowStep(fullFlowName, stepName, {
      component: componentName,
      ...data
    });
  }, [componentName, enableUserFlowTracking]);

  const endUserFlow = useCallback((flowName: string, outcome: 'success' | 'error' | 'abandoned' = 'success', data?: any) => {
    if (!enableUserFlowTracking) return;
    
    const fullFlowName = flowName.includes(componentName) ? flowName : `${componentName}_${flowName}`;
    activeFlows.current.delete(fullFlowName);
    logger.endUserFlow(fullFlowName, outcome, {
      component: componentName,
      ...data
    });
  }, [componentName, enableUserFlowTracking]);

  // API call logging
  const logApiCall = useCallback((method: string, url: string, payload?: any, response?: any) => {
    logger.apiCall(method, url, payload, response);
  }, []);

  // Database operation logging
  const logDatabaseOperation = useCallback((operation: string, table: string, data?: any) => {
    logger.databaseOperation(operation, table, {
      ...data,
      component: componentName,
      userId: user?.id
    });
  }, [componentName, user?.id]);

  // Navigation logging
  const logNavigation = useCallback((from: string, to: string, data?: any) => {
    logger.navigation(from, to, {
      ...data,
      component: componentName,
      userId: user?.id
    });
  }, [componentName, user?.id]);

  // Analytics event logging
  const logAnalyticsEvent = useCallback((event: string, properties?: any) => {
    logger.analyticsEvent(event, {
      ...properties,
      component: componentName,
      userId: user?.id
    }, user?.id);
  }, [componentName, user?.id]);

  // Security event logging
  const logSecurityEvent = useCallback((event: string, severity: 'low' | 'medium' | 'high', details?: any) => {
    logger.securityEvent(event, severity, {
      ...details,
      component: componentName,
      userId: user?.id
    });
  }, [componentName, user?.id]);

  // State change logging
  const logStateChange = useCallback((stateName: string, previousValue: any, newValue: any, data?: any) => {
    logDebug(`State change: ${stateName}`, {
      previousValue,
      newValue,
      ...data
    });
  }, [logDebug]);

  // Effect logging
  const logEffect = useCallback((effectName: string, dependencies?: any[], data?: any) => {
    logDebug(`Effect triggered: ${effectName}`, {
      dependencies,
      ...data
    });
  }, [logDebug]);

  return {
    // Basic logging
    logUserAction,
    logError,
    logInfo,
    logWarning,
    logDebug,
    
    // Performance tracking
    startTimer,
    endTimer,
    
    // User flow tracking
    startUserFlow,
    trackFlowStep,
    endUserFlow,
    
    // Specialized logging
    logApiCall,
    logDatabaseOperation,
    logNavigation,
    logAnalyticsEvent,
    logSecurityEvent,
    logStateChange,
    logEffect,
    
    // Component context
    componentName,
    userId: user?.id,
    renderCount: renderCount.current
  };
};

export default useLogger;