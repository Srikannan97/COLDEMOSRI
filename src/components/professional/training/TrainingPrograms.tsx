import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { 
  BookOpen, 
  Clock, 
  Star, 
  Play, 
  CheckCircle, 
  User, 
  Brain,
  Heart,
  Shield,
  Search,
  Filter,
  Award
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';
import { LearningModulePlayer } from './LearningModulePlayer';

interface Program {
  id: string;
  title: string;
  description: string;
  program_type: string;
  difficulty_level: string;
  duration_hours: number;
  certification_credits: number;
  is_active: boolean;
}

interface UserProgress {
  id: string;
  program_id: string;
  status: string;
  progress_percentage: number;
  time_spent_minutes: number;
  completion_date?: string;
  score?: number;
}

interface LearningModule {
  id: string;
  program_id: string;
  title: string;
  description: string;
  module_order: number;
  content_type: string;
  estimated_time_minutes: number;
  is_required: boolean;
}

const TrainingPrograms: React.FC = () => {
  const { user } = useAuth();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [loading, setLoading] = useState(true);

  const programTypeColors = {
    spiritual_integration: 'bg-purple-100 text-purple-800',
    cultural_competency: 'bg-green-100 text-green-800',
    ethics: 'bg-blue-100 text-blue-800',
    ai_coaching: 'bg-indigo-100 text-indigo-800',
    research_methods: 'bg-pink-100 text-pink-800'
  };

  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-orange-100 text-orange-800',
    expert: 'bg-red-100 text-red-800'
  };

  useEffect(() => {
    if (user) {
      fetchTrainingData();
    }
  }, [user]);

  const fetchTrainingData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch all active programs
      const { data: programsData, error: programsError } = await supabase
        .from('professional_programs')
        .select('*')
        .eq('is_active', true)
        .order('program_type', { ascending: true });

      if (programsError) throw programsError;

      // Fetch user progress for these programs
      const { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user.id)
        .not('program_id', 'is', null);

      if (progressError) throw progressError;

      setPrograms(programsData || []);
      setUserProgress(progressData || []);

    } catch (error) {
      console.error('Error fetching training data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProgramModules = async (programId: string) => {
    try {
      const { data, error } = await supabase
        .from('learning_modules')
        .select('*')
        .eq('program_id', programId)
        .order('module_order', { ascending: true });

      if (error) throw error;
      setModules(data || []);
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  };

  const enrollInProgram = async (programId: string) => {
    if (!user) return;

    try {
      // Check if already enrolled
      const existingProgress = userProgress.find(p => p.program_id === programId);
      if (existingProgress) return;

      // Create initial progress record
      const { error } = await supabase
        .from('user_progress')
        .insert({
          user_id: user.id,
          program_id: programId,
          status: 'not_started',
          progress_percentage: 0,
          time_spent_minutes: 0
        });

      if (error) throw error;
      
      await fetchTrainingData();
    } catch (error) {
      console.error('Error enrolling in program:', error);
    }
  };

  const startProgram = async (programId: string) => {
    await fetchProgramModules(programId);
    setSelectedProgram(programId);
  };

  const getUserProgressForProgram = (programId: string) => {
    return userProgress.find(p => p.program_id === programId);
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in_progress': return <Play className="w-5 h-5 text-blue-600" />;
      default: return <BookOpen className="w-5 h-5 text-gray-400" />;
    }
  };

  const getProgramTypeIcon = (type: string) => {
    switch (type) {
      case 'spiritual_integration': return <Heart className="w-5 h-5" />;
      case 'cultural_competency': return <User className="w-5 h-5" />;
      case 'ethics': return <Shield className="w-5 h-5" />;
      case 'ai_coaching': return <Brain className="w-5 h-5" />;
      case 'research_methods': return <BookOpen className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const filteredPrograms = programs.filter(program => {
    const matchesSearch = program.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         program.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || program.program_type === selectedType;
    const matchesDifficulty = selectedDifficulty === 'all' || program.difficulty_level === selectedDifficulty;
    
    return matchesSearch && matchesType && matchesDifficulty;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (selectedProgram) {
    const program = programs.find(p => p.id === selectedProgram);
    const progress = getUserProgressForProgram(selectedProgram);
    
    if (program) {
      return (
        <LearningModulePlayer 
          program={program}
          modules={modules}
          progress={progress}
          onBack={() => setSelectedProgram(null)}
          onProgressUpdate={fetchTrainingData}
        />
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Training Programs</h2>
          <p className="text-gray-600 mt-1">Comprehensive professional development curriculum</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-gray-50 p-4 rounded-lg">
        <div className="flex-1">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <Input
              placeholder="Search programs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="flex gap-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm"
          >
            <option value="all">All Types</option>
            <option value="spiritual_integration">Spiritual Integration</option>
            <option value="cultural_competency">Cultural Competency</option>
            <option value="ethics">Ethics</option>
            <option value="ai_coaching">AI Coaching</option>
            <option value="research_methods">Research Methods</option>
          </select>
          
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>
        </div>
      </div>

      {/* Programs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPrograms.map((program) => {
          const progress = getUserProgressForProgram(program.id);
          const isEnrolled = !!progress;

          return (
            <Card key={program.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center space-x-2">
                      {getProgramTypeIcon(program.program_type)}
                      <CardTitle className="text-lg line-clamp-2">{program.title}</CardTitle>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-3">{program.description}</p>
                  </div>
                  {getStatusIcon(progress?.status)}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Badges */}
                <div className="flex flex-wrap gap-2">
                  <Badge className={programTypeColors[program.program_type as keyof typeof programTypeColors] || 'bg-gray-100 text-gray-800'}>
                    {program.program_type.replace('_', ' ')}
                  </Badge>
                  <Badge className={difficultyColors[program.difficulty_level as keyof typeof difficultyColors] || 'bg-gray-100 text-gray-800'}>
                    {program.difficulty_level}
                  </Badge>
                </div>

                {/* Program Info */}
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{program.duration_hours}h</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Award className="w-4 h-4" />
                    <span>{program.certification_credits} credits</span>
                  </div>
                </div>

                {/* Progress Bar (if enrolled) */}
                {isEnrolled && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{progress.progress_percentage}%</span>
                    </div>
                    <Progress value={progress.progress_percentage} className="h-2" />
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  {isEnrolled ? (
                    <Button 
                      className="flex-1" 
                      onClick={() => startProgram(program.id)}
                      variant={progress.status === 'completed' ? 'outline' : 'default'}
                    >
                      {progress.status === 'completed' ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Review
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Continue
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button 
                      className="flex-1" 
                      onClick={() => enrollInProgram(program.id)}
                    >
                      <BookOpen className="w-4 h-4 mr-2" />
                      Enroll
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredPrograms.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Programs Found</h3>
            <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { TrainingPrograms };