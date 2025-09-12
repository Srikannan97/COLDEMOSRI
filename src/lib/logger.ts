/**
 * Enhanced Development Logger for HeartConnect
 * Provides detailed console logging in development mode with categorization and formatting
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'trace';
type LogCategory = 
  | 'auth' 
  | 'database' 
  | 'assessment' 
  | 'spiritual' 
  | 'voice' 
  | 'ml' 
  | 'coach' 
  | 'navigation' 
  | 'api' 
  | 'storage' 
  | 'performance' 
  | 'error' 
  | 'user-action'
  | 'render'
  | 'lifecycle'
  | 'couple'
  | 'user-flow'
  | 'component'
  | 'dashboard'
  | 'matchmaking'
  | 'memory'
  | 'network'
  | 'security'
  | 'analytics';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  category: LogCategory;
  message: string;
  data?: any;
  userId?: string;
  sessionId?: string;
  component?: string;
  action?: string;
  duration?: number;
  memoryUsage?: number;
  url?: string;
  stackTrace?: string;
  userAgent?: string;
  flowStep?: string;
}

class DevelopmentLogger {
  private isDevelopment: boolean;
  private logHistory: LogEntry[] = [];
  private maxHistorySize = 1000;
  private sessionId: string;
  private performanceTimers = new Map<string, number>();
  private memoryBaseline = 0;
  private componentRenderCounts = new Map<string, number>();
  private userFlowState = new Map<string, any>();

  constructor() {
    this.isDevelopment = import.meta.env.DEV || import.meta.env.NODE_ENV === 'development';
    this.sessionId = this.generateSessionId();
    
    if (this.isDevelopment) {
      console.log(
        '%c🚀 HeartConnect Development Logger Initialized',
        'background: #4F46E5; color: white; padding: 8px 12px; border-radius: 4px; font-weight: bold;'
      );
      console.log(`Session ID: ${this.sessionId}`);
      this.setupGlobalErrorHandling();
      this.startPerformanceMonitoring();
      this.memoryBaseline = this.getMemoryUsage();
    }
  }

  private generateSessionId(): string {
    return `dev_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private setupGlobalErrorHandling(): void {
    // Capture unhandled errors
    window.addEventListener('error', (event) => {
      this.error('error', 'Unhandled Error', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
    });

    // Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.error('error', 'Unhandled Promise Rejection', {
        reason: event.reason,
        promise: event.promise
      });
    });
  }

  private formatMessage(level: LogLevel, category: LogCategory, message: string): string {
    const timestamp = new Date().toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      fractionalSecondDigits: 3
    });
    
    const categoryColors = {
      auth: '#10B981',      // Green
      database: '#3B82F6',  // Blue
      assessment: '#8B5CF6', // Purple
      spiritual: '#F59E0B',  // Amber
      voice: '#EF4444',     // Red
      ml: '#06B6D4',        // Cyan
      coach: '#84CC16',     // Lime
      navigation: '#6366F1', // Indigo
      api: '#14B8A6',       // Teal
      storage: '#F97316',   // Orange
      performance: '#EC4899', // Pink
      error: '#DC2626',     // Red
      'user-action': '#059669', // Emerald
      render: '#7C3AED',    // Violet
      lifecycle: '#0D9488', // Teal
      couple: '#F472B6',    // Pink
      'user-flow': '#A855F7', // Purple
      component: '#0EA5E9',   // Sky
      dashboard: '#22D3EE',   // Cyan
      matchmaking: '#FB7185', // Rose
      memory: '#FBBF24',      // Amber
      network: '#34D399',     // Emerald
      security: '#F87171',    // Red
      analytics: '#A78BFA'    // Violet
    };

    const levelEmojis = {
      debug: '🐛',
      info: 'ℹ️',
      warn: '⚠️',
      error: '❌',
      trace: '🔍'
    };

    return `${levelEmojis[level]} [${timestamp}] [${category.toUpperCase()}] ${message}`;
  }

  private getConsoleMethod(level: LogLevel) {
    switch (level) {
      case 'error': return console.error;
      case 'warn': return console.warn;
      case 'debug': return console.debug;
      case 'trace': return console.trace;
      default: return console.log;
    }
  }

  private log(level: LogLevel, category: LogCategory, message: string, data?: any, meta?: Partial<LogEntry>): void {
    if (!this.isDevelopment) return;

    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      data,
      sessionId: this.sessionId,
      ...meta
    };

    // Add to history
    this.logHistory.push(logEntry);
    if (this.logHistory.length > this.maxHistorySize) {
      this.logHistory.shift();
    }

    // Console output with styling
    const formattedMessage = this.formatMessage(level, category, message);
    const consoleMethod = this.getConsoleMethod(level);

    if (data) {
      consoleMethod(formattedMessage, data);
    } else {
      consoleMethod(formattedMessage);
    }
  }

  // Public logging methods
  debug(category: LogCategory, message: string, data?: any, meta?: Partial<LogEntry>): void {
    this.log('debug', category, message, data, meta);
  }

  info(category: LogCategory, message: string, data?: any, meta?: Partial<LogEntry>): void {
    this.log('info', category, message, data, meta);
  }

  warn(category: LogCategory, message: string, data?: any, meta?: Partial<LogEntry>): void {
    this.log('warn', category, message, data, meta);
  }

  error(category: LogCategory, message: string, data?: any, meta?: Partial<LogEntry>): void {
    this.log('error', category, message, data, meta);
  }

  trace(category: LogCategory, message: string, data?: any, meta?: Partial<LogEntry>): void {
    this.log('trace', category, message, data, meta);
  }

  // Specialized logging methods
  userAction(action: string, component: string, data?: any): void {
    this.info('user-action', `User Action: ${action}`, data, { component, action });
  }

  apiCall(method: string, url: string, payload?: any, response?: any): void {
    this.info('api', `${method.toUpperCase()} ${url}`, { payload, response });
  }

  databaseOperation(operation: string, table: string, data?: any): void {
    this.info('database', `${operation} on ${table}`, data);
  }

  authEvent(event: string, userId?: string, data?: any): void {
    this.info('auth', `Auth Event: ${event}`, data, { userId });
  }

  mlInference(model: string, processingLocation: string, latency: number, data?: any): void {
    this.info('ml', `ML Inference: ${model} (${processingLocation}, ${latency}ms)`, data);
  }

  voiceAnalysis(context: string, duration: number, data?: any): void {
    this.info('voice', `Voice Analysis: ${context} (${duration}s)`, data);
  }

  assessmentProgress(section: string, progress: number, data?: any): void {
    this.info('assessment', `Assessment Progress: ${section} (${Math.round(progress * 100)}%)`, data);
  }

  spiritualInsight(modality: string, action: string, data?: any): void {
    this.info('spiritual', `${modality}: ${action}`, data);
  }

  coachAnalytics(metric: string, value: any, data?: any): void {
    this.info('coach', `Analytics: ${metric} = ${value}`, data);
  }

  performance(metric: string, value: number, unit: string = 'ms'): void {
    this.info('performance', `Performance: ${metric} = ${value}${unit}`);
  }

  renderCycle(component: string, phase: string, data?: any): void {
    this.debug('render', `${component}: ${phase}`, data, { component });
  }

  lifecycle(component: string, event: string, data?: any): void {
    this.debug('lifecycle', `${component}: ${event}`, data, { component });
  }

  navigation(from: string, to: string, data?: any): void {
    this.info('navigation', `Navigate: ${from} → ${to}`, data);
  }

  // Enhanced Performance Monitoring Methods
  private startPerformanceMonitoring(): void {
    if (typeof window !== 'undefined') {
      // Monitor page visibility changes
      document.addEventListener('visibilitychange', () => {
        this.info('performance', `Page visibility: ${document.hidden ? 'hidden' : 'visible'}`);
      });

      // Monitor memory warnings
      if ('memory' in performance) {
        setInterval(() => {
          const memoryInfo = (performance as any).memory;
          const memoryUsage = this.getMemoryUsage();
          
          if (memoryUsage > this.memoryBaseline * 2) {
            this.warn('memory', 'High memory usage detected', {
              current: memoryUsage,
              baseline: this.memoryBaseline,
              ratio: memoryUsage / this.memoryBaseline
            });
          }
        }, 30000); // Check every 30 seconds
      }
    }
  }

  private getMemoryUsage(): number {
    if (typeof window !== 'undefined' && 'memory' in performance) {
      return (performance as any).memory.usedJSHeapSize / (1024 * 1024); // MB
    }
    return 0;
  }

  // Performance timing methods
  startTimer(label: string): void {
    if (!this.isDevelopment) return;
    this.performanceTimers.set(label, performance.now());
    this.debug('performance', `Timer started: ${label}`);
  }

  endTimer(label: string, category: LogCategory = 'performance'): number {
    if (!this.isDevelopment) return 0;
    
    const startTime = this.performanceTimers.get(label);
    if (!startTime) {
      this.warn('performance', `No timer found for label: ${label}`);
      return 0;
    }
    
    const duration = performance.now() - startTime;
    this.performanceTimers.delete(label);
    
    this.info(category, `${label} completed`, { duration: `${duration.toFixed(2)}ms` });
    return duration;
  }

  // User Flow Tracking Methods
  startUserFlow(flowName: string, userId?: string, initialData?: any): void {
    if (!this.isDevelopment) return;
    
    const flowData = {
      flowName,
      userId,
      startTime: performance.now(),
      steps: [],
      initialData
    };
    
    this.userFlowState.set(flowName, flowData);
    this.info('user-flow', `Started user flow: ${flowName}`, { userId, initialData });
  }

  trackFlowStep(flowName: string, stepName: string, data?: any): void {
    if (!this.isDevelopment) return;
    
    const flowData = this.userFlowState.get(flowName);
    if (!flowData) {
      this.warn('user-flow', `No active flow found for: ${flowName}`);
      return;
    }
    
    const stepData = {
      stepName,
      timestamp: performance.now(),
      data,
      timeSinceStart: performance.now() - flowData.startTime
    };
    
    flowData.steps.push(stepData);
    this.info('user-flow', `Flow step: ${flowName} → ${stepName}`, { 
      data, 
      stepNumber: flowData.steps.length,
      timeSinceStart: `${stepData.timeSinceStart.toFixed(2)}ms`
    });
  }

  endUserFlow(flowName: string, outcome?: 'success' | 'error' | 'abandoned', data?: any): void {
    if (!this.isDevelopment) return;
    
    const flowData = this.userFlowState.get(flowName);
    if (!flowData) {
      this.warn('user-flow', `No active flow found for: ${flowName}`);
      return;
    }
    
    const totalDuration = performance.now() - flowData.startTime;
    const finalData = {
      ...flowData,
      outcome,
      totalDuration,
      endData: data,
      completedSteps: flowData.steps.length
    };
    
    const logLevel = outcome === 'error' ? 'error' : 'info';
    this.log(logLevel, 'user-flow', `Completed user flow: ${flowName}`, finalData);
    
    this.userFlowState.delete(flowName);
  }

  // Component Lifecycle Tracking
  componentMount(componentName: string, props?: any): void {
    if (!this.isDevelopment) return;
    
    const count = this.componentRenderCounts.get(componentName) || 0;
    this.componentRenderCounts.set(componentName, count + 1);
    
    this.debug('component', `Component mounted: ${componentName}`, { 
      props, 
      renderCount: count + 1,
      memoryUsage: this.getMemoryUsage()
    });
  }

  componentUnmount(componentName: string): void {
    if (!this.isDevelopment) return;
    
    this.debug('component', `Component unmounted: ${componentName}`, {
      memoryUsage: this.getMemoryUsage()
    });
  }

  componentUpdate(componentName: string, prevProps?: any, newProps?: any): void {
    if (!this.isDevelopment) return;
    
    this.debug('component', `Component updated: ${componentName}`, {
      prevProps,
      newProps,
      memoryUsage: this.getMemoryUsage()
    });
  }

  // Enhanced API Logging
  apiStart(method: string, url: string, payload?: any): string {
    if (!this.isDevelopment) return '';
    
    const requestId = `${method}_${url}_${Date.now()}`;
    this.performanceTimers.set(requestId, performance.now());
    
    this.info('api', `API Request: ${method.toUpperCase()} ${url}`, {
      requestId,
      payload: payload ? Object.keys(payload) : undefined,
      userAgent: navigator.userAgent
    });
    
    return requestId;
  }

  apiEnd(requestId: string, response?: any, error?: any): void {
    if (!this.isDevelopment) return;
    
    const duration = this.endTimer(requestId, 'api');
    const logLevel = error ? 'error' : 'info';
    
    this.log(logLevel, 'api', `API Response`, {
      requestId,
      duration: `${duration.toFixed(2)}ms`,
      success: !error,
      responseSize: response ? JSON.stringify(response).length : 0,
      error: error?.message
    });
  }

  // Database Operation Enhanced Logging
  dbOperationStart(operation: string, table: string, filters?: any): string {
    if (!this.isDevelopment) return '';
    
    const operationId = `${operation}_${table}_${Date.now()}`;
    this.performanceTimers.set(operationId, performance.now());
    
    this.info('database', `DB Operation: ${operation} on ${table}`, {
      operationId,
      filters,
      memoryUsage: this.getMemoryUsage()
    });
    
    return operationId;
  }

  dbOperationEnd(operationId: string, result?: any, error?: any): void {
    if (!this.isDevelopment) return;
    
    const duration = this.endTimer(operationId, 'database');
    const logLevel = error ? 'error' : 'info';
    
    this.log(logLevel, 'database', `DB Operation Complete`, {
      operationId,
      duration: `${duration.toFixed(2)}ms`,
      success: !error,
      recordCount: Array.isArray(result?.data) ? result.data.length : result?.data ? 1 : 0,
      error: error?.message
    });
  }

  // Security Event Logging
  securityEvent(event: string, severity: 'low' | 'medium' | 'high', details?: any): void {
    const logLevel = severity === 'high' ? 'error' : severity === 'medium' ? 'warn' : 'info';
    this.log(logLevel, 'security', `Security Event: ${event}`, {
      severity,
      details,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });
  }

  // Analytics Event Logging
  analyticsEvent(event: string, properties?: any, userId?: string): void {
    this.info('analytics', `Analytics: ${event}`, {
      properties,
      userId,
      url: window.location.href,
      referrer: document.referrer,
      timestamp: new Date().toISOString()
    });
  }

  // Utility methods
  group(title: string, collapsed: boolean = false): void {
    if (!this.isDevelopment) return;
    if (collapsed) {
      console.groupCollapsed(`📁 ${title}`);
    } else {
      console.group(`📁 ${title}`);
    }
  }

  groupEnd(): void {
    if (!this.isDevelopment) return;
    console.groupEnd();
  }

  table(data: any): void {
    if (!this.isDevelopment) return;
    console.table(data);
  }

  time(label: string): void {
    if (!this.isDevelopment) return;
    console.time(`⏱️ ${label}`);
  }

  timeEnd(label: string): void {
    if (!this.isDevelopment) return;
    console.timeEnd(`⏱️ ${label}`);
  }

  // Debug utilities
  getLogHistory(): LogEntry[] {
    return [...this.logHistory];
  }

  exportLogs(): string {
    return JSON.stringify(this.logHistory, null, 2);
  }

  clearLogs(): void {
    this.logHistory = [];
    if (this.isDevelopment) {
      console.clear();
      console.log('🧹 Logs cleared');
    }
  }

  // Filter logs by category or level
  filterLogs(category?: LogCategory, level?: LogLevel): LogEntry[] {
    return this.logHistory.filter(entry => {
      if (category && entry.category !== category) return false;
      if (level && entry.level !== level) return false;
      return true;
    });
  }

  // Summary methods
  getLogSummary(): { [key in LogCategory]?: number } {
    const summary: { [key in LogCategory]?: number } = {};
    this.logHistory.forEach(entry => {
      summary[entry.category] = (summary[entry.category] || 0) + 1;
    });
    return summary;
  }

  printLogSummary(): void {
    if (!this.isDevelopment) return;
    console.group('📊 Logging Summary');
    console.table(this.getLogSummary());
    console.groupEnd();
  }
}

// Create singleton instance
export const logger = new DevelopmentLogger();

// Export types for use in components
export type { LogCategory, LogLevel, LogEntry };

// Global window binding for debugging
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  (window as any).heartConnectLogger = logger;
  console.log(
    '%c💡 Access logger via window.heartConnectLogger in dev tools',
    'background: #059669; color: white; padding: 4px 8px; border-radius: 4px;'
  );
}