import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  ArrowRight, 
  Play, 
  Pause, 
  CheckCircle, 
  Clock,
  BookOpen,
  Video,
  FileText,
  Quiz,
  Target,
  Award
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';
import { awardCredits, trackLearningEvent } from '@/lib/certification/certificationUtils';

interface Program {
  id: string;
  title: string;
  description: string;
  certification_credits: number;
}

interface LearningModule {
  id: string;
  program_id: string;
  title: string;
  description: string;
  module_order: number;
  content_type: string;
  content_data: any;
  estimated_time_minutes: number;
  is_required: boolean;
}

interface UserProgress {
  id?: string;
  program_id: string;
  status: string;
  progress_percentage: number;
  time_spent_minutes: number;
}

interface ModuleProgress {
  id?: string;
  module_id: string;
  status: string;
  progress_percentage: number;
  time_spent_minutes: number;
  score?: number;
  completion_date?: string;
}

interface LearningModulePlayerProps {
  program: Program;
  modules: LearningModule[];
  progress?: UserProgress;
  onBack: () => void;
  onProgressUpdate: () => void;
}

const LearningModulePlayer: React.FC<LearningModulePlayerProps> = ({
  program,
  modules,
  progress,
  onBack,
  onProgressUpdate
}) => {
  const { user } = useAuth();
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [moduleProgresses, setModuleProgresses] = useState<ModuleProgress[]>([]);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const currentModule = modules[currentModuleIndex];

  useEffect(() => {
    if (user && modules.length > 0) {
      fetchModuleProgresses();
    }
  }, [user, modules]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 60000); // Increment every minute
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const fetchModuleProgresses = async () => {
    if (!user || modules.length === 0) return;

    try {
      const moduleIds = modules.map(m => m.id);
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user.id)
        .in('module_id', moduleIds);

      if (error) throw error;

      const progresses: ModuleProgress[] = data?.map(p => ({
        id: p.id,
        module_id: p.module_id,
        status: p.status,
        progress_percentage: p.progress_percentage,
        time_spent_minutes: p.time_spent_minutes,
        score: p.score,
        completion_date: p.completion_date
      })) || [];

      setModuleProgresses(progresses);

      // Find first incomplete module
      const firstIncomplete = modules.findIndex(module => {
        const moduleProgress = progresses.find(p => p.module_id === module.id);
        return !moduleProgress || moduleProgress.status !== 'completed';
      });

      if (firstIncomplete >= 0) {
        setCurrentModuleIndex(firstIncomplete);
      }

    } catch (error) {
      console.error('Error fetching module progresses:', error);
    }
  };

  const updateModuleProgress = async (moduleId: string, progressData: Partial<ModuleProgress>) => {
    if (!user) return;

    try {
      const existingProgress = moduleProgresses.find(p => p.module_id === moduleId);
      
      if (existingProgress?.id) {
        // Update existing progress
        const { error } = await supabase
          .from('user_progress')
          .update({
            ...progressData,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingProgress.id);

        if (error) throw error;
      } else {
        // Create new progress record
        const { error } = await supabase
          .from('user_progress')
          .insert({
            user_id: user.id,
            program_id: program.id,
            module_id: moduleId,
            ...progressData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });

        if (error) throw error;
      }

      // Update local state
      setModuleProgresses(prev => {
        const updated = [...prev];
        const index = updated.findIndex(p => p.module_id === moduleId);
        if (index >= 0) {
          updated[index] = { ...updated[index], ...progressData };
        } else {
          updated.push({ module_id: moduleId, ...progressData } as ModuleProgress);
        }
        return updated;
      });

      // Track learning event
      await trackLearningEvent(user.id, 'module_complete', {
        module_id: moduleId,
        program_id: program.id,
        time_spent: timeSpent,
        ...progressData
      });

    } catch (error) {
      console.error('Error updating module progress:', error);
    }
  };

  const completeModule = async () => {
    if (!currentModule) return;

    setLoading(true);
    try {
      await updateModuleProgress(currentModule.id, {
        status: 'completed',
        progress_percentage: 100,
        time_spent_minutes: timeSpent,
        completion_date: new Date().toISOString()
      });

      // Award credits based on module completion
      const creditsToAward = Math.round(program.certification_credits / modules.length);
      // Note: This would need the certification type ID to work properly
      // await awardCredits(user.id, certificationTypeId, creditsToAward, `Completed module: ${currentModule.title}`);

      // Check if all modules are complete
      const allComplete = moduleProgresses.every(p => p.status === 'completed') && 
                         moduleProgresses.length === modules.length;

      if (allComplete) {
        // Update program progress
        await supabase
          .from('user_progress')
          .update({
            status: 'completed',
            progress_percentage: 100,
            completion_date: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .eq('program_id', program.id)
          .is('module_id', null);

        await trackLearningEvent(user.id, 'program_complete', {
          program_id: program.id,
          total_time: timeSpent
        });
      }

      onProgressUpdate();
    } catch (error) {
      console.error('Error completing module:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModuleIcon = (contentType: string) => {
    switch (contentType) {
      case 'video': return <Video className="w-5 h-5" />;
      case 'text': return <FileText className="w-5 h-5" />;
      case 'assessment': return <Quiz className="w-5 h-5" />;
      case 'interactive': return <Target className="w-5 h-5" />;
      case 'case_study': return <BookOpen className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const getModuleProgress = (moduleId: string): ModuleProgress | undefined => {
    return moduleProgresses.find(p => p.module_id === moduleId);
  };

  const calculateOverallProgress = (): number => {
    if (modules.length === 0) return 0;
    const completedModules = moduleProgresses.filter(p => p.status === 'completed').length;
    return (completedModules / modules.length) * 100;
  };

  const canProceedToNext = (): boolean => {
    const currentProgress = getModuleProgress(currentModule?.id);
    return currentProgress?.status === 'completed' || currentModuleIndex < modules.length - 1;
  };

  const renderModuleContent = () => {
    if (!currentModule) return null;

    const moduleProgress = getModuleProgress(currentModule.id);

    switch (currentModule.content_type) {
      case 'video':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Video className="w-5 h-5" />
                <span>Video Lesson</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <Video className="w-16 h-16 mx-auto mb-4" />
                  <p>Video player would be integrated here</p>
                  <p className="text-sm">Duration: {currentModule.estimated_time_minutes} minutes</p>
                </div>
              </div>
              <div className="flex justify-center space-x-4">
                <Button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case 'text':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Reading Material</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose max-w-none">
                <p>{currentModule.content_data?.content || 'Reading content would be displayed here...'}</p>
              </div>
            </CardContent>
          </Card>
        );

      case 'assessment':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Quiz className="w-5 h-5" />
                <span>Knowledge Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-blue-800">Assessment component would be integrated here</p>
                <p className="text-sm text-blue-600 mt-2">
                  This module contains {currentModule.content_data?.questions?.length || 'several'} questions
                </p>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return (
          <Card>
            <CardContent className="p-8 text-center">
              {getModuleIcon(currentModule.content_type)}
              <h3 className="text-lg font-medium mt-4">{currentModule.title}</h3>
              <p className="text-gray-600 mt-2">{currentModule.description}</p>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Programs
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{program.title}</h1>
            <p className="text-gray-600">Module {currentModuleIndex + 1} of {modules.length}</p>
          </div>
        </div>
        <Badge className="bg-blue-100 text-blue-800">
          <Award className="w-4 h-4 mr-1" />
          {program.certification_credits} Credits
        </Badge>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm text-gray-600">{Math.round(calculateOverallProgress())}% Complete</span>
          </div>
          <Progress value={calculateOverallProgress()} className="h-2 mb-4" />
          
          <div className="flex items-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>Time spent: {timeSpent} min</span>
            </div>
            <div className="flex items-center space-x-1">
              <CheckCircle className="w-4 h-4" />
              <span>Completed: {moduleProgresses.filter(p => p.status === 'completed').length}/{modules.length}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Module Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Module List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Modules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {modules.map((module, index) => {
              const moduleProgress = getModuleProgress(module.id);
              const isActive = index === currentModuleIndex;
              const isCompleted = moduleProgress?.status === 'completed';

              return (
                <div
                  key={module.id}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    isActive 
                      ? 'bg-blue-100 border-blue-200 border-2' 
                      : isCompleted
                        ? 'bg-green-50 hover:bg-green-100'
                        : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  onClick={() => setCurrentModuleIndex(index)}
                >
                  <div className="flex items-center space-x-2">
                    {isCompleted ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      getModuleIcon(module.content_type)
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{module.title}</p>
                      <p className="text-xs text-gray-500">{module.estimated_time_minutes} min</p>
                    </div>
                  </div>
                  {module.is_required && (
                    <Badge variant="outline" className="mt-1 text-xs">
                      Required
                    </Badge>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Module Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Current Module Header */}
          {currentModule && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      {getModuleIcon(currentModule.content_type)}
                      <span>{currentModule.title}</span>
                    </CardTitle>
                    <p className="text-gray-600 mt-1">{currentModule.description}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Badge variant="outline">
                      {currentModule.estimated_time_minutes} min
                    </Badge>
                    {currentModule.is_required && (
                      <Badge variant="outline" className="border-orange-200 text-orange-700">
                        Required
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>
          )}

          {/* Module Content */}
          {renderModuleContent()}

          {/* Navigation Controls */}
          <Card>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <Button
                  variant="outline"
                  onClick={() => setCurrentModuleIndex(Math.max(0, currentModuleIndex - 1))}
                  disabled={currentModuleIndex === 0}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                <div className="flex space-x-2">
                  {getModuleProgress(currentModule?.id)?.status !== 'completed' && (
                    <Button
                      onClick={completeModule}
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark Complete
                    </Button>
                  )}

                  <Button
                    onClick={() => setCurrentModuleIndex(Math.min(modules.length - 1, currentModuleIndex + 1))}
                    disabled={currentModuleIndex === modules.length - 1 || !canProceedToNext()}
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export { LearningModulePlayer };