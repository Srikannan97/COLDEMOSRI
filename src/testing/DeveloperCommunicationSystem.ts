/**
 * Developer Communication System
 * Facilitates communication between test management and development teams
 */

import { BugReport, globalBugTracker } from './BugTracker';
import { TestExecutionContext } from './BugReporter';
import { TestSuiteResult, globalTestManagement } from './TestManagementIntegration';
import { EventEmitter } from 'events';

export interface DeveloperNotification {
  id: string;
  type: 'bug_assigned' | 'test_failure' | 'fix_verification' | 'performance_alert' | 'flaky_test' | 'coverage_drop';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  recipient: string;
  data: {
    bugId?: string;
    testName?: string;
    testFile?: string;
    executionId?: string;
    additionalInfo?: Record<string, any>;
  };
  channels: ('email' | 'slack' | 'teams' | 'github' | 'in_app')[];
  status: 'pending' | 'sent' | 'acknowledged' | 'resolved';
  createdAt: Date;
  sentAt?: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
}

export interface DeveloperTicket {
  id: string;
  title: string;
  description: string;
  type: 'bug_fix' | 'test_improvement' | 'performance_optimization' | 'flaky_test_fix' | 'coverage_improvement';
  status: 'open' | 'in_progress' | 'testing' | 'completed' | 'closed';
  assignee: string;
  reporter: string;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  labels: string[];
  linkedBugs: string[];
  linkedTests: string[];
  estimatedEffort: '1h' | '4h' | '1d' | '2d' | '1w' | '2w';
  actualEffort?: string;
  reproductionSteps: string[];
  acceptanceCriteria: string[];
  testingInstructions: string[];
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    dueDate?: Date;
    resolvedAt?: Date;
    milestoneId?: string;
    sprintId?: string;
  };
}

export interface FixVerificationRequest {
  id: string;
  ticketId: string;
  bugId: string;
  requestedBy: string;
  assignedTo: string;
  testCases: Array<{
    testName: string;
    testFile: string;
    expectedOutcome: 'pass' | 'fail' | 'skip';
    instructions: string;
  }>;
  verificationStatus: 'pending' | 'in_progress' | 'passed' | 'failed' | 'blocked';
  results?: Array<{
    testCase: string;
    actualOutcome: 'pass' | 'fail' | 'skip';
    notes: string;
    executedAt: Date;
  }>;
  createdAt: Date;
  completedAt?: Date;
}

export interface CommunicationTemplate {
  id: string;
  name: string;
  type: DeveloperNotification['type'];
  subject: string;
  body: string;
  variables: string[]; // Template variables like {bugId}, {testName}, etc.
  channels: DeveloperNotification['channels'];
  defaultPriority: DeveloperNotification['priority'];
}

export class DeveloperCommunicationSystem extends EventEmitter {
  private notifications: Map<string, DeveloperNotification> = new Map();
  private tickets: Map<string, DeveloperTicket> = new Map();
  private verificationRequests: Map<string, FixVerificationRequest> = new Map();
  private templates: Map<string, CommunicationTemplate> = new Map();
  private developerProfiles: Map<string, {
    name: string;
    email: string;
    skills: string[];
    currentLoad: number;
    availability: 'available' | 'busy' | 'away';
    preferredChannels: DeveloperNotification['channels'];
    timezone: string;
  }> = new Map();

  constructor() {
    super();
    this.initializeTemplates();
    this.setupEventHandlers();
    this.loadDeveloperProfiles();
  }

