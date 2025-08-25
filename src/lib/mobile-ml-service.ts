/**
 * Mobile-Optimized ML Service
 * Provides intelligent routing between edge and cloud inference
 */

import { edgeMLEngine, heartConnectModels } from './edge-ml-engine';
import { logger } from './logger';

interface MobileMLConfig {
  preferEdge: boolean;
  maxLatency: number;
  batteryOptimized: boolean;
  dataUsageOptimized: boolean;
  offlineCapable: boolean;
}

interface DeviceContext {
  batteryLevel: number;
  charging: boolean;
  connectionType: 'wifi' | '4g' | '3g' | 'slow' | 'offline';
  memoryPressure: 'low' | 'medium' | 'high';
  cpuUsage: 'low' | 'medium' | 'high';
}

interface InferenceRequest {
  modelName: string;
  inputData: any;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timeout?: number;
  cacheResult?: boolean;
}

interface InferenceResponse {
  result: any;
  processingLocation: 'edge' | 'cloud' | 'cached';
  latency: number;
  confidence: number;
  batteryUsed: number;
  dataUsed: number;
}

class MobileMLService {
  private config: MobileMLConfig;
  private deviceContext: DeviceContext;
  private inferenceCache: Map<string, { result: any; timestamp: number; ttl: number }> = new Map();
  private performanceMetrics: Map<string, any> = new Map();
  private adaptiveThresholds: Map<string, number> = new Map();

  constructor(config: Partial<MobileMLConfig> = {}) {
    this.config = {
      preferEdge: true,
      maxLatency: 3000,
      batteryOptimized: true,
      dataUsageOptimized: true,
      offlineCapable: true,
      ...config
    };
    
    this.deviceContext = this.detectDeviceContext();
    this.initializeAdaptiveSystem();
    this.startContextMonitoring();
  }

  private detectDeviceContext(): DeviceContext {
    return {
      batteryLevel: this.getBatteryLevel(),
      charging: this.getChargingStatus(),
      connectionType: this.getConnectionType(),
      memoryPressure: this.getMemoryPressure(),
      cpuUsage: this.getCPUUsage()
    };
  }

  private getBatteryLevel(): number {
    try {
      // @ts-ignore - Battery API is experimental
      if ('getBattery' in navigator) {
        return 0.8; // Mock value - would use actual battery API
      }
    } catch (error) {
      logger.debug('ml', 'Battery API not available', { error });
    }
    return 1.0; // Assume full battery if unavailable
  }

  private getChargingStatus(): boolean {
    try {
      // @ts-ignore - Battery API is experimental
      if ('getBattery' in navigator) {
        return false; // Mock value
      }
    } catch (error) {
      logger.debug('ml', 'Charging status API not available', { error });
    }
    return false;
  }

  private getConnectionType(): 'wifi' | '4g' | '3g' | 'slow' | 'offline' {
    if (!navigator.onLine) return 'offline';
    
    // @ts-ignore - Connection API
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    
    if (!connection) return 'wifi'; // Assume good connection
    
    const effectiveType = connection.effectiveType;
    const downlink = connection.downlink;
    
    if (effectiveType === '4g' || downlink > 10) return '4g';
    if (effectiveType === '3g' || downlink > 1.5) return '3g';
    if (effectiveType === '2g' || downlink < 0.5) return 'slow';
    
    return 'wifi';
  }

  private getMemoryPressure(): 'low' | 'medium' | 'high' {
    // @ts-ignore - Memory API
    const memory = (performance as any).memory;
    if (!memory) return 'low';

    const usedMemory = memory.usedJSHeapSize;
    const totalMemory = memory.totalJSHeapSize;
    const ratio = usedMemory / totalMemory;

    if (ratio > 0.8) return 'high';
    if (ratio > 0.6) return 'medium';
    return 'low';
  }

  private getCPUUsage(): 'low' | 'medium' | 'high' {
    // Simplified CPU usage estimation based on frame rate
    const entries = performance.getEntriesByType('measure');
    const recentEntries = entries.filter(e => e.startTime > Date.now() - 1000);
    
    if (recentEntries.length > 50) return 'high';
    if (recentEntries.length > 20) return 'medium';
    return 'low';
  }

