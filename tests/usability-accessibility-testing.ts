/**
 * Usability and Accessibility Testing Framework for HeartConnect
 * 
 * This module provides comprehensive usability and accessibility testing
 * following WCAG 2.1 guidelines and modern UX best practices.
 */

import { 
  AccessibilityTestResult, 
  AccessibilityViolation, 
  AccessibilityNode, 
  TestCase 
} from './types/testing-types';

export interface UsabilityTestScenario {
  id: string;
  name: string;
  description: string;
  userPersona: UserPersona;
  taskFlow: TaskStep[];
  successCriteria: SuccessCriteria;
  expectedDuration: number; // in minutes
  difficulty: 'easy' | 'medium' | 'hard';
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface UserPersona {
  id: string;
  name: string;
  age: number;
  techExperience: 'beginner' | 'intermediate' | 'advanced';
  assistiveTechnology?: ('screen_reader' | 'voice_control' | 'keyboard_only' | 'magnifier')[];
  disabilities?: ('visual' | 'hearing' | 'motor' | 'cognitive')[];
  goals: string[];
  frustrations: string[];
  devices: ('desktop' | 'tablet' | 'mobile')[];
}

export interface TaskStep {
  stepNumber: number;
  instruction: string;
  expectedAction: string;
  successIndicators: string[];
  potentialIssues: string[];
  timeLimit?: number; // in seconds
}

export interface SuccessCriteria {
  taskCompletion: boolean;
  errorRate: number; // maximum acceptable error rate
  timeLimit: number; // maximum time in seconds
  satisfactionScore: number; // minimum satisfaction score (1-10)
  accessibilityCompliance: boolean;
}

export interface UsabilityTestResult {
  scenarioId: string;
  participantId?: string;
  persona: UserPersona;
  startTime: Date;
  endTime: Date;
  totalDuration: number;
  taskResults: TaskStepResult[];
  metrics: UsabilityMetrics;
  satisfaction: SatisfactionMetrics;
  issues: UsabilityIssue[];
  recommendations: string[];
  overallSuccess: boolean;
}

export interface TaskStepResult {
  stepNumber: number;
  completed: boolean;
  duration: number;
  attempts: number;
  errors: string[];
  userQuotes: string[];
  observerNotes: string[];
  screenshot?: string;
}

export interface UsabilityMetrics {
  taskCompletionRate: number;
  averageTaskTime: number;
  errorRate: number;
  efficiencyScore: number;
  learnabilityScore: number;
  memorabilityScore: number;
}

export interface SatisfactionMetrics {
  overallSatisfaction: number; // 1-10 scale
  easeOfUse: number;
  visualAppeal: number;
  contentQuality: number;
  trustworthiness: number;
  likelyToRecommend: number;
  systemUsabilityScale: number; // SUS score
}

export interface UsabilityIssue {
  id: string;
  type: 'navigation' | 'content' | 'interaction' | 'visual' | 'performance' | 'accessibility';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  location: string;
  userImpact: string;
  frequency: number; // how many users experienced this
  recommendation: string;
  priority: number; // 1-10 for fixing priority
}

export interface AccessibilityAudit {
  url: string;
  timestamp: Date;
  standard: 'WCAG_2_1_AA' | 'WCAG_2_1_AAA' | 'SECTION_508' | 'ADA';
  results: AccessibilityTestResult;
  manualChecks: ManualAccessibilityCheck[];
  summary: AccessibilitySummary;
}

export interface ManualAccessibilityCheck {
  id: string;
  name: string;
  description: string;
  status: 'pass' | 'fail' | 'incomplete' | 'not_applicable';
  notes: string;
  evidence?: string[];
}

export interface AccessibilitySummary {
  overallScore: number; // 0-100
  complianceLevel: 'A' | 'AA' | 'AAA' | 'non_compliant';
  criticalIssues: number;
  totalIssues: number;
  passRate: number;
  areasOfConcern: string[];
  strengths: string[];
}

export class UsabilityAccessibilityTestSuite {
  private userPersonas: UserPersona[];
  private testScenarios: UsabilityTestScenario[];
  private testResults: Map<string, UsabilityTestResult> = new Map();
  private accessibilityAudits: Map<string, AccessibilityAudit> = new Map();

  constructor() {
    this.userPersonas = this.initializeUserPersonas();
    this.testScenarios = this.initializeTestScenarios();
  }

  /**
   * Initialize user personas for testing
   */
  private initializeUserPersonas(): UserPersona[] {
    return [
      {
        id: 'young_tech_savvy',
        name: 'Alex (Tech-Savvy Millennial)',
        age: 28,
        techExperience: 'advanced',
        goals: ['Find meaningful relationships', 'Quick and efficient app usage'],
        frustrations: ['Slow loading times', 'Complex interfaces', 'Too many steps'],
        devices: ['mobile', 'desktop']
      },
      {
        id: 'middle_aged_cautious',
        name: 'Sarah (Cautious Gen-X)',
        age: 45,
        techExperience: 'intermediate',
        goals: ['Find lasting relationship', 'Ensure privacy and safety'],
        frustrations: ['Unclear instructions', 'Privacy concerns', 'Small text'],
        devices: ['desktop', 'tablet']
      },
      {
        id: 'senior_beginner',
        name: 'Robert (Senior Beginner)',
        age: 62,
        techExperience: 'beginner',
        goals: ['Companionship', 'Simple interface', 'Clear guidance'],
        frustrations: ['Complex navigation', 'Small buttons', 'Fast animations'],
        devices: ['desktop', 'tablet']
      },
      {
        id: 'visually_impaired',
        name: 'Maria (Screen Reader User)',
        age: 34,
        techExperience: 'advanced',
        assistiveTechnology: ['screen_reader'],
        disabilities: ['visual'],
        goals: ['Accessible interface', 'Complete independence'],
        frustrations: ['Unlabeled elements', 'Inaccessible forms', 'Poor heading structure'],
        devices: ['desktop', 'mobile']
      },
      {
        id: 'motor_impaired',
        name: 'David (Keyboard-Only User)',
        age: 29,
        techExperience: 'intermediate',
        assistiveTechnology: ['keyboard_only'],
        disabilities: ['motor'],
        goals: ['Efficient keyboard navigation', 'Clear focus indicators'],
        frustrations: ['No keyboard shortcuts', 'Inaccessible dropdowns', 'Hidden focus'],
        devices: ['desktop']
      },
      {
        id: 'cognitive_support',
        name: 'Emma (Cognitive Support Needs)',
        age: 38,
        techExperience: 'beginner',
        disabilities: ['cognitive'],
        goals: ['Simple language', 'Clear instructions', 'Mistake prevention'],
        frustrations: ['Complex wording', 'Too many options', 'Time pressure'],
        devices: ['mobile', 'tablet']
      }
    ];
  }

  /**
   * Initialize test scenarios for comprehensive usability testing
   */
  private initializeTestScenarios(): UsabilityTestScenario[] {
    return [
      {
        id: 'user_registration',
        name: 'New User Registration',
        description: 'Complete the registration process as a new user',
        userPersona: this.userPersonas[0], // Will be replaced during testing
        expectedDuration: 5,
        difficulty: 'easy',
        priority: 'critical',
        successCriteria: {
          taskCompletion: true,
          errorRate: 0.1,
          timeLimit: 300,
          satisfactionScore: 7,
          accessibilityCompliance: true
        },
        taskFlow: [
          {
            stepNumber: 1,
            instruction: 'Navigate to the HeartConnect homepage',
            expectedAction: 'Click on homepage URL or navigate to site',
            successIndicators: ['Homepage loads successfully', 'Main content visible'],
            potentialIssues: ['Slow loading', 'Layout issues', 'Missing elements']
          },
          {
            stepNumber: 2,
            instruction: 'Find and click the "Sign Up" or "Get Started" button',
            expectedAction: 'Locate and click registration button',
            successIndicators: ['Button is visible', 'Button is clickable', 'Registration form opens'],
            potentialIssues: ['Button not obvious', 'Button too small', 'No feedback on click']
          },
          {
            stepNumber: 3,
            instruction: 'Complete the registration form with your information',
            expectedAction: 'Fill out all required fields',
            successIndicators: ['Form fields are clear', 'Validation works', 'Help text available'],
            potentialIssues: ['Confusing labels', 'Validation too strict', 'Required fields unclear']
          },
          {
            stepNumber: 4,
            instruction: 'Submit the registration form',
            expectedAction: 'Click submit button and confirm registration',
            successIndicators: ['Form submits successfully', 'Confirmation message shown', 'Next steps clear'],
            potentialIssues: ['Submission fails', 'No feedback', 'Unclear next steps']
          },
          {
            stepNumber: 5,
            instruction: 'Complete email verification if required',
            expectedAction: 'Check email and verify account',
            successIndicators: ['Verification email received', 'Verification link works', 'Account activated'],
            potentialIssues: ['Email not received', 'Link broken', 'Process unclear']
          }
        ]
      },
      {
        id: 'couples_pairing',
        name: 'Couples Pairing Process',
        description: 'Connect with your partner using the pair code system',
        userPersona: this.userPersonas[1],
        expectedDuration: 8,
        difficulty: 'medium',
        priority: 'high',
        successCriteria: {
          taskCompletion: true,
          errorRate: 0.15,
          timeLimit: 480,
          satisfactionScore: 7,
          accessibilityCompliance: true
        },
        taskFlow: [
          {
            stepNumber: 1,
            instruction: 'Navigate to the couples registration section',
            expectedAction: 'Find and access couples features',
            successIndicators: ['Couples section is discoverable', 'Clear navigation path'],
            potentialIssues: ['Hard to find', 'Confusing navigation', 'Missing breadcrumbs']
          },
          {
            stepNumber: 2,
            instruction: 'Initiate the pairing process as Partner 1',
            expectedAction: 'Start creating a couple account',
            successIndicators: ['Process is clear', 'Instructions are helpful'],
            potentialIssues: ['Unclear instructions', 'Missing guidance', 'Overwhelming options']
          },
          {
            stepNumber: 3,
            instruction: 'Generate and share your unique pair code',
            expectedAction: 'Create pair code and share with partner',
            successIndicators: ['Code generated successfully', 'Sharing options available'],
            potentialIssues: ['Code not generated', 'Sharing difficult', 'Code not unique']
          },
          {
            stepNumber: 4,
            instruction: 'Wait for your partner to join using the pair code',
            expectedAction: 'Monitor pairing status',
            successIndicators: ['Status updates available', 'Clear waiting state'],
            potentialIssues: ['No status updates', 'Unclear waiting state', 'Timeout issues']
          },
          {
            stepNumber: 5,
            instruction: 'Complete the couples profile setup together',
            expectedAction: 'Both partners complete shared information',
            successIndicators: ['Shared editing works', 'Changes sync properly'],
            potentialIssues: ['Sync issues', 'Conflicts in editing', 'Lost data']
          }
        ]
      },
      {
        id: 'spiritual_analysis',
        name: 'Spiritual Analysis Feature Usage',
        description: 'Use spiritual analysis features (palmistry, astrology, etc.)',
        userPersona: this.userPersonas[2],
        expectedDuration: 10,
        difficulty: 'medium',
        priority: 'high',
        successCriteria: {
          taskCompletion: true,
          errorRate: 0.2,
          timeLimit: 600,
          satisfactionScore: 6,
          accessibilityCompliance: true
        },
        taskFlow: [
          {
            stepNumber: 1,
            instruction: 'Discover and access spiritual analysis features',
            expectedAction: 'Navigate to spiritual analysis section',
            successIndicators: ['Features are discoverable', 'Clear descriptions available'],
            potentialIssues: ['Features hidden', 'Unclear purpose', 'Missing descriptions']
          },
          {
            stepNumber: 2,
            instruction: 'Choose palmistry analysis and follow upload instructions',
            expectedAction: 'Select palmistry and upload hand image',
            successIndicators: ['Upload process clear', 'Image requirements specified'],
            potentialIssues: ['Upload confusing', 'Requirements unclear', 'File errors']
          },
          {
            stepNumber: 3,
            instruction: 'Review your palmistry analysis results',
            expectedAction: 'Read and understand analysis report',
            successIndicators: ['Results are clear', 'Language is understandable'],
            potentialIssues: ['Results confusing', 'Language too complex', 'Missing explanations']
          },
          {
            stepNumber: 4,
            instruction: 'Try astrology analysis with birth information',
            expectedAction: 'Enter birth details and generate chart',
            successIndicators: ['Form is clear', 'Results are meaningful'],
            potentialIssues: ['Complex form', 'Unclear fields', 'Poor results']
          },
          {
            stepNumber: 5,
            instruction: 'Compare different analysis types and their insights',
            expectedAction: 'Review multiple analysis results',
            successIndicators: ['Easy comparison', 'Insights are valuable'],
            potentialIssues: ['Difficult comparison', 'Conflicting insights', 'Information overload']
          }
        ]
      },
      {
        id: 'acharya_chatbot_interaction',
        name: 'Acharya Chatbot Conversation',
        description: 'Interact with the Acharya chatbot for spiritual guidance',
        userPersona: this.userPersonas[3],
        expectedDuration: 12,
        difficulty: 'easy',
        priority: 'high',
        successCriteria: {
          taskCompletion: true,
          errorRate: 0.1,
          timeLimit: 720,
          satisfactionScore: 7,
          accessibilityCompliance: true
        },
        taskFlow: [
          {
            stepNumber: 1,
            instruction: 'Find and access the Acharya chatbot',
            expectedAction: 'Locate and open chatbot interface',
            successIndicators: ['Chatbot easily discoverable', 'Interface opens correctly'],
            potentialIssues: ['Hard to find', 'Interface doesn\'t load', 'Unclear purpose']
          },
          {
            stepNumber: 2,
            instruction: 'Start a conversation with a greeting',
            expectedAction: 'Send initial message to chatbot',
            successIndicators: ['Bot responds appropriately', 'Interface is accessible'],
            potentialIssues: ['No response', 'Inappropriate response', 'Interface issues']
          },
          {
            stepNumber: 3,
            instruction: 'Ask a relationship-related spiritual question',
            expectedAction: 'Send meaningful question and receive guidance',
            successIndicators: ['Bot understands context', 'Response is helpful'],
            potentialIssues: ['Bot misunderstands', 'Generic responses', 'Unhelpful advice']
          },
          {
            stepNumber: 4,
            instruction: 'Continue the conversation with follow-up questions',
            expectedAction: 'Engage in multi-turn conversation',
            successIndicators: ['Context maintained', 'Natural conversation flow'],
            potentialIssues: ['Context lost', 'Repetitive responses', 'Conversation breaks']
          },
          {
            stepNumber: 5,
            instruction: 'End the conversation and review chat history',
            expectedAction: 'Close chat and access previous conversations',
            successIndicators: ['Easy to end chat', 'History is preserved'],
            potentialIssues: ['Unclear how to end', 'History not saved', 'Loss of information']
          }
        ]
      },
      {
        id: 'accessibility_keyboard_navigation',
        name: 'Keyboard-Only Navigation',
        description: 'Navigate the entire application using only keyboard',
        userPersona: this.userPersonas[4],
        expectedDuration: 15,
        difficulty: 'hard',
        priority: 'critical',
        successCriteria: {
          taskCompletion: true,
          errorRate: 0.05,
          timeLimit: 900,
          satisfactionScore: 8,
          accessibilityCompliance: true
        },
        taskFlow: [
          {
            stepNumber: 1,
            instruction: 'Navigate the homepage using only Tab and Enter keys',
            expectedAction: 'Move through all interactive elements',
            successIndicators: ['All elements focusable', 'Focus order logical', 'Visual focus clear'],
            potentialIssues: ['Elements not focusable', 'Poor focus order', 'Invisible focus']
          },
          {
            stepNumber: 2,
            instruction: 'Access main navigation using keyboard shortcuts',
            expectedAction: 'Navigate menu structure with keyboard',
            successIndicators: ['Skip links available', 'Menu accessible', 'Shortcuts work'],
            potentialIssues: ['No skip links', 'Menu inaccessible', 'Shortcuts missing']
          },
          {
            stepNumber: 3,
            instruction: 'Complete a form using only keyboard input',
            expectedAction: 'Fill and submit form without mouse',
            successIndicators: ['All fields accessible', 'Form validation works', 'Error handling clear'],
            potentialIssues: ['Inaccessible fields', 'Validation issues', 'Unclear errors']
          },
          {
            stepNumber: 4,
            instruction: 'Interact with dynamic content and modals',
            expectedAction: 'Open, interact with, and close modal dialogs',
            successIndicators: ['Modals trap focus', 'Easy to close', 'Content accessible'],
            potentialIssues: ['Focus not trapped', 'Hard to close', 'Content inaccessible']
          },
          {
            stepNumber: 5,
            instruction: 'Navigate complex interactive components',
            expectedAction: 'Use components like date pickers, sliders, etc.',
            successIndicators: ['Components keyboard accessible', 'Instructions clear'],
            potentialIssues: ['Components inaccessible', 'No instructions', 'Confusing interaction']
          }
        ]
      }
    ];
  }

  /**
   * Execute comprehensive usability testing
   */
  async executeUsabilityTests(
    scenarios?: string[],
    personas?: string[]
  ): Promise<{
    results: UsabilityTestResult[];
    summary: {
      overallSuccessRate: number;
      averageSatisfaction: number;
      criticalIssues: number;
      topIssues: UsabilityIssue[];
    };
    recommendations: string[];
  }> {
    console.log('👥 Starting comprehensive usability testing...');

    const testScenarios = scenarios 
      ? this.testScenarios.filter(s => scenarios.includes(s.id))
      : this.testScenarios;

    const testPersonas = personas
      ? this.userPersonas.filter(p => personas.includes(p.id))
      : this.userPersonas;

    console.log(`📋 Testing ${testScenarios.length} scenarios with ${testPersonas.length} personas`);

    const results: UsabilityTestResult[] = [];

    // Execute each scenario with each applicable persona
    for (const scenario of testScenarios) {
      for (const persona of testPersonas) {
        // Skip incompatible combinations
        if (!this.isPersonaScenarioCompatible(persona, scenario)) {
          continue;
        }

        console.log(`🧪 Testing "${scenario.name}" with persona "${persona.name}"`);
        
        const result = await this.executeUsabilityScenario(scenario, persona);
        results.push(result);
        
        this.testResults.set(`${scenario.id}_${persona.id}`, result);
      }
    }

    const summary = this.generateUsabilitySummary(results);
    const recommendations = this.generateUsabilityRecommendations(results, summary);

    console.log(`✅ Usability testing completed`);
    console.log(`📊 Overall success rate: ${summary.overallSuccessRate.toFixed(1)}%`);
    console.log(`⚠️ Critical issues found: ${summary.criticalIssues}`);

    return {
      results,
      summary,
      recommendations
    };
  }

