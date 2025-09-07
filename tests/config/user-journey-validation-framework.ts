/**
 * User Journey Validation Framework
 * Tests complete workflows with real data persistence
 */

import { Page, BrowserContext } from '@playwright/test';
import { SupabaseClient } from '@supabase/supabase-js';
import { createEnvironmentClient, TestEnvironment } from './test-environments';

// Journey Step Types
export interface JourneyStep {
  name: string;
  description: string;
  action: (context: JourneyContext) => Promise<any>;
  validation: (result: any, context: JourneyContext) => Promise<boolean>;
  rollback?: (context: JourneyContext) => Promise<void>;
  timeout?: number;
}

export interface UserJourney {
  name: string;
  description: string;
  environment: TestEnvironment;
  steps: JourneyStep[];
  setup?: (context: JourneyContext) => Promise<void>;
  cleanup?: (context: JourneyContext) => Promise<void>;
  maxRetries?: number;
}

export interface JourneyContext {
  client: SupabaseClient;
  page?: Page;
  browser?: BrowserContext;
  environment: TestEnvironment;
  userData: Map<string, any>;
  sessionData: Map<string, any>;
  baseUrl: string;
}

export interface JourneyResult {
  journeyName: string;
  environment: TestEnvironment;
  totalSteps: number;
  completedSteps: number;
  failedStep?: string;
  success: boolean;
  duration: number;
  stepResults: StepResult[];
  dataCreated: string[];
  timestamp: string;
}

export interface StepResult {
  stepName: string;
  success: boolean;
  duration: number;
  error?: string;
  data?: any;
}

// User Journey Validation Framework
export class UserJourneyValidationFramework {
  private environment: TestEnvironment;
  private results: JourneyResult[] = [];

  constructor(environment: TestEnvironment = 'integration') {
    this.environment = environment;
  }

  // Execute User Journey
  async executeJourney(journey: UserJourney, page?: Page): Promise<JourneyResult> {
    const startTime = Date.now();
    const context: JourneyContext = {
      client: createEnvironmentClient(this.environment),
      page,
      environment: this.environment,
      userData: new Map(),
      sessionData: new Map(),
      baseUrl: this.getBaseUrl(),
    };

    const result: JourneyResult = {
      journeyName: journey.name,
      environment: this.environment,
      totalSteps: journey.steps.length,
      completedSteps: 0,
      success: false,
      duration: 0,
      stepResults: [],
      dataCreated: [],
      timestamp: new Date().toISOString(),
    };

    console.log(`🚀 Starting journey: ${journey.name}`);

    try {
      // Setup
      if (journey.setup) {
        console.log('  📋 Setup phase...');
        await journey.setup(context);
      }

      // Execute steps
      for (let i = 0; i < journey.steps.length; i++) {
        const step = journey.steps[i];
        const stepResult = await this.executeStep(step, context, journey.maxRetries || 1);
        
        result.stepResults.push(stepResult);
        
        if (stepResult.success) {
          result.completedSteps++;
          console.log(`  ✅ Step ${i + 1}/${journey.steps.length}: ${step.name}`);
        } else {
          result.failedStep = step.name;
          console.log(`  ❌ Step ${i + 1}/${journey.steps.length}: ${step.name} - ${stepResult.error}`);
          
          // Attempt rollback if available
          if (step.rollback) {
            try {
              await step.rollback(context);
              console.log(`  ↩️  Rollback completed for ${step.name}`);
            } catch (rollbackError) {
              console.log(`  ⚠️  Rollback failed for ${step.name}:`, rollbackError);
            }
          }
          break;
        }
      }

      result.success = result.completedSteps === result.totalSteps;

    } catch (error) {
      console.error(`  💥 Journey failed:`, error);
      result.success = false;
    } finally {
      // Cleanup
      try {
        if (journey.cleanup) {
          console.log('  🧹 Cleanup phase...');
          await journey.cleanup(context);
        }
      } catch (cleanupError) {
        console.warn('  ⚠️  Cleanup failed:', cleanupError);
      }

      result.duration = Date.now() - startTime;
      this.results.push(result);
      
      console.log(`  ${result.success ? '✅' : '❌'} Journey ${journey.name}: ${result.success ? 'COMPLETED' : 'FAILED'} (${result.completedSteps}/${result.totalSteps} steps)`);
    }

    return result;
  }

