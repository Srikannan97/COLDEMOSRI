/**
 * Differential Privacy Implementation for HeartConnect Benchmarking
 * 
 * This module provides privacy-preserving analytics using differential privacy
 * techniques to protect user data while enabling meaningful peer comparisons.
 */

export interface PrivacyParameters {
  epsilon: number; // Privacy budget (lower = more privacy)
  delta: number; // Failure probability
  sensitivity: number; // Maximum change from single record
}

export interface NoiseParameters {
  mechanism: 'laplace' | 'gaussian' | 'exponential';
  scale: number;
  mean?: number;
}

/**
 * Laplace mechanism for differential privacy
 */
export class LaplaceMechanism {
  private epsilon: number;
  private sensitivity: number;

  constructor(epsilon: number, sensitivity: number = 1) {
    this.epsilon = epsilon;
    this.sensitivity = sensitivity;
  }

  /**
   * Add Laplace noise to a numerical value
   */
  addNoise(value: number): number {
    const scale = this.sensitivity / this.epsilon;
    const noise = this.sampleLaplace(0, scale);
    return Math.max(0, value + noise); // Ensure non-negative for counts/scores
  }

  /**
   * Add noise to an array of values
   */
  addNoiseToArray(values: number[]): number[] {
    return values.map(val => this.addNoise(val));
  }

  private sampleLaplace(mean: number, scale: number): number {
    const u = Math.random() - 0.5;
    return mean - scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
  }
}

/**
 * Gaussian mechanism for differential privacy
 */
export class GaussianMechanism {
  private epsilon: number;
  private delta: number;
  private sensitivity: number;

  constructor(epsilon: number, delta: number, sensitivity: number = 1) {
    this.epsilon = epsilon;
    this.delta = delta;
    this.sensitivity = sensitivity;
  }

  addNoise(value: number): number {
    const sigma = this.calculateSigma();
    const noise = this.sampleGaussian(0, sigma);
    return Math.max(0, value + noise);
  }

  private calculateSigma(): number {
    // Sigma calculation for (epsilon, delta)-differential privacy
    const c = Math.sqrt(2 * Math.log(1.25 / this.delta));
    return (c * this.sensitivity) / this.epsilon;
  }

  private sampleGaussian(mean: number, stdDev: number): number {
    // Box-Muller transform
    const u1 = Math.random();
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + stdDev * z;
  }
}

/**
 * Privacy-preserving histogram for categorical data
 */
export class PrivateHistogram {
  private mechanism: LaplaceMechanism;
  private categories: string[];

  constructor(categories: string[], epsilon: number) {
    this.categories = categories;
    this.mechanism = new LaplaceMechanism(epsilon, 1);
  }

  /**
   * Create a differentially private histogram
   */
  createHistogram(data: string[]): Record<string, number> {
    const counts = this.categories.reduce((acc, cat) => {
      acc[cat] = data.filter(item => item === cat).length;
      return acc;
    }, {} as Record<string, number>);

    // Add noise to each count
    Object.keys(counts).forEach(key => {
      counts[key] = Math.round(this.mechanism.addNoise(counts[key]));
    });

    return counts;
  }
}

/**
 * K-anonymity implementation for protecting individual records
 */
export class KAnonymity {
  private k: number;

  constructor(k: number = 5) {
    this.k = k;
  }

  /**
   * Check if a dataset satisfies k-anonymity
   */
  satisfiesKAnonymity<T>(data: T[], identifyingAttributes: string[]): boolean {
    const groups = this.groupByAttributes(data, identifyingAttributes);
    return groups.every(group => group.length >= this.k);
  }

  /**
   * Suppress records to achieve k-anonymity
   */
  enforceKAnonymity<T>(data: T[], identifyingAttributes: string[]): T[] {
    const groups = this.groupByAttributes(data, identifyingAttributes);
    return groups
      .filter(group => group.length >= this.k)
      .flat();
  }

  private groupByAttributes<T>(data: T[], attributes: string[]): T[][] {
    const groups = new Map<string, T[]>();

    data.forEach(record => {
      const key = attributes
        .map(attr => (record as any)[attr])
        .join('|');
      
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(record);
    });

    return Array.from(groups.values());
  }
}

/**
 * Privacy-preserving statistical functions
 */
export class PrivateStatistics {
  private mechanism: LaplaceMechanism | GaussianMechanism;

  constructor(mechanism: LaplaceMechanism | GaussianMechanism) {
    this.mechanism = mechanism;
  }

  /**
   * Calculate private mean
   */
  privateMean(values: number[]): number {
    if (values.length === 0) return 0;
    const sum = values.reduce((a, b) => a + b, 0);
    const noisySum = this.mechanism.addNoise(sum);
    return noisySum / values.length;
  }

  /**
   * Calculate private count
   */
  privateCount(count: number): number {
    return Math.round(this.mechanism.addNoise(count));
  }

  /**
   * Calculate private median (using exponential mechanism)
   */
  privateMedian(values: number[], epsilon: number): number {
    if (values.length === 0) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const candidates = sorted;
    
    // Simple approximation - in practice, use proper exponential mechanism
    const median = sorted[Math.floor(sorted.length / 2)];
    const noise = new LaplaceMechanism(epsilon, 1).addNoise(0);
    return median + noise;
  }

  /**
   * Calculate private percentile
   */
  privatePercentile(values: number[], percentile: number, epsilon: number): number {
    if (values.length === 0) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.floor((percentile / 100) * sorted.length);
    const value = sorted[Math.min(index, sorted.length - 1)];
    
    const noise = new LaplaceMechanism(epsilon / 2, 1).addNoise(0);
    return value + noise;
  }
}

/**
 * Composition theorem utilities for managing privacy budget
 */
export class PrivacyBudgetManager {
  private totalEpsilon: number;
  private usedEpsilon: number;
  private queries: Array<{ query: string; epsilon: number; timestamp: Date }>;

  constructor(totalEpsilon: number = 1.0) {
    this.totalEpsilon = totalEpsilon;
    this.usedEpsilon = 0;
    this.queries = [];
  }

  /**
   * Check if a query can be executed within privacy budget
   */
  canExecuteQuery(epsilon: number): boolean {
    return this.usedEpsilon + epsilon <= this.totalEpsilon;
  }

  /**
   * Consume privacy budget for a query
   */
  consumeBudget(queryName: string, epsilon: number): boolean {
    if (!this.canExecuteQuery(epsilon)) {
      return false;
    }

    this.usedEpsilon += epsilon;
    this.queries.push({
      query: queryName,
      epsilon,
      timestamp: new Date()
    });

    return true;
  }

  /**
   * Get remaining privacy budget
   */
  getRemainingBudget(): number {
    return Math.max(0, this.totalEpsilon - this.usedEpsilon);
  }

  /**
   * Reset privacy budget (use with caution)
   */
  resetBudget(): void {
    this.usedEpsilon = 0;
    this.queries = [];
  }

  /**
   * Get query history
   */
  getQueryHistory(): Array<{ query: string; epsilon: number; timestamp: Date }> {
    return [...this.queries];
  }
}

/**
 * Utility functions for privacy-preserving data processing
 */
export class PrivacyUtils {
  /**
   * Anonymize user identifiers using hash-based approach
   */
  static anonymizeUserId(userId: string, salt: string = 'heartconnect-salt'): string {
    // Use a cryptographic hash for anonymization
    const encoder = new TextEncoder();
    const data = encoder.encode(userId + salt);
    
    return crypto.subtle.digest('SHA-256', data)
      .then(hashBuffer => {
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      })
      .then(hash => hash.substring(0, 16)); // Return first 16 characters
  }

  /**
   * Add temporal noise to timestamps
   */
  static addTemporalNoise(timestamp: Date, maxOffsetHours: number = 24): Date {
    const offsetMs = (Math.random() - 0.5) * 2 * maxOffsetHours * 60 * 60 * 1000;
    return new Date(timestamp.getTime() + offsetMs);
  }

  /**
   * Generalize numerical values to ranges
   */
  static generalizeToRange(value: number, ranges: Array<{ min: number; max: number; label: string }>): string {
    for (const range of ranges) {
      if (value >= range.min && value < range.max) {
        return range.label;
      }
    }
    return 'unknown';
  }

  /**
   * Apply geographical generalization
   */
  static generalizeLocation(city: string, state: string): string {
    // Return only state for privacy
    return state || 'unknown';
  }

  /**
   * Validate privacy parameters
   */
  static validatePrivacyParams(epsilon: number, delta?: number): boolean {
    if (epsilon <= 0 || epsilon > 10) {
      console.warn('Epsilon should be between 0 and 10 for practical applications');
      return false;
    }

    if (delta !== undefined && (delta <= 0 || delta >= 1)) {
      console.warn('Delta should be between 0 and 1');
      return false;
    }

    return true;
  }
}

/**
 * Export default privacy configuration
 */
export const DEFAULT_PRIVACY_CONFIG: PrivacyParameters = {
  epsilon: 1.0, // Standard privacy budget
  delta: 1e-5, // Very small failure probability
  sensitivity: 1.0 // Default sensitivity
};

/**
 * Factory function to create privacy mechanisms
 */
export function createPrivacyMechanism(
  type: 'laplace' | 'gaussian',
  epsilon: number,
  delta?: number,
  sensitivity: number = 1
): LaplaceMechanism | GaussianMechanism {
  if (type === 'laplace') {
    return new LaplaceMechanism(epsilon, sensitivity);
  } else {
    if (delta === undefined) {
      throw new Error('Delta parameter required for Gaussian mechanism');
    }
    return new GaussianMechanism(epsilon, delta, sensitivity);
  }
}
