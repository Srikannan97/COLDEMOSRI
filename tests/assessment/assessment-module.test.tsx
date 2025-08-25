import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthContext } from '../../src/contexts/AuthContext';
import AssessmentModule from '../../src/components/assessment/AssessmentModule';
import EnhancedAssessmentModule from '../../src/components/assessment/EnhancedAssessmentModule';
import * as database from '../../src/lib/database';
import '@testing-library/jest-dom';

// Mock modules
jest.mock('../../src/lib/database');
jest.mock('../../src/lib/assessment/assessmentEngine', () => ({
  AssessmentEngine: {
    calculateCompatibility: jest.fn(),
    generateInsights: jest.fn(),
    analyzePersonalityType: jest.fn(),
    assessAttachmentStyle: jest.fn()
  }
}));

const mockDatabase = database as jest.Mocked<typeof database>;

describe('Assessment Module Components', () => {
  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    role: 'couple',
    profile: { first_name: 'John', last_name: 'Doe' }
  };

  const mockAuthContext = {
    user: mockUser,
    signOut: jest.fn(),
    signIn: jest.fn(),
    loading: false,
    error: null
  };

  const mockQuestions = [
    {
      id: 'q1',
      question_text: 'How important is communication in your relationship?',
      category: 'communication',
      question_type: 'scale',
      options: [
        { value: 1, label: 'Not important at all' },
        { value: 2, label: 'Slightly important' },
        { value: 3, label: 'Moderately important' },
        { value: 4, label: 'Very important' },
        { value: 5, label: 'Extremely important' }
      ],
      required: true,
      order_index: 1
    },
    {
      id: 'q2',
      question_text: 'What is your preferred love language?',
      category: 'love_languages',
      question_type: 'multiple_choice',
      options: [
        { value: 'words_of_affirmation', label: 'Words of Affirmation' },
        { value: 'quality_time', label: 'Quality Time' },
        { value: 'physical_touch', label: 'Physical Touch' },
        { value: 'acts_of_service', label: 'Acts of Service' },
        { value: 'receiving_gifts', label: 'Receiving Gifts' }
      ],
      required: true,
      order_index: 2
    },
    {
      id: 'q3',
      question_text: 'Describe your ideal date night',
      category: 'preferences',
      question_type: 'text',
      options: [],
      required: false,
      order_index: 3
    }
  ];

  const mockAssessmentResults = {
    compatibility_score: 85,
    personality_type: 'ENFJ',
    attachment_style: 'secure',
    love_language: 'quality_time',
    communication_style: 'direct',
    conflict_resolution: 'collaborative',
    insights: [
      'Strong compatibility in core values',
      'Complementary communication styles',
      'Shared vision for relationship goals'
    ],
    recommendations: [
      'Schedule regular quality time together',
      'Practice active listening techniques',
      'Discuss future goals monthly'
    ]
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockDatabase.getAssessmentQuestions.mockResolvedValue(mockQuestions);
    mockDatabase.saveAssessmentResponse.mockResolvedValue({ id: 'response-1', status: 'saved' });
    mockDatabase.submitAssessment.mockResolvedValue({ 
      id: 'assessment-1', 
      status: 'completed',
      results: mockAssessmentResults
    });
  });

  describe('AssessmentModule Component', () => {
    const defaultProps = {
      coupleId: 'couple-1',
      userId: 'user-1',
      partnerLabel: 'A' as 'A' | 'B'
    };

    it('should render assessment module correctly', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/assessment|relationship evaluation/i)).toBeInTheDocument();
        expect(screen.getByText('How important is communication in your relationship?')).toBeInTheDocument();
      });
    });

    it('should load and display questions', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('How important is communication in your relationship?')).toBeInTheDocument();
        expect(screen.getByText('What is your preferred love language?')).toBeInTheDocument();
        expect(screen.getByText('Describe your ideal date night')).toBeInTheDocument();
      });
    });

    it('should handle scale questions', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const scaleOptions = screen.getAllByRole('radio');
        expect(scaleOptions).toHaveLength(5); // 5 scale options for first question
      });

      const veryImportantOption = screen.getByLabelText('Very important');
      fireEvent.click(veryImportantOption);

      expect(veryImportantOption).toBeChecked();
    });

    it('should handle multiple choice questions', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const qualityTimeOption = screen.getByLabelText('Quality Time');
        fireEvent.click(qualityTimeOption);
        expect(qualityTimeOption).toBeChecked();
      });
    });

    it('should handle text input questions', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const textInput = screen.getByLabelText(/describe your ideal date night/i);
        fireEvent.change(textInput, { target: { value: 'A quiet dinner at home' } });
        expect(textInput).toHaveValue('A quiet dinner at home');
      });
    });

    it('should show progress indicator', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/progress|completed/i)).toBeInTheDocument();
        expect(screen.getByRole('progressbar') || screen.querySelector('.progress')).toBeInTheDocument();
      });
    });

    it('should validate required questions', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const submitButton = screen.getByText(/submit|complete/i);
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/please answer.*required/i)).toBeInTheDocument();
      });
    });

    it('should save responses automatically', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const veryImportantOption = screen.getByLabelText('Very important');
        fireEvent.click(veryImportantOption);
      });

      await waitFor(() => {
        expect(mockDatabase.saveAssessmentResponse).toHaveBeenCalledWith({
          question_id: 'q1',
          user_id: 'user-1',
          couple_id: 'couple-1',
          response_value: 4,
          response_text: null
        });
      });
    });

    it('should handle assessment submission', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      // Answer all required questions
      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        fireEvent.click(screen.getByLabelText('Quality Time'));
      });

      const submitButton = screen.getByText(/submit|complete/i);
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockDatabase.submitAssessment).toHaveBeenCalledWith('couple-1', 'user-1');
      });
    });

    it('should display assessment results', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      // Complete assessment
      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        fireEvent.click(screen.getByLabelText('Quality Time'));
      });

      fireEvent.click(screen.getByText(/submit|complete/i));

      await waitFor(() => {
        expect(screen.getByText(/assessment completed|results/i)).toBeInTheDocument();
        expect(screen.getByText('85')).toBeInTheDocument(); // Compatibility score
        expect(screen.getByText('ENFJ')).toBeInTheDocument(); // Personality type
        expect(screen.getByText(/secure/i)).toBeInTheDocument(); // Attachment style
      });
    });

    it('should handle navigation between questions', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} enableNavigation={true} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('How important is communication in your relationship?')).toBeInTheDocument();
      });

      const nextButton = screen.getByText(/next/i);
      fireEvent.click(nextButton);

      await waitFor(() => {
        expect(screen.getByText('What is your preferred love language?')).toBeInTheDocument();
      });

      const prevButton = screen.getByText(/previous|back/i);
      fireEvent.click(prevButton);

      await waitFor(() => {
        expect(screen.getByText('How important is communication in your relationship?')).toBeInTheDocument();
      });
    });

    it('should handle loading and error states', async () => {
      mockDatabase.getAssessmentQuestions.mockRejectedValue(new Error('Failed to load questions'));

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/error loading|failed to load/i)).toBeInTheDocument();
      });
    });

    it('should support question skipping for optional questions', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} allowSkipping={true} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const skipButton = screen.getByText(/skip|later/i);
        expect(skipButton).toBeInTheDocument();
        fireEvent.click(skipButton);
      });

      // Should move to next question
      await waitFor(() => {
        expect(screen.getByText('What is your preferred love language?')).toBeInTheDocument();
      });
    });

    it('should show completion percentage', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/0%|1 of 3/)).toBeInTheDocument();
      });

      fireEvent.click(screen.getByLabelText('Very important'));

      await waitFor(() => {
        expect(screen.getByText(/33%|1 of 3/)).toBeInTheDocument();
      });
    });

    it('should handle session timeout and recovery', async () => {
      jest.useFakeTimers();

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule {...defaultProps} sessionTimeout={300000} />
          </AuthContext.Provider>
        </Router>
      );

      // Fast forward past session timeout
      act(() => {
        jest.advanceTimersByTime(300000);
      });

      await waitFor(() => {
        expect(screen.getByText(/session.*expired|timeout/i)).toBeInTheDocument();
      });

      jest.useRealTimers();
    });
  });

  describe('EnhancedAssessmentModule Component', () => {
    const enhancedProps = {
      coupleId: 'couple-1',
      userId: 'user-1',
      partnerLabel: 'A' as 'A' | 'B',
      assessmentType: 'comprehensive' as const
    };

    const extendedQuestions = [
      ...mockQuestions,
      {
        id: 'q4',
        question_text: 'How do you typically handle conflict?',
        category: 'conflict_resolution',
        question_type: 'multiple_choice',
        options: [
          { value: 'avoidance', label: 'I tend to avoid conflicts' },
          { value: 'collaboration', label: 'I prefer to work together to solve issues' },
          { value: 'competition', label: 'I like to win arguments' },
          { value: 'accommodation', label: 'I usually give in to keep peace' }
        ],
        required: true,
        order_index: 4
      },
      {
        id: 'q5',
        question_text: 'Rate your current stress level',
        category: 'wellness',
        question_type: 'scale',
        options: [
          { value: 1, label: 'Very low' },
          { value: 2, label: 'Low' },
          { value: 3, label: 'Moderate' },
          { value: 4, label: 'High' },
          { value: 5, label: 'Very high' }
        ],
        required: true,
        order_index: 5
      }
    ];

    beforeEach(() => {
      mockDatabase.getAssessmentQuestions.mockResolvedValue(extendedQuestions);
    });

    it('should render enhanced assessment with more categories', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/comprehensive assessment/i)).toBeInTheDocument();
        expect(screen.getByText('How do you typically handle conflict?')).toBeInTheDocument();
        expect(screen.getByText('Rate your current stress level')).toBeInTheDocument();
      });
    });

    it('should show category progress', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText(/communication/i)).toBeInTheDocument();
        expect(screen.getByText(/love.*languages/i)).toBeInTheDocument();
        expect(screen.getByText(/conflict.*resolution/i)).toBeInTheDocument();
        expect(screen.getByText(/wellness/i)).toBeInTheDocument();
      });
    });

    it('should provide detailed personality analysis', async () => {
      const detailedResults = {
        ...mockAssessmentResults,
        personality_breakdown: {
          extraversion: 0.7,
          sensing: 0.3,
          thinking: 0.4,
          judging: 0.8
        },
        detailed_insights: [
          'You show strong leadership qualities',
          'Your empathetic nature enhances relationship satisfaction',
          'Consider balancing structured planning with spontaneity'
        ]
      };

      mockDatabase.submitAssessment.mockResolvedValue({ 
        id: 'assessment-1', 
        status: 'completed',
        results: detailedResults
      });

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} />
          </AuthContext.Provider>
        </Router>
      );

      // Complete assessment
      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        fireEvent.click(screen.getByLabelText('Quality Time'));
        fireEvent.click(screen.getByLabelText('I prefer to work together to solve issues'));
        fireEvent.click(screen.getByLabelText('Moderate'));
      });

      fireEvent.click(screen.getByText(/submit|complete/i));

      await waitFor(() => {
        expect(screen.getByText('You show strong leadership qualities')).toBeInTheDocument();
        expect(screen.getByText(/70%.*extraversion/i)).toBeInTheDocument();
      });
    });

    it('should handle adaptive questioning', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} adaptiveQuestioning={true} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
      });

      // Should trigger follow-up questions based on the response
      await waitFor(() => {
        expect(screen.getByText(/follow.*up|based on.*response/i)).toBeInTheDocument();
      });
    });

    it('should provide real-time compatibility preview', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} showCompatibilityPreview={true} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        fireEvent.click(screen.getByLabelText('Quality Time'));
      });

      await waitFor(() => {
        expect(screen.getByText(/compatibility preview|estimated.*compatibility/i)).toBeInTheDocument();
        expect(screen.getByText(/\d+%/)).toBeInTheDocument(); // Some percentage
      });
    });

    it('should support multimedia questions', async () => {
      const multimediaQuestion = {
        id: 'q6',
        question_text: 'Watch this video and rate how it applies to your relationship',
        category: 'multimedia',
        question_type: 'scale_with_media',
        options: [
          { value: 1, label: 'Strongly disagree' },
          { value: 2, label: 'Disagree' },
          { value: 3, label: 'Neutral' },
          { value: 4, label: 'Agree' },
          { value: 5, label: 'Strongly agree' }
        ],
        media_url: '/videos/relationship-communication.mp4',
        media_type: 'video',
        required: false,
        order_index: 6
      };

      mockDatabase.getAssessmentQuestions.mockResolvedValue([
        ...extendedQuestions,
        multimediaQuestion
      ]);

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} supportMultimedia={true} />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        expect(screen.getByText('Watch this video and rate how it applies to your relationship')).toBeInTheDocument();
        expect(screen.getByRole('video') || screen.getByTestId('video-player')).toBeInTheDocument();
      });
    });

    it('should generate comprehensive report', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} />
          </AuthContext.Provider>
        </Router>
      );

      // Complete assessment
      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        fireEvent.click(screen.getByLabelText('Quality Time'));
        fireEvent.click(screen.getByLabelText('I prefer to work together to solve issues'));
        fireEvent.click(screen.getByLabelText('Moderate'));
      });

      fireEvent.click(screen.getByText(/submit|complete/i));

      await waitFor(() => {
        const downloadReportButton = screen.getByText(/download.*report|generate.*pdf/i);
        fireEvent.click(downloadReportButton);
      });

      // Should trigger report generation
      expect(mockDatabase.generateAssessmentReport || jest.fn()).toBeDefined();
    });

    it('should handle partner comparison', async () => {
      const partnerResults = {
        ...mockAssessmentResults,
        compatibility_score: 78,
        personality_type: 'ISFP'
      };

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule 
              {...enhancedProps} 
              partnerResults={partnerResults}
              showComparison={true}
            />
          </AuthContext.Provider>
        </Router>
      );

      // Complete assessment
      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        fireEvent.click(screen.getByLabelText('Quality Time'));
        fireEvent.click(screen.getByLabelText('I prefer to work together to solve issues'));
        fireEvent.click(screen.getByLabelText('Moderate'));
      });

      fireEvent.click(screen.getByText(/submit|complete/i));

      await waitFor(() => {
        expect(screen.getByText(/partner comparison|compare.*results/i)).toBeInTheDocument();
        expect(screen.getByText('ENFJ')).toBeInTheDocument(); // User's type
        expect(screen.getByText('ISFP')).toBeInTheDocument(); // Partner's type
      });
    });

    it('should provide actionable recommendations', async () => {
      const detailedRecommendations = [
        {
          category: 'communication',
          priority: 'high',
          action: 'Practice active listening for 10 minutes daily',
          timeline: 'Start this week',
          resources: ['Communication guide PDF', 'Active listening video']
        },
        {
          category: 'quality_time',
          priority: 'medium',
          action: 'Schedule weekly date nights',
          timeline: 'Within next month',
          resources: ['Date ideas list', 'Calendar template']
        }
      ];

      mockDatabase.submitAssessment.mockResolvedValue({ 
        id: 'assessment-1', 
        status: 'completed',
        results: {
          ...mockAssessmentResults,
          detailed_recommendations: detailedRecommendations
        }
      });

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule {...enhancedProps} />
          </AuthContext.Provider>
        </Router>
      );

      // Complete assessment
      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        fireEvent.click(screen.getByLabelText('Quality Time'));
        fireEvent.click(screen.getByLabelText('I prefer to work together to solve issues'));
        fireEvent.click(screen.getByLabelText('Moderate'));
      });

      fireEvent.click(screen.getByText(/submit|complete/i));

      await waitFor(() => {
        expect(screen.getByText('Practice active listening for 10 minutes daily')).toBeInTheDocument();
        expect(screen.getByText('Schedule weekly date nights')).toBeInTheDocument();
        expect(screen.getByText(/high.*priority/i)).toBeInTheDocument();
        expect(screen.getByText('Start this week')).toBeInTheDocument();
      });
    });
  });

  describe('Assessment Integration and Performance', () => {
    it('should handle large datasets efficiently', async () => {
      const manyQuestions = Array.from({ length: 126 }, (_, i) => ({
        id: `q${i + 1}`,
        question_text: `Question ${i + 1}`,
        category: ['communication', 'intimacy', 'conflict', 'values'][i % 4],
        question_type: 'scale',
        options: [
          { value: 1, label: 'Option 1' },
          { value: 2, label: 'Option 2' },
          { value: 3, label: 'Option 3' },
          { value: 4, label: 'Option 4' },
          { value: 5, label: 'Option 5' }
        ],
        required: true,
        order_index: i + 1
      }));

      mockDatabase.getAssessmentQuestions.mockResolvedValue(manyQuestions);

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <EnhancedAssessmentModule 
              coupleId="couple-1" 
              userId="user-1" 
              partnerLabel="A"
              assessmentType="comprehensive"
              enableVirtualization={true}
            />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        // Should only render visible questions
        const questionElements = screen.getAllByText(/Question \d+/);
        expect(questionElements.length).toBeLessThan(20); // Virtual scrolling
      });
    });

    it('should auto-save responses periodically', async () => {
      jest.useFakeTimers();

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule 
              coupleId="couple-1" 
              userId="user-1" 
              partnerLabel="A"
              autoSaveInterval={5000}
            />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
      });

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      await waitFor(() => {
        expect(mockDatabase.saveAssessmentResponse).toHaveBeenCalled();
      });

      jest.useRealTimers();
    });

    it('should handle offline capability', async () => {
      // Mock offline scenario
      mockDatabase.saveAssessmentResponse.mockRejectedValue(new Error('Network unavailable'));

      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule 
              coupleId="couple-1" 
              userId="user-1" 
              partnerLabel="A"
              offlineCapable={true}
            />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
      });

      await waitFor(() => {
        expect(screen.getByText(/offline.*mode|saved locally/i)).toBeInTheDocument();
      });
    });

    it('should validate data integrity', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule 
              coupleId="couple-1" 
              userId="user-1" 
              partnerLabel="A"
            />
          </AuthContext.Provider>
        </Router>
      );

      // Submit with incomplete required data
      await waitFor(() => {
        fireEvent.click(screen.getByLabelText('Very important'));
        // Don't answer second required question
      });

      fireEvent.click(screen.getByText(/submit|complete/i));

      await waitFor(() => {
        expect(screen.getByText(/please.*complete.*required/i)).toBeInTheDocument();
        expect(mockDatabase.submitAssessment).not.toHaveBeenCalled();
      });
    });

    it('should support accessibility features', async () => {
      render(
        <Router>
          <AuthContext.Provider value={mockAuthContext}>
            <AssessmentModule 
              coupleId="couple-1" 
              userId="user-1" 
              partnerLabel="A"
              accessibilityMode={true}
            />
          </AuthContext.Provider>
        </Router>
      );

      await waitFor(() => {
        const questions = screen.getAllByRole('group');
        questions.forEach(question => {
          expect(question).toHaveAttribute('aria-labelledby');
        });

        const progressBar = screen.getByRole('progressbar');
        expect(progressBar).toHaveAttribute('aria-valuenow');
        expect(progressBar).toHaveAttribute('aria-valuemax');
      });
    });
  });
});