import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { aiAnalysisService } from '../../services/aiAnalysisService';
import {
  Heart,
  User,
  Star,
  Calendar,
  Camera,
  FileText,
  ArrowRight,
  CheckCircle,
  Clock,
  Sparkles,
  Brain,
  Moon,
  Eye,
  Settings,
  Copy,
  Check,
  Users
} from 'lucide-react';

interface AnalysisOption {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  estimatedTime: string;
  dataRequired: string[];
  isOptional: boolean;
  status: 'pending' | 'in_progress' | 'completed';
}

const UserOnboardingDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState<'welcome' | 'profile' | 'analyses' | 'complete'>('welcome');
  const [profileData, setProfileData] = useState({
    dateOfBirth: '',
    timeOfBirth: '',
    placeOfBirth: '',
    relationshipStatus: '',
    goals: [] as string[]
  });
  const [selectedAnalyses, setSelectedAnalyses] = useState<string[]>([]);
  const [pairCode, setPairCode] = useState('');
  const [copied, setCopied] = useState(false);

  // Get couple info from URL params
  const coupleId = searchParams.get('couple');
  const partnerLabel = searchParams.get('label') as 'A' | 'B' || 'A';

  useEffect(() => {
    // Extract pair code from URL or generate mock
    const urlPairCode = searchParams.get('code');
    if (urlPairCode) {
      setPairCode(urlPairCode);
    } else {
      // Generate or retrieve from backend
      setPairCode('78FD4DE7'); // This should come from your registration result
    }
  }, [searchParams]);

  const analysisOptions: AnalysisOption[] = [
    {
      id: 'astrology',
      title: 'Vedic Astrology Analysis',
      description: 'Comprehensive astrological insights based on your birth details',
      icon: <Star className="h-6 w-6" />,
      estimatedTime: '15-20 minutes',
      dataRequired: ['Date of birth', 'Time of birth', 'Place of birth'],
      isOptional: false,
      status: profileData.dateOfBirth && profileData.timeOfBirth && profileData.placeOfBirth ? 'pending' : 'pending'
    },
    {
      id: 'personality',
      title: 'Personality Assessment',
      description: 'Detailed psychological profile and compatibility analysis',
      icon: <Brain className="h-6 w-6" />,
      estimatedTime: '10-15 minutes',
      dataRequired: ['Complete assessment questionnaire'],
      isOptional: false,
      status: 'pending'
    },
    {
      id: 'palmistry',
      title: 'Palm Reading Analysis',
      description: 'Upload palm photos for spiritual insights and compatibility',
      icon: <Eye className="h-6 w-6" />,
      estimatedTime: '5-10 minutes',
      dataRequired: ['Palm photos (both hands)'],
      isOptional: true,
      status: 'pending'
    },
    {
      id: 'numerology',
      title: 'Numerology Insights',
      description: 'Name and birth date numerology for relationship guidance',
      icon: <Moon className="h-6 w-6" />,
      estimatedTime: '5 minutes',
      dataRequired: ['Full name', 'Date of birth'],
      isOptional: true,
      status: 'pending'
    }
  ];

  const handleProfileSubmit = async () => {
    try {
      // Submit profile data to backend
      // Start astrology analysis in background if data is complete
      if (profileData.dateOfBirth && profileData.timeOfBirth && profileData.placeOfBirth && user) {
        // Trigger AI astrology analysis in background
        console.log('🌟 Starting astrology analysis with:', profileData);
        
        const astrologyData = {
          dateOfBirth: profileData.dateOfBirth,
          timeOfBirth: profileData.timeOfBirth,
          placeOfBirth: profileData.placeOfBirth,
          fullName: `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim(),
          userId: user.id
        };
        
        // Start astrology analysis in background - don't await
        aiAnalysisService.startAstrologyAnalysis(astrologyData).catch(console.error);
        
        // Also start numerology analysis
        aiAnalysisService.startNumerologyAnalysis(user.id, {
          fullName: astrologyData.fullName,
          dateOfBirth: profileData.dateOfBirth
        }).catch(console.error);
      }
      setCurrentStep('analyses');
    } catch (error) {
      console.error('Profile submission failed:', error);
    }
  };

  const handleAnalysisToggle = (analysisId: string) => {
    setSelectedAnalyses(prev => 
      prev.includes(analysisId) 
        ? prev.filter(id => id !== analysisId)
        : [...prev, analysisId]
    );
  };

  const handleStartAnalyses = () => {
    // Navigate to selected analysis
    if (selectedAnalyses.includes('personality')) {
      navigate(`/assessment?couple=${coupleId}&label=${partnerLabel}`);
    } else if (selectedAnalyses.includes('palmistry')) {
      navigate(`/palmistry-upload?couple=${coupleId}&label=${partnerLabel}`);
    } else {
      navigate(`/dashboard?couple=${coupleId}&label=${partnerLabel}`);
    }
  };

  const copyPairCode = async () => {
    try {
      await navigator.clipboard.writeText(pairCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  if (currentStep === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Welcome Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-teal-600 rounded-full flex items-center justify-center">
                <Heart className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to HeartConnect! 🎉
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              You're all set up as Partner {partnerLabel}. Let's create your comprehensive relationship profile.
            </p>
          </div>

          {/* Pair Code Display */}
          {partnerLabel === 'A' && pairCode && (
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-12 border border-gray-200">
              <div className="text-center">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Your Pair Code
                </h2>
                <p className="text-gray-600 mb-6">
                  Share this code with your partner so they can join your HeartConnect account
                </p>
                <div className="flex items-center justify-center gap-4 mb-6">
                  <code className="text-3xl font-mono bg-teal-50 border-2 border-teal-200 px-6 py-3 rounded-lg text-teal-800 select-all">
                    {pairCode}
                  </code>
                  <button
                    onClick={copyPairCode}
                    className="p-3 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"
                    title="Copy pair code"
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-sm text-gray-500">
                  Your partner will use this code during their registration process
                </p>
              </div>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
              What's Next?
            </h2>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="p-6 bg-blue-50 rounded-xl border border-blue-200">
                <User className="h-8 w-8 text-blue-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Complete Your Profile
                </h3>
                <p className="text-gray-600 text-sm">
                  Add your birth details for astrological insights and personalized analysis
                </p>
              </div>
              <div className="p-6 bg-purple-50 rounded-xl border border-purple-200">
                <Sparkles className="h-8 w-8 text-purple-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Choose Your Analyses
                </h3>
                <p className="text-gray-600 text-sm">
                  Select which types of analysis you'd like to include in your relationship profile
                </p>
              </div>
            </div>
            <div className="text-center">
              <button
                onClick={() => setCurrentStep('profile')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mx-auto"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'profile') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center mb-8">
              <Calendar className="h-12 w-12 text-teal-600 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Your Personal Details
              </h1>
              <p className="text-gray-600">
                These details enable AI-powered astrological insights
              </p>
            </div>

            <form className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  value={profileData.dateOfBirth}
                  onChange={(e) => setProfileData({...profileData, dateOfBirth: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time of Birth *
                </label>
                <input
                  type="time"
                  value={profileData.timeOfBirth}
                  onChange={(e) => setProfileData({...profileData, timeOfBirth: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Approximate time is fine if exact time is unknown
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Place of Birth *
                </label>
                <input
                  type="text"
                  value={profileData.placeOfBirth}
                  onChange={(e) => setProfileData({...profileData, placeOfBirth: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  placeholder="City, Country"
                  required
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-800 mb-1">
                      AI Astrology Analysis
                    </p>
                    <p className="text-xs text-amber-700">
                      Our AI will automatically generate your detailed astrological profile using this information. 
                      Analysis begins in the background and results appear on your dashboard when ready.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleProfileSubmit}
                disabled={!profileData.dateOfBirth || !profileData.timeOfBirth || !profileData.placeOfBirth}
                className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                Continue to Analysis Selection
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'analyses') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <Sparkles className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Choose Your Analysis Types
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Select which types of analysis you'd like to include. You can always add more later from your dashboard.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {analysisOptions.map((option) => (
              <div
                key={option.id}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                  selectedAnalyses.includes(option.id)
                    ? 'border-teal-500 bg-teal-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                } ${!option.isOptional ? 'ring-2 ring-blue-200' : ''}`}
                onClick={() => option.isOptional && handleAnalysisToggle(option.id)}
              >
                <div className="flex items-start gap-4">
                  <div className="text-teal-600 mt-1">
                    {option.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {option.title}
                      </h3>
                      {!option.isOptional && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          Recommended
                        </span>
                      )}
                      {selectedAnalyses.includes(option.id) && (
                        <CheckCircle className="h-5 w-5 text-teal-600" />
                      )}
                    </div>
                    <p className="text-gray-600 mb-3 text-sm">
                      {option.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {option.estimatedTime}
                      </div>
                    </div>
                  </div>
                </div>
                {!option.isOptional && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs text-blue-700">
                      This analysis is automatically included for complete relationship insights.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={handleStartAnalyses}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mx-auto"
            >
              Start My Analysis Journey
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default UserOnboardingDashboard;