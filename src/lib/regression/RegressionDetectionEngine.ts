import { 
  RegressionMetric, 
  RegressionAlert, 
  DetectionResult, 
  RegressionSeverity,
  RegressionConfig,
  RiskFactor 
} from './types';
import { BaseDetector } from './detectors/BaseDetector';
import { TrendAnalysisDetector } from './detectors/TrendAnalysisDetector';
import { PatternRecognitionDetector } from './detectors/PatternRecognitionDetector';
import { MLModelDetector } from './detectors/MLModelDetector';

export class RegressionDetectionEngine {
  private detectors: Map<string, BaseDetector>;
  private config: RegressionConfig;
  private isRunning: boolean;
  private monitoringInterval?: NodeJS.Timeout;

  constructor(config?: Partial<RegressionConfig>) {
    this.detectors = new Map();
    this.config = this.getDefaultConfig();
    this.isRunning = false;

    if (config) {
      this.updateConfig(config);
    }

    this.initializeDetectors();
  }

  private getDefaultConfig(): RegressionConfig {
    return {
      detectionThresholds: {
        mild: 0.3,
        moderate: 0.5,
        severe: 0.7,
        critical: 0.85
      },
      monitoringFrequency: 3600000, // 1 hour in milliseconds
      alertEscalationTimes: {
        mild: 24 * 60 * 60 * 1000,      // 24 hours
        moderate: 8 * 60 * 60 * 1000,   // 8 hours
        severe: 2 * 60 * 60 * 1000,     // 2 hours
        critical: 15 * 60 * 1000        // 15 minutes
      },
      coachResponseTimes: {
        mild: 48 * 60 * 60 * 1000,      // 48 hours
        moderate: 12 * 60 * 60 * 1000,  // 12 hours
        severe: 4 * 60 * 60 * 1000,     // 4 hours
        critical: 30 * 60 * 1000        // 30 minutes
      },
      enabledDetectors: ['TrendAnalysisDetector', 'PatternRecognitionDetector', 'MLModelDetector'],
      riskFactorWeights: {
        communication: 0.9,
        intimacy: 0.8,
        trust: 0.95,
        commitment: 0.85,
        conflict: 0.7,
        external_stress: 0.6
      }
    };
  }

  private initializeDetectors(): void {
    // Initialize all available detectors
    const detectors = [
      new TrendAnalysisDetector(),
      new PatternRecognitionDetector(),
      new MLModelDetector()
    ];

    detectors.forEach(detector => {
      this.detectors.set(detector.getName(), detector);
      
      // Enable/disable based on config
      const isEnabled = this.config.enabledDetectors.includes(detector.getName());
      detector.setEnabled(isEnabled);
    });
  }

  async detectRegression(
    coupleId: string,
    metrics: RegressionMetric[],
    historicalData?: any[],
    context?: any
  ): Promise<RegressionAlert | null> {
    try {
      console.log(`Running regression detection for couple ${coupleId} with ${metrics.length} metrics`);

      // Run all enabled detectors
      const detectionResults = await this.runDetectors(metrics, historicalData, context);
      
      // Combine results using ensemble method
      const combinedResult = this.combineDetectionResults(detectionResults);
      
      // Check if regression threshold is met
      if (!combinedResult.isRegression) {
        console.log(`No regression detected for couple ${coupleId}`);
        return null;
      }

      // Create regression alert
      const alert = await this.createRegressionAlert(
        coupleId,
        combinedResult,
        detectionResults
      );

      console.log(`Regression alert created for couple ${coupleId}: ${alert.severity} severity`);
      
      return alert;
    } catch (error) {
      console.error('Regression detection failed:', error);
      return null;
    }
  }

  private async runDetectors(
    metrics: RegressionMetric[],
    historicalData?: any[],
    context?: any
  ): Promise<DetectionResult[]> {
    const results: DetectionResult[] = [];
    
    for (const [name, detector] of this.detectors) {
      if (!detector.isEnabled()) {
        continue;
      }

      try {
        const startTime = Date.now();
        const result = await detector.detect(metrics, historicalData || [], context);
        const executionTime = Date.now() - startTime;
        
        console.log(`${name} completed in ${executionTime}ms: ${result.isRegression ? 'REGRESSION' : 'NO REGRESSION'}`);
        
        results.push({
          ...result,
          detectorName: name,
          executionTime
        } as DetectionResult & { detectorName: string; executionTime: number });
      } catch (error) {
        console.error(`Detector ${name} failed:`, error);
        // Continue with other detectors
      }
    }

    return results;
  }

  private combineDetectionResults(results: DetectionResult[]): DetectionResult {
    if (results.length === 0) {
      return {
        isRegression: false,
        confidence: 0,
        severity: RegressionSeverity.MILD,
        riskFactors: [],
        recommendedActions: [],
        alertData: {
          description: 'No detection results available',
          confidence: 0,
          riskFactors: []
        }
      };
    }

    // Ensemble method: Weighted voting with confidence scores
    let totalRegressionScore = 0;
    let totalWeight = 0;
    const allRiskFactors: RiskFactor[] = [];
    const allRecommendations: string[] = [];

    for (const result of results) {
      if (result.isRegression) {
        const detectorName = (result as any).detectorName;
        const detector = this.detectors.get(detectorName);
        const weight = detector ? detector.getWeight() : 1.0;
        
        // Weight by detector weight and confidence
        const effectiveWeight = weight * result.confidence;
        totalRegressionScore += this.severityToScore(result.severity) * effectiveWeight;
        totalWeight += effectiveWeight;

        // Collect risk factors and recommendations
        allRiskFactors.push(...result.riskFactors);
        allRecommendations.push(...result.recommendedActions);
      }
    }

    // Calculate overall regression probability
    const overallScore = totalWeight > 0 ? totalRegressionScore / totalWeight : 0;
    const isRegression = overallScore > this.config.detectionThresholds.mild;

    if (!isRegression) {
      return {
        isRegression: false,
        confidence: 0.1,
        severity: RegressionSeverity.MILD,
        riskFactors: [],
        recommendedActions: [],
        alertData: {
          description: 'Ensemble analysis indicates no regression',
          confidence: 0.1,
          riskFactors: []
        }
      };
    }

    // Calculate combined confidence
    const confidences = results.filter(r => r.isRegression).map(r => r.confidence);
    const avgConfidence = confidences.reduce((a, b) => a + b, 0) / confidences.length;

    // Determine severity from overall score
    const severity = this.scoreToSeverity(overallScore);

    // Deduplicate and prioritize risk factors
    const uniqueRiskFactors = this.deduplicateRiskFactors(allRiskFactors);
    const uniqueRecommendations = [...new Set(allRecommendations)];

    return {
      isRegression: true,
      confidence: avgConfidence,
      severity,
      riskFactors: uniqueRiskFactors,
      recommendedActions: uniqueRecommendations,
      alertData: {
        description: `Ensemble detection: ${results.length} detectors analyzed, ${results.filter(r => r.isRegression).length} indicated regression`,
        confidence: avgConfidence,
        riskFactors: uniqueRiskFactors
      }
    };
  }

  private severityToScore(severity: RegressionSeverity): number {
    const mapping = {
      [RegressionSeverity.MILD]: 0.25,
      [RegressionSeverity.MODERATE]: 0.5,
      [RegressionSeverity.SEVERE]: 0.75,
      [RegressionSeverity.CRITICAL]: 1.0
    };
    return mapping[severity] || 0.25;
  }

  private scoreToSeverity(score: number): RegressionSeverity {
    if (score >= this.config.detectionThresholds.critical) return RegressionSeverity.CRITICAL;
    if (score >= this.config.detectionThresholds.severe) return RegressionSeverity.SEVERE;
    if (score >= this.config.detectionThresholds.moderate) return RegressionSeverity.MODERATE;
    return RegressionSeverity.MILD;
  }

  private deduplicateRiskFactors(riskFactors: RiskFactor[]): RiskFactor[] {
    const uniqueFactors = new Map<string, RiskFactor>();
    
    for (const factor of riskFactors) {
      const key = `${factor.type}_${factor.description}`;
      
      if (!uniqueFactors.has(key)) {
        uniqueFactors.set(key, factor);
      } else {
        // If duplicate, use the one with higher impact
        const existing = uniqueFactors.get(key)!;
        if (factor.impact > existing.impact) {
          uniqueFactors.set(key, factor);
        }
      }
    }
    
    // Sort by impact (descending)
    return Array.from(uniqueFactors.values())
      .sort((a, b) => b.impact - a.impact)
      .slice(0, 10); // Limit to top 10 risk factors
  }

  private async createRegressionAlert(
    coupleId: string,
    result: DetectionResult,
    detectionResults: DetectionResult[]
  ): Promise<RegressionAlert> {
    const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      id: alertId,
      coupleId,
      detectedAt: new Date(),
      severity: result.severity,
      confidence: result.confidence,
      description: result.alertData?.description || 'Regression detected by AI analysis',
      riskFactors: result.riskFactors,
      recommendedActions: result.recommendedActions,
      status: 'pending' as any, // Will need to import AlertStatus
      escalationLevel: 0,
      responseTime: undefined,
      resolutionTime: undefined
    };
  }

  async startMonitoring(): Promise<void> {
    if (this.isRunning) {
      console.warn('Regression monitoring is already running');
      return;
    }

    this.isRunning = true;
    console.log(`Starting regression monitoring with ${this.config.monitoringFrequency}ms frequency`);

    // Set up periodic monitoring
    this.monitoringInterval = setInterval(async () => {
      try {
        await this.performPeriodicCheck();
      } catch (error) {
        console.error('Periodic regression check failed:', error);
      }
    }, this.config.monitoringFrequency);
  }

  async stopMonitoring(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }

    console.log('Regression monitoring stopped');
  }

  private async performPeriodicCheck(): Promise<void> {
    // This would be implemented to check all active couples
    // For now, this is a placeholder for the monitoring logic
    console.log('Performing periodic regression check...');
    
    // In a real implementation, this would:
    // 1. Query all active couples from database
    // 2. Get recent metrics for each couple
    // 3. Run regression detection
    // 4. Generate alerts as needed
    // 5. Trigger notifications
  }

  updateConfig(config: Partial<RegressionConfig>): void {
    this.config = { ...this.config, ...config };
    
    // Update detector enable/disable status
    for (const [name, detector] of this.detectors) {
      const isEnabled = this.config.enabledDetectors.includes(name);
      detector.setEnabled(isEnabled);
    }

    console.log('Regression detection config updated');
  }

  getConfig(): RegressionConfig {
    return { ...this.config };
  }

  getDetectorStatus(): Array<{ name: string; enabled: boolean; weight: number }> {
    return Array.from(this.detectors.entries()).map(([name, detector]) => ({
      name,
      enabled: detector.isEnabled(),
      weight: detector.getWeight()
    }));
  }

  async testDetector(detectorName: string, metrics: RegressionMetric[]): Promise<DetectionResult | null> {
    const detector = this.detectors.get(detectorName);
    if (!detector) {
      throw new Error(`Detector ${detectorName} not found`);
    }

    try {
      const result = await detector.detect(metrics, [], {});
      console.log(`Test result for ${detectorName}:`, result);
      return result;
    } catch (error) {
      console.error(`Test failed for ${detectorName}:`, error);
      return null;
    }
  }
}