  /**
   * Initialize communication templates
   */
  private initializeTemplates() {
    const templates: CommunicationTemplate[] = [
      {
        id: 'bug_assigned',
        name: 'Bug Assignment Notification',
        type: 'bug_assigned',
        subject: '🐛 Bug Assigned: {bugTitle} ({bugId})',
        body: `
Hi {assigneeName},

A new bug has been assigned to you:

**Bug ID:** {bugId}
**Title:** {bugTitle}
**Severity:** {bugSeverity}
**Priority:** {bugPriority}
**Category:** {bugCategory}

**Description:**
{bugDescription}

**Test Information:**
- Test File: {testFile}
- Test Name: {testName}
- Failure Message: {failureMessage}

**Reproduction Steps:**
{reproductionSteps}

**Expected Behavior:** {expectedBehavior}
**Actual Behavior:** {actualBehavior}

**Evidence Available:**
- Screenshots: {screenshotCount}
- Console Logs: {logCount}
- Network Traces: {networkTraceCount}

Please review and update the bug status once you begin working on it.

**Links:**
- Bug Details: {bugLink}
- Test Execution Report: {testReportLink}

Best regards,
HeartConnect Test Management System
        `.trim(),
        variables: ['assigneeName', 'bugId', 'bugTitle', 'bugSeverity', 'bugPriority', 'bugCategory', 'bugDescription', 'testFile', 'testName', 'failureMessage', 'reproductionSteps', 'expectedBehavior', 'actualBehavior', 'screenshotCount', 'logCount', 'networkTraceCount', 'bugLink', 'testReportLink'],
        channels: ['email', 'slack'],
        defaultPriority: 'medium'
      },
      {
        id: 'test_failure',
        name: 'Test Failure Alert',
        type: 'test_failure',
        subject: '❌ Test Failure Alert: {testName}',
        body: `
**Test Failure Alert**

**Test:** {testName}
**File:** {testFile}
**Duration:** {testDuration}ms
**Error:** {errorMessage}

**Stack Trace:**
{stackTrace}

**Failure Analysis:**
- Pattern: {failurePattern}
- Common Cause: {commonCause}
- Suggested Fix: {suggestedFix}

**Related Issues:**
{relatedBugs}

This failure has been automatically analyzed and a bug report may be created if this is a recurring issue.

**Action Required:**
Please investigate this test failure and determine if it requires immediate attention.
        `.trim(),
        variables: ['testName', 'testFile', 'testDuration', 'errorMessage', 'stackTrace', 'failurePattern', 'commonCause', 'suggestedFix', 'relatedBugs'],
        channels: ['slack', 'in_app'],
        defaultPriority: 'medium'
      },
      {
        id: 'fix_verification',
        name: 'Fix Verification Request',
        type: 'fix_verification',
        subject: '✅ Fix Verification Requested: {bugId}',
        body: `
Hi {verifierName},

Please verify the fix for the following bug:

**Bug ID:** {bugId}
**Title:** {bugTitle}
**Fix Developer:** {fixDeveloper}
**Completion Date:** {completionDate}

**Verification Instructions:**
{verificationInstructions}

**Test Cases to Execute:**
{testCases}

**Expected Results:**
{expectedResults}

**Acceptance Criteria:**
{acceptanceCriteria}

Please execute the verification tests and report your findings.

**Verification Link:** {verificationLink}

Thank you,
HeartConnect Test Management System
        `.trim(),
        variables: ['verifierName', 'bugId', 'bugTitle', 'fixDeveloper', 'completionDate', 'verificationInstructions', 'testCases', 'expectedResults', 'acceptanceCriteria', 'verificationLink'],
        channels: ['email', 'slack'],
        defaultPriority: 'medium'
      },
      {
        id: 'performance_alert',
        name: 'Performance Degradation Alert',
        type: 'performance_alert',
        subject: '⚠️ Performance Alert: {testName} ({duration}ms)',
        body: `
**Performance Degradation Alert**

A test has exceeded the performance threshold:

**Test:** {testName}
**File:** {testFile}
**Execution Time:** {duration}ms
**Threshold:** {threshold}ms
**Degradation:** {degradation}ms ({percentage}%)

**Performance Trends:**
- Average Duration (7 days): {averageDuration}ms
- Maximum Duration (7 days): {maxDuration}ms
- Performance Trend: {trend}

**Potential Causes:**
{potentialCauses}

**Recommendations:**
{recommendations}

Please investigate this performance issue to prevent further degradation.
        `.trim(),
        variables: ['testName', 'testFile', 'duration', 'threshold', 'degradation', 'percentage', 'averageDuration', 'maxDuration', 'trend', 'potentialCauses', 'recommendations'],
        channels: ['email', 'slack'],
        defaultPriority: 'high'
      }
    ];

    templates.forEach(template => {
      this.templates.set(template.id, template);
    });

    console.log(`✅ Initialized ${templates.length} communication templates`);
  }

  /**
   * Setup event handlers
   */
  private setupEventHandlers() {
    // Listen to bug tracker events
    globalBugTracker.on('bugCreated', this.onBugCreated.bind(this));
    globalBugTracker.on('bugUpdated', this.onBugUpdated.bind(this));
    globalBugTracker.on('bugResolved', this.onBugResolved.bind(this));

    // Listen to test management events
    globalTestManagement.on('testFailed', this.onTestFailed.bind(this));

    console.log('✅ Developer communication event handlers set up');
  }

