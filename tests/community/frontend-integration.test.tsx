/**
 * Frontend Component Integration Tests
 * Tests React components for anonymous community features
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import userEvent from '@testing-library/user-event';
import { AuthContext } from '../../src/contexts/AuthContext';
import { AnonymousMessagingHub } from '../../src/components/messaging/AnonymousMessagingHub';
import { AnonymousChatInterface } from '../../src/components/messaging/AnonymousChatInterface';
import { CompatibilityResultsGallery } from '../../src/components/matchmaking/CompatibilityResultsGallery';
import { PairCodeManagementCenter } from '../../src/components/matchmaking/PairCodeManagementCenter';

// Mock dependencies
jest.mock('../../src/lib/anonymous-messaging');
jest.mock('../../src/lib/database');
jest.mock('../../src/lib/supabase');

// Mock Supabase client
const mockSupabase = {
  from: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    then: jest.fn().mockResolvedValue({ data: [], error: null })
  })),
  auth: {
    getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'test-user' } } })
  },
  channel: jest.fn(() => ({
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn(),
    unsubscribe: jest.fn(),
    send: jest.fn()
  }))
};

// Mock anonymous messaging service
const mockAnonymousMessaging = {
  createAnonymousIdentity: jest.fn().mockResolvedValue({
    anonymousId: 'anon_test_123',
    sessionToken: 'sess_test_456',
    encryptionKeys: { publicKey: 'pub_key', privateKey: 'priv_key' },
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    capabilities: ['messaging']
  }),
  createAnonymousConversation: jest.fn().mockResolvedValue({
    id: 'conv_test_789',
    participantIds: ['anon_test_123', 'anon_test_456'],
    encryptionKey: 'encryption_key',
    lastMessageAt: new Date(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
  }),
  sendAnonymousMessage: jest.fn().mockResolvedValue({
    id: 'msg_test_001',
    conversationId: 'conv_test_789',
    senderAnonymousId: 'anon_test_123',
    recipientAnonymousId: 'anon_test_456',
    encryptedContent: 'encrypted_content',
    messageType: 'text',
    timestamp: new Date()
  }),
  getConversationHistory: jest.fn().mockResolvedValue([
    {
      message: {
        id: 'msg_1',
        senderAnonymousId: 'anon_test_123',
        timestamp: new Date(),
        messageType: 'text'
      },
      decryptedContent: 'Hello there!'
    },
    {
      message: {
        id: 'msg_2',
        senderAnonymousId: 'anon_test_456',
        timestamp: new Date(),
        messageType: 'text'
      },
      decryptedContent: 'Hi! How are you?'
    }
  ]),
  subscribeToConversation: jest.fn().mockResolvedValue({}),
  unsubscribeFromConversation: jest.fn().mockResolvedValue({})
};

// Mock context provider
const MockAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const mockAuthValue = {
    user: { id: 'test-user', email: 'test@example.com' },
    loading: false,
    signIn: jest.fn(),
    signUp: jest.fn(),
    signOut: jest.fn()
  };
  
  return (
    <AuthContext.Provider value={mockAuthValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Test wrapper component
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <MockAuthProvider>
      {children}
    </MockAuthProvider>
  );
};

describe('Frontend Component Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset mock implementations
    require('../../src/lib/anonymous-messaging').AnonymousMessagingService.getInstance = jest.fn()
      .mockReturnValue(mockAnonymousMessaging);
    
    require('../../src/lib/supabase').supabase = mockSupabase;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Anonymous Messaging Hub Component', () => {
    it('should render messaging hub with anonymous identity creation', async () => {
      render(
        <TestWrapper>
          <AnonymousMessagingHub />
        </TestWrapper>
      );

      // Should show loading state initially
      expect(screen.getByText(/loading/i)).toBeInTheDocument();

      // Wait for identity creation
      await waitFor(() => {
        expect(mockAnonymousMessaging.createAnonymousIdentity).toHaveBeenCalled();
      });

      // Should display anonymous ID (masked)
      await waitFor(() => {
        expect(screen.getByText(/anonymous id/i)).toBeInTheDocument();
      });
    });

    it('should handle anonymous identity creation errors', async () => {
      mockAnonymousMessaging.createAnonymousIdentity.mockRejectedValueOnce(
        new Error('Identity creation failed')
      );

      render(
        <TestWrapper>
          <AnonymousMessagingHub />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/error/i)).toBeInTheDocument();
        expect(screen.getByText(/identity creation failed/i)).toBeInTheDocument();
      });
    });

    it('should display available conversations', async () => {
      const mockConversations = [
        {
          id: 'conv_1',
          participantIds: ['anon_123', 'anon_456'],
          lastMessageAt: new Date(),
          status: 'active'
        },
        {
          id: 'conv_2',
          participantIds: ['anon_123', 'anon_789'],
          lastMessageAt: new Date(),
          status: 'active'
        }
      ];

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockConversations, error: null })
      });

      render(
        <TestWrapper>
          <AnonymousMessagingHub />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/conversations/i)).toBeInTheDocument();
        expect(screen.getByText(/conv_1/i)).toBeInTheDocument();
        expect(screen.getByText(/conv_2/i)).toBeInTheDocument();
      });
    });

    it('should create new anonymous conversation', async () => {
      render(
        <TestWrapper>
          <AnonymousMessagingHub />
        </TestWrapper>
      );

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByText(/create new conversation/i)).toBeInTheDocument();
      });

      // Click create conversation button
      const createButton = screen.getByText(/create new conversation/i);
      fireEvent.click(createButton);

      await waitFor(() => {
        expect(mockAnonymousMessaging.createAnonymousConversation).toHaveBeenCalled();
      });
    });
  });

  describe('Anonymous Chat Interface Component', () => {
    const mockConversation = {
      id: 'conv_test_123',
      participantIds: ['anon_user_1', 'anon_user_2'],
      lastMessageAt: new Date(),
      status: 'active'
    };

    const mockIdentity = {
      anonymousId: 'anon_user_1',
      sessionToken: 'sess_token_123',
      encryptionKeys: { publicKey: 'pub_key', privateKey: 'priv_key' },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      capabilities: ['messaging']
    };

    it('should render chat interface with message history', async () => {
      render(
        <TestWrapper>
          <AnonymousChatInterface 
            conversation={mockConversation}
            currentIdentity={mockIdentity}
          />
        </TestWrapper>
      );

      // Should load conversation history
      await waitFor(() => {
        expect(mockAnonymousMessaging.getConversationHistory).toHaveBeenCalledWith(
          mockConversation.id,
          mockIdentity.anonymousId,
          50
        );
      });

      // Should display messages
      await waitFor(() => {
        expect(screen.getByText('Hello there!')).toBeInTheDocument();
        expect(screen.getByText('Hi! How are you?')).toBeInTheDocument();
      });
    });

    it('should send new messages', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <AnonymousChatInterface 
            conversation={mockConversation}
            currentIdentity={mockIdentity}
          />
        </TestWrapper>
      );

      // Wait for component to load
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/type your message/i)).toBeInTheDocument();
      });

      // Type a message
      const messageInput = screen.getByPlaceholderText(/type your message/i);
      await user.type(messageInput, 'This is a test message');

      // Send message
      const sendButton = screen.getByRole('button', { name: /send/i });
      await user.click(sendButton);

      await waitFor(() => {
        expect(mockAnonymousMessaging.sendAnonymousMessage).toHaveBeenCalledWith(
          mockIdentity.anonymousId,
          'anon_user_2', // Other participant
          'This is a test message',
          mockConversation.id,
          'text'
        );
      });

      // Input should be cleared after sending
      expect(messageInput).toHaveValue('');
    });

    it('should handle message sending errors', async () => {
      const user = userEvent.setup();
      
      mockAnonymousMessaging.sendAnonymousMessage.mockRejectedValueOnce(
        new Error('Message sending failed')
      );

      render(
        <TestWrapper>
          <AnonymousChatInterface 
            conversation={mockConversation}
            currentIdentity={mockIdentity}
          />
        </TestWrapper>
      );

      const messageInput = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      await user.type(messageInput, 'Failed message');
      await user.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText(/failed to send message/i)).toBeInTheDocument();
      });
    });

    it('should display typing indicators', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <AnonymousChatInterface 
            conversation={mockConversation}
            currentIdentity={mockIdentity}
          />
        </TestWrapper>
      );

      const messageInput = screen.getByPlaceholderText(/type your message/i);
      
      // Start typing
      await user.type(messageInput, 'T');

      // Should show typing indicator for current user
      await waitFor(() => {
        expect(screen.getByText(/you are typing/i)).toBeInTheDocument();
      });

      // Clear input
      await user.clear(messageInput);

      // Typing indicator should disappear
      await waitFor(() => {
        expect(screen.queryByText(/you are typing/i)).not.toBeInTheDocument();
      });
    });

    it('should handle real-time message reception', async () => {
      const mockSubscription = {
        unsubscribe: jest.fn()
      };
      
      let messageCallback: (message: any, content: string) => void;
      
      mockAnonymousMessaging.subscribeToConversation.mockImplementation(
        (convId: string, anonymousId: string, callbacks: any) => {
          messageCallback = callbacks.onMessage;
          return Promise.resolve(mockSubscription);
        }
      );

      render(
        <TestWrapper>
          <AnonymousChatInterface 
            conversation={mockConversation}
            currentIdentity={mockIdentity}
          />
        </TestWrapper>
      );

      // Wait for subscription to be set up
      await waitFor(() => {
        expect(mockAnonymousMessaging.subscribeToConversation).toHaveBeenCalled();
      });

      // Simulate receiving a real-time message
      const newMessage = {
        id: 'msg_realtime_001',
        senderAnonymousId: 'anon_user_2',
        timestamp: new Date(),
        messageType: 'text'
      };
      
      messageCallback!(newMessage, 'Real-time message!');

      // Should display the new message
      await waitFor(() => {
        expect(screen.getByText('Real-time message!')).toBeInTheDocument();
      });
    });

    it('should respect message character limits', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <AnonymousChatInterface 
            conversation={mockConversation}
            currentIdentity={mockIdentity}
            maxMessageLength={100}
          />
        </TestWrapper>
      );

      const messageInput = screen.getByPlaceholderText(/type your message/i);
      const longMessage = 'A'.repeat(150); // Exceeds limit

      await user.type(messageInput, longMessage);

      // Should show character count warning
      await waitFor(() => {
        expect(screen.getByText(/character limit/i)).toBeInTheDocument();
      });

      // Send button should be disabled
      const sendButton = screen.getByRole('button', { name: /send/i });
      expect(sendButton).toBeDisabled();
    });
  });

  describe('Compatibility Results Gallery Component', () => {
    const mockCompatibilityResults = [
      {
        id: 'result_1',
        anonymous_pair_code: 'pair_123',
        compatibility_score: 85,
        strengths: ['Communication', 'Values'],
        challenges: ['Different interests'],
        created_at: new Date().toISOString()
      },
      {
        id: 'result_2',
        anonymous_pair_code: 'pair_456',
        compatibility_score: 72,
        strengths: ['Emotional support'],
        challenges: ['Communication styles'],
        created_at: new Date().toISOString()
      }
    ];

    it('should display compatibility results gallery', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockCompatibilityResults, error: null })
      });

      render(
        <TestWrapper>
          <CompatibilityResultsGallery />
        </TestWrapper>
      );

      // Should display results
      await waitFor(() => {
        expect(screen.getByText(/compatibility results/i)).toBeInTheDocument();
        expect(screen.getByText('85%')).toBeInTheDocument();
        expect(screen.getByText('72%')).toBeInTheDocument();
      });

      // Should show strengths and challenges
      expect(screen.getByText('Communication')).toBeInTheDocument();
      expect(screen.getByText('Values')).toBeInTheDocument();
      expect(screen.getByText('Different interests')).toBeInTheDocument();
    });

    it('should filter results by compatibility score', async () => {
      const user = userEvent.setup();
      
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ 
          data: mockCompatibilityResults.filter(r => r.compatibility_score >= 80), 
          error: null 
        })
      });

      render(
        <TestWrapper>
          <CompatibilityResultsGallery />
        </TestWrapper>
      );

      // Set minimum score filter
      const scoreFilter = screen.getByLabelText(/minimum score/i);
      await user.selectOptions(scoreFilter, '80');

      await waitFor(() => {
        expect(screen.getByText('85%')).toBeInTheDocument();
        expect(screen.queryByText('72%')).not.toBeInTheDocument();
      });
    });

    it('should handle empty results gracefully', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: [], error: null })
      });

      render(
        <TestWrapper>
          <CompatibilityResultsGallery />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/no compatibility results/i)).toBeInTheDocument();
      });
    });

    it('should display detailed compatibility analysis', async () => {
      const user = userEvent.setup();
      
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockCompatibilityResults, error: null })
      });

      render(
        <TestWrapper>
          <CompatibilityResultsGallery />
        </TestWrapper>
      );

      // Wait for results to load
      await waitFor(() => {
        expect(screen.getByText('85%')).toBeInTheDocument();
      });

      // Click on a result for detailed view
      const detailsButton = screen.getAllByText(/view details/i)[0];
      await user.click(detailsButton);

      await waitFor(() => {
        expect(screen.getByText(/detailed analysis/i)).toBeInTheDocument();
        expect(screen.getByText(/strengths/i)).toBeInTheDocument();
        expect(screen.getByText(/challenges/i)).toBeInTheDocument();
      });
    });
  });

  describe('Pair Code Management Component', () => {
    const mockPairCodes = [
      {
        id: 'pair_1',
        code: 'HC2024LOVE',
        status: 'active',
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        usage_count: 0,
        max_usage: 1
      },
      {
        id: 'pair_2',
        code: 'HC2024MATCH',
        status: 'used',
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        usage_count: 1,
        max_usage: 1
      }
    ];

    it('should display pair code management interface', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockPairCodes, error: null })
      });

      render(
        <TestWrapper>
          <PairCodeManagementCenter />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/pair code management/i)).toBeInTheDocument();
        expect(screen.getByText('HC2024LOVE')).toBeInTheDocument();
        expect(screen.getByText('HC2024MATCH')).toBeInTheDocument();
      });

      // Should show status indicators
      expect(screen.getByText(/active/i)).toBeInTheDocument();
      expect(screen.getByText(/used/i)).toBeInTheDocument();
    });

    it('should generate new pair codes', async () => {
      const user = userEvent.setup();
      
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        insert: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockPairCodes, error: null })
      });

      render(
        <TestWrapper>
          <PairCodeManagementCenter />
        </TestWrapper>
      );

      // Click generate new pair code button
      const generateButton = screen.getByRole('button', { name: /generate new/i });
      await user.click(generateButton);

      // Should show generation form
      await waitFor(() => {
        expect(screen.getByText(/expiration/i)).toBeInTheDocument();
      });

      // Set expiration and generate
      const expirationSelect = screen.getByLabelText(/expiration/i);
      await user.selectOptions(expirationSelect, '7');
      
      const confirmButton = screen.getByRole('button', { name: /create/i });
      await user.click(confirmButton);

      await waitFor(() => {
        expect(mockSupabase.from().insert).toHaveBeenCalled();
      });
    });

    it('should revoke active pair codes', async () => {
      const user = userEvent.setup();
      
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockPairCodes, error: null })
      });

      render(
        <TestWrapper>
          <PairCodeManagementCenter />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('HC2024LOVE')).toBeInTheDocument();
      });

      // Find and click revoke button for active code
      const revokeButtons = screen.getAllByText(/revoke/i);
      await user.click(revokeButtons[0]);

      // Should show confirmation dialog
      await waitFor(() => {
        expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
      });

      // Confirm revocation
      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      await user.click(confirmButton);

      await waitFor(() => {
        expect(mockSupabase.from().update).toHaveBeenCalledWith({ status: 'revoked' });
      });
    });

    it('should display pair code usage analytics', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockPairCodes, error: null })
      });

      render(
        <TestWrapper>
          <PairCodeManagementCenter showAnalytics={true} />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/usage analytics/i)).toBeInTheDocument();
        expect(screen.getByText(/total codes/i)).toBeInTheDocument();
        expect(screen.getByText(/active codes/i)).toBeInTheDocument();
        expect(screen.getByText(/used codes/i)).toBeInTheDocument();
      });

      // Should show statistics
      expect(screen.getByText('2')).toBeInTheDocument(); // Total codes
      expect(screen.getByText('1')).toBeInTheDocument(); // Active codes
    });

    it('should handle pair code sharing', async () => {
      const user = userEvent.setup();
      
      // Mock clipboard API
      Object.assign(navigator, {
        clipboard: {
          writeText: jest.fn().mockResolvedValue(undefined)
        }
      });

      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue({ data: mockPairCodes, error: null })
      });

      render(
        <TestWrapper>
          <PairCodeManagementCenter />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('HC2024LOVE')).toBeInTheDocument();
      });

      // Click copy button
      const copyButtons = screen.getAllByText(/copy/i);
      await user.click(copyButtons[0]);

      await waitFor(() => {
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith('HC2024LOVE');
        expect(screen.getByText(/copied/i)).toBeInTheDocument();
      });
    });
  });

  describe('Component Integration and Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        then: jest.fn().mockRejectedValue(new Error('Network error'))
      });

      render(
        <TestWrapper>
          <CompatibilityResultsGallery />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/error loading/i)).toBeInTheDocument();
        expect(screen.getByText(/network error/i)).toBeInTheDocument();
      });

      // Should show retry button
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    it('should handle authentication errors', async () => {
      mockSupabase.auth.getUser.mockResolvedValueOnce({ data: { user: null } });

      render(
        <TestWrapper>
          <AnonymousMessagingHub />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/please sign in/i)).toBeInTheDocument();
      });
    });

    it('should display loading states appropriately', async () => {
      // Mock slow loading
      mockSupabase.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        then: jest.fn().mockImplementation(() => 
          new Promise(resolve => setTimeout(() => resolve({ data: [], error: null }), 2000))
        )
      });

      render(
        <TestWrapper>
          <CompatibilityResultsGallery />
        </TestWrapper>
      );

      // Should show loading spinner
      expect(screen.getByText(/loading/i)).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('should handle component unmounting cleanly', async () => {
      const { unmount } = render(
        <TestWrapper>
          <AnonymousMessagingHub />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(mockAnonymousMessaging.subscribeToConversation).toHaveBeenCalled();
      });

      // Unmount component
      unmount();

      // Should cleanup subscriptions
      await waitFor(() => {
        expect(mockAnonymousMessaging.unsubscribeFromConversation).toHaveBeenCalled();
      });
    });

    it('should validate input data before sending', async () => {
      const user = userEvent.setup();
      
      const mockIdentity = {
        anonymousId: 'anon_test_user',
        sessionToken: 'sess_token',
        encryptionKeys: { publicKey: 'pub', privateKey: 'priv' },
        expiresAt: new Date(),
        capabilities: ['messaging']
      };

      const mockConversation = {
        id: 'conv_test',
        participantIds: ['anon_test_user', 'anon_other_user'],
        lastMessageAt: new Date(),
        status: 'active'
      };

      render(
        <TestWrapper>
          <AnonymousChatInterface 
            conversation={mockConversation}
            currentIdentity={mockIdentity}
          />
        </TestWrapper>
      );

      const messageInput = screen.getByPlaceholderText(/type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      // Try to send empty message
      await user.click(sendButton);
      
      // Should not send empty message
      expect(mockAnonymousMessaging.sendAnonymousMessage).not.toHaveBeenCalled();

      // Try to send whitespace-only message
      await user.type(messageInput, '   ');
      await user.click(sendButton);
      
      // Should not send whitespace-only message
      expect(mockAnonymousMessaging.sendAnonymousMessage).not.toHaveBeenCalled();

      // Send valid message
      await user.clear(messageInput);
      await user.type(messageInput, 'Valid message');
      await user.click(sendButton);

      // Should send valid message
      await waitFor(() => {
        expect(mockAnonymousMessaging.sendAnonymousMessage).toHaveBeenCalledWith(
          mockIdentity.anonymousId,
          'anon_other_user',
          'Valid message',
          mockConversation.id,
          'text'
        );
      });
    });

    it('should maintain component state consistency', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <PairCodeManagementCenter />
        </TestWrapper>
      );

      // Initially should be in loading state
      expect(screen.getByText(/loading/i)).toBeInTheDocument();

      // Wait for data to load
      await waitFor(() => {
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
      });

      // Should show content
      expect(screen.getByText(/pair code management/i)).toBeInTheDocument();

      // Switch to create mode
      const generateButton = screen.getByRole('button', { name: /generate new/i });
      await user.click(generateButton);

      // Should show creation form
      expect(screen.getByText(/create new pair code/i)).toBeInTheDocument();

      // Cancel creation
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      // Should return to list view
      expect(screen.getByText(/pair code management/i)).toBeInTheDocument();
      expect(screen.queryByText(/create new pair code/i)).not.toBeInTheDocument();
    });
  });
});
