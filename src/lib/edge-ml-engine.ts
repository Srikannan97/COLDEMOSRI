/**
 * Mobile-Optimized ML Inference Engine
 * Provides on-device ML processing with fallback to server-side processing
 */

interface MLModelConfig {
  modelUrl: string;
  inputShape: number[];
  outputClasses?: string[];
  threshold?: number;
  maxInferenceTime?: number;
}

interface EdgeMLCapabilities {
  webgl: boolean;
  webgpu: boolean;
  webAssembly: boolean;
  workers: boolean;
  indexedDB: boolean;
  deviceMemory: number;
  hardwareConcurrency: number;
}

interface InferenceResult {
  predictions: any;
  confidence: number;
  inferenceTime: number;
  processingLocation: 'edge' | 'cloud' | 'hybrid';
  modelVersion: string;
}

class EdgeMLEngine {
  private models: Map<string, any> = new Map();
  private capabilities: EdgeMLCapabilities;
  private modelCache: Map<string, any> = new Map();
  private inferenceWorker: Worker | null = null;

  constructor() {
    this.capabilities = this.detectCapabilities();
    this.initializeInferenceWorker();
  }

  private detectCapabilities(): EdgeMLCapabilities {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    
    return {
      webgl: !!gl,
      webgpu: 'gpu' in navigator,
      webAssembly: 'WebAssembly' in window,
      workers: 'Worker' in window,
      indexedDB: 'indexedDB' in window,
      deviceMemory: (navigator as any).deviceMemory || 4,
      hardwareConcurrency: navigator.hardwareConcurrency || 2
    };
  }

  private async initializeInferenceWorker() {
    if (this.capabilities.workers) {
      const workerBlob = new Blob([`
        // ML Inference Worker for background processing
        let tfjs = null;
        let models = new Map();

        self.onmessage = async function(e) {
          const { type, modelName, inputData, modelUrl, options } = e.data;
          
          try {
            switch (type) {
              case 'loadModel':
                await loadModel(modelName, modelUrl);
                self.postMessage({ type: 'modelLoaded', modelName, success: true });
                break;
                
              case 'predict':
                const result = await predict(modelName, inputData, options);
                self.postMessage({ type: 'prediction', result, success: true });
                break;
                
              case 'capabilities':
                self.postMessage({ 
                  type: 'capabilities', 
                  capabilities: {
                    webAssembly: 'WebAssembly' in self,
                    indexedDB: 'indexedDB' in self
                  }
                });
                break;
            }
          } catch (error) {
            self.postMessage({ 
              type: 'error', 
              error: error.message,
              context: type 
            });
          }
        };

        async function loadModel(name, url) {
          try {
            // Mock model loading for demonstration
            // In production, this would load actual TensorFlow.js models
            const mockModel = {
              name,
              url,
              loaded: true,
              predict: (input) => ({
                predictions: [0.8, 0.15, 0.05],
                shape: [1, 3]
              })
            };
            models.set(name, mockModel);
          } catch (error) {
            throw new Error('Failed to load model: ' + error.message);
          }
        }

        async function predict(modelName, inputData, options = {}) {
          const model = models.get(modelName);
          if (!model) {
            throw new Error('Model not loaded: ' + modelName);
          }

          const startTime = performance.now();
          
          // Mock prediction - in production, this would use actual ML models
          const predictions = model.predict(inputData);
          
          const inferenceTime = performance.now() - startTime;
          
          return {
            predictions: predictions.predictions,
            confidence: Math.max(...predictions.predictions),
            inferenceTime,
            modelVersion: '1.0.0'
          };
        }
      `], { type: 'application/javascript' });

      this.inferenceWorker = new Worker(URL.createObjectURL(workerBlob));
    }
  }

  async loadModel(modelName: string, config: MLModelConfig): Promise<boolean> {
    try {
      // Check if model is already cached
      if (this.modelCache.has(modelName)) {
        return true;
      }

      // Determine best loading strategy based on capabilities
      const loadingStrategy = this.determineLoadingStrategy(config);
      
      if (loadingStrategy === 'edge' && this.inferenceWorker) {
        return new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            reject(new Error('Model loading timeout'));
          }, 30000);

          const handleMessage = (e: MessageEvent) => {
            if (e.data.type === 'modelLoaded' && e.data.modelName === modelName) {
              clearTimeout(timeout);
              this.inferenceWorker?.removeEventListener('message', handleMessage);
              this.modelCache.set(modelName, { loaded: true, config });
              resolve(e.data.success);
            } else if (e.data.type === 'error') {
              clearTimeout(timeout);
              this.inferenceWorker?.removeEventListener('message', handleMessage);
              reject(new Error(e.data.error));
            }
          };

          this.inferenceWorker!.addEventListener('message', handleMessage);
          this.inferenceWorker!.postMessage({
            type: 'loadModel',
            modelName,
            modelUrl: config.modelUrl
          });
        });
      }

      // Fallback to cloud loading
      return await this.loadCloudModel(modelName, config);
      
    } catch (error) {
      console.error(`Failed to load model ${modelName}:`, error);
      return false;
    }
  }

  private determineLoadingStrategy(config: MLModelConfig): 'edge' | 'cloud' | 'hybrid' {
    // Decision logic based on device capabilities and model requirements
    const modelSizeEstimate = this.estimateModelSize(config);
    const memoryAvailable = this.capabilities.deviceMemory * 1024 * 1024 * 1024; // GB to bytes
    const memoryThreshold = memoryAvailable * 0.3; // Use max 30% of available memory

    if (!this.capabilities.webAssembly || !this.capabilities.workers) {
      return 'cloud';
    }

    if (modelSizeEstimate > memoryThreshold) {
      return 'hybrid'; // Use quantized models or streaming
    }

    if (this.capabilities.webgl || this.capabilities.webgpu) {
      return 'edge';
    }

    return 'cloud';
  }

  private estimateModelSize(config: MLModelConfig): number {
    // Rough estimation based on input shape and typical model architectures
    const inputSize = config.inputShape.reduce((a, b) => a * b, 1);
    const estimatedParams = inputSize * 1000; // Rough estimate
    return estimatedParams * 4; // 4 bytes per float32 parameter
  }

  private async loadCloudModel(modelName: string, config: MLModelConfig): Promise<boolean> {
    try {
      // Mock cloud model registration
      this.modelCache.set(modelName, { 
        loaded: true, 
        config, 
        cloudOnly: true 
      });
      return true;
    } catch (error) {
      console.error('Cloud model loading failed:', error);
      return false;
    }
  }

  async predict(
    modelName: string, 
    inputData: any, 
    options: { timeout?: number; preferEdge?: boolean } = {}
  ): Promise<InferenceResult> {
    const model = this.modelCache.get(modelName);
    if (!model) {
      throw new Error(`Model ${modelName} not loaded`);
    }

    const startTime = performance.now();
    const timeout = options.timeout || 5000;

    try {
      // Try edge inference first if available and preferred
      if (!model.cloudOnly && this.inferenceWorker && options.preferEdge !== false) {
        const result = await this.edgeInference(modelName, inputData, timeout);
        if (result) {
          return {
            ...result,
            processingLocation: 'edge',
            inferenceTime: performance.now() - startTime
          };
        }
      }

      // Fallback to cloud inference
      return await this.cloudInference(modelName, inputData, timeout);
      
    } catch (error) {
      console.error('Inference failed:', error);
      
      // Final fallback with mock result
      return {
        predictions: this.generateFallbackPrediction(modelName),
        confidence: 0.5,
        inferenceTime: performance.now() - startTime,
        processingLocation: 'hybrid',
        modelVersion: '1.0.0-fallback'
      };
    }
  }

  private async edgeInference(
    modelName: string, 
    inputData: any, 
    timeout: number
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error('Edge inference timeout'));
      }, timeout);

      const handleMessage = (e: MessageEvent) => {
        if (e.data.type === 'prediction') {
          clearTimeout(timeoutId);
          this.inferenceWorker?.removeEventListener('message', handleMessage);
          resolve(e.data.result);
        } else if (e.data.type === 'error') {
          clearTimeout(timeoutId);
          this.inferenceWorker?.removeEventListener('message', handleMessage);
          reject(new Error(e.data.error));
        }
      };

      this.inferenceWorker!.addEventListener('message', handleMessage);
      this.inferenceWorker!.postMessage({
        type: 'predict',
        modelName,
        inputData
      });
    });
  }

  private async cloudInference(
    modelName: string, 
    inputData: any, 
    timeout: number
  ): Promise<InferenceResult> {
    const startTime = performance.now();
    
    // Mock cloud inference - in production, this would call actual ML API
    await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
    
    return {
      predictions: this.generateMockPrediction(modelName, inputData),
      confidence: 0.75 + Math.random() * 0.2,
      inferenceTime: performance.now() - startTime,
      processingLocation: 'cloud',
      modelVersion: '1.0.0'
    };
  }

  private generateMockPrediction(modelName: string, inputData: any): any {
    switch (modelName) {
      case 'relationship-compatibility':
        return {
          compatibilityScore: Math.random() * 0.4 + 0.6,
          dimensions: {
            communication: Math.random() * 0.3 + 0.7,
            emotional: Math.random() * 0.3 + 0.6,
            lifestyle: Math.random() * 0.4 + 0.5,
            values: Math.random() * 0.3 + 0.65
          }
        };
      
      case 'personality-analysis':
        return {
          mbti: 'ENFJ',
          traits: {
            openness: Math.random() * 0.4 + 0.5,
            conscientiousness: Math.random() * 0.4 + 0.5,
            extraversion: Math.random() * 0.6 + 0.2,
            agreeableness: Math.random() * 0.3 + 0.6,
            neuroticism: Math.random() * 0.5 + 0.2
          }
        };
      
      case 'voice-emotion-analysis':
        return {
          emotions: {
            happiness: Math.random() * 0.4 + 0.3,
            sadness: Math.random() * 0.2 + 0.1,
            anger: Math.random() * 0.1 + 0.05,
            fear: Math.random() * 0.1 + 0.05,
            surprise: Math.random() * 0.2 + 0.1,
            neutral: Math.random() * 0.3 + 0.2
          },
          dominantEmotion: 'happiness'
        };
      
      default:
        return {
          classification: 'positive',
          confidence: Math.random() * 0.3 + 0.6
        };
    }
  }

  private generateFallbackPrediction(modelName: string): any {
    return {
      fallback: true,
      message: `Fallback prediction for ${modelName}`,
      confidence: 0.3
    };
  }

  async preloadModels(modelConfigs: Record<string, MLModelConfig>): Promise<void> {
    console.log('Preloading ML models for offline capability...');
    
    const loadPromises = Object.entries(modelConfigs).map(async ([name, config]) => {
      try {
        const success = await this.loadModel(name, config);
        console.log(`Model ${name}: ${success ? 'loaded' : 'failed'}`);
        return { name, success };
      } catch (error) {
        console.error(`Failed to preload ${name}:`, error);
        return { name, success: false };
      }
    });

    const results = await Promise.all(loadPromises);
    const successful = results.filter(r => r.success).length;
    
    console.log(`Preloaded ${successful}/${results.length} models`);
  }

  getCapabilities(): EdgeMLCapabilities {
    return { ...this.capabilities };
  }

  getCacheStatus(): { modelName: string; loaded: boolean; cloudOnly?: boolean }[] {
    return Array.from(this.modelCache.entries()).map(([name, model]) => ({
      modelName: name,
      loaded: model.loaded,
      cloudOnly: model.cloudOnly
    }));
  }

  async clearCache(): Promise<void> {
    this.modelCache.clear();
    
    if (this.capabilities.indexedDB) {
      try {
        const request = indexedDB.deleteDatabase('HeartConnectML');
        await new Promise((resolve, reject) => {
          request.onsuccess = () => resolve(undefined);
          request.onerror = () => reject(request.error);
        });
      } catch (error) {
        console.error('Failed to clear IndexedDB cache:', error);
      }
    }
  }

  destroy(): void {
    if (this.inferenceWorker) {
      this.inferenceWorker.terminate();
      this.inferenceWorker = null;
    }
    this.models.clear();
    this.modelCache.clear();
  }
}