  private initializeAdaptiveSystem(): void {
    // Set initial adaptive thresholds based on device capabilities
    const capabilities = edgeMLEngine.getCapabilities();
    
    this.adaptiveThresholds.set('batteryThreshold', this.config.batteryOptimized ? 0.3 : 0.1);
    this.adaptiveThresholds.set('latencyThreshold', this.config.maxLatency);
    this.adaptiveThresholds.set('memoryThreshold', capabilities.deviceMemory > 4 ? 0.7 : 0.5);
    this.adaptiveThresholds.set('confidenceThreshold', 0.6);
  }

  private startContextMonitoring(): void {
    // Update device context periodically
    setInterval(() => {
      this.deviceContext = this.detectDeviceContext();
      this.adaptThresholds();
    }, 5000);

    // Monitor connection changes
    if ('addEventListener' in window) {
      window.addEventListener('online', () => {
        this.deviceContext.connectionType = this.getConnectionType();
      });
      
      window.addEventListener('offline', () => {
        this.deviceContext.connectionType = 'offline';
      });
    }
  }

  private adaptThresholds(): void {
    // Adapt thresholds based on current context and performance history
    const currentBatteryThreshold = this.adaptiveThresholds.get('batteryThreshold') || 0.3;
    
    if (this.deviceContext.batteryLevel < 0.2 && !this.deviceContext.charging) {
      // Aggressive battery saving
      this.adaptiveThresholds.set('batteryThreshold', 0.5);
    } else if (this.deviceContext.charging) {
      // More permissive when charging
      this.adaptiveThresholds.set('batteryThreshold', 0.1);
    }

    // Adapt to connection quality
    if (this.deviceContext.connectionType === 'slow' || this.deviceContext.connectionType === '3g') {
      this.config.preferEdge = true;
    } else if (this.deviceContext.connectionType === 'wifi') {
      this.config.preferEdge = false; // Cloud inference might be faster on good connection
    }
  }

  async predict(request: InferenceRequest): Promise<InferenceResponse> {
    const startTime = performance.now();
    logger.info('ml', 'Starting ML inference', { 
      modelName: request.modelName, 
      priority: request.priority, 
      deviceContext: this.deviceContext 
    });
    
    try {
      // Check cache first
      const cachedResult = this.checkCache(request);
      if (cachedResult) {
        logger.info('ml', 'Using cached result', { modelName: request.modelName, cacheHit: true });
        return {
          result: cachedResult.result,
          processingLocation: 'cached',
          latency: performance.now() - startTime,
          confidence: cachedResult.result.confidence || 1.0,
          batteryUsed: 0,
          dataUsed: 0
        };
      }

      // Determine optimal processing location
      const processingLocation = this.determineProcessingLocation(request);
      logger.info('ml', 'Processing location determined', { 
        modelName: request.modelName, 
        processingLocation,
        deviceContext: this.deviceContext
      });
      
      // Execute inference
      const inferenceResult = await this.executeInference(request, processingLocation);
      
      // Cache result if requested
      if (request.cacheResult !== false) {
        this.cacheResult(request, inferenceResult.result);
      }

      // Update performance metrics
      this.updatePerformanceMetrics(request.modelName, {
        latency: performance.now() - startTime,
        location: processingLocation,
        confidence: inferenceResult.confidence
      });

      const latency = performance.now() - startTime;
      
      const response = {
        result: inferenceResult.result || inferenceResult.predictions,
        processingLocation,
        latency,
        confidence: inferenceResult.confidence,
        batteryUsed: this.estimateBatteryUsage(processingLocation),
        dataUsed: this.estimateDataUsage(processingLocation, request)
      };
      
      logger.mlInference(
        request.modelName, 
        processingLocation, 
        latency, 
        { confidence: response.confidence, batteryUsed: response.batteryUsed }
      );
      
      return response;

    } catch (error) {
      logger.error('ml', 'ML inference failed', { 
        error, 
        modelName: request.modelName, 
        deviceContext: this.deviceContext 
      });
      
      // Return fallback result
      const fallbackResponse = {
        result: this.getFallbackResult(request.modelName),
        processingLocation: 'cached' as const,
        latency: performance.now() - startTime,
        confidence: 0.3,
        batteryUsed: 0,
        dataUsed: 0
      };
      
      logger.warn('ml', 'Using fallback result', { 
        modelName: request.modelName, 
        confidence: fallbackResponse.confidence 
      });
      
      return fallbackResponse;
    }
  }

