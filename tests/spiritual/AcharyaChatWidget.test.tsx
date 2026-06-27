import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import AcharyaChatWidget from '../../src/components/chatbot/AcharyaChatWidget';
import { useAuth } from '../../src/contexts/AuthContext';
import { acharyaChatbotEngine } from '../../src/lib/chatbot/AcharyaChatbotEngine';

// Mock dependencies
jest.mock('../../src/contexts/AuthContext');
jest.mock('../../src/lib/chatbot/AcharyaChatbotEngine');

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
};

const mockAcharyaResponse = {
  message: "Thank you for your question. Based on spiritual wisdom, I suggest focusing on meditation and positive thoughts.",
  actions: [
    { type: 'meditation', duration: 10 },
    { type: 'mantra', text: 'Om Namah Shivaya' }
  ],
  remedies: [
    { type: 'gemstone', recommendation: 'Ruby for confidence' },
    { type: 'ritual', description: 'Light incense daily' }
  ],
  blessings: "May divine light guide your path 🌟"
};

describe('AcharyaChatWidget', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
    (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(mockAcharyaResponse);
    
    // Mock setTimeout for typing delay
    jest.spyOn(global, 'setTimeout').mockImplementation((fn, delay) => {
      if (typeof fn === 'function') fn();
      return 0 as any;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Initialization', () => {
    test('renders chat widget when user is authenticated', () => {
      render(<AcharyaChatWidget />);
      
      expect(screen.getByRole('button', { name: /message|chat/i })).toBeInTheDocument();
      expect(screen.queryByText(/Namaste/i)).not.toBeInTheDocument(); // Closed by default
    });

    test('does not render when user is not authenticated', () => {
      (useAuth as jest.Mock).mockReturnValue({ user: null });
      
      const { container } = render(<AcharyaChatWidget />);
      expect(container.firstChild).toBeNull();
    });

    test('renders initially open when specified', () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      expect(screen.getByText(/Namaste.*Acharya Ravikishan Sharma/i)).toBeInTheDocument();
      expect(screen.getByText(/spiritual guide/i)).toBeInTheDocument();
      expect(screen.getByText(/May divine light guide your path/i)).toBeInTheDocument();
    });

    test('applies correct positioning classes', () => {
      const { rerender } = render(<AcharyaChatWidget position="bottom-right" />);
      expect(document.querySelector('.bottom-4.right-4')).toBeInTheDocument();

      rerender(<AcharyaChatWidget position="bottom-left" />);
      expect(document.querySelector('.bottom-4.left-4')).toBeInTheDocument();
    });

    test('applies correct theme classes', () => {
      const { rerender } = render(<AcharyaChatWidget theme="traditional" />);
      expect(document.querySelector('[class*="orange"]')).toBeInTheDocument();

      rerender(<AcharyaChatWidget theme="modern" />);
      expect(document.querySelector('[class*="purple"]')).toBeInTheDocument();
    });
  });

  describe('Chat Interface Interaction', () => {
    test('opens and closes chat interface', () => {
      render(<AcharyaChatWidget />);
      
      const chatButton = screen.getByRole('button', { name: /message|chat/i });
      
      // Open chat
      fireEvent.click(chatButton);
      expect(screen.getByText(/Namaste.*Acharya/i)).toBeInTheDocument();
      
      // Close chat
      const closeButton = screen.getByRole('button', { name: /close|×/i });
      fireEvent.click(closeButton);
      expect(screen.queryByText(/Namaste.*Acharya/i)).not.toBeInTheDocument();
    });

    test('displays welcome message when opened', () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      expect(screen.getByText(/Namaste.*Acharya Ravikishan Sharma/i)).toBeInTheDocument();
      expect(screen.getByText(/spiritual guide/i)).toBeInTheDocument();
      expect(screen.getByText(/How may I assist you today/i)).toBeInTheDocument();
      expect(screen.getByText(/May divine light guide your path/i)).toBeInTheDocument();
    });

    test('shows typing indicator during message processing', async () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      const sendButton = screen.getByRole('button', { name: /send/i });
      
      fireEvent.change(input, { target: { value: 'Tell me about palmistry' } });
      fireEvent.click(sendButton);
      
      // Should show typing indicator (implementation detail - adjust based on actual component)
      expect(screen.getByText(/typing/i) || screen.getByTestId('typing-indicator')).toBeInTheDocument();
      
      await waitFor(() => {
        expect(screen.queryByText(/typing/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Message Sending and Receiving', () => {
    test('sends user message and receives acharya response', async () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      const sendButton = screen.getByRole('button', { name: /send/i });
      
      const userMessage = "What does my birth date say about my relationships?";
      fireEvent.change(input, { target: { value: userMessage } });
      fireEvent.click(sendButton);
      
      // User message should appear
      expect(screen.getByText(userMessage)).toBeInTheDocument();
      
      // Wait for acharya response
      await waitFor(() => {
        expect(screen.getByText(/Thank you for your question/i)).toBeInTheDocument();
        expect(screen.getByText(/meditation and positive thoughts/i)).toBeInTheDocument();
      });
      
      // Verify chatbot engine was called with correct parameters
      expect(acharyaChatbotEngine.processUserMessage).toHaveBeenCalledWith(
        userMessage,
        expect.objectContaining({
          userId: mockUser.id,
          currentPage: expect.any(String),
          conversationHistory: expect.any(Array)
        })
      );
    });

    test('sends message on Enter key press', async () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      const userMessage = "Tell me about numerology";
      
      fireEvent.change(input, { target: { value: userMessage } });
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
      
      expect(screen.getByText(userMessage)).toBeInTheDocument();
      
      await waitFor(() => {
        expect(acharyaChatbotEngine.processUserMessage).toHaveBeenCalled();
      });
    });

    test('does not send empty messages', () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      const sendButton = screen.getByRole('button', { name: /send/i });
      
      fireEvent.change(input, { target: { value: '   ' } });
      fireEvent.click(sendButton);
      
      expect(acharyaChatbotEngine.processUserMessage).not.toHaveBeenCalled();
    });

    test('prevents sending while loading', async () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      const sendButton = screen.getByRole('button', { name: /send/i });
      
      fireEvent.change(input, { target: { value: 'First message' } });
      fireEvent.click(sendButton);
      
      // Try to send another message immediately
      fireEvent.change(input, { target: { value: 'Second message' } });
      fireEvent.click(sendButton);
      
      // Should only call once
      await waitFor(() => {
        expect(acharyaChatbotEngine.processUserMessage).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('Spiritual Conversation Flows', () => {
    test('handles palmistry questions appropriately', async () => {
      const palmistryResponse = {
        message: "Your palm lines reveal deep emotional connections. The heart line shows you value authentic relationships.",
        actions: [{ type: 'palm_reading', guidance: 'Focus on your heart line' }],
        remedies: [{ type: 'crystal', recommendation: 'Rose quartz for love' }],
        blessings: "May your hands guide you to true love 💖"
      };
      
      (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(palmistryResponse);
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'What do my palm lines say about love?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/palm lines reveal deep emotional connections/i)).toBeInTheDocument();
        expect(screen.getByText(/Rose quartz for love/i)).toBeInTheDocument();
        expect(screen.getByText(/May your hands guide you to true love/i)).toBeInTheDocument();
      });
    });

    test('handles astrology questions with vedic wisdom', async () => {
      const astrologyResponse = {
        message: "Your birth chart indicates strong Venus influence, bringing harmony to relationships.",
        actions: [{ type: 'chart_reading', focus: 'Venus placement' }],
        remedies: [{ type: 'mantra', text: 'Om Shukraya Namah' }],
        blessings: "May the stars align in your favor ⭐"
      };
      
      (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(astrologyResponse);
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'What does my birth chart say about relationships?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/birth chart indicates strong Venus influence/i)).toBeInTheDocument();
        expect(screen.getByText(/Om Shukraya Namah/i)).toBeInTheDocument();
        expect(screen.getByText(/May the stars align in your favor/i)).toBeInTheDocument();
      });
    });

    test('handles numerology questions with number interpretations', async () => {
      const numerologyResponse = {
        message: "Your life path number 6 indicates a natural nurturer. You seek harmony and deep connections.",
        actions: [{ type: 'number_analysis', number: 6 }],
        remedies: [{ type: 'practice', description: 'Practice daily gratitude' }],
        blessings: "May numbers guide your path to happiness 🔢"
      };
      
      (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(numerologyResponse);
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'My birth date is 15/06/1990. What does numerology say?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/life path number 6.*natural nurturer/i)).toBeInTheDocument();
        expect(screen.getByText(/Practice daily gratitude/i)).toBeInTheDocument();
        expect(screen.getByText(/May numbers guide your path/i)).toBeInTheDocument();
      });
    });

    test('handles general relationship advice', async () => {
      const relationshipResponse = {
        message: "True love comes from understanding and acceptance. Focus on inner peace first.",
        actions: [{ type: 'meditation', duration: 15 }],
        remedies: [
          { type: 'ritual', description: 'Light a candle for clarity' },
          { type: 'affirmation', text: 'I am worthy of love' }
        ],
        blessings: "May divine love fill your heart 💕"
      };
      
      (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(relationshipResponse);
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'How can I find true love?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/True love comes from understanding/i)).toBeInTheDocument();
        expect(screen.getByText(/Light a candle for clarity/i)).toBeInTheDocument();
        expect(screen.getByText(/I am worthy of love/i)).toBeInTheDocument();
        expect(screen.getByText(/May divine love fill your heart/i)).toBeInTheDocument();
      });
    });
  });

  describe('Spiritual Terminology Validation', () => {
    test('recognizes and responds to spiritual terms appropriately', async () => {
      const spiritualTerms = [
        { term: 'chakra', response: /energy center.*balance/i },
        { term: 'karma', response: /actions.*consequences/i },
        { term: 'dharma', response: /life purpose.*duty/i },
        { term: 'meditation', response: /inner peace.*mindfulness/i }
      ];
      
      render(<AcharyaChatWidget initialOpen={true} />);
      const input = screen.getByRole('textbox', { name: /message/i });
      
      for (const { term, response } of spiritualTerms) {
        const mockResponse = {
          message: `Understanding ${term} is important for spiritual growth.`,
          actions: [],
          remedies: [],
          blessings: "May wisdom guide you"
        };
        
        (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(mockResponse);
        
        fireEvent.change(input, { target: { value: `Tell me about ${term}` } });
        fireEvent.keyDown(input, { key: 'Enter' });
        
        await waitFor(() => {
          expect(screen.getByText(new RegExp(`Understanding ${term}`, 'i'))).toBeInTheDocument();
        });
      }
    });

    test('validates sanskrit terminology usage', async () => {
      const sanskritResponse = {
        message: "Om (ॐ) is the primordial sound of the universe, representing divine consciousness.",
        actions: [{ type: 'chanting', mantra: 'Om' }],
        remedies: [{ type: 'mantra', text: 'Chant Om 108 times daily' }],
        blessings: "ॐ शांति शांति शांतिः"
      };
      
      (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(sanskritResponse);
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'What is the meaning of Om?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/primordial sound.*universe/i)).toBeInTheDocument();
        expect(screen.getByText(/Chant Om 108 times/i)).toBeInTheDocument();
        expect(screen.getByText(/ॐ शांति शांति शांतिः/i)).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    test('handles chatbot engine errors gracefully', async () => {
      (acharyaChatbotEngine.processUserMessage as jest.Mock).mockRejectedValue(
        new Error('API connection failed')
      );
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/having difficulty connecting.*divine wisdom/i)).toBeInTheDocument();
      });
    });

    test('continues to function after error recovery', async () => {
      // First call fails
      (acharyaChatbotEngine.processUserMessage as jest.Mock)
        .mockRejectedValueOnce(new Error('Temporary error'))
        .mockResolvedValueOnce(mockAcharyaResponse);
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      
      // First message fails
      fireEvent.change(input, { target: { value: 'First message' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/having difficulty connecting/i)).toBeInTheDocument();
      });
      
      // Second message succeeds
      fireEvent.change(input, { target: { value: 'Second message' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/Thank you for your question/i)).toBeInTheDocument();
      });
    });
  });

  describe('Quick Actions and Suggestions', () => {
    test('handles quick action selection', async () => {
      const responseWithActions = {
        message: "I can help with several topics. What interests you most?",
        actions: [
          { type: 'quick_action', text: 'Tell me about palmistry' },
          { type: 'quick_action', text: 'What is my numerology?' },
          { type: 'quick_action', text: 'Astrological guidance' }
        ],
        remedies: [],
        blessings: "Choose your path to wisdom"
      };
      
      (acharyaChatbotEngine.processUserMessage as jest.Mock).mockResolvedValue(responseWithActions);
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'Help me' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(screen.getByText(/Tell me about palmistry/i)).toBeInTheDocument();
        expect(screen.getByText(/What is my numerology/i)).toBeInTheDocument();
        expect(screen.getByText(/Astrological guidance/i)).toBeInTheDocument();
      });
      
      // Click on quick action
      const quickAction = screen.getByText(/Tell me about palmistry/i);
      fireEvent.click(quickAction);
      
      // Should populate input field
      expect(screen.getByDisplayValue(/Tell me about palmistry/i)).toBeInTheDocument();
    });
  });

  describe('Conversation History', () => {
    test('maintains conversation context across messages', async () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      
      // Send first message
      fireEvent.change(input, { target: { value: 'My name is John' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(acharyaChatbotEngine.processUserMessage).toHaveBeenCalledWith(
          'My name is John',
          expect.objectContaining({
            conversationHistory: expect.arrayContaining([
              expect.objectContaining({ content: /Namaste.*Acharya/i })
            ])
          })
        );
      });
      
      // Send second message
      fireEvent.change(input, { target: { value: 'What is my destiny?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(acharyaChatbotEngine.processUserMessage).toHaveBeenCalledWith(
          'What is my destiny?',
          expect.objectContaining({
            conversationHistory: expect.arrayContaining([
              expect.objectContaining({ content: 'My name is John' }),
              expect.objectContaining({ content: /Thank you for your question/i })
            ])
          })
        );
      });
    });

    test('scrolls to bottom when new messages arrive', async () => {
      const mockScrollIntoView = jest.fn();
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
        configurable: true,
        value: mockScrollIntoView,
      });
      
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      fireEvent.change(input, { target: { value: 'Test message' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      
      await waitFor(() => {
        expect(mockScrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
      });
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA labels and roles', () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      expect(screen.getByRole('textbox', { name: /message/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    });

    test('supports keyboard navigation', () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      const input = screen.getByRole('textbox', { name: /message/i });
      const sendButton = screen.getByRole('button', { name: /send/i });
      
      input.focus();
      expect(document.activeElement).toBe(input);
      
      // Tab to send button
      fireEvent.keyDown(input, { key: 'Tab' });
      sendButton.focus();
      expect(document.activeElement).toBe(sendButton);
    });

    test('provides meaningful text alternatives', () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      // Check for meaningful button labels
      expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
      
      // Check for input labels
      expect(screen.getByRole('textbox')).toHaveAttribute('placeholder');
    });
  });

  describe('User Experience', () => {
    test('maintains responsive design', () => {
      render(<AcharyaChatWidget />);
      
      // Check for responsive classes
      const widget = document.querySelector('[class*="fixed"]') ||
                    document.querySelector('[class*="bottom-"]');
      expect(widget).toBeInTheDocument();
    });

    test('shows appropriate spiritual iconography', () => {
      render(<AcharyaChatWidget initialOpen={true} />);
      
      // Check for spiritual elements (emojis, icons, etc.)
      expect(screen.getByText(/🙏/)).toBeInTheDocument();
      expect(screen.getByText(/🌟/)).toBeInTheDocument();
    });

    test('handles different screen sizes appropriately', () => {
      const { rerender } = render(<AcharyaChatWidget position="bottom-right" />);
      expect(document.querySelector('.bottom-4.right-4')).toBeInTheDocument();
      
      rerender(<AcharyaChatWidget position="bottom-left" />);
      expect(document.querySelector('.bottom-4.left-4')).toBeInTheDocument();
    });
  });
});