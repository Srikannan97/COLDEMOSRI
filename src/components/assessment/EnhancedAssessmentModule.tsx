import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Target, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Loader, 
  Book, 
  Heart,
  Brain,
  Users,
  Sparkles,
  BarChart3,
  Lock,
  Unlock
} from 'lucide-react';
import * as database from '../../lib/database';
import { callTherapyOperation } from '../../lib/database';
import { calculateMBTIType, calculateValuesProfile } from '../../lib/analysis-service';
import { useAuth } from '../../contexts/AuthContext';
import type { Assessment, Question, Submission, Response } from '../../types/database';

interface AssessmentSection {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  questionCount: number;
  required: boolean;
  unlockInsight: string;
  estimatedTime: string;
  color: string;
}

const assessmentSections: AssessmentSection[] = [
  {
    id: 'core',
    title: 'Core Relationship Assessment',
    description: 'Essential questions about your relationship dynamics',
    icon: Heart,
    questionCount: 76,
    required: true,
    unlockInsight: 'Basic compatibility report',
    estimatedTime: '20-25 min',
    color: 'bg-rose-500'
  },
  {
    id: 'mbti',
    title: 'Personality Type (MBTI)',
    description: 'Discover your personality type and how it affects your relationship',
    icon: Brain,
    questionCount: 16,
    required: false,
    unlockInsight: 'Personality compatibility analysis',
    estimatedTime: '5-7 min',
    color: 'bg-purple-500'
  },
  {
    id: 'attachment',
    title: 'Attachment Style',
    description: 'Understand your attachment patterns in relationships',
    icon: Lock,
    questionCount: 8,
    required: false,
    unlockInsight: 'Attachment security roadmap',
    estimatedTime: '3-4 min',
    color: 'bg-blue-500'
  },
  {
    id: 'love_language',
    title: 'Love Languages',
    description: 'Learn how you give and receive love',
    icon: Heart,
    questionCount: 10,
    required: false,
    unlockInsight: 'Love language translation guide',
    estimatedTime: '3-4 min',
    color: 'bg-pink-500'
  },
  {
    id: 'eq',
    title: 'Emotional Intelligence',
    description: 'Assess your emotional awareness and regulation',
    icon: Sparkles,
    questionCount: 10,
    required: false,
    unlockInsight: 'EQ development plan',
    estimatedTime: '3-4 min',
    color: 'bg-teal-500'
  },
  {
    id: 'family',
    title: 'Family Patterns',
    description: 'Explore how your upbringing influences your relationship',
    icon: Users,
    questionCount: 8,
    required: false,
    unlockInsight: 'Family pattern insights',
    estimatedTime: '3-4 min',
    color: 'bg-amber-500'
  },
  {
    id: 'stress',
    title: 'Stress & Coping',
    description: 'Understand how you handle stress together',
    icon: BarChart3,
    questionCount: 6,
    required: false,
    unlockInsight: 'Stress management strategies',
    estimatedTime: '2-3 min',
    color: 'bg-green-500'
  },
  {
    id: 'values',
    title: 'Values & Goals',
    description: 'Assess alignment in life values and future goals',
    icon: Target,
    questionCount: 8,
    required: false,
    unlockInsight: 'Values alignment report',
    estimatedTime: '3-4 min',
    color: 'bg-indigo-500'
  }
];

const EnhancedAssessmentModule: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const coupleId = searchParams.get('couple') || '';
  const partnerLabel = (searchParams.get('label') as 'A' | 'B') || 'A';

  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentSection, setCurrentSection] = useState<string>('core');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, number | string>>({});
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());
  const [unlockedSections, setUnlockedSections] = useState<Set<string>>(new Set(['core']));
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSectionComplete, setShowSectionComplete] = useState(false);
  const [personalityResults, setPersonalityResults] = useState<any>(null);

  useEffect(() => {
    if (user && coupleId) {
      loadAssessment();
    }
  }, [user, coupleId]);

  const loadAssessment = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      // Load assessment and questions
      const assessmentData = await database.getActiveAssessment();
      setAssessment(assessmentData);

      // Load all questions grouped by section
      const { data: questionsData, error: questionsError } = await database.supabase
        .from('questions')
        .select(`
          *,
          question_options (*)
        `)
        .eq('assessment_id', assessmentData.id)
        .order('position');

      if (questionsError) throw questionsError;
      setQuestions(questionsData || []);

      // Create or get existing submission
      const submissionData = await database.createSubmission(assessmentData.id, user.id);
      setSubmission(submissionData);

      // Load existing responses
      const { data: existingResponses } = await database.supabase
        .from('responses')
        .select('question_id, value_numeric, value_text, option_id')
        .eq('submission_id', submissionData.id);

      if (existingResponses) {
        const responseMap: Record<string, number | string> = {};
        existingResponses.forEach(response => {
          responseMap[response.question_id] = 
            response.value_numeric ?? 
            response.value_text ?? 
            response.option_id ?? '';
        });
        setResponses(responseMap);

        // Check which sections are completed
        const completed = new Set<string>();
        assessmentSections.forEach(section => {
          const sectionQuestions = questionsData?.filter(q => 
            q.section === section.id || (section.id === 'core' && !q.section)
          ) || [];
          
          const sectionResponses = sectionQuestions.filter(q => 
            responseMap[q.id] !== undefined
          );
          
          if (sectionResponses.length === sectionQuestions.length && sectionQuestions.length > 0) {
            completed.add(section.id);
          }
        });
        setCompletedSections(completed);

        // Unlock sections based on core completion
        if (completed.has('core')) {
          setUnlockedSections(new Set(assessmentSections.map(s => s.id)));
        }
      }

      // Load personality results if available
      const { data: personalityData } = await database.supabase
        .from('personality_assessments')
        .select('*')
        .eq('user_id', user.id)
        .eq('couple_id', coupleId)
        .single();

      if (personalityData) {
        setPersonalityResults(personalityData);
      }

    } catch (error: any) {
      console.error('Failed to load assessment:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentSectionQuestions = () => {
    if (currentSection === 'core') {
      return questions.filter(q => !q.section || q.section === 'core');
    }
    return questions.filter(q => q.section === currentSection);
  };

  const handleResponse = async (questionId: string, value: number | string | null) => {
    if (!submission) return;

    setResponses(prev => ({
      ...prev,
      [questionId]: value || ''
    }));

    // Save response immediately
    setIsSaving(true);
    try {
      const question = questions.find(q => q.id === questionId);
      
      if (question?.qtype === 'likert') {
        await database.saveResponse(submission.id, questionId, { value_numeric: value as number });
      } else if (question?.qtype === 'multiple_choice') {
        await database.saveResponse(submission.id, questionId, { option_id: value as string });
      } else {
        await database.saveResponse(submission.id, questionId, { value_text: value as string });
      }
    } catch (error) {
      console.error('Failed to save response:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSectionComplete = async () => {
    const sectionQuestions = getCurrentSectionQuestions();
    const allAnswered = sectionQuestions.every(q => responses[q.id] !== undefined);

    if (!allAnswered) {
      alert('Please answer all questions in this section before continuing.');
      return;
    }

    // Mark section as completed
    setCompletedSections(prev => new Set([...prev, currentSection]));

    // If core section completed, unlock all other sections
    if (currentSection === 'core') {
      setUnlockedSections(new Set(assessmentSections.map(s => s.id)));
    }

    // Process MBTI scoring when MBTI section is completed
    if (currentSection === 'mbti') {
      await processPersonalityResults();
    }

    // Process Values scoring when values section is completed
    if (currentSection === 'values') {
      await processValuesResults();
    }

    // Show section complete animation
    setShowSectionComplete(true);
    setTimeout(() => {
      setShowSectionComplete(false);
      // Move to next unlocked section or section selection
      const nextSection = assessmentSections.find(s => 
        !completedSections.has(s.id) && unlockedSections.has(s.id)
      );
      if (nextSection) {
        setCurrentSection(nextSection.id);
        setCurrentQuestionIndex(0);
      }
    }, 2000);
  };

  const processPersonalityResults = async () => {
    if (!submission || !user) return;

    try {
      // Calculate MBTI type locally from collected responses
      const mbtiResponses = Object.entries(responses)
        .filter(([qId]) => {
          // MBTI questions are typically in the personality/mbti section
          return true; // Include all responses; calculateMBTIType handles filtering
        })
        .map(([questionId, value]) => ({
          questionId,
          value: typeof value === 'number' ? value : parseInt(String(value), 10) || 3,
        }));

      const mbtiResult = calculateMBTIType(mbtiResponses);

      // Save MBTI results to assessment_results table
      await database.supabase
        .from('assessment_results')
        .upsert({
          user_id: user.id,
          submission_id: submission.id,
          result_type: 'mbti',
          result_data: mbtiResult,
          created_at: new Date().toISOString(),
        }, { onConflict: 'user_id,result_type' });

      setPersonalityResults(mbtiResult);
    } catch (error) {
      console.error('Failed to process personality results:', error);
    }
  };

  const processValuesResults = async () => {
    if (!submission || !user) return;

    try {
      const valuesResponses = Object.entries(responses).map(([questionId, value]) => ({
        questionId,
        category: guessValuesCategoryFromId(questionId),
        value: typeof value === 'number' ? value : parseInt(String(value), 10) || 3,
      }));

      const valuesResult = calculateValuesProfile(valuesResponses);

      await database.supabase
        .from('assessment_results')
        .upsert({
          user_id: user.id,
          submission_id: submission.id,
          result_type: 'values',
          result_data: valuesResult,
          created_at: new Date().toISOString(),
        }, { onConflict: 'user_id,result_type' });
    } catch (error) {
      console.error('Failed to process values results:', error);
    }
  };

  const guessValuesCategoryFromId = (questionId: string): string => {
    const categories = [
      'family_relationships', 'career_achievement', 'financial_security',
      'personal_growth', 'adventure_excitement', 'health_wellness',
      'social_impact', 'creative_expression'
    ];
    const idx = parseInt(questionId.replace(/\D/g, ''), 10) || 0;
    return categories[idx % categories.length];
  };

  const renderQuestionInput = (question: Question) => {
    const currentValue = responses[question.id];

    if (question.qtype === 'likert') {
      return (
        <div className="space-y-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Strongly Disagree</span>
            <span>Strongly Agree</span>
          </div>
          <div className="flex justify-between gap-2">
            {[1, 2, 3, 4, 5].map(value => (
              <button
                key={value}
                onClick={() => handleResponse(question.id, value)}
                className={`flex-1 py-4 px-2 rounded-lg border-2 transition-all ${
                  currentValue === value
                    ? 'bg-teal-600 border-teal-600 text-white'
                    : 'bg-white border-gray-300 hover:border-teal-400'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (question.qtype === 'multiple_choice' && question.question_options) {
      return (
        <div className="space-y-3">
          {question.question_options.map(option => (
            <button
              key={option.id}
              onClick={() => handleResponse(question.id, option.id)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                currentValue === option.id
                  ? 'bg-teal-50 border-teal-600'
                  : 'bg-white border-gray-300 hover:border-teal-400'
              }`}
            >
              <span className="text-gray-900">{option.label}</span>
            </button>
          ))}
        </div>
      );
    }

    return (
      <textarea
        value={currentValue as string || ''}
        onChange={(e) => handleResponse(question.id, e.target.value)}
        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        rows={4}
        placeholder="Share your thoughts..."
      />
    );
  };

  const renderSectionSelector = () => {
    return (
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Comprehensive Relationship Assessment
            </h1>
            <p className="text-gray-600">
              Complete assessment sections to unlock personalized insights
            </p>
          </div>

          {personalityResults && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Your Personality Type</h3>
                  <p className="text-3xl font-bold text-purple-600 mt-1">
                    {personalityResults.mbti_type}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Attachment Style</p>
                  <p className="text-lg font-semibold text-blue-600">
                    {personalityResults.attachment_style}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {assessmentSections.map(section => {
              const Icon = section.icon;
              const isCompleted = completedSections.has(section.id);
              const isUnlocked = unlockedSections.has(section.id);
              const sectionQuestions = questions.filter(q => 
                q.section === section.id || (section.id === 'core' && !q.section)
              );
              const answeredCount = sectionQuestions.filter(q => 
                responses[q.id] !== undefined
              ).length;
              const progress = sectionQuestions.length > 0 
                ? (answeredCount / sectionQuestions.length) * 100 
                : 0;

              return (
                <button
                  key={section.id}
                  onClick={() => {
                    if (isUnlocked) {
                      setCurrentSection(section.id);
                      setCurrentQuestionIndex(0);
                    }
                  }}
                  disabled={!isUnlocked}
                  className={`relative p-6 rounded-xl border-2 text-left transition-all ${
                    isCompleted 
                      ? 'bg-green-50 border-green-300' 
                      : isUnlocked
                      ? 'bg-white border-gray-300 hover:border-teal-400 hover:shadow-lg'
                      : 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed'
                  }`}
                >
                  {!isUnlocked && (
                    <Lock className="absolute top-4 right-4 h-5 w-5 text-gray-400" />
                  )}
                  {isCompleted && (
                    <CheckCircle className="absolute top-4 right-4 h-5 w-5 text-green-600" />
                  )}
                  
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${section.color} bg-opacity-10`}>
                      <Icon className={`h-6 w-6 ${section.color.replace('bg-', 'text-')}`} />
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {section.title}
                        {section.required && (
                          <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                            Required
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {section.description}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          {section.questionCount} questions • {section.estimatedTime}
                        </span>
                        {!isUnlocked && (
                          <span className="text-amber-600">
                            Complete core assessment to unlock
                          </span>
                        )}
                      </div>
                      
                      {progress > 0 && !isCompleted && (
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span>Progress</span>
                            <span>{Math.round(progress)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-teal-600 h-2 rounded-full transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                      
                      {isCompleted && (
                        <div className="mt-3 p-2 bg-green-100 rounded-lg">
                          <p className="text-xs text-green-700">
                            ✨ Unlocked: {section.unlockInsight}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={() => {
                if (coupleId && coupleId.trim() !== '') {
                  navigate(`/dashboard?couple=${coupleId}&label=${partnerLabel}`);
                } else {
                  navigate('/individual/dashboard');
                }
              }}
              className="px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderQuestionView = () => {
    const sectionQuestions = getCurrentSectionQuestions();
    const currentQuestion = sectionQuestions[currentQuestionIndex];
    const section = assessmentSections.find(s => s.id === currentSection);
    
    if (!currentQuestion || !section) {
      return renderSectionSelector();
    }

    const progress = ((currentQuestionIndex + 1) / sectionQuestions.length) * 100;
    const Icon = section.icon;

    return (
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white py-8">
        <div className="max-w-2xl mx-auto px-4">
          {/* Section Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${section.color} bg-opacity-10`}>
                <Icon className={`h-5 w-5 ${section.color.replace('bg-', 'text-')}`} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{section.title}</h2>
                <p className="text-sm text-gray-600">
                  Question {currentQuestionIndex + 1} of {sectionQuestions.length}
                </p>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${section.color}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-xl font-medium text-gray-900 mb-6">
              {currentQuestion.prompt}
            </h3>
            
            {renderQuestionInput(currentQuestion)}
            
            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <button
                onClick={() => {
                  if (currentQuestionIndex > 0) {
                    setCurrentQuestionIndex(currentQuestionIndex - 1);
                  } else {
                    renderSectionSelector();
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>

              <button
                onClick={() => {
                  if (currentQuestionIndex < sectionQuestions.length - 1) {
                    setCurrentQuestionIndex(currentQuestionIndex + 1);
                  } else {
                    handleSectionComplete();
                  }
                }}
                disabled={!responses[currentQuestion.id]}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-colors ${
                  responses[currentQuestion.id]
                    ? 'bg-teal-600 text-white hover:bg-teal-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {currentQuestionIndex < sectionQuestions.length - 1 ? (
                  <>
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Complete Section
                    <CheckCircle className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {isSaving && (
            <div className="mt-4 text-center text-sm text-gray-600">
              <Loader className="inline h-4 w-4 animate-spin mr-2" />
              Saving response...
            </div>
          )}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => {
              if (coupleId && coupleId.trim() !== '') {
                navigate(`/dashboard?couple=${coupleId}&label=${partnerLabel}`);
              } else {
                navigate('/individual/dashboard');
              }
            }}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (showSectionComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-teal-50 to-white">
        <div className="text-center animate-fade-in">
          <CheckCircle className="h-20 w-20 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Section Complete!</h2>
          <p className="text-gray-600">
            {currentSection === 'core' 
              ? 'All personality sections are now unlocked!'
              : 'Your insights are being processed...'}
          </p>
        </div>
      </div>
    );
  }

  return currentQuestionIndex === -1 || !getCurrentSectionQuestions().length 
    ? renderSectionSelector() 
    : renderQuestionView();
};

export default EnhancedAssessmentModule;