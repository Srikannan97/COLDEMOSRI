/**
 * Console Log and Screenshot Analysis Pipeline
 * 
 * Advanced system for analyzing console logs, error traces, and screenshots
 * to extract meaningful insights for debugging and optimization.
 */

import { OpenAI } from 'openai';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface LogEntry {
  level: 'error' | 'warn' | 'info' | 'debug' | 'trace';
  message: string;
  timestamp: Date;
  source?: string;
  stackTrace?: string;
  metadata?: Record<string, any>;
}

export interface ScreenshotAnalysis {
  path: string;
  analysis: string;
  errorIndicators: string[];
  uiIssues: string[];
  agenticWorkflowProblems: string[];
  confidence: number;
}

export interface LogAnalysisResult {
  errorPatterns: string[];
  warningTrends: string[];
  performanceInsights: string[];
  agenticWorkflowIssues: string[];
  recommendations: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export class ConsoleLogAnalyzer {
  private openai: OpenAI;
  private logPatterns: Map<string, number> = new Map();
  private errorSignatures: Set<string> = new Set();

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  /**
   * Analyze console logs with AI-powered pattern recognition
   */
  async analyzeLogs(logs: LogEntry[]): Promise<LogAnalysisResult> {
    console.log(`🔍 Analyzing ${logs.length} log entries...`);

    // Preprocess and categorize logs
    const categorizedLogs = this.categorizeLogs(logs);
    
    // Extract error patterns
    const errorPatterns = await this.extractErrorPatterns(categorizedLogs.errors);
    
    // Analyze warning trends
    const warningTrends = await this.analyzeWarningTrends(categorizedLogs.warnings);
    
    // Performance insights from info/debug logs
    const performanceInsights = await this.extractPerformanceInsights(
      [...categorizedLogs.info, ...categorizedLogs.debug]
    );
    
    // Identify agentic workflow issues
    const agenticWorkflowIssues = await this.identifyAgenticWorkflowIssues(logs);
    
    // Generate AI-powered recommendations
    const recommendations = await this.generateLogRecommendations({
      errorPatterns,
      warningTrends,
      performanceInsights,
      agenticWorkflowIssues
    });

    // Assess overall severity
    const severity = this.assessSeverity(categorizedLogs, errorPatterns);

    return {
      errorPatterns,
      warningTrends,
      performanceInsights,
      agenticWorkflowIssues,
      recommendations,
      severity
    };
  }

  /**
   * Categorize logs by level for targeted analysis
   */
  private categorizeLogs(logs: LogEntry[]): Record<string, LogEntry[]> {
    return {
      errors: logs.filter(l => l.level === 'error'),
      warnings: logs.filter(l => l.level === 'warn'),
      info: logs.filter(l => l.level === 'info'),
      debug: logs.filter(l => l.level === 'debug'),
      trace: logs.filter(l => l.level === 'trace')
    };
  }

  /**
   * Extract and analyze error patterns using AI
   */
  private async extractErrorPatterns(errorLogs: LogEntry[]): Promise<string[]> {
    if (errorLogs.length === 0) return [];

    const errorContext = errorLogs.map(log => ({
      message: log.message,
      source: log.source,
      stackTrace: log.stackTrace?.split('\n').slice(0, 5).join('\n'), // Limit stack trace
      timestamp: log.timestamp
    }));

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert log analyzer for HeartConnect's AI-powered matchmaking platform. 
          Identify error patterns that could impact user experience or AI workflows.
          Focus on: authentication errors, API failures, database issues, AI service problems, and UI rendering errors.`
        },
        {
          role: "user",
          content: `Analyze these error logs and identify the top patterns:
          ${JSON.stringify(errorContext.slice(0, 20), null, 2)}
          
          Return as JSON array of pattern descriptions.`
        }
      ],
      max_tokens: 800
    });

    try {
      return JSON.parse(response.choices[0].message.content || '[]');
    } catch {
      return [response.choices[0].message.content || 'Failed to parse error patterns'];
    }
  }

  /**
   * Analyze warning trends to predict potential issues
   */
  private async analyzeWarningTrends(warningLogs: LogEntry[]): Promise<string[]> {
    if (warningLogs.length === 0) return [];

    // Group warnings by similar messages
    const warningGroups = new Map<string, LogEntry[]>();
    
    for (const warning of warningLogs) {
      const key = this.normalizeWarningMessage(warning.message);
      if (!warningGroups.has(key)) {
        warningGroups.set(key, []);
      }
      warningGroups.get(key)!.push(warning);
    }

    // Analyze trends for groups with multiple occurrences
    const trendAnalyses = [];
    for (const [pattern, logs] of warningGroups) {
      if (logs.length >= 3) { // Only analyze recurring warnings
        const trend = await this.analyzeSingleWarningTrend(pattern, logs);
        trendAnalyses.push(trend);
      }
    }

    return trendAnalyses.filter(Boolean);
  }

  private normalizeWarningMessage(message: string): string {
    // Normalize warning messages by removing specific values
    return message
      .replace(/\d+/g, 'N') // Replace numbers with N
      .replace(/[a-f0-9-]{36}/g, 'UUID') // Replace UUIDs
      .replace(/https?:\/\/[^\s]+/g, 'URL') // Replace URLs
      .substring(0, 100); // Limit length
  }

  private async analyzeSingleWarningTrend(pattern: string, logs: LogEntry[]): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Analyze this warning pattern and predict potential escalation to errors. Be concise."
        },
        {
          role: "user",
          content: `Warning pattern: "${pattern}"
          Occurrences: ${logs.length}
          Time span: ${logs[logs.length - 1].timestamp.getTime() - logs[0].timestamp.getTime()}ms
          
          What trend does this indicate?`
        }
      ],
      max_tokens: 150
    });

    return response.choices[0].message.content || '';
  }

  /**
   * Extract performance insights from logs
   */
  private async extractPerformanceInsights(infoLogs: LogEntry[]): Promise<string[]> {
    // Filter for performance-related logs
    const perfLogs = infoLogs.filter(log => 
      log.message.includes('performance') ||
      log.message.includes('slow') ||
      log.message.includes('timeout') ||
      log.message.includes('latency') ||
      log.message.includes('response time') ||
      log.message.includes('memory') ||
      log.message.includes('cpu')
    );

    if (perfLogs.length === 0) return [];

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Extract performance insights from these logs. Focus on bottlenecks, optimization opportunities, and user experience impacts."
        },
        {
          role: "user",
          content: JSON.stringify(perfLogs.slice(0, 15).map(l => ({
            message: l.message,
            timestamp: l.timestamp
          })), null, 2)
        }
      ],
      max_tokens: 600
    });

    try {
      return JSON.parse(response.choices[0].message.content || '[]');
    } catch {
      return [response.choices[0].message.content || 'Performance analysis available'];
    }
  }

  /**
   * Identify issues specifically affecting agentic workflows
   */
  private async identifyAgenticWorkflowIssues(logs: LogEntry[]): Promise<string[]> {
    // Filter for AI/agentic workflow related logs
    const agenticLogs = logs.filter(log => 
      log.message.toLowerCase().includes('ai') ||
      log.message.toLowerCase().includes('ml') ||
      log.message.toLowerCase().includes('model') ||
      log.message.toLowerCase().includes('prediction') ||
      log.message.toLowerCase().includes('recommendation') ||
      log.message.toLowerCase().includes('algorithm') ||
      log.message.toLowerCase().includes('matching') ||
      log.message.toLowerCase().includes('compatibility') ||
      log.message.toLowerCase().includes('openai') ||
      log.message.toLowerCase().includes('claude')
    );

    if (agenticLogs.length === 0) return [];

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are analyzing logs for HeartConnect's AI-powered matchmaking system.
          Identify issues that specifically impact:
          - AI matchmaking algorithms
          - Recommendation engines  
          - Automated coaching systems
          - Predictive analytics
          - ML model inference
          - User personalization`
        },
        {
          role: "user",
          content: JSON.stringify(agenticLogs.slice(0, 10).map(l => ({
            level: l.level,
            message: l.message,
            source: l.source,
            timestamp: l.timestamp
          })), null, 2)
        }
      ],
      max_tokens: 800
    });

    try {
      return JSON.parse(response.choices[0].message.content || '[]');
    } catch {
      return [response.choices[0].message.content || 'Agentic workflow issues detected'];
    }
  }

  /**
   * Generate AI-powered recommendations based on log analysis
   */
  private async generateLogRecommendations(analysis: {
    errorPatterns: string[];
    warningTrends: string[];
    performanceInsights: string[];
    agenticWorkflowIssues: string[];
  }): Promise<string[]> {
    const response = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Generate specific, actionable recommendations for improving HeartConnect based on log analysis.
          Prioritize recommendations that:
          1. Fix critical errors affecting user experience
          2. Optimize AI workflow performance
          3. Prevent warning escalation
          4. Improve system reliability`
        },
        {
          role: "user",
          content: JSON.stringify(analysis, null, 2)
        }
      ],
      max_tokens: 1000
    });

    try {
      return JSON.parse(response.choices[0].message.content || '[]');
    } catch {
      return [response.choices[0].message.content || 'Recommendations generated'];
    }
  }

  /**
   * Assess overall severity based on log patterns
   */
  private assessSeverity(
    categorizedLogs: Record<string, LogEntry[]>,
    errorPatterns: string[]
  ): 'low' | 'medium' | 'high' | 'critical' {
    const errorCount = categorizedLogs.errors.length;
    const warningCount = categorizedLogs.warnings.length;
    const criticalPatterns = errorPatterns.filter(p => 
      p.toLowerCase().includes('critical') ||
      p.toLowerCase().includes('failure') ||
      p.toLowerCase().includes('crash') ||
      p.toLowerCase().includes('fatal')
    ).length;

    if (criticalPatterns > 0 || errorCount > 20) return 'critical';
    if (errorCount > 10 || warningCount > 50) return 'high';
    if (errorCount > 5 || warningCount > 20) return 'medium';
    return 'low';
  }

  /**
   * Analyze screenshots for UI issues and errors
   */
  async analyzeScreenshot(screenshotPath: string): Promise<ScreenshotAnalysis> {
    console.log(`📸 Analyzing screenshot: ${screenshotPath}`);

    try {
      // Read screenshot as base64
      const imageBuffer = await fs.readFile(screenshotPath);
      const base64Image = imageBuffer.toString('base64');

      const response = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are analyzing a screenshot from HeartConnect's web application.
            Look for:
            1. Error messages or dialogs
            2. UI rendering issues
            3. Missing or broken components
            4. Loading states that might indicate problems
            5. Issues that could affect AI-driven features
            
            Respond in JSON format with analysis, errorIndicators, uiIssues, agenticWorkflowProblems, and confidence (0-100).`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this screenshot for any issues or problems:"
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/png;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_tokens: 800
      });

      const analysis = JSON.parse(response.choices[0].message.content || '{}');

      return {
        path: screenshotPath,
        analysis: analysis.analysis || 'No analysis available',
        errorIndicators: analysis.errorIndicators || [],
        uiIssues: analysis.uiIssues || [],
        agenticWorkflowProblems: analysis.agenticWorkflowProblems || [],
        confidence: analysis.confidence || 0
      };

    } catch (error) {
      console.error('Screenshot analysis failed:', error);
      return {
        path: screenshotPath,
        analysis: 'Analysis failed',
        errorIndicators: [],
        uiIssues: [],
        agenticWorkflowProblems: [],
        confidence: 0
      };
    }
  }

  /**
   * Batch analyze multiple screenshots
   */
  async batchAnalyzeScreenshots(screenshotPaths: string[]): Promise<ScreenshotAnalysis[]> {
    console.log(`📸 Batch analyzing ${screenshotPaths.length} screenshots...`);
    
    const analyses = await Promise.allSettled(
      screenshotPaths.map(path => this.analyzeScreenshot(path))
    );

    return analyses
      .filter((result): result is PromiseFulfilledResult<ScreenshotAnalysis> => 
        result.status === 'fulfilled')
      .map(result => result.value);
  }

  /**
   * Parse browser console logs from test outputs
   */
  parseBrowserConsoleLogs(rawLogs: string[]): LogEntry[] {
    return rawLogs.map((logString, index) => {
      // Parse different console log formats
      const timestamp = new Date();
      
      // Detect log level
      let level: LogEntry['level'] = 'info';
      if (logString.includes('ERROR') || logString.includes('error')) level = 'error';
      else if (logString.includes('WARN') || logString.includes('warn')) level = 'warn';
      else if (logString.includes('DEBUG') || logString.includes('debug')) level = 'debug';

      // Extract source information
      const sourceMatch = logString.match(/at\s+(.+?):/);
      const source = sourceMatch ? sourceMatch[1] : undefined;

      return {
        level,
        message: logString,
        timestamp,
        source,
        metadata: { originalIndex: index }
      };
    });
  }

  /**
   * Real-time log monitoring
   */
  startRealTimeLogMonitoring(callback: (analysis: LogAnalysisResult) => void): void {
    console.log('🔍 Starting real-time log monitoring...');
    
    // Implementation would set up log streaming and real-time analysis
    // This would integrate with the application's logging system
  }
}

export default ConsoleLogAnalyzer;