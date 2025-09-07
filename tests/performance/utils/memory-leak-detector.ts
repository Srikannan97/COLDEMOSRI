/**
 * Memory Leak Detection Utility
 * Detects and prevents memory leaks in performance testing
 */

import { performance } from 'perf_hooks';

export interface MemorySnapshot {
  timestamp: number;
  heapUsed: number;
  heapTotal: number;
  external: number;
  rss: number;
  arrayBuffers: number;
}

export interface MemoryLeak {
  detectedAt: number;
  leakType: 'heap' | 'external' | 'buffers';
  leakRate: number; // bytes per second
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  recommendation: string;
}

export interface MemoryAnalysis {
  duration: number;
  totalGrowth: number;
  growthRate: number;
  peakMemory: number;
  averageMemory: number;
  gcEfficiency: number;
  leaksDetected: MemoryLeak[];
  recommendations: string[];
}

export class MemoryLeakDetector {
  private snapshots: MemorySnapshot[] = [];
  private startTime: number = 0;
  private monitoringInterval?: NodeJS.Timeout;
  private gcCountBefore: number = 0;
  private gcCountAfter: number = 0;
  private isMonitoring: boolean = false;

  /**
   * Start memory monitoring
   */
  startMonitoring(intervalMs: number = 1000): void {
    if (this.isMonitoring) {
      return;
    }

    this.isMonitoring = true;
    this.startTime = performance.now();
    this.snapshots = [];
    
    // Get initial GC count if available
    if (global.gc && (performance as any).measureUserAgentSpecificMemory) {
      this.gcCountBefore = this.getGCCount();
    }

    // Take initial snapshot
    this.takeSnapshot();

    // Start periodic monitoring
    this.monitoringInterval = setInterval(() => {
      this.takeSnapshot();
      this.detectLeaks();
    }, intervalMs);

    console.log('Memory leak monitoring started');
  }

  /**
   * Stop memory monitoring and return analysis
   */
  stopMonitoring(): MemoryAnalysis {
    if (!this.isMonitoring) {
      throw new Error('Memory monitoring is not running');
    }

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }

    this.isMonitoring = false;
    
    // Get final GC count
    if (global.gc) {
      this.gcCountAfter = this.getGCCount();
    }

    // Take final snapshot
    this.takeSnapshot();