// Singleton instance for app-wide use
export const edgeMLEngine = new EdgeMLEngine();

// Model configurations for HeartConnect
export const heartConnectModels: Record<string, MLModelConfig> = {
  'relationship-compatibility': {
    modelUrl: '/models/relationship-compatibility-v1.json',
    inputShape: [1, 63], // 63 assessment questions
    threshold: 0.6,
    maxInferenceTime: 1000
  },
  'personality-analysis': {
    modelUrl: '/models/personality-analysis-v1.json',
    inputShape: [1, 38], // 38 personality questions
    threshold: 0.7,
    maxInferenceTime: 800
  },
  'voice-emotion-analysis': {
    modelUrl: '/models/voice-emotion-v1.json',
    inputShape: [1, 128], // Audio feature vector
    outputClasses: ['happiness', 'sadness', 'anger', 'fear', 'surprise', 'neutral'],
    threshold: 0.5,
    maxInferenceTime: 2000
  },
  'spiritual-insight-enhancement': {
    modelUrl: '/models/spiritual-insights-v1.json',
    inputShape: [1, 256], // Combined spiritual data features
    threshold: 0.6,
    maxInferenceTime: 1500
  }
};

// Initialize models when the module loads
if (typeof window !== 'undefined') {
  // Preload models after a short delay to avoid blocking initial app load
  setTimeout(() => {
    edgeMLEngine.preloadModels(heartConnectModels);
  }, 2000);
}