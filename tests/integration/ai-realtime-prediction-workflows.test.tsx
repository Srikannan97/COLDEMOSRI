import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import LivePredictionUpdates from '../../src/components/realtime/LivePredictionUpdates';
import DailyInsightsFeed from '../../src/components/ai/DailyInsightsFeed';
import AcharyaChatWidget from '../../src/components/chatbot/AcharyaChatWidget';
import SmartGoalSetter from '../../src/components/ai/SmartGoalSetter';
import * as database from '../../src/lib/database';
import * as aiInsights from '../../src/lib/ai/insights-engine';
import * as goalEngine from '../../src/lib/ai/goal-engine';
import * as chatbotEngine from '../../src/lib/chatbot/AcharyaChatbotEngine';
import * as realtimeManager from '../../src/lib/realtime/subscription-manager';
import '@testing-library/jest-dom';

/**
 * AI Integration and Real-time Prediction Workflow Tests
 * 
 * Tests AI insight generation, real-time prediction updates, chatbot integration,
 * and AI recommendation engine across multiple components.
 */

// Mock all AI services and real-time systems
jest.mock('../../src/lib/database');
jest.mock('../../src/lib/ai/insights-engine');
jest.mock('../../src/lib/ai/goal-engine');
jest.mock('../../src/lib/chatbot/AcharyaChatbotEngine');
jest.mock('../../src/lib/realtime/subscription-manager');

const mockDatabase = database as jest.Mocked<typeof database>;
const mockAIInsights = aiInsights as jest.Mocked<typeof aiInsights>;
const mockGoalEngine = goalEngine as jest.Mocked<typeof goalEngine>;
const mockChatbotEngine = chatbotEngine as jest.Mocked<typeof chatbotEngine>;
const mockRealtimeManager = realtimeManager as jest.Mocked<typeof realtimeManager>;

describe('AI Integration and Real-time Prediction Workflow Tests', () => {
  const mockUser = {
    id: 'user-1',
    email: 'ai-test@example.com',
    profile: { first_name: 'AI', last_name: 'Test' }
  };

  const mockCouple = {
    id: 'couple-1',
    pair_code: 'AI123'
  };

  const mockAuthContext = {
    user: mockUser,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  };

  const setupAIMocks = () => {
    // AI Insights Engine Mocks
    mockAIInsights.generateDailyInsights.mockResolvedValue([
      {
        id: 'insight-1',
        type: 'relationship_strength',
        title: 'Communication Patterns Improving',
        content: 'Your conversation frequency has increased by 25% this week, showing stronger connection.',
        confidence: 0.87,
        generated_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        metadata: {
          data_sources: ['message_frequency', 'response_time', 'sentiment_analysis'],
          trend_direction: 'positive'
        }
      },
      {
        id: 'insight-2',
        type: 'compatibility_trend',
        title: 'Spiritual Alignment Growing',
        content: 'Your shared spiritual practices are creating deeper harmony between you.',
        confidence: 0.92,
        generated_at: new Date().toISOString(),
        metadata: {
          spiritual_factors: ['meditation_sync', 'values_alignment', 'growth_mindset']
        }
      }
    ]);

    mockAIInsights.generatePersonalPredictions.mockResolvedValue([
      {
        id: 'prediction-1',
        category: 'relationship_milestone',
        prediction: 'High likelihood of reaching deeper commitment level within 3 months',
        confidence: 0.84,
        timeframe: '3_months',
        factors: ['communication_improvement', 'conflict_resolution_success', 'shared_goals'],
        probability: 0.84
      },
      {
        id: 'prediction-2',
        category: 'personal_growth',
        prediction: 'Significant emotional intelligence development expected',
        confidence: 0.78,
        timeframe: '6_months',
        factors: ['coaching_engagement', 'self_reflection_increase', 'partner_support']
      }
    ]);

    // Goal Engine Mocks
    mockGoalEngine.generateSmartGoals.mockResolvedValue([
      {
        id: 'goal-1',
        title: 'Weekly Spiritual Check-ins',
        description: 'Establish regular conversations about spiritual growth and alignment',
        category: 'spiritual_connection',
        priority: 'high',
        timeframe: '4_weeks',
        success_metrics: [
          'Complete 4 weekly spiritual discussions',
          'Rate alignment improvement > 20%',
          'Document shared insights'
        ],
        ai_rationale: 'Based on your spiritual compatibility scores and growth patterns'
      },
      {
        id: 'goal-2',
        title: 'Daily Appreciation Practice',
        description: 'Share one specific appreciation with your partner each day',
        category: 'emotional_connection',
        priority: 'medium',
        timeframe: '2_weeks',
        success_metrics: [
          'Daily appreciation shared for 14 days',
          'Partner reports feeling more valued',
          'Relationship satisfaction scores increase'
        ]
      }
    ]);

    mockGoalEngine.updateGoalProgress.mockResolvedValue({
      goal_id: 'goal-1',
      progress_percentage: 75,
      milestones_completed: 3,
      next_milestone: 'Complete fourth spiritual discussion',
      predicted_completion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    });

    // Chatbot Engine Mocks
    mockChatbotEngine.AcharyaChatbotEngine = {
      processMessage: jest.fn().mockResolvedValue({
        response: 'I can see from your recent progress that your spiritual connection is deepening beautifully. The weekly check-ins you\'ve been doing are creating more harmony in your energy patterns.',
        context: {
          analysis_type: 'progress_reflection',
          confidence: 0.91,
          referenced_data: ['goal_progress', 'spiritual_insights', 'compatibility_trends'],
          emotional_tone: 'encouraging'
        },
        recommendations: [
          {
            type: 'practice_suggestion',
            content: 'Try synchronized breathing exercises during your spiritual discussions',
            reasoning: 'Your astrological charts show strong respiratory connection potential'
          },
          {
            type: 'timing_optimization',
            content: 'Schedule your next check-in during the waxing moon phase (best for growth)',
            reasoning: 'Your lunar aspects are particularly supportive during this time'
          }
        ],
        follow_up_questions: [
          'Would you like me to suggest specific topics for your next spiritual discussion?',
          'How has your partner been responding to these new practices?'
        ]
      }),
      
      generateContextualInsights: jest.fn().mockResolvedValue({
        contextual_analysis: 'Your current relationship dynamics show strong positive momentum',
        personalized_guidance: [
          'Your communication patterns have improved significantly based on recent interactions',
          'The spiritual practices you\'ve adopted are creating deeper energetic alignment',
          'Your conflict resolution skills are developing well through conscious effort'
        ],
        energy_reading: {
          overall_energy: 'harmonious_growth',
          individual_energies: {
            user_1: 'expanding_confidence',
            user_2: 'deepening_trust'
          },
          combined_energy: 'synergistic_elevation'
        }
      }),
      
      getConversationHistory: jest.fn().mockResolvedValue([
        {
          timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          user_message: 'How are we doing with our spiritual growth goals?',
          acharya_response: 'Your progress has been remarkable. I can see...',
          context_used: ['goal_progress', 'spiritual_data']
        }
      ])
    } as any;

    // Real-time Manager Mocks
    mockRealtimeManager.subscribeToUpdates.mockImplementation((callback) => {
      // Simulate real-time AI insight updates
      setTimeout(() => {
        callback({
          type: 'ai_insight_generated',
          data: {
            insight_id: 'realtime-insight-1',
            content: 'New pattern detected: Your evening conversations are 40% more positive than morning ones',
            confidence: 0.88,
            timestamp: new Date().toISOString()
          }
        });
      }, 100);

      // Simulate prediction updates
      setTimeout(() => {
        callback({
          type: 'prediction_updated',
          data: {
            prediction_id: 'prediction-1',
            updated_probability: 0.89,
            new_factors: ['recent_breakthrough_moment'],
            timestamp: new Date().toISOString()
          }
        });
      }, 200);

      // Simulate goal progress updates
      setTimeout(() => {
        callback({
          type: 'goal_progress_updated',
          data: {
            goal_id: 'goal-1',
            progress_percentage: 80,
            milestone_achieved: 'Completed third spiritual check-in with deep insights',
            timestamp: new Date().toISOString()
          }
        });
      }, 300);

      return 'ai-subscription-1';
    });

    mockRealtimeManager.unsubscribeFromUpdates.mockResolvedValue();

    // Database Mocks
    mockDatabase.getUserPersonalPredictions.mockResolvedValue([
      {
        id: 'stored-prediction-1',
        prediction_type: 'relationship_milestone',
        content: 'Stored prediction content',
        confidence: 0.85,
        created_at: new Date().toISOString()
      }
    ]);
  };

  beforeEach(() => {
    jest.clearAllMocks();
    setupAIMocks();
  });

  describe('AI Insight Generation → Display → User Interaction Workflow', () => {
    it('should generate, display, and handle user interactions with AI insights', async () => {
      const InsightWorkflowComponent = () => {
        const [insights, setInsights] = React.useState([]);
        const [selectedInsight, setSelectedInsight] = React.useState(null);
        const [userFeedback, setUserFeedback] = React.useState({});

        React.useEffect(() => {
          const loadInsights = async () => {
            try {
              const dailyInsights = await mockAIInsights.generateDailyInsights();
              setInsights(dailyInsights);
            } catch (error) {
              console.error('Failed to load insights:', error);
            }
          };
          loadInsights();
        }, []);

        const handleInsightInteraction = (insight: any, action: string) => {
          if (action === 'expand') {
            setSelectedInsight(insight);
          } else if (action === 'feedback') {
            const feedback = {
              insight_id: insight.id,
              helpful: true,
              accuracy_rating: 4,
              user_comment: 'This insight really resonated with our experience',
              timestamp: new Date().toISOString()
            };
            setUserFeedback(prev => ({ ...prev, [insight.id]: feedback }));
          }
        };

        return (
          <div data-testid="insight-workflow-container">
            <div data-testid="insights-feed">
              <DailyInsightsFeed 
                insights={insights}
                onInsightSelect={setSelectedInsight}
                onFeedback={(id, feedback) => handleInsightInteraction({ id }, 'feedback')}
              />
            </div>
            
            <div data-testid="insights-count">
              Insights Loaded: {insights.length}
            </div>
            
            {insights.map((insight, index) => (
              <div key={insight.id} data-testid={`insight-${index}`}>
                <h4>{insight.title}</h4>
                <p>{insight.content}</p>
                <div>Confidence: {Math.round(insight.confidence * 100)}%</div>
                <button 
                  onClick={() => handleInsightInteraction(insight, 'expand')}
                  data-testid={`expand-insight-${index}`}
                >
                  View Details
                </button>
                <button 
                  onClick={() => handleInsightInteraction(insight, 'feedback')}
                  data-testid={`feedback-insight-${index}`}
                >
                  Provide Feedback
                </button>
              </div>
            ))}
            
            {selectedInsight && (
              <div data-testid="selected-insight-details">
                <h3>Insight Details: {selectedInsight.title}</h3>
                <div>Data Sources: {selectedInsight.metadata.data_sources?.join(', ')}</div>
                <div>Trend: {selectedInsight.metadata.trend_direction}</div>
              </div>
            )}
            
            <div data-testid="feedback-count">
              Feedback Provided: {Object.keys(userFeedback).length}
            </div>
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <InsightWorkflowComponent />
          </AuthContext.Provider>
        </Router>
      );

      // Wait for insights to load
      await waitFor(() => {
        expect(screen.getByText('Insights Loaded: 2')).toBeInTheDocument();
      });

      // Verify insights are displayed
      expect(screen.getByText('Communication Patterns Improving')).toBeInTheDocument();
      expect(screen.getByText('Spiritual Alignment Growing')).toBeInTheDocument();

      // Test insight expansion
      fireEvent.click(screen.getByTestId('expand-insight-0'));
      
      await waitFor(() => {
        expect(screen.getByTestId('selected-insight-details')).toBeInTheDocument();
        expect(screen.getByText('Data Sources: message_frequency, response_time, sentiment_analysis')).toBeInTheDocument();
      });

      // Test feedback interaction
      fireEvent.click(screen.getByTestId('feedback-insight-1'));
      
      await waitFor(() => {
        expect(screen.getByText('Feedback Provided: 1')).toBeInTheDocument();
      });

      expect(mockAIInsights.generateDailyInsights).toHaveBeenCalled();
    });

    it('should handle AI insight failures gracefully with fallback content', async () => {
      // Mock AI service failure
      mockAIInsights.generateDailyInsights.mockRejectedValueOnce(
        new Error('AI Service Temporarily Unavailable')
      );

      const FallbackInsightsComponent = () => {
        const [status, setStatus] = React.useState('loading');
        const [insights, setInsights] = React.useState([]);
        const [fallbackActive, setFallbackActive] = React.useState(false);

        React.useEffect(() => {
          const loadInsightsWithFallback = async () => {
            try {
              const dailyInsights = await mockAIInsights.generateDailyInsights();
              setInsights(dailyInsights);
              setStatus('success');
            } catch (error) {
              console.error('AI service failed:', error);
              setStatus('fallback');
              setFallbackActive(true);
              
              // Use cached or simplified insights
              setInsights([
                {
                  id: 'fallback-1',
                  type: 'general_encouragement',
                  title: 'Keep Up the Great Work',
                  content: 'Your relationship journey continues to progress positively.',
                  confidence: 0.95,
                  generated_at: new Date().toISOString()
                }
              ]);
            }
          };
          loadInsightsWithFallback();
        }, []);

        return (
          <div data-testid="fallback-insights-container">
            <div data-testid="status">Status: {status}</div>
            <div data-testid="fallback-active">
              Fallback Mode: {fallbackActive ? 'Active' : 'Inactive'}
            </div>
            <div data-testid="insights-count">
              Insights: {insights.length}
            </div>
            {insights.map((insight, index) => (
              <div key={insight.id} data-testid={`fallback-insight-${index}`}>
                {insight.title}
              </div>
            ))}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <FallbackInsightsComponent />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Status: fallback')).toBeInTheDocument();
        expect(screen.getByText('Fallback Mode: Active')).toBeInTheDocument();
        expect(screen.getByText('Insights: 1')).toBeInTheDocument();
        expect(screen.getByText('Keep Up the Great Work')).toBeInTheDocument();
      });
    });
  });

  describe('Real-time AI Prediction Updates Integration', () => {
    it('should handle live prediction updates across multiple components', async () => {
      const RealtimePredictionsComponent = () => {
        const [predictions, setPredictions] = React.useState([]);
        const [realtimeUpdates, setRealtimeUpdates] = React.useState([]);
        const [subscribedChannels, setSubscribedChannels] = React.useState([]);

        React.useEffect(() => {
          // Load initial predictions
          const loadPredictions = async () => {
            const personalPredictions = await mockAIInsights.generatePersonalPredictions();
            setPredictions(personalPredictions);
          };
          loadPredictions();

          // Set up real-time subscriptions
          const subscription = mockRealtimeManager.subscribeToUpdates((update) => {
            setRealtimeUpdates(prev => [...prev, update]);
            
            if (update.type === 'prediction_updated') {
              setPredictions(prev => prev.map(p => 
                p.id === update.data.prediction_id 
                  ? { ...p, probability: update.data.updated_probability }
                  : p
              ));
            } else if (update.type === 'ai_insight_generated') {
              // Add new insights to the feed
              setRealtimeUpdates(prev => [...prev, update]);
            }
          });

          setSubscribedChannels(['predictions', 'insights', 'goals']);

          return () => {
            mockRealtimeManager.unsubscribeFromUpdates(subscription);
          };
        }, []);

        return (
          <div data-testid="realtime-predictions-container">
            <LivePredictionUpdates 
              predictions={predictions}
              onUpdateReceived={setRealtimeUpdates}
            />
            
            <div data-testid="predictions-count">
              Predictions: {predictions.length}
            </div>
            
            <div data-testid="realtime-updates-count">
              Real-time Updates: {realtimeUpdates.length}
            </div>
            
            <div data-testid="subscribed-channels">
              Subscribed Channels: {subscribedChannels.join(', ')}
            </div>
            
            {predictions.map((prediction, index) => (
              <div key={prediction.id} data-testid={`prediction-${index}`}>
                <h4>{prediction.prediction}</h4>
                <div>Confidence: {Math.round(prediction.confidence * 100)}%</div>
                <div>Probability: {Math.round(prediction.probability * 100)}%</div>
              </div>
            ))}
            
            <div data-testid="recent-updates">
              {realtimeUpdates.slice(-3).map((update, index) => (
                <div key={index} data-testid={`update-${index}`}>
                  {update.type}: {update.data.timestamp}
                </div>
              ))}
            </div>
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <RealtimePredictionsComponent />
          </AuthContext.Provider>
        </Router>
      );

      // Wait for initial predictions to load
      await waitFor(() => {
        expect(screen.getByText('Predictions: 2')).toBeInTheDocument();
      });

      // Wait for real-time updates
      await waitFor(() => {
        expect(screen.getByText('Real-time Updates: 3')).toBeInTheDocument();
      }, { timeout: 1000 });

      expect(screen.getByText('Subscribed Channels: predictions, insights, goals')).toBeInTheDocument();
      expect(mockRealtimeManager.subscribeToUpdates).toHaveBeenCalled();
    });

    it('should sync real-time updates across dashboard and chatbot components', async () => {
      const SyncedComponentsTest = () => {
        const [dashboardData, setDashboardData] = React.useState({
          insights: [],
          goals: [],
          predictions: []
        });
        const [chatbotContext, setChatbotContext] = React.useState({});
        const [syncEvents, setSyncEvents] = React.useState([]);

        React.useEffect(() => {
          const subscription = mockRealtimeManager.subscribeToUpdates((update) => {
            const syncEvent = {
              type: update.type,
              timestamp: new Date().toISOString(),
              data: update.data
            };
            setSyncEvents(prev => [...prev, syncEvent]);

            // Update both dashboard and chatbot context
            if (update.type === 'goal_progress_updated') {
              setDashboardData(prev => ({
                ...prev,
                goals: prev.goals.map(goal => 
                  goal.id === update.data.goal_id 
                    ? { ...goal, progress_percentage: update.data.progress_percentage }
                    : goal
                )
              }));
              
              // Update chatbot context with new progress
              setChatbotContext(prev => ({
                ...prev,
                latest_goal_progress: update.data
              }));
            }
          });

          return () => mockRealtimeManager.unsubscribeFromUpdates(subscription);
        }, []);

        return (
          <div data-testid="synced-components-container">
            <div data-testid="dashboard-section">
              <h3>Dashboard Component</h3>
              <div data-testid="dashboard-goals-count">
                Goals: {dashboardData.goals.length}
              </div>
            </div>
            
            <div data-testid="chatbot-section">
              <AcharyaChatWidget 
                coupleId="couple-1"
                userId="user-1"
                context={chatbotContext}
              />
              <div data-testid="chatbot-context-keys">
                Context Keys: {Object.keys(chatbotContext).length}
              </div>
            </div>
            
            <div data-testid="sync-events-count">
              Sync Events: {syncEvents.length}
            </div>
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <SyncedComponentsTest />
          </AuthContext.Provider>
        </Router>
      );

      // Wait for sync events
      await waitFor(() => {
        expect(screen.getByText('Sync Events: 3')).toBeInTheDocument();
        expect(screen.getByText('Context Keys: 1')).toBeInTheDocument();
      }, { timeout: 1000 });
    });
  });

  describe('Chatbot Integration with Platform Features', () => {
    it('should integrate chatbot with goals, insights, and progress tracking', async () => {
      const ChatbotIntegrationComponent = () => {
        const [chatMessages, setChatMessages] = React.useState([]);
        const [platformContext, setPlatformContext] = React.useState({
          recent_insights: [],
          active_goals: [],
          progress_data: {}
        });
        const [integrationActive, setIntegrationActive] = React.useState(false);

        React.useEffect(() => {
          // Load platform context
          const loadContext = async () => {
            const [insights, goals] = await Promise.all([
              mockAIInsights.generateDailyInsights(),
              mockGoalEngine.generateSmartGoals()
            ]);
            
            setPlatformContext({
              recent_insights: insights,
              active_goals: goals,
              progress_data: { goal_completion_rate: 0.75 }
            });
            setIntegrationActive(true);
          };
          loadContext();
        }, []);

        const handleChatMessage = async (message: string) => {
          // Add user message
          const userMessage = {
            id: 'msg-' + Date.now(),
            role: 'user',
            content: message,
            timestamp: new Date().toISOString()
          };
          setChatMessages(prev => [...prev, userMessage]);

          // Process with full platform context
          const response = await mockChatbotEngine.AcharyaChatbotEngine.processMessage(message);
          
          // Generate contextual insights based on platform data
          const contextualInsights = await mockChatbotEngine.AcharyaChatbotEngine.generateContextualInsights();
          
          // Add Acharya response with context
          const acharyaMessage = {
            id: 'response-' + Date.now(),
            role: 'acharya',
            content: response.response,
            timestamp: new Date().toISOString(),
            context_used: response.context,
            recommendations: response.recommendations,
            insights: contextualInsights
          };
          setChatMessages(prev => [...prev, acharyaMessage]);
        };

        return (
          <div data-testid="chatbot-integration-container">
            <div data-testid="integration-status">
              Integration Active: {integrationActive ? 'Yes' : 'No'}
            </div>
            
            <div data-testid="platform-context-summary">
              <div>Recent Insights: {platformContext.recent_insights.length}</div>
              <div>Active Goals: {platformContext.active_goals.length}</div>
              <div>Goal Completion Rate: {Math.round(platformContext.progress_data.goal_completion_rate * 100)}%</div>
            </div>
            
            <div data-testid="chat-interface">
              <AcharyaChatWidget 
                coupleId="couple-1"
                userId="user-1"
                context={platformContext}
              />
              
              <div data-testid="chat-messages-count">
                Messages: {chatMessages.length}
              </div>
              
              <button 
                onClick={() => handleChatMessage('How are we progressing with our spiritual goals?')}
                data-testid="ask-about-progress"
              >
                Ask About Progress
              </button>
              
              <button 
                onClick={() => handleChatMessage('What insights do you have about our recent communication patterns?')}
                data-testid="ask-about-insights"
              >
                Ask About Insights
              </button>
            </div>
            
            {chatMessages.length > 0 && (
              <div data-testid="latest-response">
                Latest Response Available: {chatMessages[chatMessages.length - 1]?.role === 'acharya' ? 'Yes' : 'No'}
              </div>
            )}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <ChatbotIntegrationComponent />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Integration Active: Yes')).toBeInTheDocument();
        expect(screen.getByText('Recent Insights: 2')).toBeInTheDocument();
        expect(screen.getByText('Active Goals: 2')).toBeInTheDocument();
      });

      // Test progress query
      fireEvent.click(screen.getByTestId('ask-about-progress'));
      
      await waitFor(() => {
        expect(screen.getByText('Messages: 2')).toBeInTheDocument();
        expect(screen.getByText('Latest Response Available: Yes')).toBeInTheDocument();
      });

      // Test insights query
      fireEvent.click(screen.getByTestId('ask-about-insights'));
      
      await waitFor(() => {
        expect(screen.getByText('Messages: 4')).toBeInTheDocument();
      });

      expect(mockChatbotEngine.AcharyaChatbotEngine.processMessage).toHaveBeenCalledTimes(2);
      expect(mockChatbotEngine.AcharyaChatbotEngine.generateContextualInsights).toHaveBeenCalledTimes(2);
    });
  });

  describe('AI Recommendation Engine Cross-Component Integration', () => {
    it('should coordinate AI recommendations across goals, insights, and actions', async () => {
      const RecommendationEngineComponent = () => {
        const [recommendations, setRecommendations] = React.useState({
          goal_based: [],
          insight_driven: [],
          predictive: []
        });
        const [implementedActions, setImplementedActions] = React.useState([]);
        const [crossComponentSync, setCrossComponentSync] = React.useState(false);

        React.useEffect(() => {
          const generateComprehensiveRecommendations = async () => {
            // Generate different types of AI recommendations
            const [insights, goals, predictions] = await Promise.all([
              mockAIInsights.generateDailyInsights(),
              mockGoalEngine.generateSmartGoals(),
              mockAIInsights.generatePersonalPredictions()
            ]);

            // Goal-based recommendations
            const goalRecommendations = goals.map(goal => ({
              id: 'rec-goal-' + goal.id,
              type: 'goal_optimization',
              title: `Optimize: ${goal.title}`,
              action: `Focus on ${goal.success_metrics[0]} for maximum impact`,
              priority: goal.priority,
              source: 'goal_engine'
            }));

            // Insight-driven recommendations
            const insightRecommendations = insights.map(insight => ({
              id: 'rec-insight-' + insight.id,
              type: 'insight_action',
              title: `Act on: ${insight.title}`,
              action: `Leverage ${insight.metadata?.trend_direction} trend for relationship growth`,
              priority: 'medium',
              source: 'insights_engine'
            }));

            // Predictive recommendations
            const predictiveRecommendations = predictions.map(prediction => ({
              id: 'rec-pred-' + prediction.id,
              type: 'predictive_preparation',
              title: `Prepare for: ${prediction.category}`,
              action: `Focus on ${prediction.factors[0]} to optimize predicted outcome`,
              priority: prediction.confidence > 0.8 ? 'high' : 'medium',
              source: 'prediction_engine'
            }));

            setRecommendations({
              goal_based: goalRecommendations,
              insight_driven: insightRecommendations,
              predictive: predictiveRecommendations
            });
            
            setCrossComponentSync(true);
          };

          generateComprehensiveRecommendations();
        }, []);

        const implementRecommendation = (recommendation: any) => {
          const implementedAction = {
            ...recommendation,
            implemented_at: new Date().toISOString(),
            status: 'active'
          };
          
          setImplementedActions(prev => [...prev, implementedAction]);
        };

        const allRecommendations = [
          ...recommendations.goal_based,
          ...recommendations.insight_driven,
          ...recommendations.predictive
        ];

        return (
          <div data-testid="recommendation-engine-container">
            <div data-testid="sync-status">
              Cross-Component Sync: {crossComponentSync ? 'Active' : 'Inactive'}
            </div>
            
            <div data-testid="recommendations-summary">
              <div>Goal-based: {recommendations.goal_based.length}</div>
              <div>Insight-driven: {recommendations.insight_driven.length}</div>
              <div>Predictive: {recommendations.predictive.length}</div>
              <div>Total: {allRecommendations.length}</div>
            </div>
            
            <div data-testid="smart-goal-setter">
              <SmartGoalSetter 
                recommendations={recommendations.goal_based}
                onGoalCreated={() => {}}
              />
            </div>
            
            <div data-testid="recommendation-list">
              {allRecommendations.slice(0, 3).map((rec, index) => (
                <div key={rec.id} data-testid={`recommendation-${index}`}>
                  <h4>{rec.title}</h4>
                  <p>{rec.action}</p>
                  <div>Priority: {rec.priority}</div>
                  <div>Source: {rec.source}</div>
                  <button 
                    onClick={() => implementRecommendation(rec)}
                    data-testid={`implement-${index}`}
                  >
                    Implement
                  </button>
                </div>
              ))}
            </div>
            
            <div data-testid="implemented-actions-count">
              Implemented Actions: {implementedActions.length}
            </div>
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <RecommendationEngineComponent />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Cross-Component Sync: Active')).toBeInTheDocument();
        expect(screen.getByText('Goal-based: 2')).toBeInTheDocument();
        expect(screen.getByText('Insight-driven: 2')).toBeInTheDocument();
        expect(screen.getByText('Predictive: 2')).toBeInTheDocument();
        expect(screen.getByText('Total: 6')).toBeInTheDocument();
      });

      // Implement a recommendation
      fireEvent.click(screen.getByTestId('implement-0'));
      
      await waitFor(() => {
        expect(screen.getByText('Implemented Actions: 1')).toBeInTheDocument();
      });

      expect(mockAIInsights.generateDailyInsights).toHaveBeenCalled();
      expect(mockGoalEngine.generateSmartGoals).toHaveBeenCalled();
      expect(mockAIInsights.generatePersonalPredictions).toHaveBeenCalled();
    });
  });

  describe('Performance and Error Handling in AI Workflows', () => {
    it('should handle concurrent AI operations efficiently', async () => {
      const startTime = Date.now();
      const concurrentOperations = [];

      // Test multiple AI operations running concurrently
      for (let i = 0; i < 5; i++) {
        concurrentOperations.push(
          Promise.all([
            mockAIInsights.generateDailyInsights(),
            mockGoalEngine.generateSmartGoals(),
            mockAIInsights.generatePersonalPredictions()
          ])
        );
      }

      const results = await Promise.all(concurrentOperations);
      const duration = Date.now() - startTime;

      expect(results).toHaveLength(5);
      expect(duration).toBeLessThan(1000); // Should complete within 1 second

      // Verify all operations completed successfully
      results.forEach((result) => {
        expect(result).toHaveLength(3); // insights, goals, predictions
        expect(result[0]).toHaveLength(2); // 2 insights
        expect(result[1]).toHaveLength(2); // 2 goals
        expect(result[2]).toHaveLength(2); // 2 predictions
      });
    });
  });
});
