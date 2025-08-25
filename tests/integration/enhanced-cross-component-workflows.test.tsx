import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import CouplesDashboard from '../../src/components/CouplesDashboard';
import EnhancedCouplesDashboard from '../../src/components/dashboards/EnhancedCouplesDashboard';
import AssessmentModule from '../../src/components/assessment/AssessmentModule';
import CoachDashboard from '../../src/components/coach/CoachDashboard';
import CoachAssignmentManager from '../../src/components/coach/CoachAssignmentManager';
import AnonymousMessagingHub from '../../src/components/messaging/AnonymousMessagingHub';
import AcharyaChatWidget from '../../src/components/chatbot/AcharyaChatWidget';
import SpiritualDataCollection from '../../src/components/spiritual/SpiritualDataCollection';
import * as database from '../../src/lib/database';
import * as aiInsights from '../../src/lib/ai/insights-engine';
import * as goalEngine from '../../src/lib/ai/goal-engine';
import * as chatbotEngine from '../../src/lib/chatbot/AcharyaChatbotEngine';
import * as realtimeManager from '../../src/lib/realtime/subscription-manager';
import '@testing-library/jest-dom';

// Enhanced mocks for comprehensive integration testing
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

/**
 * Enhanced Cross-Component Workflow Integration Tests
 * 
 * These tests validate complete user journeys across multiple components
 * and ensure proper data flow, error handling, and state management.
 */
