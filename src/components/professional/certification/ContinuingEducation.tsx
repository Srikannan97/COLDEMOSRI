import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Clock, 
  Calendar, 
  Award, 
  Plus,
  BookOpen,
  Users,
  Video,
  FileText,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';

interface ContinuingEducationActivity {
  id: string;
  user_id: string;
  certification_type_id: string;
  activity_type: 'workshop' | 'conference' | 'webinar' | 'course' | 'reading' | 'peer_consultation';
  title: string;
  description: string;
  provider: string;
  hours: number;
  completion_date: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  supporting_documents?: string[];
  created_at: string;
}

interface CertificationRequirement {
  certification_id: string;
  certification_name: string;
  required_hours: number;
  earned_hours: number;
  expiry_date: string;
  status: 'active' | 'expiring_soon' | 'expired';
}

const ContinuingEducation: React.FC = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ContinuingEducationActivity[]>([]);
  const [requirements, setRequirements] = useState<CertificationRequirement[]>([]);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivity, setNewActivity] = useState({
    activity_type: 'workshop' as const,
    title: '',
    description: '',
    provider: '',
    hours: 0,
    completion_date: '',
    certification_type_id: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchContinuingEducationData();
    }
  }, [user]);

  const fetchContinuingEducationData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch user's certifications to get CE requirements
      const { data: certifications, error: certError } = await supabase
        .from('user_certifications')
        .select(`
          *,
          certification_types (
            name,
            continuing_education_credits,
            validity_period_months
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'completed');

      if (certError) throw certError;

      // Calculate CE requirements
      const ceRequirements: CertificationRequirement[] = certifications?.map(cert => {
        // This would be calculated from CE activities in a real implementation
        const earnedHours = 12; // Placeholder
        const requiredHours = cert.certification_types.continuing_education_credits;
        
        // Calculate status based on expiry date
        const expiryDate = new Date(cert.expiry_date || '');
        const today = new Date();
        const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        let status: 'active' | 'expiring_soon' | 'expired' = 'active';
        if (daysUntilExpiry < 0) status = 'expired';
        else if (daysUntilExpiry <= 30) status = 'expiring_soon';

        return {
          certification_id: cert.id,
          certification_name: cert.certification_types.name,
          required_hours: requiredHours,
          earned_hours: earnedHours,
          expiry_date: cert.expiry_date || '',
          status
        };
      }) || [];

      setRequirements(ceRequirements);

      // For demo purposes, create some sample activities
      // In a real implementation, this would fetch from a CE activities table
      const sampleActivities: ContinuingEducationActivity[] = [
        {
          id: '1',
          user_id: user.id,
          certification_type_id: certifications?.[0]?.id || '',
          activity_type: 'workshop',
          title: 'Advanced Couples Communication Techniques',
          description: 'In-depth workshop on advanced communication strategies for relationship therapy.',
          provider: 'International Relationship Institute',
          hours: 8,
          completion_date: '2024-06-15',
          verification_status: 'verified',
          created_at: '2024-06-16'
        },
        {
          id: '2',
          user_id: user.id,
          certification_type_id: certifications?.[0]?.id || '',
          activity_type: 'webinar',
          title: 'Cultural Sensitivity in Spiritual Counseling',
          description: 'Online webinar series on incorporating diverse spiritual practices in therapy.',
          provider: 'Spiritual Counseling Association',
          hours: 4,
          completion_date: '2024-05-20',
          verification_status: 'pending',
          created_at: '2024-05-21'
        }
      ];

      setActivities(sampleActivities);

    } catch (error) {
      console.error('Error fetching continuing education data:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitActivity = async () => {
    if (!user || !newActivity.title || !newActivity.hours || !newActivity.completion_date) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      // In a real implementation, this would create a CE activity record
      const activity: ContinuingEducationActivity = {
        id: Date.now().toString(),
        user_id: user.id,
        ...newActivity,
        verification_status: 'pending',
        created_at: new Date().toISOString()
      };

      setActivities(prev => [activity, ...prev]);
      setShowAddActivity(false);
      setNewActivity({
        activity_type: 'workshop',
        title: '',
        description: '',
        provider: '',
        hours: 0,
        completion_date: '',
        certification_type_id: ''
      });

    } catch (error) {
      console.error('Error submitting CE activity:', error);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'workshop': return <Users className="w-5 h-5" />;
      case 'conference': return <Users className="w-5 h-5" />;
      case 'webinar': return <Video className="w-5 h-5" />;
      case 'course': return <BookOpen className="w-5 h-5" />;
      case 'reading': return <FileText className="w-5 h-5" />;
      case 'peer_consultation': return <Users className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRequirementStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expiring_soon': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Continuing Education</h3>
          <p className="text-gray-600">Maintain your certifications with ongoing professional development</p>
        </div>
        <Button onClick={() => setShowAddActivity(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Activity
        </Button>
      </div>

      {/* CE Requirements Overview */}
      <div className="space-y-4">
        <h4 className="text-lg font-medium">CE Requirements Status</h4>
        {requirements.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {requirements.map((req) => (
              <Card key={req.certification_id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h5 className="font-medium">{req.certification_name}</h5>
                      <p className="text-sm text-gray-600">
                        Expires: {new Date(req.expiry_date).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={getRequirementStatusColor(req.status)}>
                      {req.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{req.earned_hours}/{req.required_hours} hours</span>
                    </div>
                    <Progress 
                      value={(req.earned_hours / req.required_hours) * 100} 
                      className="h-2"
                    />
                  </div>

                  {req.status === 'expiring_soon' && (
                    <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                      <AlertTriangle className="w-4 h-4 inline mr-1" />
                      Certification expires soon. Complete CE requirements to maintain certification.
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600">No active certifications requiring continuing education</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* CE Activities */}
      <div className="space-y-4">
        <h4 className="text-lg font-medium">Recent CE Activities</h4>
        {activities.length > 0 ? (
          <div className="space-y-4">
            {activities.map((activity) => (
              <Card key={activity.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getActivityIcon(activity.activity_type)}
                      </div>
                      <div className="flex-1">
                        <h5 className="font-medium">{activity.title}</h5>
                        <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>Provider: {activity.provider}</span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {activity.hours} hours
                          </span>
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(activity.completion_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <Badge className={getStatusColor(activity.verification_status)}>
                        {activity.verification_status}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {activity.activity_type.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-8">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 mb-2">No CE activities recorded yet</p>
              <Button onClick={() => setShowAddActivity(true)} variant="outline">
                Add Your First Activity
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add Activity Modal */}
      {showAddActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Add CE Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Activity Type</label>
                <select
                  value={newActivity.activity_type}
                  onChange={(e) => setNewActivity(prev => ({ 
                    ...prev, 
                    activity_type: e.target.value as any 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="workshop">Workshop</option>
                  <option value="conference">Conference</option>
                  <option value="webinar">Webinar</option>
                  <option value="course">Course</option>
                  <option value="reading">Reading</option>
                  <option value="peer_consultation">Peer Consultation</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <Input
                  value={newActivity.title}
                  onChange={(e) => setNewActivity(prev => ({ 
                    ...prev, 
                    title: e.target.value 
                  }))}
                  placeholder="Activity title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <Textarea
                  value={newActivity.description}
                  onChange={(e) => setNewActivity(prev => ({ 
                    ...prev, 
                    description: e.target.value 
                  }))}
                  placeholder="Brief description of the activity"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Provider *</label>
                <Input
                  value={newActivity.provider}
                  onChange={(e) => setNewActivity(prev => ({ 
                    ...prev, 
                    provider: e.target.value 
                  }))}
                  placeholder="Organization or provider name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Hours *</label>
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    value={newActivity.hours}
                    onChange={(e) => setNewActivity(prev => ({ 
                      ...prev, 
                      hours: parseFloat(e.target.value) || 0 
                    }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Completion Date *</label>
                  <Input
                    type="date"
                    value={newActivity.completion_date}
                    onChange={(e) => setNewActivity(prev => ({ 
                      ...prev, 
                      completion_date: e.target.value 
                    }))}
                  />
                </div>
              </div>

              <div className="flex space-x-2 pt-4">
                <Button onClick={submitActivity} className="flex-1">
                  Submit Activity
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAddActivity(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export { ContinuingEducation };