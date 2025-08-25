import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  BookOpen, 
  Award, 
  TrendingUp, 
  Users, 
  Brain, 
  Research,
  GraduationCap,
  Clock,
  CheckCircle,
  AlertCircle,
  Star
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';
import { CertificationOverview } from './certification/CertificationOverview';
import { TrainingPrograms } from './training/TrainingPrograms';
import { CoachingAssistance } from './coaching/CoachingAssistance';
import { ResearchTools } from './research/ResearchTools';

interface ProfessionalStats {
  activeCertifications: number;
  completedPrograms: number;
  earnedCredits: number;
  researchStudies: number;
  coachingSessions: number;
  peerCaseStudies: number;
}

interface RecentActivity {
  id: string;
  type: 'certification' | 'training' | 'research' | 'coaching';
  title: string;
  description: string;
  date: string;
  status: 'completed' | 'in_progress' | 'pending';
}

const ProfessionalDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ProfessionalStats>({
    activeCertifications: 0,
    completedPrograms: 0,
    earnedCredits: 0,
    researchStudies: 0,
    coachingSessions: 0,
    peerCaseStudies: 0
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfessionalData();
    }
  }, [user]);

  const fetchProfessionalData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch certification stats
      const { data: certifications } = await supabase
        .from('user_certifications')
        .select('*')
        .eq('user_id', user.id);

      // Fetch completed programs
      const { data: progress } = await supabase
        .from('user_progress')
        .select('*, professional_programs(*)')
        .eq('user_id', user.id)
        .eq('status', 'completed');

      // Fetch research studies
      const { data: research } = await supabase
        .from('research_studies')
        .select('*')
        .eq('researcher_id', user.id);

      // Fetch coaching sessions
      const { data: sessions } = await supabase
        .from('ai_coaching_sessions')
        .select('*')
        .eq('coach_id', user.id);

      // Fetch peer case studies
      const { data: caseStudies } = await supabase
        .from('peer_case_studies')
        .select('*')
        .eq('author_id', user.id);

      // Calculate stats
      const earnedCredits = certifications?.reduce((total, cert) => total + (cert.earned_credits || 0), 0) || 0;
      
      setStats({
        activeCertifications: certifications?.filter(cert => cert.status === 'in_progress').length || 0,
        completedPrograms: progress?.length || 0,
        earnedCredits,
        researchStudies: research?.length || 0,
        coachingSessions: sessions?.length || 0,
        peerCaseStudies: caseStudies?.length || 0
      });

      // Build recent activity
      const activities: RecentActivity[] = [];
      
      // Add recent certifications
      certifications?.slice(0, 3).forEach(cert => {
        activities.push({
          id: cert.id,
          type: 'certification',
          title: 'Certification Progress',
          description: `${cert.earned_credits} credits earned`,
          date: cert.updated_at,
          status: cert.status === 'completed' ? 'completed' : 'in_progress'
        });
      });

      // Add recent training
      progress?.slice(0, 3).forEach(prog => {
        activities.push({
          id: prog.id,
          type: 'training',
          title: prog.professional_programs?.title || 'Training Program',
          description: `Completed with score: ${prog.score || 'N/A'}`,
          date: prog.completion_date || prog.updated_at,
          status: 'completed'
        });
      });

      setRecentActivity(activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5));

    } catch (error) {
      console.error('Error fetching professional data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'certification': return <Award className="w-4 h-4" />;
      case 'training': return <BookOpen className="w-4 h-4" />;
      case 'research': return <Research className="w-4 h-4" />;
      case 'coaching': return <Brain className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'in_progress': return 'text-blue-600 bg-blue-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Professional Development</h1>
          <p className="text-gray-600 mt-2">Enhance your coaching expertise through our comprehensive certification platform</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <GraduationCap className="w-4 h-4 mr-2" />
          Explore Programs
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Award className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.activeCertifications}</p>
                <p className="text-sm text-gray-600">Active Certifications</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.completedPrograms}</p>
                <p className="text-sm text-gray-600">Completed Programs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.earnedCredits}</p>
                <p className="text-sm text-gray-600">Credits Earned</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Research className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.researchStudies}</p>
                <p className="text-sm text-gray-600">Research Studies</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Brain className="w-8 h-8 text-indigo-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.coachingSessions}</p>
                <p className="text-sm text-gray-600">AI Sessions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-pink-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.peerCaseStudies}</p>
                <p className="text-sm text-gray-600">Case Studies</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
          <TabsTrigger value="coaching">AI Coaching</TabsTrigger>
          <TabsTrigger value="research">Research</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span>Recent Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.length > 0 ? (
                    recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-shrink-0">
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{activity.title}</p>
                          <p className="text-sm text-gray-500">{activity.description}</p>
                        </div>
                        <div className="flex-shrink-0">
                          <Badge className={getStatusColor(activity.status)}>
                            {activity.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No recent activity yet</p>
                      <p className="text-sm">Start a program to see your progress here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Browse Training Programs
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Award className="w-4 h-4 mr-2" />
                  View Certifications
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Brain className="w-4 h-4 mr-2" />
                  Start AI Coaching
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Research className="w-4 h-4 mr-2" />
                  Create Research Study
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Users className="w-4 h-4 mr-2" />
                  Share Case Study
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Professional Development Progress</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Spiritual Integration</span>
                    <span>75%</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>AI-Enhanced Coaching</span>
                    <span>45%</span>
                  </div>
                  <Progress value={45} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Research Methods</span>
                    <span>30%</span>
                  </div>
                  <Progress value={30} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certifications">
          <CertificationOverview />
        </TabsContent>

        <TabsContent value="training">
          <TrainingPrograms />
        </TabsContent>

        <TabsContent value="coaching">
          <CoachingAssistance />
        </TabsContent>

        <TabsContent value="research">
          <ResearchTools />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfessionalDashboard;