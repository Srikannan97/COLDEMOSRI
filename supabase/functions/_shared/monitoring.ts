// Enhanced monitoring and logging utilities for Supabase Edge Functions

interface LogContext {
  userId?: string;
  coupleId?: string;
  functionName: string;
  operation?: string;
  duration?: number;
  metadata?: Record<string, any>;
}

interface MetricData {
  name: string;
  value: number;
  timestamp: number;
  labels?: Record<string, string>;
}

// Log levels
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

class Logger {
  private functionName: string;
  private minLevel: LogLevel;

  constructor(functionName: string, minLevel: LogLevel = LogLevel.INFO) {
    this.functionName = functionName;
    this.minLevel = minLevel;
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.minLevel;
  }

  private formatLog(level: string, message: string, context?: LogContext | any) {
    return {
      timestamp: new Date().toISOString(),
      level,
      function: this.functionName,
      message,
      ...context
    };
  }

  debug(message: string, context?: any) {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.debug(JSON.stringify(this.formatLog('DEBUG', message, context)));
    }
  }

  info(message: string, context?: any) {
    if (this.shouldLog(LogLevel.INFO)) {
      console.info(JSON.stringify(this.formatLog('INFO', message, context)));
    }
  }

  warn(message: string, context?: any) {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(JSON.stringify(this.formatLog('WARN', message, context)));
    }
  }

  error(message: string, error?: Error | any, context?: any) {
    if (this.shouldLog(LogLevel.ERROR)) {
      const errorInfo = error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : error;
      
      console.error(JSON.stringify(this.formatLog('ERROR', message, {
        error: errorInfo,
        ...context
      })));
    }
  }

  // Log request with timing
  logRequest(req: Request, context?: LogContext) {
    this.info('Request received', {
      method: req.method,
      url: req.url,
      userAgent: req.headers.get('user-agent'),
      ...context
    });
  }

  // Log response with timing
  logResponse(status: number, duration: number, context?: LogContext) {
    this.info('Request completed', {
      status,
      duration,
      ...context
    });
  }
}

// Performance monitoring
class PerformanceMonitor {
  private metrics: Map<string, MetricData[]> = new Map();

  // Record a metric
  record(name: string, value: number, labels?: Record<string, string>) {
    const metric: MetricData = {
      name,
      value,
      timestamp: Date.now(),
      labels
    };

    const existing = this.metrics.get(name) || [];
    existing.push(metric);
    
    // Keep only last 100 entries per metric
    if (existing.length > 100) {
      existing.shift();
    }
    
    this.metrics.set(name, existing);
  }

  // Record execution time
  time<T>(name: string, fn: () => Promise<T>, labels?: Record<string, string>): Promise<T> {
    const start = performance.now();
    
    return fn().then(
      (result) => {
        const duration = performance.now() - start;
        this.record(name, duration, { ...labels, status: 'success' });
        return result;
      },
      (error) => {
        const duration = performance.now() - start;
        this.record(name, duration, { ...labels, status: 'error' });
        throw error;
      }
    );
  }

  // Get basic stats for a metric
  getStats(name: string) {
    const metrics = this.metrics.get(name) || [];
    if (metrics.length === 0) return null;

    const values = metrics.map(m => m.value);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);

    return { count: metrics.length, avg, min, max, sum };
  }

  // Export all metrics (for external monitoring systems)
  exportMetrics() {
    const exported: Record<string, any> = {};
    
    for (const [name, metrics] of this.metrics.entries()) {
      exported[name] = {
        stats: this.getStats(name),
        recent: metrics.slice(-10) // Last 10 entries
      };
    }
    
    return exported;
  }
}

// Request wrapper with monitoring
export function withMonitoring(
  functionName: string,
  handler: (req: Request, logger: Logger, monitor: PerformanceMonitor) => Promise<Response>,
  options: { logLevel?: LogLevel } = {}
) {
  const logger = new Logger(functionName, options.logLevel);
  const monitor = new PerformanceMonitor();

  return async (req: Request): Promise<Response> => {
    const startTime = performance.now();
    
    try {
      logger.logRequest(req);
      
      const response = await monitor.time(
        `${functionName}.execution_time`,
        () => handler(req, logger, monitor),
        { function: functionName }
      );

      const duration = performance.now() - startTime;
      logger.logResponse(response.status, duration);
      
      // Add monitoring headers in development
      if (Deno.env.get('ENVIRONMENT') === 'development') {
        const newHeaders = new Headers(response.headers);
        newHeaders.set('X-Execution-Time', `${duration.toFixed(2)}ms`);
        newHeaders.set('X-Function', functionName);
        
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: newHeaders
        });
      }

      return response;
    } catch (error) {
      const duration = performance.now() - startTime;
      logger.error('Request failed', error, { duration });
      
      // Return a generic error response
      return new Response(
        JSON.stringify({ 
          error: 'Internal server error',
          requestId: crypto.randomUUID()
        }),
        {
          status: 500,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
          }
        }
      );
    }
  };
}

// Health check endpoint
export function createHealthCheck(functionName: string, checks: Record<string, () => Promise<boolean>> = {}) {
  return async (): Promise<Response> => {
    const results: Record<string, any> = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      function: functionName,
      uptime: performance.now(),
      checks: {}
    };

    let allHealthy = true;

    // Run health checks
    for (const [name, check] of Object.entries(checks)) {
      try {
        const result = await check();
        results.checks[name] = { status: result ? 'pass' : 'fail' };
        if (!result) allHealthy = false;
      } catch (error) {
        results.checks[name] = { 
          status: 'fail', 
          error: error instanceof Error ? error.message : String(error) 
        };
        allHealthy = false;
      }
    }

    if (!allHealthy) {
      results.status = 'unhealthy';
    }

    return new Response(JSON.stringify(results, null, 2), {
      status: allHealthy ? 200 : 503,
      headers: { 'Content-Type': 'application/json' }
    });
  };
}

// Security headers middleware
export function addSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('X-XSS-Protection', '1; mode=block');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Content-Security-Policy', "default-src 'self'");
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

// Input validation helper
export function validateInput<T>(
  data: any, 
  schema: Record<string, (value: any) => boolean>,
  required: string[] = []
): { isValid: boolean; errors: string[]; data?: T } {
  const errors: string[] = [];
  
  // Check required fields
  for (const field of required) {
    if (!(field in data) || data[field] === null || data[field] === undefined) {
      errors.push(`Missing required field: ${field}`);
    }
  }
  
  // Validate fields against schema
  for (const [field, validator] of Object.entries(schema)) {
    if (field in data && !validator(data[field])) {
      errors.push(`Invalid value for field: ${field}`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    data: errors.length === 0 ? data as T : undefined
  };
}

// Common validators
export const validators = {
  email: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  uuid: (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value),
  nonEmpty: (value: string) => typeof value === 'string' && value.trim().length > 0,
  maxLength: (max: number) => (value: string) => typeof value === 'string' && value.length <= max,
  minLength: (min: number) => (value: string) => typeof value === 'string' && value.length >= min,
  isString: (value: any) => typeof value === 'string',
  isNumber: (value: any) => typeof value === 'number' && !isNaN(value),
  isBoolean: (value: any) => typeof value === 'boolean'
};