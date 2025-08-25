import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Award, 
  BookOpen, 
  CheckCircle, 
  Clock,
  Target,
  Download,
  Calendar,
  FileText,
  Star
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';
import { 
  calculateCertificationProgress, 
  validateCertificationRequirements,
  generateCertificateData,
  CertificationProgress,
  CertificationValidation
} from '@/lib/certification/certificationUtils';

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

interface CertificationDetailsProps {
  certification: UserCertification;
  onBack: () => void;
  onUpdate: () => void;
}

const CertificationDetails: React.FC<CertificationDetailsProps> = ({
  certification,
  onBack,
  onUpdate
}) => {
  const { user } = useAuth();
  const [progress, setProgress] = useState<CertificationProgress | null>(null);
  const [validation, setValidation] = useState<CertificationValidation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && certification) {
      fetchCertificationProgress();
    }
  }, [user, certification]);

  const fetchCertificationProgress = async () => {
    if (!user || !certification) return;

    try {
      setLoading(true);
      
      const [progressData, validationData] = await Promise.all([
        calculateCertificationProgress(user.id, certification.certification_type_id),
        validateCertificationRequirements(user.id, certification.certification_type_id)
      ]);

      setProgress(progressData);
      setValidation(validationData);

    } catch (error) {
      console.error('Error fetching certification progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadCertificate = async () => {
    if (!user || certification.status !== 'completed') return;

    try {
      const certificateData = await generateCertificateData(user.id, certification.id);
      
      // In a real implementation, this would generate and download a PDF
      console.log('Certificate data:', certificateData);
      alert('Certificate download functionality would be implemented here');
      
    } catch (error) {
      console.error('Error downloading certificate:', error);
    }
  };

  const requestCertification = async () => {
    if (!user || !validation?.isValid) return;

    try {
      const { error } = await supabase
        .from('user_certifications')
        .update({
          status: 'completed',
          issued_date: new Date().toISOString(),
          expiry_date: new Date(Date.now() + certification.certification_types.validity_period_months * 30 * 24 * 60 * 60 * 1000).toISOString()
        })
        .eq('id', certification.id);

      if (error) throw error;

      onUpdate();
      
    } catch (error) {
      console.error('Error requesting certification:', error);
    }
  };

  const getProgressPercentage = () => {
    if (!progress) return 0;
    return Math.min((certification.earned_credits / certification.certification_types.total_credits_required) * 100, 100);
  };

  const getCompletionTimeEstimate = () => {
    if (!progress) return 'Unknown';
    
    const remainingCredits = certification.certification_types.total_credits_required - certification.earned_credits;
    const avgCreditsPerMonth = 10; // Estimated based on typical progress
    const monthsRemaining = Math.ceil(remainingCredits / avgCreditsPerMonth);
    
    return `${monthsRemaining} ${monthsRemaining === 1 ? 'month' : 'months'}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const requirements = certification.certification_types.requirements;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Certifications
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{certification.certification_types.name}</h1>
            <p className="text-gray-600">{certification.certification_types.description}</p>
          </div>
        </div>
        <div className="flex space-x-2">
          {certification.status === 'completed' && (
            <Button onClick={downloadCertificate} className="bg-green-600 hover:bg-green-700">
              <Download className="w-4 h-4 mr-2" />
              Download Certificate
            </Button>
          )}
          {validation?.isValid && certification.status === 'in_progress' && (
            <Button onClick={requestCertification} className="bg-blue-600 hover:bg-blue-700">
              <Award className="w-4 h-4 mr-2" />
              Request Certification
            </Button>
          )}
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="relative inline-flex items-center justify-center w-24 h-24 mb-4">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-gray-300"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - getProgressPercentage() / 100)}
                    className="text-blue-600"
                  />
                </svg>
                <div className="absolute text-xl font-bold text-gray-900">
                  {Math.round(getProgressPercentage())}%
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900">Overall Progress</h3>
              <p className="text-sm text-gray-600">{certification.earned_credits} / {certification.certification_types.total_credits_required} credits</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <Clock className="w-12 h-12 mx-auto mb-4 text-yellow-600" />
              <h3 className="text-lg font-medium text-gray-900">Est. Completion</h3>
              <p className="text-2xl font-bold text-yellow-600">{getCompletionTimeEstimate()}</p>
              <p className="text-sm text-gray-600">at current pace</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <Award className="w-12 h-12 mx-auto mb-4 text-purple-600" />
              <h3 className="text-lg font-medium text-gray-900">Status</h3>
              <Badge className={`text-lg px-3 py-1 ${
                certification.status === 'completed' 
                  ? 'bg-green-100 text-green-800'
                  : certification.status === 'in_progress'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
              }`}>
                {certification.status.replace('_', ' ')}
              </Badge>
              {certification.expiry_date && (
                <p className="text-sm text-gray-600 mt-2">
                  Expires: {new Date(certification.expiry_date).toLocaleDateString()}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="requirements" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="requirements">Requirements</TabsTrigger>
          <TabsTrigger value="progress">Detailed Progress</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="requirements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Certification Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Program Requirements */}
              {requirements.programs && (
                <div>
                  <h4 className="text-lg font-medium mb-3 flex items-center">
                    <BookOpen className="w-5 h-5 mr-2" />
                    Required Programs
                  </h4>
                  <div className="space-y-2">
                    {requirements.programs.map((program: string, index: number) => {
                      const isCompleted = progress?.programsCompleted.includes(program);
                      return (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="capitalize">{program.replace('_', ' ')}</span>
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Clock className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Assessment Requirements */}
              {requirements.assessments && (
                <div>
                  <h4 className="text-lg font-medium mb-3 flex items-center">
                    <Target className="w-5 h-5 mr-2" />
                    Required Assessments
                  </h4>
                  <div className="space-y-2">
                    {requirements.assessments.map((assessment: string, index: number) => {
                      const isCompleted = progress?.assessmentsPassed.includes(assessment);
                      return (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="capitalize">{assessment.replace('_', ' ')}</span>
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Clock className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Portfolio Requirements */}
              {requirements.portfolio_items && (
                <div>
                  <h4 className="text-lg font-medium mb-3 flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Portfolio Items
                  </h4>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span>Required Portfolio Items</span>
                      <span className="font-medium">
                        {progress?.portfolioItems.length || 0} / {requirements.portfolio_items}
                      </span>
                    </div>
                    <Progress 
                      value={((progress?.portfolioItems.length || 0) / requirements.portfolio_items) * 100} 
                      className="mt-2"
                    />
                  </div>
                </div>
              )}

              {/* Missing Requirements Alert */}
              {validation && !validation.isValid && (
                <Card className="border-orange-200 bg-orange-50">
                  <CardContent className="p-4">
                    <h4 className="text-lg font-medium text-orange-800 mb-2">Missing Requirements</h4>
                    <ul className="space-y-1">
                      {validation.missingRequirements.map((requirement, index) => (
                        <li key={index} className="text-orange-700 text-sm">
                          • {requirement}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Progress Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-lg font-medium">Programs Completed</h4>
                  {progress?.programsCompleted.map((program, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-green-50 rounded">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-green-800 capitalize">{program.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <h4 className="text-lg font-medium">Assessments Passed</h4>
                  {progress?.assessmentsPassed.map((assessment, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-blue-50 rounded">
                      <CheckCircle className="w-4 h-4 text-blue-600" />
                      <span className="text-blue-800 capitalize">{assessment.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{progress?.experienceHours || 0}</div>
                    <div className="text-sm text-gray-600">Practice Hours</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{progress?.portfolioItems.length || 0}</div>
                    <div className="text-sm text-gray-600">Portfolio Items</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{progress?.totalCredits || 0}</div>
                    <div className="text-sm text-gray-600">Total Credits</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Professional Portfolio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Portfolio management interface coming soon</p>
                <p className="text-sm">Upload and manage your professional portfolio items</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Certification History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="font-medium">Certification Started</div>
                    <div className="text-sm text-gray-600">
                      {new Date(certification.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                {certification.issued_date && (
                  <div className="flex items-center space-x-4 p-3 bg-green-50 rounded-lg">
                    <Award className="w-5 h-5 text-green-600" />
                    <div>
                      <div className="font-medium">Certification Earned</div>
                      <div className="text-sm text-gray-600">
                        {new Date(certification.issued_date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { CertificationDetails };