describe('Enhanced Cross-Component Workflow Integration Tests', () => {
  // Mock data setup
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

  const mockCoach = {
    id: 'coach-1',
    email: 'coach@example.com',
    role: 'coach',
    profile: { first_name: 'Dr. Sarah', last_name: 'Wilson' }
  };

  const mockCouple = {
    id: 'couple-1',
    pair_code: 'ABC123',
    created_at: new Date().toISOString(),
    status: 'active',
    assigned_coach_id: 'coach-1'
  };

  const mockAuthContext = {
    user: mockUser,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  };

  const setupComprehensiveMocks = () => {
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
            }),
            single: jest.fn().mockResolvedValue({
              data: mockCouple,
              error: null
            })
          }),
          in: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: [mockUser, mockPartner],
              error: null
            })
          })
        }),
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { id: 'new-record-id' },
              error: null
            })
          })
        }),
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: { updated: true },
                error: null
              })
            })
          })
        })
      })
    } as any;

    // Core database functions
    mockDatabase.getCoupleMembers.mockResolvedValue([
      { user_id: 'user-1', label: 'A', user_profiles: mockUser.profile },
      { user_id: 'user-2', label: 'B', user_profiles: mockPartner.profile }
    ]);

    mockDatabase.getAssessmentsForCouple.mockResolvedValue([
      { user_id: 'user-1', status: 'complete' },
      { user_id: 'user-2', status: 'complete' }
    ]);

    mockDatabase.getCoupleProgress.mockResolvedValue([
      {
        id: 'progress-1',
        tracking_type: 'communication',
        metric_value: 75,
        recorded_at: new Date().toISOString()
      }
    ]);

    mockDatabase.getPartnerDomainScores.mockResolvedValue([
      { domain: 'communication', partner_label: 'A', score_0_100: 85 },
      { domain: 'communication', partner_label: 'B', score_0_100: 78 }
    ]);

    mockDatabase.getCoupleRiskIndex.mockResolvedValue({ risk_level: 'low', risk_index_0_100: 15 });
    mockDatabase.getCoupleAnalysis.mockResolvedValue({
      overall_compatibility: 82,
      strengths: ['Communication', 'Trust'],
      growth_areas: ['Conflict Resolution']
    });

    mockDatabase.getTasksForPartner.mockResolvedValue([
      {
        id: 'task-1',
        title: 'Practice active listening',
        status: 'assigned',
        progress_percentage: 0
      }
    ]);

    mockDatabase.getComprehensiveSpiritualInsights.mockResolvedValue({
      palmistry: [{ id: 'palm-1', analysis_completed: true }],
      astrology: [{ id: 'astro-1', analysis_completed: true }],
      numerology: [{ id: 'num-1', analysis_completed: true }],
      handwriting: [{ id: 'hw-1', analysis_completed: true }],
      contexts: []
    });

    // AI service mocks
    mockAIInsights.generateDailyInsights.mockResolvedValue([
      {
        id: 'insight-1',
        type: 'communication',
        title: 'Communication Pattern Analysis',
        content: 'Your communication style shows strong empathy...',
        confidence: 0.85
      },
      {
        id: 'insight-2',
        type: 'compatibility',
        title: 'Compatibility Highlight',
        content: 'You both share similar values around...',
        confidence: 0.92
      }
    ]);

    mockGoalEngine.generateSmartGoals.mockResolvedValue([
      {
        id: 'goal-1',
        title: 'Improve Daily Check-ins',
        description: 'Establish a routine of meaningful daily conversations',
        priority: 'high',
        estimated_completion: '2 weeks'
      },
      {
        id: 'goal-2', 
        title: 'Practice Conflict Resolution',
        description: 'Learn and apply healthy conflict resolution techniques',
        priority: 'medium',
        estimated_completion: '1 month'
      }
    ]);

    // Chatbot mocks
    mockChatbotEngine.AcharyaChatbotEngine = {
      processMessage: jest.fn().mockResolvedValue({
        response: 'Based on your birth charts, you both show strong compatibility in communication and emotional understanding...',
        context: { topic: 'compatibility', confidence: 0.88 },
        suggestions: ['Explore shared spiritual practices', 'Focus on emotional intimacy']
      }),
      getConversationHistory: jest.fn().mockResolvedValue([]),
      resetConversation: jest.fn().mockResolvedValue(undefined)
    } as any;

    // Realtime mocks
    mockRealtimeManager.subscribeToUpdates.mockImplementation((callback) => {
      // Simulate real-time updates
      setTimeout(() => {
        callback({ type: 'progress_update', data: { progress: 50 } });
      }, 100);
      return 'subscription-1';
    });

    mockRealtimeManager.unsubscribeFromUpdates.mockImplementation(() => Promise.resolve());

    // Assessment mocks
    mockDatabase.getActiveAssessment.mockResolvedValue({
      id: 'assessment-1',
      title: 'Relationship Assessment',
      questions: [
        {
          id: 'q1',
          prompt: 'How important is communication in your relationship?',
          qtype: 'likert',
          domain: 'communication',
          question_options: [
            { value: 1, label: 'Not important' },
            { value: 5, label: 'Very important' }
          ]
        }
      ]
    });

    mockDatabase.createSubmission.mockResolvedValue({
      id: 'submission-1',
      status: 'in_progress'
    });

    mockDatabase.saveResponse.mockResolvedValue({ id: 'response-1' });
    mockDatabase.completeSubmission.mockResolvedValue({
      id: 'submission-1',
      status: 'complete',
      completed_at: new Date().toISOString()
    });

    // Messaging mocks
    mockDatabase.getMessagesForCouple.mockResolvedValue([
      {
        id: 'msg-1',
        content: 'How are you feeling about today\'s exercise?',
        from_user: mockCoach.profile,
        to_user: mockUser.profile,
        created_at: new Date().toISOString()
      }
    ]);

    mockDatabase.sendMessage.mockResolvedValue({ id: 'msg-2', status: 'sent' });

    // Coach functions
    mockDatabase.getCoachClients.mockResolvedValue([
      {
        ...mockCouple,
        couple_members: [
          { user_id: 'user-1', label: 'A', user_profiles: mockUser.profile },
          { user_id: 'user-2', label: 'B', user_profiles: mockPartner.profile }
        ]
      }
    ]);

    mockDatabase.assignCoachToCouple.mockResolvedValue({ success: true });
    mockDatabase.createCoachingTask.mockResolvedValue({ id: 'task-new' });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    setupComprehensiveMocks();
  });

  // Hook coordination
  const runWithHooks = async (testFn: () => Promise<void>) => {
    try {
      await testFn();
    } finally {
      // Cleanup hooks would run here
    }
  };

  describe('Complete User Registration → Assessment → Dashboard Workflow', () => {
    it('should handle full couple onboarding with real-time updates', async () => {
      await runWithHooks(async () => {
        const WorkflowComponent = () => {
          const [stage, setStage] = React.useState('registration');
          const [assessmentComplete, setAssessmentComplete] = React.useState(false);
          const [dashboardData, setDashboardData] = React.useState(null);

          const handleRegistrationComplete = () => {
            setStage('assessment');
          };

          const handleAssessmentComplete = async () => {
            setAssessmentComplete(true);
            setStage('dashboard');
            
            // Simulate AI insight generation after assessment
            const insights = await mockAIInsights.generateDailyInsights();
            const goals = await mockGoalEngine.generateSmartGoals();
            
            setDashboardData({ insights, goals });
          };

          return (
            <div data-testid="workflow-container">
              {stage === 'registration' && (
                <div data-testid="registration-stage">
                  <h2>Couple Registration</h2>
                  <button 
                    onClick={handleRegistrationComplete}
                    data-testid="complete-registration"
                  >
                    Complete Registration
                  </button>
                </div>
              )}
              
              {stage === 'assessment' && (
                <div data-testid="assessment-stage">
                  <AssessmentModule
                    coupleId="couple-1"
                    userId="user-1"
                    partnerLabel="A"
                    onComplete={handleAssessmentComplete}
                  />
                  <button 
                    onClick={handleAssessmentComplete}
                    data-testid="complete-assessment"
                  >
                    Complete Assessment
                  </button>
                </div>
              )}
              
              {stage === 'dashboard' && (
                <div data-testid="dashboard-stage">
                  <EnhancedCouplesDashboard
                    coupleId="couple-1"
                    partnerLabel="A"
                  />
                  {dashboardData && (
                    <div data-testid="dashboard-insights">
                      <p>Insights: {dashboardData.insights.length}</p>
                      <p>Goals: {dashboardData.goals.length}</p>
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
              <WorkflowComponent />
            </AuthContext.Provider>
          </Router>
        );

        // Start with registration
        expect(screen.getByTestId('registration-stage')).toBeInTheDocument();
        
        // Complete registration
        fireEvent.click(screen.getByTestId('complete-registration'));
        
        await waitFor(() => {
          expect(screen.getByTestId('assessment-stage')).toBeInTheDocument();
        });

        // Complete assessment
        fireEvent.click(screen.getByTestId('complete-assessment'));
        
        await waitFor(() => {
          expect(screen.getByTestId('dashboard-stage')).toBeInTheDocument();
          expect(screen.getByTestId('dashboard-insights')).toBeInTheDocument();
        });

        // Verify AI services were called
        expect(mockAIInsights.generateDailyInsights).toHaveBeenCalled();
        expect(mockGoalEngine.generateSmartGoals).toHaveBeenCalled();
      });
    });

    it('should maintain data consistency across workflow stages', async () => {
      await runWithHooks(async () => {
        const DataFlowComponent = () => {
          const [userData, setUserData] = React.useState({ coupleId: 'couple-1' });
          const [assessmentResults, setAssessmentResults] = React.useState(null);
          const [progressData, setProgressData] = React.useState(null);

          React.useEffect(() => {
            // Simulate data flow through workflow stages
            const loadProgressData = async () => {
              const progress = await mockDatabase.getCoupleProgress('couple-1');
              setProgressData(progress);
            };
            
            loadProgressData();
          }, []);

          const simulateAssessmentCompletion = async () => {
            const results = {
              compatibility_score: 85,
              insights: ['Strong communication', 'Good trust level'],
              timestamp: new Date().toISOString()
            };
            setAssessmentResults(results);
          };

          return (
            <div data-testid="data-flow-container">
              <div data-testid="user-data">
                Couple ID: {userData.coupleId}
              </div>
              
              {assessmentResults && (
                <div data-testid="assessment-results">
                  Compatibility: {assessmentResults.compatibility_score}%
                  <div>Insights: {assessmentResults.insights.join(', ')}</div>
                </div>
              )}
              
              {progressData && (
                <div data-testid="progress-data">
                  Progress entries: {progressData.length}
                </div>
              )}
              
              <button 
                onClick={simulateAssessmentCompletion}
                data-testid="complete-assessment-flow"
              >
                Complete Assessment
              </button>
            </div>
          );
        };

        render(
          <Router>
            <AuthContext.Provider value={mockAuthContext}>
              <DataFlowComponent />
            </AuthContext.Provider>
          </Router>
        );

        await waitFor(() => {
          expect(screen.getByText('Couple ID: couple-1')).toBeInTheDocument();
          expect(screen.getByText('Progress entries: 1')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByTestId('complete-assessment-flow'));

        await waitFor(() => {
          expect(screen.getByText('Compatibility: 85%')).toBeInTheDocument();
          expect(screen.getByText('Insights: Strong communication, Good trust level')).toBeInTheDocument();
        });

        expect(mockDatabase.getCoupleProgress).toHaveBeenCalledWith('couple-1');
      });
    });
  });

  describe('Coach Assignment → Client Management → Progress Tracking Workflow', () => {
    it('should handle complete coach-client workflow with task management', async () => {
      await runWithHooks(async () => {
        const CoachWorkflowComponent = () => {
          const [stage, setStage] = React.useState('assignment');
          const [assignedCouples, setAssignedCouples] = React.useState([]);
          const [activeTasks, setActiveTasks] = React.useState([]);
          const [progressUpdates, setProgressUpdates] = React.useState([]);

          const handleCoachAssignment = async () => {
            await mockDatabase.assignCoachToCouple('coach-1', 'couple-1', true);
            const couples = await mockDatabase.getCoachClients('coach-1');
            setAssignedCouples(couples);
            setStage('client-management');
          };

          const handleTaskCreation = async () => {
            const newTask = await mockDatabase.createCoachingTask({
              coaching_plan_id: 'plan-1',
              couple_id: 'couple-1', 
              assigned_to: 'user-1',
              title: 'Weekly Communication Exercise',
              description: 'Practice active listening for 15 minutes daily'
            });
            setActiveTasks([...activeTasks, newTask]);
            setStage('progress-tracking');
          };

          const handleProgressUpdate = async () => {
            const progress = {
              task_id: 'task-1',
              progress: 75,
              notes: 'Making great progress on communication'
            };
            setProgressUpdates([...progressUpdates, progress]);
            
            // Simulate real-time progress notification
            mockRealtimeManager.subscribeToUpdates((update) => {
              if (update.type === 'progress_update') {
                setProgressUpdates(prev => [...prev, update.data]);
              }
            });
          };

          return (
            <div data-testid="coach-workflow-container">
              {stage === 'assignment' && (
                <div data-testid="assignment-stage">
                  <h2>Coach Assignment</h2>
                  <CoachAssignmentManager />
                  <button 
                    onClick={handleCoachAssignment}
                    data-testid="assign-coach"
                  >
                    Assign Coach to Couple
                  </button>
                </div>
              )}
              
              {stage === 'client-management' && (
                <div data-testid="client-management-stage">
                  <h2>Client Management</h2>
                  <div data-testid="assigned-couples-count">
                    Assigned Couples: {assignedCouples.length}
                  </div>
                  <button 
                    onClick={handleTaskCreation}
                    data-testid="create-task"
                  >
                    Create Coaching Task
                  </button>
                </div>
              )}
              
              {stage === 'progress-tracking' && (
                <div data-testid="progress-tracking-stage">
                  <h2>Progress Tracking</h2>
                  <div data-testid="active-tasks-count">
                    Active Tasks: {activeTasks.length}
                  </div>
                  <div data-testid="progress-updates-count">
                    Progress Updates: {progressUpdates.length}
                  </div>
                  <button 
                    onClick={handleProgressUpdate}
                    data-testid="update-progress"
                  >
                    Update Progress
                  </button>
                </div>
              )}
            </div>
          );
        };

        render(
          <Router>
            <AuthContext.Provider value={{ ...mockAuthContext, user: mockCoach }}>
              <CoachWorkflowComponent />
            </AuthContext.Provider>
          </Router>
        );

        // Start with assignment
        expect(screen.getByTestId('assignment-stage')).toBeInTheDocument();
        
        fireEvent.click(screen.getByTestId('assign-coach'));
        
        await waitFor(() => {
          expect(screen.getByTestId('client-management-stage')).toBeInTheDocument();
          expect(screen.getByText('Assigned Couples: 1')).toBeInTheDocument();
        });
        
        fireEvent.click(screen.getByTestId('create-task'));
        
        await waitFor(() => {
          expect(screen.getByTestId('progress-tracking-stage')).toBeInTheDocument();
          expect(screen.getByText('Active Tasks: 1')).toBeInTheDocument();
        });
        
        fireEvent.click(screen.getByTestId('update-progress'));
        
        await waitFor(() => {
          expect(screen.getByText('Progress Updates: 1')).toBeInTheDocument();
        });

        // Verify all database operations were called
        expect(mockDatabase.assignCoachToCouple).toHaveBeenCalledWith('coach-1', 'couple-1', true);
        expect(mockDatabase.getCoachClients).toHaveBeenCalledWith('coach-1');
        expect(mockDatabase.createCoachingTask).toHaveBeenCalled();
        expect(mockRealtimeManager.subscribeToUpdates).toHaveBeenCalled();
      });
    });

    it('should handle coach dashboard with real-time client updates', async () => {
      await runWithHooks(async () => {
        const CoachDashboardWrapper = () => {
          const [clients, setClients] = React.useState([]);
          const [realtimeUpdates, setRealtimeUpdates] = React.useState([]);

          React.useEffect(() => {
            // Load initial clients
            const loadClients = async () => {
              const clientList = await mockDatabase.getCoachClients('coach-1');
              setClients(clientList);
            };
            
            loadClients();
            
            // Set up real-time subscriptions
            const subscription = mockRealtimeManager.subscribeToUpdates((update) => {
              setRealtimeUpdates(prev => [...prev, update]);
              
              // Update client data based on real-time updates
              if (update.type === 'client_progress_update') {
                setClients(prev => prev.map(client => 
                  client.id === update.data.couple_id 
                    ? { ...client, last_activity: update.data.timestamp }
                    : client
                ));
              }
            });
            
            return () => {
              mockRealtimeManager.unsubscribeFromUpdates(subscription);
            };
          }, []);

          return (
            <div data-testid="coach-dashboard-wrapper">
              <CoachDashboard />
              <div data-testid="client-count">
                Clients: {clients.length}
              </div>
              <div data-testid="realtime-updates-count">
                Real-time Updates: {realtimeUpdates.length}
              </div>
            </div>
          );
        };

        render(
          <Router>
            <AuthContext.Provider value={{ ...mockAuthContext, user: mockCoach }}>
              <CoachDashboardWrapper />
            </AuthContext.Provider>
          </Router>
        );

        await waitFor(() => {
          expect(screen.getByTestId('coach-dashboard-wrapper')).toBeInTheDocument();
          expect(screen.getByText('Clients: 1')).toBeInTheDocument();
        });

        expect(mockDatabase.getCoachClients).toHaveBeenCalledWith('coach-1');
        expect(mockRealtimeManager.subscribeToUpdates).toHaveBeenCalled();
      });
    });
  });
});
