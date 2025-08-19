import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Heart, 
  Download, 
  CheckCircle, 
  Circle, 
  BarChart3,
  Users,
  Target,
  Clock,
  Star,
  Lightbulb,
  TrendingUp,
  Award,
  RefreshCw
} from 'lucide-react';

interface ValueCategory {
  name: string;
  icon: React.ComponentType<any>;
  values: string[];
  color: string;
}

interface ValueRating {
  value: string;
  importance: number;
  partnerImportance: number;
  notes: string;
}

const RelationshipValuesAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<'intro' | 'assessment' | 'partner' | 'results'>('intro');
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [valueRatings, setValueRatings] = useState<Record<string, ValueRating>>({});
  const [personalReflections, setPersonalReflections] = useState({
    topValue: '',
    dealBreaker: '',
    surprisingInsight: '',
    actionStep: ''
  });

  const valueCategories: ValueCategory[] = [
    {
      name: 'Communication & Connection',
      icon: Heart,
      color: 'bg-rose-50 border-rose-200 text-rose-700',
      values: [
        'Open and honest communication',
        'Quality time together daily',
        'Physical affection and touch',
        'Emotional vulnerability and sharing',
        'Active listening and understanding',
        'Regular check-ins about the relationship'
      ]
    },
    {
      name: 'Trust & Commitment',
      icon: CheckCircle,
      color: 'bg-green-50 border-green-200 text-green-700',
      values: [
        'Complete honesty and transparency',
        'Faithfulness and loyalty',
        'Keeping promises and commitments',
        'Supporting each other\'s goals',
        'Being reliable and dependable',
        'Standing united during challenges'
      ]
    },
    {
      name: 'Growth & Adventure',
      icon: TrendingUp,
      color: 'bg-blue-50 border-blue-200 text-blue-700',
      values: [
        'Continuous personal growth',
        'Trying new experiences together',
        'Encouraging each other\'s dreams',
        'Learning from mistakes together',
        'Embracing change and adaptation',
        'Building a better future together'
      ]
    },
    {
      name: 'Family & Life Balance',
      icon: Users,
      color: 'bg-purple-50 border-purple-200 text-purple-700',
      values: [
        'Creating a loving family environment',
        'Work-life balance priority',
        'Extended family relationships',
        'Shared parenting philosophy',
        'Community involvement',
        'Spiritual or religious practices'
      ]
    },
    {
      name: 'Financial & Practical',
      icon: Target,
      color: 'bg-amber-50 border-amber-200 text-amber-700',
      values: [
        'Financial security and planning',
        'Shared financial goals',
        'Generosity and giving',
        'Simple living and contentment',
        'Career and professional success',
        'Smart money management'
      ]
    },
    {
      name: 'Fun & Lifestyle',
      icon: Star,
      color: 'bg-indigo-50 border-indigo-200 text-indigo-700',
      values: [
        'Regular fun and playfulness',
        'Shared hobbies and interests',
        'Social connections and friendships',
        'Health and fitness together',
        'Creativity and self-expression',
        'Spontaneity and adventure'
      ]
    }
  ];

  const allValues = valueCategories.flatMap(category => category.values);

  const handleValueToggle = (value: string) => {
    setSelectedValues(prev => {
      if (prev.includes(value)) {
        return prev.filter(v => v !== value);
      } else if (prev.length < 10) {
        return [...prev, value];
      }
      return prev;
    });
  };

  const handleRatingChange = (value: string, field: keyof ValueRating, rating: number | string) => {
    setValueRatings(prev => ({
      ...prev,
      [value]: {
        ...prev[value],
        value: value,
        importance: field === 'importance' ? rating as number : prev[value]?.importance || 0,
        partnerImportance: field === 'partnerImportance' ? rating as number : prev[value]?.partnerImportance || 0,
        notes: field === 'notes' ? rating as string : prev[value]?.notes || ''
      }
    }));
  };

  const handleReflectionChange = (field: keyof typeof personalReflections, value: string) => {
    setPersonalReflections(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const calculateAlignment = () => {
    const ratings = Object.values(valueRatings);
    if (ratings.length === 0) return 0;
    
    const alignmentScores = ratings.map(rating => {
      const diff = Math.abs(rating.importance - rating.partnerImportance);
      return Math.max(0, 5 - diff) * 20; // Convert to percentage
    });
    
    return Math.round(alignmentScores.reduce((sum, score) => sum + score, 0) / alignmentScores.length);
  };

  const getTopValues = () => {
    return Object.values(valueRatings)
      .sort((a, b) => b.importance - a.importance)
      .slice(0, 3);
  };

  const getBiggestGaps = () => {
    return Object.values(valueRatings)
      .map(rating => ({
        ...rating,
        gap: Math.abs(rating.importance - rating.partnerImportance)
      }))
      .sort((a, b) => b.gap - a.gap)
      .slice(0, 3);
  };

  const downloadResults = () => {
    const results = {
      completedAt: new Date().toISOString(),
      selectedValues,
      valueRatings,
      personalReflections,
      alignment: calculateAlignment(),
      topValues: getTopValues(),
      biggestGaps: getBiggestGaps()
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relationship-values-assessment.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAssessment = () => {
    setCurrentStep('intro');
    setSelectedValues([]);
    setValueRatings({});
    setPersonalReflections({
      topValue: '',
      dealBreaker: '',
      surprisingInsight: '',
      actionStep: ''
    });
  };

  if (currentStep === 'intro') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4 py-4">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                Back to Resources
              </button>
              <div className="flex items-center space-x-2">
                <Download className="h-8 w-8 text-teal-600" />
                <span className="text-xl font-bold text-gray-900 dark:text-white">Interactive Worksheet</span>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
            {/* Introduction */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-rose-500 rounded-full flex items-center justify-center">
                  <Heart className="h-10 w-10 text-white" />
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Relationship Values Assessment
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Discover what matters most to you in relationships and identify potential areas of alignment 
                or discussion with your partner.
              </p>
            </div>

            {/* What You'll Discover */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-800">
                <Target className="h-8 w-8 text-teal-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Your Core Values</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Identify your top 10 relationship values from 36 research-based options
                </p>
              </div>
              <div className="text-center p-6 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-200 dark:border-rose-800">
                <BarChart3 className="h-8 w-8 text-rose-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Alignment Analysis</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Compare your values with your partner's and identify areas of alignment
                </p>
              </div>
              <div className="text-center p-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                <Lightbulb className="h-8 w-8 text-amber-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Action Plan</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get personalized suggestions for strengthening your values alignment
                </p>
              </div>
            </div>

            {/* Time Investment */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800 mb-8">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900 dark:text-blue-300">Time Investment</h3>
              </div>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-blue-800 dark:text-blue-300">Individual: 15-20 minutes</span>
                  <p className="text-blue-700 dark:text-blue-400">Complete your personal assessment</p>
                </div>
                <div>
                  <span className="font-medium text-blue-800 dark:text-blue-300">Partner: 15-20 minutes</span>
                  <p className="text-blue-700 dark:text-blue-400">Your partner completes separately</p>
                </div>
                <div>
                  <span className="font-medium text-blue-800 dark:text-blue-300">Together: 30-45 minutes</span>
                  <p className="text-blue-700 dark:text-blue-400">Discuss results and create action plan</p>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800 mb-8">
              <h3 className="font-semibold text-amber-900 dark:text-amber-300 mb-3">How This Works</h3>
              <div className="space-y-2 text-sm text-amber-800 dark:text-amber-300">
                <div className="flex items-start gap-2">
                  <span className="font-semibold">1.</span>
                  <span>Select your top 10 values from the comprehensive list below</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold">2.</span>
                  <span>Rate how important each value is to you (1-5 scale)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold">3.</span>
                  <span>Estimate how important you think each value is to your partner</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold">4.</span>
                  <span>Reflect on insights and create an action plan together</span>
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => setCurrentStep('assessment')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors duration-200 inline-flex items-center gap-2"
              >
                Begin Assessment
                <Target className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'assessment') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentStep('intro')}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-5 w-5" />
                  Back
                </button>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Values Selection</h1>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Step 1 of 3 • {selectedValues.length}/10 values selected
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="pb-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(selectedValues.length / 10) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Select Your Top 10 Relationship Values
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Choose the values that are most important to you in a romantic relationship. 
              Think about what you need to feel fulfilled and connected.
            </p>
          </div>

          {/* Value Categories */}
          <div className="space-y-8">
            {valueCategories.map((category) => {
              const IconComponent = category.icon;
              return (
                <div key={category.name} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className={`flex items-center gap-3 mb-6 p-4 rounded-xl ${category.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${category.color.replace('text-', 'bg-').replace('50', '100')} ${category.color.replace('border-', 'border-2 border-')}`}>
                      <IconComponent className={`h-5 w-5 ${category.color.split(' ')[2]}`} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{category.name}</h3>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {category.values.map((value) => {
                      const isSelected = selectedValues.includes(value);
                      const canSelect = isSelected || selectedValues.length < 10;
                      
                      return (
                        <button
                          key={value}
                          onClick={() => canSelect && handleValueToggle(value)}
                          disabled={!canSelect}
                          className={`p-4 text-left border-2 rounded-lg transition-all duration-200 ${
                            isSelected
                              ? 'border-teal-300 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300'
                              : canSelect
                              ? 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300'
                              : 'border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {isSelected ? (
                              <CheckCircle className="h-5 w-5 text-teal-600 flex-shrink-0" />
                            ) : (
                              <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                            )}
                            <span className="text-sm font-medium">{value}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Continue Button */}
          <div className="text-center mt-8">
            <button
              onClick={() => setCurrentStep('partner')}
              disabled={selectedValues.length !== 10}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors duration-200 inline-flex items-center gap-2"
            >
              Continue to Rating
              <Target className="h-5 w-5" />
            </button>
            {selectedValues.length !== 10 && (
              <p className="text-sm text-gray-500 mt-2">
                Please select exactly 10 values to continue
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'partner') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentStep('assessment')}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-5 w-5" />
                  Back
                </button>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Rate Your Values</h1>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Step 2 of 3 • Rate importance levels
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Rate Your Selected Values
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                For each of your selected values, rate how important it is to you, and guess how 
                important you think it is to your partner.
              </p>
            </div>

            <div className="space-y-6">
              {selectedValues.map((value, index) => (
                <div key={value} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    {index + 1}. {value}
                  </h3>

                  <div className="grid md:grid-cols-2 gap-6 mb-4">
                    {/* Your Importance */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        How important is this to YOU? (1 = Not important, 5 = Extremely important)
                      </label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => handleRatingChange(value, 'importance', rating)}
                            className={`w-12 h-12 rounded-lg border-2 font-semibold transition-all duration-200 ${
                              valueRatings[value]?.importance === rating
                                ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                                : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
                            }`}
                          >
                            {rating}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Partner's Importance (Guess) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        How important do you think this is to YOUR PARTNER?
                      </label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => handleRatingChange(value, 'partnerImportance', rating)}
                            className={`w-12 h-12 rounded-lg border-2 font-semibold transition-all duration-200 ${
                              valueRatings[value]?.partnerImportance === rating
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-600'
                                : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
                            }`}
                          >
                            {rating}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Personal notes about this value (optional)
                    </label>
                    <textarea
                      value={valueRatings[value]?.notes || ''}
                      onChange={(e) => handleRatingChange(value, 'notes', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                      rows={2}
                      placeholder="Why is this important to you? How do you express/live this value?"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-8">
              <button
                onClick={() => setCurrentStep('results')}
                disabled={Object.keys(valueRatings).length !== selectedValues.length || 
                         !Object.values(valueRatings).every(r => r.importance > 0 && r.partnerImportance > 0)}
                className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors duration-200 inline-flex items-center gap-2"
              >
                View Results
                <BarChart3 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'results') {
    const alignment = calculateAlignment();
    const topValues = getTopValues();
    const biggestGaps = getBiggestGaps();

    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Your Values Assessment Results</h1>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={downloadResults}
                  className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Save Results
                </button>
                <button
                  onClick={resetAssessment}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                  Start Over
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Overall Alignment Score */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <div className={`w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-6 ${
                alignment >= 80 ? 'bg-green-100 dark:bg-green-900/20' :
                alignment >= 60 ? 'bg-amber-100 dark:bg-amber-900/20' :
                'bg-red-100 dark:bg-red-900/20'
              }`}>
                <div className="text-center">
                  <div className={`text-3xl font-bold ${
                    alignment >= 80 ? 'text-green-600' :
                    alignment >= 60 ? 'text-amber-600' :
                    'text-red-600'
                  }`}>
                    {alignment}%
                  </div>
                  <div className="text-xs text-gray-500">Alignment</div>
                </div>
              </div>

              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Values Alignment Score
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                {alignment >= 80 ? 
                  'Excellent alignment! You and your partner likely share very similar relationship priorities.' :
                  alignment >= 60 ?
                  'Good alignment with some areas for discussion. Focus on understanding each other\'s perspectives.' :
                  'Significant differences in priorities. This is valuable information for deepening understanding.'}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Top Shared Values */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Award className="h-6 w-6 text-green-600" />
                Your Top Values
              </h3>
              <div className="space-y-4">
                {topValues.map((rating, index) => (
                  <div key={rating.value} className="flex items-center gap-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-green-700 dark:text-green-400">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">{rating.value}</h4>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          You: <span className="font-semibold">{rating.importance}/5</span>
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Partner (guess): <span className="font-semibold">{rating.partnerImportance}/5</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Biggest Gaps */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Target className="h-6 w-6 text-amber-600" />
                Areas for Discussion
              </h3>
              <div className="space-y-4">
                {biggestGaps.map((rating, index) => (
                  <div key={rating.value} className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">{rating.value}</h4>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex gap-4">
                        <span className="text-gray-600 dark:text-gray-400">
                          You: <span className="font-semibold">{rating.importance}/5</span>
                        </span>
                        <span className="text-gray-600 dark:text-gray-400">
                          Partner (guess): <span className="font-semibold">{rating.partnerImportance}/5</span>
                        </span>
                      </div>
                      <span className={`font-semibold ${
                        rating.gap >= 3 ? 'text-red-600' :
                        rating.gap >= 2 ? 'text-amber-600' :
                        'text-yellow-600'
                      }`}>
                        {rating.gap} point gap
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Personal Reflection */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Lightbulb className="h-6 w-6 text-blue-600" />
              Personal Reflection
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  What surprised you most about your top values?
                </label>
                <textarea
                  value={personalReflections.surprisingInsight}
                  onChange={(e) => handleReflectionChange('surprisingInsight', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                  rows={3}
                  placeholder="Reflect on what you discovered about yourself..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Which value would be hardest for you to compromise on?
                </label>
                <textarea
                  value={personalReflections.dealBreaker}
                  onChange={(e) => handleReflectionChange('dealBreaker', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                  rows={3}
                  placeholder="Think about your non-negotiable values..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Which value is most important to you overall?
                </label>
                <textarea
                  value={personalReflections.topValue}
                  onChange={(e) => handleReflectionChange('topValue', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                  rows={3}
                  placeholder="Describe why this value matters most to you..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  One action step to better live this value in your relationship:
                </label>
                <textarea
                  value={personalReflections.actionStep}
                  onChange={(e) => handleReflectionChange('actionStep', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                  rows={3}
                  placeholder="What specific action will you take this week?"
                />
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Next Steps for Your Relationship
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">This Week:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Share your results with your partner
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Have your partner complete the same assessment
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Schedule 30 minutes to discuss your results together
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Implement your personal action step
                    </span>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">Discussion Questions:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      "Which of my top values surprised you?"
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      "How can we better honor each other's top values?"
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      "Where do we see the biggest gaps? How can we bridge them?"
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      "What's one value we both want to grow in together?"
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors inline-flex items-center gap-2"
              >
                Get Professional Assessment
                <Target className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Detailed Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Complete Values Breakdown
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 text-sm font-semibold text-gray-900 dark:text-white">Value</th>
                    <th className="text-center py-3 text-sm font-semibold text-gray-900 dark:text-white">Your Rating</th>
                    <th className="text-center py-3 text-sm font-semibold text-gray-900 dark:text-white">Partner (Guess)</th>
                    <th className="text-center py-3 text-sm font-semibold text-gray-900 dark:text-white">Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(valueRatings).map((rating, index) => {
                    const gap = Math.abs(rating.importance - rating.partnerImportance);
                    return (
                      <tr key={rating.value} className="border-b border-gray-100 dark:border-gray-700">
                        <td className="py-3 text-sm text-gray-900 dark:text-white">{rating.value}</td>
                        <td className="text-center py-3">
                          <span className="inline-flex items-center justify-center w-8 h-8 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 rounded-full text-sm font-semibold">
                            {rating.importance}
                          </span>
                        </td>
                        <td className="text-center py-3">
                          <span className="inline-flex items-center justify-center w-8 h-8 bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 rounded-full text-sm font-semibold">
                            {rating.partnerImportance}
                          </span>
                        </td>
                        <td className="text-center py-3">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
                            gap === 0 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                            gap <= 1 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                            gap <= 2 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                            'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                          }`}>
                            {gap}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Planning */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Your Values Action Plan
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">Strengths to Celebrate:</h4>
                <div className="space-y-2">
                  {Object.values(valueRatings)
                    .filter(r => Math.abs(r.importance - r.partnerImportance) <= 1)
                    .slice(0, 3)
                    .map((rating, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                        <span className="text-sm text-green-800 dark:text-green-300">{rating.value}</span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">Growth Opportunities:</h4>
                <div className="space-y-2">
                  {getBiggestGaps().slice(0, 3).map((rating, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <Target className="h-4 w-4 text-amber-600 flex-shrink-0" />
                      <span className="text-sm text-amber-800 dark:text-amber-300">{rating.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Recommended Next Step</h4>
              <p className="text-sm text-blue-800 dark:text-blue-300">
                {alignment >= 80 ? 
                  'Your values are well-aligned! Focus on deepening how you live these shared values together.' :
                  alignment >= 60 ?
                  'Schedule a values discussion to understand the gaps and find compromise solutions.' :
                  'Consider professional relationship coaching to help navigate your different value priorities.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default RelationshipValuesAssessment;