  /**
   * Load developer profiles
   */
  private loadDeveloperProfiles() {
    // In a real implementation, this would load from a database or configuration
    const developers = [
      {
        id: 'frontend-team',
        name: 'Frontend Team',
        email: 'frontend@heartconnect.app',
        skills: ['React', 'TypeScript', 'CSS', 'UI/UX'],
        currentLoad: 3,
        availability: 'available' as const,
        preferredChannels: ['slack', 'email'] as const,
        timezone: 'PST'
      },
      {
        id: 'backend-team',
        name: 'Backend Team',
        email: 'backend@heartconnect.app',
        skills: ['Node.js', 'Database', 'API', 'Authentication'],
        currentLoad: 5,
        availability: 'busy' as const,
        preferredChannels: ['email', 'slack'] as const,
        timezone: 'EST'
      },
      {
        id: 'security-team',
        name: 'Security Team',
        email: 'security@heartconnect.app',
        skills: ['Security', 'Penetration Testing', 'Encryption'],
        currentLoad: 2,
        availability: 'available' as const,
        preferredChannels: ['email', 'teams'] as const,
        timezone: 'PST'
      },
      {
        id: 'performance-team',
        name: 'Performance Team',
        email: 'performance@heartconnect.app',
        skills: ['Performance', 'Optimization', 'Monitoring'],
        currentLoad: 1,
        availability: 'available' as const,
        preferredChannels: ['slack', 'email'] as const,
        timezone: 'EST'
      }
    ];

    developers.forEach(dev => {
      this.developerProfiles.set(dev.id, dev);
    });

    console.log(`✅ Loaded ${developers.length} developer profiles`);
  }

  /**
   * Send notification to developer
   */
  async sendNotification(notification: Omit<DeveloperNotification, 'id' | 'status' | 'createdAt'>): Promise<DeveloperNotification> {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const fullNotification: DeveloperNotification = {
      ...notification,
      id,
      status: 'pending',
      createdAt: new Date()
    };

    this.notifications.set(id, fullNotification);

    // Send through configured channels
    await this.deliverNotification(fullNotification);

    this.emit('notificationSent', fullNotification);
    return fullNotification;
  }

  /**
   * Create developer ticket
   */
  async createTicket(ticketData: Omit<DeveloperTicket, 'id' | 'metadata'>): Promise<DeveloperTicket> {
    const id = `ticket_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const ticket: DeveloperTicket = {
      ...ticketData,
      id,
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date()
      }
    };

    this.tickets.set(id, ticket);

    // Send notification to assignee
    await this.sendTicketAssignmentNotification(ticket);

    this.emit('ticketCreated', ticket);
    return ticket;
  }

  /**
   * Update ticket status
   */
  async updateTicket(ticketId: string, updates: Partial<DeveloperTicket>): Promise<DeveloperTicket | null> {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) {
      throw new Error(`Ticket not found: ${ticketId}`);
    }

    const updatedTicket = {
      ...ticket,
      ...updates,
      metadata: {
        ...ticket.metadata,
        updatedAt: new Date(),
        ...(updates.status === 'completed' && !ticket.metadata.resolvedAt ? { resolvedAt: new Date() } : {})
      }
    };

    this.tickets.set(ticketId, updatedTicket);

    // Send status update notification
    if (updates.status && updates.status !== ticket.status) {
      await this.sendTicketStatusNotification(updatedTicket, ticket.status, updates.status);
    }

    this.emit('ticketUpdated', updatedTicket);
    return updatedTicket;
  }

  /**
   * Create fix verification request
   */
  async createFixVerificationRequest(request: Omit<FixVerificationRequest, 'id' | 'verificationStatus' | 'createdAt'>): Promise<FixVerificationRequest> {
    const id = `verify_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const verificationRequest: FixVerificationRequest = {
      ...request,
      id,
      verificationStatus: 'pending',
      createdAt: new Date()
    };

    this.verificationRequests.set(id, verificationRequest);

    // Send verification request notification
    await this.sendFixVerificationNotification(verificationRequest);

    this.emit('verificationRequestCreated', verificationRequest);
    return verificationRequest;
  }

  /**
   * Submit verification results
   */
  async submitVerificationResults(
    requestId: string,
    results: FixVerificationRequest['results'],
    status: FixVerificationRequest['verificationStatus']
  ): Promise<FixVerificationRequest | null> {
    const request = this.verificationRequests.get(requestId);
    if (!request) {
      throw new Error(`Verification request not found: ${requestId}`);
    }

    const updatedRequest = {
      ...request,
      results,
      verificationStatus: status,
      completedAt: new Date()
    };

    this.verificationRequests.set(requestId, updatedRequest);

    // Send verification completion notification
    await this.sendVerificationCompletionNotification(updatedRequest);

    this.emit('verificationCompleted', updatedRequest);
    return updatedRequest;
  }

  /**
   * Generate bug fix ticket from bug report
   */
  async generateBugFixTicket(bug: BugReport): Promise<DeveloperTicket> {
    const assignee = this.selectOptimalAssignee(bug);
    
    const ticket = await this.createTicket({
      title: `Fix Bug: ${bug.title}`,
      description: `
**Original Bug Report:** ${bug.id}

**Description:**
${bug.description}

**Category:** ${bug.category}
**Severity:** ${bug.severity}
**Priority:** ${bug.priority}

**Test Information:**
- Test File: ${bug.testData.testFile || 'N/A'}
- Test Name: ${bug.testData.testName || 'N/A'}
- Failure Message: ${bug.testData.failureMessage || 'N/A'}

**Environment:**
${JSON.stringify(bug.environment, null, 2)}
      `.trim(),
      type: 'bug_fix',
      status: 'open',
      assignee: assignee.id,
      reporter: 'automated-bug-system',
      priority: this.mapSeverityToPriority(bug.severity),
      labels: [bug.category.toLowerCase(), bug.severity.toLowerCase(), 'automated'],
      linkedBugs: [bug.id],
      linkedTests: bug.testData.testFile ? [bug.testData.testFile] : [],
      estimatedEffort: this.estimateFixEffort(bug),
      reproductionSteps: bug.reproductionSteps,
      acceptanceCriteria: [
        'Bug is fixed and root cause is addressed',
        'All related tests pass consistently',
        'No regression in other functionality',
        'Code review completed',
        'Fix is verified by QA team'
      ],
      testingInstructions: [
        `Execute test: ${bug.testData.testName || 'N/A'}`,
        `Verify test file: ${bug.testData.testFile || 'N/A'}`,
        'Run full test suite to check for regressions',
        'Perform manual testing of related functionality'
      ]
    });

    return ticket;
  }

  /**
   * Select optimal assignee for a bug
   */
  private selectOptimalAssignee(bug: BugReport): { id: string; name: string } {
    // Simple assignment logic based on bug category and team availability
    const categoryMapping: Record<string, string> = {
      'Security': 'security-team',
      'Performance': 'performance-team',
      'UI/UX': 'frontend-team',
      'Database': 'backend-team',
      'Authentication': 'backend-team',
      'Integration': 'backend-team',
      'Other': 'backend-team'
    };

    const teamId = categoryMapping[bug.category] || 'backend-team';
    const team = this.developerProfiles.get(teamId);
    
    return {
      id: teamId,
      name: team?.name || 'Backend Team'
    };
  }

  /**
   * Map severity to priority
   */
  private mapSeverityToPriority(severity: BugReport['severity']): DeveloperTicket['priority'] {
    const mapping: Record<BugReport['severity'], DeveloperTicket['priority']> = {
      'Critical': 'P1',
      'High': 'P2',
      'Medium': 'P3',
      'Low': 'P4'
    };
    
    return mapping[severity];
  }

  /**
   * Estimate fix effort based on bug characteristics
   */
  private estimateFixEffort(bug: BugReport): DeveloperTicket['estimatedEffort'] {
    // Simple estimation logic
    if (bug.severity === 'Critical') return '1d';
    if (bug.severity === 'High') return '4h';
    if (bug.category === 'Performance') return '2d';
    if (bug.category === 'Security') return '1d';
    
    return '4h'; // Default
  }

  /**
   * Deliver notification through channels
   */
  private async deliverNotification(notification: DeveloperNotification): Promise<void> {
    const recipient = this.developerProfiles.get(notification.recipient);
    const channels = recipient?.preferredChannels || notification.channels;

    for (const channel of channels) {
      try {
        await this.sendThroughChannel(channel, notification);
        console.log(`📤 Notification ${notification.id} sent via ${channel} to ${notification.recipient}`);
      } catch (error) {
        console.error(`❌ Failed to send notification via ${channel}:`, error);
      }
    }

    // Update notification status
    const updatedNotification = {
      ...notification,
      status: 'sent' as const,
      sentAt: new Date()
    };
    
    this.notifications.set(notification.id, updatedNotification);
  }

