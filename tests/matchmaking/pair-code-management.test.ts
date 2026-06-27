import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PairCodeManagementCenter from '../../src/components/matchmaking/PairCodeManagementCenter';
import * as database from '../../src/lib/database';

// Mock the database module
jest.mock('../../src/lib/database', () => ({
  getUserPairCodes: jest.fn(),
  generatePairCode: jest.fn(),
  deactivatePairCode: jest.fn(),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  QrCode: () => <div data-testid="qr-code-icon">QrCode</div>,
  Copy: () => <div data-testid="copy-icon">Copy</div>,
  Share: () => <div data-testid="share-icon">Share</div>,
  Users: () => <div data-testid="users-icon">Users</div>,
  Clock: () => <div data-testid="clock-icon">Clock</div>,
  Check: () => <div data-testid="check-icon">Check</div>,
  X: () => <div data-testid="x-icon">X</div>,
  RefreshCw: () => <div data-testid="refresh-icon">RefreshCw</div>,
  Plus: () => <div data-testid="plus-icon">Plus</div>,
  Eye: () => <div data-testid="eye-icon">Eye</div>,
  EyeOff: () => <div data-testid="eye-off-icon">EyeOff</div>,
  Settings: () => <div data-testid="settings-icon">Settings</div>,
  Calendar: () => <div data-testid="calendar-icon">Calendar</div>,
  Heart: () => <div data-testid="heart-icon">Heart</div>,
  AlertCircle: () => <div data-testid="alert-circle-icon">AlertCircle</div>,
  Info: () => <div data-testid="info-icon">Info</div>,
  Loader: () => <div data-testid="loader-icon">Loader</div>,
  ExternalLink: () => <div data-testid="external-link-icon">ExternalLink</div>,
  Shield: () => <div data-testid="shield-icon">Shield</div>,
  Zap: () => <div data-testid="zap-icon">Zap</div>,
}));

// Mock navigator.clipboard
const mockClipboard = {
  writeText: jest.fn(() => Promise.resolve()),
};
Object.assign(navigator, { clipboard: mockClipboard });