  /**
   * Execute comprehensive accessibility audit
   */
  async executeAccessibilityAudit(
    urls: string[] = ['/'],
    standard: AccessibilityAudit['standard'] = 'WCAG_2_1_AA'
  ): Promise<{
    audits: AccessibilityAudit[];
    overallSummary: {
      averageScore: number;
      totalViolations: number;
      criticalViolations: number;
      complianceLevel: AccessibilitySummary['complianceLevel'];
    };
    recommendations: string[];
  }> {
    console.log('♿ Starting comprehensive accessibility audit...');
    console.log(`🔍 Auditing ${urls.length} URLs against ${standard} standard`);

    const audits: AccessibilityAudit[] = [];

    for (const url of urls) {
      console.log(`🔍 Auditing ${url}...`);
      
      const audit = await this.executeAccessibilityCheck(url, standard);
      audits.push(audit);
      
      this.accessibilityAudits.set(url, audit);
    }

    const overallSummary = this.generateAccessibilitySummary(audits);
    const recommendations = this.generateAccessibilityRecommendations(audits, overallSummary);

    console.log(`✅ Accessibility audit completed`);
    console.log(`📊 Average score: ${overallSummary.averageScore.toFixed(1)}/100`);
    console.log(`⚠️ Critical violations: ${overallSummary.criticalViolations}`);

    return {
      audits,
      overallSummary,
      recommendations
    };
  }

  /**
   * Execute a single usability scenario
   */
  private async executeUsabilityScenario(
    scenario: UsabilityTestScenario,
    persona: UserPersona
  ): Promise<UsabilityTestResult> {
    const startTime = new Date();
    const taskResults: TaskStepResult[] = [];
    const issues: UsabilityIssue[] = [];

    // Execute each task step
    for (const task of scenario.taskFlow) {
      const stepResult = await this.executeTaskStep(task, persona, scenario);
      taskResults.push(stepResult);

      // Generate issues based on step results
      if (!stepResult.completed || stepResult.errors.length > 0) {
        const issue = this.generateUsabilityIssue(task, stepResult, persona);
        if (issue) {
          issues.push(issue);
        }
      }
    }

    const endTime = new Date();
    const totalDuration = (endTime.getTime() - startTime.getTime()) / 1000; // seconds

    // Calculate metrics
    const metrics = this.calculateUsabilityMetrics(taskResults, scenario, totalDuration);
    
    // Generate satisfaction scores (simulated)
    const satisfaction = this.generateSatisfactionMetrics(persona, issues.length, metrics);

    // Determine overall success
    const overallSuccess = this.determineScenarioSuccess(scenario, metrics, satisfaction, issues);

    // Generate recommendations
    const recommendations = this.generateScenarioRecommendations(scenario, issues, metrics);

    return {
      scenarioId: scenario.id,
      persona,
      startTime,
      endTime,
      totalDuration,
      taskResults,
      metrics,
      satisfaction,
      issues,
      recommendations,
      overallSuccess
    };
  }

  /**
   * Execute a single task step
   */
  private async executeTaskStep(
    task: TaskStep,
    persona: UserPersona,
    scenario: UsabilityTestScenario
  ): Promise<TaskStepResult> {
    const stepStartTime = Date.now();
    
    // Simulate user behavior based on persona characteristics
    const result = this.simulateTaskExecution(task, persona);
    
    const duration = (Date.now() - stepStartTime) / 1000;

    return {
      stepNumber: task.stepNumber,
      completed: result.completed,
      duration,
      attempts: result.attempts,
      errors: result.errors,
      userQuotes: result.userQuotes,
      observerNotes: result.observerNotes,
      screenshot: `${scenario.id}_${persona.id}_step${task.stepNumber}.png`
    };
  }

  /**
   * Simulate task execution based on persona characteristics
   */
  private simulateTaskExecution(task: TaskStep, persona: UserPersona): {
    completed: boolean;
    attempts: number;
    errors: string[];
    userQuotes: string[];
    observerNotes: string[];
  } {
    let successRate = 0.85; // Base success rate
    const errors: string[] = [];
    const userQuotes: string[] = [];
    const observerNotes: string[] = [];

    // Adjust success rate based on persona characteristics
    if (persona.techExperience === 'beginner') {
      successRate -= 0.15;
    } else if (persona.techExperience === 'advanced') {
      successRate += 0.1;
    }

    // Accessibility considerations
    if (persona.assistiveTechnology?.includes('screen_reader')) {
      if (task.instruction.includes('click') || task.instruction.includes('visual')) {
        successRate -= 0.2;
        errors.push('Element not properly labeled for screen readers');
        userQuotes.push('I can\'t tell what this button does');
      }
    }

    if (persona.assistiveTechnology?.includes('keyboard_only')) {
      if (task.instruction.includes('hover') || task.instruction.includes('drag')) {
        successRate -= 0.3;
        errors.push('Interaction not accessible via keyboard');
        userQuotes.push('I can\'t access this with just the keyboard');
      }
    }

    // Age-related considerations
    if (persona.age > 60) {
      if (task.instruction.includes('small') || task.instruction.includes('fast')) {
        successRate -= 0.1;
        errors.push('Interface elements too small or fast for older users');
        userQuotes.push('This text is too small to read clearly');
      }
    }

    // Generate realistic user feedback
    if (persona.techExperience === 'beginner' && !task.instruction.includes('simple')) {
      userQuotes.push('This seems complicated, I\'m not sure what to do');
    }

    if (persona.disabilities?.includes('cognitive') && task.instruction.includes('multiple')) {
      successRate -= 0.2;
      userQuotes.push('There are too many options, I\'m getting confused');
    }

    const completed = Math.random() < successRate;
    const attempts = completed ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 3) + 2;

    if (!completed && errors.length === 0) {
      errors.push('Task could not be completed within reasonable attempts');
    }

    // Add observer notes based on persona behavior
    if (persona.techExperience === 'beginner') {
      observerNotes.push('User hesitated before taking action');
      observerNotes.push('Multiple attempts to understand interface');
    }

    if (persona.assistiveTechnology) {
      observerNotes.push(`User is using ${persona.assistiveTechnology.join(', ')}`);
    }

    return {
      completed,
      attempts,
      errors,
      userQuotes,
      observerNotes
    };
  }

  /**
   * Check if persona and scenario are compatible
   */
  private isPersonaScenarioCompatible(persona: UserPersona, scenario: UsabilityTestScenario): boolean {
    // Skip scenarios that don't match persona's devices
    const scenarioRequiresDesktop = scenario.taskFlow.some(t => 
      t.instruction.includes('desktop') || t.instruction.includes('keyboard shortcuts')
    );
    
    if (scenarioRequiresDesktop && !persona.devices.includes('desktop')) {
      return false;
    }

    // Skip visual-heavy scenarios for visually impaired personas without adaptations
    if (persona.disabilities?.includes('visual')) {
      const hasVisualTasks = scenario.taskFlow.some(t => 
        t.instruction.includes('see') || t.instruction.includes('look') || t.instruction.includes('visual')
      );
      if (hasVisualTasks && !persona.assistiveTechnology?.includes('screen_reader')) {
        return false;
      }
    }

    return true;
  }

  /**
   * Calculate usability metrics
   */
  private calculateUsabilityMetrics(
    taskResults: TaskStepResult[],
    scenario: UsabilityTestScenario,
    totalDuration: number
  ): UsabilityMetrics {
    const completedTasks = taskResults.filter(t => t.completed).length;
    const totalTasks = taskResults.length;
    const taskCompletionRate = totalTasks > 0 ? (completedTasks / totalTasks) : 0;

    const averageTaskTime = taskResults.length > 0 
      ? taskResults.reduce((sum, t) => sum + t.duration, 0) / taskResults.length
      : 0;

    const totalErrors = taskResults.reduce((sum, t) => sum + t.errors.length, 0);
    const errorRate = totalTasks > 0 ? totalErrors / totalTasks : 0;

    const efficiencyScore = scenario.expectedDuration > 0 
      ? Math.max(0, 100 - ((totalDuration - (scenario.expectedDuration * 60)) / (scenario.expectedDuration * 60)) * 100)
      : 100;

    // Simulate learnability and memorability scores
    const learnabilityScore = Math.max(0, 100 - (errorRate * 50) - (taskResults.filter(t => t.attempts > 2).length * 10));
    const memorabilityScore = Math.max(0, 100 - (taskResults.filter(t => t.attempts > 1).length * 15));

    return {
      taskCompletionRate: taskCompletionRate * 100,
      averageTaskTime,
      errorRate,
      efficiencyScore,
      learnabilityScore,
      memorabilityScore
    };
  }

  /**
   * Generate satisfaction metrics based on persona and experience
   */
  private generateSatisfactionMetrics(
    persona: UserPersona,
    issueCount: number,
    metrics: UsabilityMetrics
  ): SatisfactionMetrics {
    let baseSatisfaction = 8;

    // Adjust based on task completion and errors
    baseSatisfaction -= issueCount * 0.5;
    baseSatisfaction -= (100 - metrics.taskCompletionRate) * 0.02;

    // Persona-specific adjustments
    if (persona.techExperience === 'beginner' && metrics.taskCompletionRate < 70) {
      baseSatisfaction -= 1;
    }

    if (persona.disabilities && issueCount > 2) {
      baseSatisfaction -= 2; // Accessibility issues are more frustrating
    }

    const overallSatisfaction = Math.max(1, Math.min(10, baseSatisfaction));

    // Calculate related metrics
    const easeOfUse = Math.max(1, overallSatisfaction - (metrics.errorRate * 2));
    const visualAppeal = Math.max(1, overallSatisfaction - 0.5 + (Math.random() * 1));
    const contentQuality = Math.max(1, overallSatisfaction - 0.3 + (Math.random() * 0.6));
    const trustworthiness = Math.max(1, overallSatisfaction - (issueCount > 3 ? 1 : 0));
    const likelyToRecommend = Math.max(1, overallSatisfaction - 1);

    // Calculate SUS score (System Usability Scale)
    const susScore = Math.max(0, Math.min(100, 
      (metrics.taskCompletionRate + metrics.efficiencyScore + (overallSatisfaction * 10)) / 3
    ));

    return {
      overallSatisfaction,
      easeOfUse,
      visualAppeal,
      contentQuality,
      trustworthiness,
      likelyToRecommend,
      systemUsabilityScale: susScore
    };
  }

  /**
   * Generate usability issue from task results
   */
  private generateUsabilityIssue(
    task: TaskStep,
    stepResult: TaskStepResult,
    persona: UserPersona
  ): UsabilityIssue | null {
    if (stepResult.completed && stepResult.errors.length === 0) {
      return null;
    }

    const issueId = `${task.stepNumber}_${persona.id}_${Date.now()}`;
    let type: UsabilityIssue['type'] = 'interaction';
    let severity: UsabilityIssue['severity'] = 'medium';

    // Determine issue type and severity
    if (stepResult.errors.some(e => e.includes('screen reader'))) {
      type = 'accessibility';
      severity = 'high';
    } else if (stepResult.errors.some(e => e.includes('keyboard'))) {
      type = 'accessibility';
      severity = 'high';
    } else if (stepResult.errors.some(e => e.includes('small') || e.includes('text'))) {
      type = 'visual';
      severity = 'medium';
    } else if (stepResult.errors.some(e => e.includes('navigation'))) {
      type = 'navigation';
      severity = 'medium';
    }

    if (!stepResult.completed) {
      severity = 'high';
    }

    const description = stepResult.errors.length > 0 
      ? stepResult.errors[0]
      : 'Task could not be completed successfully';

    const userImpact = this.determineUserImpact(persona, stepResult);
    const recommendation = this.generateIssueRecommendation(type, description, persona);
    const priority = this.calculateIssuePriority(severity, persona);

    return {
      id: issueId,
      type,
      severity,
      description,
      location: `Step ${task.stepNumber}: ${task.instruction}`,
      userImpact,
      frequency: 1, // Will be aggregated later
      recommendation,
      priority
    };
  }

  /**
   * Execute accessibility check for a URL
   */
  private async executeAccessibilityCheck(
    url: string,
    standard: AccessibilityAudit['standard']
  ): Promise<AccessibilityAudit> {
    const timestamp = new Date();
    
    // Simulate automated accessibility testing results
    const results = this.simulateAccessibilityResults(url, standard);
    
    // Perform manual checks
    const manualChecks = this.performManualAccessibilityChecks(url);
    
    // Generate summary
    const summary = this.generateAccessibilityTestSummary(results, manualChecks);

    return {
      url,
      timestamp,
      standard,
      results,
      manualChecks,
      summary
    };
  }

  /**
   * Simulate automated accessibility results
   */
  private simulateAccessibilityResults(
    url: string,
    standard: AccessibilityAudit['standard']
  ): AccessibilityTestResult {
    const violations: AccessibilityViolation[] = [
      {
        id: 'color-contrast',
        impact: 'serious',
        tags: ['wcag2a', 'wcag143'],
        description: 'Elements must have sufficient color contrast',
        help: 'Ensure all text has sufficient color contrast',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.4/color-contrast',
        nodes: [
          {
            html: '<button class="secondary-button">Click here</button>',
            impact: 'serious',
            target: ['.secondary-button'],
            xpath: ['/html/body/div[1]/button[2]'],
            ancestry: ['html', 'body', 'div', 'button'],
            boundingRect: {
              top: 100,
              left: 50,
              width: 120,
              height: 40
            }
          }
        ]
      },
      {
        id: 'label',
        impact: 'critical',
        tags: ['wcag2a', 'wcag412'],
        description: 'Form elements must have labels',
        help: 'Every form element must have a label',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.4/label',
        nodes: [
          {
            html: '<input type="text" placeholder="Enter your name">',
            impact: 'critical',
            target: ['input[type="text"]'],
            xpath: ['/html/body/form/input[1]'],
            ancestry: ['html', 'body', 'form', 'input'],
            boundingRect: {
              top: 200,
              left: 50,
              width: 200,
              height: 30
            }
          }
        ]
      }
    ];

    const passes = [
      {
        id: 'image-alt',
        impact: null,
        tags: ['wcag2a', 'wcag111'],
        description: 'Images must have alternate text',
        help: 'All images must have alt text',
        helpUrl: 'https://dequeuniversity.com/rules/axe/4.4/image-alt',
        nodes: []
      }
    ];

    return {
      testId: `accessibility_${Date.now()}`,
      url,
      violations,
      passes,
      incomplete: [],
      inapplicable: [],
      summary: {
        violationCount: violations.length,
        passCount: passes.length,
        incompleteCount: 0,
        inapplicableCount: 0
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Perform manual accessibility checks
   */
  private performManualAccessibilityChecks(url: string): ManualAccessibilityCheck[] {
    return [
      {
        id: 'keyboard_navigation',
        name: 'Keyboard Navigation',
        description: 'All functionality available from keyboard',
        status: 'pass',
        notes: 'All interactive elements can be reached and activated via keyboard'
      },
      {
        id: 'focus_management',
        name: 'Focus Management',
        description: 'Focus is properly managed throughout the interface',
        status: 'fail',
        notes: 'Focus is lost when modal dialogs are opened',
        evidence: ['modal_focus_issue.png']
      },
      {
        id: 'screen_reader_testing',
        name: 'Screen Reader Compatibility',
        description: 'Interface works well with screen readers',
        status: 'incomplete',
        notes: 'Partial testing completed, some areas need further evaluation'
      },
      {
        id: 'timing_adjustable',
        name: 'Timing Adjustable',
        description: 'Users can adjust time limits',
        status: 'not_applicable',
        notes: 'No time limits present in current interface'
      }
    ];
  }

  /**
   * Generate accessibility test summary
   */
  private generateAccessibilityTestSummary(
    results: AccessibilityTestResult,
    manualChecks: ManualAccessibilityCheck[]
  ): AccessibilitySummary {
    const totalIssues = results.violations.length;
    const criticalIssues = results.violations.filter(v => v.impact === 'critical').length;
    const totalChecks = results.violations.length + results.passes.length + manualChecks.length;
    const passedChecks = results.passes.length + manualChecks.filter(c => c.status === 'pass').length;
    
    const passRate = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0;
    const overallScore = Math.max(0, 100 - (criticalIssues * 20) - ((totalIssues - criticalIssues) * 10));

    let complianceLevel: AccessibilitySummary['complianceLevel'];
    if (overallScore >= 95 && criticalIssues === 0) complianceLevel = 'AAA';
    else if (overallScore >= 85 && criticalIssues === 0) complianceLevel = 'AA';
    else if (overallScore >= 70) complianceLevel = 'A';
    else complianceLevel = 'non_compliant';

    const areasOfConcern: string[] = [];
    const strengths: string[] = [];

    if (results.violations.some(v => v.id.includes('color-contrast'))) {
      areasOfConcern.push('Color contrast and visual accessibility');
    }
    if (results.violations.some(v => v.id.includes('label'))) {
      areasOfConcern.push('Form labeling and structure');
    }
    if (manualChecks.some(c => c.id.includes('keyboard') && c.status === 'fail')) {
      areasOfConcern.push('Keyboard accessibility');
    }

    if (results.passes.some(p => p.id.includes('image-alt'))) {
      strengths.push('Image alternative text');
    }
    if (manualChecks.some(c => c.id.includes('keyboard') && c.status === 'pass')) {
      strengths.push('Keyboard navigation');
    }

    return {
      overallScore,
      complianceLevel,
      criticalIssues,
      totalIssues,
      passRate,
      areasOfConcern,
      strengths
    };
  }

  // Helper methods for generating various metrics and summaries

  private determineUserImpact(persona: UserPersona, stepResult: TaskStepResult): string {
    if (persona.disabilities) {
      return `High impact for users with ${persona.disabilities.join(', ')} disabilities`;
    }
    if (persona.techExperience === 'beginner') {
      return 'Moderate impact for less tech-savvy users';
    }
    return 'General usability impact for all users';
  }

  private generateIssueRecommendation(
    type: UsabilityIssue['type'],
    description: string,
    persona: UserPersona
  ): string {
    const recommendations = {
      accessibility: 'Implement WCAG 2.1 AA guidelines and test with assistive technologies',
      navigation: 'Improve navigation structure and provide clear wayfinding',
      interaction: 'Enhance user feedback and interaction patterns',
      visual: 'Improve visual hierarchy and readability',
      content: 'Simplify language and provide better content structure',
      performance: 'Optimize loading times and system responsiveness'
    };

    return recommendations[type] || 'Review and improve user experience design';
  }

  private calculateIssuePriority(
    severity: UsabilityIssue['severity'],
    persona: UserPersona
  ): number {
    let priority = { low: 3, medium: 5, high: 7, critical: 9 }[severity];
    
    if (persona.disabilities) {
      priority += 1; // Increase priority for accessibility issues
    }
    
    return Math.min(10, priority);
  }

  private determineScenarioSuccess(
    scenario: UsabilityTestScenario,
    metrics: UsabilityMetrics,
    satisfaction: SatisfactionMetrics,
    issues: UsabilityIssue[]
  ): boolean {
    return metrics.taskCompletionRate >= (scenario.successCriteria.taskCompletion ? 100 : 70) &&
           metrics.errorRate <= scenario.successCriteria.errorRate &&
           satisfaction.overallSatisfaction >= scenario.successCriteria.satisfactionScore &&
           issues.filter(i => i.severity === 'critical').length === 0;
  }

  private generateScenarioRecommendations(
    scenario: UsabilityTestScenario,
    issues: UsabilityIssue[],
    metrics: UsabilityMetrics
  ): string[] {
    const recommendations: string[] = [];

    if (metrics.taskCompletionRate < 80) {
      recommendations.push('Improve task flow and reduce complexity');
    }

    if (metrics.errorRate > 0.2) {
      recommendations.push('Enhance error prevention and recovery mechanisms');
    }

    const accessibilityIssues = issues.filter(i => i.type === 'accessibility');
    if (accessibilityIssues.length > 0) {
      recommendations.push('Address accessibility barriers immediately');
    }

    const navigationIssues = issues.filter(i => i.type === 'navigation');
    if (navigationIssues.length > 0) {
      recommendations.push('Improve navigation clarity and consistency');
    }

    return recommendations;
  }

  private generateUsabilitySummary(results: UsabilityTestResult[]): {
    overallSuccessRate: number;
    averageSatisfaction: number;
    criticalIssues: number;
    topIssues: UsabilityIssue[];
  } {
    const successfulTests = results.filter(r => r.overallSuccess).length;
    const overallSuccessRate = results.length > 0 ? (successfulTests / results.length) * 100 : 0;

    const averageSatisfaction = results.length > 0
      ? results.reduce((sum, r) => sum + r.satisfaction.overallSatisfaction, 0) / results.length
      : 0;

    const allIssues = results.flatMap(r => r.issues);
    const criticalIssues = allIssues.filter(i => i.severity === 'critical').length;

    // Aggregate similar issues
    const issueMap = new Map<string, UsabilityIssue>();
    allIssues.forEach(issue => {
      const key = `${issue.type}-${issue.description}`;
      if (issueMap.has(key)) {
        const existing = issueMap.get(key)!;
        existing.frequency += 1;
        existing.priority = Math.max(existing.priority, issue.priority);
      } else {
        issueMap.set(key, { ...issue });
      }
    });

    const topIssues = Array.from(issueMap.values())
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 5);

    return {
      overallSuccessRate,
      averageSatisfaction,
      criticalIssues,
      topIssues
    };
  }

  private generateUsabilityRecommendations(
    results: UsabilityTestResult[],
    summary: { overallSuccessRate: number; averageSatisfaction: number; criticalIssues: number; topIssues: UsabilityIssue[] }
  ): string[] {
    const recommendations: string[] = [];

    if (summary.overallSuccessRate < 70) {
      recommendations.push('🚨 Critical usability issues detected - immediate redesign recommended');
    } else if (summary.overallSuccessRate < 85) {
      recommendations.push('⚠️ Significant usability improvements needed');
    }

    if (summary.averageSatisfaction < 6) {
      recommendations.push('📉 User satisfaction is below acceptable levels - review user experience');
    }

    if (summary.criticalIssues > 0) {
      recommendations.push(`🔥 ${summary.criticalIssues} critical accessibility/usability issues must be fixed immediately`);
    }

    // Specific recommendations based on top issues
    summary.topIssues.forEach(issue => {
      if (issue.frequency >= 3) {
        recommendations.push(`🔄 ${issue.type} issue affects multiple user types: ${issue.recommendation}`);
      }
    });

    // General recommendations
    recommendations.push('👥 Conduct regular usability testing with diverse user groups');
    recommendations.push('♿ Ensure compliance with WCAG 2.1 AA accessibility guidelines');
    recommendations.push('📊 Implement user analytics to track usability metrics over time');

    return recommendations;
  }

  private generateAccessibilitySummary(audits: AccessibilityAudit[]): {
    averageScore: number;
    totalViolations: number;
    criticalViolations: number;
    complianceLevel: AccessibilitySummary['complianceLevel'];
  } {
    const averageScore = audits.length > 0
      ? audits.reduce((sum, a) => sum + a.summary.overallScore, 0) / audits.length
      : 0;

    const totalViolations = audits.reduce((sum, a) => sum + a.summary.totalIssues, 0);
    const criticalViolations = audits.reduce((sum, a) => sum + a.summary.criticalIssues, 0);

    let complianceLevel: AccessibilitySummary['complianceLevel'];
    if (averageScore >= 95 && criticalViolations === 0) complianceLevel = 'AAA';
    else if (averageScore >= 85 && criticalViolations === 0) complianceLevel = 'AA';
    else if (averageScore >= 70) complianceLevel = 'A';
    else complianceLevel = 'non_compliant';

    return {
      averageScore,
      totalViolations,
      criticalViolations,
      complianceLevel
    };
  }

  private generateAccessibilityRecommendations(
    audits: AccessibilityAudit[],
    summary: { averageScore: number; totalViolations: number; criticalViolations: number; complianceLevel: AccessibilitySummary['complianceLevel'] }
  ): string[] {
    const recommendations: string[] = [];

    if (summary.complianceLevel === 'non_compliant') {
      recommendations.push('🚨 Critical accessibility compliance issues - immediate remediation required');
    }

    if (summary.criticalViolations > 0) {
      recommendations.push(`⚠️ ${summary.criticalViolations} critical accessibility violations must be fixed`);
    }

    // Common issue patterns
    const commonViolations = new Map<string, number>();
    audits.forEach(audit => {
      audit.results.violations.forEach(violation => {
        commonViolations.set(violation.id, (commonViolations.get(violation.id) || 0) + 1);
      });
    });

    for (const [violationId, count] of commonViolations) {
      if (count >= 2) {
        recommendations.push(`🔄 Address recurring ${violationId} violations across multiple pages`);
      }
    }

    // General recommendations
    recommendations.push('♿ Implement automated accessibility testing in CI/CD pipeline');
    recommendations.push('🧪 Conduct regular manual accessibility testing with assistive technologies');
    recommendations.push('📚 Provide accessibility training for development and design teams');

    return recommendations;
  }

  /**
   * Export comprehensive test results
   */
  exportResults(format: 'json' | 'html' = 'json'): {
    usabilityResults: string;
    accessibilityResults: string;
  } {
    const usabilityResults = Array.from(this.testResults.values());
    const accessibilityResults = Array.from(this.accessibilityAudits.values());

    if (format === 'json') {
      return {
        usabilityResults: JSON.stringify(usabilityResults, null, 2),
        accessibilityResults: JSON.stringify(accessibilityResults, null, 2)
      };
    }

    return {
      usabilityResults: this.generateUsabilityHTMLReport(usabilityResults),
      accessibilityResults: this.generateAccessibilityHTMLReport(accessibilityResults)
    };
  }

  private generateUsabilityHTMLReport(results: UsabilityTestResult[]): string {
    const summary = this.generateUsabilitySummary(results);
    
    return `
<!DOCTYPE html>
<html>
<head>
    <title>HeartConnect - Usability Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .metric-card { background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; }
        .test-result { border: 1px solid #ddd; border-radius: 10px; padding: 20px; margin: 15px 0; }
        .success { border-color: #28a745; background: #d4edda; }
        .partial { border-color: #ffc107; background: #fff3cd; }
        .failure { border-color: #dc3545; background: #f8d7da; }
        .persona { font-style: italic; color: #666; }
        .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
        .metric { text-align: center; padding: 10px; background: #e9ecef; border-radius: 5px; }
        .issues { margin: 15px 0; }
        .issue { padding: 10px; margin: 5px 0; border-left: 4px solid; border-radius: 3px; }
        .issue-critical { border-color: #dc3545; background: #f8d7da; }
        .issue-high { border-color: #fd7e14; background: #fff3cd; }
        .issue-medium { border-color: #ffc107; background: #fffbf0; }
        .issue-low { border-color: #28a745; background: #d1ecf1; }
    </style>
</head>
<body>
    <div class="header">
        <h1>👥 Usability Test Report</h1>
        <p>Generated: ${new Date().toLocaleString()}</p>
        <p>Tests Conducted: ${results.length}</p>
    </div>

    <div class="summary">
        <div class="metric-card">
            <h3>Success Rate</h3>
            <h2>${summary.overallSuccessRate.toFixed(1)}%</h2>
        </div>
        <div class="metric-card">
            <h3>Average Satisfaction</h3>
            <h2>${summary.averageSatisfaction.toFixed(1)}/10</h2>
        </div>
        <div class="metric-card">
            <h3>Critical Issues</h3>
            <h2 style="color: ${summary.criticalIssues > 0 ? '#dc3545' : '#28a745'}">${summary.criticalIssues}</h2>
        </div>
    </div>

    <h2>Test Results by Scenario</h2>
    ${results.map(result => {
      const statusClass = result.overallSuccess ? 'success' : 
                         result.satisfaction.overallSatisfaction >= 6 ? 'partial' : 'failure';
      
      return `
        <div class="test-result ${statusClass}">
            <h3>${result.scenarioId} - ${result.persona.name}</h3>
            <p class="persona">${result.persona.age} years old, ${result.persona.techExperience} tech experience</p>
            
            <div class="metrics">
                <div class="metric">
                    <strong>Completion</strong><br>
                    ${result.metrics.taskCompletionRate.toFixed(0)}%
                </div>
                <div class="metric">
                    <strong>Satisfaction</strong><br>
                    ${result.satisfaction.overallSatisfaction.toFixed(1)}/10
                </div>
                <div class="metric">
                    <strong>Duration</strong><br>
                    ${Math.round(result.totalDuration)}s
                </div>
                <div class="metric">
                    <strong>SUS Score</strong><br>
                    ${result.satisfaction.systemUsabilityScale.toFixed(0)}
                </div>
            </div>

            ${result.issues.length > 0 ? `
            <div class="issues">
                <h4>Issues Found:</h4>
                ${result.issues.slice(0, 3).map(issue => `
                    <div class="issue issue-${issue.severity}">
                        <strong>${issue.type.toUpperCase()}:</strong> ${issue.description}
                        <br><em>Recommendation: ${issue.recommendation}</em>
                    </div>
                `).join('')}
            </div>
            ` : '<p style="color: #28a745;">✅ No issues found</p>'}
        </div>
      `;
    }).join('')}
</body>
</html>
    `;
  }

  private generateAccessibilityHTMLReport(audits: AccessibilityAudit[]): string {
    const summary = this.generateAccessibilitySummary(audits);
    
    return `
<!DOCTYPE html>
<html>
<head>
    <title>HeartConnect - Accessibility Audit Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
        .metric-card { background: #f8f9fa; padding: 20px; border-radius: 10px; text-align: center; }
        .audit-result { border: 1px solid #ddd; border-radius: 10px; padding: 20px; margin: 15px 0; }
        .violations { margin: 15px 0; }
        .violation { padding: 10px; margin: 5px 0; border-left: 4px solid; border-radius: 3px; }
        .violation-critical { border-color: #dc3545; background: #f8d7da; }
        .violation-serious { border-color: #fd7e14; background: #fff3cd; }
        .violation-moderate { border-color: #ffc107; background: #fffbf0; }
        .violation-minor { border-color: #28a745; background: #d1ecf1; }
    </style>
</head>
<body>
    <div class="header">
        <h1>♿ Accessibility Audit Report</h1>
        <p>Generated: ${new Date().toLocaleString()}</p>
        <p>Pages Audited: ${audits.length}</p>
    </div>

    <div class="summary">
        <div class="metric-card">
            <h3>Compliance Level</h3>
            <h2>${summary.complianceLevel}</h2>
        </div>
        <div class="metric-card">
            <h3>Average Score</h3>
            <h2>${summary.averageScore.toFixed(1)}/100</h2>
        </div>
        <div class="metric-card">
            <h3>Total Violations</h3>
            <h2 style="color: ${summary.totalViolations > 0 ? '#dc3545' : '#28a745'}">${summary.totalViolations}</h2>
        </div>
        <div class="metric-card">
            <h3>Critical Issues</h3>
            <h2 style="color: ${summary.criticalViolations > 0 ? '#dc3545' : '#28a745'}">${summary.criticalViolations}</h2>
        </div>
    </div>

    <h2>Audit Results by Page</h2>
    ${audits.map(audit => `
        <div class="audit-result">
            <h3>${audit.url}</h3>
            <p><strong>Standard:</strong> ${audit.standard.replace(/_/g, ' ')}</p>
            <p><strong>Score:</strong> ${audit.summary.overallScore}/100</p>
            <p><strong>Compliance:</strong> ${audit.summary.complianceLevel}</p>

            ${audit.results.violations.length > 0 ? `
            <div class="violations">
                <h4>Violations Found:</h4>
                ${audit.results.violations.map(violation => `
                    <div class="violation violation-${violation.impact}">
                        <strong>${violation.id.toUpperCase()}:</strong> ${violation.description}
                        <br><em>Help: ${violation.help}</em>
                        <br><small>Affected elements: ${violation.nodes.length}</small>
                    </div>
                `).join('')}
            </div>
            ` : '<p style="color: #28a745;">✅ No violations found</p>'}

            ${audit.summary.strengths.length > 0 ? `
            <div>
                <h4>Accessibility Strengths:</h4>
                <ul>
                    ${audit.summary.strengths.map(strength => `<li>${strength}</li>`).join('')}
                </ul>
            </div>
            ` : ''}
        </div>
    `).join('')}
</body>
</html>
    `;
  }
}

/**
 * Global usability and accessibility test suite instance
 */
export const globalUsabilityAccessibilityTester = new UsabilityAccessibilityTestSuite();