  /**
   * Send notification through specific channel
   */
  private async sendThroughChannel(channel: string, notification: DeveloperNotification): Promise<void> {
    switch (channel) {
      case 'email':
        await this.sendEmailNotification(notification);
        break;
      case 'slack':
        await this.sendSlackNotification(notification);
        break;
      case 'teams':
        await this.sendTeamsNotification(notification);
        break;
      case 'github':
        await this.sendGitHubNotification(notification);
        break;
      case 'in_app':
        await this.sendInAppNotification(notification);
        break;
      default:
        console.warn(`Unknown notification channel: ${channel}`);
    }
  }

  /**
   * Send email notification (placeholder)
   */
  private async sendEmailNotification(notification: DeveloperNotification): Promise<void> {
    const recipient = this.developerProfiles.get(notification.recipient);
    console.log(`📧 EMAIL to ${recipient?.email}: ${notification.title}`);
    console.log(notification.message);
  }

  /**
   * Send Slack notification (placeholder)
   */
  private async sendSlackNotification(notification: DeveloperNotification): Promise<void> {
    console.log(`💬 SLACK to ${notification.recipient}: ${notification.title}`);
    console.log(notification.message);
  }

  /**
   * Send Teams notification (placeholder)
   */
  private async sendTeamsNotification(notification: DeveloperNotification): Promise<void> {
    console.log(`👥 TEAMS to ${notification.recipient}: ${notification.title}`);
    console.log(notification.message);
  }

  /**
   * Send GitHub notification (placeholder)
   */
  private async sendGitHubNotification(notification: DeveloperNotification): Promise<void> {
    console.log(`🐙 GITHUB issue for ${notification.recipient}: ${notification.title}`);
    console.log(notification.message);
  }

  /**
   * Send in-app notification (placeholder)
   */
  private async sendInAppNotification(notification: DeveloperNotification): Promise<void> {
    console.log(`🔔 IN-APP to ${notification.recipient}: ${notification.title}`);
    console.log(notification.message);
  }

  /**
   * Send ticket assignment notification
   */
  private async sendTicketAssignmentNotification(ticket: DeveloperTicket): Promise<void> {
    await this.sendNotification({
      type: 'bug_assigned',
      title: `Ticket Assigned: ${ticket.title}`,
      message: `
You have been assigned a new ticket:

**Ticket ID:** ${ticket.id}
**Title:** ${ticket.title}
**Type:** ${ticket.type}
**Priority:** ${ticket.priority}
**Estimated Effort:** ${ticket.estimatedEffort}

**Description:**
${ticket.description}

**Linked Bugs:** ${ticket.linkedBugs.join(', ') || 'None'}
**Linked Tests:** ${ticket.linkedTests.join(', ') || 'None'}

Please review and start working on this ticket.
      `.trim(),
      priority: ticket.priority === 'P1' ? 'critical' : ticket.priority === 'P2' ? 'high' : 'medium',
      recipient: ticket.assignee,
      data: {
        bugId: ticket.linkedBugs[0],
        additionalInfo: { ticketId: ticket.id }
      },
      channels: ['email', 'slack']
    });
  }

  /**
   * Send ticket status update notification
   */
  private async sendTicketStatusNotification(
    ticket: DeveloperTicket,
    oldStatus: DeveloperTicket['status'],
    newStatus: DeveloperTicket['status']
  ): Promise<void> {
    const statusEmojis = {
      'open': '📋',
      'in_progress': '🔧',
      'testing': '🧪',
      'completed': '✅',
      'closed': '🔒'
    };

    await this.sendNotification({
      type: 'bug_assigned', // Reuse template
      title: `Ticket Status Updated: ${ticket.title}`,
      message: `
Ticket status has been updated:

**Ticket ID:** ${ticket.id}
**Title:** ${ticket.title}
**Status:** ${statusEmojis[oldStatus]} ${oldStatus} → ${statusEmojis[newStatus]} ${newStatus}
**Assignee:** ${ticket.assignee}

${newStatus === 'completed' ? '🎉 Great job completing this ticket!' : ''}
${newStatus === 'testing' ? '🧪 This ticket is now ready for testing.' : ''}
      `.trim(),
      priority: 'medium',
      recipient: ticket.assignee,
      data: {
        additionalInfo: { ticketId: ticket.id, oldStatus, newStatus }
      },
      channels: ['in_app', 'slack']
    });
  }

