import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { aiAnalysisService } from '../../services/aiAnalysisService';
import { updateUserProfile, upsertIndividualUserProfile, updateProfileCompletenessScore } from '../../lib/database';
import { supabase } from '../../lib/supabase';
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
  Users,
  Loader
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
  const { user, userJourney } = useAuth();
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

  // Date picker state for user-friendly birth date selection
  const [birthDate, setBirthDate] = useState({
    year: '',
    month: '',
    day: ''
  });
  const [copied, setCopied] = useState(false);
  const [analysisStatuses, setAnalysisStatuses] = useState<Record<string, 'available' | 'running' | 'completed' | 'failed'>>({
    astrology: 'available',
    numerology: 'available',
    palmistry: 'available',
    personality: 'available'
  });
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [selectedResultType, setSelectedResultType] = useState<string | null>(null);
  const [analysisResults, setAnalysisResults] = useState<Record<string, any>>({});
  const [analysisErrors, setAnalysisErrors] = useState<Record<string, string>>({});

  // Get couple info from URL params (optional — individuals won't have these)
  const coupleId = searchParams.get('couple');
  const partnerLabel = searchParams.get('label') as 'A' | 'B' || 'A';
  const isIndividual = !coupleId;

  // Retry function for failed analyses
  const retryAnalysis = async (analysisType: 'astrology' | 'numerology') => {
    if (!user) return;

    const astrologyData = {
      birthDate: profileData.dateOfBirth,
      birthTime: profileData.timeOfBirth,
      birthLocation: profileData.placeOfBirth,
      fullName: `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim()
    };

    // Clear previous error
    setAnalysisErrors(prev => ({ ...prev, [analysisType]: '' }));

    // Set status to running
    setAnalysisStatuses(prev => ({ ...prev, [analysisType]: 'running' }));

    try {
      if (analysisType === 'astrology') {
        await aiAnalysisService.startAstrologyAnalysis(user.id, astrologyData);
        console.log('✅ Astrology analysis retry completed');
        setAnalysisStatuses(prev => ({ ...prev, astrology: 'completed' }));
      } else if (analysisType === 'numerology') {
        await aiAnalysisService.startNumerologyAnalysis(user.id, {
          fullBirthName: astrologyData.fullName,
          birthDate: profileData.dateOfBirth
        });
        console.log('✅ Numerology analysis retry completed');
        setAnalysisStatuses(prev => ({ ...prev, numerology: 'completed' }));
      }
    } catch (error: any) {
      console.error(`❌ ${analysisType} analysis retry failed:`, error);
      setAnalysisStatuses(prev => ({ ...prev, [analysisType]: 'failed' }));
      setAnalysisErrors(prev => ({
        ...prev,
        [analysisType]: error.message === 'SPIRITUAL_ANALYSIS_UNAVAILABLE'
          ? 'Analysis service is temporarily unavailable. You can retry later.'
          : error.message === 'ANALYSIS_TIMEOUT'
          ? 'Analysis timed out after 30 seconds. The backend should complete in ~1 second. Please retry or check console for errors.'
          : 'Analysis failed. Please try again.'
      }));
    }
  };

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

  // Helper functions for date picker
  const updateBirthDate = (field: 'year' | 'month' | 'day', value: string) => {
    const newBirthDate = { ...birthDate, [field]: value };
    setBirthDate(newBirthDate);

    // Convert to ISO date format and update profileData
    if (newBirthDate.year && newBirthDate.month && newBirthDate.day) {
      const formattedDate = `${newBirthDate.year}-${newBirthDate.month.padStart(2, '0')}-${newBirthDate.day.padStart(2, '0')}`;
      setProfileData({ ...profileData, dateOfBirth: formattedDate });
    }
  };

  // Initialize birth date state from existing profileData
  useEffect(() => {
    if (profileData.dateOfBirth) {
      const [year, month, day] = profileData.dateOfBirth.split('-');
      setBirthDate({
        year: year || '',
        month: month ? month.replace(/^0/, '') : '',
        day: day ? day.replace(/^0/, '') : ''
      });
    }
  }, []);

  // Generate arrays for dropdowns
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i); // 100 years back
  const months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];
  const getDaysInMonth = (year: string, month: string) => {
    if (!year || !month) return Array.from({ length: 31 }, (_, i) => i + 1);
    const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  const getAnalysisOptions = (): AnalysisOption[] => [
    {
      id: 'astrology',
      title: 'Vedic Astrology Analysis',
      description: analysisStatuses.astrology === 'running'
        ? '🔄 AI analysis in progress... This usually takes 15-20 minutes'
        : analysisStatuses.astrology === 'completed'
        ? '✅ Analysis completed! Ready for viewing'
        : analysisStatuses.astrology === 'failed'
        ? `❌ Analysis failed: ${analysisErrors.astrology || 'Please try again'}`
        : 'Comprehensive astrological insights based on your birth details',
      icon: <Star className="h-6 w-6" />,
      estimatedTime: '15-20 minutes',
      dataRequired: ['Date of birth', 'Time of birth', 'Place of birth'],
      isOptional: false,
      status: 'pending'
    },
    {
      id: 'numerology',
      title: 'Numerology Insights',
      description: analysisStatuses.numerology === 'running'
        ? '🔄 AI analysis in progress... This usually takes 5 minutes'
        : analysisStatuses.numerology === 'completed'
        ? '✅ Analysis completed! Ready for viewing'
        : analysisStatuses.numerology === 'failed'
        ? `❌ Analysis failed: ${analysisErrors.numerology || 'Please try again'}`
        : 'Name and birth date numerology for relationship guidance',
      icon: <Moon className="h-6 w-6" />,
      estimatedTime: '5 minutes',
      dataRequired: ['Full name', 'Date of birth'],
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
      id: 'handwriting',
      title: 'Handwriting Analysis',
      description: 'Personality insights through graphological analysis',
      icon: <FileText className="h-6 w-6" />,
      estimatedTime: '5-10 minutes',
      dataRequired: ['Handwriting samples'],
      isOptional: true,
      status: 'pending'
    },
    {
      id: 'personality',
      title: 'Personality Assessment',
      description: 'Detailed psychological profile and compatibility analysis',
      icon: <Brain className="h-6 w-6" />,
      estimatedTime: '10-15 minutes',
      dataRequired: ['Complete assessment questionnaire'],
      isOptional: true,
      status: 'pending'
    }
  ];

  const handleProfileSubmit = async () => {
    try {
      // First, save the profile data to the database (SINGLE TABLE APPROACH)
      if (profileData.dateOfBirth && user) {
        console.log('💾 Saving profile data to database...', profileData);

        // Save birth data to user_profiles table
        await updateUserProfile(user.id, {
          date_of_birth: profileData.dateOfBirth,
          onboarding_completed: true
        });

        // Also save birth data to individual_user_profiles (used by dashboard)
        // NOTE: only birth_date exists in this table; birth_time/place stored in astrology_birthdata
        const displayName = `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim() || user.email?.split('@')[0] || 'User';
        await upsertIndividualUserProfile({
          user_id: user.id,
          birth_date: profileData.dateOfBirth,
          display_name: displayName
        });

        // Save to astrology_birthdata for Janam Patri Vedic chart calculations
        // DB schema: dob (date, NOT NULL), tob (time, NOT NULL), pob (text, NOT NULL), couple_id (uuid, NOT NULL)
        // For individual users without couple_id, this will fail silently — Janam Patri
        // falls back to ai_analysis_status for analysis results
        if (coupleId) {
          try {
            await supabase.from('astrology_birthdata').upsert({
              user_id: user.id,
              couple_id: coupleId,
              dob: profileData.dateOfBirth,
              tob: profileData.timeOfBirth || '12:00',
              pob: profileData.placeOfBirth || 'Not specified',
            }, { onConflict: 'user_id' });
          } catch (birthDataError) {
            console.warn('Could not save to astrology_birthdata:', birthDataError);
          }
        }

        console.log('✅ Profile data saved to all tables successfully');

        // Start astrology analysis with available data (simplified approach)
        if (profileData.dateOfBirth) {
          console.log('🌟 Starting astrology analysis with:', profileData);

          const astrologyData = {
            birthDate: profileData.dateOfBirth,
            birthTime: profileData.timeOfBirth || '12:00', // Default if not provided
            birthLocation: profileData.placeOfBirth || 'Unknown', // Default if not provided
            fullName: `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim()
          };
        
        // Update statuses to running
        setAnalysisStatuses(prev => ({
          ...prev,
          astrology: 'running',
          numerology: 'running'
        }));

        // Start astrology analysis in background - don't await
        aiAnalysisService.startAstrologyAnalysis(user.id, astrologyData)
          .then(async () => {
            console.log('✅ Astrology analysis completed');
            setAnalysisStatuses(prev => ({ ...prev, astrology: 'completed' }));
            // Update individual_user_profiles flag + recalculate completeness
            try {
              await upsertIndividualUserProfile({
                user_id: user.id,
                astrology_analysis_completed: true
              });
              await updateProfileCompletenessScore(user.id);
            } catch (flagError) {
              console.warn('Could not update astrology completion flag:', flagError);
            }
            // Fetch and store the results, also enrich astrology_birthdata for Janam Patri
            try {
              const results = await aiAnalysisService.getAnalysisResults(user.id);
              const astroResult = Array.isArray(results) ? results.find((r: any) => r.analysis_type === 'astrology') : results.astrology;
              if (astroResult) {
                setAnalysisResults(prev => ({ ...prev, astrology: astroResult }));
                // Enrich astrology_birthdata with analysis results for Janam Patri
                // Only possible for couple users (table requires couple_id NOT NULL)
                if (coupleId) {
                  const rd = astroResult.result_data || astroResult;
                  if (rd.nakshatra || rd.rashi || rd.sun_sign) {
                    try {
                      await supabase.from('astrology_birthdata').upsert({
                        user_id: user.id,
                        couple_id: coupleId,
                        dob: profileData.dateOfBirth,
                        tob: profileData.timeOfBirth || '12:00',
                        pob: profileData.placeOfBirth || 'Not specified',
                        chart_data: { nakshatra: rd.nakshatra, rashi: rd.rashi || rd.moon_sign, sun_sign: rd.sun_sign },
                      }, { onConflict: 'user_id' });
                    } catch (enrichErr) {
                      console.warn('Could not enrich astrology_birthdata:', enrichErr);
                    }
                  }
                }
              }
            } catch (error) {
              console.warn('Could not fetch astrology results:', error);
            }
          })
          .catch((error) => {
            console.error('❌ Astrology analysis failed:', error);
            setAnalysisStatuses(prev => ({ ...prev, astrology: 'failed' }));
            // Store error message for user display
            setAnalysisErrors(prev => ({
              ...prev,
              astrology: error.message === 'SPIRITUAL_ANALYSIS_UNAVAILABLE'
                ? 'Analysis service is temporarily unavailable. You can retry later.'
                : error.message === 'ANALYSIS_TIMEOUT'
                ? 'Analysis timed out after 30 seconds. The backend should complete in ~1 second. Please retry or check console for errors.'
                : 'Analysis failed. Please try again.'
            }));
          });

        // Also start numerology analysis
        aiAnalysisService.startNumerologyAnalysis(user.id, {
          fullBirthName: astrologyData.fullName,
          birthDate: profileData.dateOfBirth
        })
          .then(async () => {
            console.log('✅ Numerology analysis completed');
            setAnalysisStatuses(prev => ({ ...prev, numerology: 'completed' }));
            // Update individual_user_profiles flag + recalculate completeness
            try {
              await upsertIndividualUserProfile({
                user_id: user.id,
                numerology_analysis_completed: true
              });
              await updateProfileCompletenessScore(user.id);
            } catch (flagError) {
              console.warn('Could not update numerology completion flag:', flagError);
            }
            // Fetch and store the results, also cross-write to numerology_profiles for Janam Patri
            try {
              const results = await aiAnalysisService.getAnalysisResults(user.id);
              const numResult = Array.isArray(results) ? results.find((r: any) => r.analysis_type === 'numerology') : results.numerology;
              if (numResult) {
                setAnalysisResults(prev => ({ ...prev, numerology: numResult }));
                // Cross-write to numerology_profiles so Janam Patri can read it
                // Only possible for couple users (table requires couple_id NOT NULL)
                if (coupleId) {
                  const rd = numResult.result_data || numResult;
                  if (rd.life_path_number || rd.lifePath || rd.life_path) {
                    try {
                      await supabase.from('numerology_profiles').upsert({
                        user_id: user.id,
                        couple_id: coupleId,
                        dob: profileData.dateOfBirth,
                        life_path: rd.life_path_number || rd.lifePath || rd.life_path || 0,
                        expression: rd.expression_number || rd.expression || 0,
                        soul_urge: rd.soul_urge_number || rd.soulUrge || rd.soul_urge || 0,
                        summary: rd.summary || rd.interpretation || 'Numerology analysis completed',
                      }, { onConflict: 'user_id' });
                    } catch (crossWriteErr) {
                      console.warn('Could not cross-write numerology_profiles:', crossWriteErr);
                    }
                  }
                }
              }
            } catch (error) {
              console.warn('Could not fetch numerology results:', error);
            }
          })
          .catch((error) => {
            console.error('❌ Numerology analysis failed:', error);
            setAnalysisStatuses(prev => ({ ...prev, numerology: 'failed' }));
            // Store error message for user display
            setAnalysisErrors(prev => ({
              ...prev,
              numerology: error.message === 'SPIRITUAL_ANALYSIS_UNAVAILABLE'
                ? 'Analysis service is temporarily unavailable. You can retry later.'
                : error.message === 'ANALYSIS_TIMEOUT'
                ? 'Analysis timed out after 30 seconds. The backend should complete in ~1 second. Please retry or check console for errors.'
                : 'Analysis failed. Please try again.'
            }));
          });
        }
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

  const handleViewResults = (analysisType: string) => {
    console.log(`🔗 Navigating to view ${analysisType} results`);
    // Navigate directly to dashboard based on user journey type, not just coupleId presence
    // Individual users should always go to /individual/dashboard even if they have a coupleId in URL
    if (userJourney?.journeyType === 'couples') {
      navigate(`/dashboard?couple=${coupleId}&label=${partnerLabel}&highlight=${analysisType}`);
    } else {
      // For individual journey or when journey is not determined yet, use individual dashboard
      navigate(`/individual/dashboard?highlight=${analysisType}`);
    }
  };

  const handleStartAnalyses = () => {
    const coupleParams = coupleId ? `couple=${coupleId}&label=${partnerLabel}&` : '';
    // Prioritize analyses in order: personality assessment first, then spiritual analyses
    if (selectedAnalyses.includes('personality')) {
      navigate(`/assessment?${coupleParams}return=onboarding`);
    } else if (selectedAnalyses.some(analysis => ['palmistry', 'handwriting', 'numerology', 'astrology'].includes(analysis))) {
      const focus = selectedAnalyses.find(analysis => ['palmistry', 'handwriting', 'numerology', 'astrology'].includes(analysis)) || 'palmistry';
      navigate(`/spiritual-data?${coupleParams}return=onboarding&focus=${focus}`);
    } else {
      navigate(`/individual/dashboard?${coupleParams}incomplete=true`);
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
              {isIndividual
                ? "Let's build your comprehensive personal profile with ancient wisdom and modern analysis."
                : `You're all set up as Partner ${partnerLabel}. Let's create your comprehensive relationship profile.`}
            </p>
          </div>

          {/* Pair Code Display — only for couple Partner A */}
          {!isIndividual && partnerLabel === 'A' && pairCode && (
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
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Year</label>
                    <select
                      value={birthDate.year}
                      onChange={(e) => updateBirthDate('year', e.target.value)}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                      required
                    >
                      <option value="">Year</option>
                      {years.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Month</label>
                    <select
                      value={birthDate.month}
                      onChange={(e) => updateBirthDate('month', e.target.value)}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                      required
                    >
                      <option value="">Month</option>
                      {months.map(month => (
                        <option key={month.value} value={month.value}>{month.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Day</label>
                    <select
                      value={birthDate.day}
                      onChange={(e) => updateBirthDate('day', e.target.value)}
                      className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                      required
                    >
                      <option value="">Day</option>
                      {getDaysInMonth(birthDate.year, birthDate.month).map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time of Birth *
                </label>
                <input
                  type="time"
                  value={profileData.timeOfBirth}
                  onChange={(e) => setProfileData({...profileData, timeOfBirth: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white placeholder-gray-500"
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
                disabled={!profileData.dateOfBirth}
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
            <p className="text-gray-600 max-w-2xl mx-auto mb-4">
              We've automatically included the essential analyses for complete relationship insights.
              You can optionally add spiritual analysis below.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-lg mx-auto">
              <p className="text-sm text-blue-800">
                {(analysisStatuses.astrology === 'running' || analysisStatuses.numerology === 'running') ? (
                  <>🔄 <strong>AI Analysis in Progress:</strong> Astrology & Numerology are being processed<br/>
                  🎯 <strong>Optional:</strong> Select additional analyses below while you wait</>
                ) : (analysisStatuses.astrology === 'completed' && analysisStatuses.numerology === 'completed') ? (
                  <>✅ <strong>Completed:</strong> Astrology & Numerology analyses are ready!<br/>
                  🎯 <strong>Optional:</strong> Select additional analyses below to enhance your profile</>
                ) : (
                  <>⏳ <strong>Auto-Starting:</strong> Astrology & Numerology will begin automatically<br/>
                  🎯 <strong>Optional:</strong> Select additional analyses below</>
                )}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {getAnalysisOptions().map((option) => (
              <div
                key={option.id}
                className={`p-6 rounded-2xl border-2 transition-all ${
                  !option.isOptional
                    ? analysisStatuses[option.id] === 'running'
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                      : analysisStatuses[option.id] === 'completed'
                      ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
                      : analysisStatuses[option.id] === 'failed'
                      ? 'border-red-500 bg-red-50 ring-2 ring-red-200'
                      : 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                    : selectedAnalyses.includes(option.id)
                    ? 'border-teal-500 bg-teal-50 cursor-pointer'
                    : 'border-gray-200 bg-white hover:border-gray-300 cursor-pointer'
                }`}
                onClick={() => option.isOptional && handleAnalysisToggle(option.id)}
              >
                <div className="flex items-start gap-4">
                  <div className={`mt-1 ${
                    !option.isOptional && analysisStatuses[option.id] === 'running'
                      ? 'text-blue-600'
                      : !option.isOptional && analysisStatuses[option.id] === 'completed'
                      ? 'text-green-600'
                      : !option.isOptional && analysisStatuses[option.id] === 'failed'
                      ? 'text-red-600'
                      : 'text-teal-600'
                  }`}>
                    {!option.isOptional && analysisStatuses[option.id] === 'running' ? (
                      <Loader className="h-6 w-6 animate-spin" />
                    ) : (
                      option.icon
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {option.title}
                      </h3>
                      {!option.isOptional && (
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          analysisStatuses[option.id] === 'running'
                            ? 'bg-blue-100 text-blue-800'
                            : analysisStatuses[option.id] === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : analysisStatuses[option.id] === 'failed'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {analysisStatuses[option.id] === 'running'
                            ? 'AI Processing...'
                            : analysisStatuses[option.id] === 'completed'
                            ? 'Completed ✓'
                            : analysisStatuses[option.id] === 'failed'
                            ? 'Failed ✗'
                            : 'Auto-Starting...'}
                        </span>
                      )}
                      {selectedAnalyses.includes(option.id) && (
                        <CheckCircle className="h-5 w-5 text-teal-600" />
                      )}
                      {!option.isOptional && analysisStatuses[option.id] === 'completed' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewResults(option.id);
                          }}
                          className="ml-2 px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded-full transition-colors"
                        >
                          View Results
                        </button>
                      )}
                      {!option.isOptional && analysisStatuses[option.id] === 'failed' && (option.id === 'astrology' || option.id === 'numerology') && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            retryAnalysis(option.id as 'astrology' | 'numerology');
                          }}
                          className="ml-2 px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-full transition-colors flex items-center gap-1"
                        >
                          🔄 Retry
                        </button>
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
                  <div className={`mt-4 p-3 rounded-lg border ${
                    analysisStatuses[option.id] === 'running'
                      ? 'bg-blue-50 border-blue-200'
                      : analysisStatuses[option.id] === 'completed'
                      ? 'bg-green-50 border-green-200'
                      : analysisStatuses[option.id] === 'failed'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}>
                    <p className={`text-xs ${
                      analysisStatuses[option.id] === 'running'
                        ? 'text-blue-700'
                        : analysisStatuses[option.id] === 'completed'
                        ? 'text-green-700'
                        : analysisStatuses[option.id] === 'failed'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}>
                      {analysisStatuses[option.id] === 'running'
                        ? 'AI is processing your birth details to generate personalized insights...'
                        : analysisStatuses[option.id] === 'completed'
                        ? 'Analysis complete! Results will be available on your dashboard.'
                        : analysisStatuses[option.id] === 'failed'
                        ? `Analysis failed: ${analysisErrors[option.id] || 'Please try again using the retry button above.'}`
                        : 'This analysis will start automatically once you provide your birth details.'
                      }
                    </p>
                  </div>
                )}
                {option.isOptional && !selectedAnalyses.includes(option.id) && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-xs text-gray-600">
                      🌟 <strong>Recommended:</strong> Add this analysis for a more complete spiritual profile and better compatibility matching.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center space-y-4">
            {(analysisStatuses.astrology === 'running' || analysisStatuses.numerology === 'running') && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-lg mx-auto">
                <p className="text-sm text-amber-800">
                  ⏳ <strong>AI Analysis in Progress...</strong><br/>
                  Your background analyses are running. You can continue to select and start additional analyses while you wait.
                </p>
              </div>
            )}

            <button
              onClick={handleStartAnalyses}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mx-auto"
            >
              {selectedAnalyses.length > 0
                ? `Continue with ${
                    selectedAnalyses.includes('personality')
                      ? 'Personality Assessment'
                      : selectedAnalyses.some(analysis => ['palmistry', 'handwriting', 'numerology', 'astrology'].includes(analysis))
                        ? 'Spiritual Analysis'
                        : 'Selected Analysis'
                  }`
                : 'Skip to Dashboard (Recommended: Select Optional Analyses)'
              }
              <ArrowRight className="h-4 w-4" />
            </button>

            {selectedAnalyses.length === 0 && (
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                💡 <strong>Tip:</strong> Complete all analyses for the most comprehensive relationship insights and better matches!
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Results Modal Component
  const ResultsModal = () => {
    if (!showResultsModal || !selectedResultType) return null;

    const result = analysisResults[selectedResultType];
    const analysisTitle = selectedResultType === 'astrology' ? 'Vedic Astrology Analysis' : 'Numerology Insights';

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                {selectedResultType === 'astrology' ? <Star className="h-6 w-6 text-amber-600" /> : <Moon className="h-6 w-6 text-purple-600" />}
                {analysisTitle} Results
              </h2>
              <button
                onClick={() => setShowResultsModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {result ? (
              <div className="space-y-4">
                {result.content ? (
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg text-sm">
                      {typeof result.content === 'string' ? result.content : JSON.stringify(result.content, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="text-gray-600">
                    <h3 className="font-semibold mb-2">Analysis Summary</h3>
                    <pre className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg text-sm">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                )}

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    💡 <strong>Tip:</strong> These insights will be available on your dashboard. Continue with additional analyses for a more complete profile!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    {selectedResultType === 'astrology' ? <Star className="h-6 w-6 text-amber-600 mt-0.5 flex-shrink-0" /> : <Moon className="h-6 w-6 text-purple-600 mt-0.5 flex-shrink-0" />}
                    <div>
                      <h3 className="font-semibold text-amber-800 mb-2">Analysis Complete!</h3>
                      <p className="text-sm text-amber-700 mb-3">
                        Your {selectedResultType === 'astrology' ? 'Vedic Astrology' : 'Numerology'} analysis has been successfully processed.
                        {selectedResultType === 'astrology'
                          ? ' We analyzed your birth chart based on your birth date, time, and location to provide insights into your personality, relationships, and spiritual path.'
                          : ' We analyzed your birth date and name numerology to reveal personality patterns, life path insights, and compatibility factors.'
                        }
                      </p>
                      <div className="bg-white rounded-lg p-4 border border-amber-200">
                        <h4 className="font-medium text-amber-800 mb-2">Key Areas Analyzed:</h4>
                        <ul className="text-sm text-amber-700 space-y-1">
                          {selectedResultType === 'astrology' ? (
                            <>
                              <li>• Personality traits based on planetary positions</li>
                              <li>• Relationship compatibility patterns</li>
                              <li>• Spiritual growth opportunities</li>
                              <li>• Communication and emotional styles</li>
                            </>
                          ) : (
                            <>
                              <li>• Life path number and core personality</li>
                              <li>• Expression number and natural talents</li>
                              <li>• Soul urge number and inner motivations</li>
                              <li>• Relationship compatibility patterns</li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    📊 <strong>Detailed Results:</strong> Your complete analysis will be available on your personal dashboard where you can explore insights, compatibility reports, and personalized recommendations.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-200">
            <div className="flex gap-3">
              <button
                onClick={() => setShowResultsModal(false)}
                className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition-colors"
              >
                Continue with Selection
              </button>
              <button
                onClick={() => {
                  setShowResultsModal(false);
                  navigate(isIndividual ? '/individual/dashboard' : `/individual/dashboard?couple=${coupleId}&label=${partnerLabel}`);
                }}
                className="flex-1 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Existing component logic */}
      {currentStep === 'welcome' ? (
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
                Welcome to HeartConnect!
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                You're on a journey to deeper connection and understanding. Let's start by completing your profile
                so we can provide you with personalized insights and help you find meaningful connections.
              </p>
            </div>

            {/* Pair Code Section — only for couple path */}
            {!isIndividual && pairCode && (
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                <div className="text-center">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Your Unique Pair Code
                  </h2>
                  <p className="text-gray-600 mb-6">
                    Share this code with your partner so they can join your journey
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
      ) : currentStep === 'profile' ? (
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
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Year</label>
                      <select
                        value={birthDate.year}
                        onChange={(e) => updateBirthDate('year', e.target.value)}
                        className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                        required
                      >
                        <option value="">Year</option>
                        {years.map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Month</label>
                      <select
                        value={birthDate.month}
                        onChange={(e) => updateBirthDate('month', e.target.value)}
                        className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                        required
                      >
                        <option value="">Month</option>
                        {months.map(month => (
                          <option key={month.value} value={month.value}>{month.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Day</label>
                      <select
                        value={birthDate.day}
                        onChange={(e) => updateBirthDate('day', e.target.value)}
                        className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                        required
                      >
                        <option value="">Day</option>
                        {getDaysInMonth(birthDate.year, birthDate.month).map(day => (
                          <option key={day} value={day}>{day}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time of Birth *
                  </label>
                  <input
                    type="time"
                    value={profileData.timeOfBirth}
                    onChange={(e) => setProfileData({...profileData, timeOfBirth: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Accurate time is important for astrological calculations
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 bg-white"
                    placeholder="City, Country"
                    required
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-blue-900 mb-2">Why We Need This Information</h3>
                  <ul className="text-xs text-blue-700 space-y-1">
                    <li>• Vedic astrology requires precise birth details for accurate analysis</li>
                    <li>• Your data is encrypted and used only for personalized insights</li>
                    <li>• Astrology and numerology analysis will start automatically upon submission</li>
                  </ul>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep('welcome')}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleProfileSubmit}
                    disabled={!profileData.dateOfBirth}
                    className="flex-1 px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    Start Analysis
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      ) : currentStep === 'analyses' ? (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-rose-50">
          <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="text-center mb-12">
              <Sparkles className="h-12 w-12 text-teal-600 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Choose Your Analysis Journey
              </h1>
              <p className="text-gray-600 max-w-2xl mx-auto mb-4">
                We've automatically included the essential analyses for complete relationship insights.
                You can optionally add spiritual analysis below.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-lg mx-auto">
                <p className="text-sm text-blue-800">
                  {(analysisStatuses.astrology === 'running' || analysisStatuses.numerology === 'running') ? (
                    <>🔄 <strong>AI Analysis in Progress:</strong> Astrology & Numerology are being processed<br/>
                    🎯 <strong>Optional:</strong> Select additional analyses below while you wait</>
                  ) : (analysisStatuses.astrology === 'completed' && analysisStatuses.numerology === 'completed') ? (
                    <>✅ <strong>Completed:</strong> Astrology & Numerology analyses are ready!<br/>
                    🎯 <strong>Optional:</strong> Select additional analyses below to enhance your profile</>
                  ) : (
                    <>⏳ <strong>Auto-Starting:</strong> Astrology & Numerology will begin automatically<br/>
                    🎯 <strong>Optional:</strong> Select additional analyses below</>
                  )}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {getAnalysisOptions().map((option) => (
                <div
                  key={option.id}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    !option.isOptional
                      ? analysisStatuses[option.id] === 'running'
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                        : analysisStatuses[option.id] === 'completed'
                        ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
                        : analysisStatuses[option.id] === 'failed'
                        ? 'border-red-500 bg-red-50 ring-2 ring-red-200'
                        : 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                      : selectedAnalyses.includes(option.id)
                      ? 'border-teal-500 bg-teal-50 cursor-pointer'
                      : 'border-gray-200 bg-white hover:border-gray-300 cursor-pointer'
                  }`}
                  onClick={() => option.isOptional && handleAnalysisToggle(option.id)}
                >
                  <div className="flex items-start gap-4">
                    <div className={`mt-1 ${
                      !option.isOptional && analysisStatuses[option.id] === 'running'
                        ? 'text-blue-600'
                        : !option.isOptional && analysisStatuses[option.id] === 'completed'
                        ? 'text-green-600'
                        : !option.isOptional && analysisStatuses[option.id] === 'failed'
                        ? 'text-red-600'
                        : 'text-teal-600'
                    }`}>
                      {!option.isOptional && analysisStatuses[option.id] === 'running' ? (
                        <Loader className="h-6 w-6 animate-spin" />
                      ) : (
                        option.icon
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {option.title}
                        </h3>
                        {!option.isOptional && (
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            analysisStatuses[option.id] === 'running'
                              ? 'bg-blue-100 text-blue-800'
                              : analysisStatuses[option.id] === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : analysisStatuses[option.id] === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {analysisStatuses[option.id] === 'running'
                              ? 'AI Processing...'
                              : analysisStatuses[option.id] === 'completed'
                              ? 'Completed ✓'
                              : analysisStatuses[option.id] === 'failed'
                              ? 'Failed ✗'
                              : 'Auto-Starting...'}
                          </span>
                        )}
                        {selectedAnalyses.includes(option.id) && (
                          <CheckCircle className="h-5 w-5 text-teal-600" />
                        )}
                        {!option.isOptional && analysisStatuses[option.id] === 'completed' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewResults(option.id);
                            }}
                            className="ml-2 px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded-full transition-colors"
                          >
                            View Results
                          </button>
                        )}
                        {!option.isOptional && analysisStatuses[option.id] === 'failed' && (option.id === 'astrology' || option.id === 'numerology') && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              retryAnalysis(option.id as 'astrology' | 'numerology');
                            }}
                            className="ml-2 px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-full transition-colors flex items-center gap-1"
                          >
                            🔄 Retry
                          </button>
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
                    <div className={`mt-4 p-3 rounded-lg border ${
                      analysisStatuses[option.id] === 'running'
                        ? 'bg-blue-50 border-blue-200'
                        : analysisStatuses[option.id] === 'completed'
                        ? 'bg-green-50 border-green-200'
                        : analysisStatuses[option.id] === 'failed'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-amber-50 border-amber-200'
                    }`}>
                      <p className={`text-xs ${
                        analysisStatuses[option.id] === 'running'
                          ? 'text-blue-700'
                          : analysisStatuses[option.id] === 'completed'
                          ? 'text-green-700'
                          : analysisStatuses[option.id] === 'failed'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}>
                        {analysisStatuses[option.id] === 'running'
                          ? 'AI is processing your birth details to generate personalized insights...'
                          : analysisStatuses[option.id] === 'completed'
                          ? 'Analysis complete! Results will be available on your dashboard.'
                          : analysisStatuses[option.id] === 'failed'
                          ? `Analysis failed: ${analysisErrors[option.id] || 'Please try again using the retry button above.'}`
                          : 'This analysis will start automatically once you provide your birth details.'
                        }
                      </p>
                    </div>
                  )}
                  {option.isOptional && !selectedAnalyses.includes(option.id) && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-xs text-gray-600">
                        🌟 <strong>Recommended:</strong> Add this analysis for a more complete spiritual profile and better compatibility matching.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center space-y-4">
              {(analysisStatuses.astrology === 'running' || analysisStatuses.numerology === 'running') && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-lg mx-auto">
                  <p className="text-sm text-amber-800">
                    ⏳ <strong>AI Analysis in Progress...</strong><br/>
                    Your background analyses are running. You can continue to select and start additional analyses while you wait.
                  </p>
                </div>
              )}

              <button
                onClick={handleStartAnalyses}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mx-auto"
              >
                {selectedAnalyses.length > 0
                  ? `Continue with ${selectedAnalyses.includes('personality') ? 'Personality Assessment' : selectedAnalyses.includes('palmistry') ? 'Palm Reading' : 'Selected Analysis'}`
                  : 'Skip to Dashboard (Recommended: Select Optional Analyses)'
                }
                <ArrowRight className="h-4 w-4" />
              </button>

              {selectedAnalyses.length === 0 && (
                <p className="text-sm text-gray-500 max-w-md mx-auto">
                  💡 <strong>Tip:</strong> Complete all analyses for the most comprehensive relationship insights and better matches!
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Results Modal */}
      <ResultsModal />
    </>
  );
};

export default UserOnboardingDashboard;