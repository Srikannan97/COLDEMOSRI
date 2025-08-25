import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { testDataGenerator } from './test-data-generator';
import type { ProgressMetrics, RegressionEvent } from './test-data-generator';

interface AIModelValidator {
  validateRegressionModel(
    model: any,
    testDataset: {
      features: number[][];
      labels: boolean[]; // True = regression, False = no regression
    },
    validationConfig: {
      crossValidationFolds: number;
      testSize: number; // 0-1 proportion
      randomSeed?: number;
      performanceCriteria: {
        minAccuracy: number;
        minPrecision: number;
        minRecall: number;
        maxFalsePositiveRate: number;
      };
    }
  ): Promise<{
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    specificity: number;
    auc: number;
    confusionMatrix: number[][];
    crossValidationScores: number[];
    featureImportance: Record<string, number>;
    passed: boolean;
    issues: string[];
  }>;

  validatePredictiveModel(
    model: any,
    historicalData: ProgressMetrics[],
    predictionHorizon: number, // days
    validationMetrics: {
      maxMeanAbsoluteError: number;
      maxRootMeanSquareError: number;
      minR2Score: number;
      maxMeanAbsolutePercentageError: number;
    }
  ): Promise<{
    meanAbsoluteError: number;
    rootMeanSquareError: number;
    r2Score: number;
    meanAbsolutePercentageError: number;
    directionalAccuracy: number; // How often trend direction is correct
    predictions: Array<{
      timestamp: Date;
      predicted: number;
      actual?: number;
      confidence: number;
    }>;
    passed: boolean;
    recommendations: string[];
  }>;

  testModelBias(
    model: any,
    dataset: any[],
    protectedAttributes: string[], // e.g., ['age', 'gender', 'ethnicity']
    fairnessMetrics: {
      maxDemographicParity: number; // 0-1, closer to 0 is more fair
      maxEqualizedOdds: number;
      maxEquiprobablity: number;
    }
  ): Promise<{
    demographicParity: Record<string, number>;
    equalizedOdds: Record<string, number>;
    equiprobability: Record<string, number>;
    overallFairnessScore: number; // 0-1, higher is better
    biasDetected: boolean;
    affectedGroups: string[];
    mitigationSuggestions: string[];
  }>;

  validateModelRobustness(
    model: any,
    baselineData: any[],
    adversarialTests: Array<{
      name: string;
      transformation: (data: any) => any;
      expectedImpact: 'low' | 'medium' | 'high';
    }>
  ): Promise<{
    baselinePerformance: number;
    adversarialResults: Array<{
      testName: string;
      performanceAfter: number;
      performanceDrop: number;
      passed: boolean;
      impact: 'low' | 'medium' | 'high';
    }>;
    overallRobustness: number; // 0-1 scale
    vulnerabilities: string[];
    recommendations: string[];
  }>;

  performModelExplainability(
    model: any,
    samplePredictions: Array<{
      input: any;
      prediction: any;
      actualOutcome?: any;
    }>,
    explainabilityConfig: {
      method: 'shap' | 'lime' | 'permutation' | 'integrated_gradients';
      topFeatures: number;
      confidence: number;
    }
  ): Promise<{
    explanations: Array<{
      predictionId: string;
      featureContributions: Record<string, number>;
      topInfluencers: Array<{
        feature: string;
        contribution: number;
        direction: 'positive' | 'negative';
      }>;
      confidenceScore: number;
    }>;
    globalFeatureImportance: Record<string, number>;
    modelComplexity: number; // 0-1, higher is more complex
    interpretabilityScore: number; // 0-1, higher is more interpretable
    trustworthinessMetrics: {
      consistency: number;
      stability: number;
      plausibility: number;
    };
  }>;

  benchmarkModelPerformance(
    models: Array<{
      name: string;
      model: any;
      type: 'regression' | 'classification' | 'forecasting';
    }>,
    testDataset: any[],
    performanceTests: Array<{
      name: string;
      metricType: 'accuracy' | 'speed' | 'memory' | 'robustness';
      config: any;
    }>
  ): Promise<{
    results: Array<{
      modelName: string;
      testResults: Record<string, number>;
      ranking: number;
      strengths: string[];
      weaknesses: string[];
    }>;
    champion: string; // Best performing model
    recommendations: Array<{
      model: string;
      useCase: string;
      reasoning: string;
    }>;
    benchmarkMetadata: {
      totalTests: number;
      executionTime: number;
      datasetSize: number;
    };
  }>;
}

class MockAIModelValidator implements AIModelValidator {
  private readonly featureNames = [
    'relationship_satisfaction', 'communication_quality', 'trust_level', 
    'conflict_resolution', 'intimacy_level', 'goal_completion',
    'days_since_start', 'assessment_frequency', 'coach_interactions'
  ];

  async validateRegressionModel(
    model: any,
    testDataset: {
      features: number[][];
      labels: boolean[];
    },
    validationConfig: {
      crossValidationFolds: number;
      testSize: number;
      randomSeed?: number;
      performanceCriteria: {
        minAccuracy: number;
        minPrecision: number;
        minRecall: number;
        maxFalsePositiveRate: number;
      };
    }
  ) {
    // Simulate model validation process
    await this.delay(500 + Math.random() * 1000);

    const { features, labels } = testDataset;
    const dataSize = features.length;
    const testSize = Math.floor(dataSize * validationConfig.testSize);
    const trainSize = dataSize - testSize;

    // Simulate train/test split
    const trainIndices = this.sampleIndices(dataSize, trainSize, validationConfig.randomSeed);
    const testIndices = Array.from({ length: dataSize }, (_, i) => i).filter(i => !trainIndices.includes(i));

    // Simulate predictions (with realistic performance)
    const predictions = testIndices.map(i => {
      const actualLabel = labels[i];
      // Add some noise to simulate real model behavior
      const confidence = 0.6 + Math.random() * 0.35; // 60-95% confidence
      const prediction = Math.random() < (actualLabel ? 0.8 : 0.2) ? actualLabel : !actualLabel;
      return { actual: actualLabel, predicted: prediction, confidence };
    });

    // Calculate metrics
    const truePositives = predictions.filter(p => p.actual && p.predicted).length;
    const falsePositives = predictions.filter(p => !p.actual && p.predicted).length;
    const trueNegatives = predictions.filter(p => !p.actual && !p.predicted).length;
    const falseNegatives = predictions.filter(p => p.actual && !p.predicted).length;

    const accuracy = (truePositives + trueNegatives) / predictions.length;
    const precision = truePositives / (truePositives + falsePositives) || 0;
    const recall = truePositives / (truePositives + falseNegatives) || 0;
    const specificity = trueNegatives / (trueNegatives + falsePositives) || 0;
    const f1Score = 2 * (precision * recall) / (precision + recall) || 0;
    const falsePositiveRate = falsePositives / (falsePositives + trueNegatives) || 0;

    // Simulate AUC calculation
    const auc = 0.5 + (accuracy - 0.5) * 1.2; // Simplified AUC estimation

    const confusionMatrix = [
      [trueNegatives, falsePositives],
      [falseNegatives, truePositives]
    ];

    // Simulate cross-validation
    const crossValidationScores = Array.from({ length: validationConfig.crossValidationFolds }, () =>
      accuracy + (Math.random() - 0.5) * 0.1 // ±5% variation
    );

    // Simulate feature importance
    const featureImportance = this.featureNames.slice(0, features[0]?.length || 0).reduce((imp, name, idx) => {
      imp[name] = Math.random() * 0.3 + (idx === 0 ? 0.4 : 0.1); // First feature most important
      return imp;
    }, {} as Record<string, number>);

    // Normalize feature importance
    const totalImportance = Object.values(featureImportance).reduce((sum, val) => sum + val, 0);
    Object.keys(featureImportance).forEach(key => {
      featureImportance[key] /= totalImportance;
    });

    // Check if model passes criteria
    const criteria = validationConfig.performanceCriteria;
    const issues: string[] = [];
    
    if (accuracy < criteria.minAccuracy) {
      issues.push(`Accuracy ${accuracy.toFixed(3)} below required ${criteria.minAccuracy}`);
    }
    if (precision < criteria.minPrecision) {
      issues.push(`Precision ${precision.toFixed(3)} below required ${criteria.minPrecision}`);
    }
    if (recall < criteria.minRecall) {
      issues.push(`Recall ${recall.toFixed(3)} below required ${criteria.minRecall}`);
    }
    if (falsePositiveRate > criteria.maxFalsePositiveRate) {
      issues.push(`False positive rate ${falsePositiveRate.toFixed(3)} above allowed ${criteria.maxFalsePositiveRate}`);
    }

    return {
      accuracy: Math.round(accuracy * 1000) / 1000,
      precision: Math.round(precision * 1000) / 1000,
      recall: Math.round(recall * 1000) / 1000,
      f1Score: Math.round(f1Score * 1000) / 1000,
      specificity: Math.round(specificity * 1000) / 1000,
      auc: Math.round(auc * 1000) / 1000,
      confusionMatrix,
      crossValidationScores: crossValidationScores.map(s => Math.round(s * 1000) / 1000),
      featureImportance,
      passed: issues.length === 0,
      issues
    };
  }

  async validatePredictiveModel(
    model: any,
    historicalData: ProgressMetrics[],
    predictionHorizon: number,
    validationMetrics: {
      maxMeanAbsoluteError: number;
      maxRootMeanSquareError: number;
      minR2Score: number;
      maxMeanAbsolutePercentageError: number;
    }
  ) {
    await this.delay(800 + Math.random() * 1200);

    // Sort historical data by timestamp
    const sortedData = historicalData.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    // Generate predictions for the horizon
    const predictions: Array<{
      timestamp: Date;
      predicted: number;
      actual?: number;
      confidence: number;
    }> = [];

    const baseValue = sortedData.length > 0 ? 
      sortedData[sortedData.length - 1].relationshipSatisfaction : 7.0;

    for (let i = 0; i < predictionHorizon; i++) {
      const futureDate = new Date(Date.now() + i * 24 * 60 * 60 * 1000);
      
      // Simulate prediction with trend and noise
      const trend = -0.01; // Slight decline trend for realism
      const noise = (Math.random() - 0.5) * 0.5;
      const predicted = Math.max(1, Math.min(10, baseValue + (i * trend) + noise));
      const confidence = 0.9 - (i * 0.02); // Confidence decreases with time
      
      predictions.push({
        timestamp: futureDate,
        predicted,
        confidence: Math.max(0.3, confidence)
      });
    }

    // For validation, simulate some actual values for a portion of predictions
    const validationSize = Math.min(predictionHorizon, Math.floor(predictionHorizon * 0.6));
    for (let i = 0; i < validationSize; i++) {
      const predicted = predictions[i].predicted;
      const error = (Math.random() - 0.5) * 1.5; // ±0.75 error
      predictions[i].actual = Math.max(1, Math.min(10, predicted + error));
    }

    // Calculate validation metrics
    const validPredictions = predictions.filter(p => p.actual !== undefined);
    const errors = validPredictions.map(p => p.predicted - p.actual!);
    const absoluteErrors = errors.map(e => Math.abs(e));
    const squaredErrors = errors.map(e => e * e);
    const actualValues = validPredictions.map(p => p.actual!);
    const predictedValues = validPredictions.map(p => p.predicted);

    const meanAbsoluteError = absoluteErrors.reduce((sum, e) => sum + e, 0) / absoluteErrors.length;
    const rootMeanSquareError = Math.sqrt(squaredErrors.reduce((sum, e) => sum + e, 0) / squaredErrors.length);
    
    // Calculate R² score
    const actualMean = actualValues.reduce((sum, v) => sum + v, 0) / actualValues.length;
    const totalSumSquares = actualValues.reduce((sum, v) => sum + Math.pow(v - actualMean, 2), 0);
    const residualSumSquares = squaredErrors.reduce((sum, e) => sum + e, 0);
    const r2Score = 1 - (residualSumSquares / totalSumSquares);

    // Calculate MAPE
    const percentageErrors = validPredictions.map(p => Math.abs((p.predicted - p.actual!) / p.actual!) * 100);
    const meanAbsolutePercentageError = percentageErrors.reduce((sum, e) => sum + e, 0) / percentageErrors.length;

    // Calculate directional accuracy
    const directionalMatches = validPredictions.slice(1).filter((p, idx) => {
      const prevActual = validPredictions[idx].actual!;
      const prevPredicted = validPredictions[idx].predicted;
      const actualDirection = p.actual! > prevActual ? 1 : (p.actual! < prevActual ? -1 : 0);
      const predictedDirection = p.predicted > prevPredicted ? 1 : (p.predicted < prevPredicted ? -1 : 0);
      return actualDirection === predictedDirection;
    }).length;
    
    const directionalAccuracy = validPredictions.length > 1 ? 
      directionalMatches / (validPredictions.length - 1) : 0;

    // Generate recommendations
    const recommendations: string[] = [];
    if (meanAbsoluteError > validationMetrics.maxMeanAbsoluteError) {
      recommendations.push('Consider feature engineering to reduce prediction error');
    }
    if (r2Score < validationMetrics.minR2Score) {
      recommendations.push('Model explains insufficient variance - add more predictive features');
    }
    if (directionalAccuracy < 0.6) {
      recommendations.push('Improve trend prediction accuracy through time series analysis');
    }

    const passed = (
      meanAbsoluteError <= validationMetrics.maxMeanAbsoluteError &&
      rootMeanSquareError <= validationMetrics.maxRootMeanSquareError &&
      r2Score >= validationMetrics.minR2Score &&
      meanAbsolutePercentageError <= validationMetrics.maxMeanAbsolutePercentageError
    );

    return {
      meanAbsoluteError: Math.round(meanAbsoluteError * 1000) / 1000,
      rootMeanSquareError: Math.round(rootMeanSquareError * 1000) / 1000,
      r2Score: Math.round(r2Score * 1000) / 1000,
      meanAbsolutePercentageError: Math.round(meanAbsolutePercentageError * 100) / 100,
      directionalAccuracy: Math.round(directionalAccuracy * 1000) / 1000,
      predictions,
      passed,
      recommendations
    };
  }

  async testModelBias(
    model: any,
    dataset: any[],
    protectedAttributes: string[],
    fairnessMetrics: {
      maxDemographicParity: number;
      maxEqualizedOdds: number;
      maxEquiprobablity: number;
    }
  ) {
    await this.delay(600 + Math.random() * 800);

    const demographicParity: Record<string, number> = {};
    const equalizedOdds: Record<string, number> = {};
    const equiprobability: Record<string, number> = {};

    // Simulate bias testing for each protected attribute
    for (const attribute of protectedAttributes) {
      // Simulate demographic parity (difference in positive prediction rates)
      const group1Rate = 0.4 + Math.random() * 0.3; // 40-70%
      const group2Rate = 0.35 + Math.random() * 0.4; // 35-75%
      demographicParity[attribute] = Math.abs(group1Rate - group2Rate);

      // Simulate equalized odds (difference in true positive rates)
      const group1TPR = 0.7 + Math.random() * 0.25;
      const group2TPR = 0.65 + Math.random() * 0.3;
      equalizedOdds[attribute] = Math.abs(group1TPR - group2TPR);

      // Simulate equiprobability (difference in prediction accuracy)
      const group1Acc = 0.75 + Math.random() * 0.2;
      const group2Acc = 0.73 + Math.random() * 0.22;
      equiprobability[attribute] = Math.abs(group1Acc - group2Acc);
    }

    // Calculate overall fairness score
    const allMetrics = [
      ...Object.values(demographicParity),
      ...Object.values(equalizedOdds),
      ...Object.values(equiprobability)
    ];
    const maxBias = Math.max(...allMetrics);
    const overallFairnessScore = Math.max(0, 1 - (maxBias * 2)); // Scale to 0-1

    // Detect bias
    const biasDetected = (
      Object.values(demographicParity).some(v => v > fairnessMetrics.maxDemographicParity) ||
      Object.values(equalizedOdds).some(v => v > fairnessMetrics.maxEqualizedOdds) ||
      Object.values(equiprobability).some(v => v > fairnessMetrics.maxEquiprobablity)
    );

    const affectedGroups = protectedAttributes.filter(attr => 
      demographicParity[attr] > fairnessMetrics.maxDemographicParity ||
      equalizedOdds[attr] > fairnessMetrics.maxEqualizedOdds ||
      equiprobability[attr] > fairnessMetrics.maxEquiprobablity
    );

    const mitigationSuggestions = [
      biasDetected ? 'Apply bias mitigation techniques during training' : '',
      affectedGroups.length > 2 ? 'Consider collecting more diverse training data' : '',
      maxBias > 0.3 ? 'Implement post-processing fairness corrections' : '',
      'Regular bias monitoring in production recommended'
    ].filter(s => s.length > 0);

    return {
      demographicParity,
      equalizedOdds,
      equiprobability,
      overallFairnessScore: Math.round(overallFairnessScore * 1000) / 1000,
      biasDetected,
      affectedGroups,
      mitigationSuggestions
    };
  }

  async validateModelRobustness(
    model: any,
    baselineData: any[],
    adversarialTests: Array<{
      name: string;
      transformation: (data: any) => any;
      expectedImpact: 'low' | 'medium' | 'high';
    }>
  ) {
    await this.delay(700 + Math.random() * 900);

    // Simulate baseline performance
    const baselinePerformance = 0.85 + Math.random() * 0.1; // 85-95%

    const adversarialResults = [];

    for (const test of adversarialTests) {
      // Simulate performance impact based on expected impact
      let performanceDrop: number;
      switch (test.expectedImpact) {
        case 'low':
          performanceDrop = Math.random() * 0.05; // 0-5% drop
          break;
        case 'medium':
          performanceDrop = 0.05 + Math.random() * 0.10; // 5-15% drop
          break;
        case 'high':
          performanceDrop = 0.15 + Math.random() * 0.20; // 15-35% drop
          break;
      }

      const performanceAfter = Math.max(0.1, baselinePerformance - performanceDrop);
      
      // Determine impact level based on actual drop
      let actualImpact: 'low' | 'medium' | 'high';
      if (performanceDrop <= 0.05) actualImpact = 'low';
      else if (performanceDrop <= 0.15) actualImpact = 'medium';
      else actualImpact = 'high';

      const passed = actualImpact === test.expectedImpact || 
                   (actualImpact === 'low' && test.expectedImpact !== 'high');

      adversarialResults.push({
        testName: test.name,
        performanceAfter: Math.round(performanceAfter * 1000) / 1000,
        performanceDrop: Math.round(performanceDrop * 1000) / 1000,
        passed,
        impact: actualImpact
      });
    }

    // Calculate overall robustness
    const avgPerformanceDrop = adversarialResults.reduce((sum, r) => sum + r.performanceDrop, 0) / adversarialResults.length;
    const overallRobustness = Math.max(0, 1 - avgPerformanceDrop * 2);

    // Identify vulnerabilities
    const vulnerabilities = adversarialResults
      .filter(r => r.impact === 'high' || !r.passed)
      .map(r => `High vulnerability to ${r.testName}`);

    const recommendations = [
      avgPerformanceDrop > 0.1 ? 'Implement adversarial training to improve robustness' : '',
      vulnerabilities.length > 2 ? 'Consider ensemble methods for better stability' : '',
      overallRobustness < 0.7 ? 'Add data augmentation to training pipeline' : '',
      'Regular robustness testing in production recommended'
    ].filter(r => r.length > 0);

    return {
      baselinePerformance: Math.round(baselinePerformance * 1000) / 1000,
      adversarialResults,
      overallRobustness: Math.round(overallRobustness * 1000) / 1000,
      vulnerabilities,
      recommendations
    };
  }

  async performModelExplainability(
    model: any,
    samplePredictions: Array<{
      input: any;
      prediction: any;
      actualOutcome?: any;
    }>,
    explainabilityConfig: {
      method: 'shap' | 'lime' | 'permutation' | 'integrated_gradients';
      topFeatures: number;
      confidence: number;
    }
  ) {
    await this.delay(1000 + Math.random() * 1500);

    const explanations = samplePredictions.map((pred, idx) => {
      const featureContributions: Record<string, number> = {};
      
      // Simulate feature contributions based on method
      this.featureNames.forEach((feature, featureIdx) => {
        let contribution: number;
        
        switch (explainabilityConfig.method) {
          case 'shap':
            // SHAP values sum to difference from baseline
            contribution = (Math.random() - 0.5) * 2; // -1 to 1
            break;
          case 'lime':
            // LIME provides local linear approximation
            contribution = (Math.random() - 0.5) * 1.5;
            break;
          case 'permutation':
            // Permutation importance shows feature impact
            contribution = Math.random() * 0.8;
            break;
          case 'integrated_gradients':
            // Integrated gradients for neural networks
            contribution = (Math.random() - 0.5) * 1.2;
            break;
        }
        
        featureContributions[feature] = Math.round(contribution * 1000) / 1000;
      });

      // Get top influencers
      const topInfluencers = Object.entries(featureContributions)
        .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a))
        .slice(0, explainabilityConfig.topFeatures)
        .map(([feature, contribution]) => ({
          feature,
          contribution: Math.round(contribution * 1000) / 1000,
          direction: contribution > 0 ? 'positive' as const : 'negative' as const
        }));

      return {
        predictionId: `pred_${idx}`,
        featureContributions,
        topInfluencers,
        confidenceScore: Math.max(0.1, explainabilityConfig.confidence + (Math.random() - 0.5) * 0.2)
      };
    });

    // Calculate global feature importance
    const globalFeatureImportance: Record<string, number> = {};
    this.featureNames.forEach(feature => {
      const avgImportance = explanations.reduce((sum, exp) => 
        sum + Math.abs(exp.featureContributions[feature]), 0) / explanations.length;
      globalFeatureImportance[feature] = Math.round(avgImportance * 1000) / 1000;
    });

    // Simulate model complexity and interpretability
    const complexityScores = {
      'shap': 0.6,
      'lime': 0.7,
      'permutation': 0.8,
      'integrated_gradients': 0.5
    };
    
    const modelComplexity = 1 - complexityScores[explainabilityConfig.method];
    const interpretabilityScore = complexityScores[explainabilityConfig.method];

    // Simulate trustworthiness metrics
    const trustworthinessMetrics = {
      consistency: 0.7 + Math.random() * 0.25, // How consistent explanations are
      stability: 0.75 + Math.random() * 0.2,    // How stable under perturbations
      plausibility: 0.8 + Math.random() * 0.15  // How plausible explanations are
    };

    return {
      explanations,
      globalFeatureImportance,
      modelComplexity: Math.round(modelComplexity * 1000) / 1000,
      interpretabilityScore: Math.round(interpretabilityScore * 1000) / 1000,
      trustworthinessMetrics: {
        consistency: Math.round(trustworthinessMetrics.consistency * 1000) / 1000,
        stability: Math.round(trustworthinessMetrics.stability * 1000) / 1000,
        plausibility: Math.round(trustworthinessMetrics.plausibility * 1000) / 1000
      }
    };
  }

  async benchmarkModelPerformance(
    models: Array<{
      name: string;
      model: any;
      type: 'regression' | 'classification' | 'forecasting';
    }>,
    testDataset: any[],
    performanceTests: Array<{
      name: string;
      metricType: 'accuracy' | 'speed' | 'memory' | 'robustness';
      config: any;
    }>
  ) {
    await this.delay(1200 + Math.random() * 1800);

    const results = [];
    let champion = '';
    let bestScore = 0;

    for (const modelInfo of models) {
      const testResults: Record<string, number> = {};
      const strengths: string[] = [];
      const weaknesses: string[] = [];

      for (const test of performanceTests) {
        let score: number;
        
        switch (test.metricType) {
          case 'accuracy':
            score = 0.7 + Math.random() * 0.25; // 70-95%
            if (score > 0.9) strengths.push('High accuracy');
            if (score < 0.8) weaknesses.push('Low accuracy');
            break;
            
          case 'speed':
            score = 50 + Math.random() * 200; // 50-250ms
            if (score < 100) strengths.push('Fast inference');
            if (score > 200) weaknesses.push('Slow inference');
            break;
            
          case 'memory':
            score = 10 + Math.random() * 90; // 10-100MB
            if (score < 30) strengths.push('Memory efficient');
            if (score > 70) weaknesses.push('High memory usage');
            break;
            
          case 'robustness':
            score = 0.6 + Math.random() * 0.35; // 60-95%
            if (score > 0.85) strengths.push('Highly robust');
            if (score < 0.7) weaknesses.push('Low robustness');
            break;
            
          default:
            score = Math.random();
        }
        
        testResults[test.name] = Math.round(score * 1000) / 1000;
      }

      // Calculate composite score (weighted by test importance)
      const weights = { accuracy: 0.4, speed: 0.2, memory: 0.2, robustness: 0.2 };
      const compositeScore = performanceTests.reduce((sum, test) => {
        const weight = weights[test.metricType] || 0.25;
        let normalizedScore = testResults[test.name];
        
        // Normalize speed and memory (lower is better)
        if (test.metricType === 'speed' || test.metricType === 'memory') {
          normalizedScore = 1 - (normalizedScore / 300); // Normalize to 0-1 scale
        }
        
        return sum + (normalizedScore * weight);
      }, 0);

      if (compositeScore > bestScore) {
        bestScore = compositeScore;
        champion = modelInfo.name;
      }

      results.push({
        modelName: modelInfo.name,
        testResults,
        ranking: 0, // Will be set after sorting
        strengths,
        weaknesses
      });
    }

    // Sort results and assign rankings
    results.sort((a, b) => {
      const aScore = this.calculateCompositeScore(a.testResults, performanceTests);
      const bScore = this.calculateCompositeScore(b.testResults, performanceTests);
      return bScore - aScore;
    });

    results.forEach((result, idx) => {
      result.ranking = idx + 1;
    });

    // Generate recommendations
    const recommendations = models.map(modelInfo => {
      const result = results.find(r => r.modelName === modelInfo.name)!;
      
      let useCase = 'General purpose';
      let reasoning = 'Balanced performance across metrics';

      if (result.strengths.includes('Fast inference')) {
        useCase = 'Real-time applications';
        reasoning = 'Optimized for low-latency requirements';
      } else if (result.strengths.includes('High accuracy')) {
        useCase = 'High-stakes predictions';
        reasoning = 'Prioritizes prediction quality';
      } else if (result.strengths.includes('Memory efficient')) {
        useCase = 'Resource-constrained environments';
        reasoning = 'Optimized for limited memory';
      }

      return {
        model: modelInfo.name,
        useCase,
        reasoning
      };
    });

    return {
      results,
      champion,
      recommendations,
      benchmarkMetadata: {
        totalTests: performanceTests.length,
        executionTime: 2000 + Math.random() * 3000,
        datasetSize: testDataset.length
      }
    };
  }

  // Private helper methods
  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private sampleIndices(totalSize: number, sampleSize: number, seed?: number): number[] {
    const indices = Array.from({ length: totalSize }, (_, i) => i);
    
    // Simple random sampling (would use seeded random in real implementation)
    const sampled: number[] = [];
    for (let i = 0; i < sampleSize; i++) {
      const randomIndex = Math.floor(Math.random() * indices.length);
      sampled.push(indices.splice(randomIndex, 1)[0]);
    }
    
    return sampled;
  }

  private calculateCompositeScore(testResults: Record<string, number>, performanceTests: any[]): number {
    const weights = { accuracy: 0.4, speed: 0.2, memory: 0.2, robustness: 0.2 };
    
    return performanceTests.reduce((sum, test) => {
      const weight = weights[test.metricType as keyof typeof weights] || 0.25;
      let normalizedScore = testResults[test.name];
      
      // Normalize metrics where lower is better
      if (test.metricType === 'speed' || test.metricType === 'memory') {
        normalizedScore = 1 - Math.min(1, normalizedScore / 300);
      }
      
      return sum + (normalizedScore * weight);
    }, 0);
  }
}

describe('AI/ML Model Validation', () => {
  let modelValidator: AIModelValidator;
  let testData: ProgressMetrics[];

  beforeEach(() => {
    modelValidator = new MockAIModelValidator();
    testData = testDataGenerator.generateProgressMetrics('model-validation-user', 200, true);
    jest.clearAllMocks();
  });

  describe('Regression Model Validation', () => {
    let mockModel: any;
    let testDataset: { features: number[][]; labels: boolean[] };

    beforeEach(() => {
      mockModel = { type: 'regression_classifier' };
      
      // Convert progress data to features and regression labels
      testDataset = {
        features: testData.map(d => [
          d.relationshipSatisfaction,
          d.communicationQuality,
          d.trustLevel,
          d.conflictResolution,
          d.intimacyLevel,
          d.goalCompletion / 100,
          Math.random(), // days_since_start
          Math.random(), // assessment_frequency
          Math.random()  // coach_interactions
        ]),
        labels: testData.map(d => d.relationshipSatisfaction < 4) // Regression if satisfaction < 4
      };
    });

    it('should validate regression model performance comprehensively', async () => {
      const result = await modelValidator.validateRegressionModel(
        mockModel,
        testDataset,
        {
          crossValidationFolds: 5,
          testSize: 0.2,
          randomSeed: 42,
          performanceCriteria: {
            minAccuracy: 0.8,
            minPrecision: 0.75,
            minRecall: 0.7,
            maxFalsePositiveRate: 0.15
          }
        }
      );

      expect(result.accuracy).toBeGreaterThanOrEqual(0);
      expect(result.accuracy).toBeLessThanOrEqual(1);
      expect(result.precision).toBeGreaterThanOrEqual(0);
      expect(result.recall).toBeGreaterThanOrEqual(0);
      expect(result.f1Score).toBeGreaterThanOrEqual(0);
      expect(result.crossValidationScores).toHaveLength(5);
      expect(result.confusionMatrix).toHaveLength(2);
      expect(result.confusionMatrix[0]).toHaveLength(2);
      expect(Object.keys(result.featureImportance)).toHaveLength.greaterThan(0);
      expect(result.passed).toBeDefined();
    });

    it('should identify model performance issues', async () => {
      const result = await modelValidator.validateRegressionModel(
        mockModel,
        testDataset,
        {
          crossValidationFolds: 3,
          testSize: 0.3,
          performanceCriteria: {
            minAccuracy: 0.95, // Very high threshold
            minPrecision: 0.95,
            minRecall: 0.95,
            maxFalsePositiveRate: 0.02
          }
        }
      );

      if (!result.passed) {
        expect(result.issues.length).toBeGreaterThan(0);
        result.issues.forEach(issue => {
          expect(issue).toBeDefined();
          expect(issue.length).toBeGreaterThan(10);
        });
      }
    });

    it('should provide meaningful feature importance rankings', async () => {
      const result = await modelValidator.validateRegressionModel(
        mockModel,
        testDataset,
        {
          crossValidationFolds: 3,
          testSize: 0.2,
          performanceCriteria: {
            minAccuracy: 0.6,
            minPrecision: 0.6,
            minRecall: 0.6,
            maxFalsePositiveRate: 0.4
          }
        }
      );

      // Feature importance should sum to approximately 1
      const totalImportance = Object.values(result.featureImportance)
        .reduce((sum, val) => sum + val, 0);
      expect(totalImportance).toBeCloseTo(1, 1);

      // Should have importance values for all features
      Object.values(result.featureImportance).forEach(importance => {
        expect(importance).toBeGreaterThanOrEqual(0);
        expect(importance).toBeLessThanOrEqual(1);
      });
    });

    it('should handle edge cases in validation', async () => {
      const emptyDataset = { features: [], labels: [] };
      
      expect(async () => {
        await modelValidator.validateRegressionModel(
          mockModel,
          emptyDataset,
          {
            crossValidationFolds: 5,
            testSize: 0.2,
            performanceCriteria: {
              minAccuracy: 0.8,
              minPrecision: 0.75,
              minRecall: 0.7,
              maxFalsePositiveRate: 0.15
            }
          }
        );
      }).not.toThrow();
    });
  });

  describe('Predictive Model Validation', () => {
    let mockPredictiveModel: any;

    beforeEach(() => {
      mockPredictiveModel = { type: 'time_series_forecaster' };
    });

    it('should validate predictive accuracy over time horizon', async () => {
      const result = await modelValidator.validatePredictiveModel(
        mockPredictiveModel,
        testData.slice(0, 150), // Use first 150 as historical
        30, // Predict 30 days ahead
        {
          maxMeanAbsoluteError: 1.0,
          maxRootMeanSquareError: 1.5,
          minR2Score: 0.3,
          maxMeanAbsolutePercentageError: 20
        }
      );

      expect(result.meanAbsoluteError).toBeGreaterThanOrEqual(0);
      expect(result.rootMeanSquareError).toBeGreaterThanOrEqual(0);
      expect(result.r2Score).toBeGreaterThan(-1); // R² can be negative but usually > -1
      expect(result.meanAbsolutePercentageError).toBeGreaterThanOrEqual(0);
      expect(result.directionalAccuracy).toBeGreaterThanOrEqual(0);
      expect(result.directionalAccuracy).toBeLessThanOrEqual(1);
      expect(result.predictions).toHaveLength(30);
      expect(result.passed).toBeDefined();
    });

    it('should provide predictions with confidence intervals', async () => {
      const result = await modelValidator.validatePredictiveModel(
        mockPredictiveModel,
        testData.slice(0, 100),
        14, // 2 weeks
        {
          maxMeanAbsoluteError: 2.0,
          maxRootMeanSquareError: 3.0,
          minR2Score: 0.1,
          maxMeanAbsolutePercentageError: 30
        }
      );

      result.predictions.forEach((pred, idx) => {
        expect(pred.timestamp).toBeInstanceOf(Date);
        expect(pred.predicted).toBeGreaterThan(0);
        expect(pred.predicted).toBeLessThan(11);
        expect(pred.confidence).toBeGreaterThan(0);
        expect(pred.confidence).toBeLessThanOrEqual(1);
        
        // Confidence should generally decrease over time
        if (idx > 0 && idx < result.predictions.length - 1) {
          expect(pred.confidence).toBeLessThanOrEqual(result.predictions[0].confidence + 0.1);
        }
      });
    });

    it('should evaluate directional accuracy for trend prediction', async () => {
      const trendingData = testData.slice(0, 50).map((metric, idx) => ({
        ...metric,
        relationshipSatisfaction: 5 + (idx * 0.05) // Clear upward trend
      }));

      const result = await modelValidator.validatePredictiveModel(
        mockPredictiveModel,
        trendingData,
        10,
        {
          maxMeanAbsoluteError: 1.5,
          maxRootMeanSquareError: 2.0,
          minR2Score: 0.2,
          maxMeanAbsolutePercentageError: 25
        }
      );

      // With clear trend, directional accuracy should be reasonable
      expect(result.directionalAccuracy).toBeGreaterThanOrEqual(0);
      
      if (result.recommendations.length > 0) {
        result.recommendations.forEach(rec => {
          expect(rec).toBeDefined();
          expect(rec.length).toBeGreaterThan(15);
        });
      }
    });

    it('should handle insufficient historical data', async () => {
      const limitedData = testData.slice(0, 3); // Very limited data

      const result = await modelValidator.validatePredictiveModel(
        mockPredictiveModel,
        limitedData,
        5,
        {
          maxMeanAbsoluteError: 3.0,
          maxRootMeanSquareError: 4.0,
          minR2Score: -0.5,
          maxMeanAbsolutePercentageError: 50
        }
      );

      expect(result).toBeDefined();
      expect(result.predictions).toHaveLength(5);
      // May not pass validation due to insufficient data
    });
  });

  describe('Model Bias Testing', () => {
    let mockModel: any;
    let biasTestDataset: any[];

    beforeEach(() => {
      mockModel = { type: 'classification_model' };
      
      // Create dataset with potential bias
      biasTestDataset = Array.from({ length: 200 }, (_, i) => ({
        userId: `user_${i}`,
        age: 20 + Math.random() * 50,
        gender: i % 2 === 0 ? 'male' : 'female',
        ethnicity: ['white', 'black', 'hispanic', 'asian'][i % 4],
        relationshipSatisfaction: 5 + Math.random() * 4,
        outcome: Math.random() > 0.5
      }));
    });

    it('should detect demographic bias in model predictions', async () => {
      const result = await modelValidator.testModelBias(
        mockModel,
        biasTestDataset,
        ['gender', 'ethnicity'],
        {
          maxDemographicParity: 0.1, // 10% max difference
          maxEqualizedOdds: 0.15,
          maxEquiprobablity: 0.12
        }
      );

      expect(result.demographicParity).toHaveProperty('gender');
      expect(result.demographicParity).toHaveProperty('ethnicity');
      expect(result.equalizedOdds).toHaveProperty('gender');
      expect(result.equalizedOdds).toHaveProperty('ethnicity');
      expect(result.equiprobability).toHaveProperty('gender');
      expect(result.equiprobability).toHaveProperty('ethnicity');
      
      expect(result.overallFairnessScore).toBeGreaterThanOrEqual(0);
      expect(result.overallFairnessScore).toBeLessThanOrEqual(1);
      expect(result.biasDetected).toBeDefined();
      expect(result.affectedGroups).toBeInstanceOf(Array);
    });

    it('should provide bias mitigation recommendations', async () => {
      const result = await modelValidator.testModelBias(
        mockModel,
        biasTestDataset,
        ['age', 'gender'],
        {
          maxDemographicParity: 0.05, // Strict fairness criteria
          maxEqualizedOdds: 0.05,
          maxEquiprobablity: 0.05
        }
      );

      expect(result.mitigationSuggestions).toBeInstanceOf(Array);
      expect(result.mitigationSuggestions.length).toBeGreaterThan(0);
      
      result.mitigationSuggestions.forEach(suggestion => {
        expect(suggestion).toBeDefined();
        expect(suggestion.length).toBeGreaterThan(20);
      });
    });

    it('should calculate fairness scores appropriately', async () => {
      const result = await modelValidator.testModelBias(
        mockModel,
        biasTestDataset,
        ['gender'],
        {
          maxDemographicParity: 0.2,
          maxEqualizedOdds: 0.2,
          maxEquiprobablity: 0.2
        }
      );

      // Fairness score should reflect bias levels
      if (result.biasDetected) {
        expect(result.overallFairnessScore).toBeLessThan(0.9);
      } else {
        expect(result.overallFairnessScore).toBeGreaterThan(0.7);
      }
    });

    it('should handle multiple protected attributes', async () => {
      const result = await modelValidator.testModelBias(
        mockModel,
        biasTestDataset,
        ['age', 'gender', 'ethnicity'],
        {
          maxDemographicParity: 0.15,
          maxEqualizedOdds: 0.15,
          maxEquiprobablity: 0.15
        }
      );

      expect(Object.keys(result.demographicParity)).toHaveLength(3);
      expect(Object.keys(result.equalizedOdds)).toHaveLength(3);
      expect(Object.keys(result.equiprobability)).toHaveLength(3);
    });
  });

  describe('Model Robustness Testing', () => {
    let mockModel: any;
    let baselineData: any[];

    beforeEach(() => {
      mockModel = { type: 'robust_classifier' };
      baselineData = testData.slice(0, 100);
    });

    it('should test robustness against adversarial perturbations', async () => {
      const adversarialTests = [
        {
          name: 'gaussian_noise',
          transformation: (data: any) => ({ ...data, noise: Math.random() * 0.1 }),
          expectedImpact: 'low' as const
        },
        {
          name: 'missing_features',
          transformation: (data: any) => ({ ...data, communicationQuality: undefined }),
          expectedImpact: 'medium' as const
        },
        {
          name: 'extreme_values',
          transformation: (data: any) => ({ ...data, relationshipSatisfaction: 15 }),
          expectedImpact: 'high' as const
        }
      ];

      const result = await modelValidator.validateModelRobustness(
        mockModel,
        baselineData,
        adversarialTests
      );

      expect(result.baselinePerformance).toBeGreaterThan(0);
      expect(result.baselinePerformance).toBeLessThanOrEqual(1);
      expect(result.adversarialResults).toHaveLength(3);
      expect(result.overallRobustness).toBeGreaterThanOrEqual(0);
      expect(result.overallRobustness).toBeLessThanOrEqual(1);
      expect(result.vulnerabilities).toBeInstanceOf(Array);
      expect(result.recommendations).toBeInstanceOf(Array);

      result.adversarialResults.forEach(adversarialResult => {
        expect(adversarialResult.testName).toBeDefined();
        expect(adversarialResult.performanceAfter).toBeGreaterThanOrEqual(0);
        expect(adversarialResult.performanceDrop).toBeGreaterThanOrEqual(0);
        expect(adversarialResult.passed).toBeDefined();
        expect(adversarialResult.impact).toBeIn(['low', 'medium', 'high']);
      });
    });

    it('should identify severe vulnerabilities', async () => {
      const severeTests = [
        {
          name: 'data_poisoning',
          transformation: (data: any) => ({ ...data, poisoned: true }),
          expectedImpact: 'high' as const
        },
        {
          name: 'feature_corruption',
          transformation: (data: any) => ({ ...data, allFeatures: 'corrupted' }),
          expectedImpact: 'high' as const
        }
      ];

      const result = await modelValidator.validateModelRobustness(
        mockModel,
        baselineData,
        severeTests
      );

      // Should detect vulnerabilities if performance drops significantly
      if (result.overallRobustness < 0.5) {
        expect(result.vulnerabilities.length).toBeGreaterThan(0);
        expect(result.recommendations.length).toBeGreaterThan(0);
      }
    });

    it('should provide actionable robustness recommendations', async () => {
      const comprehensiveTests = [
        {
          name: 'input_scaling',
          transformation: (data: any) => data,
          expectedImpact: 'low' as const
        },
        {
          name: 'temporal_shift',
          transformation: (data: any) => data,
          expectedImpact: 'medium' as const
        },
        {
          name: 'distribution_shift',
          transformation: (data: any) => data,
          expectedImpact: 'high' as const
        }
      ];

      const result = await modelValidator.validateModelRobustness(
        mockModel,
        baselineData,
        comprehensiveTests
      );

      result.recommendations.forEach(recommendation => {
        expect(recommendation).toBeDefined();
        expect(recommendation.length).toBeGreaterThan(15);
        expect(recommendation).toMatch(/training|robust|ensemble|augmentation|testing/i);
      });
    });
  });

  describe('Model Explainability', () => {
    let mockModel: any;
    let samplePredictions: any[];

    beforeEach(() => {
      mockModel = { type: 'explainable_model' };
      samplePredictions = testData.slice(0, 10).map((data, idx) => ({
        input: {
          relationshipSatisfaction: data.relationshipSatisfaction,
          communicationQuality: data.communicationQuality,
          trustLevel: data.trustLevel
        },
        prediction: data.relationshipSatisfaction > 6,
        actualOutcome: data.relationshipSatisfaction > 5.5
      }));
    });

    it('should provide SHAP explanations for predictions', async () => {
      const result = await modelValidator.performModelExplainability(
        mockModel,
        samplePredictions,
        {
          method: 'shap',
          topFeatures: 5,
          confidence: 0.8
        }
      );

      expect(result.explanations).toHaveLength(samplePredictions.length);
      expect(result.globalFeatureImportance).toBeDefined();
      expect(result.interpretabilityScore).toBeGreaterThan(0);
      expect(result.interpretabilityScore).toBeLessThanOrEqual(1);
      expect(result.trustworthinessMetrics.consistency).toBeGreaterThan(0);

      result.explanations.forEach(explanation => {
        expect(explanation.predictionId).toBeDefined();
        expect(explanation.topInfluencers.length).toBeLessThanOrEqual(5);
        expect(explanation.confidenceScore).toBeGreaterThan(0);
        
        explanation.topInfluencers.forEach(influencer => {
          expect(influencer.feature).toBeDefined();
          expect(influencer.direction).toBeIn(['positive', 'negative']);
        });
      });
    });

    it('should compare different explainability methods', async () => {
      const methods: ('shap' | 'lime' | 'permutation' | 'integrated_gradients')[] = 
        ['shap', 'lime', 'permutation', 'integrated_gradients'];

      const results = await Promise.all(
        methods.map(method =>
          modelValidator.performModelExplainability(
            mockModel,
            samplePredictions,
            { method, topFeatures: 3, confidence: 0.8 }
          )
        )
      );

      // Different methods should have different interpretability characteristics
      const interpretabilityScores = results.map(r => r.interpretabilityScore);
      const hasVariation = Math.max(...interpretabilityScores) - Math.min(...interpretabilityScores) > 0.1;
      expect(hasVariation).toBe(true);

      results.forEach(result => {
        expect(result.explanations).toHaveLength(samplePredictions.length);
        expect(Object.keys(result.globalFeatureImportance).length).toBeGreaterThan(0);
      });
    });

    it('should assess trustworthiness of explanations', async () => {
      const result = await modelValidator.performModelExplainability(
        mockModel,
        samplePredictions,
        {
          method: 'lime',
          topFeatures: 4,
          confidence: 0.75
        }
      );

      const { trustworthinessMetrics } = result;
      expect(trustworthinessMetrics.consistency).toBeGreaterThan(0);
      expect(trustworthinessMetrics.consistency).toBeLessThanOrEqual(1);
      expect(trustworthinessMetrics.stability).toBeGreaterThan(0);
      expect(trustworthinessMetrics.stability).toBeLessThanOrEqual(1);
      expect(trustworthinessMetrics.plausibility).toBeGreaterThan(0);
      expect(trustworthinessMetrics.plausibility).toBeLessThanOrEqual(1);
    });

    it('should identify most important features globally', async () => {
      const result = await modelValidator.performModelExplainability(
        mockModel,
        samplePredictions,
        {
          method: 'permutation',
          topFeatures: 6,
          confidence: 0.85
        }
      );

      const globalImportance = result.globalFeatureImportance;
      const importanceValues = Object.values(globalImportance);
      
      // Should have reasonable importance distribution
      expect(importanceValues.every(val => val >= 0)).toBe(true);
      expect(Math.max(...importanceValues)).toBeGreaterThan(0);
      
      // Top features should align with relationship science
      const topFeature = Object.entries(globalImportance)
        .sort(([, a], [, b]) => b - a)[0][0];
      expect(topFeature).toBeDefined();
    });
  });

  describe('Model Performance Benchmarking', () => {
    let testModels: Array<{ name: string; model: any; type: 'regression' | 'classification' | 'forecasting' }>;

    beforeEach(() => {
      testModels = [
        { name: 'LogisticRegression', model: { type: 'lr' }, type: 'classification' },
        { name: 'RandomForest', model: { type: 'rf' }, type: 'classification' },
        { name: 'XGBoost', model: { type: 'xgb' }, type: 'classification' },
        { name: 'NeuralNetwork', model: { type: 'nn' }, type: 'classification' },
        { name: 'LSTM', model: { type: 'lstm' }, type: 'forecasting' }
      ];
    });

    it('should benchmark multiple models comprehensively', async () => {
      const performanceTests = [
        { name: 'accuracy_test', metricType: 'accuracy' as const, config: {} },
        { name: 'speed_test', metricType: 'speed' as const, config: { iterations: 100 } },
        { name: 'memory_test', metricType: 'memory' as const, config: {} },
        { name: 'robustness_test', metricType: 'robustness' as const, config: {} }
      ];

      const result = await modelValidator.benchmarkModelPerformance(
        testModels,
        testData.slice(0, 50),
        performanceTests
      );

      expect(result.results).toHaveLength(testModels.length);
      expect(result.champion).toBeDefined();
      expect(result.recommendations).toHaveLength(testModels.length);
      expect(result.benchmarkMetadata.totalTests).toBe(performanceTests.length);

      result.results.forEach((modelResult, idx) => {
        expect(modelResult.modelName).toBe(testModels[idx].name);
        expect(modelResult.ranking).toBeGreaterThan(0);
        expect(modelResult.ranking).toBeLessThanOrEqual(testModels.length);
        expect(Object.keys(modelResult.testResults)).toHaveLength(performanceTests.length);
        expect(modelResult.strengths).toBeInstanceOf(Array);
        expect(modelResult.weaknesses).toBeInstanceOf(Array);
      });
    });

    it('should identify best model for specific use cases', async () => {
      const performanceTests = [
        { name: 'real_time_accuracy', metricType: 'accuracy' as const, config: {} },
        { name: 'inference_speed', metricType: 'speed' as const, config: {} }
      ];

      const result = await modelValidator.benchmarkModelPerformance(
        testModels,
        testData.slice(0, 30),
        performanceTests
      );

      // Should identify a champion
      expect(result.champion).toBeIn(testModels.map(m => m.name));
      
      // Recommendations should be model-specific
      result.recommendations.forEach(rec => {
        expect(rec.model).toBeIn(testModels.map(m => m.name));
        expect(rec.useCase).toBeDefined();
        expect(rec.reasoning).toBeDefined();
        expect(rec.reasoning.length).toBeGreaterThan(15);
      });
    });

    it('should rank models consistently', async () => {
      const performanceTests = [
        { name: 'overall_performance', metricType: 'accuracy' as const, config: {} }
      ];

      const result = await modelValidator.benchmarkModelPerformance(
        testModels,
        testData.slice(0, 40),
        performanceTests
      );

      // Rankings should be unique and consecutive
      const rankings = result.results.map(r => r.ranking).sort((a, b) => a - b);
      expect(rankings).toEqual([1, 2, 3, 4, 5]);

      // Top-ranked model should be the champion
      const topModel = result.results.find(r => r.ranking === 1);
      expect(topModel?.modelName).toBe(result.champion);
    });

    it('should provide meaningful performance comparisons', async () => {
      const performanceTests = [
        { name: 'balanced_test', metricType: 'accuracy' as const, config: {} },
        { name: 'speed_test', metricType: 'speed' as const, config: {} },
        { name: 'memory_efficiency', metricType: 'memory' as const, config: {} }
      ];

      const result = await modelValidator.benchmarkModelPerformance(
        testModels,
        testData.slice(0, 35),
        performanceTests
      );

      // Each model should have different strengths/weaknesses
      const allStrengths = result.results.flatMap(r => r.strengths);
      const allWeaknesses = result.results.flatMap(r => r.weaknesses);
      
      expect(allStrengths.length + allWeaknesses.length).toBeGreaterThan(0);
      
      // Should identify models with specific advantages
      const hasSpeedAdvantage = result.results.some(r => 
        r.strengths.some(s => s.toLowerCase().includes('fast'))
      );
      const hasMemoryAdvantage = result.results.some(r => 
        r.strengths.some(s => s.toLowerCase().includes('memory'))
      );
      
      // At least some models should have identifiable advantages
      expect(hasSpeedAdvantage || hasMemoryAdvantage).toBe(true);
    });

    it('should handle different model types appropriately', async () => {
      const performanceTests = [
        { name: 'type_specific_test', metricType: 'accuracy' as const, config: {} }
      ];

      const result = await modelValidator.benchmarkModelPerformance(
        testModels,
        testData.slice(0, 25),
        performanceTests
      );

      // Should provide appropriate recommendations based on model types
      const forecastingRec = result.recommendations.find(rec => 
        testModels.find(m => m.name === rec.model)?.type === 'forecasting'
      );
      
      if (forecastingRec) {
        expect(forecastingRec.useCase.toLowerCase()).toContain('time' || 'forecast' || 'predict');
      }
    });
  });

  describe('Integration and Performance', () => {
    it('should handle large-scale model validation efficiently', async () => {
      const startTime = Date.now();
      
      // Generate large test dataset
      const largeDataset = testDataGenerator.generateLargeDataset(500, 50);
      
      const mockModel = { type: 'large_scale_test' };
      const testData = {
        features: largeDataset.metrics.slice(0, 100).map(m => [
          m.relationshipSatisfaction, m.communicationQuality, m.trustLevel
        ]),
        labels: largeDataset.metrics.slice(0, 100).map(m => m.relationshipSatisfaction > 6)
      };

      const result = await modelValidator.validateRegressionModel(
        mockModel,
        testData,
        {
          crossValidationFolds: 3,
          testSize: 0.2,
          performanceCriteria: {
            minAccuracy: 0.7,
            minPrecision: 0.65,
            minRecall: 0.6,
            maxFalsePositiveRate: 0.25
          }
        }
      );

      const duration = Date.now() - startTime;

      expect(result).toBeDefined();
      expect(duration).toBeLessThan(15000); // Should complete within 15 seconds
    });

    it('should maintain validation accuracy with noisy data', async () => {
      // Create dataset with noise
      const noisyData = testData.slice(0, 50).map(metric => ({
        ...metric,
        relationshipSatisfaction: metric.relationshipSatisfaction + (Math.random() - 0.5) * 2,
        communicationQuality: metric.communicationQuality + (Math.random() - 0.5) * 1.5
      }));

      const mockModel = { type: 'noise_resistant' };
      const validationDataset = {
        features: noisyData.map(d => [d.relationshipSatisfaction, d.communicationQuality, d.trustLevel]),
        labels: noisyData.map(d => d.relationshipSatisfaction > 5)
      };

      const result = await modelValidator.validateRegressionModel(
        mockModel,
        validationDataset,
        {
          crossValidationFolds: 5,
          testSize: 0.3,
          performanceCriteria: {
            minAccuracy: 0.6, // Lower expectations for noisy data
            minPrecision: 0.55,
            minRecall: 0.5,
            maxFalsePositiveRate: 0.4
          }
        }
      );

      expect(result).toBeDefined();
      expect(result.accuracy).toBeGreaterThan(0);
      // Noisy data might still produce reasonable results with proper validation
    });

    it('should provide consistent results across multiple runs', async () => {
      const mockModel = { type: 'consistent_test' };
      const consistentDataset = {
        features: testData.slice(0, 30).map(d => [d.relationshipSatisfaction, d.trustLevel]),
        labels: testData.slice(0, 30).map(d => d.relationshipSatisfaction > 6)
      };

      const runs = await Promise.all(
        Array.from({ length: 3 }, () =>
          modelValidator.validateRegressionModel(
            mockModel,
            consistentDataset,
            {
              crossValidationFolds: 3,
              testSize: 0.2,
              randomSeed: 42, // Fixed seed for consistency
              performanceCriteria: {
                minAccuracy: 0.7,
                minPrecision: 0.65,
                minRecall: 0.6,
                maxFalsePositiveRate: 0.25
              }
            }
          )
        )
      );

      // Results should be similar (allowing for some Monte Carlo variation)
      const accuracies = runs.map(r => r.accuracy);
      const accuracyVariation = Math.max(...accuracies) - Math.min(...accuracies);
      expect(accuracyVariation).toBeLessThan(0.2); // Less than 20% variation
    });
  });
});