  /**
   * Send fix verification notification
   */
  private async sendFixVerificationNotification(request: FixVerificationRequest): Promise<void> {
    const template = this.templates.get('fix_verification');
    if (!template) return;

    const testCasesText = request.testCases.map(tc => 
      `- ${tc.testName} (${tc.testFile}): ${tc.expectedOutcome}`
    ).join('\n');

    await this.sendNotification({
      type: 'fix_verification',
      title: template.subject.replace('{bugId}', request.bugId),
      message: template.body
        .replace('{verifierName}', request.assignedTo)
        .replace('{bugId}', request.bugId)
        .replace('{bugTitle}', `Bug ${request.bugId}`)
        .replace('{fixDeveloper}', request.requestedBy)
        .replace('{completionDate}', new Date().toLocaleDateString())
        .replace('{testCases}', testCasesText)
        .replace('{verificationLink}', `#/verification/${request.id}`),
      priority: 'medium',
      recipient: request.assignedTo,
      data: {
        bugId: request.bugId,
        additionalInfo: { verificationId: request.id }
      },
      channels: ['email', 'slack']
    });
  }

  /**
   * Send verification completion notification
   */
  private async sendVerificationCompletionNotification(request: FixVerificationRequest): Promise<void> {
    const passed = request.verificationStatus === 'passed';
    
    await this.sendNotification({
      type: 'fix_verification',
      title: `Verification ${passed ? 'Passed' : 'Failed'}: ${request.bugId}`,
      message: `
Fix verification has been completed:

**Bug ID:** ${request.bugId}
**Verification Status:** ${request.verificationStatus === 'passed' ? '✅ PASSED' : '❌ FAILED'}
**Verifier:** ${request.assignedTo}
**Completion Date:** ${request.completedAt?.toLocaleDateString()}

${request.results ? 
  'Results:\n' + request.results.map(r => 
    `- ${r.testCase}: ${r.actualOutcome} (${r.notes})`
  ).join('\n') 
  : ''}

${passed ? 
  '🎉 The fix has been verified and can be deployed!' : 
  '🔄 Please review the verification results and make necessary adjustments.'}
      `.trim(),
      priority: passed ? 'medium' : 'high',
      recipient: request.requestedBy,
      data: {
        bugId: request.bugId,
        additionalInfo: { 
          verificationId: request.id,
          passed 
        }
      },
      channels: ['email', 'slack']
    });
  }

  /**
   * Event handlers
   */
  private async onBugCreated(bug: BugReport): Promise<void> {
    console.log(`🔗 Communication: Processing new bug - ${bug.id}`);
    
    // Generate and assign ticket
    await this.generateBugFixTicket(bug);
    
    // Send high-priority notification for critical bugs
    if (bug.severity === 'Critical') {
      const assignee = this.selectOptimalAssignee(bug);
      
      await this.sendNotification({
        type: 'bug_assigned',
        title: `🚨 CRITICAL BUG: ${bug.title}`,
        message: `
A critical bug has been detected and requires immediate attention:

**Bug ID:** ${bug.id}
**Severity:** ${bug.severity}
**Category:** ${bug.category}
**Test:** ${bug.testData.testName}

**Failure:** ${bug.testData.failureMessage}

This bug has been automatically assigned to ${assignee.name}.
Please prioritize this issue and begin investigation immediately.
        `.trim(),
        priority: 'critical',
        recipient: assignee.id,
        data: {
          bugId: bug.id,
          testName: bug.testData.testName,
          testFile: bug.testData.testFile
        },
        channels: ['email', 'slack', 'teams']
      });
    }
  }

  private async onBugUpdated(bug: BugReport): Promise<void> {
    console.log(`🔗 Communication: Bug updated - ${bug.id}`);
    
    // Send notification for significant status changes
    if (bug.status === 'In Progress') {
      // Bug work has started
    } else if (bug.status === 'Testing') {
      // Create verification request
      if (bug.assignee) {
        await this.createFixVerificationRequest({
          ticketId: `ticket_for_${bug.id}`,
          bugId: bug.id,
          requestedBy: bug.assignee,
          assignedTo: 'qa-team',
          testCases: [
            {
              testName: bug.testData.testName || 'Unknown test',
              testFile: bug.testData.testFile || 'Unknown file',
              expectedOutcome: 'pass',
              instructions: 'Execute the previously failing test and verify it now passes'
            }
          ]
        });
      }
    }
  }

