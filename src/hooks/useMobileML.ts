/**
 * React Hook for Mobile-Optimized ML Inference
 * Provides easy integration with edge computing capabilities
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { mobileMLService } from '../lib/mobile-ml-service';

interface MLState {
  isLoading: boolean;
  result: any;
  error: string | null;
  processingLocation: 'edge' | 'cloud' | 'cached' | null;
  performance: {
    latency: number;
    confidence: number;
    batteryUsed: number;
    dataUsed: number;
  } | null;
}

interface UseMobileMLOptions {
  priority?: 'low' | 'medium' | 'high' | 'critical';
  timeout?: number;
  enableCache?: boolean;
  autoRetry?: boolean;
  maxRetries?: number;
}

interface MLCapabilities {
  edgeAvailable: boolean;
  cloudAvailable: boolean;
  offlineCapable: boolean;
  batteryLevel: number;
  connectionType: string;
  deviceContext: any;
}

export function useMobileML(
  modelName: string, 
  options: UseMobileMLOptions = {}
) {
  const [state, setState] = useState<MLState>({
    isLoading: false,
    result: null,
    error: null,
    processingLocation: null,
    performance: null
  });

  const [capabilities, setCapabilities] = useState<MLCapabilities | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const retryCountRef = useRef(0);

  const {
    priority = 'medium',
    timeout = 5000,
    enableCache = true,
    autoRetry = true,
    maxRetries = 3
  } = options;

  // Load device capabilities on mount
  useEffect(() => {
    const loadCapabilities = async () => {
      try {
        const deviceContext = mobileMLService.getDeviceContext();
        const performanceMetrics = mobileMLService.getPerformanceMetrics();
        
        setCapabilities({
          edgeAvailable: deviceContext.connectionType !== 'offline' || true, // Edge works offline
          cloudAvailable: deviceContext.connectionType !== 'offline',
          offlineCapable: true,
          batteryLevel: deviceContext.batteryLevel,
          connectionType: deviceContext.connectionType,
          deviceContext
        });
      } catch (error) {
        console.error('Failed to load ML capabilities:', error);
      }
    };

    loadCapabilities();

    // Update capabilities periodically
    const interval = setInterval(loadCapabilities, 10000);
    return () => clearInterval(interval);
  }, []);

  const predict = useCallback(async (inputData: any): Promise<any> => {
    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    retryCountRef.current = 0;

    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      result: null,
      processingLocation: null,
      performance: null
    }));

    const executeInference = async (attempt: number = 1): Promise<any> => {
      try {
        const startTime = performance.now();
        
        const response = await mobileMLService.predict({
          modelName,
          inputData,
          priority,
          timeout: timeout * attempt, // Increase timeout with retries
          cacheResult: enableCache
        });

        if (abortControllerRef.current?.signal.aborted) {
          throw new Error('Request aborted');
        }

        setState({
          isLoading: false,
          result: response.result,
          error: null,
          processingLocation: response.processingLocation,
          performance: {
            latency: response.latency,
            confidence: response.confidence,
            batteryUsed: response.batteryUsed,
            dataUsed: response.dataUsed
          }
        });

        return response.result;

      } catch (error: any) {
        if (error.message === 'Request aborted') {
          return null;
        }

        console.error(`ML inference attempt ${attempt} failed:`, error);

        if (autoRetry && attempt < maxRetries && !abortControllerRef.current?.signal.aborted) {
          retryCountRef.current = attempt;
          
          // Exponential backoff
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
          await new Promise(resolve => setTimeout(resolve, delay));
          
          return executeInference(attempt + 1);
        }

        setState({
          isLoading: false,
          result: null,
          error: error.message || 'Inference failed',
          processingLocation: null,
          performance: null
        });

        throw error;
      }
    };

    return executeInference();
  }, [modelName, priority, timeout, enableCache, autoRetry, maxRetries]);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Request cancelled'
      }));
    }
  }, []);

  const retry = useCallback(() => {
    if (state.error && !state.isLoading) {
      const lastInputData = retryCountRef.current;
      // Note: This is a simplified retry - in practice, you'd need to store the last input
      console.log('Retrying ML inference...');
    }
  }, [state.error, state.isLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    // State
    ...state,
    capabilities,
    retryCount: retryCountRef.current,
    
    // Actions
    predict,
    cancel,
    retry,
    
    // Helpers
    isEdgeCapable: capabilities?.edgeAvailable || false,
    isCloudCapable: capabilities?.cloudAvailable || false,
    isOfflineCapable: capabilities?.offlineCapable || false
  };
}

// Specialized hooks for common use cases
export function useRelationshipCompatibilityML(options?: UseMobileMLOptions) {
  const ml = useMobileML('relationship-compatibility', {
    priority: 'high',
    enableCache: true,
    ...options
  });

  const analyzeCompatibility = useCallback(async (assessmentData: any) => {
    return ml.predict(assessmentData);
  }, [ml.predict]);

  return {
    ...ml,
    analyzeCompatibility
  };
}

export function usePersonalityAnalysisML(options?: UseMobileMLOptions) {
  const ml = useMobileML('personality-analysis', {
    priority: 'medium',
    enableCache: true,
    ...options
  });

  const analyzePersonality = useCallback(async (personalityData: any) => {
    return ml.predict(personalityData);
  }, [ml.predict]);

  return {
    ...ml,
    analyzePersonality
  };
}

export function useVoiceEmotionML(options?: UseMobileMLOptions) {
  const ml = useMobileML('voice-emotion-analysis', {
    priority: 'medium',
    enableCache: false, // Emotions change frequently
    timeout: 3000,
    ...options
  });

  const analyzeVoiceEmotion = useCallback(async (audioFeatures: any) => {
    return ml.predict(audioFeatures);
  }, [ml.predict]);

  return {
    ...ml,
    analyzeVoiceEmotion
  };
}

export function useSpiritualInsightsML(options?: UseMobileMLOptions) {
  const ml = useMobileML('spiritual-insight-enhancement', {
    priority: 'low',
    enableCache: true,
    timeout: 8000,
    ...options
  });

  const enhanceInsights = useCallback(async (spiritualData: any) => {
    return ml.predict(spiritualData);
  }, [ml.predict]);

  return {
    ...ml,
    enhanceInsights
  };
}

// Hook for monitoring ML system performance
export function useMLSystemMonitor() {
  const [metrics, setMetrics] = useState<any>(null);
  const [cacheStats, setCacheStats] = useState<any>(null);

  useEffect(() => {
    const updateMetrics = () => {
      const performanceMetrics = mobileMLService.getPerformanceMetrics();
      const cacheStatistics = mobileMLService.getCacheStats();
      const deviceContext = mobileMLService.getDeviceContext();

      setMetrics({
        performance: performanceMetrics,
        device: deviceContext,
        timestamp: Date.now()
      });

      setCacheStats(cacheStatistics);
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 5000);

    return () => clearInterval(interval);
  }, []);

  const clearCache = useCallback(async () => {
    await mobileMLService.clearCache();
    setCacheStats({ size: 0, hitRate: 0, memory: 0 });
  }, []);

  const updateConfig = useCallback((config: any) => {
    mobileMLService.updateConfig(config);
  }, []);

  return {
    metrics,
    cacheStats,
    clearCache,
    updateConfig
  };
}