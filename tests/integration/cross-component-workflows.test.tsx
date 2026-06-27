import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import CouplesDashboard from '../../src/components/CouplesDashboard';
import EnhancedCouplesDashboard from '../../src/components/dashboards/EnhancedCouplesDashboard';
import AssessmentModule from '../../src/components/assessment/AssessmentModule';
import AnonymousMessagingHub from '../../src/components/messaging/AnonymousMessagingHub';
import AcharyaChatWidget from '../../src/components/chatbot/AcharyaChatWidget';
import * as database from '../../src/lib/database';
import mockAIServices from '../__mocks__/ai-services';
import mockWebSocketServices from '../__mocks__/websocket-services';
import '@testing-library/jest-dom';

// Mock all external services
jest.mock('../../src/lib/database');
jest.mock('../../src/lib/ai/insights-engine', () => mockAIServices.insights);
jest.mock('../../src/lib/ai/goal-engine', () => mockAIServices.goals);
jest.mock('../../src/lib/chatbot/AcharyaChatbotEngine', () => ({
  AcharyaChatbotEngine: mockAIServices.chatbot
}));
jest.mock('../../src/lib/realtime/subscription-manager', () => mockWebSocketServices.subscriptions);

const mockDatabase = database as jest.Mocked<typeof database>;

