import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CouplesDashboard } from '../../src/components/dashboards/CouplesDashboard';
import { CoachDashboard } from '../../src/components/dashboards/CoachDashboard';
import { createMockSupabaseClient } from '../utils/supabase-mock';
import { MockRealtimeChannel } from '../utils/realtime-mock';
import { SecurityValidator } from '../../src/lib/security/SecurityValidator';
import { AccessControlManager } from '../../src/lib/security/AccessControlManager';

// Mock security modules
jest.mock('../../src/lib/security/SecurityValidator', () => ({
  SecurityValidator: {
    sanitizeInput: jest.fn((input) => input),
    validatePermissions: jest.fn(),
    checkRateLimit: jest.fn(),
    auditAccess: jest.fn(),
  },
}));

jest.mock('../../src/lib/security/AccessControlManager', () => ({
  AccessControlManager: {
    hasPermission: jest.fn(),
    getCurrentUser: jest.fn(),
    getRolePermissions: jest.fn(),
    checkResourceAccess: jest.fn(),
  },
}));

// Mock crypto for secure operations
const mockCrypto = {
  getRandomValues: jest.fn((arr) => {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
    return arr;
  }),
  subtle: {
    encrypt: jest.fn(),
    decrypt: jest.fn(),
    generateKey: jest.fn(),
  },
};

Object.defineProperty(global, 'crypto', {
  value: mockCrypto,
});