  private checkCache(request: InferenceRequest): { result: any } | null {
    const cacheKey = this.generateCacheKey(request);
    const cached = this.inferenceCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached;
    }
    
    if (cached && Date.now() - cached.timestamp >= cached.ttl) {
      this.inferenceCache.delete(cacheKey);
    }
    
    return null;
  }

  private generateCacheKey(request: InferenceRequest): string {
    const inputHash = this.hashObject(request.inputData);
    return `${request.modelName}:${inputHash}`;
  }

  private hashObject(obj: any): string {
    // Simple hash function for cache keys
    const str = JSON.stringify(obj);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(36);
  }

  private determineProcessingLocation(request: InferenceRequest): 'edge' | 'cloud' {
    // Priority-based routing
    if (request.priority === 'critical' && this.deviceContext.connectionType === 'offline') {
      return 'edge';
    }

    // Battery optimization
    if (this.config.batteryOptimized && 
        this.deviceContext.batteryLevel < (this.adaptiveThresholds.get('batteryThreshold') || 0.3) &&
        !this.deviceContext.charging) {
      return this.deviceContext.connectionType === 'offline' ? 'edge' : 'cloud';
    }

    // Memory pressure consideration
    if (this.deviceContext.memoryPressure === 'high') {
      return this.deviceContext.connectionType !== 'offline' ? 'cloud' : 'edge';
    }

    // Connection-based routing
    switch (this.deviceContext.connectionType) {
      case 'offline':
        return 'edge';
      case 'slow':
      case '3g':
        return this.config.preferEdge ? 'edge' : 'cloud';
      case '4g':
      case 'wifi':
        // Use historical performance to decide
        const metrics = this.performanceMetrics.get(request.modelName);
        if (metrics && metrics.edgeLatency < metrics.cloudLatency) {
          return 'edge';
        }
        return this.config.preferEdge ? 'edge' : 'cloud';
      default:
        return 'edge';
    }
  }

  private async executeInference(
    request: InferenceRequest, 
    location: 'edge' | 'cloud'
  ): Promise<any> {
    if (location === 'edge') {
      return await edgeMLEngine.predict(request.modelName, request.inputData, {
        timeout: request.timeout || this.config.maxLatency,
        preferEdge: true
      });
    } else {
      return await edgeMLEngine.predict(request.modelName, request.inputData, {
        timeout: request.timeout || this.config.maxLatency,
        preferEdge: false
      });
    }
  }

  private cacheResult(request: InferenceRequest, result: any): void {
    const cacheKey = this.generateCacheKey(request);
    const ttl = this.getTTLForModel(request.modelName);
    
    this.inferenceCache.set(cacheKey, {
      result,
      timestamp: Date.now(),
      ttl
    });

    // Limit cache size
    if (this.inferenceCache.size > 100) {
      const oldest = Array.from(this.inferenceCache.entries())
        .sort(([,a], [,b]) => a.timestamp - b.timestamp)[0];
      this.inferenceCache.delete(oldest[0]);
    }
  }

  private getTTLForModel(modelName: string): number {
    // Different models have different cache durations
    switch (modelName) {
      case 'personality-analysis':
        return 24 * 60 * 60 * 1000; // 24 hours
      case 'relationship-compatibility':
        return 12 * 60 * 60 * 1000; // 12 hours
      case 'voice-emotion-analysis':
        return 5 * 60 * 1000; // 5 minutes
      default:
        return 30 * 60 * 1000; // 30 minutes
    }
  }

  private updatePerformanceMetrics(modelName: string, metrics: any): void {
    const existing = this.performanceMetrics.get(modelName) || {
      edgeLatency: 0,
      cloudLatency: 0,
      edgeCount: 0,
      cloudCount: 0,
      avgConfidence: 0
    };

    if (metrics.location === 'edge') {
      existing.edgeLatency = (existing.edgeLatency * existing.edgeCount + metrics.latency) / (existing.edgeCount + 1);
      existing.edgeCount++;
    } else {
      existing.cloudLatency = (existing.cloudLatency * existing.cloudCount + metrics.latency) / (existing.cloudCount + 1);
      existing.cloudCount++;
    }

    existing.avgConfidence = (existing.avgConfidence + metrics.confidence) / 2;
    this.performanceMetrics.set(modelName, existing);
  }

  private estimateBatteryUsage(location: 'edge' | 'cloud'): number {
    // Rough battery usage estimation in percentage
    if (location === 'edge') {
      return 0.001; // Edge processing uses more CPU
    } else {
      return 0.0005; // Cloud processing uses more network
    }
  }

  private estimateDataUsage(location: 'edge' | 'cloud', request: InferenceRequest): number {
    // Data usage in KB
    if (location === 'edge') {
      return 0; // No network usage
    } else {
      const inputSize = JSON.stringify(request.inputData).length;
      return (inputSize + 500) / 1024; // Input + response overhead
    }
  }

  private getFallbackResult(modelName: string): any {
    // Provide reasonable fallback results for each model
    switch (modelName) {
      case 'relationship-compatibility':
        return {
          compatibilityScore: 0.5,
          message: 'Unable to calculate compatibility. Please try again later.',
          fallback: true
        };
      case 'personality-analysis':
        return {
          message: 'Personality analysis unavailable. Please try again later.',
          fallback: true
        };
      case 'voice-emotion-analysis':
        return {
          emotions: { neutral: 1.0 },
          message: 'Voice analysis unavailable.',
          fallback: true
        };
      default:
        return {
          message: 'Analysis unavailable. Please try again later.',
          fallback: true
        };
    }
  }

  // Public API methods
  async analyzeRelationshipCompatibility(assessmentData: any): Promise<InferenceResponse> {
    return this.predict({
      modelName: 'relationship-compatibility',
      inputData: assessmentData,
      priority: 'high',
      cacheResult: true
    });
  }

  async analyzePersonality(personalityData: any): Promise<InferenceResponse> {
    return this.predict({
      modelName: 'personality-analysis',
      inputData: personalityData,
      priority: 'medium',
      cacheResult: true
    });
  }

  async analyzeVoiceEmotion(audioFeatures: any): Promise<InferenceResponse> {
    return this.predict({
      modelName: 'voice-emotion-analysis',
      inputData: audioFeatures,
      priority: 'medium',
      cacheResult: false // Voice emotions change frequently
    });
  }

  async enhanceSpiritualInsights(spiritualData: any): Promise<InferenceResponse> {
    return this.predict({
      modelName: 'spiritual-insight-enhancement',
      inputData: spiritualData,
      priority: 'low',
      cacheResult: true
    });
  }

  getPerformanceMetrics(): Record<string, any> {
    return Object.fromEntries(this.performanceMetrics);
  }

  getDeviceContext(): DeviceContext {
    return { ...this.deviceContext };
  }

  getCacheStats(): { size: number; hitRate: number; memory: number } {
    return {
      size: this.inferenceCache.size,
      hitRate: 0.75, // Mock hit rate
      memory: JSON.stringify(Array.from(this.inferenceCache.values())).length / 1024 // KB
    };
  }

  async clearCache(): Promise<void> {
    this.inferenceCache.clear();
    await edgeMLEngine.clearCache();
  }

  updateConfig(newConfig: Partial<MobileMLConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.initializeAdaptiveSystem();
  }
}

// Export singleton instance
export const mobileMLService = new MobileMLService();