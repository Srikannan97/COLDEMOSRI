import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import DailyInsightsFeed from '../../src/components/ai/DailyInsightsFeed';
import AcharyaChatWidget from '../../src/components/chatbot/AcharyaChatWidget';
import SmartGoalSetter from '../../src/components/ai/SmartGoalSetter';
import LivePredictionUpdates from '../../src/components/realtime/LivePredictionUpdates';
import '@testing-library/jest-dom';

// Mock AI services
jest.mock('../../src/lib/ai/insights-engine', () => ({
  generateDailyInsights: jest.fn(),
  analyzeUserBehavior: jest.fn(),
  predictRelationshipTrends: jest.fn()
}));

jest.mock('../../src/lib/chatbot/AcharyaChatbotEngine', () => ({
  AcharyaChatbotEngine: {
    processMessage: jest.fn(),
    getConversationHistory: jest.fn(),
    generateResponse: jest.fn()
  }
}));

jest.mock('../../src/lib/ai/goal-engine', () => ({
  generateSmartGoals: jest.fn(),
  analyzeGoalProgress: jest.fn(),
  suggestGoalAdjustments: jest.fn()
}));

jest.mock('../../src/lib/realtime/subscription-manager', () => ({
  subscribeToUpdates: jest.fn(),
  unsubscribeFromUpdates: jest.fn()
}));

// Mock WebSocket for real-time features
global.WebSocket = jest.fn().mockImplementation(() => ({
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  send: jest.fn(),
  close: jest.fn(),
  readyState: WebSocket.OPEN
}));