  // Execute Individual Step
  private async executeStep(step: JourneyStep, context: JourneyContext, maxRetries: number): Promise<StepResult> {
    const startTime = Date.now();
    let lastError: any;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Execute step action
        const actionResult = await Promise.race([
          step.action(context),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Step timeout')), step.timeout || 30000)
          ),
        ]);

        // Validate result
        const isValid = await step.validation(actionResult, context);

        if (isValid) {
          return {
            stepName: step.name,
            success: true,
            duration: Date.now() - startTime,
            data: actionResult,
          };
        } else {
          lastError = new Error('Validation failed');
        }
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries) {
          console.log(`    ↻ Retry ${attempt}/${maxRetries} for ${step.name}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
        }
      }
    }

    return {
      stepName: step.name,
      success: false,
      duration: Date.now() - startTime,
      error: lastError instanceof Error ? lastError.message : String(lastError),
    };
  }

  // Predefined User Journeys
  getHeartConnectJourneys(): UserJourney[] {
    return [
      // Complete Couple Registration Journey
      {
        name: 'Complete Couple Registration and Assessment',
        description: 'Full journey from couple creation through assessment completion',
        environment: this.environment,
        steps: [
          {
            name: 'Create Couple Account',
            description: 'Partner 1 creates couple account',
            action: async (context) => {
              const userData = {
                email: `couple-journey-${Date.now()}@example.com`,
                password: 'JourneyTest123!',
                firstName: 'Journey',
                lastName: 'TestPartner1',
              };

              context.userData.set('partner1', userData);

              if (context.page) {
                // E2E test with browser
                await context.page.goto(`${context.baseUrl}/couples/register`);
                await context.page.fill('[data-testid="first-name"]', userData.firstName);
                await context.page.fill('[data-testid="last-name"]', userData.lastName);
                await context.page.fill('[data-testid="email"]', userData.email);
                await context.page.fill('[data-testid="password"]', userData.password);
                await context.page.click('[data-testid="create-couple-button"]');
                
                // Wait for pair code
                await context.page.waitForSelector('[data-testid="pair-code"]');
                const pairCode = await context.page.textContent('[data-testid="pair-code"]');
                
                return { pairCode, userData };
              } else {
                // API test
                const { data, error } = await context.client.auth.signUp({
                  email: userData.email,
                  password: userData.password,
                  options: {
                    data: {
                      firstName: userData.firstName,
                      lastName: userData.lastName,
                    },
                  },
                });

                if (error) throw error;

                // Create couple record
                const { data: coupleData, error: coupleError } = await context.client
                  .from('couples')
                  .insert({
                    partner1_id: data.user!.id,
                    status: 'pending',
                  })
                  .select()
                  .single();

                if (coupleError) throw coupleError;

                return { 
                  pairCode: coupleData.pair_code, 
                  userData, 
                  userId: data.user!.id,
                  coupleId: coupleData.id,
                };
              }
            },
            validation: async (result, context) => {
              context.sessionData.set('pairCode', result.pairCode);
              context.sessionData.set('partner1UserId', result.userId);
              context.sessionData.set('coupleId', result.coupleId);
              
              return !!result.pairCode && result.pairCode.length > 0;
            },
            rollback: async (context) => {
              const userId = context.sessionData.get('partner1UserId');
              if (userId && context.environment === 'integration') {
                await context.client.auth.signOut();
              }
            },
          },

          {
            name: 'Partner 2 Joins Couple',
            description: 'Partner 2 joins using pair code',
            action: async (context) => {
              const pairCode = context.sessionData.get('pairCode');
              const userData = {
                email: `couple-journey-p2-${Date.now()}@example.com`,
                password: 'JourneyTest123!',
                firstName: 'Journey',
                lastName: 'TestPartner2',
              };

              context.userData.set('partner2', userData);

              if (context.page) {
                await context.page.goto(`${context.baseUrl}/couples/join`);
                await context.page.fill('[data-testid="first-name"]', userData.firstName);
                await context.page.fill('[data-testid="last-name"]', userData.lastName);
                await context.page.fill('[data-testid="email"]', userData.email);
                await context.page.fill('[data-testid="password"]', userData.password);
                await context.page.fill('[data-testid="pair-code"]', pairCode);
                await context.page.click('[data-testid="join-couple-button"]');
                
                await context.page.waitForURL('**/couples/dashboard');
                return { joined: true, userData };
              } else {
                // API test
                const { data, error } = await context.client.auth.signUp({
                  email: userData.email,
                  password: userData.password,
                  options: {
                    data: {
                      firstName: userData.firstName,
                      lastName: userData.lastName,
                    },
                  },
                });

                if (error) throw error;

                // Update couple with partner 2
                const coupleId = context.sessionData.get('coupleId');
                const { data: updateData, error: updateError } = await context.client
                  .from('couples')
                  .update({
                    partner2_id: data.user!.id,
                    status: 'active',
                  })
                  .eq('id', coupleId)
                  .select()
                  .single();

                if (updateError) throw updateError;

                return { 
                  joined: true, 
                  userData, 
                  userId: data.user!.id,
                  coupleData: updateData,
                };
              }
            },
            validation: async (result, context) => {
              context.sessionData.set('partner2UserId', result.userId);
              return result.joined === true;
            },
          },

          {
            name: 'Complete Assessment - Partner 1',
            description: 'Partner 1 completes compatibility assessment',
            action: async (context) => {
              const partner1 = context.userData.get('partner1');
              
              if (context.page) {
                // Login as partner 1
                await context.page.goto(`${context.baseUrl}/auth/login`);
                await context.page.fill('[data-testid="email-input"]', partner1.email);
                await context.page.fill('[data-testid="password-input"]', partner1.password);
                await context.page.click('[data-testid="login-button"]');
                
                // Navigate to assessment
                await context.page.goto(`${context.baseUrl}/assessment`);
                
                // Fill out assessment (simplified)
                for (let i = 1; i <= 10; i++) {
                  const selector = `[data-testid="question-${i}-response"]`;
                  if (await context.page.locator(selector).isVisible()) {
                    await context.page.fill(selector, '4'); // Mid-range response
                  }
                }
                
                await context.page.click('[data-testid="submit-assessment"]');
                await context.page.waitForSelector('[data-testid="assessment-success"]');
                
                return { completed: true };
              } else {
                // API test - create assessment submission
                const coupleId = context.sessionData.get('coupleId');
                const partner1UserId = context.sessionData.get('partner1UserId');
                
                const { data, error } = await context.client
                  .from('assessment_submissions')
                  .insert({
                    couple_id: coupleId,
                    user_id: partner1UserId,
                    status: 'completed',
                    responses: this.generateAssessmentResponses(),
                  })
                  .select()
                  .single();

                if (error) throw error;
                return { completed: true, assessmentId: data.id };
              }
            },
            validation: async (result, context) => {
              context.sessionData.set('partner1AssessmentId', result.assessmentId);
              return result.completed === true;
            },
          },

          {
            name: 'Complete Assessment - Partner 2',
            description: 'Partner 2 completes compatibility assessment',
            action: async (context) => {
              const partner2 = context.userData.get('partner2');
              
              if (context.page) {
                // Login as partner 2
                await context.page.goto(`${context.baseUrl}/auth/login`);
                await context.page.fill('[data-testid="email-input"]', partner2.email);
                await context.page.fill('[data-testid="password-input"]', partner2.password);
                await context.page.click('[data-testid="login-button"]');
                
                // Navigate to assessment
                await context.page.goto(`${context.baseUrl}/assessment`);
                
                // Fill out assessment (simplified)
                for (let i = 1; i <= 10; i++) {
                  const selector = `[data-testid="question-${i}-response"]`;
                  if (await context.page.locator(selector).isVisible()) {
                    await context.page.fill(selector, '3'); // Slightly different responses
                  }
                }
                
                await context.page.click('[data-testid="submit-assessment"]');
                await context.page.waitForSelector('[data-testid="assessment-success"]');
                
                return { completed: true };
              } else {
                // API test
                const coupleId = context.sessionData.get('coupleId');
                const partner2UserId = context.sessionData.get('partner2UserId');
                
                const { data, error } = await context.client
                  .from('assessment_submissions')
                  .insert({
                    couple_id: coupleId,
                    user_id: partner2UserId,
                    status: 'completed',
                    responses: this.generateAssessmentResponses(),
                  })
                  .select()
                  .single();

                if (error) throw error;
                return { completed: true, assessmentId: data.id };
              }
            },
            validation: async (result, context) => {
              context.sessionData.set('partner2AssessmentId', result.assessmentId);
              return result.completed === true;
            },
          },

          {
            name: 'Generate Compatibility Results',
            description: 'System generates compatibility analysis',
            action: async (context) => {
              const coupleId = context.sessionData.get('coupleId');
              
              // Call compatibility calculation
              const { data, error } = await context.client.rpc('calculate_compatibility_results', {
                couple_id: coupleId,
              });

              if (error) throw error;
              
              // Verify results were created
              const { data: results, error: resultsError } = await context.client
                .from('compatibility_results')
                .select('*')
                .eq('couple_id', coupleId);

              if (resultsError) throw resultsError;

              return { 
                calculated: true, 
                resultsCount: results?.length || 0,
                results: results,
              };
            },
            validation: async (result, context) => {
              context.sessionData.set('compatibilityResults', result.results);
              return result.calculated && result.resultsCount > 0;
            },
          },

          {
            name: 'Access Dashboard with Results',
            description: 'Couple can access dashboard with compatibility results',
            action: async (context) => {
              if (context.page) {
                await context.page.goto(`${context.baseUrl}/couples/dashboard`);
                await context.page.waitForSelector('[data-testid="compatibility-score"]');
                
                const score = await context.page.textContent('[data-testid="compatibility-score"]');
                return { dashboardLoaded: true, score };
              } else {
                // API test - verify dashboard data is accessible
                const coupleId = context.sessionData.get('coupleId');
                
                const { data, error } = await context.client
                  .from('couples')
                  .select(`
                    *,
                    compatibility_results(*),
                    assessment_submissions(*)
                  `)
                  .eq('id', coupleId)
                  .single();

                if (error) throw error;

                return {
                  dashboardLoaded: true,
                  hasResults: (data.compatibility_results?.length || 0) > 0,
                  hasAssessments: (data.assessment_submissions?.length || 0) > 0,
                };
              }
            },
            validation: async (result) => {
              return result.dashboardLoaded && (result.score || result.hasResults);
            },
          },
        ],

        setup: async (context) => {
          console.log(`  🔧 Setting up ${this.environment} environment`);
          
          if (context.page) {
            // Set longer timeout for E2E tests
            context.page.setDefaultTimeout(30000);
          }
        },

        cleanup: async (context) => {
          console.log('  🧹 Cleaning up test data');
          
          if (this.environment === 'integration') {
            try {
              // Clean up created data
              const coupleId = context.sessionData.get('coupleId');
              const partner1UserId = context.sessionData.get('partner1UserId');
              const partner2UserId = context.sessionData.get('partner2UserId');

              if (coupleId) {
                await context.client.from('compatibility_results').delete().eq('couple_id', coupleId);
                await context.client.from('assessment_submissions').delete().eq('couple_id', coupleId);
                await context.client.from('couples').delete().eq('id', coupleId);
              }

              const userIds = [partner1UserId, partner2UserId].filter(Boolean);
              for (const userId of userIds) {
                await context.client.from('user_profiles').delete().eq('id', userId);
              }
            } catch (error) {
              console.warn('Cleanup warning:', error);
            }
          }
        },

        maxRetries: 2,
      },

      // Coach Assignment Journey
      {
        name: 'Coach Assignment and Communication',
        description: 'Complete journey of coach assignment and initial communication',
        environment: this.environment,
        steps: [
          {
            name: 'Create Coach Account',
            description: 'Create a test coach account',
            action: async (context) => {
              const coachData = {
                email: `coach-journey-${Date.now()}@example.com`,
                password: 'CoachJourney123!',
                firstName: 'Coach',
                lastName: 'TestUser',
                role: 'coach',
              };

              context.userData.set('coach', coachData);

              const { data, error } = await context.client.auth.signUp({
                email: coachData.email,
                password: coachData.password,
                options: {
                  data: coachData,
                },
              });

              if (error) throw error;

              // Create coach profile
              const { data: profileData, error: profileError } = await context.client
                .from('user_profiles')
                .update({ role: 'coach' })
                .eq('id', data.user!.id)
                .select()
                .single();

              if (profileError) throw profileError;

              return {
                coachId: data.user!.id,
                profile: profileData,
              };
            },
            validation: async (result, context) => {
              context.sessionData.set('coachId', result.coachId);
              return !!result.coachId && result.profile.role === 'coach';
            },
          },

          {
            name: 'Create Test Couple for Assignment',
            description: 'Create a couple that needs coach assignment',
            action: async (context) => {
              // Create couple (simplified version)
              const { data: coupleData, error } = await context.client
                .from('couples')
                .insert({
                  status: 'active',
                })
                .select()
                .single();

              if (error) throw error;

              return { coupleId: coupleData.id };
            },
            validation: async (result, context) => {
              context.sessionData.set('testCoupleId', result.coupleId);
              return !!result.coupleId;
            },
          },

          {
            name: 'Assign Coach to Couple',
            description: 'Assign coach to couple',
            action: async (context) => {
              const coachId = context.sessionData.get('coachId');
              const coupleId = context.sessionData.get('testCoupleId');

              const { data, error } = await context.client
                .from('coach_assignments')
                .insert({
                  coach_id: coachId,
                  couple_id: coupleId,
                  status: 'active',
                })
                .select()
                .single();

              if (error) throw error;

              return { assignmentId: data.id };
            },
            validation: async (result, context) => {
              context.sessionData.set('assignmentId', result.assignmentId);
              return !!result.assignmentId;
            },
          },

          {
            name: 'Coach Creates Initial Plan',
            description: 'Coach creates initial coaching plan',
            action: async (context) => {
              const coachId = context.sessionData.get('coachId');
              const coupleId = context.sessionData.get('testCoupleId');

              const { data, error } = await context.client
                .from('coaching_plans')
                .insert({
                  coach_id: coachId,
                  couple_id: coupleId,
                  title: 'Initial Coaching Plan',
                  objectives: ['Improve Communication', 'Build Trust'],
                  status: 'active',
                })
                .select()
                .single();

              if (error) throw error;

              return { planId: data.id };
            },
            validation: async (result, context) => {
              context.sessionData.set('planId', result.planId);
              return !!result.planId;
            },
          },
        ],

        cleanup: async (context) => {
          if (this.environment === 'integration') {
            try {
              const planId = context.sessionData.get('planId');
              const assignmentId = context.sessionData.get('assignmentId');
              const testCoupleId = context.sessionData.get('testCoupleId');
              const coachId = context.sessionData.get('coachId');

              if (planId) {
                await context.client.from('coaching_plans').delete().eq('id', planId);
              }
              if (assignmentId) {
                await context.client.from('coach_assignments').delete().eq('id', assignmentId);
              }
              if (testCoupleId) {
                await context.client.from('couples').delete().eq('id', testCoupleId);
              }
              if (coachId) {
                await context.client.from('user_profiles').delete().eq('id', coachId);
              }
            } catch (error) {
              console.warn('Coach journey cleanup warning:', error);
            }
          }
        },
      },
    ];
  }

  // Helper methods
  private getBaseUrl(): string {
    switch (this.environment) {
      case 'production-readonly':
        return 'https://connect.poojabharat.com';
      case 'staging':
        return 'https://staging.heartconnect.dev';
      case 'integration':
      default:
        return 'http://localhost:5173';
    }
  }

  private generateAssessmentResponses(): any[] {
    const responses: any[] = [];
    for (let i = 1; i <= 76; i++) {
      responses.push({
        question_id: i,
        response: Math.floor(Math.random() * 5) + 1,
        importance: Math.floor(Math.random() * 5) + 1,
      });
    }
    return responses;
  }

  // Run All Journeys
  async runAllJourneys(page?: Page): Promise<JourneyResult[]> {
    console.log('🚀 Running User Journey Validation Tests...');
    
    const journeys = this.getHeartConnectJourneys();
    const results: JourneyResult[] = [];

    for (const journey of journeys) {
      try {
        const result = await this.executeJourney(journey, page);
        results.push(result);
        
        // Add delay between journeys
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`Failed to run journey ${journey.name}:`, error);
      }
    }

    const completedJourneys = results.filter(r => r.success);
    console.log(`✅ Journey Tests Complete: ${completedJourneys.length}/${results.length} completed successfully`);

    return results;
  }

  // Generate Journey Report
  generateReport() {
    const total = this.results.length;
    const completed = this.results.filter(r => r.success).length;
    const failed = total - completed;

    const averageCompletion = this.results.length > 0 
      ? this.results.reduce((sum, r) => sum + (r.completedSteps / r.totalSteps), 0) / this.results.length 
      : 0;

    return {
      summary: {
        total,
        completed,
        failed,
        averageCompletionRate: averageCompletion * 100,
        environment: this.environment,
        timestamp: new Date().toISOString(),
      },
      results: this.results,
    };
  }
}

export default UserJourneyValidationFramework;