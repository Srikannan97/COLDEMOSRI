import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Award, 
  Clock, 
  Calendar, 
  BookOpen, 
  CheckCircle, 
  AlertTriangle,
  Trophy,
  Target,
  Star,
  Download
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';
import { CertificationDetails } from './CertificationDetails';
import { ContinuingEducation } from './ContinuingEducation';

interface CertificationType {
  id: string;
  name: string;
  description: string;
  requirements: any;
  total_credits_required: number;
  continuing_education_credits: number;
  validity_period_months: number;
}

interface UserCertification {
  id: string;
  certification_type_id: string;
  status: 'in_progress' | 'completed' | 'expired' | 'suspended';
  earned_credits: number;
  issued_date?: string;
  expiry_date?: string;
  portfolio_data: any;
  certification_types: CertificationType;
}

const CertificationOverview: React.FC = () => {
  const { user } = useAuth();
  const [availableCertifications, setAvailableCertifications] = useState<CertificationType[]>([]);
  const [userCertifications, setUserCertifications] = useState<UserCertification[]>([]);
  const [selectedCertification, setSelectedCertification] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCertificationData();
    }
  }, [user]);

  const fetchCertificationData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch available certification types
      const { data: certTypes, error: certError } = await supabase
        .from('certification_types')
        .select('*')
        .eq('is_active', true);

      if (certError) throw certError;

      // Fetch user's certifications
      const { data: userCerts, error: userError } = await supabase
        .from('user_certifications')
        .select(`
          *,
          certification_types (*)
        `)
        .eq('user_id', user.id);

      if (userError) throw userError;

      setAvailableCertifications(certTypes || []);
      setUserCertifications(userCerts || []);

    } catch (error) {
      console.error('Error fetching certification data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startCertification = async (certificationTypeId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_certifications')
        .insert({
          user_id: user.id,
          certification_type_id: certificationTypeId,
          status: 'in_progress',
          earned_credits: 0
        });

      if (error) throw error;
      
      await fetchCertificationData();
    } catch (error) {
      console.error('Error starting certification:', error);
    }
  };

  const getProgressPercentage = (earned: number, required: number) => {
    return Math.min((earned / required) * 100, 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'suspended': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDaysUntilExpiry = (expiryDate?: string) => {
    if (!expiryDate) return null;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (selectedCertification) {
    const certification = userCertifications.find(cert => cert.id === selectedCertification);
    if (certification) {
      return (
        <CertificationDetails 
          certification={certification}
          onBack={() => setSelectedCertification(null)}
          onUpdate={fetchCertificationData}
        />
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Professional Certifications</h2>
          <p className="text-gray-600 mt-1">Advance your coaching expertise through our certification programs</p>
        </div>
      </div>

      <Tabs defaultValue="my-certifications" className="space-y-6">
        <TabsList>
          <TabsTrigger value="my-certifications">My Certifications</TabsTrigger>
          <TabsTrigger value="available">Available Programs</TabsTrigger>
          <TabsTrigger value="continuing-ed">Continuing Education</TabsTrigger>
        </TabsList>

        <TabsContent value="my-certifications" className="space-y-6">
          {userCertifications.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {userCertifications.map((certification) => {
                const progressPercent = getProgressPercentage(
                  certification.earned_credits, 
                  certification.certification_types.total_credits_required
                );
                const daysUntilExpiry = getDaysUntilExpiry(certification.expiry_date);

                return (
                  <Card 
                    key={certification.id} 
                    className="cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setSelectedCertification(certification.id)}
                  >
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <CardTitle className="text-lg">{certification.certification_types.name}</CardTitle>
                          <p className="text-sm text-gray-600">{certification.certification_types.description}</p>
                        </div>
                        <Badge className={getStatusColor(certification.status)}>
                          {certification.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Progress */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{certification.earned_credits}/{certification.certification_types.total_credits_required} credits</span>
                        </div>
                        <Progress value={progressPercent} className="h-2" />
                      </div>

                      {/* Status Information */}
                      <div className="flex items-center justify-between text-sm">
                        {certification.status === 'completed' && (
                          <div className="flex items-center space-x-1 text-green-600">
                            <CheckCircle className="w-4 h-4" />
                            <span>Certified</span>
                          </div>
                        )}
                        {certification.status === 'in_progress' && (
                          <div className="flex items-center space-x-1 text-blue-600">
                            <Clock className="w-4 h-4" />
                            <span>In Progress</span>
                          </div>
                        )}
                        
                        {daysUntilExpiry && (
                          <div className={`flex items-center space-x-1 ${daysUntilExpiry < 30 ? 'text-red-600' : 'text-gray-600'}`}>
                            <Calendar className="w-4 h-4" />
                            <span>{daysUntilExpiry > 0 ? `${daysUntilExpiry} days left` : 'Expired'}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      {certification.status === 'completed' && (
                        <Button size="sm" className="w-full" onClick={(e) => {
                          e.stopPropagation();
                          // Handle certificate download
                        }}>
                          <Download className="w-4 h-4 mr-2" />
                          Download Certificate
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Award className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Certifications Yet</h3>
                <p className="text-gray-600 mb-4">Start your professional development journey by enrolling in a certification program.</p>
                <Button onClick={() => document.querySelector('[value="available"]')?.click()}>
                  Browse Available Programs
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="available" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {availableCertifications.map((cert) => {
              const isEnrolled = userCertifications.some(
                userCert => userCert.certification_type_id === cert.id
              );

              return (
                <Card key={cert.id} className="relative">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{cert.name}</CardTitle>
                        <p className="text-sm text-gray-600">{cert.description}</p>
                      </div>
                      <Trophy className="w-8 h-8 text-yellow-500 flex-shrink-0" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Requirements Overview */}
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Target className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-medium">Requirements</span>
                      </div>
                      <ul className="text-xs text-gray-600 space-y-1 ml-6">
                        <li>• {cert.total_credits_required} total credits</li>
                        <li>• {cert.continuing_education_credits} CE credits annually</li>
                        <li>• Valid for {cert.validity_period_months} months</li>
                      </ul>
                    </div>

                    {/* Action Button */}
                    <Button 
                      className="w-full" 
                      onClick={() => startCertification(cert.id)}
                      disabled={isEnrolled}
                    >
                      {isEnrolled ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Enrolled
                        </>
                      ) : (
                        <>
                          <BookOpen className="w-4 h-4 mr-2" />
                          Start Certification
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="continuing-ed">
          <ContinuingEducation />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { CertificationOverview };