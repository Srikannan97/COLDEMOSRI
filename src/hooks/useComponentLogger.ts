/**
 * Component Logging Hook for Development Debugging
 * Provides automatic lifecycle and interaction logging for React components
 */

import React, { useEffect, useRef, useCallback } from 'react';
import { logger } from '../lib/logger';

interface ComponentLoggerOptions {
  componentName: string;
  logProps?: boolean;
  logState?: boolean;
  logRenders?: boolean;
  logLifecycle?: boolean;
  logInteractions?: boolean;
  logApiCalls?: boolean;
  logErrors?: boolean;
}

interface ComponentLoggerReturn {
  logMount: (props?: any) => void;
  logUnmount: (cleanup?: any) => void;
  logUpdate: (prevProps?: any, nextProps?: any, reason?: string) => void;
  logRender: (renderInfo?: any) => void;
  logInteraction: (action: string, data?: any) => void;
  logApiCall: (endpoint: string, method: string, data?: any) => void;
  logError: (error: Error | string, context?: string) => void;
  logState: (stateName: string, oldValue: any, newValue: any) => void;
  logPerformance: (operation: string, startTime: number) => void;
  startTimer: (operation: string) => () => void;
  logGroup: (title: string, collapsed?: boolean) => void;
  logGroupEnd: () => void;
}

export const useComponentLogger = (options: ComponentLoggerOptions): ComponentLoggerReturn => {
  const {
    componentName,
    logProps = true,
    logState = true,
    logRenders = true,
    logLifecycle = true,
    logInteractions = true,
    logApiCalls = true,
    logErrors = true
  } = options;

  const renderCountRef = useRef(0);
  const mountTimeRef = useRef(0);
  const timerRef = useRef<{ [key: string]: number }>({});

  // Auto-lifecycle logging
  useEffect(() => {
    mountTimeRef.current = performance.now();
    
    if (logLifecycle) {
      logger.lifecycle(componentName, 'MOUNT', { 
        timestamp: new Date().toISOString(),
        mountTime: mountTimeRef.current 
      });
    }

    return () => {
      if (logLifecycle) {
        const lifetimeMs = performance.now() - mountTimeRef.current;
        logger.lifecycle(componentName, 'UNMOUNT', { 
          lifetime: `${lifetimeMs.toFixed(2)}ms`,
          renderCount: renderCountRef.current 
        });
      }
    };
  }, [componentName, logLifecycle]);

  // Auto-render logging - Track renders without causing infinite loops
  const trackRender = useCallback(() => {
    renderCountRef.current++;
    
    if (logRenders) {
      logger.renderCycle(componentName, 'RENDER', {
        renderCount: renderCountRef.current,
        timestamp: new Date().toISOString()
      });
    }
  }, [componentName, logRenders]);
  
  // Call trackRender on every render but don't trigger re-renders
  trackRender();

  // Manual logging methods
  const logMount = useCallback((props?: any) => {
    if (logLifecycle) {
      logger.lifecycle(componentName, 'MOUNT_CUSTOM', { props });
    }
  }, [componentName, logLifecycle]);

  const logUnmount = useCallback((cleanup?: any) => {
    if (logLifecycle) {
      logger.lifecycle(componentName, 'UNMOUNT_CUSTOM', { cleanup });
    }
  }, [componentName, logLifecycle]);

  const logUpdate = useCallback((prevProps?: any, nextProps?: any, reason?: string) => {
    if (logProps) {
      logger.renderCycle(componentName, 'PROPS_UPDATE', {
        reason,
        prevProps: logProps ? prevProps : undefined,
        nextProps: logProps ? nextProps : undefined,
        renderCount: renderCountRef.current
      });
    }
  }, [componentName, logProps]);

  const logRender = useCallback((renderInfo?: any) => {
    if (logRenders) {
      logger.renderCycle(componentName, 'RENDER_CUSTOM', {
        renderCount: renderCountRef.current,
        ...renderInfo
      });
    }
  }, [componentName, logRenders]);

  const logInteraction = useCallback((action: string, data?: any) => {
    if (logInteractions) {
      logger.info('user-action', `${componentName}: ${action}`, data);
    }
  }, [componentName, logInteractions]);

  const logApiCall = useCallback((endpoint: string, method: string, data?: any) => {
    if (logApiCalls) {
      logger.info('api', `${componentName} → ${method} ${endpoint}`, data);
    }
  }, [componentName, logApiCalls]);

  const logError = useCallback((error: Error | string, context?: string) => {
    if (logErrors) {
      const errorMessage = error instanceof Error ? error.message : error;
      logger.error('error', `${componentName}: ${context || 'Error'}`, {
        error: errorMessage,
        stack: error instanceof Error ? error.stack : undefined
      });
    }
  }, [componentName, logErrors]);

  const logStateChange = useCallback((stateName: string, oldValue: any, newValue: any) => {
    if (logState) {
      logger.debug('render', `${componentName} State: ${stateName}`, {
        from: oldValue,
        to: newValue,
        changed: oldValue !== newValue
      });
    }
  }, [componentName, logState]);

  const logPerformance = useCallback((operation: string, startTime: number) => {
    const duration = performance.now() - startTime;
    logger.performance(`${componentName}: ${operation}`, duration);
  }, [componentName]);

  const startTimer = useCallback((operation: string) => {
    const startTime = performance.now();
    timerRef.current[operation] = startTime;
    
    return () => {
      const duration = performance.now() - startTime;
      logger.performance(`${componentName}: ${operation}`, duration);
      delete timerRef.current[operation];
    };
  }, [componentName]);

  const logGroup = useCallback((title: string, collapsed: boolean = false) => {
    logger.group(`${componentName}: ${title}`, collapsed);
  }, [componentName]);

  const logGroupEnd = useCallback(() => {
    logger.groupEnd();
  }, []);

  return {
    logMount,
    logUnmount,
    logUpdate,
    logRender,
    logInteraction,
    logApiCall,
    logError,
    logState: logStateChange,
    logPerformance,
    startTimer,
    logGroup,
    logGroupEnd
  };
};

// Higher-order component for automatic logging
export const withComponentLogger = <P extends object>(
  Component: React.ComponentType<P>,
  options: Omit<ComponentLoggerOptions, 'componentName'>
): React.ComponentType<P> => {
  const WrappedComponent: React.FC<P> = (props: P) => {
    const componentName = Component.displayName || Component.name || 'UnknownComponent';
    const logger = useComponentLogger({ ...options, componentName });

    // Log props changes
    const prevPropsRef = useRef<P>();
    useEffect(() => {
      if (prevPropsRef.current && options.logProps) {
        logger.logUpdate(prevPropsRef.current, props, 'Props changed');
      }
      prevPropsRef.current = props;
    }, [props, logger]);

    return React.createElement(Component, props);
  };

  WrappedComponent.displayName = `withLogger(${Component.displayName || Component.name})`;
  return WrappedComponent;
};