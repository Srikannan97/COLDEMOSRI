import { supabase } from '@/lib/database';

export interface Assessment {
  id: string;
  module_id?: string;
  title: string;
  assessment_type: 'quiz' | 'practical' | 'case_analysis' | 'peer_review' | 'simulation' | 'portfolio';
  questions: Question[];
  scoring_criteria: ScoringCriteria;
  passing_score: number;
  max_attempts: number;
  time_limit_minutes?: number;
}

export interface Question {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay' | 'practical' | 'case_study';
  question: string;
  options?: string[];
  correct_answer?: string | string[];
  points: number;
  explanation?: string;
  media?: {
    type: 'image' | 'video' | 'audio';
    url: string;
    caption?: string;
  };
  rubric?: AssessmentRubric;
}

export interface ScoringCriteria {
  total_points: number;
  weighted_sections?: {
    section: string;
    weight: number;
  }[];
  bonus_points?: number;
  partial_credit: boolean;
}

export interface AssessmentRubric {
  criteria: {
    name: string;
    levels: {
      level: string;
      description: string;
      points: number;
    }[];
  }[];
}

export interface AssessmentSubmission {
  id: string;
  user_id: string;
  assessment_id: string;
  submission_data: {
    answers: Record<string, any>;
    time_taken_minutes: number;
    submitted_at: string;
  };
  score?: number;
  feedback?: string;
  grading_status: 'pending' | 'graded' | 'needs_review';
  attempt_number: number;
}

export interface AssessmentResult {
  score: number;
  percentage: number;
  passed: boolean;
  feedback: string;
  detailed_results: QuestionResult[];
  recommendations: string[];
}

export interface QuestionResult {
  question_id: string;
  user_answer: any;
  correct_answer?: any;
  points_earned: number;
  points_possible: number;
  feedback?: string;
  is_correct: boolean;
}

/**
 * Grade an assessment submission automatically
 */
export const gradeAssessment = async (
  assessmentId: string,
  submissionId: string,
  userAnswers: Record<string, any>
): Promise<AssessmentResult> => {
  try {
    // Get assessment details
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .select('*')
      .eq('id', assessmentId)
      .single();

    if (assessmentError) throw assessmentError;

    const questions: Question[] = assessment.questions;
    const results: QuestionResult[] = [];
    let totalScore = 0;
    let totalPossible = 0;

    // Grade each question
    for (const question of questions) {
      const userAnswer = userAnswers[question.id];
      const result = gradeQuestion(question, userAnswer);
      results.push(result);
      totalScore += result.points_earned;
      totalPossible += result.points_possible;
    }

    // Calculate final score and percentage
    const percentage = totalPossible > 0 ? (totalScore / totalPossible) * 100 : 0;
    const passed = percentage >= assessment.passing_score;

    // Generate feedback and recommendations
    const feedback = generateAssessmentFeedback(results, percentage, passed);
    const recommendations = generateRecommendations(results, assessment);

    // Update submission with results
    const { error: updateError } = await supabase
      .from('assessment_submissions')
      .update({
        score: percentage,
        feedback: feedback,
        grading_status: 'graded',
        graded_date: new Date().toISOString()
      })
      .eq('id', submissionId);

    if (updateError) throw updateError;

    return {
      score: totalScore,
      percentage,
      passed,
      feedback,
      detailed_results: results,
      recommendations
    };

  } catch (error) {
    console.error('Error grading assessment:', error);
    throw error;
  }
};

/**
 * Grade an individual question
 */
const gradeQuestion = (question: Question, userAnswer: any): QuestionResult => {
  let isCorrect = false;
  let pointsEarned = 0;
  let feedback = '';

  switch (question.type) {
    case 'multiple_choice':
      isCorrect = userAnswer === question.correct_answer;
      pointsEarned = isCorrect ? question.points : 0;
      feedback = isCorrect 
        ? 'Correct!' 
        : `Incorrect. The correct answer is: ${question.correct_answer}`;
      break;

    case 'true_false':
      isCorrect = userAnswer === question.correct_answer;
      pointsEarned = isCorrect ? question.points : 0;
      feedback = isCorrect 
        ? 'Correct!' 
        : `Incorrect. The correct answer is: ${question.correct_answer}`;
      break;

    case 'short_answer':
      // Simple string matching - could be enhanced with fuzzy matching
      const correctAnswers = Array.isArray(question.correct_answer) 
        ? question.correct_answer 
        : [question.correct_answer];
      
      isCorrect = correctAnswers.some(answer => 
        answer && userAnswer && 
        answer.toLowerCase().trim() === userAnswer.toLowerCase().trim()
      );
      pointsEarned = isCorrect ? question.points : 0;
      feedback = isCorrect 
        ? 'Correct!' 
        : 'Your answer needs review. Please check the explanation.';
      break;

    case 'essay':
    case 'practical':
    case 'case_study':
      // These require manual grading
      pointsEarned = 0; // Will be updated by manual grading
      feedback = 'This response requires manual review.';
      break;

    default:
      pointsEarned = 0;
      feedback = 'Question type not supported for automatic grading.';
  }

  // Add explanation if available
  if (question.explanation && !isCorrect) {
    feedback += ` Explanation: ${question.explanation}`;
  }

  return {
    question_id: question.id,
    user_answer: userAnswer,
    correct_answer: question.correct_answer,
    points_earned: pointsEarned,
    points_possible: question.points,
    feedback,
    is_correct: isCorrect
  };
};

/**
 * Generate overall assessment feedback
 */
const generateAssessmentFeedback = (
  results: QuestionResult[],
  percentage: number,
  passed: boolean
): string => {
  const correctCount = results.filter(r => r.is_correct).length;
  const totalCount = results.length;
  
  let feedback = `You scored ${percentage.toFixed(1)}% (${correctCount}/${totalCount} correct). `;

  if (passed) {
    if (percentage >= 90) {
      feedback += 'Excellent work! You have a strong understanding of the material.';
    } else if (percentage >= 80) {
      feedback += 'Good job! You demonstrate solid knowledge with room for minor improvements.';
    } else {
      feedback += 'You passed the assessment. Review the areas where you missed questions to strengthen your understanding.';
    }
  } else {
    feedback += 'You did not pass this assessment. Please review the material and try again. Focus on the areas highlighted in the detailed feedback.';
  }

  return feedback;
};

/**
 * Generate personalized recommendations based on performance
 */
const generateRecommendations = (
  results: QuestionResult[],
  assessment: Assessment
): string[] => {
  const recommendations: string[] = [];
  const incorrectResults = results.filter(r => !r.is_correct);
  
  if (incorrectResults.length === 0) {
    recommendations.push('Excellent performance! Consider helping peers with this material.');
    return recommendations;
  }

  // Analyze patterns in incorrect answers
  const incorrectPercentage = (incorrectResults.length / results.length) * 100;

  if (incorrectPercentage > 50) {
    recommendations.push('Consider reviewing the entire module before retaking the assessment.');
    recommendations.push('Schedule a consultation with an instructor for additional support.');
  } else if (incorrectPercentage > 25) {
    recommendations.push('Review the specific topics covered in the incorrect questions.');
    recommendations.push('Practice with additional examples in areas of weakness.');
  } else {
    recommendations.push('Focus on the specific concepts you missed for improvement.');
  }

  // Add specific topic recommendations based on question types
  const topicRecommendations = generateTopicRecommendations(incorrectResults);
  recommendations.push(...topicRecommendations);

  return recommendations;
};

/**
 * Generate topic-specific recommendations
 */
const generateTopicRecommendations = (incorrectResults: QuestionResult[]): string[] => {
  const recommendations: string[] = [];
  
  // This could be enhanced with AI-powered analysis
  const commonMistakes = incorrectResults.map(r => r.question_id);
  
  if (commonMistakes.length > 0) {
    recommendations.push('Review the learning objectives for questions you missed.');
    recommendations.push('Consider additional practice exercises in weak areas.');
  }

  return recommendations;
};

/**
 * Submit an assessment response
 */
export const submitAssessment = async (
  userId: string,
  assessmentId: string,
  answers: Record<string, any>,
  timeTaken: number
): Promise<{ submissionId: string; results?: AssessmentResult }> => {
  try {
    // Get current attempt number
    const { data: previousSubmissions, error: countError } = await supabase
      .from('assessment_submissions')
      .select('attempt_number')
      .eq('user_id', userId)
      .eq('assessment_id', assessmentId)
      .order('attempt_number', { ascending: false })
      .limit(1);

    if (countError) throw countError;

    const attemptNumber = previousSubmissions && previousSubmissions.length > 0 
      ? previousSubmissions[0].attempt_number + 1 
      : 1;

    // Create submission record
    const { data: submission, error: submissionError } = await supabase
      .from('assessment_submissions')
      .insert({
        user_id: userId,
        assessment_id: assessmentId,
        submission_data: {
          answers,
          time_taken_minutes: timeTaken,
          submitted_at: new Date().toISOString()
        },
        attempt_number: attemptNumber,
        time_taken_minutes: timeTaken,
        grading_status: 'pending'
      })
      .select()
      .single();

    if (submissionError) throw submissionError;

    // Attempt automatic grading
    let results: AssessmentResult | undefined;
    try {
      results = await gradeAssessment(assessmentId, submission.id, answers);
    } catch (gradingError) {
      console.error('Automatic grading failed:', gradingError);
      // Manual grading will be required
    }

    return {
      submissionId: submission.id,
      results
    };

  } catch (error) {
    console.error('Error submitting assessment:', error);
    throw error;
  }
};

/**
 * Get assessment results for a user
 */
export const getAssessmentResults = async (
  userId: string,
  assessmentId: string
): Promise<AssessmentSubmission[]> => {
  try {
    const { data, error } = await supabase
      .from('assessment_submissions')
      .select('*')
      .eq('user_id', userId)
      .eq('assessment_id', assessmentId)
      .order('attempt_number', { ascending: false });

    if (error) throw error;
    return data || [];

  } catch (error) {
    console.error('Error fetching assessment results:', error);
    return [];
  }
};

/**
 * Check if user can retake assessment
 */
export const canRetakeAssessment = async (
  userId: string,
  assessmentId: string
): Promise<{ canRetake: boolean; attemptsRemaining: number; reason?: string }> => {
  try {
    // Get assessment details
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .select('max_attempts, passing_score')
      .eq('id', assessmentId)
      .single();

    if (assessmentError) throw assessmentError;

    // Get user's submissions
    const submissions = await getAssessmentResults(userId, assessmentId);
    const attemptCount = submissions.length;
    const attemptsRemaining = assessment.max_attempts - attemptCount;

    // Check if user has already passed
    const passedSubmission = submissions.find(s => 
      s.score !== null && s.score >= assessment.passing_score
    );

    if (passedSubmission) {
      return {
        canRetake: false,
        attemptsRemaining: 0,
        reason: 'Assessment already passed'
      };
    }

    if (attemptsRemaining <= 0) {
      return {
        canRetake: false,
        attemptsRemaining: 0,
        reason: 'Maximum attempts reached'
      };
    }

    return {
      canRetake: true,
      attemptsRemaining
    };

  } catch (error) {
    console.error('Error checking retake eligibility:', error);
    return {
      canRetake: false,
      attemptsRemaining: 0,
      reason: 'Error checking eligibility'
    };
  }
};