    return this.analyzeMemoryUsage();
  }

  /**
   * Force garbage collection if available
   */
  forceGC(): boolean {
    if (global.gc) {
      global.gc();
      return true;
    }
    console.warn('Garbage collection is not available. Run with --expose-gc flag.');
    return false;
  }

  /**
   * Take a memory snapshot
   */
  takeSnapshot(): MemorySnapshot {
    const memUsage = process.memoryUsage();
    const snapshot: MemorySnapshot = {
      timestamp: performance.now(),
      heapUsed: memUsage.heapUsed,
      heapTotal: memUsage.heapTotal,
      external: memUsage.external,
      rss: memUsage.rss,
      arrayBuffers: memUsage.arrayBuffers || 0
    };

    this.snapshots.push(snapshot);
    return snapshot;
  }

  /**
   * Get current memory usage
   */
  getCurrentMemoryUsage(): MemorySnapshot {
    return this.takeSnapshot();
  }

  /**
   * Detect memory leaks based on snapshots
   */
  private detectLeaks(): MemoryLeak[] {
    const leaks: MemoryLeak[] = [];
    
    if (this.snapshots.length < 10) {
      return leaks; // Need more data points
    }

    const recentSnapshots = this.snapshots.slice(-10);
    const duration = recentSnapshots[recentSnapshots.length - 1].timestamp - recentSnapshots[0].timestamp;
    
    if (duration < 5000) {
      return leaks; // Need at least 5 seconds of data
    }

    // Check for heap growth
    const heapGrowth = this.calculateGrowthRate(recentSnapshots, 'heapUsed');
    if (heapGrowth > 1024 * 1024) { // 1MB/sec growth
      const severity = this.calculateSeverity(heapGrowth, 1024 * 1024);
      leaks.push({
        detectedAt: performance.now(),
        leakType: 'heap',
        leakRate: heapGrowth,
        severity,
        description: `Heap memory growing at ${this.formatBytes(heapGrowth)}/sec`,
        recommendation: 'Check for unclosed resources, event listeners, or circular references'
      });
    }

    // Check for external memory growth
    const externalGrowth = this.calculateGrowthRate(recentSnapshots, 'external');
    if (externalGrowth > 512 * 1024) { // 512KB/sec growth
      const severity = this.calculateSeverity(externalGrowth, 512 * 1024);
      leaks.push({
        detectedAt: performance.now(),
        leakType: 'external',
        leakRate: externalGrowth,
        severity,
        description: `External memory growing at ${this.formatBytes(externalGrowth)}/sec`,
        recommendation: 'Check for buffer leaks, file handles, or native module issues'
      });
    }

    // Check for array buffer growth
    const bufferGrowth = this.calculateGrowthRate(recentSnapshots, 'arrayBuffers');
    if (bufferGrowth > 256 * 1024) { // 256KB/sec growth
      const severity = this.calculateSeverity(bufferGrowth, 256 * 1024);
      leaks.push({
        detectedAt: performance.now(),
        leakType: 'buffers',
        leakRate: bufferGrowth,
        severity,
        description: `ArrayBuffer memory growing at ${this.formatBytes(bufferGrowth)}/sec`,
        recommendation: 'Check for large array allocations or image/file processing leaks'
      });
    }

    return leaks;
  }

  /**
   * Calculate memory growth rate
   */
  private calculateGrowthRate(snapshots: MemorySnapshot[], field: keyof MemorySnapshot): number {
    if (snapshots.length < 2) return 0;

    const first = snapshots[0];
    const last = snapshots[snapshots.length - 1];
    const timeDiff = (last.timestamp - first.timestamp) / 1000; // Convert to seconds
    const memoryDiff = (last[field] as number) - (first[field] as number);

    return memoryDiff / timeDiff; // bytes per second
  }

  /**
   * Calculate leak severity
   */
  private calculateSeverity(rate: number, threshold: number): 'low' | 'medium' | 'high' | 'critical' {
    const ratio = rate / threshold;
    
    if (ratio < 2) return 'low';
    if (ratio < 5) return 'medium';
    if (ratio < 10) return 'high';
    return 'critical';
  }

  /**
   * Analyze overall memory usage
   */
  private analyzeMemoryUsage(): MemoryAnalysis {
    if (this.snapshots.length < 2) {
      throw new Error('Not enough memory snapshots for analysis');
    }

    const first = this.snapshots[0];
    const last = this.snapshots[this.snapshots.length - 1];
    const duration = (last.timestamp - first.timestamp) / 1000; // seconds
    
    const totalGrowth = last.heapUsed - first.heapUsed;
    const growthRate = totalGrowth / duration; // bytes per second
    
    const peakMemory = Math.max(...this.snapshots.map(s => s.heapUsed));
    const averageMemory = this.snapshots.reduce((sum, s) => sum + s.heapUsed, 0) / this.snapshots.length;
    
    // Calculate GC efficiency
    const gcEfficiency = this.calculateGCEfficiency();
    
    // Detect all leaks throughout the monitoring period
    const allLeaks = this.getAllDetectedLeaks();
    
    const recommendations = this.generateRecommendations(totalGrowth, growthRate, gcEfficiency, allLeaks);

    return {
      duration,
      totalGrowth,
      growthRate,
      peakMemory,
      averageMemory,
      gcEfficiency,
      leaksDetected: allLeaks,
      recommendations
    };
  }

  /**
   * Calculate garbage collection efficiency
   */
  private calculateGCEfficiency(): number {
    if (this.snapshots.length < 10) return 0;

    // Look for GC patterns (memory drops)
    let gcEvents = 0;
    let totalReclaimed = 0;

    for (let i = 1; i < this.snapshots.length; i++) {
      const prev = this.snapshots[i - 1];
      const curr = this.snapshots[i];
      
      // Detect significant memory drops (potential GC)
      const drop = prev.heapUsed - curr.heapUsed;
      if (drop > 1024 * 1024) { // 1MB drop
        gcEvents++;
        totalReclaimed += drop;
      }
    }

    // Calculate efficiency as reclaimed memory / total growth
    const totalGrowth = this.snapshots[this.snapshots.length - 1].heapUsed - this.snapshots[0].heapUsed;
    if (totalGrowth <= 0) return 100; // No growth, perfect efficiency
    
    return Math.min(100, (totalReclaimed / totalGrowth) * 100);
  }

  /**
   * Get all leaks detected during monitoring
   */
  private getAllDetectedLeaks(): MemoryLeak[] {
    const allLeaks: MemoryLeak[] = [];
    
    // Analyze the entire monitoring period for leaks
    if (this.snapshots.length >= 10) {
      const windowSize = 10;
      for (let i = windowSize; i < this.snapshots.length; i++) {
        const window = this.snapshots.slice(i - windowSize, i);
        const windowLeaks = this.detectLeaksInWindow(window);
        allLeaks.push(...windowLeaks);
      }
    }

    // Remove duplicates and merge similar leaks
    return this.consolidateLeaks(allLeaks);
  }

  /**
   * Detect leaks in a specific window of snapshots
   */
  private detectLeaksInWindow(window: MemorySnapshot[]): MemoryLeak[] {
    const leaks: MemoryLeak[] = [];
    const duration = window[window.length - 1].timestamp - window[0].timestamp;
    
    if (duration < 3000) return leaks; // Need at least 3 seconds
    
    const heapGrowth = this.calculateGrowthRate(window, 'heapUsed');
    const externalGrowth = this.calculateGrowthRate(window, 'external');
    
    if (heapGrowth > 512 * 1024) { // 512KB/sec
      leaks.push({
        detectedAt: window[window.length - 1].timestamp,
        leakType: 'heap',
        leakRate: heapGrowth,
        severity: this.calculateSeverity(heapGrowth, 512 * 1024),
        description: `Heap growth detected: ${this.formatBytes(heapGrowth)}/sec`,
        recommendation: 'Monitor object allocations and disposal'
      });
    }

    if (externalGrowth > 256 * 1024) { // 256KB/sec
      leaks.push({
        detectedAt: window[window.length - 1].timestamp,
        leakType: 'external',
        leakRate: externalGrowth,
        severity: this.calculateSeverity(externalGrowth, 256 * 1024),
        description: `External memory growth: ${this.formatBytes(externalGrowth)}/sec`,
        recommendation: 'Check external resources and native modules'
      });
    }

    return leaks;
  }

  /**
   * Consolidate similar leaks
   */
  private consolidateLeaks(leaks: MemoryLeak[]): MemoryLeak[] {
    const consolidated = new Map<string, MemoryLeak>();
    
    leaks.forEach(leak => {
      const key = `${leak.leakType}-${leak.severity}`;
      const existing = consolidated.get(key);
      
      if (existing) {
        // Update with most severe instance
        if (leak.leakRate > existing.leakRate) {
          consolidated.set(key, leak);
        }
      } else {
        consolidated.set(key, leak);
      }
    });

    return Array.from(consolidated.values())
      .sort((a, b) => {
        const severityOrder = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
        return severityOrder[b.severity] - severityOrder[a.severity];
      });
  }

  /**
   * Generate recommendations based on analysis
   */
  private generateRecommendations(
    totalGrowth: number,
    growthRate: number,
    gcEfficiency: number,
    leaks: MemoryLeak[]
  ): string[] {
    const recommendations: string[] = [];

    if (totalGrowth > 50 * 1024 * 1024) { // 50MB total growth
      recommendations.push('Significant memory growth detected. Review memory allocation patterns.');
    }

    if (growthRate > 1024 * 1024) { // 1MB/sec growth rate
      recommendations.push('High memory growth rate. Check for memory leaks or inefficient algorithms.');
    }

    if (gcEfficiency < 50) {
      recommendations.push('Low garbage collection efficiency. Objects may not be properly disposed.');
    }

    const criticalLeaks = leaks.filter(l => l.severity === 'critical');
    if (criticalLeaks.length > 0) {
      recommendations.push(`${criticalLeaks.length} critical memory leaks detected. Immediate action required.`);
    }

    const highSeverityLeaks = leaks.filter(l => l.severity === 'high');
    if (highSeverityLeaks.length > 0) {
      recommendations.push(`${highSeverityLeaks.length} high-severity leaks found. Review resource management.`);
    }

    if (leaks.some(l => l.leakType === 'external')) {
      recommendations.push('External memory leaks detected. Check file handles, network connections, and native modules.');
    }

    if (leaks.some(l => l.leakType === 'buffers')) {
      recommendations.push('Buffer memory leaks detected. Review ArrayBuffer usage and image processing.');
    }

    if (recommendations.length === 0) {
      if (totalGrowth < 10 * 1024 * 1024 && gcEfficiency > 70) {
        recommendations.push('Memory usage looks healthy. Continue monitoring during extended runs.');
      } else {
        recommendations.push('Memory usage appears stable but continue monitoring for trends.');
      }
    }

    // Add specific recommendations for performance testing
    recommendations.push('For performance tests: Run with --expose-gc for better memory analysis');
    recommendations.push('Consider running tests with --max-old-space-size if encountering OOM errors');

    return recommendations;
  }

  /**
   * Get GC count (if available)
   */
  private getGCCount(): number {
    try {
      // This would need to be implemented with a native module or performance hooks
      // For now, return 0 as placeholder
      return 0;
    } catch {
      return 0;
    }
  }

  /**
   * Format bytes for human-readable output
   */
  private formatBytes(bytes: number): string {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    
    const i = Math.floor(Math.log(Math.abs(bytes)) / Math.log(1024));
    const formattedBytes = (bytes / Math.pow(1024, i)).toFixed(2);
    
    return `${formattedBytes} ${sizes[i]}`;
  }

  /**
   * Get memory usage summary
   */
  getMemorySummary(): {
    current: MemorySnapshot;
    peak: number;
    growth: number;
    isMonitoring: boolean;
    snapshotCount: number;
  } {
    const current = this.getCurrentMemoryUsage();
    const peak = this.snapshots.length > 0 
      ? Math.max(...this.snapshots.map(s => s.heapUsed))
      : current.heapUsed;
    const growth = this.snapshots.length > 0 
      ? current.heapUsed - this.snapshots[0].heapUsed
      : 0;

    return {
      current,
      peak,
      growth,
      isMonitoring: this.isMonitoring,
      snapshotCount: this.snapshots.length
    };
  }

  /**
   * Clear snapshots (useful for testing)
   */
  clear(): void {
    this.snapshots = [];
    this.startTime = 0;
    this.gcCountBefore = 0;
    this.gcCountAfter = 0;
    
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
    
    this.isMonitoring = false;
  }
}