  private async onBugResolved(bug: BugReport): Promise<void> {
    console.log(`🔗 Communication: Bug resolved - ${bug.id}`);
    
    // Send resolution notification
    if (bug.assignee) {
      await this.sendNotification({
        type: 'bug_assigned', // Reuse template
        title: `🎉 Bug Resolved: ${bug.title}`,
        message: `
Congratulations! The bug has been marked as resolved:

**Bug ID:** ${bug.id}
**Title:** ${bug.title}
**Resolution Time:** ${bug.metadata.resolvedAt ? 
          Math.round((bug.metadata.resolvedAt.getTime() - bug.metadata.createdAt.getTime()) / (1000 * 60 * 60)) + ' hours' : 
          'Unknown'
        }

Thank you for your work on resolving this issue!
        `.trim(),
        priority: 'low',
        recipient: bug.assignee,
        data: {
          bugId: bug.id
        },
        channels: ['in_app', 'slack']
      });
    }
  }

  private async onTestFailed(data: any): Promise<void> {
    console.log(`🔗 Communication: Processing test failure - ${data.context.testName}`);
    
    // Send immediate notification for test failures in critical areas
    const criticalTests = ['security', 'authentication', 'payment', 'data'];
    const isCritical = criticalTests.some(keyword => 
      data.context.testFile.toLowerCase().includes(keyword) ||
      data.context.testName.toLowerCase().includes(keyword)
    );

    if (isCritical) {
      const template = this.templates.get('test_failure');
      if (template) {
        await this.sendNotification({
          type: 'test_failure',
          title: template.subject.replace('{testName}', data.context.testName),
          message: template.body
            .replace('{testName}', data.context.testName)
            .replace('{testFile}', data.context.testFile)
            .replace('{testDuration}', (data.context.metadata.duration || 0).toString())
            .replace('{errorMessage}', data.error.message)
            .replace('{stackTrace}', data.error.stack || 'No stack trace available'),
          priority: 'high',
          recipient: 'backend-team', // Default assignment
          data: {
            testName: data.context.testName,
            testFile: data.context.testFile
          },
          channels: ['slack', 'email']
        });
      }
    }
  }

  /**
   * Get communication statistics
   */
  getStatistics() {
    const notifications = Array.from(this.notifications.values());
    const tickets = Array.from(this.tickets.values());
    const verificationRequests = Array.from(this.verificationRequests.values());

    return {
      notifications: {
        total: notifications.length,
        pending: notifications.filter(n => n.status === 'pending').length,
        sent: notifications.filter(n => n.status === 'sent').length,
        acknowledged: notifications.filter(n => n.status === 'acknowledged').length
      },
      tickets: {
        total: tickets.length,
        open: tickets.filter(t => ['open', 'in_progress'].includes(t.status)).length,
        completed: tickets.filter(t => t.status === 'completed').length,
        byPriority: {
          P1: tickets.filter(t => t.priority === 'P1').length,
          P2: tickets.filter(t => t.priority === 'P2').length,
          P3: tickets.filter(t => t.priority === 'P3').length,
          P4: tickets.filter(t => t.priority === 'P4').length
        }
      },
      verifications: {
        total: verificationRequests.length,
        pending: verificationRequests.filter(v => v.verificationStatus === 'pending').length,
        passed: verificationRequests.filter(v => v.verificationStatus === 'passed').length,
        failed: verificationRequests.filter(v => v.verificationStatus === 'failed').length
      },
      developers: this.developerProfiles.size,
      templates: this.templates.size
    };
  }

  /**
   * Get tickets by assignee
   */
  getTicketsByAssignee(assignee: string): DeveloperTicket[] {
    return Array.from(this.tickets.values()).filter(ticket => ticket.assignee === assignee);
  }

  /**
   * Get notifications by recipient
   */
  getNotificationsByRecipient(recipient: string): DeveloperNotification[] {
    return Array.from(this.notifications.values()).filter(notification => notification.recipient === recipient);
  }
}

// Global developer communication system instance
export const globalDeveloperCommunication = new DeveloperCommunicationSystem();