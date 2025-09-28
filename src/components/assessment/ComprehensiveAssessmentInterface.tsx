import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, ChevronLeft, CheckCircle2, Clock, User, Heart, Brain, Target } from 'lucide-react';
import { ComprehensiveQuestionBank, AssessmentQuestion, QuestionCategory } from '@/lib/assessments/ComprehensiveQuestionBank';
import { WorldClassAssessmentEngine, ComprehensiveAssessmentData, ComprehensivePersonalityProfile } from '@/lib/assessments/WorldClassAssessmentEngine';

interface AssessmentResponse {
  questionId: string;
  value: number;
  category: QuestionCategory;
}

interface AssessmentProgress {
  currentQuestionIndex: number;
  responses: AssessmentResponse[];
  timeStarted: Date;
  category: QuestionCategory | null;
  isComplete: boolean;
}

interface ComprehensiveAssessmentInterfaceProps {
  onComplete: (profile: ComprehensivePersonalityProfile) => void;
  maxQuestions?: number;
  existingSpiritualData?: any;
  existingAssessmentData?: any;
}

const categoryIcons = {
  core_personality: Brain,
  emotional_intelligence: Heart,
  relationship_dynamics: Heart,
  communication_patterns: User,
  conflict_resolution: Target,
  values_alignment: Target,
  life_goals: Target,
  attachment_patterns: Heart,
  cognitive_styles: Brain,
  motivation_drivers: Target,
  stress_management: Brain,
  intimacy_preferences: Heart,
  spiritual_orientation: Brain
};

const categoryLabels = {
  core_personality: 'Core Personality',
  emotional_intelligence: 'Emotional Intelligence',
  relationship_dynamics: 'Relationship Dynamics',
  communication_patterns: 'Communication Patterns',
  conflict_resolution: 'Conflict Resolution',
  values_alignment: 'Values Alignment',
  life_goals: 'Life Goals',
  attachment_patterns: 'Attachment Patterns',
  cognitive_styles: 'Cognitive Styles',
  motivation_drivers: 'Motivation Drivers',
  stress_management: 'Stress Management',
  intimacy_preferences: 'Intimacy Preferences',
  spiritual_orientation: 'Spiritual Orientation'
};

const ComprehensiveAssessmentInterface: React.FC<ComprehensiveAssessmentInterfaceProps> = ({
  onComplete,
  maxQuestions = 100,
  existingSpiritualData,
  existingAssessmentData
}) => {
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [progress, setProgress] = useState<AssessmentProgress>({
    currentQuestionIndex: 0,
    responses: [],
    timeStarted: new Date(),
    category: null,
    isComplete: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<AssessmentQuestion | null>(null);

  useEffect(() => {
    initializeAssessment();
  }, [maxQuestions]);

  useEffect(() => {
    if (questions.length > 0 && progress.currentQuestionIndex < questions.length) {
      setCurrentQuestion(questions[progress.currentQuestionIndex]);
      setProgress(prev => ({
        ...prev,
        category: questions[progress.currentQuestionIndex]?.category || null
      }));
    }
  }, [questions, progress.currentQuestionIndex]);

  const initializeAssessment = () => {
    const balancedQuestions = ComprehensiveQuestionBank.getBalancedQuestionSet(maxQuestions);
    setQuestions(balancedQuestions);
    setProgress({
      currentQuestionIndex: 0,
      responses: [],
      timeStarted: new Date(),
      category: balancedQuestions[0]?.category || null,
      isComplete: false
    });
  };

  const handleResponse = (value: number) => {
    if (!currentQuestion) return;

    const response: AssessmentResponse = {
      questionId: currentQuestion.id,
      value,
      category: currentQuestion.category
    };

    const newResponses = [...progress.responses, response];
    const nextIndex = progress.currentQuestionIndex + 1;

    setProgress(prev => ({
      ...prev,
      responses: newResponses,
      currentQuestionIndex: nextIndex,
      isComplete: nextIndex >= questions.length
    }));

    if (nextIndex >= questions.length) {
      processAssessmentComplete(newResponses);
    }
  };

  const processAssessmentComplete = async (responses: AssessmentResponse[]) => {
    setIsLoading(true);
    try {
      const assessmentData: ComprehensiveAssessmentData = {
        responses: responses.map(r => ({
          questionId: r.questionId,
          response: r.value,
          timestamp: new Date()
        })),
        questionsUsed: questions,
        completionTime: new Date(),
        duration: Date.now() - progress.timeStarted.getTime()
      };

      const profile = await WorldClassAssessmentEngine.conductComprehensiveAssessment(
        assessmentData,
        existingSpiritualData,
        existingAssessmentData
      );

      onComplete(profile);
    } catch (error) {
      console.error('Assessment processing failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const goToPreviousQuestion = () => {
    if (progress.currentQuestionIndex > 0) {
      const newIndex = progress.currentQuestionIndex - 1;
      setProgress(prev => ({
        ...prev,
        currentQuestionIndex: newIndex,
        responses: prev.responses.slice(0, -1)
      }));
    }
  };

  const renderLikertScale = (question: AssessmentQuestion) => {
    const scaleSize = question.question_type === 'likert_7' ? 7 : 5;
    const labels = scaleSize === 7
      ? ['Strongly Disagree', 'Disagree', 'Slightly Disagree', 'Neutral', 'Slightly Agree', 'Agree', 'Strongly Agree']
      : ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'];

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center gap-2">
          {Array.from({ length: scaleSize }, (_, i) => i + 1).map((value) => (
            <Button
              key={value}
              variant="outline"
              size="lg"
              onClick={() => handleResponse(value)}
              className="flex-1 h-16 flex flex-col justify-center hover:bg-blue-50 hover:border-blue-300"
            >
              <div className="text-2xl font-bold text-blue-600">{value}</div>
            </Button>
          ))}
        </div>
        <div className="flex justify-between text-xs text-gray-500 px-2">
          <span>{labels[0]}</span>
          <span>{labels[Math.floor(labels.length / 2)]}</span>
          <span>{labels[labels.length - 1]}</span>
        </div>
      </div>
    );
  };

  const renderMultipleChoice = (question: AssessmentQuestion) => {
    if (!question.options) return null;

    return (
      <div className="space-y-3">
        {question.options.map((option, index) => (
          <Button
            key={index}
            variant="outline"
            size="lg"
            onClick={() => handleResponse(index + 1)}
            className="w-full text-left justify-start h-auto p-4 hover:bg-blue-50 hover:border-blue-300"
          >
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full border-2 border-blue-300 flex items-center justify-center">
                <div className="text-sm font-medium text-blue-600">{String.fromCharCode(65 + index)}</div>
              </div>
              <span>{option}</span>
            </div>
          </Button>
        ))}
      </div>
    );
  };

  const progressPercentage = (progress.currentQuestionIndex / questions.length) * 100;
  const CategoryIcon = progress.category ? categoryIcons[progress.category] : Brain;

  if (isLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="flex items-center justify-center p-12">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
            <h3 className="text-xl font-semibold">Processing Your Assessment</h3>
            <p className="text-gray-600">Analyzing your responses to create your comprehensive personality profile...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (progress.isComplete) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="flex items-center justify-center p-12">
          <div className="text-center space-y-4">
            <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto" />
            <h3 className="text-xl font-semibold">Assessment Complete!</h3>
            <p className="text-gray-600">Your comprehensive personality profile is being generated...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentQuestion) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="flex items-center justify-center p-12">
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <Brain className="h-16 w-16 text-blue-600 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold">Loading Assessment</h3>
            <p className="text-gray-600">Preparing your personalized questions...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Progress Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <CategoryIcon className="h-6 w-6 text-blue-600" />
              <div>
                <h3 className="font-semibold">{categoryLabels[progress.category || 'core_personality']}</h3>
                <p className="text-sm text-gray-600">Question {progress.currentQuestionIndex + 1} of {questions.length}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                ~{Math.ceil((questions.length - progress.currentQuestionIndex) * 0.5)} min remaining
              </span>
            </div>
          </div>
          <Progress value={progressPercentage} className="h-2" />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>Started</span>
            <span>{Math.round(progressPercentage)}% Complete</span>
            <span>Finish</span>
          </div>
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-xs">
              {currentQuestion.measures.join(', ')}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {currentQuestion.question_type.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold leading-relaxed">
              {currentQuestion.question_text}
            </h2>
            {currentQuestion.validation_notes && (
              <p className="text-sm text-gray-600 italic">
                {currentQuestion.validation_notes}
              </p>
            )}
          </div>

          {currentQuestion.question_type.includes('likert') && renderLikertScale(currentQuestion)}
          {currentQuestion.question_type === 'multiple_choice' && renderMultipleChoice(currentQuestion)}

          <div className="flex justify-between items-center pt-6 border-t">
            <Button
              variant="outline"
              onClick={goToPreviousQuestion}
              disabled={progress.currentQuestionIndex === 0}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="text-sm text-gray-500">
              Research basis: {currentQuestion.research_basis}
            </div>

            <div className="text-sm text-gray-600">
              Select your response to continue
              <ChevronRight className="h-4 w-4 inline-block ml-1" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Progress Indicator */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-13 gap-2">
            {Object.entries(categoryLabels).map(([key, label]) => {
              const categoryKey = key as QuestionCategory;
              const CategoryIcon = categoryIcons[categoryKey];
              const categoryQuestions = questions.filter(q => q.category === categoryKey);
              const answeredInCategory = progress.responses.filter(r => r.category === categoryKey).length;
              const isCurrentCategory = progress.category === categoryKey;

              return (
                <div
                  key={categoryKey}
                  className={`p-2 rounded-lg text-center transition-colors ${
                    isCurrentCategory
                      ? 'bg-blue-100 border-blue-300 border-2'
                      : answeredInCategory > 0
                        ? 'bg-green-50'
                        : 'bg-gray-50'
                  }`}
                >
                  <CategoryIcon className={`h-4 w-4 mx-auto mb-1 ${
                    isCurrentCategory
                      ? 'text-blue-600'
                      : answeredInCategory > 0
                        ? 'text-green-600'
                        : 'text-gray-400'
                  }`} />
                  <div className="text-xs font-medium truncate">{label}</div>
                  <div className="text-xs text-gray-500">
                    {answeredInCategory}/{categoryQuestions.length}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComprehensiveAssessmentInterface;