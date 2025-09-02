import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, SkipForward, Users, Clock, Star, Trophy, Sync, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
import { RelationshipExercise, ExerciseSession, ExerciseStep, CollaborationSync } from '../../types/collaboration';
import { useSupabase } from '../../lib/database';

interface InteractiveExercisesProps {
  coupleId: string;
  userId: string;
  partnerId: string;
  onExerciseComplete?: (session: ExerciseSession) => void;
  onSyncRequired?: (syncData: CollaborationSync) => void;
}

export const InteractiveExercises: React.FC<InteractiveExercisesProps> = ({
  coupleId,
  userId,
  partnerId,
  onExerciseComplete,
  onSyncRequired
}) => {
  const { supabase } = useSupabase();
  const [exercises, setExercises] = useState<RelationshipExercise[]>([]);
  const [currentSession, setCurrentSession] = useState<ExerciseSession | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<RelationshipExercise | null>(null);
  const [syncStatus, setSyncStatus] = useState<CollaborationSync | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [timer, setTimer] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [partnerStatus, setPartnerStatus] = useState<'waiting' | 'active' | 'completed'>('waiting');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadExercises();
    setupRealtimeSync();
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [coupleId]);

  const loadExercises = async () => {
    try {
      setLoading(true);
      
      // Mock exercises data (in production, load from database or API)
      const mockExercises: RelationshipExercise[] = [
        {
          id: '1',
          title: 'Daily Appreciation Circle',
          description: 'Share three things you appreciate about each other today',
          category: 'communication',
          duration: 15,
          difficulty: 'beginner',
          requiresBothPartners: true,
          requiresRealTime: true,
          requiresPrivateSpace: false,
          materialsNeeded: [],
          steps: [
            {
              id: 'step1',
              stepNumber: 1,
              title: 'Set the Mood',
              instructions: 'Find a comfortable space where you can look at each other. Take three deep breaths together.',
              duration: 2,
              requiresPartnerConfirmation: true,
              allowsIndependentProgress: false,
              hasTimer: true,
              allowsRealTimeNotes: false,
              requiresSynchronization: true,
              feedbackPrompts: ['How do you feel right now?'],
              ratingRequired: false
            },
            {
              id: 'step2',
              stepNumber: 2,
              title: 'Partner 1 Shares',
              instructions: 'Partner 1: Share three specific things you appreciate about your partner today. Be detailed and heartfelt.',
              duration: 4,
              requiresPartnerConfirmation: false,
              allowsIndependentProgress: true,
              hasTimer: true,
              allowsRealTimeNotes: true,
              requiresSynchronization: false,
              feedbackPrompts: ['What did you choose to share?', 'How did it feel to express this?'],
              ratingRequired: false
            },
            {
              id: 'step3',
              stepNumber: 3,
              title: 'Partner 2 Shares',
              instructions: 'Partner 2: Now share your three appreciations. Focus on specific actions or qualities you noticed.',
              duration: 4,
              requiresPartnerConfirmation: false,
              allowsIndependentProgress: true,
              hasTimer: true,
              allowsRealTimeNotes: true,
              requiresSynchronization: false,
              feedbackPrompts: ['What did you choose to share?', 'How did it feel to express this?'],
              ratingRequired: false
            },
            {
              id: 'step4',
              stepNumber: 4,
              title: 'Reflection Together',
              instructions: 'Take a moment to reflect together on what you heard. Share how it felt to give and receive appreciation.',
              duration: 5,
              requiresPartnerConfirmation: true,
              allowsIndependentProgress: false,
              hasTimer: true,
              allowsRealTimeNotes: true,
              requiresSynchronization: true,
              feedbackPrompts: ['How did receiving appreciation feel?', 'What surprised you?'],
              ratingRequired: true
            }
          ],
          checkpoints: [],
          personalizedInstructions: false,
          adaptsToCoupleData: true,
          aiGeneratedVariations: [],
          averageRating: 4.7,
          completionRate: 92,
          improvementCorrelation: 8.3,
          pointsAwarded: 50,
          badgeUnlocked: 'Appreciation Master',
          streakBonus: 10
        },
        {
          id: '2',
          title: 'Trust Building Exercise',
          description: 'Strengthen trust through guided vulnerability and sharing',
          category: 'trust',
          duration: 25,
          difficulty: 'intermediate',
          requiresBothPartners: true,
          requiresRealTime: true,
          requiresPrivateSpace: true,
          materialsNeeded: ['Comfortable seating', 'Privacy'],
          steps: [
            {
              id: 'step1',
              stepNumber: 1,
              title: 'Create Safe Space',
              instructions: 'Ensure you have privacy and will not be interrupted. Set phones aside and commit to being fully present.',
              duration: 3,
              requiresPartnerConfirmation: true,
              allowsIndependentProgress: false,
              hasTimer: true,
              allowsRealTimeNotes: false,
              requiresSynchronization: true,
              feedbackPrompts: ['Are you both ready to be vulnerable?'],
              ratingRequired: false
            },
            {
              id: 'step2',
              stepNumber: 2,
              title: 'Share a Fear',
              instructions: 'Each partner shares one fear or insecurity about the relationship. Listen without judgment.',
              duration: 10,
              requiresPartnerConfirmation: false,
              allowsIndependentProgress: true,
              hasTimer: true,
              allowsRealTimeNotes: true,
              requiresSynchronization: false,
              feedbackPrompts: ['What did you choose to share?', 'How vulnerable did you allow yourself to be?'],
              ratingRequired: false
            },
            {
              id: 'step3',
              stepNumber: 3,
              title: 'Acknowledge and Support',
              instructions: 'Thank your partner for sharing. Offer reassurance and support without trying to "fix" anything.',
              duration: 10,
              requiresPartnerConfirmation: false,
              allowsIndependentProgress: true,
              hasTimer: true,
              allowsRealTimeNotes: true,
              requiresSynchronization: false,
              feedbackPrompts: ['How did you support your partner?', 'Did you listen without judgment?'],
              ratingRequired: false
            },
            {
              id: 'step4',
              stepNumber: 4,
              title: 'Trust Commitment',
              instructions: 'Make one specific commitment to each other about building trust based on what was shared.',
              duration: 2,
              requiresPartnerConfirmation: true,
              allowsIndependentProgress: false,
              hasTimer: false,
              allowsRealTimeNotes: true,
              requiresSynchronization: true,
              feedbackPrompts: ['What commitment are you making?', 'How will you honor this?'],
              ratingRequired: true
            }
          ],
          checkpoints: [],
          personalizedInstructions: true,
          adaptsToCoupleData: true,
          aiGeneratedVariations: [],
          averageRating: 4.9,
          completionRate: 78,
          improvementCorrelation: 9.1,
          pointsAwarded: 100,
          badgeUnlocked: 'Trust Warrior',
          streakBonus: 25
        },
        {
          id: '3',
          title: 'Future Dreams Visioning',
          description: 'Align on shared dreams and create a roadmap together',
          category: 'spiritual',
          duration: 30,
          difficulty: 'advanced',
          requiresBothPartners: true,
          requiresRealTime: false,
          requiresPrivateSpace: false,
          materialsNeeded: ['Paper', 'Pens', 'Timer'],
          steps: [
            {
              id: 'step1',
              stepNumber: 1,
              title: 'Individual Dreaming',
              instructions: 'Spend 10 minutes individually writing down your dreams for your relationship, family, career, and life.',
              duration: 10,
              requiresPartnerConfirmation: false,
              allowsIndependentProgress: true,
              hasTimer: true,
              allowsRealTimeNotes: true,
              requiresSynchronization: false,
              feedbackPrompts: ['What dreams emerged for you?'],
              ratingRequired: false
            },
            {
              id: 'step2',
              stepNumber: 2,
              title: 'Share Dreams',
              instructions: 'Take turns sharing your individual dreams. Listen to understand, not to judge or modify.',
              duration: 15,
              requiresPartnerConfirmation: false,
              allowsIndependentProgress: true,
              hasTimer: true,
              allowsRealTimeNotes: true,
              requiresSynchronization: false,
              feedbackPrompts: ['What dreams did you share?', 'What dreams excited you most from your partner?'],
              ratingRequired: false
            },
            {
              id: 'step3',
              stepNumber: 3,
              title: 'Find Common Ground',
              instructions: 'Identify shared dreams and values. Create a visual representation of your joint vision.',
              duration: 5,
              requiresPartnerConfirmation: true,
              allowsIndependentProgress: false,
              hasTimer: false,
              allowsRealTimeNotes: true,
              requiresSynchronization: true,
              feedbackPrompts: ['What shared dreams emerged?', 'How aligned are your visions?'],
              ratingRequired: true
            }
          ],
          checkpoints: [],
          personalizedInstructions: true,
          adaptsToCoupleData: true,
          aiGeneratedVariations: [],
          averageRating: 4.6,
          completionRate: 85,
          improvementCorrelation: 8.7,
          pointsAwarded: 75,
          streakBonus: 15
        }
      ];
      
      setExercises(mockExercises);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load exercises');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSync = () => {
    // Set up real-time synchronization for exercise sessions
    const channel = supabase
      .channel(`exercise-sync-${coupleId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'exercise_sessions',
        filter: `couple_id=eq.${coupleId}`
      }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          const session = payload.new as ExerciseSession;
          if (session.id === currentSession?.id) {
            setCurrentSession(session);
            // Update partner status based on session data
            if (session.partner1Id === userId) {
              setPartnerStatus(session.partner2Status);
            } else {
              setPartnerStatus(session.partner1Status);
            }
          }
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const startExercise = async (exercise: RelationshipExercise) => {
    try {
      const session: ExerciseSession = {
        id: crypto.randomUUID(),
        exerciseId: exercise.id,
        coupleId,
        startedAt: new Date(),
        status: 'in_progress',
        partner1Id: userId,
        partner2Id: partnerId,
        partner1Status: 'active',
        partner2Status: exercise.requiresRealTime ? 'waiting' : 'active',
        currentStepId: exercise.steps[0].id,
        completedSteps: [],
        stepResponses: {},
        syncEnabled: exercise.requiresRealTime,
        syncConflicts: []
      };

      const { error } = await supabase
        .from('exercise_sessions')
        .insert([session]);

      if (error) throw error;

      setCurrentSession(session);
      setSelectedExercise(exercise);
      setCurrentStep(0);
      setResponses({});
      
      if (exercise.steps[0].hasTimer && exercise.steps[0].duration) {
        startTimer(exercise.steps[0].duration * 60); // Convert minutes to seconds
      }

      if (exercise.requiresRealTime && onSyncRequired) {
        const syncData: CollaborationSync = {
          sessionId: session.id,
          coupleId,
          type: 'exercise',
          participant1Id: userId,
          participant2Id: partnerId,
          participant1Status: 'connected',
          participant2Status: 'waiting',
          isActive: true,
          startedAt: new Date(),
          lastSyncAt: new Date(),
          syncVersion: 1,
          sharedState: { currentStep, responses },
          pendingChanges: {},
          conflictResolution: 'latest_wins',
          messages: [],
          currentActivity: exercise.title,
          activityProgress: 0
        };
        onSyncRequired(syncData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start exercise');
    }
  };

  const startTimer = (seconds: number) => {
    setTimer(seconds);
    setIsTimerRunning(true);
    
    timerRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  const resumeTimer = () => {
    if (timer > 0) {
      setIsTimerRunning(true);
      timerRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            if (timerRef.current) {
              clearInterval(timerRef.current);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const nextStep = async () => {
    if (!currentSession || !selectedExercise) return;

    const currentStepData = selectedExercise.steps[currentStep];
    const updatedSession = {
      ...currentSession,
      completedSteps: [...currentSession.completedSteps, currentStepData.id],
      stepResponses: { ...currentSession.stepResponses, ...responses }
    };

    if (currentStep < selectedExercise.steps.length - 1) {
      const nextStepIndex = currentStep + 1;
      const nextStepData = selectedExercise.steps[nextStepIndex];
      
      updatedSession.currentStepId = nextStepData.id;
      
      setCurrentStep(nextStepIndex);
      setResponses({});
      
      if (nextStepData.hasTimer && nextStepData.duration) {
        startTimer(nextStepData.duration * 60);
      } else {
        pauseTimer();
      }
    } else {
      // Complete exercise
      updatedSession.status = 'completed';
      updatedSession.completedAt = new Date();
      
      if (onExerciseComplete) {
        onExerciseComplete(updatedSession);
      }
      
      setCurrentSession(null);
      setSelectedExercise(null);
      setCurrentStep(0);
      pauseTimer();
    }

    try {
      const { error } = await supabase
        .from('exercise_sessions')
        .update(updatedSession)
        .eq('id', currentSession.id);

      if (error) throw error;
      setCurrentSession(updatedSession);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update session');
    }
  };

  const updateResponse = (key: string, value: any) => {
    setResponses(prev => ({ ...prev, [key]: value }));
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-600 bg-green-50 border-green-200';
      case 'intermediate': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'advanced': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'communication': return '💬';
      case 'trust': return '🤝';
      case 'intimacy': return '💕';
      case 'spiritual': return '🙏';
      case 'fun': return '🎉';
      default: return '💙';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  // Show exercise session if one is active
  if (currentSession && selectedExercise) {
    return (
      <ExerciseSessionView
        exercise={selectedExercise}
        session={currentSession}
        currentStep={currentStep}
        timer={timer}
        isTimerRunning={isTimerRunning}
        partnerStatus={partnerStatus}
        responses={responses}
        onUpdateResponse={updateResponse}
        onNextStep={nextStep}
        onPauseTimer={pauseTimer}
        onResumeTimer={resumeTimer}
        onCancel={() => {
          setCurrentSession(null);
          setSelectedExercise(null);
          setCurrentStep(0);
          pauseTimer();
        }}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Interactive Exercises</h2>
          <p className="text-gray-600 mt-1">Strengthen your bond through guided activities</p>
        </div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2"
        >
          <AlertCircle size={20} />
          {error}
        </motion.div>
      )}

      {/* Exercises Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {exercises.map((exercise) => (
            <motion.div
              key={exercise.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              className="bg-white rounded-2xl p-6 shadow-lg border hover:shadow-xl transition-all cursor-pointer"
              onClick={() => startExercise(exercise)}
            >
              {/* Exercise Header */}
              <div className="flex items-start gap-3 mb-4">
                <span className="text-3xl">{getCategoryIcon(exercise.category)}</span>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{exercise.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{exercise.description}</p>
                </div>
              </div>

              {/* Exercise Details */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <Clock size={14} />
                    {exercise.duration} min
                  </span>
                  <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${getDifficultyColor(exercise.difficulty)}`}>
                    {exercise.difficulty}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  {exercise.requiresBothPartners && (
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full flex items-center gap-1">
                      <Users size={12} />
                      Both partners
                    </span>
                  )}
                  {exercise.requiresRealTime && (
                    <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full flex items-center gap-1">
                      <Sync size={12} />
                      Real-time
                    </span>
                  )}
                </div>

                {exercise.materialsNeeded.length > 0 && (
                  <div className="text-xs text-gray-500">
                    Materials: {exercise.materialsNeeded.join(', ')}
                  </div>
                )}
              </div>

              {/* Exercise Stats */}
              <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                <div className="bg-yellow-50 rounded-lg p-2">
                  <div className="text-yellow-600 text-xs mb-1">Rating</div>
                  <div className="font-semibold text-yellow-700 flex items-center justify-center gap-1">
                    <Star size={12} fill="currentColor" />
                    {exercise.averageRating}
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-2">
                  <div className="text-green-600 text-xs mb-1">Complete</div>
                  <div className="font-semibold text-green-700">{exercise.completionRate}%</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-2">
                  <div className="text-purple-600 text-xs mb-1">Points</div>
                  <div className="font-semibold text-purple-700 flex items-center justify-center gap-1">
                    <Trophy size={12} />
                    {exercise.pointsAwarded}
                  </div>
                </div>
              </div>

              {/* Start Button */}
              <button className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:from-pink-600 hover:to-purple-700 transition-all">
                <Play size={16} fill="currentColor" />
                Start Exercise
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {exercises.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Users size={64} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-600 mb-2">No exercises available</h3>
          <p className="text-gray-500">Check back later for new relationship exercises</p>
        </motion.div>
      )}
    </div>
  );
};

// Exercise Session View Component
interface ExerciseSessionViewProps {
  exercise: RelationshipExercise;
  session: ExerciseSession;
  currentStep: number;
  timer: number;
  isTimerRunning: boolean;
  partnerStatus: 'waiting' | 'active' | 'completed';
  responses: Record<string, any>;
  onUpdateResponse: (key: string, value: any) => void;
  onNextStep: () => void;
  onPauseTimer: () => void;
  onResumeTimer: () => void;
  onCancel: () => void;
}

const ExerciseSessionView: React.FC<ExerciseSessionViewProps> = ({
  exercise,
  currentStep,
  timer,
  isTimerRunning,
  partnerStatus,
  responses,
  onUpdateResponse,
  onNextStep,
  onPauseTimer,
  onResumeTimer,
  onCancel
}) => {
  const step = exercise.steps[currentStep];
  const progress = ((currentStep + 1) / exercise.steps.length) * 100;

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg border overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold">{exercise.title}</h2>
              <p className="opacity-90 mt-1">Step {currentStep + 1} of {exercise.steps.length}</p>
            </div>
            <button
              onClick={onCancel}
              className="text-white/80 hover:text-white text-xl p-2"
            >
              ×
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-white/20 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              className="bg-white h-2 rounded-full"
            />
          </div>
        </div>

        <div className="p-6">
          {/* Timer and Partner Status */}
          <div className="flex justify-between items-center mb-6">
            {step.hasTimer && (
              <div className="flex items-center gap-3">
                <div className={`text-2xl font-mono ${timer <= 60 ? 'text-red-500' : 'text-gray-700'}`}>
                  {formatTime(timer)}
                </div>
                <div className="flex gap-2">
                  {isTimerRunning ? (
                    <button
                      onClick={onPauseTimer}
                      className="p-2 text-gray-600 hover:text-pink-500 transition-colors"
                    >
                      <Pause size={20} />
                    </button>
                  ) : timer > 0 && (
                    <button
                      onClick={onResumeTimer}
                      className="p-2 text-gray-600 hover:text-pink-500 transition-colors"
                    >
                      <Play size={20} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {exercise.requiresRealTime && (
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${
                  partnerStatus === 'active' ? 'bg-green-500' : 
                  partnerStatus === 'waiting' ? 'bg-yellow-500' : 'bg-gray-300'
                }`} />
                <span className="text-sm text-gray-600">
                  Partner: {partnerStatus}
                </span>
              </div>
            )}
          </div>

          {/* Step Content */}
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-blue-800">{step.instructions}</p>
            </div>
          </div>

          {/* Real-time Notes */}
          {step.allowsRealTimeNotes && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your thoughts or notes for this step:
              </label>
              <textarea
                value={responses[`step_${step.id}_notes`] || ''}
                onChange={(e) => onUpdateResponse(`step_${step.id}_notes`, e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900"
                rows={3}
                placeholder="Jot down your thoughts..."
              />
            </div>
          )}

          {/* Feedback Prompts */}
          {step.feedbackPrompts.length > 0 && (
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">Reflection Questions:</h4>
              <div className="space-y-3">
                {step.feedbackPrompts.map((prompt, index) => (
                  <div key={index} className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                    <p className="text-purple-800 text-sm mb-2">{prompt}</p>
                    <textarea
                      value={responses[`step_${step.id}_prompt_${index}`] || ''}
                      onChange={(e) => onUpdateResponse(`step_${step.id}_prompt_${index}`, e.target.value)}
                      className="w-full px-3 py-2 border border-purple-300 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                      rows={2}
                      placeholder="Your reflection..."
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rating */}
          {step.ratingRequired && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                How was this step for you? (1-10)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={responses[`step_${step.id}_rating`] || 5}
                  onChange={(e) => onUpdateResponse(`step_${step.id}_rating`, parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-lg font-semibold text-gray-700 min-w-[2rem]">
                  {responses[`step_${step.id}_rating`] || 5}
                </span>
              </div>
            </div>
          )}

          {/* Sync Status */}
          {step.requiresSynchronization && exercise.requiresRealTime && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center gap-2 text-amber-700">
                <Sync size={16} />
                <span className="text-sm">
                  {partnerStatus === 'active' ? 'Waiting for your partner to complete this step...' : 
                   partnerStatus === 'completed' ? 'Your partner has completed this step!' : 
                   'Syncing with your partner...'}
                </span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel Session
            </button>
            
            <button
              onClick={onNextStep}
              disabled={step.requiresSynchronization && partnerStatus !== 'completed'}
              className={`px-6 py-2 rounded-lg font-medium flex items-center gap-2 ${
                step.requiresSynchronization && partnerStatus !== 'completed'
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-pink-500 to-purple-600 text-white hover:from-pink-600 hover:to-purple-700'
              }`}
            >
              {currentStep < exercise.steps.length - 1 ? (
                <>
                  Next Step
                  <SkipForward size={16} />
                </>
              ) : (
                <>
                  Complete Exercise
                  <CheckCircle2 size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default InteractiveExercises;