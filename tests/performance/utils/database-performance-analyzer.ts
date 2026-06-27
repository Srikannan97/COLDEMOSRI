/**
 * Database Performance Analyzer
 * Specialized utility for analyzing database query performance and optimization
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { performance } from 'perf_hooks';

export interface QueryPerformanceMetrics {
  query: string;
  duration: number;
  rowsAffected?: number;
  planningTime?: number;
  executionTime?: number;
  bufferHits?: number;
  bufferMisses?: number;
  indexScans?: number;
  seqScans?: number;
}

export interface IndexUsageAnalysis {
  tableName: string;
  indexName: string;
  indexScans: number;
  tupleReads: number;
  tupleFetches: number;
  efficiency: number;
  recommendation: string;
}

export interface ConnectionPoolMetrics {
  activeConnections: number;
  idleConnections: number;
  maxConnections: number;
  connectionUtilization: number;
  averageWaitTime: number;
  connectionErrors: number;
}

export class DatabasePerformanceAnalyzer {
  private supabase: SupabaseClient;
  private queryMetrics: QueryPerformanceMetrics[] = [];
  private slowQueryThreshold: number = 1000; // 1 second
  
  constructor(supabaseClient: SupabaseClient, slowQueryThreshold: number = 1000) {
    this.supabase = supabaseClient;
    this.slowQueryThreshold = slowQueryThreshold;
  }

  /**
   * Execute and analyze a query with performance metrics
   */
  async analyzeQuery(
    query: string,
    params?: any[],
    options?: { explain?: boolean; analyze?: boolean }
  ): Promise<{
    result: any;
    metrics: QueryPerformanceMetrics;
    recommendations: string[];
  }> {
    const startTime = performance.now();
    let result: any;
    let planInfo: any = null;

    try {
      // Execute EXPLAIN ANALYZE if requested
      if (options?.explain || options?.analyze) {
        const explainQuery = `EXPLAIN ${options?.analyze ? 'ANALYZE ' : ''}${query}`;
        const { data: explainResult } = await this.supabase.rpc('execute_sql', {
          sql: explainQuery,
          params: params || []
        });
        planInfo = explainResult;
      }

      // Execute the actual query
      if (params) {
        const { data, error } = await this.supabase.rpc('execute_sql', {
          sql: query,
          params
        });
        if (error) throw error;
        result = data;
      } else {
        // For simple SELECT queries without parameters
        const { data, error } = await this.supabase.rpc('execute_sql', { sql: query });
        if (error) throw error;
        result = data;
      }

      const endTime = performance.now();
      const duration = endTime - startTime;

      const metrics: QueryPerformanceMetrics = {
        query,
        duration,
        rowsAffected: Array.isArray(result) ? result.length : 1,
        ...this.extractMetricsFromExplain(planInfo)
      };

      this.queryMetrics.push(metrics);

      const recommendations = this.generateQueryRecommendations(metrics, planInfo);

      return { result, metrics, recommendations };
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      const metrics: QueryPerformanceMetrics = {
        query,
        duration,
        rowsAffected: 0
      };

      throw error;
    }
  }

  /**
   * Analyze table performance and index usage
   */
  async analyzeTablePerformance(tableName: string): Promise<{
    tableStats: any;
    indexAnalysis: IndexUsageAnalysis[];
    recommendations: string[];
  }> {
    try {
      // Get table statistics
      const { data: tableStats } = await this.supabase.rpc('get_table_stats', {
        table_name: tableName
      });

      // Get index usage statistics
      const { data: indexStats } = await this.supabase.rpc('get_index_usage', {
        table_name: tableName
      });

      const indexAnalysis = this.analyzeIndexUsage(indexStats || []);
      const recommendations = this.generateTableRecommendations(tableStats, indexAnalysis);

      return {
        tableStats: tableStats?.[0] || {},
        indexAnalysis,
        recommendations
      };
    } catch (error) {
      console.error('Failed to analyze table performance:', error);
      return {
        tableStats: {},
        indexAnalysis: [],
        recommendations: ['Unable to analyze table performance - check database permissions']
      };
    }
  }

  /**
   * Monitor connection pool performance
   */
  async analyzeConnectionPool(): Promise<{
    metrics: ConnectionPoolMetrics;
    recommendations: string[];
  }> {
    try {
      const { data: poolStats } = await this.supabase.rpc('get_connection_stats');
      
      const metrics: ConnectionPoolMetrics = {
        activeConnections: poolStats?.active_connections || 0,
        idleConnections: poolStats?.idle_connections || 0,
        maxConnections: poolStats?.max_connections || 100,
        connectionUtilization: poolStats?.utilization || 0,
        averageWaitTime: poolStats?.avg_wait_time || 0,
        connectionErrors: poolStats?.connection_errors || 0
      };

      const recommendations = this.generateConnectionPoolRecommendations(metrics);

      return { metrics, recommendations };
    } catch (error) {
      console.error('Failed to analyze connection pool:', error);
      return {
        metrics: {
          activeConnections: 0,
          idleConnections: 0,
          maxConnections: 0,
          connectionUtilization: 0,
          averageWaitTime: 0,
          connectionErrors: 0
        },
        recommendations: ['Unable to analyze connection pool - check database permissions']
      };
    }
  }

  /**
   * Identify slow queries
   */
  getSlowQueries(): QueryPerformanceMetrics[] {
    return this.queryMetrics.filter(q => q.duration > this.slowQueryThreshold);
  }

  /**
   * Get query performance statistics
   */
  getQueryStats(): {
    totalQueries: number;
    averageDuration: number;
    slowQueries: number;
    fastestQuery: QueryPerformanceMetrics | null;
    slowestQuery: QueryPerformanceMetrics | null;
    mostCommonQueries: Array<{ query: string; count: number; avgDuration: number }>;
  } {
    if (this.queryMetrics.length === 0) {
      return {
        totalQueries: 0,
        averageDuration: 0,
        slowQueries: 0,
        fastestQuery: null,
        slowestQuery: null,
        mostCommonQueries: []
      };
    }

    const sortedByDuration = [...this.queryMetrics].sort((a, b) => a.duration - b.duration);
    const averageDuration = this.queryMetrics.reduce((sum, q) => sum + q.duration, 0) / this.queryMetrics.length;
    const slowQueries = this.queryMetrics.filter(q => q.duration > this.slowQueryThreshold).length;

    // Group by query pattern to find most common
    const queryGroups = new Map<string, QueryPerformanceMetrics[]>();
    this.queryMetrics.forEach(metric => {
      // Normalize query by removing specific values
      const normalizedQuery = this.normalizeQuery(metric.query);
      if (!queryGroups.has(normalizedQuery)) {
        queryGroups.set(normalizedQuery, []);
      }
      queryGroups.get(normalizedQuery)!.push(metric);
    });

    const mostCommonQueries = Array.from(queryGroups.entries())
      .map(([query, metrics]) => ({
        query,
        count: metrics.length,
        avgDuration: metrics.reduce((sum, m) => sum + m.duration, 0) / metrics.length
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalQueries: this.queryMetrics.length,
      averageDuration,
      slowQueries,
      fastestQuery: sortedByDuration[0],
      slowestQuery: sortedByDuration[sortedByDuration.length - 1],
      mostCommonQueries
    };
  }

  /**
   * Generate optimization suggestions
   */
  generateOptimizationSuggestions(): string[] {
    const suggestions: string[] = [];
    const stats = this.getQueryStats();

    if (stats.slowQueries > 0) {
      suggestions.push(`${stats.slowQueries} queries are slower than ${this.slowQueryThreshold}ms. Consider optimization.`);
    }

    if (stats.averageDuration > 500) {
      suggestions.push('Average query duration is high. Review query patterns and consider indexing.');
    }

    // Analyze for N+1 query patterns
    const shortTimeWindow = this.queryMetrics.filter(
      q => Date.now() - q.duration < 10000 // Last 10 seconds
    );

    if (shortTimeWindow.length > 10) {
      suggestions.push('High query frequency detected. Check for N+1 query problems.');
    }

    // Check for missing indexes based on sequential scans
    const seqScanQueries = this.queryMetrics.filter(q => (q.seqScans || 0) > 0);
    if (seqScanQueries.length > stats.totalQueries * 0.3) {
      suggestions.push('Many queries are using sequential scans. Consider adding indexes.');
    }

    if (suggestions.length === 0) {
      suggestions.push('Database performance looks good!');
    }

    return suggestions;
  }

  /**
   * Extract metrics from EXPLAIN output
   */
  private extractMetricsFromExplain(explainOutput: any): Partial<QueryPerformanceMetrics> {
    if (!explainOutput) return {};

    // Parse EXPLAIN ANALYZE output to extract metrics
    // This is a simplified implementation - real implementation would parse PostgreSQL EXPLAIN output
    return {
      planningTime: explainOutput.planning_time || 0,
      executionTime: explainOutput.execution_time || 0,
      bufferHits: explainOutput.buffer_hits || 0,
      bufferMisses: explainOutput.buffer_misses || 0
    };
  }

  /**
   * Analyze index usage efficiency
   */
  private analyzeIndexUsage(indexStats: any[]): IndexUsageAnalysis[] {
    return indexStats.map(stat => {
      const efficiency = stat.idx_tup_read > 0 
        ? (stat.idx_tup_fetch / stat.idx_tup_read) * 100 
        : 0;

      let recommendation = '';
      if (efficiency < 50) {
        recommendation = 'Low efficiency - consider if this index is necessary';
      } else if (stat.idx_scan === 0) {
        recommendation = 'Unused index - consider dropping';
      } else if (efficiency > 90) {
        recommendation = 'Highly efficient index';
      } else {
        recommendation = 'Index is being used effectively';
      }

      return {
        tableName: stat.relname,
        indexName: stat.indexrelname,
        indexScans: stat.idx_scan,
        tupleReads: stat.idx_tup_read,
        tupleFetches: stat.idx_tup_fetch,
        efficiency,
        recommendation
      };
    });
  }

  /**
   * Generate query-specific recommendations
   */
  private generateQueryRecommendations(
    metrics: QueryPerformanceMetrics,
    explainPlan?: any
  ): string[] {
    const recommendations: string[] = [];

    if (metrics.duration > this.slowQueryThreshold) {
      recommendations.push('Query is slow - consider optimization');
    }

    if (metrics.seqScans && metrics.seqScans > 0) {
      recommendations.push('Query uses sequential scans - consider adding indexes');
    }

    if (metrics.rowsAffected && metrics.rowsAffected > 10000) {
      recommendations.push('Large result set - consider pagination or filtering');
    }

    if ((metrics.bufferMisses || 0) > (metrics.bufferHits || 0)) {
      recommendations.push('High buffer misses - data may not be cached efficiently');
    }

    return recommendations;
  }

  /**
   * Generate table-specific recommendations
   */
  private generateTableRecommendations(
    tableStats: any,
    indexAnalysis: IndexUsageAnalysis[]
  ): string[] {
    const recommendations: string[] = [];

    const unusedIndexes = indexAnalysis.filter(idx => idx.indexScans === 0);
    if (unusedIndexes.length > 0) {
      recommendations.push(`${unusedIndexes.length} unused indexes found - consider dropping them`);
    }

    const inefficientIndexes = indexAnalysis.filter(idx => idx.efficiency < 50);
    if (inefficientIndexes.length > 0) {
      recommendations.push(`${inefficientIndexes.length} inefficient indexes found - review their necessity`);
    }

    if (tableStats.n_tup_ins > tableStats.n_tup_hot_upd + tableStats.n_tup_upd) {
      recommendations.push('Table has more inserts than updates - consider partitioning for large tables');
    }

    return recommendations;
  }

  /**
   * Generate connection pool recommendations
   */
  private generateConnectionPoolRecommendations(metrics: ConnectionPoolMetrics): string[] {
    const recommendations: string[] = [];

    if (metrics.connectionUtilization > 80) {
      recommendations.push('High connection pool utilization - consider increasing pool size');
    }

    if (metrics.averageWaitTime > 100) {
      recommendations.push('High connection wait times - optimize query performance or increase pool size');
    }

    if (metrics.connectionErrors > 0) {
      recommendations.push('Connection errors detected - investigate network or configuration issues');
    }

    if (metrics.activeConnections === 0 && metrics.idleConnections === 0) {
      recommendations.push('No database connections - verify database connectivity');
    }

    return recommendations;
  }

  /**
   * Normalize query for pattern matching
   */
  private normalizeQuery(query: string): string {
    return query
      .replace(/\$\d+/g, '?') // Replace PostgreSQL parameters
      .replace(/\d+/g, 'N')   // Replace numbers
      .replace(/['"][^'"]*['"]/g, 'STRING') // Replace string literals
      .replace(/\s+/g, ' ')   // Normalize whitespace
      .trim()
      .toLowerCase();
  }

  /**
   * Clear metrics (useful for testing)
   */
  clearMetrics(): void {
    this.queryMetrics = [];
  }

  /**
   * Export metrics for external analysis
   */
  exportMetrics(): QueryPerformanceMetrics[] {
    return [...this.queryMetrics];
  }
}