import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Hand, 
  Star, 
  Hash, 
  PenTool, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Upload, 
  Calendar, 
  MapPin, 
  Clock,
  Shield,
  Heart,
  Loader,
  AlertTriangle,
  Target
} from 'lucide-react';
import * as database from '../../lib/database';

const SpiritualDataCollection: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const coupleId = searchParams.get('couple') || '';
  const partnerLabel = (searchParams.get('label') as 'A' | 'B') || 'A';

  const [currentStep, setCurrentStep] = useState(1);
  const [consents, setConsents] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Spiritual data states
  const [palmistryData, setPalmistryData] = useState({
    dominantHand: '',
    leftPalmImage: null as File | null,
    rightPalmImage: null as File | null,
    notes: ''
  });
  
  const [astrologyData, setAstrologyData] = useState({
    birthDate: '',
    birthTime: '',
    birthPlace: '',
    timeZone: ''
  });
  
  const [numerologyData, setNumerologyData] = useState({
    fullBirthName: '',
    birthDate: '',
    calculatedNumbers: null as any
  });
  
  const [handwritingData, setHandwritingData] = useState({
    sample1: '',
    sample2: '',
    sample3: ''
  });

  useEffect(() => {
    if (user && coupleId) {
      loadConsents();
    }
  }, [user, coupleId]);

  const loadConsents = async () => {
    if (!user || !coupleId) return;
    
    try {
      const consentsData = await database.getConsents(coupleId, user.id);
      setConsents(consentsData);
      
      // Skip to assessment if no spiritual insights are enabled
      if (!consentsData || (!consentsData.allow_palmistry && !consentsData.allow_astrology && 
          !consentsData.allow_numerology && !consentsData.allow_handwriting)) {
        navigate(`/assessment?couple=${coupleId}&label=${partnerLabel}`);
      }
    } catch (error) {
      console.error('Failed to load consents:', error);
    }
  };

  const handlePalmistrySubmit = async () => {
    if (!user || !coupleId) return;
    
    try {
      setIsLoading(true);
      
      // In a real implementation, you'd upload images to storage first
      await database.savePalmistrySubmission(coupleId, user.id, {
        dominantHand: palmistryData.dominantHand,
        leftPalmPath: palmistryData.leftPalmImage ? 'left-palm-uploaded.jpg' : undefined,
        rightPalmPath: palmistryData.rightPalmImage ? 'right-palm-uploaded.jpg' : undefined,
        notes: palmistryData.notes
      });
      
      nextStep();
    } catch (error: any) {
      setError('Failed to save palmistry data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAstrologySubmit = async () => {
    if (!user || !coupleId) return;
    
    try {
      setIsLoading(true);
      
      // Calculate timezone offset (simplified - in production, use proper timezone library)
      const timezoneOffset = new Date().getTimezoneOffset();
      
      await database.saveAstrologyData(coupleId, user.id, {
        dob: astrologyData.birthDate,
        tob: astrologyData.birthTime,
        pob: astrologyData.birthPlace,
        tzOffset: timezoneOffset
      });
      
      nextStep();
    } catch (error: any) {
      setError('Failed to save astrology data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNumerologySubmit = async () => {
    if (!user || !coupleId) return;
    
    try {
      setIsLoading(true);
      
      // Calculate basic numerology numbers
      const lifePath = calculateLifePath(numerologyData.birthDate);
      const expression = calculateExpression(numerologyData.fullBirthName);
      const soulUrge = calculateSoulUrge(numerologyData.fullBirthName);
      
      await database.saveNumerologyProfile(coupleId, user.id, {
        dob: numerologyData.birthDate,
        lifePath,
        expression,
        soulUrge,
        summary: generateNumerologySummary(lifePath, expression, soulUrge)
      });
      
      nextStep();
    } catch (error: any) {
      setError('Failed to save numerology data: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateLifePath = (birthDate: string): number => {
    const digits = birthDate.replace(/[^\d]/g, '').split('').map(Number);
    let sum = digits.reduce((acc, digit) => acc + digit, 0);
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const calculateExpression = (name: string): number => {
    const letterValues: { [key: string]: number } = {
      A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
      J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
      S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8
    };
    
    let sum = 0;
    for (let char of name.toUpperCase().replace(/[^A-Z]/g, '')) {
      sum += letterValues[char] || 0;
    }
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const calculateSoulUrge = (name: string): number => {
    const vowelValues: { [key: string]: number } = {
      A: 1, E: 5, I: 9, O: 6, U: 3, Y: 7
    };
    
    let sum = 0;
    for (let char of name.toUpperCase().replace(/[^A-Z]/g, '')) {
      if (vowelValues[char]) {
        sum += vowelValues[char];
      }
    }
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const generateNumerologySummary = (lifePath: number, expression: number, soulUrge: number): string => {
    return `Life Path ${lifePath}, Expression ${expression}, Soul Urge ${soulUrge} combination suggests a personality that balances life purpose with natural talents and inner desires.`;
  };

  const nextStep = () => {
    const enabledInsights = getEnabledInsights();
    const currentIndex = enabledInsights.findIndex(step => step.step === currentStep);
    
    if (currentIndex < enabledInsights.length - 1) {
      setCurrentStep(enabledInsights[currentIndex + 1].step);
    } else {
      // All spiritual insights complete, proceed to assessment
      navigate(`/assessment?couple=${coupleId}&label=${partnerLabel}`);
    }
  };

  const prevStep = () => {
    const enabledInsights = getEnabledInsights();
    const currentIndex = enabledInsights.findIndex(step => step.step === currentStep);
    
    if (currentIndex > 0) {
      setCurrentStep(enabledInsights[currentIndex - 1].step);
    }
  };

  const getEnabledInsights = () => {
    if (!consents) return [];
    
    const insights = [];
    if (consents.allow_palmistry) insights.push({ step: 1, name: 'Palmistry' });
    if (consents.allow_astrology) insights.push({ step: 2, name: 'Astrology' });
    if (consents.allow_numerology) insights.push({ step: 3, name: 'Numerology' });
    if (consents.allow_handwriting) insights.push({ step: 4, name: 'Handwriting' });
    
    return insights;
  };

  const handleImageUpload = (file: File, hand: 'left' | 'right') => {
    if (hand === 'left') {
      setPalmistryData(prev => ({ ...prev, leftPalmImage: file }));
    } else {
      setPalmistryData(prev => ({ ...prev, rightPalmImage: file }));
    }
  };

  if (!consents) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  const enabledInsights = getEnabledInsights();
  const currentStepData = enabledInsights.find(step => step.step === currentStep);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center">
                <Star className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Spiritual Insights Collection
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Partner {partnerLabel} - Complete your spiritual insights for deeper relationship understanding
            </p>
            
            {enabledInsights.length > 0 && (
              <div className="mt-4 flex justify-center">
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg px-4 py-2">
                  <span className="text-sm text-purple-800 dark:text-purple-300">
                    Step {enabledInsights.findIndex(s => s.step === currentStep) + 1} of {enabledInsights.length}: {currentStepData?.name}
                  </span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Palmistry Collection */}
          {currentStep === 1 && consents.allow_palmistry && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <Hand className="h-16 w-16 text-amber-600 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Palmistry Analysis
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Upload clear photos of your palms for personality and compatibility insights
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Which is your dominant hand?
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {['left', 'right'].map((hand) => (
                      <button
                        key={hand}
                        onClick={() => setPalmistryData(prev => ({ ...prev, dominantHand: hand }))}
                        className={`p-4 border-2 rounded-lg transition-colors ${
                          palmistryData.dominantHand === hand
                            ? 'border-amber-600 bg-amber-50 dark:bg-amber-900/20 text-amber-600'
                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                        }`}
                      >
                        <Hand className={`h-8 w-8 mx-auto mb-2 ${hand === 'left' ? 'scale-x-[-1]' : ''}`} />
                        <span className="font-medium capitalize">{hand} Hand</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Left Palm Photo
                    </label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-amber-400 transition-colors">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'left')}
                        className="hidden"
                        id="left-palm"
                      />
                      <label htmlFor="left-palm" className="cursor-pointer">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {palmistryData.leftPalmImage ? palmistryData.leftPalmImage.name : 'Click to upload left palm'}
                        </span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Right Palm Photo
                    </label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-amber-400 transition-colors">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], 'right')}
                        className="hidden"
                        id="right-palm"
                      />
                      <label htmlFor="right-palm" className="cursor-pointer">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {palmistryData.rightPalmImage ? palmistryData.rightPalmImage.name : 'Click to upload right palm'}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    value={palmistryData.notes}
                    onChange={(e) => setPalmistryData(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 dark:bg-gray-700 dark:text-white"
                    rows={3}
                    placeholder="Any specific questions about your palms or additional context..."
                  />
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={() => navigate(`/consents?couple=${coupleId}&label=${partnerLabel}`)}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Consents
                  </button>
                  <button
                    onClick={handlePalmistrySubmit}
                    disabled={!palmistryData.dominantHand || isLoading}
                    className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Astrology Collection */}
          {currentStep === 2 && consents.allow_astrology && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <Star className="h-16 w-16 text-purple-600 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Vedic Astrology Analysis
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Provide your birth details for compatibility and timing insights
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Birth Date
                  </label>
                  <input
                    type="date"
                    value={astrologyData.birthDate}
                    onChange={(e) => setAstrologyData(prev => ({ ...prev, birthDate: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Birth Time (as precise as possible)
                  </label>
                  <input
                    type="time"
                    value={astrologyData.birthTime}
                    onChange={(e) => setAstrologyData(prev => ({ ...prev, birthTime: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                    required
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Check your birth certificate for accuracy. Time affects your rising sign and house positions.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Birth Place (City, Country)
                  </label>
                  <input
                    type="text"
                    value={astrologyData.birthPlace}
                    onChange={(e) => setAstrologyData(prev => ({ ...prev, birthPlace: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                    placeholder="e.g., Sydney, Australia"
                    required
                  />
                </div>

                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-900 dark:text-purple-300">Privacy Note</span>
                  </div>
                  <p className="text-xs text-purple-800 dark:text-purple-200">
                    Your birth information is used only for astrological calculations and is stored securely. 
                    You control whether these insights are shared with your partner.
                  </p>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    onClick={handleAstrologySubmit}
                    disabled={!astrologyData.birthDate || !astrologyData.birthTime || !astrologyData.birthPlace || isLoading}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Numerology Collection */}
          {currentStep === 3 && consents.allow_numerology && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <Hash className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Numerology Analysis
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Your birth date and name reveal powerful insights about your relationship patterns
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Full Birth Name (as it appears on birth certificate)
                  </label>
                  <input
                    type="text"
                    value={numerologyData.fullBirthName}
                    onChange={(e) => setNumerologyData(prev => ({ ...prev, fullBirthName: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="Your complete birth name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Birth Date
                  </label>
                  <input
                    type="date"
                    value={numerologyData.birthDate}
                    onChange={(e) => setNumerologyData(prev => ({ ...prev, birthDate: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    required
                  />
                </div>

                {numerologyData.fullBirthName && numerologyData.birthDate && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                    <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-4">Your Core Numbers Preview</h3>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-xl font-bold text-blue-600">{calculateLifePath(numerologyData.birthDate)}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Life Path</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-xl font-bold text-purple-600">{calculateExpression(numerologyData.fullBirthName)}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Expression</div>
                      </div>
                      <div className="bg-white dark:bg-gray-800 rounded-lg p-3">
                        <div className="text-xl font-bold text-rose-600">{calculateSoulUrge(numerologyData.fullBirthName)}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Soul Urge</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between">
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    onClick={handleNumerologySubmit}
                    disabled={!numerologyData.fullBirthName || !numerologyData.birthDate || isLoading}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Calculating...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Handwriting Collection */}
          {currentStep === 4 && consents.allow_handwriting && (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <PenTool className="h-16 w-16 text-indigo-600 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                  Handwriting Analysis
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Write the provided prompts in your natural handwriting style for personality analysis
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Sample 1: Describe your ideal relationship
                  </label>
                  <textarea
                    value={handwritingData.sample1}
                    onChange={(e) => setHandwritingData(prev => ({ ...prev, sample1: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    rows={4}
                    placeholder="Write naturally about what your ideal relationship looks like..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Sample 2: How do you handle disagreements?
                  </label>
                  <textarea
                    value={handwritingData.sample2}
                    onChange={(e) => setHandwritingData(prev => ({ ...prev, sample2: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    rows={4}
                    placeholder="Describe your natural approach to handling relationship conflicts..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Sample 3: What do you value most in relationships?
                  </label>
                  <textarea
                    value={handwritingData.sample3}
                    onChange={(e) => setHandwritingData(prev => ({ ...prev, sample3: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    rows={4}
                    placeholder="Write about what matters most to you in a loving relationship..."
                    required
                  />
                </div>

                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-center gap-2 mb-2">
                    <PenTool className="h-4 w-4 text-indigo-600" />
                    <span className="text-sm font-medium text-indigo-900 dark:text-indigo-300">Handwriting Tips</span>
                  </div>
                  <ul className="text-xs text-indigo-800 dark:text-indigo-200 space-y-1">
                    <li>• Write naturally - don't try to make it perfect</li>
                    <li>• Use your normal writing style and speed</li>
                    <li>• Write as you would in your journal or personal notes</li>
                    <li>• The content and your natural writing reveal personality patterns</li>
                  </ul>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={prevStep}
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    onClick={() => {
                      // Save handwriting data (simplified for demo)
                      nextStep();
                    }}
                    disabled={!handwritingData.sample1 || !handwritingData.sample2 || !handwritingData.sample3 || isLoading}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        Continue to Assessment
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* No spiritual insights enabled */}
          {enabledInsights.length === 0 && (
            <div className="text-center py-12">
              <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Spiritual Insights Selected</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                You can proceed directly to the relationship assessment, or go back to enable spiritual insights.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate(`/consents?couple=${coupleId}&label=${partnerLabel}`)}
                  className="border-2 border-gray-300 hover:border-purple-600 text-gray-700 hover:text-purple-600 px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Enable Spiritual Insights
                </button>
                <button
                  onClick={() => navigate(`/assessment?couple=${coupleId}&label=${partnerLabel}`)}
                  className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Continue to Assessment
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpiritualDataCollection;