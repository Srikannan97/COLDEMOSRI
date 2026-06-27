/**
 * Performance Testing Type Definitions
 * Centralized type definitions for the performance testing suite
 */

// Load Testing Types
export interface LoadTestConfig {
  baseUrl: string;
  maxConcurrentUsers: number;
  rampUpTime: number;
  testDuration: number;
  scenarios: string[];
}

export interface UserSimulation {
  userId: string;
  scenario: string;
  operations: UserOperation[];
  startTime: number;
  endTime?: number;
  success: boolean;
  metrics: UserMetrics;
}

export interface UserOperation {
  operationType: string;
  startTime: number;
  duration: number;
  success: boolean;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export interface UserMetrics {
  totalDuration: number;
  operationsCompleted: number;
  operationsFailed: number;
  averageResponseTime: number;
  throughput: number;
}

// API Performance Types
export interface APITestResult {
  endpoint: string;
  method: string;
  duration: number;
  status: number;
  success: boolean;
  errorMessage?: string;
  responseSize?: number;
  requestSize?: number;
}

export interface ThroughputTest {
  targetRPS: number;
  actualRPS: number;
  duration: number;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageLatency: number;
  p95Latency: number;
  p99Latency: number;
}

export interface RateLimitTest {
  endpoint: string;
  rateLimitType: 'requests_per_minute' | 'requests_per_second' | 'concurrent_requests';
  limit: number;
  testRequests: number;
  successfulRequests: number;
  rateLimitedRequests: number;
  enforcementAccuracy: number;
}

// Database Performance Types
export interface DatabaseTestConfig {
  connectionPoolSize: number;
  queryTimeout: number;
  testDataSize: number;
  concurrencyLevel: number;
}

export interface QueryAnalysisResult {
  query: string;
  executionPlan: any;
  duration: number;
  rowsAffected: number;
  indexesUsed: string[];
  recommendations: string[];
  optimizationSuggestions: OptimizationSuggestion[];
}

export interface OptimizationSuggestion {
  type: 'index' | 'query_rewrite' | 'schema_change' | 'configuration';
  priority: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  estimatedImpact: string;
  implementationEffort: 'low' | 'medium' | 'high';
}

// Frontend Performance Types
export interface CoreWebVitalsMetrics {
  LCP: number; // Largest Contentful Paint
  FID: number; // First Input Delay
  CLS: number; // Cumulative Layout Shift
  FCP: number; // First Contentful Paint
  TTI: number; // Time to Interactive
}

export interface BundleAnalysis {
  javascriptSize: number;
  cssSize: number;
  imageSize: number;
  totalSize: number;
  gzippedSize: number;
  chunkCount: number;
  largestChunk: string;
  unusedCode: number;
}

export interface RenderingPerformance {
  componentName: string;
  renderTime: number;
  updateTime: number;
  mountTime: number;
  unmountTime: number;
  memoryUsage: number;
  domNodes: number;
}

// Real-time Performance Types
export interface WebSocketPerformanceMetrics {
  connectionTime: number;
  messageLatency: number;
  throughput: number; // messages per second
  connectionStability: number; // percentage uptime
  reconnectionCount: number;
  dataTransferred: number;
}

export interface RealtimeTestScenario {
  name: string;
  concurrentConnections: number;
  messageRate: number; // messages per second
  testDuration: number;
  messageSize: number;
  expectedLatency: number;
  expectedThroughput: number;
}

// AI Processing Performance Types
export interface AIProcessingMetrics {
  processingTime: number;
  accuracy: number;
  confidence: number;
  resourceUsage: ResourceUsage;
  cacheHitRate: number;
  modelVersion: string;
}

export interface SpiritualAnalysisPerformance {
  analysisType: 'palmistry' | 'astrology' | 'numerology' | 'handwriting';
  inputComplexity: 'low' | 'medium' | 'high';
  processingTime: number;
  confidence: number;
  insightsGenerated: number;
  resourceEfficiency: number;
}

export interface CompatibilityAnalysisMetrics {
  userCount: number;
  dimensionsAnalyzed: number;
  processingTime: number;
  accuracy: number;
  cacheUtilization: number;
  scalabilityScore: number;
}

// Mobile Performance Types
export interface MobilePerformanceMetrics {
  deviceType: string;
  viewportSize: { width: number; height: number };
  touchResponseTime: number;
  batteryImpact: BatteryImpact;
  networkEfficiency: NetworkEfficiency;
  memoryUsage: number;
  cpuUsage: number;
}

export interface BatteryImpact {
  cpuIntensiveOperations: number;
  networkRequests: number;
  backgroundProcessing: number;
  batteryDrainRate: number; // percentage per hour
  optimizationScore: number;
}

export interface NetworkEfficiency {
  requestCount: number;
  totalDataTransferred: number;
  cacheHitRate: number;
  compressionRatio: number;
  offlineCapability: boolean;
}

// Memory and Resource Types
export interface ResourceUsage {
  cpuPercent: number;
  memoryMB: number;
  diskIOKB: number;
  networkIOKB: number;
  gpuPercent?: number;
}

export interface MemoryLeakAnalysis {
  leakDetected: boolean;
  leakType: 'heap' | 'external' | 'buffers' | 'handles';
  leakRate: number; // bytes per second
  severity: 'low' | 'medium' | 'high' | 'critical';
  affectedComponents: string[];
  recommendedActions: string[];
}

export interface GarbageCollectionMetrics {
  gcCount: number;
  gcTime: number;
  heapSizeBefore: number;
  heapSizeAfter: number;
  gcEfficiency: number;
  pauseTime: number;
}

// Performance Analysis Types
export interface PerformanceBaseline {
  testName: string;
  baselineValue: number;
  acceptableRange: { min: number; max: number };
  warningThreshold: number;
  criticalThreshold: number;
  establishedAt: number;
  lastUpdated: number;
}

export interface PerformanceRegression {
  testName: string;
  metric: string;
  previousValue: number;
  currentValue: number;
  degradationPercent: number;
  detectedAt: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface PerformanceTrend {
  metric: string;
  timeframe: string;
  direction: 'improving' | 'stable' | 'degrading';
  changePercent: number;
  confidence: number;
  dataPoints: number;
}

// Monitoring and Alerting Types
export interface PerformanceAlert {
  id: string;
  type: 'threshold_exceeded' | 'regression_detected' | 'anomaly_detected';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  metric: string;
  currentValue: number;
  thresholdValue: number;
  triggeredAt: number;
  resolvedAt?: number;
  actionsTaken: string[];
}

export interface MonitoringThreshold {
  metric: string;
  warningThreshold: number;
  criticalThreshold: number;
  comparisonType: 'greater_than' | 'less_than' | 'percent_change';
  timeWindow: number; // seconds
  consecutiveAlerts: number;
}

export interface DashboardMetrics {
  timestamp: number;
  responseTime: {
    current: number;
    average: number;
    p95: number;
    p99: number;
  };
  throughput: {
    current: number;
    peak: number;
    average: number;
  };
  errorRate: {
    current: number;
    average: number;
    spike: boolean;
  };
  systemHealth: {
    overall: 'healthy' | 'warning' | 'critical';
    components: Record<string, ComponentHealth>;
  };
}

export interface ComponentHealth {
  status: 'healthy' | 'warning' | 'critical';
  responseTime?: number;
  availability?: number;
  lastCheck: number;
  metrics: Record<string, number>;
}

// Test Configuration Types
export interface PerformanceTestSuite {
  name: string;
  description: string;
  tests: PerformanceTestDefinition[];
  globalConfig: TestGlobalConfig;
  executionOrder: 'parallel' | 'sequential' | 'mixed';
  reportingConfig: ReportingConfig;
}

export interface PerformanceTestDefinition {
  name: string;
  type: 'load' | 'stress' | 'volume' | 'spike' | 'endurance';
  category: 'api' | 'database' | 'frontend' | 'realtime' | 'ai' | 'mobile';
  config: any;
  expectations: PerformanceExpectation[];
  tags: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface PerformanceExpectation {
  metric: string;
  operator: 'less_than' | 'greater_than' | 'between' | 'approximately';
  value: number | [number, number];
  tolerance?: number; // percentage
  critical: boolean;
}

export interface TestGlobalConfig {
  timeout: number;
  retries: number;
  parallel: boolean;
  maxConcurrency: number;
  environment: 'development' | 'staging' | 'production';
  dataSetup: boolean;
  dataCleanup: boolean;
}

export interface ReportingConfig {
  formats: ('json' | 'html' | 'csv' | 'pdf')[];
  includeCharts: boolean;
  includeRawData: boolean;
  aggregationLevel: 'detailed' | 'summary' | 'executive';
  distributionChannels: ('file' | 'email' | 'slack' | 'webhook')[];
}

// Utility Types
export type PerformanceMetricValue = number | string | boolean | null;

export interface TimeSeries {
  timestamp: number;
  value: number;
  metadata?: Record<string, any>;
}

export interface PerformanceComparison {
  baseline: PerformanceMetricValue;
  current: PerformanceMetricValue;
  change: number; // percentage
  changeDirection: 'improvement' | 'regression' | 'neutral';
  significance: 'low' | 'medium' | 'high';
}

export interface TestEnvironment {
  name: string;
  url: string;
  region: string;
  infrastructure: {
    cpu: string;
    memory: string;
    storage: string;
    network: string;
  };
  scalingConfig: {
    minInstances: number;
    maxInstances: number;
    targetCPU: number;
    targetMemory: number;
  };
}

// Error Types
export class PerformanceTestError extends Error {
  constructor(
    message: string,
    public testName: string,
    public category: string,
    public severity: 'low' | 'medium' | 'high' | 'critical',
    public metadata?: Record<string, any>
  ) {
    super(message);
    this.name = 'PerformanceTestError';
  }
}

export class ThresholdExceededError extends PerformanceTestError {
  constructor(
    public metric: string,
    public actualValue: number,
    public thresholdValue: number,
    public testName: string
  ) {
    super(
      `Performance threshold exceeded: ${metric} is ${actualValue}, expected <= ${thresholdValue}`,
      testName,
      'threshold',
      actualValue > thresholdValue * 2 ? 'critical' : 'high',
      { metric, actualValue, thresholdValue }
    );
    this.name = 'ThresholdExceededError';
  }
}