describe('AI-Powered Features', () => {
  describe('DailyInsightsFeed Component', () => {
    const mockInsights = [
      {
        id: '1',
        type: 'behavioral',
        title: 'Communication Pattern Insight',
        content: 'Your communication frequency has increased by 25% this week',
        confidence: 0.89,
        timestamp: new Date().toISOString(),
        category: 'communication',
        actionable: true,
        recommendations: ['Continue this positive trend', 'Try deeper conversations']
      },
      {
        id: '2',
        type: 'predictive',
        title: 'Relationship Forecast',
        content: 'Based on your recent interactions, relationship satisfaction may improve',
        confidence: 0.76,
        timestamp: new Date().toISOString(),
        category: 'prediction',
        actionable: false,
        recommendations: []
      }
    ];

    beforeEach(() => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      generateDailyInsights.mockResolvedValue(mockInsights);
    });

    it('should render insights feed correctly', async () => {
      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Daily AI Insights')).toBeInTheDocument();
        expect(screen.getByText('Communication Pattern Insight')).toBeInTheDocument();
        expect(screen.getByText('Relationship Forecast')).toBeInTheDocument();
      });
    });

    it('should display confidence scores', async () => {
      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/89% confidence/)).toBeInTheDocument();
        expect(screen.getByText(/76% confidence/)).toBeInTheDocument();
      });
    });

    it('should show actionable recommendations', async () => {
      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Continue this positive trend')).toBeInTheDocument();
        expect(screen.getByText('Try deeper conversations')).toBeInTheDocument();
      });
    });

    it('should handle loading state', () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      generateDailyInsights.mockImplementation(() => new Promise(() => {})); // Never resolves

      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      expect(screen.getByText(/generating insights|loading/i)).toBeInTheDocument();
    });

    it('should handle error state', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      generateDailyInsights.mockRejectedValue(new Error('AI service unavailable'));

      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/unable to load insights|error/i)).toBeInTheDocument();
      });
    });

    it('should refresh insights on demand', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      
      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Communication Pattern Insight')).toBeInTheDocument();
      });

      const refreshButton = screen.getByRole('button', { name: /refresh|reload/i });
      fireEvent.click(refreshButton);

      expect(generateDailyInsights).toHaveBeenCalledTimes(2);
    });

    it('should categorize insights correctly', async () => {
      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Communication')).toBeInTheDocument();
        expect(screen.getByText('Prediction')).toBeInTheDocument();
      });
    });

    it('should handle empty insights', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      generateDailyInsights.mockResolvedValue([]);

      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/no insights available|check back later/i)).toBeInTheDocument();
      });
    });
  });

  describe('AcharyaChatWidget Component', () => {
    const mockChatEngine = require('../../src/lib/chatbot/AcharyaChatbotEngine').AcharyaChatbotEngine;

    const mockConversation = [
      {
        id: '1',
        type: 'user',
        message: 'How can I improve my relationship communication?',
        timestamp: new Date().toISOString()
      },
      {
        id: '2',
        type: 'acharya',
        message: 'Based on ancient wisdom and modern psychology, active listening is fundamental to good communication...',
        timestamp: new Date().toISOString(),
        confidence: 0.92,
        sources: ['Vedic texts', 'Modern psychology research']
      }
    ];

    beforeEach(() => {
      mockChatEngine.getConversationHistory.mockResolvedValue(mockConversation);
      mockChatEngine.processMessage.mockResolvedValue({
        response: 'That is a great question about relationship communication...',
        confidence: 0.88,
        sources: ['Ayurveda', 'Relationship counseling']
      });
    });

    it('should render chat widget correctly', async () => {
      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      expect(screen.getByText(/acharya chat|spiritual advisor/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/ask me anything|type your message/i)).toBeInTheDocument();
    });

    it('should display conversation history', async () => {
      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('How can I improve my relationship communication?')).toBeInTheDocument();
        expect(screen.getByText(/active listening is fundamental/)).toBeInTheDocument();
      });
    });

    it('should handle sending new messages', async () => {
      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/ask me anything|type your message/i);
      const sendButton = screen.getByRole('button', { name: /send/i });

      fireEvent.change(messageInput, { target: { value: 'What is the meaning of love?' } });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(mockChatEngine.processMessage).toHaveBeenCalledWith('What is the meaning of love?', 'user-1');
      });
    });

    it('should show typing indicator during response', async () => {
      mockChatEngine.processMessage.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          response: 'Love is...',
          confidence: 0.9,
          sources: []
        }), 1000))
      );

      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/ask me anything|type your message/i);
      fireEvent.change(messageInput, { target: { value: 'Test message' } });
      fireEvent.submit(messageInput.closest('form'));

      expect(screen.getByText(/acharya is typing|thinking/i)).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.queryByText(/acharya is typing|thinking/i)).not.toBeInTheDocument();
      });
    });

    it('should display confidence scores for AI responses', async () => {
      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/92% confidence|confidence: 92%/)).toBeInTheDocument();
      });
    });

    it('should show knowledge sources', async () => {
      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/vedic texts/i)).toBeInTheDocument();
        expect(screen.getByText(/modern psychology research/i)).toBeInTheDocument();
      });
    });

    it('should handle chat errors gracefully', async () => {
      mockChatEngine.processMessage.mockRejectedValue(new Error('Chat service unavailable'));

      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/ask me anything|type your message/i);
      fireEvent.change(messageInput, { target: { value: 'Test message' } });
      fireEvent.submit(messageInput.closest('form'));

      await waitFor(() => {
        expect(screen.getByText(/sorry.*temporarily unavailable|error/i)).toBeInTheDocument();
      });
    });

    it('should limit message length', () => {
      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/ask me anything|type your message/i);
      const longMessage = 'a'.repeat(1000);
      
      fireEvent.change(messageInput, { target: { value: longMessage } });
      
      expect(messageInput.value.length).toBeLessThanOrEqual(500);
    });

    it('should support keyboard shortcuts', () => {
      render(
        <Router>
          <AcharyaChatWidget userId="user-1" />
        </Router>
      );

      const messageInput = screen.getByPlaceholderText(/ask me anything|type your message/i);
      fireEvent.change(messageInput, { target: { value: 'Test message' } });
      
      // Press Enter to send
      fireEvent.keyDown(messageInput, { key: 'Enter', code: 'Enter' });
      
      expect(mockChatEngine.processMessage).toHaveBeenCalled();
    });
  });

  describe('SmartGoalSetter Component', () => {
    const mockGoalEngine = require('../../src/lib/ai/goal-engine');
    
    const mockSuggestedGoals = [
      {
        id: '1',
        title: 'Daily Gratitude Practice',
        description: 'Share one thing you appreciate about your partner each day',
        category: 'communication',
        difficulty: 'easy',
        estimatedDuration: 30,
        aiReasoning: 'Based on your communication patterns, expressing gratitude can improve relationship satisfaction by 23%',
        successProbability: 0.87
      },
      {
        id: '2',
        title: 'Weekly Date Night',
        description: 'Schedule uninterrupted quality time together each week',
        category: 'bonding',
        difficulty: 'medium',
        estimatedDuration: 120,
        aiReasoning: 'Your schedules show compatibility for evening activities, which correlates with stronger relationships',
        successProbability: 0.72
      }
    ];

    beforeEach(() => {
      mockGoalEngine.generateSmartGoals.mockResolvedValue(mockSuggestedGoals);
      mockGoalEngine.analyzeGoalProgress.mockResolvedValue({
        completionRate: 0.65,
        insights: ['You perform better on weekdays', 'Morning goals have higher success rates']
      });
    });

    it('should render smart goal suggestions', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('AI-Powered Goal Recommendations')).toBeInTheDocument();
        expect(screen.getByText('Daily Gratitude Practice')).toBeInTheDocument();
        expect(screen.getByText('Weekly Date Night')).toBeInTheDocument();
      });
    });

    it('should display AI reasoning for suggestions', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/expressing gratitude can improve.*23%/)).toBeInTheDocument();
        expect(screen.getByText(/schedules show compatibility/)).toBeInTheDocument();
      });
    });

    it('should show success probability', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/87% success rate|87% likely/)).toBeInTheDocument();
        expect(screen.getByText(/72% success rate|72% likely/)).toBeInTheDocument();
      });
    });

    it('should handle goal selection', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        const selectButton = screen.getAllByText(/select goal|choose this/i)[0];
        fireEvent.click(selectButton);
      });

      expect(screen.getByText(/goal added|selected/i)).toBeInTheDocument();
    });

    it('should categorize goals by difficulty', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/easy/i)).toBeInTheDocument();
        expect(screen.getByText(/medium/i)).toBeInTheDocument();
      });
    });

    it('should show estimated time commitment', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/30 min|30 minutes/)).toBeInTheDocument();
        expect(screen.getByText(/120 min|2 hours/)).toBeInTheDocument();
      });
    });

    it('should allow custom goal creation', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      const customGoalButton = screen.getByText(/create custom goal/i);
      fireEvent.click(customGoalButton);

      expect(screen.getByPlaceholderText(/goal title/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/description/i)).toBeInTheDocument();
    });

    it('should validate goal inputs', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" />
        </Router>
      );

      fireEvent.click(screen.getByText(/create custom goal/i));

      const titleInput = screen.getByPlaceholderText(/goal title/i);
      const createButton = screen.getByText(/create goal/i);

      fireEvent.click(createButton);

      expect(screen.getByText(/title is required|please enter a title/i)).toBeInTheDocument();
    });

    it('should show progress tracking for active goals', async () => {
      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" hasActiveGoals={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/65% completion|65% complete/)).toBeInTheDocument();
        expect(screen.getByText('You perform better on weekdays')).toBeInTheDocument();
      });
    });

    it('should suggest goal adjustments', async () => {
      mockGoalEngine.suggestGoalAdjustments.mockResolvedValue([
        'Consider reducing the frequency to every other day',
        'Try setting reminders for better consistency'
      ]);

      render(
        <Router>
          <SmartGoalSetter userId="user-1" coupleId="couple-1" hasActiveGoals={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/Consider reducing the frequency/)).toBeInTheDocument();
        expect(screen.getByText(/Try setting reminders/)).toBeInTheDocument();
      });
    });
  });

  describe('LivePredictionUpdates Component', () => {
    const mockSubscriptionManager = require('../../src/lib/realtime/subscription-manager');

    beforeEach(() => {
      mockSubscriptionManager.subscribeToUpdates.mockImplementation((callback) => {
        // Simulate real-time updates
        setTimeout(() => {
          callback({
            type: 'personal_prediction',
            data: {
              prediction: 'Your stress levels may decrease over the next 3 days',
              confidence: 0.84,
              category: 'wellbeing'
            }
          });
        }, 100);

        setTimeout(() => {
          callback({
            type: 'relationship_prediction',
            data: {
              prediction: 'Communication quality likely to improve this week',
              confidence: 0.78,
              category: 'communication'
            }
          });
        }, 200);

        return 'subscription-id';
      });
    });

    it('should render live prediction updates', async () => {
      render(
        <Router>
          <LivePredictionUpdates 
            showPersonal={true} 
            showRelationship={true}
            maxUpdates={10}
          />
        </Router>
      );

      expect(screen.getByText(/live predictions|real.*time updates/i)).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByText(/stress levels may decrease/)).toBeInTheDocument();
        expect(screen.getByText(/Communication quality likely to improve/)).toBeInTheDocument();
      });
    });

    it('should display confidence scores with predictions', async () => {
      render(
        <Router>
          <LivePredictionUpdates showPersonal={true} showRelationship={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/84% confidence/)).toBeInTheDocument();
        expect(screen.getByText(/78% confidence/)).toBeInTheDocument();
      });
    });

    it('should categorize predictions correctly', async () => {
      render(
        <Router>
          <LivePredictionUpdates showPersonal={true} showRelationship={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Wellbeing')).toBeInTheDocument();
        expect(screen.getByText('Communication')).toBeInTheDocument();
      });
    });

    it('should limit number of displayed updates', async () => {
      render(
        <Router>
          <LivePredictionUpdates maxUpdates={1} showPersonal={true} showRelationship={true} />
        </Router>
      );

      await waitFor(() => {
        const predictionElements = screen.getAllByText(/prediction/i);
        expect(predictionElements.length).toBeLessThanOrEqual(2); // Header + 1 prediction
      });
    });

    it('should handle subscription errors', async () => {
      mockSubscriptionManager.subscribeToUpdates.mockImplementation(() => {
        throw new Error('WebSocket connection failed');
      });

      render(
        <Router>
          <LivePredictionUpdates showPersonal={true} showRelationship={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/connection error|unable to connect/i)).toBeInTheDocument();
      });
    });

    it('should show different animation durations', () => {
      render(
        <Router>
          <LivePredictionUpdates 
            showPersonal={true} 
            animationDuration={1000}
          />
        </Router>
      );

      // Verify component renders (animation duration affects CSS, harder to test directly)
      expect(screen.getByTestId('live-predictions') || screen.getByText(/live predictions/i)).toBeInTheDocument();
    });

    it('should filter predictions by type', async () => {
      render(
        <Router>
          <LivePredictionUpdates showPersonal={true} showRelationship={false} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/stress levels may decrease/)).toBeInTheDocument();
        expect(screen.queryByText(/Communication quality likely to improve/)).not.toBeInTheDocument();
      });
    });

    it('should cleanup subscriptions on unmount', () => {
      const { unmount } = render(
        <Router>
          <LivePredictionUpdates showPersonal={true} showRelationship={true} />
        </Router>
      );

      unmount();

      expect(mockSubscriptionManager.unsubscribeFromUpdates).toHaveBeenCalledWith('subscription-id');
    });

    it('should handle empty prediction data', async () => {
      mockSubscriptionManager.subscribeToUpdates.mockImplementation((callback) => {
        setTimeout(() => {
          callback({
            type: 'personal_prediction',
            data: null
          });
        }, 100);
      });

      render(
        <Router>
          <LivePredictionUpdates showPersonal={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.queryByText(/null|undefined/)).not.toBeInTheDocument();
      });
    });

    it('should show timestamps for predictions', async () => {
      render(
        <Router>
          <LivePredictionUpdates showPersonal={true} showTimestamps={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/just now|seconds ago/)).toBeInTheDocument();
      });
    });
  });

  describe('AI Features Integration', () => {
    it('should handle concurrent AI operations', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      const { generateSmartGoals } = require('../../src/lib/ai/goal-engine');
      
      const Component = () => (
        <Router>
          <div>
            <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
            <SmartGoalSetter userId="user-1" coupleId="couple-1" />
          </div>
        </Router>
      );

      render(<Component />);

      await waitFor(() => {
        expect(generateDailyInsights).toHaveBeenCalled();
        expect(generateSmartGoals).toHaveBeenCalled();
      });
    });

    it('should share context between AI components', async () => {
      const AIContext = React.createContext({
        userPreferences: { communicationStyle: 'direct' },
        relationshipData: { duration: 365 }
      });

      const Component = () => (
        <Router>
          <AIContext.Provider value={{ userPreferences: { communicationStyle: 'direct' }, relationshipData: { duration: 365 } }}>
            <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
            <AcharyaChatWidget userId="user-1" />
          </AIContext.Provider>
        </Router>
      );

      render(<Component />);

      // Verify components can access shared context
      await waitFor(() => {
        expect(screen.getByText(/daily ai insights/i)).toBeInTheDocument();
        expect(screen.getByText(/acharya chat/i)).toBeInTheDocument();
      });
    });

    it('should handle AI service degradation gracefully', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      generateDailyInsights.mockImplementation(() => 
        Promise.reject(new Error('AI service overloaded'))
      );

      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/service temporarily unavailable|try again later/i)).toBeInTheDocument();
      });
    });

    it('should provide fallback content when AI fails', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      generateDailyInsights.mockRejectedValue(new Error('AI failure'));

      render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" enableFallback={true} />
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/general relationship tips|static content/i)).toBeInTheDocument();
      });
    });
  });

  describe('Performance and Optimization', () => {
    it('should debounce AI requests', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      
      const { rerender } = render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      // Rapid re-renders
      for (let i = 0; i < 5; i++) {
        rerender(
          <Router>
            <DailyInsightsFeed userId="user-1" coupleId="couple-1" key={i} />
          </Router>
        );
      }

      await waitFor(() => {
        // Should not call AI service multiple times
        expect(generateDailyInsights).toHaveBeenCalledTimes(1);
      });
    });

    it('should cache AI responses', async () => {
      const { generateDailyInsights } = require('../../src/lib/ai/insights-engine');
      
      const { rerender } = render(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      await waitFor(() => {
        expect(generateDailyInsights).toHaveBeenCalledTimes(1);
      });

      // Same props should use cache
      rerender(
        <Router>
          <DailyInsightsFeed userId="user-1" coupleId="couple-1" />
        </Router>
      );

      expect(generateDailyInsights).toHaveBeenCalledTimes(1);
    });

    it('should handle memory cleanup for real-time subscriptions', () => {
      const { unmount } = render(
        <Router>
          <LivePredictionUpdates showPersonal={true} showRelationship={true} />
        </Router>
      );

      unmount();

      expect(mockSubscriptionManager.unsubscribeFromUpdates).toHaveBeenCalled();
    });
  });
});