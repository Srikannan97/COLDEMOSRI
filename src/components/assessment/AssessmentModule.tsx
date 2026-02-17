import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Target, ArrowRight, ArrowLeft, CheckCircle, Loader, Book, Heart } from 'lucide-react';
import * as database from '../../lib/database';
import { callTherapyOperation } from '../../lib/database';
import { useAuth } from '../../contexts/AuthContext';
import { logger } from '../../lib/logger';
import { useComponentLogger } from '../../hooks/useComponentLogger';
import { analyzeAssessmentResponses } from '../../lib/analysis-service';
import type { Assessment, Question, Submission, Response } from '../../types/database';

const AssessmentModule: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const coupleId = searchParams.get('couple') || '';
  const partnerLabel = (searchParams.get('label') as 'A' | 'B') || 'A';

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, number | string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Component logging
  const componentLogger = useComponentLogger({ 
    componentName: 'AssessmentModule',
    logProps: true,
    logState: true,
    logInteractions: true,
    logApiCalls: true,
    logErrors: true
  });

  // Log initial parameters
  useEffect(() => {
    componentLogger.logState('initialParams', null, { coupleId, partnerLabel, userId: user?.id });
  }, [coupleId, partnerLabel, user?.id, componentLogger]);

  // Log assessment loading state
  useEffect(() => {
    componentLogger.logState('isLoading', !isLoading, isLoading);
  }, [isLoading, componentLogger]);

  // Log current question changes
  useEffect(() => {
    if (assessment?.questions) {
      const currentQuestion = assessment.questions[currentQuestionIndex];
      componentLogger.logInteraction('QUESTION_CHANGE', { 
        questionIndex: currentQuestionIndex,
        questionId: currentQuestion?.id,
        questionText: currentQuestion?.question_text?.substring(0, 50) + '...'
      });
    }
  }, [currentQuestionIndex, assessment, componentLogger]);

  useEffect(() => {
    if (user && coupleId) {
      loadAssessment();
    }
  }, [user, coupleId]);

  const loadAssessment = async () => {
    if (!user) return;

    try {
      logger.info('assessment', 'Starting assessment load', { userId: user.id, coupleId, partnerLabel });
      setIsLoading(true);
      
      let assessmentData;
      try {
        assessmentData = await database.getActiveAssessment();
      } catch (assessmentError: any) {
        logger.error('assessment', 'Failed to load assessment from database', { error: assessmentError.message, userId: user.id });
        
        // If it's the infinite recursion error, show user-friendly message
        if (assessmentError.message?.includes('infinite recursion')) {
          setError('Database configuration issue detected. Please contact support to resolve table policies.');
          return;
        }
        
        // For other errors, show generic message
        setError('Unable to load assessment. Please try again or contact support.');
        return;
      }
      
      setAssessment(assessmentData);
      logger.info('assessment', 'Assessment loaded successfully', { assessmentId: assessmentData.id, questionCount: assessmentData.questions?.length || 0 });

      // Create or get existing submission
      let submissionData;
      try {
        submissionData = await database.createSubmission(assessmentData.id, user.id);
      } catch (submissionError: any) {
        logger.error('assessment', 'Failed to create submission', { error: submissionError.message, assessmentId: assessmentData.id, userId: user.id });

        // Show more specific error message based on the error
        if (submissionError.message?.includes('Authentication required')) {
          setError('Authentication required: Please sign in to continue with the assessment. If you are already signed in, try refreshing the page.');
        } else {
          setError('Unable to start assessment. Database configuration issue. Please contact support.');
        }
        return;
      }
      
      setSubmission(submissionData);

      // Load existing responses if any
      try {
        const { data: existingResponses, error: responsesError } = await database.supabase
          .from('responses')
          .select('question_id, value_numeric, value_text')
          .eq('submission_id', submissionData.id);

        if (responsesError) {
          logger.warn('assessment', 'Could not load existing responses', { error: responsesError.message, submissionId: submissionData.id });
          // Continue without existing responses - start fresh
        } else {
          logger.debug('assessment', 'Loaded existing responses', { count: existingResponses?.length || 0, submissionId: submissionData.id });
          const responseMap: Record<string, number | string> = {};
          existingResponses?.forEach(response => {
            responseMap[response.question_id] = response.value_numeric ?? response.value_text ?? '';
          });
          setResponses(responseMap);
        }
      } catch (responseError) {
        logger.warn('assessment', 'Failed to load existing responses, starting fresh', { error: responseError, submissionId: submissionData.id });
        // Continue with empty responses
      }


    } catch (error: any) {
      logger.error('assessment', 'Assessment load failed', { error: error.message, userId: user.id });
      setError(error.message);
    } finally {
      logger.debug('assessment', 'Assessment loading completed');
      setIsLoading(false);
    }
  };

  const handleResponse = async (questionId: string, value: number | string) => {
    if (!assessment || !submission) return;

    setResponses(prev => ({ ...prev, [questionId]: value }));
    logger.userAction('answer_question', 'AssessmentModule', { questionId, value, assessmentId: assessment.id });

    try {
      setIsSaving(true);
      await database.saveResponse(assessment.id, submission.id, questionId, user!.id, value);
      logger.debug('assessment', 'Response saved successfully', { questionId, value, submissionId: submission.id });
    } catch (error: any) {
      logger.error('assessment', 'Failed to save response', { error: error.message, questionId, value, submissionId: submission.id });
      setError('Failed to save response. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Visibility evaluation using question metadata.show_if / hide_if
  const isQuestionVisible = (q: Question): boolean => {
    const meta: any = (q as any).metadata || {};
    const show = meta.show_if;
    const hide = meta.hide_if;
    const evalCond = (cond: any): boolean => {
      if (!cond) return true;
      const targetId = cond.question_id as string;
      const op = (cond.operator || '>=').toString();
      const val = cond.value;
      const resp = responses[targetId];
      if (resp === undefined || resp === null) return false; // require an answer first
      if (typeof resp === 'number' && typeof val === 'number') {
        switch (op) {
          case '>=': return resp >= val;
          case '>': return resp > val;
          case '<=': return resp <= val;
          case '<': return resp < val;
          case '==': return resp === val;
          case '!=': return resp !== val;
          default: return false;
        }
      }
      if (typeof resp === 'string') {
        if (op === 'exists') return (resp as string).trim().length > 0;
        if (op === '==') return resp === String(val ?? '');
        if (op === '!=') return resp !== String(val ?? '');
      }
      return false;
    };
    if (hide && evalCond(hide)) return false;
    if (show) return evalCond(show);
    return true;
  };

  const visibleQuestions = assessment ? assessment.questions.filter(isQuestionVisible) : [];

  const handleNext = () => {
    if (!visibleQuestions || currentQuestionIndex >= visibleQuestions.length - 1) return;
    setCurrentQuestionIndex(prev => prev + 1);
  };

  const handlePrevious = () => {
    if (currentQuestionIndex <= 0) return;
    setCurrentQuestionIndex(prev => prev - 1);
  };

  const handleComplete = async () => {
    if (!submission) return;

    try {
      setIsLoading(true);
      
      // Complete submission
      await database.completeSubmission(submission.id);

      // Trigger AI-powered psychological analysis in background
      if (user?.id) {
        const responseArray = Object.entries(responses).map(([questionId, value]) => {
          const question = assessment?.questions?.find(q => q.id === questionId);
          return {
            questionId,
            value: typeof value === 'number' ? value : parseInt(String(value), 10) || 3,
            domain: (question as any)?.domain || 'general',
          };
        });
        analyzeAssessmentResponses(user.id, responseArray)
          .then(result => {
            if (result.success) logger.info('assessment', 'Psychological AI analysis completed');
            else logger.warn('assessment', 'Psychological AI analysis failed', { error: result.error });
          })
          .catch(err => logger.warn('assessment', 'Psychological AI analysis error', { error: err.message }));
      }

      // For couples: Check if both partners have completed
      if (coupleId && coupleId.trim() !== '') {
        const { data: bothCompleted, error: checkError } = await database.supabase
          .from('submissions')
          .select('user_id, status')
          .eq('assessment_id', assessment!.id)
          .in('user_id', await getCoupleUserIds());

        if (checkError) throw checkError;

        const completedCount = bothCompleted?.filter(s => s.status === 'complete').length || 0;
        
        if (completedCount === 2) {
          // Both completed - generate coaching plan on server
          await callTherapyOperation('generate_coaching_plan', { coupleId });
        }
      }
      
      // Smart routing based on user's journey and context
      await routeAfterAssessmentCompletion();
      
    } catch (error: any) {
      console.error('Failed to complete assessment:', error);
      setError('Failed to complete assessment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const routeAfterAssessmentCompletion = async () => {
    try {
      // Determine next step based on journey type and completion status
      if (coupleId && coupleId.trim() !== '') {
        // Couples journey - always go to couples dashboard
        navigate('/dashboard');
        return;
      }
      
      // For individual/matchmaking journeys, provide smart routing
      const assessmentType = new URLSearchParams(window.location.search).get('type');
      const isPersonalityAssessment = assessmentType === 'personality';
      
      // Check user's journey preference from localStorage or URL params
      const urlParams = new URLSearchParams(window.location.search);
      const landingSource = urlParams.get('source') || sessionStorage.getItem('landingSource');
      
      if (landingSource === 'matchmaking' || landingSource === 'couples') {
        // User came from matchmaking or couples landing
        if (isPersonalityAssessment) {
          // After personality assessment, suggest next steps with guidance
          navigate('/individual/dashboard?tab=overview&source=assessment_complete&highlight=next_steps');
        } else {
          // After relationship assessment, go to compatibility features
          navigate('/individual/dashboard?tab=compatibility-gallery&source=assessment_complete');
        }
      } else {
        // Individual journey: focus on personal analysis
        if (isPersonalityAssessment) {
          navigate('/individual/dashboard?tab=personal-analysis&source=assessment_complete&highlight=personality');
        } else {
          navigate('/individual/dashboard?tab=personal-analysis&source=assessment_complete');
        }
      }
      
    } catch (error) {
      logger.error('assessment', 'Smart routing failed, using fallback', { error });
      // Fallback to basic routing
      if (coupleId && coupleId.trim() !== '') {
        navigate('/dashboard');
      } else {
        navigate('/individual/dashboard');
      }
    }
  };

  const getCoupleUserIds = async () => {
    const { data, error } = await database.supabase
      .from('couple_members')
      .select('user_id')
      .eq('couple_id', coupleId);

    if (error) throw error;
    return data?.map(m => m.user_id) || [];
  };

  if (isLoading && !assessment) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Assessment Error</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={loadAssessment}
            className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!assessment || !submission) return null;

  // Re-align index if visibility changed
  const safeIndex = Math.min(currentQuestionIndex, Math.max(visibleQuestions.length - 1, 0));
  const currentQuestion = visibleQuestions[safeIndex];
  const progress = visibleQuestions.length > 0 ? ((safeIndex + 1) / visibleQuestions.length) * 100 : 0;
  const isLastQuestion = safeIndex === visibleQuestions.length - 1;
  if (safeIndex !== currentQuestionIndex) {
    setCurrentQuestionIndex(safeIndex);
  }
  const canProceed = responses[currentQuestion.id] !== undefined;

  // Group questions by domain for progress visualization
  const domainProgress = assessment.questions.reduce((acc, question, index) => {
    if (!acc[question.domain]) {
      acc[question.domain] = { total: 0, answered: 0 };
    }
    acc[question.domain].total++;
    if (responses[question.id] !== undefined) {
      acc[question.domain].answered++;
    }
    return acc;
  }, {} as Record<string, { total: number; answered: number }>);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center">
                <Target className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Relationship Assessment</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Partner {partnerLabel}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Question {currentQuestionIndex + 1} of {assessment.questions.length}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Domain Progress Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 sticky top-24">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Domain Progress</h3>
              <div className="space-y-3">
                {Object.entries(domainProgress).map(([domain, progress]) => (
                  <div key={domain} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                      {domain.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-8 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-teal-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${(progress.answered / progress.total) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500">
                        {progress.answered}/{progress.total}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Question Content */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
              {/* Safety & Sensitive Domain Notices */}
              {['safety', 'sexual_intimacy', 'substance_use', 'mental_health'].includes(currentQuestion.domain) && (
                <div className="mb-6 p-4 rounded-lg border bg-rose-50 border-rose-200 dark:bg-rose-900/20 dark:border-rose-800">
                  <p className="text-sm text-rose-900 dark:text-rose-300 font-medium">
                    This section may include sensitive questions. Your responses are private and only shared according to your consent settings.
                    If you feel unsafe, please seek immediate support. In Australia: 1800RESPECT (1800 737 732). In an emergency, call 000.
                  </p>
                </div>
              )}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Book className="h-5 w-5 text-teal-600" />
                  <span className="text-sm font-medium text-teal-600 uppercase tracking-wide">
                    {currentQuestion.domain.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white leading-relaxed">
                  {currentQuestion.prompt}
                </h2>
              </div>

              {/* Question Input */}
              <div className="mb-8">
                {currentQuestion.qtype === 'likert' && (
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                      <span>Strongly Disagree</span>
                      <span>Strongly Agree</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          onClick={() => handleResponse(currentQuestion.id, value)}
                          className={`flex-1 py-4 rounded-lg border-2 transition-all duration-200 ${
                            responses[currentQuestion.id] === value
                              ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          <div className="text-lg font-semibold">{value}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentQuestion.qtype === 'multi' && currentQuestion.question_options && (
                  <div className="space-y-3">
                    {currentQuestion.question_options.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => handleResponse(currentQuestion.id, option.value)}
                        className={`w-full p-4 text-left border-2 rounded-lg transition-all duration-200 ${
                          responses[currentQuestion.id] === option.value
                            ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}

                {currentQuestion.qtype === 'text' && (
                  <textarea
                    value={responses[currentQuestion.id] as string || ''}
                    onChange={(e) => handleResponse(currentQuestion.id, e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none dark:bg-gray-700 dark:text-white"
                    rows={6}
                    placeholder="Share your thoughts..."
                  />
                )}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className="flex items-center gap-2 px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </button>

                {isSaving && (
                  <div className="flex items-center gap-2 text-gray-500">
                    <Loader className="h-4 w-4 animate-spin" />
                    Saving...
                  </div>
                )}

                {isLastQuestion ? (
                  <button
                    onClick={handleComplete}
                    disabled={!canProceed || isLoading}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Completing...
                      </>
                    ) : (
                      <>
                        Complete Assessment
                        <CheckCircle className="h-4 w-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleNext}
                    disabled={!canProceed}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentModule;
