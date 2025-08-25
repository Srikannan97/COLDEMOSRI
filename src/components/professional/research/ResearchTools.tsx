import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Research, 
  BarChart3, 
  FileText, 
  Users, 
  TrendingUp,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Eye,
  Download,
  Share
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';
import { CreateStudyModal } from './CreateStudyModal';
import { StudyAnalytics } from './StudyAnalytics';
import { DataCollectionTools } from './DataCollectionTools';

interface ResearchStudy {
  id: string;
  title: string;
  description: string;
  research_type: string;
  study_status: string;
  methodology: any;
  participants_target: number;
  participants_current: number;
  data_collection_start?: string;
  data_collection_end?: string;
  preliminary_findings: any;
  final_results: any;
  publications: any[];
  ethics_approval_status: string;
  created_at: string;
  updated_at: string;
}

interface ResearchParticipant {
  id: string;
  study_id: string;
  participant_code: string;
  demographic_data: any;
  baseline_measures: any;
  intervention_data: any;
  outcome_measures: any;
  follow_up_data: any;
  participation_status: string;
  enrollment_date: string;
  completion_date?: string;
}

const ResearchTools: React.FC = () => {
  const { user } = useAuth();
  const [studies, setStudies] = useState<ResearchStudy[]>([]);
  const [selectedStudy, setSelectedStudy] = useState<ResearchStudy | null>(null);
  const [participants, setParticipants] = useState<ResearchParticipant[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchResearchStudies();
    }
  }, [user]);

  const fetchResearchStudies = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('research_studies')
        .select('*')
        .eq('researcher_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudies(data || []);

    } catch (error) {
      console.error('Error fetching research studies:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudyParticipants = async (studyId: string) => {
    try {
      const { data, error } = await supabase
        .from('research_participants')
        .select('*')
        .eq('study_id', studyId)
        .order('enrollment_date', { ascending: false });

      if (error) throw error;
      setParticipants(data || []);

    } catch (error) {
      console.error('Error fetching study participants:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'recruiting': return 'bg-yellow-100 text-yellow-800';
      case 'analysis': return 'bg-purple-100 text-purple-800';
      case 'published': return 'bg-emerald-100 text-emerald-800';
      case 'planning': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'active': return <Clock className="w-4 h-4" />;
      case 'recruiting': return <Users className="w-4 h-4" />;
      case 'analysis': return <BarChart3 className="w-4 h-4" />;
      case 'published': return <FileText className="w-4 h-4" />;
      case 'planning': return <Calendar className="w-4 h-4" />;
      default: return <Research className="w-4 h-4" />;
    }
  };

  const getResearchTypeColor = (type: string) => {
    switch (type) {
      case 'outcome_study': return 'bg-blue-50 text-blue-700';
      case 'methodology_analysis': return 'bg-green-50 text-green-700';
      case 'case_series': return 'bg-purple-50 text-purple-700';
      case 'comparative_analysis': return 'bg-orange-50 text-orange-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  const calculateProgress = (study: ResearchStudy) => {
    const phases = ['planning', 'recruiting', 'active', 'analysis', 'completed'];
    const currentIndex = phases.indexOf(study.study_status);
    return currentIndex >= 0 ? ((currentIndex + 1) / phases.length) * 100 : 0;
  };

  const getParticipationRate = (study: ResearchStudy) => {
    return study.participants_target > 0 
      ? Math.round((study.participants_current / study.participants_target) * 100)
      : 0;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Research Tools</h2>
          <p className="text-gray-600 mt-1">Conduct outcome studies and contribute to relationship coaching knowledge</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="bg-indigo-600 hover:bg-indigo-700">
          <Plus className="w-4 h-4 mr-2" />
          New Study
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Research className="w-8 h-8 text-indigo-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{studies.length}</p>
                <p className="text-sm text-gray-600">Total Studies</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {studies.reduce((sum, study) => sum + study.participants_current, 0)}
                </p>
                <p className="text-sm text-gray-600">Total Participants</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {studies.filter(s => s.study_status === 'active').length}
                </p>
                <p className="text-sm text-gray-600">Active Studies</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {studies.filter(s => s.study_status === 'published').length}
                </p>
                <p className="text-sm text-gray-600">Published</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="studies" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="studies">My Studies</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="tools">Data Collection</TabsTrigger>
          <TabsTrigger value="publications">Publications</TabsTrigger>
        </TabsList>

        <TabsContent value="studies" className="space-y-6">
          {studies.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {studies.map((study) => (
                <Card key={study.id} className="hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => setSelectedStudy(study)}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <CardTitle className="text-lg line-clamp-2">{study.title}</CardTitle>
                        <p className="text-sm text-gray-600 line-clamp-2">{study.description}</p>
                      </div>
                      <div className="flex flex-col space-y-1">
                        <Badge className={getStatusColor(study.study_status)}>
                          {getStatusIcon(study.study_status)}
                          <span className="ml-1">{study.study_status.replace('_', ' ')}</span>
                        </Badge>
                        <Badge className={getResearchTypeColor(study.research_type)}>
                          {study.research_type.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Study Progress</span>
                        <span>{Math.round(calculateProgress(study))}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-indigo-600 h-2 rounded-full transition-all"
                          style={{ width: `${calculateProgress(study)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Participant Progress */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Participants:</span>
                        <span className="ml-1 font-medium">
                          {study.participants_current}/{study.participants_target}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Completion Rate:</span>
                        <span className="ml-1 font-medium">{getParticipationRate(study)}%</span>
                      </div>
                    </div>

                    {/* Ethics Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-sm">
                        <span className="text-gray-600">Ethics Approval:</span>
                        <Badge variant="outline" className={
                          study.ethics_approval_status === 'approved' 
                            ? 'border-green-300 text-green-800' 
                            : 'border-yellow-300 text-yellow-800'
                        }>
                          {study.ethics_approval_status}
                        </Badge>
                      </div>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost" onClick={(e) => {
                          e.stopPropagation();
                          fetchStudyParticipants(study.id);
                        }}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={(e) => e.stopPropagation()}>
                          <Share className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Research className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Research Studies</h3>
                <p className="text-gray-600 mb-4">Start your first outcome study to contribute to relationship coaching research.</p>
                <Button onClick={() => setShowCreateModal(true)}>
                  Create New Study
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics">
          <StudyAnalytics studies={studies} />
        </TabsContent>

        <TabsContent value="tools">
          <DataCollectionTools />
        </TabsContent>

        <TabsContent value="publications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Research Publications</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Publication management coming soon</p>
                <p className="text-sm">Export your research findings for journal submission</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Study Modal */}
      {showCreateModal && (
        <CreateStudyModal
          onClose={() => setShowCreateModal(false)}
          onStudyCreated={() => {
            fetchResearchStudies();
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
};

export { ResearchTools };