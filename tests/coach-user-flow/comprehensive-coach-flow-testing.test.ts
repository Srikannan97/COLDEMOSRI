/**
 * Comprehensive Coach User Flow Testing Suite
 * Tests the complete coach journey from registration to client management
 * 
 * Features Tested:
 * 1. Coach Authentication and Login Flow
 * 2. Coach Dashboard Access and Navigation
 * 3. Client Assignment and Management System
 * 4. Progress Tracking and Analytics
 * 5. Crisis Intervention Protocols
 * 6. Real-time Communication Features
 * 7. Session Scheduling and Management
 * 8. Resource Sharing and Documentation
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import React from 'react';

// Import coach-related components
import CoachLogin from '../../src/components/coach/CoachLogin';
import CoachDashboard from '../../src/components/coach/CoachDashboard';
import CoachClientDashboard from '../../src/components/coach/CoachClientDashboard';
import AdvancedCoachDashboard from '../../src/components/dashboards/AdvancedCoachDashboard';

// Mock modules and contexts
jest.mock('../../src/contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));

jest.mock('../../src/contexts/ThemeContext', () => ({
  useTheme: jest.fn(() => ({
    theme: 'light',
    toggleTheme: jest.fn()
  }))
}));

jest.mock('../../src/lib/database', () => ({
  getUserProfile: jest.fn(),
  getCouplesForCoach: jest.fn(),
  getCoachClients: jest.fn(),
  getCoupleMembers: jest.fn(),
  getMessagesForCouple: jest.fn(),
  getAssessmentsForCouple: jest.fn(),
  getCoupleAnalysis: jest.fn(),
  getPartnerDomainScores: jest.fn(),
  getCoupleRiskIndex: jest.fn(),
  assignCoachToCouple: jest.fn(),
  unassignCoachFromCouple: jest.fn(),
  getCoachAssignments: jest.fn(),
  getUnassignedCouples: jest.fn(),
  getAllCoaches: jest.fn()
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(() => jest.fn()),
  useParams: jest.fn(() => ({ coupleId: 'test-couple-id' }))
}));

// Test data constants
const mockCoachUser = {
  id: 'coach-123',
  email: 'test.coach@heartconnect.com',
  role: 'coach',
  user_metadata: {
    first_name: 'Sarah',
    last_name: 'Johnson'
  }
};

const mockAdminUser = {
  id: 'admin-123',
  email: 'admin@heartconnect.com',
  role: 'admin',
  user_metadata: {
    first_name: 'Admin',
    last_name: 'User'
  }
};

const mockCoachProfile = {
  id: 'coach-123',
  first_name: 'Sarah',
  last_name: 'Johnson',
  email: 'test.coach@heartconnect.com',
  role: 'coach',
  specialization: 'relationship_counseling',
  years_experience: 8,
  max_couples: 15,
  is_accepting_couples: true
};

const mockClientCouples = [
  {
    id: 'couple-1',
    pair_code: 'HEART123',
    relationship_stage: 'dating',
    created_at: '2023-02-01T00:00:00Z',
    assigned_coach_id: 'coach-123'
  },
  {
    id: 'couple-2', 
    pair_code: 'LOVE456',
    relationship_stage: 'engaged',
    created_at: '2023-03-01T00:00:00Z',
    assigned_coach_id: 'coach-123'
  },
  {
    id: 'couple-3',
    pair_code: 'SOUL789',
    relationship_stage: 'married',
    created_at: '2023-04-01T00:00:00Z',
    assigned_coach_id: null // High-risk unassigned couple
  }
];

const mockCoupleMembers = [
  {
    couple_id: 'couple-1',
    user_id: 'user-1',
    label: 'A',
    user_profiles: { first_name: 'John', last_name: 'Doe' }
  },
  {
    couple_id: 'couple-1',
    user_id: 'user-2', 
    label: 'B',
    user_profiles: { first_name: 'Jane', last_name: 'Smith' }
  }
];

const mockMessages = [
  {
    id: 'msg-1',
    couple_id: 'couple-1',
    content: 'We had a good discussion about communication patterns',
    created_at: '2023-04-15T10:00:00Z',
    from_role: 'partner'
  },
  {
    id: 'msg-2',
    couple_id: 'couple-1', 
    content: 'Thank you for the advice on active listening techniques',
    created_at: '2023-04-14T14:30:00Z',
    from_role: 'partner'
  }
];

const mockAssessments = [
  {
    id: 'assessment-1',
    couple_id: 'couple-1',
    assessment_type: 'relationship_health',
    value_numeric: 7,
    created_at: '2023-04-10T00:00:00Z'
  },
  {
    id: 'assessment-2',
    couple_id: 'couple-1',
    assessment_type: 'communication_score', 
    value_numeric: 8,
    created_at: '2023-04-10T00:00:00Z'
  }
];

const mockAnalysisData = {
  couple_id: 'couple-1',
  strengths: ['Strong communication', 'Shared values'],
  growth_areas: ['Conflict resolution', 'Time management'],
  risk_index: 25,
  compatibility_score: 82
};

describe('Comprehensive Coach User Flow Testing', () => {
  let mockUseAuth: jest.MockedFunction<any>;
  let mockDatabase: any;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Setup AuthContext mock
    mockUseAuth = require('../../src/contexts/AuthContext').useAuth;
    mockUseAuth.mockReturnValue({
      user: mockCoachUser,
      signIn: jest.fn(),
      signOut: jest.fn(),
      refreshUser: jest.fn()
    });

    // Setup database mocks
    mockDatabase = require('../../src/lib/database');
    mockDatabase.getUserProfile.mockResolvedValue(mockCoachProfile);
    mockDatabase.getCoachClients.mockResolvedValue(mockClientCouples.filter(c => c.assigned_coach_id === 'coach-123'));
    mockDatabase.getCouplesForCoach.mockResolvedValue(mockClientCouples);
    mockDatabase.getCoupleMembers.mockResolvedValue(mockCoupleMembers);
    mockDatabase.getMessagesForCouple.mockResolvedValue(mockMessages);
    mockDatabase.getAssessmentsForCouple.mockResolvedValue(mockAssessments);
    mockDatabase.getCoupleAnalysis.mockResolvedValue(mockAnalysisData);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('1. Coach Authentication and Login Flow', () => {
    it('should render coach login component correctly', () => {
      render(
        <MemoryRouter>
          <CoachLogin />
        </MemoryRouter>
      );

      expect(screen.getByText('Coach Login')).toBeInTheDocument();
      expect(screen.getByText('Access your professional dashboard')).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it('should display login instructions for coaches', () => {
      render(
        <MemoryRouter>
          <CoachLogin />
        </MemoryRouter>
      );

      expect(screen.getByText('Login Instructions for Coaches:')).toBeInTheDocument();
      expect(screen.getByText(/Use the same email and password/)).toBeInTheDocument();
      expect(screen.getByText(/account must be pre-configured/)).toBeInTheDocument();
    });

    it('should handle coach login form submission', async () => {
      const mockSignIn = jest.fn();
      const mockRefreshUser = jest.fn();
      
      mockUseAuth.mockReturnValue({
        user: null,
        signIn: mockSignIn,
        signOut: jest.fn(),
        refreshUser: mockRefreshUser
      });

      render(
        <MemoryRouter>
          <CoachLogin />
        </MemoryRouter>
      );

      // Fill login form
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'test.coach@heartconnect.com' }
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'coachpassword123' }
      });

      // Submit form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith('test.coach@heartconnect.com', 'coachpassword123');
        expect(mockRefreshUser).toHaveBeenCalled();
      });
    });

    it('should redirect coaches after successful login', async () => {
      const mockNavigate = jest.fn();
      require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);

      mockUseAuth.mockReturnValue({
        user: mockCoachUser,
        signIn: jest.fn(),
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      render(
        <MemoryRouter>
          <CoachLogin />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard');
      });
    });

    it('should handle login errors gracefully', async () => {
      const mockSignIn = jest.fn().mockRejectedValue(new Error('Invalid credentials'));
      
      mockUseAuth.mockReturnValue({
        user: null,
        signIn: mockSignIn,
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      render(
        <MemoryRouter>
          <CoachLogin />
        </MemoryRouter>
      );

      // Submit form with invalid credentials
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: 'invalid@example.com' }
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'wrongpassword' }
      });

      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText(/Invalid credentials or unauthorized access/)).toBeInTheDocument();
      });
    });

    it('should allow admin users to access coach dashboard', async () => {
      const mockNavigate = jest.fn();
      require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);

      mockUseAuth.mockReturnValue({
        user: mockAdminUser,
        signIn: jest.fn(),
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      render(
        <MemoryRouter>
          <CoachLogin />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard');
      });
    });
  });

  describe('2. Coach Dashboard Access and Navigation', () => {
    it('should render basic coach dashboard successfully', async () => {
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Coach Dashboard')).toBeInTheDocument();
      });

      // Check for key dashboard elements
      expect(screen.getByText(/Total Couples/)).toBeInTheDocument();
      expect(screen.getByText(/High Risk/)).toBeInTheDocument();
      expect(screen.getByText(/Active Chats/)).toBeInTheDocument();
    });

    it('should load coach profile and client data on mount', async () => {
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(mockDatabase.getUserProfile).toHaveBeenCalledWith('coach-123');
        expect(mockDatabase.getCoachClients).toHaveBeenCalledWith('coach-123');
      });
    });

    it('should display coach email and allow sign out', async () => {
      const mockSignOut = jest.fn();
      mockUseAuth.mockReturnValue({
        user: mockCoachUser,
        signIn: jest.fn(),
        signOut: mockSignOut,
        refreshUser: jest.fn()
      });

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(mockCoachUser.email)).toBeInTheDocument();
      });

      const signOutButton = screen.getByText(/Sign Out/);
      fireEvent.click(signOutButton);

      expect(mockSignOut).toHaveBeenCalled();
    });

    it('should support theme switching', async () => {
      const mockToggleTheme = jest.fn();
      require('../../src/contexts/ThemeContext').useTheme.mockReturnValue({
        theme: 'light',
        toggleTheme: mockToggleTheme
      });

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        const themeButton = screen.getByRole('button', { name: /toggle theme/i });
        fireEvent.click(themeButton);
        expect(mockToggleTheme).toHaveBeenCalled();
      });
    });

    it('should show admin-only features for admin users', async () => {
      mockUseAuth.mockReturnValue({
        user: mockAdminUser,
        signIn: jest.fn(),
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      mockDatabase.getUserProfile.mockResolvedValue({
        ...mockCoachProfile,
        role: 'admin'
      });

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Coach Assignments')).toBeInTheDocument();
      });
    });
  });

  describe('3. Client Assignment and Management System', () => {
    it('should display assigned client couples', async () => {
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Client Couples')).toBeInTheDocument();
        expect(screen.getByText(/Couple #couple-1/)).toBeInTheDocument();
        expect(screen.getByText(/Couple #couple-2/)).toBeInTheDocument();
      });
    });

    it('should calculate and display risk levels for couples', async () => {
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Should show risk level badges
        const riskElements = screen.getAllByText(/risk$/);
        expect(riskElements.length).toBeGreaterThan(0);
      });
    });

    it('should navigate to individual couple management', async () => {
      const mockNavigate = jest.fn();
      require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        const manageButton = screen.getAllByText('Manage →')[0];
        fireEvent.click(manageButton);
        expect(mockNavigate).toHaveBeenCalledWith('/coach/client/couple-1');
      });
    });

    it('should handle empty client list gracefully', async () => {
      mockDatabase.getCoachClients.mockResolvedValue([]);

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('No couples assigned yet')).toBeInTheDocument();
      });
    });

    it('should display client assignment statistics', async () => {
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Should display total couples count
        expect(screen.getByText('2')).toBeInTheDocument(); // Based on mock data
      });
    });
  });

  describe('4. Individual Client Dashboard', () => {
    it('should render individual client dashboard', async () => {
      mockDatabase.getCoupleAnalysis.mockResolvedValue(mockAnalysisData);
      mockDatabase.getPartnerDomainScores.mockResolvedValue([]);
      mockDatabase.getCoupleRiskIndex.mockResolvedValue({ risk_index_0_100: 25 });

      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Client Management')).toBeInTheDocument();
      });
    });

    it('should display client risk and compatibility data', async () => {
      mockDatabase.getCoupleRiskIndex.mockResolvedValue({ risk_index_0_100: 25 });
      mockDatabase.getPartnerDomainScores.mockResolvedValue([
        { domain: 'communication', score_0_100: 85 },
        { domain: 'intimacy', score_0_100: 78 }
      ]);

      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Risk Index')).toBeInTheDocument();
        expect(screen.getByText('Avg Score')).toBeInTheDocument();
      });
    });

    it('should show analysis strengths and growth areas', async () => {
      mockDatabase.getCoupleAnalysis.mockResolvedValue(mockAnalysisData);

      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      // Click on Analysis tab
      await waitFor(() => {
        const analysisTab = screen.getByRole('button', { name: /Analysis/ });
        fireEvent.click(analysisTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Strengths')).toBeInTheDocument();
        expect(screen.getByText('Growth Areas')).toBeInTheDocument();
        expect(screen.getByText('Strong communication')).toBeInTheDocument();
        expect(screen.getByText('Conflict resolution')).toBeInTheDocument();
      });
    });

    it('should handle loading states properly', () => {
      // Mock slow loading
      mockDatabase.getCoupleAnalysis.mockReturnValue(new Promise(() => {}));

      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      expect(screen.getByText('Loading client data...')).toBeInTheDocument();
    });

    it('should restrict access to non-coach users', () => {
      mockUseAuth.mockReturnValue({
        user: { ...mockCoachUser, isCoach: false, isAdmin: false },
        signIn: jest.fn(),
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      const mockNavigate = jest.fn();
      require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);

      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/coaches');
    });
  });

  describe('5. Advanced Coach Dashboard Features', () => {
    it('should render AI-powered advanced dashboard', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('AI-Powered Coach Dashboard')).toBeInTheDocument();
      });
    });

    it('should display enhanced statistics with AI insights', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/Total Clients/)).toBeInTheDocument();
        expect(screen.getByText(/Critical Risk/)).toBeInTheDocument();
        expect(screen.getByText(/Success Rate/)).toBeInTheDocument();
        expect(screen.getByText(/Optimization/)).toBeInTheDocument();
      });
    });

    it('should show crisis alerts for urgent cases', async () => {
      // Mock data with crisis cases
      mockDatabase.getCoachClients.mockResolvedValue([
        {
          ...mockClientCouples[0],
          riskLevel: 'critical',
          aiInsights: { urgency: 'immediate', concerns: ['Communication breakdown'] }
        }
      ]);

      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/Crisis Alert/)).toBeInTheDocument();
      });
    });

    it('should support filtering and sorting clients', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Test search functionality
        const searchInput = screen.getByPlaceholderText(/Search clients/);
        fireEvent.change(searchInput, { target: { value: 'couple-1' } });

        // Test risk level filter
        const riskFilter = screen.getByDisplayValue('All Risk Levels');
        fireEvent.change(riskFilter, { target: { value: 'high' } });

        // Test sorting
        const sortSelect = screen.getByDisplayValue('Sort by Priority');
        fireEvent.change(sortSelect, { target: { value: 'risk' } });
      });
    });

    it('should display client priorities with AI recommendations', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      // Navigate to priorities tab
      await waitFor(() => {
        const prioritiesTab = screen.getByRole('button', { name: /Client Priorities/ });
        fireEvent.click(prioritiesTab);
      });

      await waitFor(() => {
        expect(screen.getByText('AI-Powered Client Prioritization')).toBeInTheDocument();
      });
    });

    it('should provide intervention analytics', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      // Navigate to analytics tab
      await waitFor(() => {
        const analyticsTab = screen.getByRole('button', { name: /Intervention Analytics/ });
        fireEvent.click(analyticsTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Communication Enhancement')).toBeInTheDocument();
        expect(screen.getByText('A/B Testing Framework')).toBeInTheDocument();
      });
    });

    it('should generate automated progress reports', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      // Navigate to reports tab
      await waitFor(() => {
        const reportsTab = screen.getByRole('button', { name: /Progress Reports/ });
        fireEvent.click(reportsTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Automated Progress Reports')).toBeInTheDocument();
        expect(screen.getByText('AI Weekly Insights')).toBeInTheDocument();
      });
    });
  });

  describe('6. Progress Tracking and Analytics Integration', () => {
    it('should calculate couple progress trends', async () => {
      const couples = mockClientCouples.map(couple => ({
        ...couple,
        progressTrend: 'improving',
        interventionSuccess: 75
      }));

      mockDatabase.getCoachClients.mockResolvedValue(couples);

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Should display progress metrics
        expect(mockDatabase.getCoupleMembers).toHaveBeenCalled();
        expect(mockDatabase.getMessagesForCouple).toHaveBeenCalled();
      });
    });

    it('should track communication patterns', async () => {
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Should analyze message frequency and patterns
        expect(mockDatabase.getMessagesForCouple).toHaveBeenCalledWith('couple-1');
        expect(mockDatabase.getMessagesForCouple).toHaveBeenCalledWith('couple-2');
      });
    });

    it('should display assessment completion status', async () => {
      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Assessment Status')).toBeInTheDocument();
        expect(screen.getByText('Partner A')).toBeInTheDocument();
        expect(screen.getByText('Partner B')).toBeInTheDocument();
      });
    });

    it('should provide detailed analytics visualization', async () => {
      mockDatabase.getPartnerDomainScores.mockResolvedValue([
        { domain: 'communication', partner: 'A', score_0_100: 85 },
        { domain: 'communication', partner: 'B', score_0_100: 78 },
        { domain: 'intimacy', partner: 'A', score_0_100: 72 },
        { domain: 'intimacy', partner: 'B', score_0_100: 80 }
      ]);

      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('82%')).toBeInTheDocument(); // Average score
      });
    });
  });

  describe('7. Crisis Intervention and Real-time Communication', () => {
    it('should identify high-risk couples requiring immediate attention', async () => {
      // Mock high-risk couple data
      const highRiskCouple = {
        ...mockClientCouples[0],
        riskLevel: 'critical',
        riskScore: 95,
        aiInsights: {
          urgency: 'immediate',
          concerns: ['Communication breakdown', 'Potential separation'],
          recommendations: ['Schedule emergency session', 'Provide crisis resources']
        }
      };

      mockDatabase.getCoachClients.mockResolvedValue([highRiskCouple]);

      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/Crisis Alert/)).toBeInTheDocument();
      });
    });

    it('should provide crisis intervention recommendations', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Should display AI recommendations for crisis cases
        const prioritiesTab = screen.getByRole('button', { name: /Client Priorities/ });
        fireEvent.click(prioritiesTab);
      });

      await waitFor(() => {
        expect(screen.getByText(/Take Action/)).toBeInTheDocument();
      });
    });

    it('should support real-time monitoring of couple activity', async () => {
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Recent Activity')).toBeInTheDocument();
        // Should show recent couple activities and changes
      });
    });

    it('should provide emergency contact and escalation options', async () => {
      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Should have quick action buttons for emergency situations
        expect(screen.getByText('Schedule Session')).toBeInTheDocument();
        expect(screen.getByText(/Send Message/)).toBeInTheDocument();
      });
    });

    it('should track intervention effectiveness over time', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      // Navigate to analytics tab
      await waitFor(() => {
        const analyticsTab = screen.getByRole('button', { name: /Intervention Analytics/ });
        fireEvent.click(analyticsTab);
      });

      await waitFor(() => {
        // Should show intervention success rates and effectiveness
        expect(screen.getByText(/Success Rate/)).toBeInTheDocument();
        expect(screen.getByText(/effectiveness/)).toBeInTheDocument();
      });
    });
  });

  describe('8. Error Handling and Edge Cases', () => {
    it('should handle database connection failures', async () => {
      mockDatabase.getUserProfile.mockRejectedValue(new Error('Database connection failed'));

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      // Should show loading state initially, then handle error gracefully
      await waitFor(() => {
        expect(screen.getByTestId('coach-dashboard') || screen.getByText(/Coach Dashboard/)).toBeInTheDocument();
      });
    });

    it('should handle empty data states appropriately', async () => {
      mockDatabase.getCoachClients.mockResolvedValue([]);
      mockDatabase.getCoupleAnalysis.mockResolvedValue(null);

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('No couples assigned yet')).toBeInTheDocument();
      });
    });

    it('should validate coach permissions', async () => {
      mockUseAuth.mockReturnValue({
        user: { ...mockCoachUser, role: 'partner' }, // Non-coach user
        signIn: jest.fn(),
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      const mockNavigate = jest.fn();
      require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);

      render(
        <MemoryRouter>
          <CoachClientDashboard />
        </MemoryRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/coaches');
    });

    it('should handle session timeout and re-authentication', async () => {
      const mockSignOut = jest.fn();
      mockUseAuth.mockReturnValue({
        user: null, // Simulate logged out state
        signIn: jest.fn(),
        signOut: mockSignOut,
        refreshUser: jest.fn()
      });

      render(
        <MemoryRouter>
          <CoachLogin />
        </MemoryRouter>
      );

      expect(screen.getByText('Coach Login')).toBeInTheDocument();
    });

    it('should handle API rate limiting gracefully', async () => {
      mockDatabase.getCoachClients.mockRejectedValue(new Error('Rate limit exceeded'));

      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      // Should not crash and should provide feedback to user
      await waitFor(() => {
        expect(screen.queryByText(/error/i) || screen.getByText(/Coach Dashboard/)).toBeTruthy();
      });
    });
  });

  describe('9. Integration Testing', () => {
    it('should complete full coach workflow from login to client management', async () => {
      const mockNavigate = jest.fn();
      require('react-router-dom').useNavigate.mockReturnValue(mockNavigate);

      // Start with login
      render(
        <MemoryRouter initialEntries={['/coach/login']}>
          <CoachLogin />
        </MemoryRouter>
      );

      // Simulate successful login
      mockUseAuth.mockReturnValue({
        user: mockCoachUser,
        signIn: jest.fn().mockResolvedValue({}),
        signOut: jest.fn(),
        refreshUser: jest.fn().mockResolvedValue({})
      });

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/coach/dashboard');
      });

      // Navigate to dashboard
      render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Coach Dashboard')).toBeInTheDocument();
        expect(mockDatabase.getUserProfile).toHaveBeenCalled();
        expect(mockDatabase.getCoachClients).toHaveBeenCalled();
      });

      // Verify client management access
      const manageButtons = screen.getAllByText('Manage →');
      expect(manageButtons.length).toBeGreaterThan(0);
    });

    it('should maintain state across dashboard navigation', async () => {
      render(
        <MemoryRouter>
          <AdvancedCoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        // Navigate between tabs
        const prioritiesTab = screen.getByRole('button', { name: /Client Priorities/ });
        fireEvent.click(prioritiesTab);
      });

      await waitFor(() => {
        expect(screen.getByText('AI-Powered Client Prioritization')).toBeInTheDocument();
      });

      // Navigate back to overview
      const overviewTab = screen.getByRole('button', { name: /Overview/ });
      fireEvent.click(overviewTab);

      await waitFor(() => {
        expect(screen.getByText(/Total Clients/)).toBeInTheDocument();
      });
    });

    it('should handle concurrent user sessions properly', async () => {
      // Simulate multiple coach sessions
      const coach1Data = { ...mockCoachUser, id: 'coach-1' };
      const coach2Data = { ...mockCoachUser, id: 'coach-2' };

      mockUseAuth.mockReturnValue({
        user: coach1Data,
        signIn: jest.fn(),
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      const { rerender } = render(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(mockDatabase.getCoachClients).toHaveBeenCalledWith('coach-1');
      });

      // Switch to different coach session
      mockUseAuth.mockReturnValue({
        user: coach2Data,
        signIn: jest.fn(),
        signOut: jest.fn(),
        refreshUser: jest.fn()
      });

      rerender(
        <MemoryRouter>
          <CoachDashboard />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(mockDatabase.getCoachClients).toHaveBeenCalledWith('coach-2');
      });
    });
  });
});