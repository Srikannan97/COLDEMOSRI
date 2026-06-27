import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import AnonymousMessagingHub from '../../src/components/messaging/AnonymousMessagingHub';
import MessageDeliveryStatus from '../../src/components/messaging/MessageDeliveryStatus';
import TypingIndicator from '../../src/components/messaging/TypingIndicator';
import ConversationList from '../../src/components/messaging/ConversationList';
import '@testing-library/jest-dom';

// Mock WebSocket
global.WebSocket = jest.fn().mockImplementation(() => ({
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  send: jest.fn(),
  close: jest.fn(),
  readyState: WebSocket.OPEN,
  CONNECTING: 0,
  OPEN: 1,
  CLOSING: 2,
  CLOSED: 3
}));

// Mock messaging services
jest.mock('../../src/lib/messaging', () => ({
  sendMessage: jest.fn(),
  getMessages: jest.fn(),
  subscribeToMessages: jest.fn(),
  unsubscribeFromMessages: jest.fn(),
  markAsRead: jest.fn(),
  deleteMessage: jest.fn()
}));

jest.mock('../../src/lib/encryption/message-encryption', () => ({
  encryptMessage: jest.fn(),
  decryptMessage: jest.fn(),
  generateKeyPair: jest.fn()
}));

jest.mock('../../src/lib/realtime/websocket-manager', () => ({
  WebSocketManager: {
    connect: jest.fn(),
    disconnect: jest.fn(),
    send: jest.fn(),
    subscribe: jest.fn(),
    unsubscribe: jest.fn(),
    isConnected: jest.fn().mockReturnValue(true)
  }
}));

describe('Real-time Messaging Components', () => {
  describe('AnonymousMessagingHub Component', () => {
    const mockProps = {
      coupleId: 'couple-1',
      userId: 'user-1',
      partnerLabel: 'A' as 'A' | 'B'
    };

    const mockMessages = [
      {
        id: 'msg-1',
        content: 'Hello, how are you today?',
        sender_id: 'user-1',
        recipient_id: 'user-2',
        couple_id: 'couple-1',
        created_at: new Date().toISOString(),
        status: 'delivered',
        is_encrypted: true,
        message_type: 'text',
        metadata: {}
      },
      {
        id: 'msg-2',
        content: 'I am doing well, thank you for asking!',
        sender_id: 'user-2',
        recipient_id: 'user-1',
        couple_id: 'couple-1',
        created_at: new Date(Date.now() - 60000).toISOString(),
        status: 'read',
        is_encrypted: true,
        message_type: 'text',
        metadata: {}
      }
    ];

    beforeEach(() => {
      const messaging = require('../../src/lib/messaging');
      messaging.getMessages.mockResolvedValue(mockMessages);
      messaging.sendMessage.mockResolvedValue({ 
        id: 'new-msg', 
        status: 'sent',
        created_at: new Date().toISOString()
      });
      messaging.subscribeToMessages.mockImplementation((callback) => {
        // Simulate real-time message
        setTimeout(() => {
          callback({
            id: 'real-time-msg',
            content: 'This is a real-time message',
            sender_id: 'user-2',
            recipient_id: 'user-1',
            couple_id: 'couple-1',
            created_at: new Date().toISOString(),
            status: 'delivered',
            is_encrypted: true,
            message_type: 'text',
            metadata: {}
          });
        }, 100);
        return 'subscription-1';
      });
    });

    it('should render messaging hub correctly', async () => {
      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/anonymous messaging|secure chat/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/type.*message|enter message/i)).toBeInTheDocument();
      });
    });

    it('should display existing messages', async () => {
      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Hello, how are you today?')).toBeInTheDocument();
        expect(screen.getByText('I am doing well, thank you for asking!')).toBeInTheDocument();
      });
    });

    it('should distinguish between sent and received messages', async () => {
      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      await waitFor(() => {
        const sentMessage = screen.getByText('Hello, how are you today?').closest('div');
        const receivedMessage = screen.getByText('I am doing well, thank you for asking!').closest('div');
        
        expect(sentMessage).toHaveClass(/sent|outgoing|right/);
        expect(receivedMessage).toHaveClass(/received|incoming|left/);
      });
    });

    it('should send new messages', async () => {
      const messaging = require('../../src/lib/messaging');
      
      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/type.*message|enter message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(messageInput, { target: { value: 'This is a test message' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(messaging.sendMessage).toHaveBeenCalledWith({
          content: 'This is a test message',
          couple_id: 'couple-1',
          sender_id: 'user-1',
          recipient_id: expect.any(String),
          message_type: 'text'
        });
      });

      expect(messageInput).toHaveValue('');
    });

    it('should handle Enter key for sending messages', async () => {
      const messaging = require('../../src/lib/messaging');

      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/type.*message|enter message/i);
      fireEvent.change(messageInput, { target: { value: 'Enter key test' } });
      fireEvent.keyDown(messageInput, { key: 'Enter', code: 'Enter' });

      await waitFor(() => {
        expect(messaging.sendMessage).toHaveBeenCalled();
      });
    });

    it('should prevent sending empty messages', () => {
      const messaging = require('../../src/lib/messaging');

      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      expect(messaging.sendMessage).not.toHaveBeenCalled();
    });

    it('should handle real-time message updates', async () => {
      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('This is a real-time message')).toBeInTheDocument();
      });
    });

    it('should show message timestamps', async () => {
      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/just now|minute ago|seconds ago/)).toBeInTheDocument();
      });
    });

    it('should handle message encryption', async () => {
      const encryption = require('../../src/lib/encryption/message-encryption');
      encryption.encryptMessage.mockResolvedValue('encrypted-content');

      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/type.*message|enter message/i);
      fireEvent.change(messageInput, { target: { value: 'Secret message' } });
      fireEvent.submit(messageInput.closest('form'));

      await waitFor(() => {
        expect(encryption.encryptMessage).toHaveBeenCalledWith('Secret message');
      });
    });

    it('should handle connection errors', async () => {
      const messaging = require('../../src/lib/messaging');
      messaging.subscribeToMessages.mockImplementation(() => {
        throw new Error('Connection failed');
      });

      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/connection error|unable to connect/i)).toBeInTheDocument();
      });
    });

    it('should limit message length', () => {
      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/type.*message|enter message/i);
      const longMessage = 'a'.repeat(1000);
      
      fireEvent.change(messageInput, { target: { value: longMessage } });
      
      expect(messageInput.value.length).toBeLessThanOrEqual(500);
    });

    it('should scroll to bottom on new messages', async () => {
      const scrollSpy = jest.fn();
      Element.prototype.scrollTo = scrollSpy;

      render(
        <Router>
          <AnonymousMessagingHub {...mockProps} />
        </Router>
      );

      await waitFor(() => {
        expect(scrollSpy).toHaveBeenCalled();
      });
    });
  });

  describe('MessageDeliveryStatus Component', () => {
    const mockProps = {
      messageId: 'msg-1',
      status: 'delivered' as const,
      timestamp: new Date().toISOString(),
      retryCount: 0
    };

    it('should render delivery status correctly', () => {
      render(<MessageDeliveryStatus {...mockProps} />);
      
      expect(screen.getByText(/delivered/i)).toBeInTheDocument();
      expect(screen.getByTestId('delivery-status') || screen.querySelector('[data-status="delivered"]')).toBeInTheDocument();
    });

    it('should show different status icons', () => {
      const statuses = ['sent', 'delivered', 'read', 'failed'] as const;
      
      statuses.forEach(status => {
        const { rerender } = render(<MessageDeliveryStatus {...mockProps} status={status} />);
        
        expect(screen.getByText(new RegExp(status, 'i'))).toBeInTheDocument();
        
        rerender(<div />); // Clear between tests
      });
    });

    it('should handle failed message status', () => {
      render(<MessageDeliveryStatus {...mockProps} status="failed" />);
      
      expect(screen.getByText(/failed|error/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /retry|resend/i })).toBeInTheDocument();
    });

    it('should show retry count for failed messages', () => {
      render(<MessageDeliveryStatus {...mockProps} status="failed" retryCount={2} />);
      
      expect(screen.getByText(/retry.*2|attempt.*2/i)).toBeInTheDocument();
    });

    it('should handle retry action', () => {
      const mockRetry = jest.fn();
      render(
        <MessageDeliveryStatus 
          {...mockProps} 
          status="failed" 
          onRetry={mockRetry}
        />
      );
      
      const retryButton = screen.getByRole('button', { name: /retry|resend/i });
      fireEvent.click(retryButton);
      
      expect(mockRetry).toHaveBeenCalledWith('msg-1');
    });

    it('should show appropriate timestamps', () => {
      render(<MessageDeliveryStatus {...mockProps} />);
      
      expect(screen.getByText(/just now|second|minute/)).toBeInTheDocument();
    });

    it('should update status in real-time', () => {
      const { rerender } = render(<MessageDeliveryStatus {...mockProps} status="sent" />);
      
      expect(screen.getByText(/sent/i)).toBeInTheDocument();
      
      rerender(<MessageDeliveryStatus {...mockProps} status="delivered" />);
      
      expect(screen.getByText(/delivered/i)).toBeInTheDocument();
    });

    it('should handle missing timestamp', () => {
      render(<MessageDeliveryStatus {...mockProps} timestamp={undefined} />);
      
      expect(screen.queryByText(/error|invalid/)).not.toBeInTheDocument();
    });

    it('should show encryption status', () => {
      render(<MessageDeliveryStatus {...mockProps} isEncrypted={true} />);
      
      expect(screen.getByTitle(/encrypted|secure/i)).toBeInTheDocument();
    });
  });

  describe('TypingIndicator Component', () => {
    const mockProps = {
      isTyping: true,
      userNames: ['Partner'],
      partnerLabel: 'A' as 'A' | 'B'
    };

    it('should render typing indicator when active', () => {
      render(<TypingIndicator {...mockProps} />);
      
      expect(screen.getByText(/Partner.*typing|typing/i)).toBeInTheDocument();
      expect(screen.getByTestId('typing-dots') || screen.querySelector('.animate-pulse')).toBeInTheDocument();
    });

    it('should not render when not typing', () => {
      render(<TypingIndicator {...mockProps} isTyping={false} />);
      
      expect(screen.queryByText(/typing/i)).not.toBeInTheDocument();
    });

    it('should handle multiple users typing', () => {
      render(<TypingIndicator {...mockProps} userNames={['Partner A', 'Partner B']} />);
      
      expect(screen.getByText(/Partner A.*Partner B.*typing/i)).toBeInTheDocument();
    });

    it('should show anonymous labels', () => {
      render(<TypingIndicator {...mockProps} useAnonymous={true} />);
      
      expect(screen.getByText(/Partner.*typing/i)).toBeInTheDocument();
    });

    it('should animate typing dots', () => {
      render(<TypingIndicator {...mockProps} />);
      
      const dots = screen.getByTestId('typing-dots') || screen.querySelector('.animate-pulse');
      expect(dots).toHaveClass(/animate/);
    });

    it('should handle WebSocket typing events', () => {
      const mockWebSocket = new WebSocket('ws://test');
      const addEventListener = mockWebSocket.addEventListener as jest.Mock;

      render(
        <TypingIndicator 
          {...mockProps} 
          webSocketConnection={mockWebSocket}
        />
      );

      expect(addEventListener).toHaveBeenCalledWith('message', expect.any(Function));
    });

    it('should timeout typing indicator', async () => {
      jest.useFakeTimers();
      
      const { rerender } = render(<TypingIndicator {...mockProps} />);
      
      expect(screen.getByText(/typing/i)).toBeInTheDocument();
      
      // Simulate no typing events for timeout period
      act(() => {
        jest.advanceTimersByTime(3000);
      });
      
      rerender(<TypingIndicator {...mockProps} isTyping={false} />);
      
      expect(screen.queryByText(/typing/i)).not.toBeInTheDocument();
      
      jest.useRealTimers();
    });

    it('should handle rapid typing state changes', () => {
      const { rerender } = render(<TypingIndicator {...mockProps} isTyping={false} />);
      
      // Rapid state changes
      for (let i = 0; i < 10; i++) {
        rerender(<TypingIndicator {...mockProps} isTyping={i % 2 === 0} />);
      }
      
      expect(screen.queryByText(/typing/i)).not.toBeInTheDocument();
    });

    it('should clean up event listeners', () => {
      const mockWebSocket = new WebSocket('ws://test');
      const removeEventListener = mockWebSocket.removeEventListener as jest.Mock;

      const { unmount } = render(
        <TypingIndicator 
          {...mockProps} 
          webSocketConnection={mockWebSocket}
        />
      );

      unmount();

      expect(removeEventListener).toHaveBeenCalled();
    });
  });

  describe('ConversationList Component', () => {
    const mockConversations = [
      {
        id: 'conv-1',
        partner_id: 'user-2',
        partner_name: 'Partner A',
        last_message: 'How are you doing today?',
        last_message_time: new Date().toISOString(),
        unread_count: 2,
        is_active: true,
        conversation_type: 'private'
      },
      {
        id: 'conv-2',
        partner_id: 'user-3',
        partner_name: 'Partner B',
        last_message: 'See you tomorrow!',
        last_message_time: new Date(Date.now() - 3600000).toISOString(),
        unread_count: 0,
        is_active: false,
        conversation_type: 'private'
      }
    ];

    beforeEach(() => {
      const messaging = require('../../src/lib/messaging');
      messaging.getMessages.mockResolvedValue(mockConversations);
    });

    it('should render conversation list', async () => {
      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Partner A')).toBeInTheDocument();
        expect(screen.getByText('Partner B')).toBeInTheDocument();
        expect(screen.getByText('How are you doing today?')).toBeInTheDocument();
        expect(screen.getByText('See you tomorrow!')).toBeInTheDocument();
      });
    });

    it('should show unread message counts', async () => {
      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('2')).toBeInTheDocument(); // Unread count
      });
    });

    it('should highlight active conversations', async () => {
      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        const activeConv = screen.getByText('Partner A').closest('div');
        expect(activeConv).toHaveClass(/active|selected/);
      });
    });

    it('should show relative timestamps', async () => {
      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/just now|minute|hour/)).toBeInTheDocument();
      });
    });

    it('should handle conversation selection', async () => {
      const mockOnSelect = jest.fn();
      
      render(
        <Router>
          <ConversationList userId="user-1" onConversationSelect={mockOnSelect} />
        </Router>
      );

      await waitFor(() => {
        const conversation = screen.getByText('Partner A');
        fireEvent.click(conversation);
        expect(mockOnSelect).toHaveBeenCalledWith('conv-1');
      });
    });

    it('should filter conversations by search', async () => {
      render(
        <Router>
          <ConversationList userId="user-1" searchTerm="Partner A" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Partner A')).toBeInTheDocument();
        expect(screen.queryByText('Partner B')).not.toBeInTheDocument();
      });
    });

    it('should sort conversations by last message time', async () => {
      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        const conversations = screen.getAllByRole('listitem') || screen.getAllByTestId('conversation-item');
        expect(conversations[0]).toHaveTextContent('Partner A'); // More recent
        expect(conversations[1]).toHaveTextContent('Partner B'); // Older
      });
    });

    it('should handle empty conversation list', async () => {
      const messaging = require('../../src/lib/messaging');
      messaging.getMessages.mockResolvedValue([]);

      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/no conversations|start chatting/i)).toBeInTheDocument();
      });
    });

    it('should handle loading state', () => {
      const messaging = require('../../src/lib/messaging');
      messaging.getMessages.mockImplementation(() => new Promise(() => {})); // Never resolves

      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      expect(screen.getByText(/loading conversations|loading/i)).toBeInTheDocument();
    });

    it('should handle conversation errors', async () => {
      const messaging = require('../../src/lib/messaging');
      messaging.getMessages.mockRejectedValue(new Error('Failed to load conversations'));

      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/error loading|failed to load/i)).toBeInTheDocument();
      });
    });

    it('should update in real-time', async () => {
      const messaging = require('../../src/lib/messaging');
      
      render(
        <Router>
          <ConversationList userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Partner A')).toBeInTheDocument();
      });

      // Simulate real-time update
      act(() => {
        // Trigger re-render with new data
        messaging.getMessages.mockResolvedValue([
          ...mockConversations,
          {
            id: 'conv-3',
            partner_id: 'user-4',
            partner_name: 'New Partner',
            last_message: 'Hello there!',
            last_message_time: new Date().toISOString(),
            unread_count: 1,
            is_active: false,
            conversation_type: 'private'
          }
        ]);
      });

      await waitFor(() => {
        expect(screen.getByText('New Partner')).toBeInTheDocument();
      });
    });
  });

  describe('Messaging Integration', () => {
    it('should handle WebSocket disconnection gracefully', async () => {
      const mockWebSocket = new WebSocket('ws://test') as jest.Mocked<WebSocket>;
      mockWebSocket.readyState = WebSocket.CLOSED;

      render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
            webSocketConnection={mockWebSocket}
          />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/connection lost|disconnected/i)).toBeInTheDocument();
      });
    });

    it('should handle message threading', async () => {
      const threadedMessages = [
        {
          id: 'msg-1',
          content: 'Original message',
          thread_id: null,
          sender_id: 'user-1',
          recipient_id: 'user-2',
          couple_id: 'couple-1',
          created_at: new Date().toISOString(),
          status: 'delivered',
          is_encrypted: true,
          message_type: 'text',
          metadata: {}
        },
        {
          id: 'msg-2',
          content: 'Reply to original',
          thread_id: 'msg-1',
          sender_id: 'user-2',
          recipient_id: 'user-1',
          couple_id: 'couple-1',
          created_at: new Date().toISOString(),
          status: 'delivered',
          is_encrypted: true,
          message_type: 'text',
          metadata: {}
        }
      ];

      const messaging = require('../../src/lib/messaging');
      messaging.getMessages.mockResolvedValue(threadedMessages);

      render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
            enableThreads={true}
          />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Original message')).toBeInTheDocument();
        expect(screen.getByText('Reply to original')).toBeInTheDocument();
        
        // Should show thread indicator
        expect(screen.getByTestId('thread-indicator') || screen.querySelector('.thread')).toBeInTheDocument();
      });
    });

    it('should handle message reactions', async () => {
      render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
            enableReactions={true}
          />
        </Router>
      );

      await waitFor(() => {
        const message = screen.getByText('Hello, how are you today?');
        const reactionButton = message.closest('div')?.querySelector('[title="Add reaction"]');
        
        if (reactionButton) {
          fireEvent.click(reactionButton);
          expect(screen.getByText(/❤️|👍|😊/)).toBeInTheDocument();
        }
      });
    });

    it('should handle message search', async () => {
      render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
            enableSearch={true}
          />
        </Router>
      );

      const searchInput = screen.getByPlaceholderText(/search messages/i);
      fireEvent.change(searchInput, { target: { value: 'hello' } });

      await waitFor(() => {
        // Should highlight or filter messages containing 'hello'
        expect(screen.getByText('Hello, how are you today?')).toBeInTheDocument();
      });
    });

    it('should handle batch message operations', async () => {
      const messaging = require('../../src/lib/messaging');

      render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
            enableBatchOperations={true}
          />
        </Router>
      );

      // Select multiple messages
      const checkboxes = screen.getAllByRole('checkbox');
      fireEvent.click(checkboxes[0]);
      fireEvent.click(checkboxes[1]);

      const deleteButton = screen.getByText(/delete selected/i);
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(messaging.deleteMessage).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Performance and Optimization', () => {
    it('should virtualize long message lists', async () => {
      const manyMessages = Array.from({ length: 1000 }, (_, i) => ({
        id: `msg-${i}`,
        content: `Message ${i}`,
        sender_id: i % 2 === 0 ? 'user-1' : 'user-2',
        recipient_id: i % 2 === 0 ? 'user-2' : 'user-1',
        couple_id: 'couple-1',
        created_at: new Date().toISOString(),
        status: 'delivered',
        is_encrypted: true,
        message_type: 'text',
        metadata: {}
      }));

      const messaging = require('../../src/lib/messaging');
      messaging.getMessages.mockResolvedValue(manyMessages);

      render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
            enableVirtualization={true}
          />
        </Router>
      );

      await waitFor(() => {
        // Should only render visible messages
        const renderedMessages = screen.getAllByText(/Message \d+/);
        expect(renderedMessages.length).toBeLessThan(100);
      });
    });

    it('should debounce typing indicators', async () => {
      const mockSend = jest.fn();
      global.WebSocket = jest.fn().mockImplementation(() => ({
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        send: mockSend,
        close: jest.fn(),
        readyState: WebSocket.OPEN
      }));

      render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
          />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/type.*message/i);
      
      // Rapid typing
      for (let i = 0; i < 10; i++) {
        fireEvent.change(messageInput, { target: { value: `text${i}` } });
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      // Should debounce and only send a few typing indicators
      expect(mockSend).toHaveBeenCalledTimes(1);
    });

    it('should handle memory cleanup on unmount', () => {
      const messaging = require('../../src/lib/messaging');
      const unsubscribe = jest.fn();
      messaging.subscribeToMessages.mockReturnValue(unsubscribe);

      const { unmount } = render(
        <Router>
          <AnonymousMessagingHub 
            coupleId="couple-1" 
            userId="user-1" 
            partnerLabel="A"
          />
        </Router>
      );

      unmount();

      expect(unsubscribe).toHaveBeenCalled();
    });
  });
});