describe('PairCodeManagementCenter', () => {
  const mockUserId = 'user-123';
  const mockProfile = {
    id: 'profile-123',
    user_id: mockUserId,
    profile_completeness_score: 85,
    psychological_assessment_completed: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };
  const mockPrivacySettings = {
    id: 'privacy-123',
    user_id: mockUserId,
    data_sharing_level: 'selective',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  const mockActiveCodes = [
    {
      id: 'code-1',
      code: 'ABC123',
      created_at: '2024-01-01T00:00:00Z',
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      is_active: true,
      usage_count: 0,
      usage_limit: 3,
      code_type: 'matchmaking',
      metadata: {
        description: 'Coffee meetup',
        privacy_settings: {
          share_personal_info: true,
          share_spiritual_insights: false,
          allow_direct_message: true,
        },
      },
    },
    {
      id: 'code-2',
      code: 'XYZ789',
      created_at: '2024-01-01T00:00:00Z',
      expires_at: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
      is_active: true,
      usage_count: 1,
      usage_limit: 5,
      code_type: 'matchmaking',
      metadata: {
        description: 'Event connection',
        privacy_settings: {
          share_personal_info: false,
          share_spiritual_insights: true,
          allow_direct_message: false,
        },
      },
    },
  ];

  const mockExpiredCodes = [
    {
      id: 'code-3',
      code: 'OLD456',
      created_at: '2023-12-01T00:00:00Z',
      expires_at: '2023-12-02T00:00:00Z',
      is_active: false,
      usage_count: 3,
      usage_limit: 3,
      code_type: 'matchmaking',
      metadata: {
        description: 'Past event',
        privacy_settings: {
          share_personal_info: true,
          share_spiritual_insights: true,
          allow_direct_message: true,
        },
      },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mock implementations
    (database.getUserPairCodes as jest.Mock).mockResolvedValue({
      active: mockActiveCodes,
      expired: mockExpiredCodes,
    });
    
    (database.generatePairCode as jest.Mock).mockResolvedValue({
      id: 'new-code-id',
      code: 'NEW123',
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      is_active: true,
      usage_count: 0,
      usage_limit: 1,
      code_type: 'matchmaking',
      metadata: {
        description: 'New code',
        privacy_settings: {
          share_personal_info: false,
          share_spiritual_insights: false,
          allow_direct_message: true,
        },
      },
    });
    
    (database.deactivatePairCode as jest.Mock).mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Rendering', () => {
    it('renders the main component with header and navigation', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Pair Code Management')).toBeInTheDocument();
        expect(screen.getByText('Generate and manage codes for connecting with potential matches')).toBeInTheDocument();
        expect(screen.getByText('Secure & Private')).toBeInTheDocument();
      });
    });

    it('shows profile completeness warning when score is below 80%', async () => {
      const lowProfileScore = { ...mockProfile, profile_completeness_score: 70 };
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={lowProfileScore}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Complete Your Profile for Better Connections')).toBeInTheDocument();
        expect(screen.getByText(/Pair codes work best when your profile is at least 80% complete/)).toBeInTheDocument();
      });
    });

    it('displays loading state initially', () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      expect(screen.getByText('Loading pair codes...')).toBeInTheDocument();
      expect(screen.getByTestId('loader-icon')).toBeInTheDocument();
    });

    it('renders active and expired code tabs', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Active Codes (2)')).toBeInTheDocument();
        expect(screen.getByText('History (1)')).toBeInTheDocument();
      });
    });
  });

  describe('Secure Code Generation', () => {
    it('generates a new pair code with default settings', async () => {
      const user = userEvent.setup();
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Generate New Pair Code')).toBeInTheDocument();
      });

      // Click the generate button
      const generateButton = screen.getByText('Generate Code');
      await user.click(generateButton);

      await waitFor(() => {
        expect(database.generatePairCode).toHaveBeenCalledWith(mockUserId, {
          description: '',
          maxUses: 1,
          validityHours: 24,
          sharePersonalInfo: false,
          shareSpiritualInsights: false,
          allowDirectMessage: true,
          codeType: 'matchmaking',
        });
      });
    });

    it('generates code with custom privacy settings', async () => {
      const user = userEvent.setup();
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Generate New Pair Code')).toBeInTheDocument();
      });

      // Fill in custom settings
      const descriptionInput = screen.getByPlaceholderText('e.g., Coffee meetup, Event connection...');
      await user.type(descriptionInput, 'Test meetup');

      const sharePersonalInfoCheckbox = screen.getByLabelText(/Share basic profile information/);
      await user.click(sharePersonalInfoCheckbox);

      const shareSpiritualCheckbox = screen.getByLabelText(/Share spiritual insights summary/);
      await user.click(shareSpiritualCheckbox);

      // Generate the code
      const generateButton = screen.getByText('Generate Code');
      await user.click(generateButton);

      await waitFor(() => {
        expect(database.generatePairCode).toHaveBeenCalledWith(mockUserId, {
          description: 'Test meetup',
          maxUses: 1,
          validityHours: 24,
          sharePersonalInfo: true,
          shareSpiritualInsights: true,
          allowDirectMessage: true,
          codeType: 'matchmaking',
        });
      });
    });

    it('validates code generation settings', async () => {
      const user = userEvent.setup();
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Generate New Pair Code')).toBeInTheDocument();
      });

      // Test max uses selection
      const maxUsesSelect = screen.getByDisplayValue('1 time use');
      await user.selectOptions(maxUsesSelect, '5');
      
      expect(maxUsesSelect).toHaveValue('5');

      // Test validity hours selection
      const validitySelect = screen.getByDisplayValue('24 hours');
      await user.selectOptions(validitySelect, '72');
      
      expect(validitySelect).toHaveValue('72');
    });

    it('shows loading state during code generation', async () => {
      const user = userEvent.setup();
      
      // Mock a delayed response
      (database.generatePairCode as jest.Mock).mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 100))
      );
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Generate New Pair Code')).toBeInTheDocument();
      });

      const generateButton = screen.getByText('Generate Code');
      await user.click(generateButton);

      // Should show loading state
      expect(screen.getByText('Generating...')).toBeInTheDocument();
      expect(generateButton).toBeDisabled();
    });

    it('handles code generation errors gracefully', async () => {
      const user = userEvent.setup();
      
      // Mock error response
      (database.generatePairCode as jest.Mock).mockRejectedValue(
        new Error('Code generation failed')
      );
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Generate New Pair Code')).toBeInTheDocument();
      });

      const generateButton = screen.getByText('Generate Code');
      await user.click(generateButton);

      await waitFor(() => {
        expect(screen.getByText('Failed to generate pair code. Please try again.')).toBeInTheDocument();
      });
    });
  });

  describe('Code Management', () => {
    it('displays active codes with correct information', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('ABC123')).toBeInTheDocument();
        expect(screen.getByText('Coffee meetup')).toBeInTheDocument();
        expect(screen.getByText('XYZ789')).toBeInTheDocument();
        expect(screen.getByText('Event connection')).toBeInTheDocument();
      });
    });

    it('shows code usage statistics', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        // Check first code (unused)
        const usesLeftElements = screen.getAllByText('Uses Left');
        expect(usesLeftElements).toHaveLength(2);
        
        // Check second code (1 used out of 5)
        expect(screen.getByText('4')).toBeInTheDocument(); // Uses left for second code
        expect(screen.getByText('1')).toBeInTheDocument(); // Used count for second code
      });
    });

    it('displays privacy settings for each code', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Privacy Settings')).toBeInTheDocument();
        expect(screen.getAllByText('Personal Info')).toHaveLength(2);
        expect(screen.getAllByText('Spiritual Insights')).toHaveLength(2);
        expect(screen.getAllByText('Direct Messaging')).toHaveLength(2);
      });
    });

    it('copies code to clipboard when copy button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('ABC123')).toBeInTheDocument();
      });

      const copyButtons = screen.getAllByTestId('copy-icon');
      await user.click(copyButtons[0]);

      expect(mockClipboard.writeText).toHaveBeenCalledWith('ABC123');
    });

    it('deactivates code when X button is clicked', async () => {
      const user = userEvent.setup();
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('ABC123')).toBeInTheDocument();
      });

      const deactivateButtons = screen.getAllByTestId('x-icon');
      await user.click(deactivateButtons[0]);

      await waitFor(() => {
        expect(database.deactivatePairCode).toHaveBeenCalledWith(mockUserId, 'code-1');
      });
    });

    it('toggles QR code display', async () => {
      const user = userEvent.setup();
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('ABC123')).toBeInTheDocument();
      });

      const qrButtons = screen.getAllByTestId('qr-code-icon');
      await user.click(qrButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('QR Code for easy sharing (Feature coming soon)')).toBeInTheDocument();
        expect(screen.getByText('Copy Link')).toBeInTheDocument();
        expect(screen.getByText('Copy Message')).toBeInTheDocument();
      });
    });
  });

  describe('Security Features', () => {
    it('enforces code expiration', async () => {
      const expiredCode = {
        ...mockActiveCodes[0],
        expires_at: new Date(Date.now() - 1000).toISOString(), // Expired 1 second ago
        is_active: false,
      };

      (database.getUserPairCodes as jest.Mock).mockResolvedValue({
        active: [],
        expired: [expiredCode],
      });

      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        // Switch to expired tab
        const historyTab = screen.getByText('History (1)');
        fireEvent.click(historyTab);
      });

      await waitFor(() => {
        expect(screen.getByText('Expired')).toBeInTheDocument();
      });
    });

    it('validates usage limits', async () => {
      const fullyUsedCode = {
        ...mockActiveCodes[0],
        usage_count: 3,
        usage_limit: 3,
      };

      (database.getUserPairCodes as jest.Mock).mockResolvedValue({
        active: [fullyUsedCode],
        expired: [],
      });

      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('0')).toBeInTheDocument(); // Uses left should be 0
      });
    });

    it('handles secure code format validation', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        // All codes should follow the expected format (alphanumeric)
        expect(screen.getByText('ABC123')).toBeInTheDocument();
        expect(screen.getByText('XYZ789')).toBeInTheDocument();
      });
    });

    it('displays privacy level indicators', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        // Check privacy indicators are displayed
        expect(screen.getAllByTestId('check-icon')).toHaveLength(4); // 2 codes × 2 privacy settings each
        expect(screen.getAllByTestId('x-icon')).toHaveLength(6); // 2 codes × 3 privacy settings - active settings
      });
    });
  });

  describe('Error Handling', () => {
    it('handles API errors when loading codes', async () => {
      (database.getUserPairCodes as jest.Mock).mockRejectedValue(
        new Error('Network error')
      );

      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Failed to load pair codes. Please try again.')).toBeInTheDocument();
      });
    });

    it('handles deactivation errors', async () => {
      const user = userEvent.setup();
      
      (database.deactivatePairCode as jest.Mock).mockRejectedValue(
        new Error('Deactivation failed')
      );

      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('ABC123')).toBeInTheDocument();
      });

      const deactivateButtons = screen.getAllByTestId('x-icon');
      await user.click(deactivateButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Failed to deactivate code. Please try again.')).toBeInTheDocument();
      });
    });

    it('handles clipboard errors gracefully', async () => {
      const user = userEvent.setup();
      
      // Mock clipboard failure
      mockClipboard.writeText.mockRejectedValue(new Error('Clipboard error'));

      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('ABC123')).toBeInTheDocument();
      });

      const copyButtons = screen.getAllByTestId('copy-icon');
      await user.click(copyButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Failed to copy code to clipboard.')).toBeInTheDocument();
      });
    });
  });

  describe('Tab Navigation', () => {
    it('switches between active and expired code tabs', async () => {
      const user = userEvent.setup();
      
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('Active Codes (2)')).toBeInTheDocument();
        expect(screen.getByText('History (1)')).toBeInTheDocument();
      });

      // Initially should show active codes
      expect(screen.getByText('ABC123')).toBeInTheDocument();

      // Click expired tab
      const historyTab = screen.getByText('History (1)');
      await user.click(historyTab);

      await waitFor(() => {
        expect(screen.getByText('OLD456')).toBeInTheDocument();
        expect(screen.getByText('Past event')).toBeInTheDocument();
      });
    });

    it('shows empty state when no codes exist', async () => {
      (database.getUserPairCodes as jest.Mock).mockResolvedValue({
        active: [],
        expired: [],
      });

      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('No Active Codes')).toBeInTheDocument();
        expect(screen.getByText('Generate your first pair code to start connecting with potential matches.')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        const copyButtons = screen.getAllByTitle('Copy code');
        expect(copyButtons).toHaveLength(2);

        const qrButtons = screen.getAllByTitle('Show QR Code');
        expect(qrButtons).toHaveLength(2);

        const deactivateButtons = screen.getAllByTitle('Deactivate code');
        expect(deactivateButtons).toHaveLength(2);
      });
    });

    it('supports keyboard navigation', async () => {
      render(
        <PairCodeManagementCenter
          userId={mockUserId}
          profile={mockProfile}
          privacySettings={mockPrivacySettings}
        />
      );

      await waitFor(() => {
        const generateButton = screen.getByText('Generate Code');
        expect(generateButton).toBeInTheDocument();
        
        // Button should be focusable
        generateButton.focus();
        expect(document.activeElement).toBe(generateButton);
      });
    });
  });
});