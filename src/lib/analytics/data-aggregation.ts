/**
 * Data Aggregation Service
 * ETL processes for analytics data with real-time metric calculations
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../../types/database';

export interface MetricDefinition {
  key: string;
  name: string;
  query: string;
  refreshInterval: number; // milliseconds
  dependencies?: string[];
  aggregationType: 'sum' | 'avg' | 'count' | 'max' | 'min' | 'percentile';
  cacheTTL?: number;
}

export interface AggregatedMetric {
  key: string;
  value: number;
  timestamp: Date;
  metadata?: Record<string, any>;
  trend?: 'up' | 'down' | 'stable';
  change?: number;
}

export interface ETLJob {
  id: string;
  name: string;
  sourceTable: string;
  targetTable: string;
  transformFunction: (data: any[]) => any[];
  schedule: string; // cron expression
  lastRun?: Date;
  nextRun?: Date;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

export interface CacheEntry {
  value: any;
  timestamp: Date;
  ttl: number;
  hits: number;
}

export class DataAggregationService {
  private client: SupabaseClient<Database>;
  private metrics = new Map<string, MetricDefinition>();
  private cache = new Map<string, CacheEntry>();
  private refreshTimers = new Map<string, NodeJS.Timeout>();
  private etlJobs = new Map<string, ETLJob>();
  private isProcessing = new Map<string, boolean>();
  private subscribers = new Map<string, Set<(metric: AggregatedMetric) => void>>();

  constructor(client: SupabaseClient<Database>) {
    this.client = client;
    this.startCacheCleanup();
  }

  /**
   * Register a metric for real-time aggregation
   */
  registerMetric(definition: MetricDefinition): void {
    this.metrics.set(definition.key, definition);
    this.scheduleMetricRefresh(definition);
  }

  /**
   * Unregister a metric
   */
  unregisterMetric(key: string): void {
    this.metrics.delete(key);
    this.cache.delete(key);
    
    const timer = this.refreshTimers.get(key);
    if (timer) {
      clearInterval(timer);
      this.refreshTimers.delete(key);
    }
  }

  /**
   * Get current metric value
   */
  async getMetric(key: string, forceRefresh = false): Promise<AggregatedMetric | null> {
    const definition = this.metrics.get(key);
    if (!definition) {
      throw new Error(`Metric ${key} not registered`);
    }

    // Check cache first
    if (!forceRefresh) {
      const cached = this.getCachedValue(key);
      if (cached) {
        return cached;
      }
    }

    return await this.calculateMetric(definition);
  }

  /**
   * Get multiple metrics
   */
  async getMetrics(keys: string[], forceRefresh = false): Promise<Map<string, AggregatedMetric | null>> {
    const promises = keys.map(key => this.getMetric(key, forceRefresh));
    const results = await Promise.all(promises);
    
    const metricsMap = new Map<string, AggregatedMetric | null>();
    keys.forEach((key, index) => {
      metricsMap.set(key, results[index]);
    });
    
    return metricsMap;
  }

  /**
   * Subscribe to metric updates
   */
  subscribeToMetric(key: string, callback: (metric: AggregatedMetric) => void): () => void {
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set());
    }
    
    this.subscribers.get(key)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      const subs = this.subscribers.get(key);
      if (subs) {
        subs.delete(callback);
        if (subs.size === 0) {
          this.subscribers.delete(key);
        }
      }
    };
  }

  /**
   * Register ETL job
   */
  registerETLJob(job: ETLJob): void {
    this.etlJobs.set(job.id, job);
    this.scheduleETLJob(job);
  }

  /**
   * Execute ETL job manually
   */
  async executeETLJob(jobId: string): Promise<void> {
    const job = this.etlJobs.get(jobId);
    if (!job) {
      throw new Error(`ETL job ${jobId} not found`);
    }

    if (this.isProcessing.get(jobId)) {
      console.warn(`ETL job ${jobId} is already running`);
      return;
    }

    await this.runETLJob(job);
  }

  /**
   * Get ETL job status
   */
  getETLJobStatus(jobId: string): ETLJob | null {
    return this.etlJobs.get(jobId) || null;
  }

  /**
   * Dashboard analytics aggregation
   */
  async getDashboardAnalytics(userId?: string, timeframe = '24h'): Promise<{
    totalUsers: number;
    activeUsers: number;
    completedProfiles: number;
    successfulMatches: number;
    averageEngagement: number;
    growthRate: number;
    trends: Record<string, number[]>;
  }> {
    const timeFilter = this.getTimeFilter(timeframe);
    
    const [
      totalUsers,
      activeUsers,
      completedProfiles,
      successfulMatches,
      engagement,
      trends
    ] = await Promise.all([
      this.executeAggregationQuery(`
        SELECT COUNT(*) as count 
        FROM auth.users 
        WHERE created_at >= '${timeFilter}'
      `),
      this.executeAggregationQuery(`
        SELECT COUNT(DISTINCT user_id) as count 
        FROM user_profiles 
        WHERE updated_at >= '${timeFilter}'
      `),
      this.executeAggregationQuery(`
        SELECT COUNT(*) as count 
        FROM user_profiles 
        WHERE profile_complete = true 
        AND updated_at >= '${timeFilter}'
      `),
      this.executeAggregationQuery(`
        SELECT COUNT(*) as count 
        FROM relationships 
        WHERE status = 'matched' 
        AND created_at >= '${timeFilter}'
      `),
      this.calculateEngagementMetrics(timeFilter, userId),
      this.getTrendData(timeFilter)
    ]);

    return {
      totalUsers: totalUsers[0]?.count || 0,
      activeUsers: activeUsers[0]?.count || 0,
      completedProfiles: completedProfiles[0]?.count || 0,
      successfulMatches: successfulMatches[0]?.count || 0,
      averageEngagement: engagement,
      growthRate: await this.calculateGrowthRate(timeframe),
      trends
    };
  }

  /**
   * Real-time coaching analytics
   */
  async getCoachingAnalytics(coachId?: string): Promise<{
    totalClients: number;
    activeClients: number;
    completedSessions: number;
    averageRating: number;
    clientProgress: Array<{
      clientId: string;
      progressScore: number;
      lastActivity: Date;
    }>;
  }> {
    const coachFilter = coachId ? `AND coach_id = '${coachId}'` : '';
    
    const [
      totalClients,
      activeClients,
      completedSessions,
      ratings,
      clientProgress
    ] = await Promise.all([
      this.executeAggregationQuery(`
        SELECT COUNT(*) as count 
        FROM coach_assignments 
        WHERE status = 'active' ${coachFilter}
      `),
      this.executeAggregationQuery(`
        SELECT COUNT(*) as count 
        FROM coach_assignments 
        WHERE status = 'active' 
        AND last_contact >= NOW() - INTERVAL '7 days' ${coachFilter}
      `),
      this.executeAggregationQuery(`
        SELECT COUNT(*) as count 
        FROM coaching_sessions 
        WHERE status = 'completed' ${coachFilter}
      `),
      this.executeAggregationQuery(`
        SELECT AVG(rating) as avg_rating 
        FROM coaching_sessions 
        WHERE rating IS NOT NULL ${coachFilter}
      `),
      this.getClientProgressData(coachId)
    ]);

    return {
      totalClients: totalClients[0]?.count || 0,
      activeClients: activeClients[0]?.count || 0,
      completedSessions: completedSessions[0]?.count || 0,
      averageRating: ratings[0]?.avg_rating || 0,
      clientProgress
    };
  }

  /**
   * Calculate metric with trend analysis
   */
  private async calculateMetric(definition: MetricDefinition): Promise<AggregatedMetric> {
    try {
      const currentValue = await this.executeAggregationQuery(definition.query);
      const previousValue = await this.getPreviousValue(definition);
      
      const value = this.extractValue(currentValue, definition.aggregationType);
      const change = previousValue ? value - previousValue : 0;
      const trend = this.determineTrend(change);
      
      const metric: AggregatedMetric = {
        key: definition.key,
        value,
        timestamp: new Date(),
        trend,
        change: Math.abs(change)
      };
      
      // Cache the result
      this.setCacheValue(definition.key, metric, definition.cacheTTL || 300000); // 5 minutes default
      
      // Notify subscribers
      this.notifySubscribers(definition.key, metric);
      
      return metric;
    } catch (error) {
      console.error(`Error calculating metric ${definition.key}:`, error);
      throw error;
    }
  }

  /**
   * Execute aggregation query
   */
  private async executeAggregationQuery(query: string): Promise<any[]> {
    try {
      const { data, error } = await this.client.rpc('execute_aggregation_query', {
        query_text: query
      });
      
      if (error) {
        throw error;
      }
      
      return data || [];
    } catch (error) {
      // Fallback to direct query if RPC not available
      console.warn('RPC not available, using direct query');
      const { data, error: queryError } = await this.client
        .from('user_profiles') // This is a fallback table
        .select('*')
        .limit(1);
      
      if (queryError) {
        throw queryError;
      }
      
      return data || [];
    }
  }

  /**
   * Schedule metric refresh
   */
  private scheduleMetricRefresh(definition: MetricDefinition): void {
    const timer = setInterval(async () => {
      try {
        await this.calculateMetric(definition);
      } catch (error) {
        console.error(`Error refreshing metric ${definition.key}:`, error);
      }
    }, definition.refreshInterval);
    
    this.refreshTimers.set(definition.key, timer);
  }

  /**
   * Schedule ETL job
   */
  private scheduleETLJob(job: ETLJob): void {
    // Simple interval-based scheduling (in production, use a proper cron library)
    const interval = this.parseCronToInterval(job.schedule);
    
    if (interval > 0) {
      const timer = setInterval(async () => {
        await this.runETLJob(job);
      }, interval);
      
      // Store timer reference for cleanup
      (job as any).timer = timer;
    }
  }

  /**
   * Run ETL job
   */
  private async runETLJob(job: ETLJob): Promise<void> {
    this.isProcessing.set(job.id, true);
    job.status = 'running';
    job.lastRun = new Date();
    
    try {
      // Extract data from source
      const { data: sourceData, error } = await this.client
        .from(job.sourceTable as any)
        .select('*');
      
      if (error) {
        throw error;
      }
      
      // Transform data
      const transformedData = job.transformFunction(sourceData || []);
      
      // Load data to target
      if (transformedData.length > 0) {
        const { error: insertError } = await this.client
          .from(job.targetTable as any)
          .upsert(transformedData);
        
        if (insertError) {
          throw insertError;
        }
      }
      
      job.status = 'completed';
    } catch (error) {
      job.status = 'failed';
      console.error(`ETL job ${job.id} failed:`, error);
      throw error;
    } finally {
      this.isProcessing.set(job.id, false);
    }
  }

  /**
   * Cache management
   */
  private getCachedValue(key: string): AggregatedMetric | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp.getTime() > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    entry.hits++;
    return entry.value;
  }

  private setCacheValue(key: string, value: AggregatedMetric, ttl: number): void {
    this.cache.set(key, {
      value,
      timestamp: new Date(),
      ttl,
      hits: 0
    });
  }

  /**
   * Utility methods
   */
  private extractValue(data: any[], aggregationType: string): number {
    if (!data || data.length === 0) return 0;
    
    const values = data.map(row => Object.values(row)[0] as number).filter(v => v !== null);
    
    switch (aggregationType) {
      case 'sum':
        return values.reduce((acc, val) => acc + val, 0);
      case 'avg':
        return values.length > 0 ? values.reduce((acc, val) => acc + val, 0) / values.length : 0;
      case 'count':
        return values.length;
      case 'max':
        return Math.max(...values);
      case 'min':
        return Math.min(...values);
      default:
        return values[0] || 0;
    }
  }

  private determineTrend(change: number): 'up' | 'down' | 'stable' {
    if (Math.abs(change) < 0.01) return 'stable';
    return change > 0 ? 'up' : 'down';
  }

  private getTimeFilter(timeframe: string): string {
    const now = new Date();
    const hours = timeframe.endsWith('h') ? parseInt(timeframe) : 24;
    const filterDate = new Date(now.getTime() - hours * 60 * 60 * 1000);
    return filterDate.toISOString();
  }

  private parseCronToInterval(cron: string): number {
    // Simple cron parser - in production use a proper library
    if (cron === '*/5 * * * *') return 5 * 60 * 1000; // 5 minutes
    if (cron === '0 * * * *') return 60 * 60 * 1000; // 1 hour
    if (cron === '0 0 * * *') return 24 * 60 * 60 * 1000; // 24 hours
    return 0;
  }

  private async getPreviousValue(definition: MetricDefinition): Promise<number | null> {
    // Implementation would fetch historical data
    return null;
  }

  private async calculateEngagementMetrics(timeFilter: string, userId?: string): Promise<number> {
    // Implementation for engagement calculation
    return 0;
  }

  private async calculateGrowthRate(timeframe: string): Promise<number> {
    // Implementation for growth rate calculation
    return 0;
  }

  private async getTrendData(timeFilter: string): Promise<Record<string, number[]>> {
    // Implementation for trend data
    return {};
  }

  private async getClientProgressData(coachId?: string): Promise<Array<{
    clientId: string;
    progressScore: number;
    lastActivity: Date;
  }>> {
    // Implementation for client progress data
    return [];
  }

  private notifySubscribers(key: string, metric: AggregatedMetric): void {
    const subscribers = this.subscribers.get(key);
    if (subscribers) {
      subscribers.forEach(callback => {
        try {
          callback(metric);
        } catch (error) {
          console.error(`Error notifying subscriber for metric ${key}:`, error);
        }
      });
    }
  }

  private startCacheCleanup(): void {
    setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.cache.entries()) {
        if (now - entry.timestamp.getTime() > entry.ttl) {
          this.cache.delete(key);
        }
      }
    }, 60000); // Clean up every minute
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.refreshTimers.forEach(timer => clearInterval(timer));
    this.refreshTimers.clear();
    
    this.etlJobs.forEach(job => {
      if ((job as any).timer) {
        clearInterval((job as any).timer);
      }
    });
    
    this.cache.clear();
    this.subscribers.clear();
  }
}

// Default metric definitions for common dashboard metrics
export const DEFAULT_METRICS: MetricDefinition[] = [
  {
    key: 'active_users_24h',
    name: 'Active Users (24h)',
    query: `
      SELECT COUNT(DISTINCT user_id) as count 
      FROM user_activity 
      WHERE created_at >= NOW() - INTERVAL '24 hours'
    `,
    refreshInterval: 300000, // 5 minutes
    aggregationType: 'count',
    cacheTTL: 300000
  },
  {
    key: 'new_registrations_24h',
    name: 'New Registrations (24h)',
    query: `
      SELECT COUNT(*) as count 
      FROM auth.users 
      WHERE created_at >= NOW() - INTERVAL '24 hours'
    `,
    refreshInterval: 600000, // 10 minutes
    aggregationType: 'count',
    cacheTTL: 600000
  },
  {
    key: 'successful_matches_24h',
    name: 'Successful Matches (24h)',
    query: `
      SELECT COUNT(*) as count 
      FROM relationships 
      WHERE status = 'matched' 
      AND created_at >= NOW() - INTERVAL '24 hours'
    `,
    refreshInterval: 300000,
    aggregationType: 'count',
    cacheTTL: 300000
  }
];