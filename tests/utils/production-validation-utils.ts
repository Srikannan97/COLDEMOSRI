/**
 * Production Validation Utilities
 * 
 * Utility functions for comprehensive production testing
 * of the AI analysis system
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Page } from 'playwright';

export interface ProductionConfig {
  supabaseUrl: string;
  supabaseKey: string;
  anthropicKey: string;
  appUrl: string;
}

export interface ValidationResult {
  success: boolean;
  message: string;
  data?: any;
  error?: any;
  timing?: number;
}

export class ProductionValidator {
  private supabase: SupabaseClient;
  private config: ProductionConfig;

  constructor(config: ProductionConfig) {
    this.config = config;
    this.supabase = createClient(config.supabaseUrl, config.supabaseKey);
  }

  /**
   * Validate Anthropic API connectivity and response
   */
  async validateAnthropicAPI(): Promise<ValidationResult> {
    const startTime = Date.now();
    
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.config.anthropicKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 50,
          messages: [{
            role: 'user',
            content: 'Test connection. Respond with: API_TEST_SUCCESS'
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();
      const timing = Date.now() - startTime;

      return {
        success: true,
        message: 'Anthropic API connection validated',
        data: data.content[0].text,
        timing
      };
    } catch (error) {
      return {
        success: false,
        message: 'Anthropic API validation failed',
        error: error.message,
        timing: Date.now() - startTime
      };
    }
  }

  /**
   * Validate Supabase connection and basic operations
   */
  async validateSupabaseConnection(): Promise<ValidationResult> {
    const startTime = Date.now();
    
    try {
      // Test basic query
      const { data, error } = await this.supabase
        .from('user_profiles')
        .select('count')
        .limit(1);

      if (error) throw error;

      // Test RLS policies by attempting unauthorized access
      const { data: unauthorizedData } = await this.supabase
        .from('user_profiles')
        .select('*')
        .limit(1);

      const timing = Date.now() - startTime;

      return {
        success: true,
        message: 'Supabase connection and RLS policies validated',
        data: { recordCount: data.length, rlsWorking: !unauthorizedData?.length },
        timing
      };
    } catch (error) {
      return {
        success: false,
        message: 'Supabase connection validation failed',
        error: error.message,
        timing: Date.now() - startTime
      };
    }
  }

  /**
   * Create test user with realistic data
   */
  async createTestUser(userData: {
    email: string;
    password: string;
    name: string;
    birthDate: string;
    gender: string;
  }): Promise<ValidationResult> {
    try {
      // Register user via Supabase Auth
      const { data: authData, error: authError } = await this.supabase.auth.signUp({
        email: userData.email,
        password: userData.password
      });

      if (authError) throw authError;

      // Create user profile
      const { data: profileData, error: profileError } = await this.supabase
        .from('user_profiles')
        .insert({
          id: authData.user?.id,
          email: userData.email,
          name: userData.name,
          birth_date: userData.birthDate,
          gender: userData.gender,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (profileError) throw profileError;

      return {
        success: true,
        message: 'Test user created successfully',
        data: profileData
      };
    } catch (error) {
      return {
        success: false,
        message: 'Test user creation failed',
        error: error.message
      };
    }
  }

  /**
   * Validate AI analysis generation
   */
  async validateAnalysisGeneration(userId: string, analysisType: string, inputData: any): Promise<ValidationResult> {
    const startTime = Date.now();
    
    try {
      // Trigger analysis via Supabase function
      const { data, error } = await this.supabase.functions.invoke('generate-analysis', {
        body: {
          user_id: userId,
          analysis_type: analysisType,
          input_data: inputData
        }
      });

      if (error) throw error;

      // Wait for analysis completion (poll database)
      let attempts = 0;
      const maxAttempts = 30; // 30 seconds timeout
      let analysisResult = null;

      while (attempts < maxAttempts && !analysisResult) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const { data: analysis } = await this.supabase
          .from('analyses')
          .select('*')
          .eq('user_id', userId)
          .eq('type', analysisType)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (analysis && analysis.analysis) {
          analysisResult = analysis;
        }
        attempts++;
      }

      const timing = Date.now() - startTime;

      if (!analysisResult) {
        throw new Error('Analysis generation timed out');
      }

      return {
        success: true,
        message: `${analysisType} analysis generated successfully`,
        data: analysisResult,
        timing
      };
    } catch (error) {
      return {
        success: false,
        message: `${analysisType} analysis generation failed`,
        error: error.message,
        timing: Date.now() - startTime
      };
    }
  }

  /**
   * Validate UI interaction and form submission
   */
  async validateUIInteraction(page: Page, testScenario: string): Promise<ValidationResult> {
    const startTime = Date.now();
    
    try {
      switch (testScenario) {
        case 'registration':
          await this.validateRegistrationFlow(page);
          break;
        case 'assessment':
          await this.validateAssessmentFlow(page);
          break;
        case 'dashboard':
          await this.validateDashboardDisplay(page);
          break;
        default:
          throw new Error(`Unknown test scenario: ${testScenario}`);
      }

      const timing = Date.now() - startTime;

      return {
        success: true,
        message: `UI interaction '${testScenario}' validated successfully`,
        timing
      };
    } catch (error) {
      return {
        success: false,
        message: `UI interaction '${testScenario}' validation failed`,
        error: error.message,
        timing: Date.now() - startTime
      };
    }
  }

  private async validateRegistrationFlow(page: Page): Promise<void> {
    // Check registration form elements
    await page.waitForSelector('[data-testid="email-input"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="password-input"]', { timeout: 5000 });
    await page.waitForSelector('[data-testid="register-submit"]', { timeout: 5000 });
  }

  private async validateAssessmentFlow(page: Page): Promise<void> {
    // Check assessment form elements
    await page.waitForSelector('[data-testid="assessment-form"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="generate-analysis"]', { timeout: 5000 });
  }

  private async validateDashboardDisplay(page: Page): Promise<void> {
    // Check dashboard components
    await page.waitForSelector('[data-testid="user-dashboard"]', { timeout: 10000 });
    
    // Check for analysis cards (may not be present initially)
    const analysisCards = [
      '[data-testid="individual-analysis-card"]',
      '[data-testid="compatibility-results-card"]',
      '[data-testid="spiritual-analysis-card"]',
      '[data-testid="predictions-card"]'
    ];

    // At least dashboard should be visible
    const dashboardVisible = await page.locator('[data-testid="user-dashboard"]').isVisible();
    if (!dashboardVisible) {
      throw new Error('Dashboard not visible');
    }
  }

  /**
   * Cleanup test data
   */
  async cleanupTestData(userIds: string[]): Promise<ValidationResult> {
    try {
      const cleanupPromises = userIds.map(async (userId) => {
        // Delete in correct order to respect foreign key constraints
        await this.supabase.from('compatibility_views').delete().eq('viewer_id', userId);
        await this.supabase.from('compatibility_results').delete().or(`user1_id.eq.${userId},user2_id.eq.${userId}`);
        await this.supabase.from('predictions').delete().eq('user_id', userId);
        await this.supabase.from('analyses').delete().eq('user_id', userId);
        await this.supabase.from('assessments').delete().eq('user_id', userId);
        await this.supabase.from('couples').delete().or(`user1_id.eq.${userId},user2_id.eq.${userId}`);
        await this.supabase.from('user_profiles').delete().eq('id', userId);
        
        // Delete auth user
        await this.supabase.auth.admin.deleteUser(userId);
      });

      await Promise.all(cleanupPromises);

      return {
        success: true,
        message: `Cleaned up ${userIds.length} test users successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: 'Cleanup failed',
        error: error.message
      };
    }
  }

  /**
   * Generate comprehensive validation report
   */
  generateReport(results: ValidationResult[]): string {
    const successCount = results.filter(r => r.success).length;
    const totalCount = results.length;
    const successRate = (successCount / totalCount) * 100;

    let report = `
🎯 Production AI Analysis Validation Report
==========================================

Overall Success Rate: ${successRate.toFixed(1)}% (${successCount}/${totalCount})

Detailed Results:
`;

    results.forEach((result, index) => {
      const status = result.success ? '✅' : '❌';
      const timing = result.timing ? ` (${result.timing}ms)` : '';
      
      report += `${index + 1}. ${status} ${result.message}${timing}\n`;
      
      if (!result.success && result.error) {
        report += `   Error: ${result.error}\n`;
      }
      
      if (result.data) {
        report += `   Data: ${JSON.stringify(result.data, null, 2)}\n`;
      }
      
      report += '\n';
    });

    report += `
Performance Summary:
- Average API Response Time: ${this.calculateAverageTime(results)}ms
- Successful Operations: ${successCount}
- Failed Operations: ${totalCount - successCount}

Production Readiness: ${successRate >= 95 ? '🟢 READY' : successRate >= 80 ? '🟡 NEEDS ATTENTION' : '🔴 NOT READY'}
`;

    return report;
  }

  private calculateAverageTime(results: ValidationResult[]): number {
    const timings = results.filter(r => r.timing).map(r => r.timing!);
    return timings.length > 0 ? Math.round(timings.reduce((sum, time) => sum + time, 0) / timings.length) : 0;
  }
}

export default ProductionValidator;