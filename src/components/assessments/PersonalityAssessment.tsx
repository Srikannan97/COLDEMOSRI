/**
 * PersonalityAssessment Component
 * HeartConnect: Multi-step personality assessment questionnaire
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  CheckCircleIcon,
  ClockIcon,
  UserIcon,
  HeartIcon,
  ChatBubbleLeftRightIcon,
  ScaleIcon
} from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import PersonalityAssessmentService from '../../services/personalityAssessment';
import LoadingState from '../ui/LoadingState';
import { toast } from 'react-hot-toast';

import type {
  PersonalityAssessment as AssessmentType,
  AssessmentQuestion,
  AnswerValue,
  QuestionBank,
  AssessmentProgress,
  ValidationResult
} from '../../types/personalityAssessment';

interface PersonalityAssessmentProps {
  userId?: string;
  onComplete?: (assessment: AssessmentType) => void;
  showHeader?: boolean;
}

const PersonalityAssessment: React.FC<PersonalityAssessmentProps> = ({
  userId,
  onComplete,
  showHeader = true
}) => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [assessment, setAssessment] = useState<AssessmentType | null>(null);
  const [questionBank, setQuestionBank] = useState<QuestionBank | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [progress, setProgress] = useState<AssessmentProgress>({
    current_question: 0,
    total_questions: 25,
    answered_questions: [],
    percentage_complete: 0,
    estimated_time_remaining: 25
  });

  // Get current user
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    };
    getCurrentUser();
  }, []);

  // Initialize assessment
  useEffect(() => {
    const initializeAssessment = async () => {
      if (!currentUser && !userId) return;
      
      try {
        setLoading(true);
        const targetUserId = userId || currentUser?.id;
        
        // Get or create assessment
        const assessmentData = await PersonalityAssessmentService.getOrCreateAssessment(targetUserId);
        setAssessment(assessmentData);
        setAnswers(assessmentData.answers || {});

        // Get question bank
        const bankData = await PersonalityAssessmentService.getQuestionBank();
        setQuestionBank(bankData);

        // Set initial progress
        const answeredQuestions = Object.keys(assessmentData.answers || {});
        const currentIndex = Math.max(0, answeredQuestions.length - 1);
        setCurrentQuestionIndex(currentIndex);

        updateProgress(answeredQuestions, bankData.total_questions);

      } catch (error) {
        console.error('Error initializing assessment:', error);
        toast.error('Failed to load assessment');
      } finally {
        setLoading(false);
      }
    };

    initializeAssessment();
  }, [currentUser, userId]);

  // Update progress tracking
  const updateProgress = useCallback((answeredQuestions: string[], totalQuestions: number) => {
    const percentage = (answeredQuestions.length / totalQuestions) * 100;
    const timePerQuestion = 1.5; // minutes
    const remainingQuestions = totalQuestions - answeredQuestions.length;
    
    setProgress({
      current_question: answeredQuestions.length,
      total_questions: totalQuestions,
      answered_questions: answeredQuestions,
      percentage_complete: Math.round(percentage),
      estimated_time_remaining: Math.ceil(remainingQuestions * timePerQuestion)
    });
  }, []);

  // Handle answer selection
  const handleAnswerSelect = async (questionId: string, answer: Omit<AnswerValue, 'answered_at'>) => {
    if (!assessment) return;

    try {
      setSaving(true);
      
      // Update local state
      const updatedAnswers = {
        ...answers,
        [questionId]: {
          ...answer,
          answered_at: new Date().toISOString()
        }
      };
      setAnswers(updatedAnswers);

      // Save to database
      const updatedAssessment = await PersonalityAssessmentService.saveAnswer(
        assessment.id,
        questionId,
        answer
      );
      
      setAssessment(updatedAssessment);
      
      // Update progress
      const answeredQuestions = Object.keys(updatedAnswers);
      updateProgress(answeredQuestions, questionBank?.total_questions || 25);

      toast.success('Answer saved', { duration: 1000 });
    } catch (error) {
      console.error('Error saving answer:', error);
      toast.error('Failed to save answer');
    } finally {
      setSaving(false);
    }
  };

  // Navigate to next question
  const goToNextQuestion = () => {
    if (questionBank && currentQuestionIndex < questionBank.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  // Navigate to previous question
  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Complete assessment
  const handleCompleteAssessment = async () => {
    if (!assessment) return;

    try {
      setCompleting(true);
      
      // Validate assessment
      const validation = await PersonalityAssessmentService.validateAssessment(assessment);
      
      if (!validation.is_valid) {
        toast.error('Please complete all required questions before submitting');
        return;
      }

      if (validation.warnings.length > 0) {
        const proceed = window.confirm(
          `${validation.warnings.join('\n')}\n\nDo you want to continue with the analysis?`
        );
        if (!proceed) return;
      }

      // Complete assessment
      const completedAssessment = await PersonalityAssessmentService.completeAssessment(assessment.id);
      
      toast.success('Assessment completed! Generating your personality insights...');
      
      // Call completion callback or navigate
      if (onComplete) {
        onComplete(completedAssessment);
      } else {
        navigate('/dashboard/personality-results', { 
          state: { assessmentId: completedAssessment.id }
        });
      }

    } catch (error) {
      console.error('Error completing assessment:', error);
      toast.error('Failed to complete assessment');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingState />
      </div>
    );
  }

  if (!questionBank || !assessment) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Unable to load assessment. Please try again.</p>
      </div>
    );
  }

  const currentQuestion = questionBank.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questionBank.questions.length - 1;
  const isAnswered = currentQuestion && answers[currentQuestion.question_id];
  const canProceed = isAnswered || !currentQuestion.is_required;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      {showHeader && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                <HeartIcon className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Personality Assessment</h1>
                <p className="text-gray-600">Discover your relationship compatibility insights</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <ClockIcon className="w-4 h-4" />
                <span>{progress.estimated_time_remaining} min remaining</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress: {progress.current_question} of {progress.total_questions}</span>
              <span>{progress.percentage_complete}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress.percentage_complete}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Question Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Question Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start space-x-4">
            <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
              {currentQuestionIndex + 1}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  {currentQuestion.question_category.replace('_', ' ')}
                </span>
                {currentQuestion.question_subcategory && (
                  <>
                    <span className="text-gray-300">•</span>
                    <span className="text-sm text-gray-400">
                      {currentQuestion.question_subcategory.replace('_', ' ')}
                    </span>
                  </>
                )}
                {currentQuestion.is_required && (
                  <span className="text-red-500 text-sm">*</span>
                )}
              </div>
              <h2 className="text-xl font-semibold text-gray-900 leading-relaxed">
                {currentQuestion.question_text}
              </h2>
            </div>
          </div>
        </div>

        {/* Answer Options */}
        <div className="p-6">
          <QuestionRenderer 
            question={currentQuestion}
            selectedAnswer={answers[currentQuestion.question_id]}
            onAnswerSelect={(answer) => handleAnswerSelect(currentQuestion.question_id, answer)}
            disabled={saving}
          />
        </div>

        {/* Navigation */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <button
              onClick={goToPreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeftIcon className="w-5 h-5" />
              <span>Previous</span>
            </button>

            <div className="flex items-center space-x-4">
              {saving && (
                <div className="flex items-center space-x-2 text-gray-500">
                  <div className="animate-spin w-4 h-4 border-2 border-white/20 border-t-white rounded-full"></div>
                  <span className="text-sm">Saving...</span>
                </div>
              )}

              {isLastQuestion ? (
                <button
                  onClick={handleCompleteAssessment}
                  disabled={completing || !canProceed}
                  className="flex items-center space-x-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-2 rounded-lg hover:from-pink-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {completing ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white/20 border-t-white rounded-full"></div>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircleIcon className="w-5 h-5" />
                      <span>Complete Assessment</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={goToNextQuestion}
                  disabled={!canProceed}
                  className="flex items-center space-x-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-2 rounded-lg hover:from-pink-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRightIcon className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <ChatBubbleLeftRightIcon className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="font-medium text-blue-900 mb-1">Assessment Tips</h3>
            <p className="text-blue-800 text-sm">
              Answer honestly based on how you typically think, feel, and behave in relationships. 
              There are no right or wrong answers - this assessment helps create your unique personality profile 
              for better relationship compatibility matching.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Question renderer component for different question types
interface QuestionRendererProps {
  question: AssessmentQuestion;
  selectedAnswer?: AnswerValue;
  onAnswerSelect: (answer: Omit<AnswerValue, 'answered_at'>) => void;
  disabled?: boolean;
}

const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  selectedAnswer,
  onAnswerSelect,
  disabled = false
}) => {
  switch (question.question_type) {
    case 'multiple_choice':
      return (
        <div className="space-y-3">
          {question.answer_options.map((option) => (
            <label 
              key={option.id}
              className={`flex items-start space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all hover:bg-gray-50 ${
                selectedAnswer?.option_id === option.id
                  ? 'border-pink-500 bg-pink-50'
                  : 'border-gray-200'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="relative">
                <input
                  type="radio"
                  name={question.question_id}
                  value={option.id}
                  checked={selectedAnswer?.option_id === option.id}
                  onChange={() => onAnswerSelect({
                    option_id: option.id,
                    value: option.value,
                    score: option.score
                  })}
                  disabled={disabled}
                  className="w-4 h-4 text-pink-600 border-gray-300 focus:ring-pink-500"
                />
              </div>
              <div className="flex-1">
                <span className="font-medium text-gray-900">{option.text}</span>
                {option.description && (
                  <p className="text-sm text-gray-500 mt-1">{option.description}</p>
                )}
              </div>
            </label>
          ))}
        </div>
      );

    case 'scale':
      const scaleOptions = question.answer_options.sort((a, b) => 
        (typeof a.value === 'number' && typeof b.value === 'number') 
          ? a.value - b.value 
          : 0
      );
      
      return (
        <div className="space-y-4">
          <div className="flex justify-between text-sm text-gray-600">
            <span>{scaleOptions[0]?.text}</span>
            <span>{scaleOptions[scaleOptions.length - 1]?.text}</span>
          </div>
          <div className="flex justify-between items-center">
            {scaleOptions.map((option, index) => (
              <label
                key={option.id}
                className={`flex flex-col items-center cursor-pointer ${disabled ? 'cursor-not-allowed' : ''}`}
              >
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-semibold transition-all ${
                  selectedAnswer?.option_id === option.id
                    ? 'border-pink-500 bg-pink-500 text-white'
                    : 'border-gray-300 hover:border-gray-400'
                } ${disabled ? 'opacity-50' : ''}`}>
                  {option.value}
                </div>
                <input
                  type="radio"
                  name={question.question_id}
                  value={option.id}
                  checked={selectedAnswer?.option_id === option.id}
                  onChange={() => onAnswerSelect({
                    option_id: option.id,
                    value: option.value,
                    score: option.score
                  })}
                  disabled={disabled}
                  className="sr-only"
                />
                <span className="text-xs text-gray-500 mt-2 text-center">
                  {typeof option.value === 'number' && index === 0 && 'Strongly Disagree'}
                  {typeof option.value === 'number' && index === scaleOptions.length - 1 && 'Strongly Agree'}
                </span>
              </label>
            ))}
          </div>
        </div>
      );

    case 'boolean':
      const yesOption = question.answer_options.find(opt => opt.value === true || opt.value === 'yes');
      const noOption = question.answer_options.find(opt => opt.value === false || opt.value === 'no');
      
      return (
        <div className="flex space-x-4">
          {[yesOption, noOption].filter(Boolean).map((option) => (
            <label
              key={option!.id}
              className={`flex-1 p-4 rounded-lg border-2 cursor-pointer transition-all hover:bg-gray-50 ${
                selectedAnswer?.option_id === option!.id
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-center space-x-3">
                <input
                  type="radio"
                  name={question.question_id}
                  value={option!.id}
                  checked={selectedAnswer?.option_id === option!.id}
                  onChange={() => onAnswerSelect({
                    option_id: option!.id,
                    value: option!.value,
                    score: option!.score
                  })}
                  disabled={disabled}
                  className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                />
                <span className="font-medium text-gray-900">{option!.text}</span>
              </div>
            </label>
          ))}
        </div>
      );

    default:
      return (
        <div className="text-gray-500 italic">
          Unsupported question type: {question.question_type}
        </div>
      );
  }
};

export default PersonalityAssessment;