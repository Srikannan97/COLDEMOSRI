/**
 * Logging Demo Component
 * Demonstrates comprehensive logging capabilities for HeartConnect development
 * This component shows how to integrate logging throughout user interactions
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useLogger } from '../../hooks/useLogger';
import { logger } from '../../lib/logger';

interface LoggingDemoComponentProps {
  userId?: string;
  demoMode?: boolean;
}

const LoggingDemoComponent: React.FC<LoggingDemoComponentProps> = ({ 
  userId = 'demo-user-123',
  demoMode = true 
}) => {
  const {
    logUserAction,
    logError,
    logInfo,
    logWarning,
    startTimer,
    endTimer,
    startUserFlow,
    trackFlowStep,
    endUserFlow,
    logAnalyticsEvent,
    logStateChange
  } = useLogger({
    componentName: 'LoggingDemoComponent',
    enablePerformanceTracking: true,
    enableUserFlowTracking: true,
    enableRenderTracking: true
  });

  const [step, setStep] = useState(1);
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Demonstrate component lifecycle logging
  useEffect(() => {
    logInfo('Component initialized', { userId, demoMode });
    
    if (demoMode) {
      startDemoFlow();
    }
    
    return () => {
      logInfo('Component cleanup');
    };
  }, []);

  // Demonstrate state change logging
  useEffect(() => {
    logStateChange('step', step - 1, step, { userId });
  }, [step]);

  // Demonstrate user flow tracking
  const startDemoFlow = useCallback(() => {
    const flowName = startUserFlow('demo_user_journey', {
      demoMode,
      initialStep: step
    });
    
    trackFlowStep(flowName, 'demo_started');
    return flowName;
  }, [startUserFlow, trackFlowStep, demoMode, step]);

  // Demonstrate performance monitoring
  const simulateAPICall = useCallback(async () => {
    const timerId = startTimer('simulate_api_call');
    logUserAction('simulate_api_call_started', { step });
    
    setIsLoading(true);
    setError(null);
    
    try {
      trackFlowStep('demo_user_journey', 'api_call_started', { step });
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 500));
      
      // Simulate occasional errors for demo
      if (Math.random() > 0.8 && demoMode) {
        throw new Error('Simulated API error for demo purposes');
      }
      
      const mockData = {
        timestamp: new Date().toISOString(),
        step,
        message: `Data for step ${step}`,
        processingTime: Math.random() * 100 + 50
      };
      
      setData(mockData);
      trackFlowStep('demo_user_journey', 'api_call_success', { 
        step,
        dataReceived: !!mockData 
      });
      
      logAnalyticsEvent('demo_api_call_success', {
        step,
        responseTime: endTimer(timerId),
        dataSize: JSON.stringify(mockData).length
      });
      
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
      
      logError('API call failed', error, { step });
      trackFlowStep('demo_user_journey', 'api_call_failed', { step, error });
      
      logAnalyticsEvent('demo_api_call_failed', {
        step,
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime: endTimer(timerId)
      });
    } finally {
      setIsLoading(false);
    }
  }, [step, startTimer, endTimer, logUserAction, logError, logAnalyticsEvent, trackFlowStep, demoMode]);

  // Demonstrate user interaction logging
  const handleNextStep = useCallback(() => {
    logUserAction('next_step_clicked', { currentStep: step });
    
    const newStep = step + 1;
    setStep(newStep);
    
    trackFlowStep('demo_user_journey', 'step_advanced', {
      from: step,
      to: newStep
    });
    
    if (newStep > 5) {
      endUserFlow('demo_user_journey', 'success', {
        totalSteps: newStep,
        completedAt: new Date().toISOString()
      });
      
      logAnalyticsEvent('demo_journey_completed', {
        totalSteps: newStep,
        userId
      });
    }
  }, [step, logUserAction, trackFlowStep, endUserFlow, logAnalyticsEvent, userId]);

  const handlePreviousStep = useCallback(() => {
    if (step > 1) {
      logUserAction('previous_step_clicked', { currentStep: step });
      
      const newStep = step - 1;
      setStep(newStep);
      
      trackFlowStep('demo_user_journey', 'step_reversed', {
        from: step,
        to: newStep
      });
    }
  }, [step, logUserAction, trackFlowStep]);

  // Demonstrate error handling logging
  const simulateError = useCallback(() => {
    logUserAction('simulate_error_clicked');
    
    try {
      throw new Error('This is a simulated error for logging demonstration');
    } catch (error) {
      logError('Simulated error occurred', error, {
        step,
        intentional: true,
        timestamp: Date.now()
      });
      
      setError('Simulated error - check console for detailed logs');
    }
  }, [logError, step]);

  // Demonstrate warning logging
  const simulateWarning = useCallback(() => {
    logUserAction('simulate_warning_clicked');
    
    logWarning('This is a simulated warning', {
      step,
      warningType: 'demo',
      timestamp: Date.now()
    });
    
    // Show in UI as well
    alert('Warning logged - check console for details');
  }, [logWarning, step]);

  // Demonstrate memory and performance logging
  const checkPerformance = useCallback(() => {
    logUserAction('performance_check_clicked');
    
    // Log current memory usage if available
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory;
      logInfo('Memory usage check', {
        usedJSHeapSize: memoryInfo.usedJSHeapSize,
        totalJSHeapSize: memoryInfo.totalJSHeapSize,
        jsHeapSizeLimit: memoryInfo.jsHeapSizeLimit,
        step
      });
    }
    
    // Log timing information
    const timing = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (timing) {
      logInfo('Page performance metrics', {
        domContentLoaded: timing.domContentLoadedEventEnd - timing.domContentLoadedEventStart,
        loadComplete: timing.loadEventEnd - timing.loadEventStart,
        step
      });
    }
    
    logger.printLogSummary();
  }, [logUserAction, logInfo, step]);

  if (!demoMode) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          🔍 HeartConnect Logging System Demo
        </h2>
        <p className="text-gray-600">
          This component demonstrates comprehensive logging capabilities. 
          Open browser console to see detailed logs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current State */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-3">Current State</h3>
          <div className="space-y-2 text-sm">
            <div>Step: {step}</div>
            <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
            <div>Has Data: {data ? 'Yes' : 'No'}</div>
            <div>Error: {error || 'None'}</div>
          </div>
        </div>

        {/* Data Display */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-3">API Response Data</h3>
          {data ? (
            <pre className="text-xs bg-white p-2 rounded border overflow-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
          ) : (
            <div className="text-gray-500 text-sm">No data loaded</div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handlePreviousStep}
            disabled={step <= 1}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
          >
            ← Previous Step
          </button>
          
          <button
            onClick={handleNextStep}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Next Step →
          </button>
          
          <button
            onClick={simulateAPICall}
            disabled={isLoading}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          >
            {isLoading ? 'Loading...' : 'Simulate API Call'}
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={simulateError}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Simulate Error
          </button>
          
          <button
            onClick={simulateWarning}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Simulate Warning
          </button>
          
          <button
            onClick={checkPerformance}
            className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            Check Performance
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-red-800 font-medium">Error Occurred:</div>
          <div className="text-red-600 text-sm mt-1">{error}</div>
        </div>
      )}

      {/* Logging Instructions */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">Development Logging Features:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>User Actions:</strong> All button clicks and interactions are logged</li>
          <li>• <strong>Performance Timing:</strong> API calls and operations are timed</li>
          <li>• <strong>User Flow Tracking:</strong> Complete user journey is tracked with steps</li>
          <li>• <strong>State Changes:</strong> Component state changes are logged</li>
          <li>• <strong>Error Handling:</strong> Errors include stack traces and context</li>
          <li>• <strong>Analytics Events:</strong> User behavior is tracked for analysis</li>
          <li>• <strong>Memory Monitoring:</strong> Memory usage is tracked for performance</li>
        </ul>
        <div className="mt-2 text-sm text-blue-700">
          <strong>Console Commands:</strong> Use <code>window.heartConnectLogger</code> to access logger directly
        </div>
      </div>
    </div>
  );
};

export default LoggingDemoComponent;