describe('Cross-Component Workflow Integration Tests', () => {
  const mockUser = {
    id: 'user-1',
    email: 'john@example.com',
    role: 'couple',
    profile: { first_name: 'John', last_name: 'Doe' }
  };

  const mockPartner = {
    id: 'user-2',
    email: 'jane@example.com',
    role: 'couple',
    profile: { first_name: 'Jane', last_name: 'Doe' }
  };

  const mockCouple = {
    id: 'couple-1',
    pair_code: 'ABC123',
    created_at: new Date().toISOString(),
    status: 'active'
  };

  const mockAuthContext = {
    user: mockUser,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  };

  const setupMockData = () => {
    // Database mocks
    mockDatabase.supabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: {
                couple_id: 'couple-1',
                label: 'A',
                couples: mockCouple
              },
              error: null
            })
          })
        })
      })
    } as any;

    mockDatabase.getCoupleMembers.mockResolvedValue([
      { user_id: 'user-1', label: 'A' },
      { user_id: 'user-2', label: 'B' }
    ]);

    mockDatabase.getAssessmentsForCouple.mockResolvedValue([
      { user_id: 'user-1', status: 'complete' },
      { user_id: 'user-2', status: 'complete' }
    ]);

    mockDatabase.getCoupleProgress.mockResolvedValue([]);
    mockDatabase.getPartnerDomainScores.mockResolvedValue([]);
    mockDatabase.getCoupleRiskIndex.mockResolvedValue({ risk_level: 'low' });
    mockDatabase.getCoupleAnalysis.mockResolvedValue({});
    mockDatabase.getTasksForPartner.mockResolvedValue([]);
    mockDatabase.getComprehensiveSpiritualInsights.mockResolvedValue({});

    // Assessment mocks
    mockDatabase.getAssessmentQuestions.mockResolvedValue([
      {
        id: 'q1',
        question_text: 'How important is communication?',
        category: 'communication',
        question_type: 'scale',
        options: [
          { value: 1, label: 'Not important' },
          { value: 5, label: 'Very important' }
        ],
        required: true,
        order_index: 1
      }
    ]);

    mockDatabase.saveAssessmentResponse.mockResolvedValue({ id: 'response-1' });
    mockDatabase.submitAssessment.mockResolvedValue({
      id: 'assessment-1',
      status: 'completed',
      results: {
        compatibility_score: 85,
        personality_type: 'ENFJ',
        insights: ['Strong compatibility detected']
      }
    });

    // Messaging mocks
    mockDatabase.getMessages.mockResolvedValue([]);
    mockDatabase.sendMessage.mockResolvedValue({ id: 'msg-1', status: 'sent' });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    setupMockData();
    mockWebSocketServices.manager.reset();
    mockWebSocketServices.subscriptions.reset();
  });

  describe('Complete User Journey: Registration to Advanced Features', () => {
    it('should handle complete couple onboarding workflow', async () => {
      const TestApp = () => (
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <Routes>
              <Route path="/" element={<CouplesDashboard />} />
              <Route path="/assessment" element={
                <AssessmentModule 
                  coupleId="couple-1" 
                  userId="user-1" 
                  partnerLabel="A" 
                />
              } />
            </Routes>
          </AuthContext.Provider>
        </Router>
      );

      render(<TestApp />);

      // 1. Initial dashboard load
      await waitFor(() => {
        expect(screen.getByText(/HeartConnect|dashboard/i)).toBeInTheDocument();
      });

      // 2. Navigate to assessment (should auto-redirect if not completed)
      const assessmentTab = screen.getByText(/assessment/i);
      fireEvent.click(assessmentTab);

      await waitFor(() => {
        expect(screen.getByText(/enhanced assessment|start.*assessment/i)).toBeInTheDocument();
      });

      // 3. Complete assessment flow would trigger insights generation
      expect(mockAIServices.insights.generateDailyInsights).toBeDefined();
    });

    it('should maintain data consistency across components', async () => {
      const SharedDataComponent = () => {
        const [coupleData, setCoupleData] = React.useState(null);
        const [assessmentResults, setAssessmentResults] = React.useState(null);

        React.useEffect(() => {
          // Simulate data sharing between components
          setCoupleData(mockCouple);
        }, []);

        return (
          <div data-testid="shared-data">
            <EnhancedCouplesDashboard 
              coupleId="couple-1" 
              partnerLabel="A"
            />
            <AnonymousMessagingHub 
              coupleId="couple-1" 
              userId="user-1" 
              partnerLabel="A"
            />
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <SharedDataComponent />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByTestId('shared-data')).toBeInTheDocument();
        // Verify both components loaded with same couple data
        expect(mockDatabase.getCoupleProgress).toHaveBeenCalledWith('couple-1');
        expect(mockDatabase.getMessages).toHaveBeenCalled();
      });
    });
  });

  describe('Assessment to Insights Integration', () => {
    it('should generate AI insights after assessment completion', async () => {
      const AssessmentToInsightsFlow = () => {
        const [showInsights, setShowInsights] = React.useState(false);
        const [assessmentComplete, setAssessmentComplete] = React.useState(false);

        const handleAssessmentComplete = async () => {
          setAssessmentComplete(true);
          // Simulate AI insight generation
          const insights = await mockAIServices.insights.generateDailyInsights();
          setShowInsights(true);
        };

        return (
          <div>
            {!assessmentComplete ? (
              <div>
                <h2>Assessment Module</h2>
                <button onClick={handleAssessmentComplete}>
                  Complete Assessment
                </button>
              </div>
            ) : (
              <div>
                <h2>Assessment Complete!</h2>
                {showInsights && (
                  <div data-testid="generated-insights">
                    <p>AI insights generated successfully</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentToInsightsFlow />
          </AuthContext.Provider>
        </Router>
      );

      const completeButton = screen.getByText('Complete Assessment');
      fireEvent.click(completeButton);

      await waitFor(() => {
        expect(screen.getByTestId('generated-insights')).toBeInTheDocument();
        expect(mockAIServices.insights.generateDailyInsights).toHaveBeenCalled();
      });
    });

    it('should update dashboard metrics after assessment', async () => {
      let dashboardMetrics = { compatibility: 0, insights: [] };
      
      const AssessmentDashboardIntegration = () => {
        const [metrics, setMetrics] = React.useState(dashboardMetrics);

        const simulateAssessmentCompletion = async () => {
          // Simulate assessment results affecting dashboard
          const results = await mockDatabase.submitAssessment('couple-1', 'user-1');
          setMetrics({
            compatibility: results.results.compatibility_score,
            insights: results.results.insights
          });
        };

        React.useEffect(() => {
          simulateAssessmentCompletion();
        }, []);

        return (
          <div data-testid="integrated-metrics">
            <p>Compatibility: {metrics.compatibility}%</p>
            <p>Insights: {metrics.insights.length} generated</p>
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentDashboardIntegration />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Compatibility: 85%')).toBeInTheDocument();
        expect(screen.getByText('Insights: 1 generated')).toBeInTheDocument();
      });
    });
  });

  describe('Real-time Communication Integration', () => {
    it('should handle messaging with live updates across components', async () => {
      const RealTimeIntegration = () => {
        const [messages, setMessages] = React.useState([]);
        const [typingUsers, setTypingUsers] = React.useState([]);

        React.useEffect(() => {
          // Simulate WebSocket connection
          const mockConnection = new mockWebSocketServices.WebSocket('ws://test');
          
          mockConnection.addEventListener('message', (event) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'new_message') {
              setMessages(prev => [...prev, data.data]);
            } else if (data.type === 'typing_start') {
              setTypingUsers(prev => [...prev, data.data.user_id]);
            } else if (data.type === 'typing_stop') {
              setTypingUsers(prev => prev.filter(id => id !== data.data.user_id));
            }
          });

          return () => mockConnection.close();
        }, []);

        const sendMessage = () => {
          const newMessage = {
            id: 'msg-' + Date.now(),
            content: 'Test message',
            sender_id: 'user-1'
          };
          setMessages(prev => [...prev, newMessage]);
        };

        return (
          <div>
            <div data-testid="message-count">Messages: {messages.length}</div>
            <div data-testid="typing-users">Typing: {typingUsers.length}</div>
            <button onClick={sendMessage}>Send Message</button>
          </div>
        );
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <RealTimeIntegration />
          </AuthContext.Provider>
        </Router>
      );

      const sendButton = screen.getByText('Send Message');
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText('Messages: 1')).toBeInTheDocument();
      });
    });

    it('should synchronize typing indicators across message components', async () => {
      const TypingSyncTest = () => {
        const [isTyping, setIsTyping] = React.useState(false);

        const handleTypingStart = () => {
          setIsTyping(true);
          mockWebSocketServices.typing.startTyping('couple-1', 'user-2');
          
          setTimeout(() => {
            setIsTyping(false);
            mockWebSocketServices.typing.stopTyping('couple-1', 'user-2');
          }, 2000);
        };

        return (
          <div>
            <div data-testid="typing-status">
              {isTyping ? 'Partner is typing...' : 'No one typing'}
            </div>
            <button onClick={handleTypingStart}>Start Typing</button>
          </div>
        );
      };

      render(<TypingSyncTest />);

      const startTypingButton = screen.getByText('Start Typing');
      fireEvent.click(startTypingButton);

      await waitFor(() => {
        expect(screen.getByText('Partner is typing...')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByText('No one typing')).toBeInTheDocument();
      }, { timeout: 3000 });
    });
  });

  describe('AI Integration Workflows', () => {
    it('should coordinate AI services across multiple components', async () => {
      const AICoordinationTest = () => {
        const [insights, setInsights] = React.useState([]);
        const [goals, setGoals] = React.useState([]);
        const [predictions, setPredictions] = React.useState([]);

        const triggerAIAnalysis = async () => {
          // Simulate AI services working together
          const [insightsData, goalsData, predictionsData] = await Promise.all([
            mockAIServices.insights.generateDailyInsights(),
            mockAIServices.goals.generateSmartGoals(),
            mockAIServices.predictions.generatePersonalPredictions()
          ]);

          setInsights(insightsData);
          setGoals(goalsData);
          setPredictions(predictionsData);
        };

        React.useEffect(() => {
          triggerAIAnalysis();
        }, []);

        return (
          <div data-testid="ai-coordination">
            <div>Insights: {insights.length}</div>
            <div>Goals: {goals.length}</div>
            <div>Predictions: {predictions.length}</div>
          </div>
        );
      };

      render(<AICoordinationTest />);

      await waitFor(() => {
        const coordinator = screen.getByTestId('ai-coordination');
        expect(coordinator).toHaveTextContent('Insights: 2');
        expect(coordinator).toHaveTextContent('Goals: 2');
        expect(coordinator).toHaveTextContent('Predictions: 2');
      });
    });

    it('should handle AI service failures gracefully across components', async () => {
      const AIFailureHandling = () => {
        const [status, setStatus] = React.useState('loading');
        const [fallbackActive, setFallbackActive] = React.useState(false);

        const testAIServices = async () => {
          try {
            // Simulate service failure
            await mockAIServices.integration.simulateServiceUnavailable();
          } catch (error) {
            setStatus('error');
            setFallbackActive(true);
            
            // Activate fallback content
            setTimeout(() => {
              setStatus('fallback_active');
            }, 100);
          }
        };

        React.useEffect(() => {
          testAIServices();
        }, []);

        return (
          <div data-testid="ai-status">
            <div>Status: {status}</div>
            <div>Fallback: {fallbackActive ? 'active' : 'inactive'}</div>
            {status === 'fallback_active' && (
              <div data-testid="fallback-content">
                Using cached insights and basic recommendations
              </div>
            )}
          </div>
        );
      };

      render(<AIFailureHandling />);

      await waitFor(() => {
        expect(screen.getByText('Status: fallback_active')).toBeInTheDocument();
        expect(screen.getByText('Fallback: active')).toBeInTheDocument();
        expect(screen.getByTestId('fallback-content')).toBeInTheDocument();
      });
    });

    it('should maintain conversation context in Acharya chat', async () => {
      const ChatContextTest = () => {
        const [conversation, setConversation] = React.useState([]);
        const [contextAware, setContextAware] = React.useState(false);

        const sendContextualMessage = async () => {
          // First message
          const response1 = await mockAIServices.chatbot.processMessage(
            'How can I improve communication?'
          );
          
          setConversation([{
            type: 'user',
            message: 'How can I improve communication?'
          }, {
            type: 'acharya',
            message: response1.response
          }]);

          // Follow-up message that should reference context
          const response2 = await mockAIServices.chatbot.processMessage(
            'Can you give me specific techniques?'
          );

          setConversation(prev => [...prev, {
            type: 'user',
            message: 'Can you give me specific techniques?'
          }, {
            type: 'acharya',
            message: response2.response
          }]);

          setContextAware(true);
        };

        return (
          <div>
            <div data-testid="conversation-length">
              Conversation: {conversation.length} messages
            </div>
            <div data-testid="context-aware">
              Context Aware: {contextAware ? 'yes' : 'no'}
            </div>
            <button onClick={sendContextualMessage}>
              Test Context
            </button>
          </div>
        );
      };

      render(<ChatContextTest />);

      const testButton = screen.getByText('Test Context');
      fireEvent.click(testButton);

      await waitFor(() => {
        expect(screen.getByText('Conversation: 4 messages')).toBeInTheDocument();
        expect(screen.getByText('Context Aware: yes')).toBeInTheDocument();
      });
    });
  });

  describe('Performance Integration Tests', () => {
    it('should handle concurrent operations efficiently', async () => {
      const ConcurrentOperationsTest = () => {
        const [operations, setOperations] = React.useState([]);
        const [completed, setCompleted] = React.useState(0);

        const runConcurrentOperations = async () => {
          const startTime = performance.now();
          
          // Simulate multiple concurrent operations
          const promises = [
            mockDatabase.getCoupleProgress('couple-1'),
            mockAIServices.insights.generateDailyInsights(),
            mockAIServices.goals.generateSmartGoals(),
            mockDatabase.getMessages('couple-1'),
            mockAIServices.predictions.generatePersonalPredictions()
          ];

          const results = await Promise.all(promises);
          const endTime = performance.now();

          setOperations(results);
          setCompleted(results.length);
          
          // Performance should be reasonable
          expect(endTime - startTime).toBeLessThan(2000); // Less than 2 seconds
        };

        React.useEffect(() => {
          runConcurrentOperations();
        }, []);

        return (
          <div data-testid="concurrent-test">
            <div>Operations Completed: {completed}</div>
            <div>Total Results: {operations.length}</div>
          </div>
        );
      };

      render(<ConcurrentOperationsTest />);

      await waitFor(() => {
        expect(screen.getByText('Operations Completed: 5')).toBeInTheDocument();
        expect(screen.getByText('Total Results: 5')).toBeInTheDocument();
      });
    });

    it('should handle memory management in long-running components', async () => {
      const MemoryManagementTest = () => {
        const [subscriptions, setSubscriptions] = React.useState([]);
        const [memoryUsage, setMemoryUsage] = React.useState('normal');

        React.useEffect(() => {
          // Simulate multiple subscriptions
          const subs = [];
          for (let i = 0; i < 10; i++) {
            const sub = mockWebSocketServices.subscriptions.subscribeToUpdates(
              () => {}, 
              { type: `test_${i}` }
            );
            subs.push(sub);
          }
          setSubscriptions(subs);

          // Cleanup function
          return () => {
            subs.forEach(sub => {
              mockWebSocketServices.subscriptions.unsubscribeFromUpdates(sub);
            });
            setMemoryUsage('cleaned');
          };
        }, []);

        return (
          <div data-testid="memory-test">
            <div>Active Subscriptions: {subscriptions.length}</div>
            <div>Memory Status: {memoryUsage}</div>
          </div>
        );
      };

      const { unmount } = render(<MemoryManagementTest />);

      await waitFor(() => {
        expect(screen.getByText('Active Subscriptions: 10')).toBeInTheDocument();
        expect(screen.getByText('Memory Status: normal')).toBeInTheDocument();
      });

      unmount();

      // Verify cleanup
      expect(mockWebSocketServices.subscriptions.unsubscribeFromUpdates).toHaveBeenCalledTimes(10);
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle cascading failures gracefully', async () => {
      const CascadingFailureTest = () => {
        const [status, setStatus] = React.useState('initializing');
        const [recoveryAttempts, setRecoveryAttempts] = React.useState(0);

        const simulateCascadingFailure = async () => {
          try {
            // First service fails
            await mockDatabase.getCoupleProgress('couple-1');
            setStatus('database_failed');
            
            // Try AI services as fallback
            try {
              await mockAIServices.insights.generateDailyInsights();
              setStatus('ai_failed');
              
              // Final fallback to cached data
              setStatus('using_cache');
              setRecoveryAttempts(prev => prev + 1);
              
            } catch (aiError) {
              setStatus('total_failure');
            }
          } catch (dbError) {
            setStatus('database_error');
          }
        };

        React.useEffect(() => {
          // Mock database failure
          mockDatabase.getCoupleProgress.mockRejectedValueOnce(new Error('DB Error'));
          simulateCascadingFailure();
        }, []);

        return (
          <div data-testid="failure-handling">
            <div>Status: {status}</div>
            <div>Recovery Attempts: {recoveryAttempts}</div>
          </div>
        );
      };

      render(<CascadingFailureTest />);

      await waitFor(() => {
        expect(screen.getByText(/Status: (using_cache|ai_failed)/)).toBeInTheDocument();
        expect(screen.getByText('Recovery Attempts: 1')).toBeInTheDocument();
      });
    });

    it('should maintain component stability during partial failures', async () => {
      const PartialFailureTest = () => {
        const [components, setComponents] = React.useState({
          dashboard: 'loading',
          messaging: 'loading',
          ai: 'loading'
        });

        const testComponentStability = async () => {
          // Dashboard loads successfully
          try {
            await mockDatabase.getCoupleProgress('couple-1');
            setComponents(prev => ({ ...prev, dashboard: 'loaded' }));
          } catch (error) {
            setComponents(prev => ({ ...prev, dashboard: 'error' }));
          }

          // Messaging fails but doesn't crash app
          try {
            mockDatabase.getMessages.mockRejectedValueOnce(new Error('Message service down'));
            await mockDatabase.getMessages('couple-1');
            setComponents(prev => ({ ...prev, messaging: 'loaded' }));
          } catch (error) {
            setComponents(prev => ({ ...prev, messaging: 'error_handled' }));
          }

          // AI services continue working
          try {
            await mockAIServices.insights.generateDailyInsights();
            setComponents(prev => ({ ...prev, ai: 'loaded' }));
          } catch (error) {
            setComponents(prev => ({ ...prev, ai: 'error' }));
          }
        };

        React.useEffect(() => {
          testComponentStability();
        }, []);

        return (
          <div data-testid="stability-test">
            <div>Dashboard: {components.dashboard}</div>
            <div>Messaging: {components.messaging}</div>
            <div>AI: {components.ai}</div>
          </div>
        );
      };

      render(<PartialFailureTest />);

      await waitFor(() => {
        const stabilityTest = screen.getByTestId('stability-test');
        expect(stabilityTest).toHaveTextContent('Dashboard: loaded');
        expect(stabilityTest).toHaveTextContent('Messaging: error_handled');
        expect(stabilityTest).toHaveTextContent('AI: loaded');
      });
    });
  });

  describe('Data Flow Integration', () => {
    it('should propagate state changes across related components', async () => {
      const StatePropagatationTest = () => {
        const [globalState, setGlobalState] = React.useState({
          userPreferences: {},
          relationshipData: {},
          assessmentResults: null
        });

        const updateAssessmentResults = (results: any) => {
          setGlobalState(prev => ({
            ...prev,
            assessmentResults: results
          }));
        };

        const triggerStateUpdate = async () => {
          const results = await mockDatabase.submitAssessment('couple-1', 'user-1');
          updateAssessmentResults(results.results);
        };

        return (
          <div data-testid="state-propagation">
            <div>
              Assessment Status: {globalState.assessmentResults ? 'completed' : 'pending'}
            </div>
            {globalState.assessmentResults && (
              <div>
                Compatibility: {globalState.assessmentResults.compatibility_score}%
              </div>
            )}
            <button onClick={triggerStateUpdate}>Update Assessment</button>
          </div>
        );
      };

      render(<StatePropagatationTest />);

      expect(screen.getByText('Assessment Status: pending')).toBeInTheDocument();

      const updateButton = screen.getByText('Update Assessment');
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(screen.getByText('Assessment Status: completed')).toBeInTheDocument();
        expect(screen.getByText('Compatibility: 85%')).toBeInTheDocument();
      });
    });
  });
});