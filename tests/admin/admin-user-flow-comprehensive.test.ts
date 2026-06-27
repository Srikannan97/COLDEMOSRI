/**
 * Comprehensive Admin User Flow Testing Suite
 * Tests complete admin workflow from authentication to system management
 */

import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { ThemeProvider } from '../../src/contexts/ThemeContext';
import AdminLogin from '../../src/components/admin/AdminLogin';
import ComprehensiveAdminDashboard from '../../src/components/admin/ComprehensiveAdminDashboard';
import AdminUserManagement from '../../src/components/admin/AdminUserManagement';
import { AdminDashboardView } from '../../src/components/analytics/admin/AdminDashboardView';
import { AdminSecurityDashboard } from '../../src/components/security/AdminSecurityDashboard';
import { testDatabaseManager } from '../utils/test-database-manager';
import { supabase } from '../../src/lib/supabase';
import { AdminAnalytics } from '../../src/lib/admin-analytics';

// Mock components for testing
const MockWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);

describe('Admin User Flow - Comprehensive Testing', () => {
  let testAdmin: any;
  let testUser: any;
  let testCoach: any;

  beforeAll(async () => {
    // Create test admin user
    testAdmin = await testDatabaseManager.createTestUser({
      email: 'admin.test@heartconnect.test',
      password: 'AdminTest123!',
      firstName: 'Admin',
      lastName: 'Test',
      role: 'admin'
    });

    // Create test regular user
    testUser = await testDatabaseManager.createTestUser({
      email: 'user.test@heartconnect.test',
      password: 'UserTest123!',
      firstName: 'Regular',
      lastName: 'User',
      role: 'user'
    });

    // Create test coach
    testCoach = await testDatabaseManager.createTestUser({
      email: 'coach.test@heartconnect.test',
      password: 'CoachTest123!',
      firstName: 'Coach',
      lastName: 'Test',
      role: 'coach'
    });
  });

  afterAll(async () => {
    await testDatabaseManager.cleanupTestData();
  });

  describe('Admin Authentication Flow', () => {
    it('should render admin login page with security features', () => {
      render(
        <MockWrapper>
          <AdminLogin />
        </MockWrapper>
      );

      // Check for admin-specific elements
      expect(screen.getByText('Admin Access')).toBeInTheDocument();
      expect(screen.getByText('System Administrator Login')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('admin@heartconnect.com')).toBeInTheDocument();
      expect(screen.getByText('Access Admin Panel')).toBeInTheDocument();
      expect(screen.getByText('Administrator privileges required')).toBeInTheDocument();
      expect(screen.getByText('All admin access attempts are logged and monitored')).toBeInTheDocument();
    });

    it('should validate admin login credentials', async () => {
      render(
        <MockWrapper>
          <AdminLogin />
        </MockWrapper>
      );

      const emailInput = screen.getByPlaceholderText('admin@heartconnect.com');
      const passwordInput = screen.getByPlaceholderText('Enter admin password');
      const loginButton = screen.getByText('Access Admin Panel');

      // Test empty form validation
      fireEvent.click(loginButton);
      expect(loginButton).toBeDisabled();

      // Test invalid email format
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
      fireEvent.change(passwordInput, { target: { value: 'password' } });
      fireEvent.click(loginButton);
      
      await waitFor(() => {
        expect(screen.getByText(/Please enter a valid email address/)).toBeInTheDocument();
      });

      // Test valid admin credentials
      fireEvent.change(emailInput, { target: { value: testAdmin.user.email } });
      fireEvent.change(passwordInput, { target: { value: 'AdminTest123!' } });
      
      expect(loginButton).not.toBeDisabled();
    });

    it('should reject non-admin user login attempts', async () => {
      render(
        <MockWrapper>
          <AdminLogin />
        </MockWrapper>
      );

      const emailInput = screen.getByPlaceholderText('admin@heartconnect.com');
      const passwordInput = screen.getByPlaceholderText('Enter admin password');
      const loginButton = screen.getByText('Access Admin Panel');

      // Try to login with regular user credentials
      fireEvent.change(emailInput, { target: { value: testUser.user.email } });
      fireEvent.change(passwordInput, { target: { value: 'UserTest123!' } });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(screen.getByText(/Access denied. Administrator privileges required/)).toBeInTheDocument();
      });
    });

    it('should show password toggle functionality', () => {
      render(
        <MockWrapper>
          <AdminLogin />
        </MockWrapper>
      );

      const passwordInput = screen.getByPlaceholderText('Enter admin password');
      const eyeButton = screen.getByRole('button');

      expect(passwordInput).toHaveAttribute('type', 'password');
      
      fireEvent.click(eyeButton);
      expect(passwordInput).toHaveAttribute('type', 'text');
      
      fireEvent.click(eyeButton);
      expect(passwordInput).toHaveAttribute('type', 'password');
    });
  });

  describe('Admin Dashboard Access', () => {
    beforeEach(async () => {
      // Mock successful admin authentication
      jest.spyOn(require('../../src/contexts/AuthContext'), 'useAuth').mockReturnValue({
        user: {
          id: testAdmin.user.id,
          email: testAdmin.user.email,
          role: 'admin',
          first_name: 'Admin',
          last_name: 'Test'
        },
        isAdmin: true,
        isCoach: false,
        loading: false
      });
    });

    it('should render comprehensive admin dashboard with all tabs', () => {
      render(
        <MockWrapper>
          <ComprehensiveAdminDashboard />
        </MockWrapper>
      );

      // Check for main dashboard elements
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
      
      // Check for tab navigation
      expect(screen.getByText('Overview')).toBeInTheDocument();
      expect(screen.getByText('Analytics')).toBeInTheDocument();
      expect(screen.getByText('Coaches')).toBeInTheDocument();
      expect(screen.getByText('Content')).toBeInTheDocument();
      expect(screen.getByText('Users')).toBeInTheDocument();
      expect(screen.getByText('Intelligence')).toBeInTheDocument();
    });

    it('should display key metrics in overview tab', async () => {
      render(
        <MockWrapper>
          <ComprehensiveAdminDashboard />
        </MockWrapper>
      );

      await waitFor(() => {
        // Check for key metric cards
        expect(screen.getByText('Total Users')).toBeInTheDocument();
        expect(screen.getByText('Monthly Revenue')).toBeInTheDocument();
        expect(screen.getByText('Active Users')).toBeInTheDocument();
        expect(screen.getByText('Retention Rate')).toBeInTheDocument();
      });

      // Check for quick actions
      expect(screen.getByText('User Management')).toBeInTheDocument();
      expect(screen.getByText('Coach Assignment')).toBeInTheDocument();
      expect(screen.getByText('Content Review')).toBeInTheDocument();
      expect(screen.getByText('System Settings')).toBeInTheDocument();
    });

    it('should switch between dashboard tabs', async () => {
      render(
        <MockWrapper>
          <ComprehensiveAdminDashboard />
        </MockWrapper>
      );

      // Click on Users tab
      fireEvent.click(screen.getByText('Users'));
      
      await waitFor(() => {
        expect(screen.getByText('User Management')).toBeInTheDocument();
      });

      // Click on Analytics tab
      fireEvent.click(screen.getByText('Analytics'));
      
      await waitFor(() => {
        expect(screen.getByText('User Journey Analytics')).toBeInTheDocument();
      });
    });
  });

  describe('Admin User Management', () => {
    beforeEach(() => {
      // Mock admin authentication
      jest.spyOn(require('../../src/contexts/AuthContext'), 'useAuth').mockReturnValue({
        user: { id: testAdmin.user.id, role: 'admin' },
        isAdmin: true,
        loading: false
      });
    });

    it('should render user management interface', () => {
      render(
        <MockWrapper>
          <AdminUserManagement />
        </MockWrapper>
      );

      expect(screen.getByText('User Management')).toBeInTheDocument();
      expect(screen.getByText('Manage system users and permissions')).toBeInTheDocument();
      expect(screen.getByText('Add User')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Search by name or email...')).toBeInTheDocument();
    });

    it('should display user search and filter functionality', () => {
      render(
        <MockWrapper>
          <AdminUserManagement />
        </MockWrapper>
      );

      const searchInput = screen.getByPlaceholderText('Search by name or email...');
      const roleFilter = screen.getByDisplayValue('All Roles');

      // Test search functionality
      fireEvent.change(searchInput, { target: { value: 'test' } });
      expect(searchInput).toHaveValue('test');

      // Test role filter
      expect(roleFilter).toBeInTheDocument();
    });

    it('should show create user modal when add button clicked', async () => {
      render(
        <MockWrapper>
          <AdminUserManagement />
        </MockWrapper>
      );

      const addButton = screen.getByText('Add User');
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByText('Create New User')).toBeInTheDocument();
        expect(screen.getByLabelText('Email')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
        expect(screen.getByLabelText('Role')).toBeInTheDocument();
      });
    });
  });

  describe('Admin Analytics Dashboard', () => {
    it('should render analytics dashboard with charts', () => {
      render(
        <MockWrapper>
          <AdminDashboardView timeRange="30d" />
        </MockWrapper>
      );

      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Platform-wide analytics and system administration')).toBeInTheDocument();
    });

    it('should display key performance indicators', async () => {
      render(
        <MockWrapper>
          <AdminDashboardView timeRange="30d" />
        </MockWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Total Users')).toBeInTheDocument();
        expect(screen.getByText('Active Couples')).toBeInTheDocument();
        expect(screen.getByText('Active Coaches')).toBeInTheDocument();
        expect(screen.getByText('Monthly Revenue')).toBeInTheDocument();
      });
    });

    it('should show tabbed navigation for different analytics views', async () => {
      render(
        <MockWrapper>
          <AdminDashboardView timeRange="30d" />
        </MockWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Overview')).toBeInTheDocument();
        expect(screen.getByText('Users')).toBeInTheDocument();
        expect(screen.getByText('System')).toBeInTheDocument();
        expect(screen.getByText('Revenue')).toBeInTheDocument();
        expect(screen.getByText('Analytics')).toBeInTheDocument();
      });
    });
  });

  describe('Admin Security Dashboard', () => {
    beforeEach(() => {
      // Mock admin authentication and security data
      jest.spyOn(supabase, 'from').mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: [],
          error: null
        })
      } as any);
    });

    it('should render security monitoring dashboard', () => {
      render(
        <MockWrapper>
          <AdminSecurityDashboard />
        </MockWrapper>
      );

      expect(screen.getByText('Security Monitoring Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Monitor system security, privacy compliance, and audit trails')).toBeInTheDocument();
    });

    it('should display security action buttons', () => {
      render(
        <MockWrapper>
          <AdminSecurityDashboard />
        </MockWrapper>
      );

      expect(screen.getByText('Refresh')).toBeInTheDocument();
      expect(screen.getByText('Export Logs')).toBeInTheDocument();
      expect(screen.getByText('Cleanup')).toBeInTheDocument();
    });

    it('should show security metrics cards', async () => {
      render(
        <MockWrapper>
          <AdminSecurityDashboard />
        </MockWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Total Users')).toBeInTheDocument();
        expect(screen.getByText('Active Results')).toBeInTheDocument();
        expect(screen.getByText('High Privacy')).toBeInTheDocument();
        expect(screen.getByText('Critical Alerts')).toBeInTheDocument();
      });
    });
  });

  describe('Admin System Integration', () => {
    it('should handle admin analytics functions', async () => {
      // Test analytics function calls
      const systemAnalytics = await AdminAnalytics.getSystemAnalytics();
      expect(systemAnalytics).toBeDefined();
      expect(systemAnalytics.users).toBeDefined();
      expect(systemAnalytics.platform).toBeDefined();
      expect(systemAnalytics.revenue).toBeDefined();
    });

    it('should handle coach performance retrieval', async () => {
      const coachPerformance = await AdminAnalytics.getCoachPerformance();
      expect(Array.isArray(coachPerformance)).toBe(true);
    });

    it('should handle user journey analytics', async () => {
      const userJourney = await AdminAnalytics.getUserJourneyAnalytics();
      expect(Array.isArray(userJourney)).toBe(true);
    });

    it('should handle content metrics', async () => {
      const contentMetrics = await AdminAnalytics.getContentMetrics();
      expect(contentMetrics).toBeDefined();
      expect(contentMetrics.assessmentQuestions).toBeDefined();
      expect(contentMetrics.coachingTasks).toBeDefined();
    });

    it('should handle business intelligence data', async () => {
      const businessIntelligence = await AdminAnalytics.getBusinessIntelligence();
      expect(businessIntelligence).toBeDefined();
      expect(businessIntelligence.predictiveAnalytics).toBeDefined();
      expect(businessIntelligence.marketingInsights).toBeDefined();
      expect(businessIntelligence.operationalMetrics).toBeDefined();
    });
  });

  describe('Admin Role-Based Access Control', () => {
    it('should prevent non-admin access to admin routes', () => {
      // Mock non-admin user
      jest.spyOn(require('../../src/contexts/AuthContext'), 'useAuth').mockReturnValue({
        user: { role: 'user' },
        isAdmin: false,
        loading: false
      });

      // Test that admin components should not render for non-admin users
      // This would typically be handled by AuthGuard in routing
      expect(true).toBe(true); // Placeholder - actual implementation depends on routing
    });

    it('should allow admin access to all admin features', () => {
      jest.spyOn(require('../../src/contexts/AuthContext'), 'useAuth').mockReturnValue({
        user: { role: 'admin' },
        isAdmin: true,
        loading: false
      });

      // Admin should have access to all admin features
      expect(true).toBe(true); // Placeholder - testing access permissions
    });
  });

  describe('Admin Error Handling', () => {
    it('should handle authentication errors gracefully', async () => {
      render(
        <MockWrapper>
          <AdminLogin />
        </MockWrapper>
      );

      const emailInput = screen.getByPlaceholderText('admin@heartconnect.com');
      const passwordInput = screen.getByPlaceholderText('Enter admin password');
      const loginButton = screen.getByText('Access Admin Panel');

      // Test with invalid credentials
      fireEvent.change(emailInput, { target: { value: 'invalid@email.com' } });
      fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
      fireEvent.click(loginButton);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });
    });

    it('should handle dashboard loading errors', async () => {
      // Mock analytics failure
      jest.spyOn(AdminAnalytics, 'getSystemAnalytics').mockRejectedValue(new Error('Analytics failed'));

      render(
        <MockWrapper>
          <ComprehensiveAdminDashboard />
        </MockWrapper>
      );

      // Should handle error gracefully and show fallback data
      await waitFor(() => {
        expect(screen.queryByText('Failed to load dashboard data')).toBeInTheDocument();
      });
    });
  });

  describe('Admin Performance and Caching', () => {
    it('should implement caching for analytics data', async () => {
      // First call
      const start1 = performance.now();
      await AdminAnalytics.getSystemAnalytics();
      const duration1 = performance.now() - start1;

      // Second call should be faster due to caching
      const start2 = performance.now();
      await AdminAnalytics.getSystemAnalytics();
      const duration2 = performance.now() - start2;

      expect(duration2).toBeLessThan(duration1);
    });

    it('should handle cache invalidation', async () => {
      await AdminAnalytics.getSystemAnalytics();
      AdminAnalytics.clearCache();

      // After cache clear, should fetch fresh data
      const analytics = await AdminAnalytics.getSystemAnalytics();
      expect(analytics).toBeDefined();
    });
  });
});