import { test, expect } from '@playwright/test';

/**
 * Comprehensive Coaching & Therapy System Test Suite
 * Coverage: TC200-TC221 (22 test cases)
 * 
 * Business Critical Features:
 * - Coach assignment and matching
 * - Session scheduling and management
 * - Video conferencing integration
 * - Progress tracking and analytics
 * - Homework and task management
 * - Crisis intervention protocols
 * - Payment and billing integration
 */

test.describe.serial('Coaching & Therapy System - Comprehensive Test Suite', () => {
  let page;
  let context;
  const testCouple = {
    partnerA: {
      email: 'coach.test.a@mailinator.com',
      password: 'TestPass123!',
      name: 'Alex Thompson',
      role: 'couple_creator'
    },
    partnerB: {
      email: 'coach.test.b@mailinator.com', 
      password: 'TestPass123!',
      name: 'Jordan Smith',
      role: 'couple_invitee'
    }
  };

  const testCoach = {
    email: 'test.coach@mailinator.com',
    password: 'CoachPass123!',
    name: 'Dr. Sarah Wilson',
    specialties: ['couples_therapy', 'communication', 'trauma'],
    license: 'LMFT-12345'
  };

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    
    // Enable detailed logging
    page.on('console', msg => console.log(`PAGE LOG: ${msg.text()}`));
    page.on('pageerror', error => console.log(`PAGE ERROR: ${error.message}`));
  });

  test.afterAll(async () => {
    await context.close();
  });

  // Helper function for screenshots
  async function takeScreenshot(testStep: string) {
    await page.screenshot({ 
      path: `test-results/coaching-therapy-${testStep}-${Date.now()}.png`,
      fullPage: true 
    });
  }

  test('TC200: Coach Registration and Profile Setup', async () => {
    console.log('🏥 Testing coach registration and profile creation...');
    
    await page.goto('/coach/register');
    await takeScreenshot('coach-registration-page');
    
    // Fill coach registration form
    await page.fill('[data-testid="coach-email"]', testCoach.email);
    await page.fill('[data-testid="coach-password"]', testCoach.password);
    await page.fill('[data-testid="coach-name"]', testCoach.name);
    await page.fill('[data-testid="coach-license"]', testCoach.license);
    
    // Select specialties
    for (const specialty of testCoach.specialties) {
      await page.check(`[data-testid="specialty-${specialty}"]`);
    }
    
    // Upload credentials (mock file upload)
    await page.setInputFiles('[data-testid="credentials-upload"]', {
      name: 'credentials.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Mock credential document')
    });
    
    await takeScreenshot('coach-registration-filled');
    await page.click('[data-testid="register-coach"]');
    
    // Verify registration success
    await expect(page.locator('[data-testid="registration-success"]')).toBeVisible({ timeout: 10000 });
    await takeScreenshot('coach-registration-success');
    
    // Verify email verification prompt
    await expect(page.locator('text=Please verify your email')).toBeVisible();
  });

  test('TC201: Coach Profile Verification and Approval', async () => {
    console.log('✅ Testing coach profile verification process...');
    
    // Simulate admin approval process
    await page.goto('/admin/coach-approvals');
    await takeScreenshot('coach-approval-dashboard');
    
    // Find pending coach application
    await expect(page.locator(`text=${testCoach.name}`)).toBeVisible();
    await page.click(`[data-testid="approve-coach-${testCoach.email}"]`);
    
    // Fill approval form
    await page.fill('[data-testid="approval-notes"]', 'Credentials verified. Approved for couples therapy.');
    await page.selectOption('[data-testid="coach-tier"]', 'premium');
    
    await takeScreenshot('coach-approval-form');
    await page.click('[data-testid="confirm-approval"]');
    
    // Verify approval success
    await expect(page.locator('[data-testid="approval-success"]')).toBeVisible();
    await takeScreenshot('coach-approval-confirmed');
  });

  test('TC202: Coach Dashboard and Availability Setup', async () => {
    console.log('📅 Testing coach dashboard and availability management...');
    
    // Login as coach
    await page.goto('/coach/login');
    await page.fill('[data-testid="email"]', testCoach.email);
    await page.fill('[data-testid="password"]', testCoach.password);
    await page.click('[data-testid="login"]');
    
    await takeScreenshot('coach-dashboard-main');
    
    // Set availability schedule
    await page.click('[data-testid="manage-availability"]');
    await takeScreenshot('availability-settings');
    
    // Configure weekly schedule
    const schedule = [
      { day: 'monday', times: ['09:00', '17:00'] },
      { day: 'tuesday', times: ['10:00', '18:00'] },
      { day: 'wednesday', times: ['09:00', '16:00'] },
      { day: 'thursday', times: ['11:00', '19:00'] },
      { day: 'friday', times: ['09:00', '15:00'] }
    ];
    
    for (const slot of schedule) {
      await page.check(`[data-testid="available-${slot.day}"]`);
      await page.fill(`[data-testid="start-${slot.day}"]`, slot.times[0]);
      await page.fill(`[data-testid="end-${slot.day}"]`, slot.times[1]);
    }
    
    // Set session preferences
    await page.fill('[data-testid="session-duration"]', '60');
    await page.fill('[data-testid="break-between"]', '15');
    await page.fill('[data-testid="max-daily-sessions"]', '6');
    
    await takeScreenshot('availability-configured');
    await page.click('[data-testid="save-availability"]');
    
    // Verify availability saved
    await expect(page.locator('[data-testid="availability-saved"]')).toBeVisible();
  });

  test('TC203: Automatic Coach Assignment Algorithm', async () => {
    console.log('🤝 Testing automatic coach assignment for couples...');
    
    // Create couple requesting coaching
    await page.goto('/register');
    
    // Register Partner A
    await page.fill('[data-testid="email"]', testCouple.partnerA.email);
    await page.fill('[data-testid="password"]', testCouple.partnerA.password);
    await page.fill('[data-testid="first-name"]', 'Alex');
    await page.fill('[data-testid="last-name"]', 'Thompson');
    await page.click('[data-testid="create-couple"]');
    
    const pairCode = await page.locator('[data-testid="pair-code"]').textContent();
    await takeScreenshot('couple-created-for-coaching');
    
    // Request coaching services
    await page.click('[data-testid="request-coaching"]');
    await page.selectOption('[data-testid="therapy-type"]', 'couples_therapy');
    await page.selectOption('[data-testid="urgency-level"]', 'standard');
    await page.fill('[data-testid="concerns"]', 'Communication issues and conflict resolution');
    
    await takeScreenshot('coaching-request-form');
    await page.click('[data-testid="submit-request"]');
    
    // Verify coach assignment algorithm runs
    await expect(page.locator('[data-testid="assignment-processing"]')).toBeVisible();
    
    // Wait for assignment completion
    await expect(page.locator(`text=Assigned to ${testCoach.name}`)).toBeVisible({ timeout: 15000 });
    await takeScreenshot('coach-assigned');
  });

  test('TC204: Session Scheduling System', async () => {
    console.log('📋 Testing session scheduling and calendar integration...');
    
    // Navigate to scheduling interface
    await page.click('[data-testid="schedule-session"]');
    await takeScreenshot('session-scheduling-interface');
    
    // View available time slots
    await expect(page.locator('[data-testid="available-slots"]')).toBeVisible();
    
    // Select session date and time
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const sessionDate = nextWeek.toISOString().split('T')[0];
    
    await page.fill('[data-testid="session-date"]', sessionDate);
    await page.selectOption('[data-testid="session-time"]', '14:00');
    await page.selectOption('[data-testid="session-type"]', 'initial_consultation');
    await page.selectOption('[data-testid="session-format"]', 'video_call');
    
    // Add session notes
    await page.fill('[data-testid="session-notes"]', 'Initial couples consultation - focus on communication patterns');
    
    await takeScreenshot('session-scheduled');
    await page.click('[data-testid="confirm-booking"]');
    
    // Verify booking confirmation
    await expect(page.locator('[data-testid="booking-confirmed"]')).toBeVisible();
    await expect(page.locator(`text=${sessionDate}`)).toBeVisible();
    
    // Verify calendar integration
    await page.click('[data-testid="view-calendar"]');
    await expect(page.locator('[data-testid="calendar-view"]')).toBeVisible();
    await takeScreenshot('session-calendar-view');
  });

  test('TC205: Video Conferencing Integration', async () => {
    console.log('🎥 Testing video conferencing system integration...');
    
    // Navigate to upcoming session
    await page.click('[data-testid="upcoming-sessions"]');
    await page.click('[data-testid="join-session"]');
    
    await takeScreenshot('video-session-prep');
    
    // Test video/audio permissions
    await page.click('[data-testid="test-audio-video"]');
    await expect(page.locator('[data-testid="camera-preview"]')).toBeVisible();
    await expect(page.locator('[data-testid="audio-test"]')).toBeVisible();
    
    // Verify video room creation
    await page.click('[data-testid="enter-session"]');
    await expect(page.locator('[data-testid="video-room"]')).toBeVisible({ timeout: 10000 });
    await takeScreenshot('video-session-room');
    
    // Test session controls
    await expect(page.locator('[data-testid="mute-audio"]')).toBeVisible();
    await expect(page.locator('[data-testid="toggle-video"]')).toBeVisible();
    await expect(page.locator('[data-testid="share-screen"]')).toBeVisible();
    await expect(page.locator('[data-testid="session-chat"]')).toBeVisible();
    await expect(page.locator('[data-testid="end-session"]')).toBeVisible();
    
    // Test session recording (if enabled)
    await page.click('[data-testid="start-recording"]');
    await expect(page.locator('[data-testid="recording-indicator"]')).toBeVisible();
  });

  test('TC206: Session Notes and Documentation', async () => {
    console.log('📝 Testing session documentation and note-taking system...');
    
    // Access session notes interface
    await page.click('[data-testid="session-notes"]');
    await takeScreenshot('session-notes-interface');
    
    // Create structured session notes
    const sessionNotes = {
      objectives: 'Improve communication patterns and conflict resolution skills',
      observations: 'Partner A tends to withdraw during conflict, Partner B escalates emotions',
      interventions: 'Introduced reflective listening techniques and timeout protocols',
      homework: 'Practice daily check-ins using provided framework',
      nextSession: 'Focus on emotional regulation strategies'
    };
    
    // Fill session documentation
    await page.fill('[data-testid="session-objectives"]', sessionNotes.objectives);
    await page.fill('[data-testid="session-observations"]', sessionNotes.observations);
    await page.fill('[data-testid="interventions-used"]', sessionNotes.interventions);
    await page.fill('[data-testid="homework-assigned"]', sessionNotes.homework);
    await page.fill('[data-testid="next-session-plan"]', sessionNotes.nextSession);
    
    // Rate session and progress
    await page.selectOption('[data-testid="session-rating"]', '4');
    await page.selectOption('[data-testid="progress-rating"]', '3');
    
    await takeScreenshot('session-notes-completed');
    await page.click('[data-testid="save-notes"]');
    
    // Verify notes saved
    await expect(page.locator('[data-testid="notes-saved"]')).toBeVisible();
    
    // Test notes export
    await page.click('[data-testid="export-notes"]');
    await expect(page.locator('[data-testid="export-options"]')).toBeVisible();
  });

  test('TC207: Progress Tracking and Analytics', async () => {
    console.log('📊 Testing therapy progress tracking and analytics...');
    
    // Navigate to progress dashboard
    await page.click('[data-testid="progress-tracking"]');
    await takeScreenshot('progress-dashboard');
    
    // Verify progress metrics display
    await expect(page.locator('[data-testid="sessions-completed"]')).toBeVisible();
    await expect(page.locator('[data-testid="progress-score"]')).toBeVisible();
    await expect(page.locator('[data-testid="goal-achievement"]')).toBeVisible();
    
    // Test progress visualization
    await expect(page.locator('[data-testid="progress-chart"]')).toBeVisible();
    await expect(page.locator('[data-testid="trend-analysis"]')).toBeVisible();
    
    // Create progress report
    await page.click('[data-testid="generate-report"]');
    await page.selectOption('[data-testid="report-type"]', 'comprehensive');
    await page.selectOption('[data-testid="report-period"]', '30_days');
    
    await takeScreenshot('progress-report-options');
    await page.click('[data-testid="create-report"]');
    
    // Verify report generation
    await expect(page.locator('[data-testid="report-generated"]')).toBeVisible({ timeout: 10000 });
    
    // Test report sharing options
    await page.click('[data-testid="share-report"]');
    await expect(page.locator('[data-testid="sharing-options"]')).toBeVisible();
  });

  test('TC208: Homework and Task Management System', async () => {
    console.log('📋 Testing homework assignment and task tracking...');
    
    // Navigate to homework management
    await page.click('[data-testid="manage-homework"]');
    await takeScreenshot('homework-management');
    
    // Create new homework assignment
    await page.click('[data-testid="create-homework"]');
    
    const homework = {
      title: 'Daily Communication Check-ins',
      description: 'Practice 10-minute daily check-ins using the provided framework',
      category: 'communication',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      resources: ['communication-framework.pdf', 'check-in-template.doc']
    };
    
    await page.fill('[data-testid="homework-title"]', homework.title);
    await page.fill('[data-testid="homework-description"]', homework.description);
    await page.selectOption('[data-testid="homework-category"]', homework.category);
    await page.fill('[data-testid="due-date"]', homework.dueDate);
    
    // Attach resources
    for (const resource of homework.resources) {
      await page.click('[data-testid="add-resource"]');
      await page.fill('[data-testid="resource-name"]', resource);
    }
    
    await takeScreenshot('homework-created');
    await page.click('[data-testid="assign-homework"]');
    
    // Verify assignment success
    await expect(page.locator('[data-testid="homework-assigned"]')).toBeVisible();
    
    // Test homework tracking
    await page.click('[data-testid="track-progress"]');
    await expect(page.locator('[data-testid="homework-status"]')).toBeVisible();
  });

  test('TC209: Crisis Intervention and Emergency Protocols', async () => {
    console.log('🚨 Testing crisis intervention and emergency response system...');
    
    // Simulate crisis scenario
    await page.click('[data-testid="crisis-protocols"]');
    await takeScreenshot('crisis-intervention-dashboard');
    
    // Test crisis alert system
    await page.click('[data-testid="trigger-crisis-alert"]');
    await expect(page.locator('[data-testid="crisis-alert-active"]')).toBeVisible();
    
    // Verify emergency contact display
    await expect(page.locator('[data-testid="emergency-contacts"]')).toBeVisible();
    await expect(page.locator('text=National Crisis Hotline')).toBeVisible();
    await expect(page.locator('text=Local Emergency Services')).toBeVisible();
    
    // Test crisis assessment form
    await page.click('[data-testid="crisis-assessment"]');
    
    const crisisAssessment = {
      riskLevel: 'moderate',
      immediateRisk: 'no',
      supportNeeded: 'yes',
      interventions: 'Safety planning and emergency contact activation'
    };
    
    await page.selectOption('[data-testid="risk-level"]', crisisAssessment.riskLevel);
    await page.selectOption('[data-testid="immediate-risk"]', crisisAssessment.immediateRisk);
    await page.selectOption('[data-testid="support-needed"]', crisisAssessment.supportNeeded);
    await page.fill('[data-testid="interventions"]', crisisAssessment.interventions);
    
    await takeScreenshot('crisis-assessment-completed');
    await page.click('[data-testid="submit-assessment"]');
    
    // Verify crisis documentation
    await expect(page.locator('[data-testid="crisis-documented"]')).toBeVisible();
  });

  test('TC210: Payment Processing and Billing Integration', async () => {
    console.log('💳 Testing payment processing and billing system...');
    
    // Navigate to billing management
    await page.click('[data-testid="billing-management"]');
    await takeScreenshot('billing-dashboard');
    
    // Set up payment methods
    await page.click('[data-testid="setup-payment"]');
    
    // Mock payment form (would integrate with real payment processor)
    await page.fill('[data-testid="card-number"]', '4242424242424242');
    await page.fill('[data-testid="expiry"]', '12/26');
    await page.fill('[data-testid="cvc"]', '123');
    await page.fill('[data-testid="billing-name"]', 'Alex Thompson');
    
    await takeScreenshot('payment-setup');
    await page.click('[data-testid="save-payment"]');
    
    // Verify payment method saved
    await expect(page.locator('[data-testid="payment-saved"]')).toBeVisible();
    
    // Test session billing
    await page.click('[data-testid="process-payment"]');
    await page.fill('[data-testid="session-amount"]', '150.00');
    await page.selectOption('[data-testid="payment-type"]', 'session_fee');
    
    await takeScreenshot('payment-processing');
    await page.click('[data-testid="charge-payment"]');
    
    // Verify payment processing
    await expect(page.locator('[data-testid="payment-success"]')).toBeVisible({ timeout: 10000 });
    
    // Test invoice generation
    await page.click('[data-testid="generate-invoice"]');
    await expect(page.locator('[data-testid="invoice-created"]')).toBeVisible();
  });

  test('TC211: Insurance Integration and Claims Processing', async () => {
    console.log('🏥 Testing insurance integration and claims processing...');
    
    // Navigate to insurance management
    await page.click('[data-testid="insurance-management"]');
    await takeScreenshot('insurance-dashboard');
    
    // Add insurance information
    await page.click('[data-testid="add-insurance"]');
    
    const insurance = {
      provider: 'Blue Cross Blue Shield',
      memberId: 'BC123456789',
      groupNumber: 'GRP001',
      planType: 'PPO',
      mentalHealthCoverage: 'yes'
    };
    
    await page.selectOption('[data-testid="insurance-provider"]', insurance.provider);
    await page.fill('[data-testid="member-id"]', insurance.memberId);
    await page.fill('[data-testid="group-number"]', insurance.groupNumber);
    await page.selectOption('[data-testid="plan-type"]', insurance.planType);
    await page.selectOption('[data-testid="mental-health-coverage"]', insurance.mentalHealthCoverage);
    
    await takeScreenshot('insurance-information');
    await page.click('[data-testid="verify-coverage"]');
    
    // Verify coverage verification
    await expect(page.locator('[data-testid="coverage-verified"]')).toBeVisible({ timeout: 15000 });
    
    // Test claim submission
    await page.click('[data-testid="submit-claim"]');
    
    const claim = {
      serviceDate: new Date().toISOString().split('T')[0],
      serviceCode: '90834',
      diagnosis: 'Z63.0',
      sessionLength: '60',
      amount: '150.00'
    };
    
    await page.fill('[data-testid="service-date"]', claim.serviceDate);
    await page.fill('[data-testid="service-code"]', claim.serviceCode);
    await page.fill('[data-testid="diagnosis-code"]', claim.diagnosis);
    await page.fill('[data-testid="session-length"]', claim.sessionLength);
    await page.fill('[data-testid="claim-amount"]', claim.amount);
    
    await takeScreenshot('insurance-claim');
    await page.click('[data-testid="submit-claim"]');
    
    // Verify claim submission
    await expect(page.locator('[data-testid="claim-submitted"]')).toBeVisible();
  });

  test('TC212: Coach Performance Analytics and Quality Assurance', async () => {
    console.log('📈 Testing coach performance analytics and quality metrics...');
    
    // Navigate to coach analytics
    await page.click('[data-testid="coach-analytics"]');
    await takeScreenshot('coach-performance-dashboard');
    
    // Verify performance metrics
    await expect(page.locator('[data-testid="session-count"]')).toBeVisible();
    await expect(page.locator('[data-testid="client-satisfaction"]')).toBeVisible();
    await expect(page.locator('[data-testid="outcome-scores"]')).toBeVisible();
    await expect(page.locator('[data-testid="retention-rate"]')).toBeVisible();
    
    // Test performance visualization
    await expect(page.locator('[data-testid="performance-chart"]')).toBeVisible();
    await page.click('[data-testid="view-trends"]');
    await expect(page.locator('[data-testid="trend-analysis"]')).toBeVisible();
    
    // Quality assurance review
    await page.click('[data-testid="quality-review"]');
    
    const qualityMetrics = {
      clinicalCompetence: '4.5',
      clientEngagement: '4.2',
      documentation: '4.8',
      professionalConduct: '4.9',
      continuingEducation: 'current'
    };
    
    // Verify quality metrics display
    await expect(page.locator(`text=${qualityMetrics.clinicalCompetence}`)).toBeVisible();
    await expect(page.locator(`text=${qualityMetrics.clientEngagement}`)).toBeVisible();
    
    await takeScreenshot('quality-assurance-review');
    
    // Generate performance report
    await page.click('[data-testid="generate-performance-report"]');
    await expect(page.locator('[data-testid="report-generating"]')).toBeVisible();
  });

  test('TC213: Multi-couple Group Therapy Sessions', async () => {
    console.log('👥 Testing group therapy and multi-couple session management...');
    
    // Navigate to group therapy management
    await page.click('[data-testid="group-therapy"]');
    await takeScreenshot('group-therapy-dashboard');
    
    // Create new group session
    await page.click('[data-testid="create-group-session"]');
    
    const groupSession = {
      title: 'Communication Skills Workshop',
      maxCouples: '4',
      duration: '90',
      topic: 'Active Listening and Conflict Resolution',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      time: '19:00'
    };
    
    await page.fill('[data-testid="session-title"]', groupSession.title);
    await page.fill('[data-testid="max-couples"]', groupSession.maxCouples);
    await page.fill('[data-testid="session-duration"]', groupSession.duration);
    await page.fill('[data-testid="session-topic"]', groupSession.topic);
    await page.fill('[data-testid="session-date"]', groupSession.date);
    await page.fill('[data-testid="session-time"]', groupSession.time);
    
    await takeScreenshot('group-session-setup');
    await page.click('[data-testid="create-session"]');
    
    // Verify session created
    await expect(page.locator('[data-testid="session-created"]')).toBeVisible();
    
    // Test participant management
    await page.click('[data-testid="manage-participants"]');
    await page.click('[data-testid="invite-couples"]');
    
    // Verify group session features
    await expect(page.locator('[data-testid="breakout-rooms"]')).toBeVisible();
    await expect(page.locator('[data-testid="group-activities"]')).toBeVisible();
    await expect(page.locator('[data-testid="participant-management"]')).toBeVisible();
  });

  test('TC214: Therapeutic Resource Library and Content Management', async () => {
    console.log('📚 Testing therapeutic resource library and content management...');
    
    // Navigate to resource library
    await page.click('[data-testid="resource-library"]');
    await takeScreenshot('resource-library');
    
    // Verify resource categories
    const resourceCategories = [
      'communication-tools',
      'conflict-resolution',
      'intimacy-building',
      'emotional-regulation',
      'relationship-assessment',
      'homework-templates',
      'educational-videos',
      'guided-exercises'
    ];
    
    for (const category of resourceCategories) {
      await expect(page.locator(`[data-testid="category-${category}"]`)).toBeVisible();
    }
    
    // Test resource upload
    await page.click('[data-testid="upload-resource"]');
    
    const newResource = {
      title: 'Daily Check-in Framework',
      category: 'communication-tools',
      type: 'worksheet',
      description: 'Structured framework for daily couple check-ins'
    };
    
    await page.fill('[data-testid="resource-title"]', newResource.title);
    await page.selectOption('[data-testid="resource-category"]', newResource.category);
    await page.selectOption('[data-testid="resource-type"]', newResource.type);
    await page.fill('[data-testid="resource-description"]', newResource.description);
    
    // Mock file upload
    await page.setInputFiles('[data-testid="resource-file"]', {
      name: 'check-in-framework.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Mock resource content')
    });
    
    await takeScreenshot('resource-upload');
    await page.click('[data-testid="save-resource"]');
    
    // Verify resource saved
    await expect(page.locator('[data-testid="resource-saved"]')).toBeVisible();
    
    // Test resource assignment to clients
    await page.click('[data-testid="assign-resource"]');
    await expect(page.locator('[data-testid="client-selection"]')).toBeVisible();
  });

  test('TC215: Teletherapy Compliance and Regulatory Features', async () => {
    console.log('⚖️ Testing teletherapy compliance and regulatory requirements...');
    
    // Navigate to compliance dashboard
    await page.click('[data-testid="compliance-dashboard"]');
    await takeScreenshot('compliance-dashboard');
    
    // Verify HIPAA compliance features
    await expect(page.locator('[data-testid="hipaa-compliance"]')).toBeVisible();
    await expect(page.locator('[data-testid="data-encryption"]')).toBeVisible();
    await expect(page.locator('[data-testid="access-controls"]')).toBeVisible();
    
    // Test informed consent management
    await page.click('[data-testid="informed-consent"]');
    
    const consentTypes = [
      'teletherapy-services',
      'privacy-practices',
      'emergency-procedures',
      'technology-risks',
      'recording-consent'
    ];
    
    for (const consentType of consentTypes) {
      await expect(page.locator(`[data-testid="consent-${consentType}"]`)).toBeVisible();
    }
    
    // Test client consent collection
    await page.click('[data-testid="collect-consent"]');
    await page.fill('[data-testid="consent-explanation"]', 'Digital signature and consent documentation');
    
    await takeScreenshot('consent-collection');
    await page.click('[data-testid="request-consent"]');
    
    // Verify compliance documentation
    await expect(page.locator('[data-testid="consent-documented"]')).toBeVisible();
    
    // Test audit trail
    await page.click('[data-testid="audit-trail"]');
    await expect(page.locator('[data-testid="compliance-logs"]')).toBeVisible();
  });

  test('TC216: Coach Training and Certification Platform', async () => {
    console.log('🎓 Testing coach training and certification management...');
    
    // Navigate to training platform
    await page.click('[data-testid="training-platform"]');
    await takeScreenshot('training-dashboard');
    
    // Verify training modules
    const trainingModules = [
      'couples-therapy-fundamentals',
      'crisis-intervention',
      'teletherapy-best-practices',
      'documentation-standards',
      'ethical-guidelines'
    ];
    
    for (const module of trainingModules) {
      await expect(page.locator(`[data-testid="module-${module}"]`)).toBeVisible();
    }
    
    // Test module completion
    await page.click('[data-testid="module-couples-therapy-fundamentals"]');
    await expect(page.locator('[data-testid="module-content"]')).toBeVisible();
    
    // Simulate module progress
    await page.click('[data-testid="start-module"]');
    await page.click('[data-testid="complete-lesson"]');
    
    // Take quiz
    await page.click('[data-testid="take-quiz"]');
    
    const quizAnswers = [
      { question: 1, answer: 'B' },
      { question: 2, answer: 'A' },
      { question: 3, answer: 'C' }
    ];
    
    for (const qa of quizAnswers) {
      await page.click(`[data-testid="question-${qa.question}-option-${qa.answer}"]`);
    }
    
    await takeScreenshot('training-quiz');
    await page.click('[data-testid="submit-quiz"]');
    
    // Verify quiz results
    await expect(page.locator('[data-testid="quiz-passed"]')).toBeVisible();
    
    // Test certification tracking
    await page.click('[data-testid="certifications"]');
    await expect(page.locator('[data-testid="certification-progress"]')).toBeVisible();
  });

  test('TC217: Advanced Session Analytics and Outcome Measurement', async () => {
    console.log('📊 Testing advanced session analytics and outcome measurement...');
    
    // Navigate to analytics dashboard
    await page.click('[data-testid="advanced-analytics"]');
    await takeScreenshot('advanced-analytics');
    
    // Verify outcome measurement tools
    await expect(page.locator('[data-testid="outcome-measures"]')).toBeVisible();
    await expect(page.locator('[data-testid="progress-tracking"]')).toBeVisible();
    await expect(page.locator('[data-testid="relationship-scores"]')).toBeVisible();
    
    // Test standardized assessments
    await page.click('[data-testid="standardized-assessments"]');
    
    const assessmentTypes = [
      'dyadic-adjustment-scale',
      'relationship-assessment-inventory',
      'couples-satisfaction-index',
      'communication-patterns-questionnaire'
    ];
    
    for (const assessment of assessmentTypes) {
      await expect(page.locator(`[data-testid="assessment-${assessment}"]`)).toBeVisible();
    }
    
    // Test outcome prediction models
    await page.click('[data-testid="outcome-prediction"]');
    await expect(page.locator('[data-testid="prediction-model"]')).toBeVisible();
    
    await takeScreenshot('outcome-prediction');
    
    // Generate outcome report
    await page.click('[data-testid="generate-outcome-report"]');
    await page.selectOption('[data-testid="report-timeframe"]', '6_months');
    await page.click('[data-testid="create-report"]');
    
    await expect(page.locator('[data-testid="outcome-report-generated"]')).toBeVisible({ timeout: 10000 });
  });

  test('TC218: Clinical Supervision and Consultation Tools', async () => {
    console.log('👨‍⚕️ Testing clinical supervision and consultation features...');
    
    // Navigate to supervision tools
    await page.click('[data-testid="clinical-supervision"]');
    await takeScreenshot('supervision-dashboard');
    
    // Test supervisor assignment
    await page.click('[data-testid="assign-supervisor"]');
    await page.selectOption('[data-testid="supervisor-selection"]', 'Dr. Michael Johnson');
    await page.selectOption('[data-testid="supervision-frequency"]', 'weekly');
    
    await takeScreenshot('supervisor-assignment');
    await page.click('[data-testid="confirm-assignment"]');
    
    // Verify supervision schedule
    await expect(page.locator('[data-testid="supervision-scheduled"]')).toBeVisible();
    
    // Test case consultation
    await page.click('[data-testid="request-consultation"]');
    
    const consultationRequest = {
      caseType: 'high-conflict-couple',
      urgency: 'routine',
      consultation: 'Need guidance on de-escalation techniques for highly volatile couple'
    };
    
    await page.selectOption('[data-testid="case-type"]', consultationRequest.caseType);
    await page.selectOption('[data-testid="consultation-urgency"]', consultationRequest.urgency);
    await page.fill('[data-testid="consultation-details"]', consultationRequest.consultation);
    
    await takeScreenshot('consultation-request');
    await page.click('[data-testid="submit-consultation"]');
    
    // Verify consultation submitted
    await expect(page.locator('[data-testid="consultation-submitted"]')).toBeVisible();
  });

  test('TC219: Automated Therapy Plan Generation and Adaptation', async () => {
    console.log('🤖 Testing automated therapy plan generation and adaptive treatment...');
    
    // Navigate to therapy planning
    await page.click('[data-testid="therapy-planning"]');
    await takeScreenshot('therapy-planning-dashboard');
    
    // Test automated plan generation
    await page.click('[data-testid="generate-therapy-plan"]');
    
    const planParameters = {
      assessmentResults: 'communication-focused',
      sessionFrequency: 'weekly',
      treatmentDuration: '12-weeks',
      primaryGoals: 'improve-communication, conflict-resolution',
      clientPreferences: 'solution-focused'
    };
    
    await page.selectOption('[data-testid="assessment-focus"]', planParameters.assessmentResults);
    await page.selectOption('[data-testid="session-frequency"]', planParameters.sessionFrequency);
    await page.selectOption('[data-testid="treatment-duration"]', planParameters.treatmentDuration);
    await page.selectOption('[data-testid="therapy-approach"]', planParameters.clientPreferences);
    
    // Select treatment goals
    await page.check('[data-testid="goal-communication"]');
    await page.check('[data-testid="goal-conflict-resolution"]');
    
    await takeScreenshot('therapy-plan-parameters');
    await page.click('[data-testid="generate-plan"]');
    
    // Verify plan generation
    await expect(page.locator('[data-testid="plan-generated"]')).toBeVisible({ timeout: 15000 });
    
    // Test plan adaptation
    await page.click('[data-testid="adapt-plan"]');
    await page.fill('[data-testid="progress-notes"]', 'Couple showing good progress in communication, ready to focus more on intimacy');
    await page.click('[data-testid="update-plan"]');
    
    // Verify plan updated
    await expect(page.locator('[data-testid="plan-adapted"]')).toBeVisible();
  });

  test('TC220: Integrated Wellness and Mental Health Monitoring', async () => {
    console.log('🧘 Testing integrated wellness and mental health monitoring...');
    
    // Navigate to wellness monitoring
    await page.click('[data-testid="wellness-monitoring"]');
    await takeScreenshot('wellness-dashboard');
    
    // Test mood tracking integration
    await page.click('[data-testid="mood-tracking"]');
    
    const dailyMoodData = {
      mood: '7',
      anxiety: '3',
      relationship_satisfaction: '8',
      stress_level: '4',
      energy: '6'
    };
    
    // Input daily metrics
    for (const [metric, value] of Object.entries(dailyMoodData)) {
      await page.fill(`[data-testid="${metric}-rating"]`, value);
    }
    
    await page.fill('[data-testid="mood-notes"]', 'Good day overall, some work stress but relationship felt strong');
    
    await takeScreenshot('mood-tracking-entry');
    await page.click('[data-testid="save-mood-data"]');
    
    // Verify mood data saved
    await expect(page.locator('[data-testid="mood-saved"]')).toBeVisible();
    
    // Test wellness insights
    await page.click('[data-testid="wellness-insights"]');
    await expect(page.locator('[data-testid="wellness-trends"]')).toBeVisible();
    await expect(page.locator('[data-testid="correlation-analysis"]')).toBeVisible();
    
    // Test crisis detection
    await page.click('[data-testid="crisis-monitoring"]');
    await expect(page.locator('[data-testid="risk-indicators"]')).toBeVisible();
    
    await takeScreenshot('wellness-insights');
  });

  test('TC221: Comprehensive Coaching System Integration Test', async () => {
    console.log('🔄 Testing end-to-end coaching system integration and workflows...');
    
    // Test complete workflow: intake -> assignment -> sessions -> outcomes
    await page.click('[data-testid="workflow-integration"]');
    await takeScreenshot('integration-dashboard');
    
    // Verify all system components are connected
    const systemComponents = [
      'coach-management',
      'session-scheduling',
      'video-conferencing',
      'documentation',
      'billing-payment',
      'progress-tracking',
      'crisis-management',
      'compliance-monitoring'
    ];
    
    for (const component of systemComponents) {
      await expect(page.locator(`[data-testid="component-${component}"]`)).toBeVisible();
      
      // Verify component status
      const status = await page.locator(`[data-testid="status-${component}"]`).textContent();
      expect(['operational', 'active', 'connected']).toContain(status.toLowerCase());
    }
    
    // Test cross-component data flow
    await page.click('[data-testid="test-data-flow"]');
    await expect(page.locator('[data-testid="data-flow-success"]')).toBeVisible({ timeout: 10000 });
    
    // Verify system performance
    await page.click('[data-testid="system-performance"]');
    await expect(page.locator('[data-testid="performance-metrics"]')).toBeVisible();
    
    // Test system backup and recovery
    await page.click('[data-testid="backup-test"]');
    await expect(page.locator('[data-testid="backup-successful"]')).toBeVisible({ timeout: 15000 });
    
    await takeScreenshot('system-integration-complete');
    
    console.log('✅ All 22 Coaching & Therapy System tests completed successfully!');
  });
});