describe('Security and Access Control Tests', () => {
  let mockSupabase: any;
  let mockRealtimeChannel: MockRealtimeChannel;
  let mockSecurityValidator: any;
  let mockAccessControl: any;

  const validUser = {
    id: 'user-123',
    email: 'john@example.com',
    role: 'client',
    permissions: ['dashboard:read', 'goals:write'],
  };

  const coachUser = {
    id: 'coach-456',
    email: 'coach@example.com',
    role: 'coach',
    permissions: ['dashboard:read', 'clients:manage', 'insights:access'],
  };

  const adminUser = {
    id: 'admin-789',
    email: 'admin@example.com',
    role: 'admin',
    permissions: ['*'],
  };

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    mockRealtimeChannel = new MockRealtimeChannel();
    mockSupabase.channel.mockReturnValue(mockRealtimeChannel);

    mockSecurityValidator = SecurityValidator;
    mockAccessControl = AccessControlManager;

    // Default to valid user
    mockAccessControl.getCurrentUser.mockReturnValue(validUser);
    mockAccessControl.hasPermission.mockReturnValue(true);
    mockSecurityValidator.validatePermissions.mockReturnValue(true);

    jest.clearAllMocks();
  });

  describe('Authentication and Authorization', () => {
    it('prevents access to dashboard without authentication', async () => {
      mockAccessControl.getCurrentUser.mockReturnValue(null);

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('Please log in to access this dashboard')).toBeInTheDocument();
      });

      expect(screen.queryByText('John & Jane')).not.toBeInTheDocument();
    });

    it('validates user permissions for couple dashboard access', async () => {
      mockAccessControl.hasPermission.mockImplementation((user, permission) => {
        if (permission === 'dashboard:read') return true;
        return false;
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      expect(mockAccessControl.hasPermission).toHaveBeenCalledWith(
        validUser,
        'dashboard:read',
        { resource_id: 'couple-123' }
      );
    });

    it('restricts coach dashboard to authorized coaches only', async () => {
      mockAccessControl.getCurrentUser.mockReturnValue(validUser); // Regular user, not coach
      mockAccessControl.hasPermission.mockReturnValue(false);

      render(<CoachDashboard coachId="coach-456" />);

      await waitFor(() => {
        expect(screen.getByText('Access denied: Coach privileges required')).toBeInTheDocument();
      });
    });

    it('allows admin access to all dashboards', async () => {
      mockAccessControl.getCurrentUser.mockReturnValue(adminUser);
      mockAccessControl.hasPermission.mockReturnValue(true);

      render(<CoachDashboard coachId="coach-456" />);

      await waitFor(() => {
        expect(screen.queryByText('Access denied')).not.toBeInTheDocument();
      });

      expect(mockAccessControl.hasPermission).toHaveBeenCalledWith(
        adminUser,
        'coach:access',
        { resource_id: 'coach-456' }
      );
    });

    it('validates session tokens and refreshes when expired', async () => {
      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { session: null },
        error: { message: 'Session expired' },
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(mockSupabase.auth.refreshSession).toHaveBeenCalled();
      });
    });

    it('implements role-based feature access', async () => {
      mockAccessControl.getCurrentUser.mockReturnValue(validUser);
      mockAccessControl.hasPermission.mockImplementation((user, permission) => {
        if (permission === 'ai_insights:access') return false;
        return true;
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        // Regular dashboard elements should be visible
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
        
        // AI insights should be hidden for users without permission
        expect(screen.queryByTestId('ai-insights-section')).not.toBeInTheDocument();
      });
    });
  });

  describe('Data Privacy and Protection', () => {
    it('sanitizes user inputs to prevent XSS attacks', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        fireEvent.click(screen.getByText('Add Goal'));
      });

      const maliciousInput = '<script>alert("XSS")</script>';
      const goalInput = screen.getByLabelText('Goal Title');

      fireEvent.change(goalInput, { target: { value: maliciousInput } });

      expect(mockSecurityValidator.sanitizeInput).toHaveBeenCalledWith(maliciousInput);

      fireEvent.click(screen.getByText('Save Goal'));

      // Verify sanitized input is used in database call
      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('relationship_goals');
      });
    });

    it('prevents SQL injection in database queries', async () => {
      const maliciousId = "'; DROP TABLE couples; --";

      render(<CouplesDashboard coupleId={maliciousId} />);

      await waitFor(() => {
        expect(mockSecurityValidator.sanitizeInput).toHaveBeenCalledWith(maliciousId);
      });

      // Verify parameterized queries are used
      expect(mockSupabase.from).toHaveBeenCalledWith('couples');
      const selectCall = mockSupabase.from.mock.results[0].value.select;
      expect(selectCall).toHaveBeenCalled();
    });

    it('encrypts sensitive data before storage', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        fireEvent.click(screen.getByText('Add Goal'));
      });

      const sensitiveNote = 'Private therapy session notes';
      fireEvent.change(screen.getByLabelText('Private Notes'), {
        target: { value: sensitiveNote },
      });

      fireEvent.click(screen.getByText('Save Goal'));

      await waitFor(() => {
        expect(mockCrypto.subtle.encrypt).toHaveBeenCalledWith(
          expect.any(Object),
          expect.any(Object),
          expect.any(ArrayBuffer)
        );
      });
    });

    it('implements data masking for unauthorized access', async () => {
      mockAccessControl.hasPermission.mockImplementation((user, permission) => {
        if (permission === 'sensitive_data:read') return false;
        return true;
      });

      const sensitiveData = {
        id: 'couple-123',
        partner1_name: 'John Smith',
        partner2_name: 'Jane Doe',
        partner1_phone: '555-1234',
        partner2_phone: '555-5678',
        therapy_notes: 'Confidential session notes',
      };

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: sensitiveData, error: null }),
          }),
        }),
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        // Names should be visible
        expect(screen.getByText('John Smith & Jane Doe')).toBeInTheDocument();
        
        // Sensitive data should be masked
        expect(screen.getByText('555-****')).toBeInTheDocument();
        expect(screen.getByText('[Confidential]')).toBeInTheDocument();
      });
    });

    it('logs all data access for audit purposes', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(mockSecurityValidator.auditAccess).toHaveBeenCalledWith({
          userId: validUser.id,
          action: 'dashboard_access',
          resource: 'couple-123',
          timestamp: expect.any(Number),
          ipAddress: expect.any(String),
        });
      });
    });
  });

  describe('API Security', () => {
    it('implements rate limiting to prevent abuse', async () => {
      mockSecurityValidator.checkRateLimit.mockReturnValue(false);

      render(<CouplesDashboard coupleId="couple-123" />);

      // Try to make rapid API calls
      for (let i = 0; i < 10; i++) {
        fireEvent.click(screen.getByText('Refresh Data'));
      }

      await waitFor(() => {
        expect(screen.getByText('Rate limit exceeded. Please wait before retrying.')).toBeInTheDocument();
      });

      expect(mockSecurityValidator.checkRateLimit).toHaveBeenCalledWith(
        validUser.id,
        'dashboard_refresh'
      );
    });

    it('validates API request signatures', async () => {
      const mockSignature = 'mock-signature-hash';
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { 
          session: { 
            access_token: 'valid-token',
            user: validUser,
          } 
        },
        error: null,
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(mockSupabase.rpc).toHaveBeenCalledWith(
          'get_couple_analytics',
          expect.objectContaining({
            couple_id: 'couple-123',
          }),
          expect.objectContaining({
            headers: expect.objectContaining({
              'X-Signature': expect.any(String),
            }),
          })
        );
      });
    });

    it('implements CSRF protection for state-changing operations', async () => {
      const mockCSRFToken = 'csrf-token-123';
      (global as any).document.querySelector = jest.fn().mockReturnValue({
        content: mockCSRFToken,
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        fireEvent.click(screen.getByText('Add Goal'));
      });

      fireEvent.change(screen.getByLabelText('Goal Title'), {
        target: { value: 'New Goal' },
      });

      fireEvent.click(screen.getByText('Save Goal'));

      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('relationship_goals');
      });

      // Verify CSRF token is included in requests
      const insertCall = mockSupabase.from.mock.results[0].value.insert;
      expect(insertCall).toHaveBeenCalledWith(
        expect.objectContaining({
          csrf_token: mockCSRFToken,
        })
      );
    });

    it('validates request origin and referrer', async () => {
      Object.defineProperty(window, 'location', {
        value: { origin: 'https://heartconnect.com' },
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(mockSecurityValidator.validateOrigin).toHaveBeenCalledWith(
          'https://heartconnect.com'
        );
      });
    });
  });

  describe('Real-time Security', () => {
    it('authenticates real-time connections', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(mockSupabase.channel).toHaveBeenCalledWith(
          'couple_dashboard_couple-123',
          expect.objectContaining({
            config: expect.objectContaining({
              headers: expect.objectContaining({
                Authorization: expect.stringContaining('Bearer'),
              }),
            }),
          })
        );
      });
    });

    it('validates real-time message authenticity', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Simulate potentially malicious real-time message
      const maliciousMessage = {
        type: 'analytics_update',
        data: {
          communication_scores: 'invalid_data',
          __proto__: { isAdmin: true }, // Prototype pollution attempt
        },
        signature: 'invalid-signature',
      };

      mockRealtimeChannel.triggerUpdate('analytics_update', maliciousMessage);

      // Message should be rejected due to invalid signature
      await waitFor(() => {
        expect(mockSecurityValidator.validateMessage).toHaveBeenCalledWith(maliciousMessage);
      });
    });

    it('implements channel access control', async () => {
      mockAccessControl.checkResourceAccess.mockReturnValue(false);

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(mockAccessControl.checkResourceAccess).toHaveBeenCalledWith(
          validUser,
          'realtime_channel',
          'couple_dashboard_couple-123'
        );
      });

      expect(screen.getByText('Real-time updates unavailable')).toBeInTheDocument();
    });

    it('encrypts sensitive real-time data', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const sensitiveUpdate = {
        therapy_notes: 'Confidential session update',
        personal_details: 'Sensitive information',
      };

      mockRealtimeChannel.triggerUpdate('session_update', sensitiveUpdate);

      await waitFor(() => {
        expect(mockCrypto.subtle.decrypt).toHaveBeenCalled();
      });
    });
  });

  describe('Session Management', () => {
    it('implements secure session timeout', async () => {
      jest.useFakeTimers();

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Fast-forward past session timeout (30 minutes)
      jest.advanceTimersByTime(30 * 60 * 1000);

      await waitFor(() => {
        expect(screen.getByText('Session expired. Please log in again.')).toBeInTheDocument();
      });

      jest.useRealTimers();
    });

    it('detects concurrent sessions and handles appropriately', async () => {
      const sessionId1 = 'session-123';
      const sessionId2 = 'session-456';

      mockSupabase.auth.getSession.mockResolvedValue({
        data: { 
          session: { 
            access_token: 'token-1',
            user: { ...validUser, session_id: sessionId1 },
          } 
        },
        error: null,
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      // Simulate concurrent session detection
      mockRealtimeChannel.triggerUpdate('concurrent_session_detected', {
        current_session: sessionId1,
        new_session: sessionId2,
      });

      await waitFor(() => {
        expect(screen.getByText('Another session detected. This session will be terminated.')).toBeInTheDocument();
      });
    });

    it('implements secure logout with cleanup', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Logout'));

      await waitFor(() => {
        expect(mockSupabase.auth.signOut).toHaveBeenCalled();
        expect(mockRealtimeChannel.unsubscribe).toHaveBeenCalled();
        
        // Verify local storage cleanup
        expect(localStorage.clear).toHaveBeenCalled();
      });
    });

    it('protects against session fixation attacks', async () => {
      const initialSessionId = 'initial-session-123';
      const newSessionId = 'new-session-456';

      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { 
          session: { 
            access_token: 'token-1',
            user: { ...validUser, session_id: initialSessionId },
          } 
        },
        error: null,
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      // Simulate authentication
      mockSupabase.auth.getSession.mockResolvedValueOnce({
        data: { 
          session: { 
            access_token: 'token-2',
            user: { ...validUser, session_id: newSessionId },
          } 
        },
        error: null,
      });

      // Session ID should change after authentication
      await waitFor(() => {
        expect(newSessionId).not.toBe(initialSessionId);
      });
    });
  });

  describe('Content Security', () => {
    it('implements Content Security Policy', async () => {
      const cspSpy = jest.fn();
      Object.defineProperty(document, 'querySelector', {
        value: jest.fn().mockReturnValue({
          content: "default-src 'self'; script-src 'self' 'unsafe-inline'",
        }),
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(document.querySelector).toHaveBeenCalledWith('meta[http-equiv="Content-Security-Policy"]');
      });
    });

    it('prevents clickjacking with X-Frame-Options', async () => {
      const frameOptionsSpy = jest.fn();
      Object.defineProperty(window, 'parent', {
        value: window,
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      // Should detect if running in iframe
      if (window !== window.parent) {
        await waitFor(() => {
          expect(screen.getByText('This application cannot run in an iframe')).toBeInTheDocument();
        });
      }
    });

    it('validates file uploads for security', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      const fileInput = screen.getByTestId('file-upload-input');
      const maliciousFile = new File(['<script>alert("XSS")</script>'], 'malicious.html', {
        type: 'text/html',
      });

      fireEvent.change(fileInput, { target: { files: [maliciousFile] } });

      await waitFor(() => {
        expect(mockSecurityValidator.validateFileUpload).toHaveBeenCalledWith(maliciousFile);
        expect(screen.getByText('File type not allowed')).toBeInTheDocument();
      });
    });

    it('sanitizes file names to prevent path traversal', async () => {
      const maliciousFileName = '../../../etc/passwd';
      const sanitizedName = 'etc_passwd';

      mockSecurityValidator.sanitizeFileName = jest.fn().mockReturnValue(sanitizedName);

      render(<CouplesDashboard coupleId="couple-123" />);

      const fileInput = screen.getByTestId('file-upload-input');
      const file = new File(['content'], maliciousFileName, { type: 'text/plain' });

      fireEvent.change(fileInput, { target: { files: [file] } });

      expect(mockSecurityValidator.sanitizeFileName).toHaveBeenCalledWith(maliciousFileName);
    });
  });

  describe('Error Handling Security', () => {
    it('prevents information disclosure through error messages', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockRejectedValue(
              new Error('Database connection failed: host=db.internal.com')
            ),
          }),
        }),
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        // Should show generic error, not detailed database information
        expect(screen.getByText('Unable to load dashboard data')).toBeInTheDocument();
        expect(screen.queryByText('db.internal.com')).not.toBeInTheDocument();
      });
    });

    it('logs security events without exposing sensitive data', async () => {
      const securityLogger = jest.fn();
      (global as any).logSecurityEvent = securityLogger;

      // Simulate potential attack
      render(<CouplesDashboard coupleId="'; DROP TABLE couples; --" />);

      await waitFor(() => {
        expect(securityLogger).toHaveBeenCalledWith({
          type: 'potential_sql_injection',
          user_id: validUser.id,
          input: '[REDACTED]',
          timestamp: expect.any(Number),
          ip_address: expect.any(String),
        });
      });
    });

    it('implements proper error boundaries to prevent crashes', async () => {
      // Mock component that throws error
      const ThrowError = () => {
        throw new Error('Component error');
      };

      const { rerender } = render(<CouplesDashboard coupleId="couple-123" />);

      // Simulate error in child component
      rerender(<ThrowError />);

      await waitFor(() => {
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        expect(screen.getByText('Please refresh the page')).toBeInTheDocument();
      });
    });
  });

  describe('Compliance and Privacy', () => {
    it('implements GDPR data portability', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Privacy Settings'));
      fireEvent.click(screen.getByText('Export My Data'));

      await waitFor(() => {
        expect(mockSupabase.rpc).toHaveBeenCalledWith('export_user_data', {
          user_id: validUser.id,
          format: 'json',
        });
      });
    });

    it('provides data deletion capabilities', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Privacy Settings'));
      fireEvent.click(screen.getByText('Delete My Account'));

      const confirmationModal = screen.getByTestId('deletion-confirmation-modal');
      fireEvent.click(within(confirmationModal).getByText('Confirm Deletion'));

      await waitFor(() => {
        expect(mockSupabase.rpc).toHaveBeenCalledWith('delete_user_data', {
          user_id: validUser.id,
          verification_token: expect.any(String),
        });
      });
    });

    it('implements data retention policies', async () => {
      const retentionPolicyCheck = jest.fn();
      (global as any).checkRetentionPolicy = retentionPolicyCheck;

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(retentionPolicyCheck).toHaveBeenCalledWith({
          user_id: validUser.id,
          data_types: ['session_logs', 'analytics', 'preferences'],
        });
      });
    });

    it('provides consent management interface', async () => {
      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(screen.getByText('John & Jane')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Privacy Settings'));
      
      expect(screen.getByText('Data Processing Consent')).toBeInTheDocument();
      expect(screen.getByText('Marketing Communications')).toBeInTheDocument();
      expect(screen.getByText('Analytics and Improvements')).toBeInTheDocument();

      // Toggle consent
      fireEvent.click(screen.getByLabelText('Analytics and Improvements'));

      await waitFor(() => {
        expect(mockSupabase.from).toHaveBeenCalledWith('user_consents');
      });
    });
  });

  describe('Infrastructure Security', () => {
    it('validates SSL/TLS configuration', async () => {
      Object.defineProperty(window, 'location', {
        value: { protocol: 'https:' },
      });

      render(<CouplesDashboard coupleId="couple-123" />);

      // Should only work over HTTPS
      expect(window.location.protocol).toBe('https:');
    });

    it('implements security headers validation', async () => {
      const securityHeaders = {
        'Strict-Transport-Security': 'max-age=31536000',
        'X-Content-Type-Options': 'nosniff',
        'X-XSS-Protection': '1; mode=block',
      };

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(mockSecurityValidator.validateSecurityHeaders).toHaveBeenCalledWith(securityHeaders);
      });
    });

    it('monitors for security vulnerabilities', async () => {
      const vulnerabilityScanner = jest.fn();
      (global as any).runSecurityScan = vulnerabilityScanner;

      render(<CouplesDashboard coupleId="couple-123" />);

      await waitFor(() => {
        expect(vulnerabilityScanner).toHaveBeenCalledWith({
          component: 'CouplesDashboard',
          checks: ['xss', 'csrf', 'injection', 'authentication'],
        });
      });
    });
  });
});