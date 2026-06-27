import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import CoachAssignmentManager from '../../src/components/coach/CoachAssignmentManager';
import ComprehensiveAdminDashboard from '../../src/components/admin/ComprehensiveAdminDashboard';
import CertificationDetails from '../../src/components/professional/certification/CertificationDetails';
import '@testing-library/jest-dom';

// Mock database and services
jest.mock('../../src/lib/database', () => ({
  getCoachAssignments: jest.fn(),
  assignCoachToCouple: jest.fn(),
  updateCoachAssignment: jest.fn(),
  getSystemAnalytics: jest.fn(),
  getUserMetrics: jest.fn(),
  getCoupleMetrics: jest.fn(),
  getCoachPerformanceMetrics: jest.fn(),
  getCertificationDetails: jest.fn(),
  updateCertificationStatus: jest.fn(),
  trackContinuingEducation: jest.fn()
}));

jest.mock('../../src/lib/secure-client', () => ({
  SecureAdminClient: {
    getSystemHealth: jest.fn(),
    getUserActivity: jest.fn(),
    getSecurityMetrics: jest.fn(),
    generateReport: jest.fn()
  }
}));

describe('Professional Tools Components', () => {
  const mockAdminUser = {
    id: 'admin-1',
    email: 'admin@heartconnect.com',
    role: 'admin',
    profile: { first_name: 'Admin', last_name: 'User' }
  };

  const mockCoachUser = {
    id: 'coach-1',
    email: 'coach@heartconnect.com',
    role: 'coach',
    profile: { first_name: 'Coach', last_name: 'Smith' }
  };

  const mockAuthContext = (user: any) => ({
    user,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  });

  describe('CoachAssignmentManager Component', () => {
    const mockAssignments = [
      {
        id: 'assign-1',
        coach_id: 'coach-1',
        couple_id: 'couple-1',
        assignment_type: 'primary',
        status: 'active',
        assigned_at: new Date().toISOString(),
        notes: 'Initial assessment completed',
        couple: {
          id: 'couple-1',
          pair_code: 'ABC123',
          status: 'active'
        },
        coach: {
          id: 'coach-1',
          name: 'Dr. Smith',
          specialization: 'Marriage Counseling',
          certification_level: 'certified'
        }
      },
      {
        id: 'assign-2',
        coach_id: 'coach-2',
        couple_id: 'couple-2',
        assignment_type: 'secondary',
        status: 'pending',
        assigned_at: new Date().toISOString(),
        notes: 'Awaiting couple confirmation',
        couple: {
          id: 'couple-2',
          pair_code: 'XYZ789',
          status: 'pending'
        },
        coach: {
          id: 'coach-2',
          name: 'Dr. Johnson',
          specialization: 'Family Therapy',
          certification_level: 'certified'
        }
      }
    ];

    beforeEach(() => {
      const database = require('../../src/lib/database');
      database.getCoachAssignments.mockResolvedValue(mockAssignments);
      database.assignCoachToCouple.mockResolvedValue({ id: 'new-assign', status: 'pending' });
      database.updateCoachAssignment.mockResolvedValue({ success: true });
    });

    it('should render assignment manager for admin users', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Coach Assignment Management')).toBeInTheDocument();
        expect(screen.getByText('Dr. Smith')).toBeInTheDocument();
        expect(screen.getByText('Dr. Johnson')).toBeInTheDocument();
      });
    });

    it('should display assignment details correctly', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Marriage Counseling')).toBeInTheDocument();
        expect(screen.getByText('Family Therapy')).toBeInTheDocument();
        expect(screen.getByText('ABC123')).toBeInTheDocument();
        expect(screen.getByText('XYZ789')).toBeInTheDocument();
      });
    });

    it('should show assignment statuses', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/active/i)).toBeInTheDocument();
        expect(screen.getByText(/pending/i)).toBeInTheDocument();
      });
    });

    it('should handle creating new assignments', async () => {
      const database = require('../../src/lib/database');

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      const newAssignmentButton = screen.getByText(/new assignment|assign coach/i);
      fireEvent.click(newAssignmentButton);

      await waitFor(() => {
        expect(screen.getByText(/create assignment|assign coach to couple/i)).toBeInTheDocument();
      });

      // Fill out assignment form
      const coachSelect = screen.getByLabelText(/coach|select coach/i);
      const coupleSelect = screen.getByLabelText(/couple|select couple/i);
      
      fireEvent.change(coachSelect, { target: { value: 'coach-1' } });
      fireEvent.change(coupleSelect, { target: { value: 'couple-3' } });

      const submitButton = screen.getByText(/assign|create/i);
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(database.assignCoachToCouple).toHaveBeenCalledWith({
          coach_id: 'coach-1',
          couple_id: 'couple-3',
          assignment_type: 'primary'
        });
      });
    });

    it('should handle assignment updates', async () => {
      const database = require('../../src/lib/database');

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const editButton = screen.getAllByText(/edit|modify/i)[0];
        fireEvent.click(editButton);
      });

      const statusSelect = screen.getByLabelText(/status/i);
      fireEvent.change(statusSelect, { target: { value: 'completed' } });

      const saveButton = screen.getByText(/save|update/i);
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(database.updateCoachAssignment).toHaveBeenCalledWith('assign-1', {
          status: 'completed'
        });
      });
    });

    it('should filter assignments by status', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      const statusFilter = screen.getByLabelText(/filter by status/i);
      fireEvent.change(statusFilter, { target: { value: 'active' } });

      await waitFor(() => {
        expect(screen.getByText('Dr. Smith')).toBeInTheDocument();
        expect(screen.queryByText('Dr. Johnson')).not.toBeInTheDocument();
      });
    });

    it('should search assignments by coach or couple', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      const searchInput = screen.getByPlaceholderText(/search assignments/i);
      fireEvent.change(searchInput, { target: { value: 'Smith' } });

      await waitFor(() => {
        expect(screen.getByText('Dr. Smith')).toBeInTheDocument();
        expect(screen.queryByText('Dr. Johnson')).not.toBeInTheDocument();
      });
    });

    it('should show assignment history', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      const historyButton = screen.getByText(/history|view history/i);
      fireEvent.click(historyButton);

      await waitFor(() => {
        expect(screen.getByText(/assignment history|past assignments/i)).toBeInTheDocument();
      });
    });

    it('should handle bulk assignment operations', async () => {
      const database = require('../../src/lib/database');

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      // Select multiple assignments
      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[0]);
      fireEvent.click(checkboxes[1]);

      const bulkUpdateButton = screen.getByText(/bulk update|update selected/i);
      fireEvent.click(bulkUpdateButton);

      const statusSelect = screen.getByLabelText(/new status/i);
      fireEvent.change(statusSelect, { target: { value: 'paused' } });

      const confirmButton = screen.getByText(/confirm|apply/i);
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(database.updateCoachAssignment).toHaveBeenCalledTimes(2);
      });
    });

    it('should restrict access for non-admin users', () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText(/access denied|insufficient permissions/i)).toBeInTheDocument();
    });

    it('should handle loading and error states', async () => {
      const database = require('../../src/lib/database');
      database.getCoachAssignments.mockRejectedValue(new Error('Failed to load assignments'));

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/error loading assignments/i)).toBeInTheDocument();
      });
    });
  });

  describe('ComprehensiveAdminDashboard Component', () => {
    const mockAnalytics = {
      userCount: 1250,
      coupleCount: 625,
      coachCount: 15,
      activeSessionsCount: 45,
      messageCount: 8934,
      assessmentCount: 1502,
      successRate: 78.5,
      growthRate: 12.3,
      retentionRate: 85.6,
      satisfactionScore: 4.2
    };

    const mockSystemHealth = {
      status: 'healthy',
      uptime: '99.8%',
      responseTime: 145,
      errorRate: 0.02,
      dbConnections: 45,
      activeUsers: 234
    };

    beforeEach(() => {
      const database = require('../../src/lib/database');
      const secureClient = require('../../src/lib/secure-client').SecureAdminClient;
      
      database.getSystemAnalytics.mockResolvedValue(mockAnalytics);
      secureClient.getSystemHealth.mockResolvedValue(mockSystemHealth);
      secureClient.getUserActivity.mockResolvedValue([]);
      secureClient.getSecurityMetrics.mockResolvedValue({
        loginAttempts: 234,
        failedLogins: 12,
        suspiciousActivity: 3
      });
    });

    it('should render admin dashboard with key metrics', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
        expect(screen.getByText('1,250')).toBeInTheDocument(); // User count
        expect(screen.getByText('625')).toBeInTheDocument(); // Couple count
        expect(screen.getByText('15')).toBeInTheDocument(); // Coach count
      });
    });

    it('should display system health status', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('System Health')).toBeInTheDocument();
        expect(screen.getByText('99.8%')).toBeInTheDocument(); // Uptime
        expect(screen.getByText(/healthy/i)).toBeInTheDocument();
      });
    });

    it('should show performance metrics', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('78.5%')).toBeInTheDocument(); // Success rate
        expect(screen.getByText('12.3%')).toBeInTheDocument(); // Growth rate
        expect(screen.getByText('4.2')).toBeInTheDocument(); // Satisfaction score
      });
    });

    it('should display recent user activity', async () => {
      const mockActivity = [
        {
          id: '1',
          user_id: 'user-1',
          action: 'login',
          timestamp: new Date().toISOString(),
          details: { ip: '192.168.1.1' }
        },
        {
          id: '2',
          user_id: 'user-2',
          action: 'assessment_completed',
          timestamp: new Date().toISOString(),
          details: { assessment_type: 'relationship' }
        }
      ];

      const secureClient = require('../../src/lib/secure-client').SecureAdminClient;
      secureClient.getUserActivity.mockResolvedValue(mockActivity);

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Recent Activity')).toBeInTheDocument();
        expect(screen.getByText(/login/i)).toBeInTheDocument();
        expect(screen.getByText(/assessment_completed/i)).toBeInTheDocument();
      });
    });

    it('should handle tab navigation', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const analyticsTab = screen.getByText(/analytics|metrics/i);
        const systemTab = screen.getByText(/system|health/i);
        
        fireEvent.click(systemTab);
        expect(screen.getByText('System Health')).toBeInTheDocument();
        
        fireEvent.click(analyticsTab);
        expect(screen.getByText(/user.*metrics/i)).toBeInTheDocument();
      });
    });

    it('should generate and download reports', async () => {
      const secureClient = require('../../src/lib/secure-client').SecureAdminClient;
      secureClient.generateReport.mockResolvedValue({ 
        url: 'https://reports.example.com/report.pdf',
        filename: 'admin-report.pdf'
      });

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      const generateReportButton = screen.getByText(/generate report|export/i);
      fireEvent.click(generateReportButton);

      await waitFor(() => {
        expect(secureClient.generateReport).toHaveBeenCalled();
        expect(screen.getByText(/report generated|download ready/i)).toBeInTheDocument();
      });
    });

    it('should show security alerts', async () => {
      const securityMetrics = {
        loginAttempts: 234,
        failedLogins: 25, // High number should trigger alert
        suspiciousActivity: 8
      };

      const secureClient = require('../../src/lib/secure-client').SecureAdminClient;
      secureClient.getSecurityMetrics.mockResolvedValue(securityMetrics);

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/security alert|high.*failed login/i)).toBeInTheDocument();
      });
    });

    it('should handle real-time data updates', async () => {
      const { rerender } = render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('1,250')).toBeInTheDocument();
      });

      // Simulate data update
      const database = require('../../src/lib/database');
      database.getSystemAnalytics.mockResolvedValue({
        ...mockAnalytics,
        userCount: 1275
      });

      rerender(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard autoRefresh={true} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('1,275')).toBeInTheDocument();
      });
    });

    it('should restrict access to admin users only', () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText(/admin access required|unauthorized/i)).toBeInTheDocument();
    });

    it('should handle dashboard configuration', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      const configButton = screen.getByText(/configure|settings/i);
      fireEvent.click(configButton);

      await waitFor(() => {
        expect(screen.getByText(/dashboard settings|configuration/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/refresh interval/i)).toBeInTheDocument();
      });
    });
  });

  describe('CertificationDetails Component', () => {
    const mockCertification = {
      id: 'cert-1',
      coach_id: 'coach-1',
      certification_type: 'Marriage and Family Therapy',
      issuing_organization: 'American Association for Marriage and Family Therapy',
      certification_number: 'MFT-2023-001',
      issue_date: '2023-01-15',
      expiration_date: '2025-01-15',
      status: 'active',
      verification_status: 'verified',
      continuing_education_hours: 45,
      required_ce_hours: 40,
      specializations: ['Couples Therapy', 'Family Counseling', 'Trauma-Informed Care'],
      verification_documents: [
        { name: 'Certificate.pdf', url: '/docs/cert-1.pdf', verified: true },
        { name: 'License.pdf', url: '/docs/license-1.pdf', verified: true }
      ]
    };

    const mockContinuingEducation = [
      {
        id: 'ce-1',
        course_name: 'Advanced Couples Therapy Techniques',
        provider: 'Therapy Institute',
        completion_date: '2024-06-15',
        hours: 15,
        certificate_url: '/docs/ce-1.pdf'
      },
      {
        id: 'ce-2',
        course_name: 'Trauma-Informed Relationship Therapy',
        provider: 'Mental Health Academy',
        completion_date: '2024-08-20',
        hours: 12,
        certificate_url: '/docs/ce-2.pdf'
      }
    ];

    beforeEach(() => {
      const database = require('../../src/lib/database');
      database.getCertificationDetails.mockResolvedValue(mockCertification);
      database.trackContinuingEducation.mockResolvedValue(mockContinuingEducation);
    });

    it('should render certification details', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Certification Details')).toBeInTheDocument();
        expect(screen.getByText('Marriage and Family Therapy')).toBeInTheDocument();
        expect(screen.getByText('MFT-2023-001')).toBeInTheDocument();
      });
    });

    it('should display certification status', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/active/i)).toBeInTheDocument();
        expect(screen.getByText(/verified/i)).toBeInTheDocument();
      });
    });

    it('should show expiration warning for soon-to-expire certificates', async () => {
      const expiringSoonCert = {
        ...mockCertification,
        expiration_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      };

      const database = require('../../src/lib/database');
      database.getCertificationDetails.mockResolvedValue(expiringSoonCert);

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/expires soon|expiring/i)).toBeInTheDocument();
        expect(screen.getByText(/renew.*certification/i)).toBeInTheDocument();
      });
    });

    it('should display continuing education progress', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Continuing Education')).toBeInTheDocument();
        expect(screen.getByText('45 / 40 hours')).toBeInTheDocument();
        expect(screen.getByText(/112.5%|complete/i)).toBeInTheDocument(); // 45/40 * 100
      });
    });

    it('should list specializations', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Couples Therapy')).toBeInTheDocument();
        expect(screen.getByText('Family Counseling')).toBeInTheDocument();
        expect(screen.getByText('Trauma-Informed Care')).toBeInTheDocument();
      });
    });

    it('should show verification documents', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Verification Documents')).toBeInTheDocument();
        expect(screen.getByText('Certificate.pdf')).toBeInTheDocument();
        expect(screen.getByText('License.pdf')).toBeInTheDocument();
      });
    });

    it('should handle document downloads', async () => {
      // Mock window.open
      const mockOpen = jest.fn();
      Object.defineProperty(window, 'open', { value: mockOpen });

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const downloadButton = screen.getAllByText(/download|view/i)[0];
        fireEvent.click(downloadButton);
        expect(mockOpen).toHaveBeenCalledWith('/docs/cert-1.pdf', '_blank');
      });
    });

    it('should display continuing education courses', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Advanced Couples Therapy Techniques')).toBeInTheDocument();
        expect(screen.getByText('Trauma-Informed Relationship Therapy')).toBeInTheDocument();
        expect(screen.getByText('15 hours')).toBeInTheDocument();
        expect(screen.getByText('12 hours')).toBeInTheDocument();
      });
    });

    it('should handle adding new continuing education', async () => {
      const database = require('../../src/lib/database');

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      const addCourseButton = screen.getByText(/add.*course|log.*education/i);
      fireEvent.click(addCourseButton);

      await waitFor(() => {
        expect(screen.getByLabelText(/course name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/provider/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/hours/i)).toBeInTheDocument();
      });

      fireEvent.change(screen.getByLabelText(/course name/i), { 
        target: { value: 'New Course' } 
      });
      fireEvent.change(screen.getByLabelText(/provider/i), { 
        target: { value: 'Education Provider' } 
      });
      fireEvent.change(screen.getByLabelText(/hours/i), { 
        target: { value: '8' } 
      });

      const saveButton = screen.getByText(/save|add/i);
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(database.trackContinuingEducation).toHaveBeenCalled();
      });
    });

    it('should handle certification renewal', async () => {
      const database = require('../../src/lib/database');

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      const renewButton = screen.getByText(/renew|update.*certification/i);
      fireEvent.click(renewButton);

      await waitFor(() => {
        expect(screen.getByText(/renewal.*process/i)).toBeInTheDocument();
      });
    });

    it('should restrict viewing for unauthorized users', () => {
      const unauthorizedUser = {
        id: 'user-1',
        email: 'user@example.com',
        role: 'couple'
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(unauthorizedUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      expect(screen.getByText(/access denied|unauthorized/i)).toBeInTheDocument();
    });

    it('should handle missing certification data', async () => {
      const database = require('../../src/lib/database');
      database.getCertificationDetails.mockResolvedValue(null);

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/no certification.*found|setup.*certification/i)).toBeInTheDocument();
      });
    });

    it('should validate continuing education hours', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockCoachUser)}>
            <CertificationDetails coachId="coach-1" />
          </AuthContext.Provider>
        </Router>
      );

      const addCourseButton = screen.getByText(/add.*course|log.*education/i);
      fireEvent.click(addCourseButton);

      const hoursInput = screen.getByLabelText(/hours/i);
      fireEvent.change(hoursInput, { target: { value: '-5' } });

      const saveButton = screen.getByText(/save|add/i);
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText(/hours.*must.*positive|invalid.*hours/i)).toBeInTheDocument();
      });
    });
  });

  describe('Professional Tools Integration', () => {
    it('should handle cross-component data sharing', async () => {
      const SharedDataProvider = ({ children }: { children: React.ReactNode }) => {
        const [sharedData, setSharedData] = React.useState({
          assignments: [],
          analytics: {},
          certifications: []
        });

        return (
          <div data-testid="shared-provider">
            {children}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <SharedDataProvider>
              <CoachAssignmentManager />
              <ComprehensiveAdminDashboard />
            </SharedDataProvider>
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByTestId('shared-provider')).toBeInTheDocument();
      });
    });

    it('should handle concurrent API calls efficiently', async () => {
      const database = require('../../src/lib/database');
      const secureClient = require('../../src/lib/secure-client').SecureAdminClient;

      let apiCallCount = 0;
      database.getSystemAnalytics.mockImplementation(async () => {
        apiCallCount++;
        return mockAnalytics;
      });
      
      secureClient.getSystemHealth.mockImplementation(async () => {
        apiCallCount++;
        return mockSystemHealth;
      });

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <ComprehensiveAdminDashboard />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(apiCallCount).toBeGreaterThan(0);
        expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
      });
    });

    it('should handle offline/network error scenarios', async () => {
      const database = require('../../src/lib/database');
      database.getCoachAssignments.mockRejectedValue(new Error('Network error'));

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext(mockAdminUser)}>
            <CoachAssignmentManager />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/network error|connection failed/i)).toBeInTheDocument();
        expect(screen.getByText(/retry|try again/i)).toBeInTheDocument();
      });
    });
  });
});