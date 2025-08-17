import React, { useState, useEffect } from 'react';
import { Target, ArrowRight, ArrowLeft, CheckCircle, Loader, Book } from 'lucide-react';
import { getActiveAssessment, createSubmission, saveResponse, completeSubmission } from '../../lib/database';
import { generateCoachingPlan } from '../../lib/coaching-engine';
import type { Assessment, Question, Submission, Response } from '../../types/database';

interface AssessmentModuleProps {
  coupleId: string;
  userId: string;
  partnerLabel: 'A' | 'B';
  onComplete: () => void;
}

const AssessmentModule: React.FC<AssessmentModuleProps> = ({ 
  coupleId, 
  userId, 
  partnerLabel, 
  onComplete 
}) => {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, number | string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAssessment();
  }, []);

  const loadAssessment = async () => {
    try {
      setIsLoading(true);
      const assessmentData = await getActiveAssessment();
      setAssessment(assessmentData);

      // Create or get existing submission
      const submissionData = await createSubmission(assessmentData.id, userId);
      setSubmission(submissionData);

    } catch (error: any) {
      console.error('Failed to load assessment:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResponse = async (questionId: string, value: number | string) => {
    if (!assessment || !submission) return;

    setResponses(prev => ({ ...prev, [questionId]: value }));

    try {
      setIsSaving(true);
      await saveResponse(assessment.id, submission.id, questionId, userId, value);
    } catch (error: any) {
      console.error('Failed to save response:', error);
      setError('Failed to save response. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleNext = () => {
    if (!assessment || currentQuestionIndex >= assessment.questions.length - 1) return;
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
      await completeSubmission(submission.id);
      
      // Generate coaching plan
      await generateCoachingPlan(coupleId);
      
      onComplete();
    } catch (error: any) {
      console.error('Failed to complete assessment:', error);
      setError('Failed to complete assessment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !assessment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Assessment Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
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

  const currentQuestion = assessment.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / assessment.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === assessment.questions.length - 1;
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center">
                <Target className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Relationship Assessment</h1>
                <p className="text-sm text-gray-600">Partner {partnerLabel}</p>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {assessment.questions.length}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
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
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-4">Domain Progress</h3>
              <div className="space-y-3">
                {Object.entries(domainProgress).map(([domain, progress]) => (
                  <div key={domain} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 capitalize">
                      {domain.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-8 bg-gray-200 rounded-full h-1.5">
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
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Book className="h-5 w-5 text-teal-600" />
                  <span className="text-sm font-medium text-teal-600 uppercase tracking-wide">
                    {currentQuestion.domain.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 leading-relaxed">
                  {currentQuestion.prompt}
                </h2>
              </div>

              {/* Question Input */}
              <div className="mb-8">
                {currentQuestion.qtype === 'likert' && (
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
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
                              ? 'border-teal-600 bg-teal-50 text-teal-600'
                              : 'border-gray-200 hover:border-gray-300 text-gray-700'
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
                            ? 'border-teal-600 bg-teal-50 text-teal-600'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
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
                  className="flex items-center gap-2 px-6 py-3 text-gray-600 hover:text-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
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