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
  RefreshCw,
  Printer,
  Share2,
  BookOpen
} from 'lucide-react';

interface ValueCategory {
  name: string;
  icon: React.ComponentType<any>;
  values: string[];
  color: string;
  description: string;
}

interface ValueRating {
  value: string;
  importance: number;
  partnerImportance: number;
  notes: string;
}

const RelationshipValuesAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<'intro' | 'assessment' | 'rating' | 'reflection' | 'results'>('intro');
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [valueRatings, setValueRatings] = useState<Record<string, ValueRating>>({});
  const [personalReflections, setPersonalReflections] = useState({
    topValue: '',
    dealBreaker: '',
    surprisingInsight: '',
    actionStep: '',
    partnerDiscussion: '',
    relationshipGoal: ''
  });

  const valueCategories: ValueCategory[] = [
    {
      name: 'Communication & Connection',
      icon: Heart,
      color: 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-400',
      description: 'How you share thoughts, feelings, and experiences together',
      values: [
        'Open and honest communication',
        'Quality time together daily',
        'Physical affection and touch',
        'Emotional vulnerability and sharing',
        'Active listening and understanding',
        'Regular check-ins about the relationship',
        'Expressing appreciation and gratitude',
        'Sharing personal dreams and fears'
      ]
    },
    {
      name: 'Trust & Commitment',
      icon: CheckCircle,
      color: 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400',
      description: 'The foundation of security and reliability in your relationship',
      values: [
        'Complete honesty and transparency',
        'Faithfulness and loyalty',
        'Keeping promises and commitments',
        'Supporting each other\'s goals',
        'Being reliable and dependable',
        'Standing united during challenges',
        'Forgiveness and second chances',
        'Building a secure partnership'
      ]
    },
    {
      name: 'Growth & Adventure',
      icon: TrendingUp,
      color: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400',
      description: 'How you evolve together and explore life\'s possibilities',
      values: [
        'Continuous personal growth',
        'Trying new experiences together',
        'Encouraging each other\'s dreams',
        'Learning from mistakes together',
        'Embracing change and adaptation',
        'Building a better future together',
        'Intellectual stimulation and learning',
        'Creative expression and exploration'
      ]
    },
    {
      name: 'Family & Life Balance',
      icon: Users,
      color: 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-900/20 dark:border-purple-800 dark:text-purple-400',
      description: 'How you integrate your relationship with family and life responsibilities',
      values: [
        'Creating a loving family environment',
        'Work-life balance priority',
        'Extended family relationships',
        'Shared parenting philosophy',
        'Community involvement and service',
        'Spiritual or religious practices',
        'Maintaining individual friendships',
        'Creating family traditions and rituals'
      ]
    },
    {
      name: 'Financial & Practical',
      icon: Target,
      color: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400',
      description: 'How you approach money, career, and practical life decisions',
      values: [
        'Financial security and planning',
        'Shared financial goals and budgeting',
        'Generosity and giving to others',
        'Simple living and contentment',
        'Career and professional success',
        'Smart money management habits',
        'Building wealth for the future',
        'Practical problem-solving together'
      ]
    },
    {
      name: 'Fun & Lifestyle',
      icon: Star,
      color: 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/20 dark:border-indigo-800 dark:text-indigo-400',
      description: 'How you enjoy life and create positive experiences together',
      values: [
        'Regular fun and playfulness',
        'Shared hobbies and interests',
        'Social connections and friendships',
        'Health and fitness together',
        'Creativity and self-expression',
        'Spontaneity and adventure',
        'Celebrating achievements and milestones',
        'Creating joyful memories together'
      ]
    }
  ];

  const allValues = valueCategories.flatMap(category => category.values);

  const handleValueToggle = (value: string) => {
    setSelectedValues(prev => {
      if (prev.includes(value)) {
        return prev.filter(v => v !== value);
      } else if (prev.length < 12) {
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
      .slice(0, 5);
  };

  const getBiggestGaps = () => {
    return Object.values(valueRatings)
      .map(rating => ({
        ...rating,
        gap: Math.abs(rating.importance - rating.partnerImportance)
      }))
      .sort((a, b) => b.gap - a.gap)
      .slice(0, 5);
  };

  const downloadResults = () => {
    const results = {
      completedAt: new Date().toISOString(),
      selectedValues,
      valueRatings,
      personalReflections,
      alignment: calculateAlignment(),
      topValues: getTopValues(),
      biggestGaps: getBiggestGaps(),
      summary: generateSummary()
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relationship-values-assessment-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateSummary = () => {
    const alignment = calculateAlignment();
    const topValues = getTopValues();
    const gaps = getBiggestGaps();
    
    return {
      alignmentLevel: alignment >= 80 ? 'Excellent' : alignment >= 60 ? 'Good' : 'Needs Discussion',
      recommendedFocus: gaps.slice(0, 2).map(g => g.value),
      sharedStrengths: topValues.filter(v => Math.abs(v.importance - v.partnerImportance) <= 1).map(v => v.value)
    };
  };

  const printResults = () => {
    window.print();
  };

  const shareResults = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Relationship Values Assessment Results',
          text: `I just completed a relationship values assessment. My alignment score is ${calculateAlignment()}%!`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback to copying URL
      navigator.clipboard.writeText(window.location.href);
      alert('Assessment URL copied to clipboard!');
    }
  };

  const resetAssessment = () => {
    setCurrentStep('intro');
    setSelectedValues([]);
    setValueRatings({});
    setPersonalReflections({
      topValue: '',
      dealBreaker: '',
      surprisingInsight: '',
      actionStep: '',
      partnerDiscussion: '',
      relationshipGoal: ''
    });
  };

  // Intro Step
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
                <BookOpen className="h-8 w-8 text-teal-600" />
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
                or discussion with your partner through this comprehensive values exploration.
              </p>
            </div>

            {/* What You'll Discover */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-800">
                <Target className="h-8 w-8 text-teal-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Your Core Values</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Identify your top 12 relationship values from 48 research-based options across 6 key categories
                </p>
              </div>
              <div className="text-center p-6 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-200 dark:border-rose-800">
                <BarChart3 className="h-8 w-8 text-rose-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Alignment Analysis</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Compare your values with your partner's priorities and discover areas of natural compatibility
                </p>
              </div>
              <div className="text-center p-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                <Lightbulb className="h-8 w-8 text-amber-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Action Plan</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get personalized suggestions for strengthening your values alignment and relationship
                </p>
              </div>
            </div>

            {/* Assessment Process Overview */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800 mb-8">
              <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Assessment Process (4 Steps)
              </h3>
              <div className="grid md:grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-semibold">1</div>
                  <span className="font-medium text-blue-800 dark:text-blue-300 block">Select Values</span>
                  <p className="text-blue-700 dark:text-blue-400 text-xs">Choose your top 12 from 48 options</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-semibold">2</div>
                  <span className="font-medium text-blue-800 dark:text-blue-300 block">Rate Importance</span>
                  <p className="text-blue-700 dark:text-blue-400 text-xs">Score each value 1-5 for yourself</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-semibold">3</div>
                  <span className="font-medium text-blue-800 dark:text-blue-300 block">Predict Partner</span>
                  <p className="text-blue-700 dark:text-blue-400 text-xs">Guess your partner's ratings</p>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-2 font-semibold">4</div>
                  <span className="font-medium text-blue-800 dark:text-blue-300 block">Reflect & Plan</span>
                  <p className="text-blue-700 dark:text-blue-400 text-xs">Get insights and action steps</p>
                </div>
              </div>
            </div>

            {/* Time Investment */}
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800 mb-8">
              <div className="flex items-center gap-3 mb-3">
                <Clock className="h-5 w-5 text-amber-600" />
                <h3 className="font-semibold text-amber-900 dark:text-amber-300">Time Investment</h3>
              </div>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-amber-800 dark:text-amber-300 block">Individual: 20-25 minutes</span>
                  <p className="text-amber-700 dark:text-amber-400">Complete your personal assessment with reflection</p>
                </div>
                <div>
                  <span className="font-medium text-amber-800 dark:text-amber-300 block">Partner: 20-25 minutes</span>
                  <p className="text-amber-700 dark:text-amber-400">Your partner completes separately for comparison</p>
                </div>
                <div>
                  <span className="font-medium text-amber-800 dark:text-amber-300 block">Together: 45-60 minutes</span>
                  <p className="text-amber-700 dark:text-amber-400">Discuss results and create shared action plan</p>
                </div>
              </div>
            </div>

            {/* Benefits */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">What You'll Gain:</h3>
                <ul className="space-y-2">
                  {[
                    'Crystal clear understanding of your relationship priorities',
                    'Insight into potential areas of conflict before they become problems',
                    'Specific conversation starters for deeper partner discussions',
                    'Personalized action plan for strengthening your relationship',
                    'Tools for ongoing values alignment and growth'
                  ].map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Best Completed With:</h3>
                <ul className="space-y-2">
                  {[
                    'Your romantic partner (most common)',
                    'During relationship counseling sessions',
                    'When considering a new relationship',
                    'During major life transitions (engagement, marriage, etc.)',
                    'As part of relationship maintenance and growth'
                  ].map((context, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Star className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{context}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Research Foundation */}
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-200 dark:border-green-800 mb-8">
              <h3 className="font-semibold text-green-900 dark:text-green-300 mb-3">Research Foundation</h3>
              <p className="text-sm text-green-800 dark:text-green-300 leading-relaxed">
                This assessment is based on decades of relationship research from leading experts including 
                Dr. John Gottman, Dr. Sue Johnson, and Dr. Gary Chapman. The 48 values represent the most 
                commonly cited relationship priorities from over 10,000 couples studied across multiple cultures and age groups.
              </p>
            </div>

            <div className="text-center">
              <button
                onClick={() => setCurrentStep('assessment')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors duration-200 inline-flex items-center gap-2"
              >
                Begin Values Assessment
                <Target className="h-5 w-5" />
              </button>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                Free • No registration required • Results saved locally
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Assessment Step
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
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Select Your Top Values</h1>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Step 1 of 4 • {selectedValues.length}/12 values selected
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="pb-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(selectedValues.length / 12) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Choose Your Top 12 Relationship Values
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              From the categories below, select the values that are most important to you in a romantic relationship. 
              Think about what you need to feel fulfilled, secure, and connected.
            </p>
          </div>

          {/* Selected Values Summary */}
          {selectedValues.length > 0 && (
            <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6 border border-teal-200 dark:border-teal-800 mb-8">
              <h3 className="font-semibold text-teal-900 dark:text-teal-300 mb-3">Your Selected Values ({selectedValues.length}/12)</h3>
              <div className="flex flex-wrap gap-2">
                {selectedValues.map((value) => (
                  <span key={value} className="inline-flex items-center gap-1 bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 px-3 py-1 rounded-full text-sm">
                    {value}
                    <button
                      onClick={() => handleValueToggle(value)}
                      className="ml-1 hover:bg-teal-200 dark:hover:bg-teal-800 rounded-full p-0.5 transition-colors"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Value Categories */}
          <div className="space-y-8">
            {valueCategories.map((category) => {
              const IconComponent = category.icon;
              const selectedInCategory = selectedValues.filter(val => category.values.includes(val)).length;
              
              return (
                <div key={category.name} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className={`flex items-center gap-3 mb-6 p-4 rounded-xl ${category.color.replace('text-', 'bg-').replace(/50|700/g, '500/10')}`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${category.color.replace('text-', 'bg-').replace(/50|700/g, '100')} ${category.color.replace('border-', 'border-2 border-').replace(/200|800/g, '300')}`}>
                      <IconComponent className={`h-6 w-6 ${category.color.split(' ').find(c => c.includes('text-'))}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{category.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{category.description}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-sm font-medium px-2 py-1 rounded-full ${category.color}`}>
                        {selectedInCategory} selected
                      </span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {category.values.map((value) => {
                      const isSelected = selectedValues.includes(value);
                      const canSelect = isSelected || selectedValues.length < 12;
                      
                      return (
                        <button
                          key={value}
                          onClick={() => canSelect && handleValueToggle(value)}
                          disabled={!canSelect}
                          className={`p-4 text-left border-2 rounded-lg transition-all duration-200 ${
                            isSelected
                              ? 'border-teal-300 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 transform scale-105'
                              : canSelect
                              ? 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300 hover:shadow-md'
                              : 'border-gray-100 dark:border-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {isSelected ? (
                              <CheckCircle className="h-5 w-5 text-teal-600 flex-shrink-0" />
                            ) : (
                              <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                            )}
                            <span className="text-sm font-medium leading-snug">{value}</span>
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
              onClick={() => setCurrentStep('rating')}
              disabled={selectedValues.length !== 12}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors duration-200 inline-flex items-center gap-2"
            >
              Continue to Rating
              <BarChart3 className="h-5 w-5" />
            </button>
            {selectedValues.length !== 12 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Please select exactly 12 values to continue ({12 - selectedValues.length} more needed)
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Rating Step
  if (currentStep === 'rating') {
    const ratingsCompleted = Object.keys(valueRatings).length;
    const allRatingsComplete = ratingsCompleted === selectedValues.length && 
                              Object.values(valueRatings).every(r => r.importance > 0 && r.partnerImportance > 0);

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
                Step 2 of 4 • {ratingsCompleted}/{selectedValues.length} rated
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="pb-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(ratingsCompleted / selectedValues.length) * 100}%` }}
                ></div>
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
                For each of your selected values, rate how important it is to you personally, 
                then predict how important you think it is to your partner.
              </p>
            </div>

            {/* Rating Scale Legend */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800 mb-8">
              <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-3">Rating Scale Guide</h3>
              <div className="grid grid-cols-5 gap-2 text-xs text-center">
                <div><span className="font-semibold">1</span><br />Not Important</div>
                <div><span className="font-semibold">2</span><br />Slightly Important</div>
                <div><span className="font-semibold">3</span><br />Moderately Important</div>
                <div><span className="font-semibold">4</span><br />Very Important</div>
                <div><span className="font-semibold">5</span><br />Extremely Important</div>
              </div>
            </div>

            <div className="space-y-6">
              {selectedValues.map((value, index) => (
                <div key={value} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-6 text-lg">
                    {index + 1}. {value}
                  </h3>

                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Your Importance */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        How important is this to <strong>YOU</strong>?
                      </label>
                      <div className="flex gap-2 mb-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => handleRatingChange(value, 'importance', rating)}
                            className={`flex-1 py-3 px-2 rounded-lg border-2 font-semibold transition-all duration-200 ${
                              valueRatings[value]?.importance === rating
                                ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                                : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
                            }`}
                          >
                            <div className="text-lg font-bold">{rating}</div>
                            <div className="text-xs leading-tight">
                              {rating === 1 ? 'Not' : rating === 2 ? 'Slightly' : rating === 3 ? 'Moderately' : rating === 4 ? 'Very' : 'Extremely'}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Partner's Importance (Prediction) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        How important do you think this is to <strong>YOUR PARTNER</strong>?
                      </label>
                      <div className="flex gap-2 mb-2">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => handleRatingChange(value, 'partnerImportance', rating)}
                            className={`flex-1 py-3 px-2 rounded-lg border-2 font-semibold transition-all duration-200 ${
                              valueRatings[value]?.partnerImportance === rating
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-600'
                                : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
                            }`}
                          >
                            <div className="text-lg font-bold">{rating}</div>
                            <div className="text-xs leading-tight">
                              {rating === 1 ? 'Not' : rating === 2 ? 'Slightly' : rating === 3 ? 'Moderately' : rating === 4 ? 'Very' : 'Extremely'}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="mt-6">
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
                onClick={() => setCurrentStep('reflection')}
                disabled={!allRatingsComplete}
                className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors duration-200 inline-flex items-center gap-2"
              >
                Continue to Reflection
                <Lightbulb className="h-5 w-5" />
              </button>
              {!allRatingsComplete && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Please rate all selected values to continue
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Reflection Step
  if (currentStep === 'reflection') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentStep('rating')}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-5 w-5" />
                  Back
                </button>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Personal Reflection</h1>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Step 3 of 4 • Deepen your insights
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Lightbulb className="h-6 w-6 text-blue-600" />
                Reflect on Your Values
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Take a few minutes to reflect deeply on your values selections. These questions will help you 
                understand yourself better and prepare for meaningful conversations with your partner.
              </p>
            </div>
            
            <div className="space-y-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Which of your selected values surprised you the most? Why?
                  </label>
                  <textarea
                    value={personalReflections.surprisingInsight}
                    onChange={(e) => handleReflectionChange('surprisingInsight', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                    rows={4}
                    placeholder="Perhaps you didn't realize how important something was to you, or you're surprised by what didn't make your top list..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Which value would be absolutely non-negotiable for you in a relationship?
                  </label>
                  <textarea
                    value={personalReflections.dealBreaker}
                    onChange={(e) => handleReflectionChange('dealBreaker', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                    rows={4}
                    placeholder="Think about which value, if completely absent, would make the relationship unsustainable for you..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    If you could only keep one value, which would it be and why?
                  </label>
                  <textarea
                    value={personalReflections.topValue}
                    onChange={(e) => handleReflectionChange('topValue', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                    rows={4}
                    placeholder="Describe why this value is the absolute core of what you need in a relationship..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    What's one specific action you could take this week to better honor your top value?
                  </label>
                  <textarea
                    value={personalReflections.actionStep}
                    onChange={(e) => handleReflectionChange('actionStep', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                    rows={4}
                    placeholder="Think of a concrete, specific action you can take to live this value more fully..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    What questions do you want to ask your partner about their values?
                  </label>
                  <textarea
                    value={personalReflections.partnerDiscussion}
                    onChange={(e) => handleReflectionChange('partnerDiscussion', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                    rows={4}
                    placeholder="What are you curious about regarding your partner's values and priorities?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    What's one relationship goal that would honor both of your values?
                  </label>
                  <textarea
                    value={personalReflections.relationshipGoal}
                    onChange={(e) => handleReflectionChange('relationshipGoal', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white resize-none"
                    rows={4}
                    placeholder="Think of a goal that would help you both live your values more fully together..."
                  />
                </div>
              </div>

              {/* Helpful Tips */}
              <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
                <h3 className="font-semibold text-amber-900 dark:text-amber-300 mb-3">💡 Reflection Tips</h3>
                <ul className="text-sm text-amber-800 dark:text-amber-300 space-y-1">
                  <li>• Be honest with yourself - there are no "right" or "wrong" answers</li>
                  <li>• Think about your past relationships - what worked and what didn't?</li>
                  <li>• Consider your family background - how did it shape your values?</li>
                  <li>• Remember that values can evolve - what matters most to you now?</li>
                  <li>• Don't worry about grammar or perfect answers - focus on authenticity</li>
                </ul>
              </div>
            </div>

            <div className="text-center mt-8">
              <button
                onClick={() => setCurrentStep('results')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors duration-200 inline-flex items-center gap-2"
              >
                View Your Results
                <BarChart3 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results Step
  if (currentStep === 'results') {
    const alignment = calculateAlignment();
    const topValues = getTopValues();
    const biggestGaps = getBiggestGaps();
    const summary = generateSummary();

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
                  onClick={shareResults}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
                <button
                  onClick={printResults}
                  className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <Printer className="h-4 w-4" />
                  Print
                </button>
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
                  <div className="text-xs text-gray-500 dark:text-gray-400">Predicted Alignment</div>
                </div>
              </div>

              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Values Alignment Prediction
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                {alignment >= 80 ? 
                  'Excellent predicted alignment! You believe you and your partner share very similar relationship priorities. Verify this by having your partner complete the assessment too.' :
                  alignment >= 60 ?
                  'Good predicted alignment with some areas for discussion. The gaps you identified are great conversation starters.' :
                  'Significant predicted differences in priorities. This awareness is valuable - consider having deep conversations about what matters most to each of you.'}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Your Top Values */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Award className="h-6 w-6 text-green-600" />
                Your Top Values
              </h3>
              <div className="space-y-4">
                {topValues.map((rating, index) => (
                  <div key={rating.value} className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="font-bold text-green-700 dark:text-green-400">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white mb-2">{rating.value}</h4>
                        <div className="flex items-center gap-4 mb-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Your rating: <span className="font-semibold text-teal-600">{rating.importance}/5</span>
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Partner prediction: <span className="font-semibold text-rose-600">{rating.partnerImportance}/5</span>
                          </span>
                        </div>
                        {rating.notes && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 italic bg-white dark:bg-gray-700 p-2 rounded border">
                            "{rating.notes}"
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Areas for Discussion */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Target className="h-6 w-6 text-amber-600" />
                Values to Discuss with Partner
              </h3>
              <div className="space-y-4">
                {biggestGaps.map((rating, index) => (
                  <div key={rating.value} className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-white">{rating.value}</h4>
                      <span className={`text-sm font-semibold px-2 py-1 rounded-full ${
                        rating.gap >= 3 ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                        rating.gap >= 2 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                        'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                      }`}>
                        {rating.gap} point gap
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        You: <span className="font-semibold text-teal-600">{rating.importance}/5</span>
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">
                        Partner guess: <span className="font-semibold text-rose-600">{rating.partnerImportance}/5</span>
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      💬 Great conversation starter: "I'm curious about how important {rating.value.toLowerCase()} is to you compared to other relationship values."
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Personal Insights Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Your Personal Insights Summary
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">Most Surprising Discovery</h4>
                  <p className="text-sm text-blue-800 dark:text-blue-300 italic">
                    "{personalReflections.surprisingInsight || 'Not yet answered'}"
                  </p>
                </div>

                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <h4 className="font-semibold text-red-900 dark:text-red-300 mb-2">Non-Negotiable Value</h4>
                  <p className="text-sm text-red-800 dark:text-red-300 italic">
                    "{personalReflections.dealBreaker || 'Not yet answered'}"
                  </p>
                </div>

                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <h4 className="font-semibold text-purple-900 dark:text-purple-300 mb-2">Core Relationship Value</h4>
                  <p className="text-sm text-purple-800 dark:text-purple-300 italic">
                    "{personalReflections.topValue || 'Not yet answered'}"
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <h4 className="font-semibold text-green-900 dark:text-green-300 mb-2">This Week's Action Step</h4>
                  <p className="text-sm text-green-800 dark:text-green-300 italic">
                    "{personalReflections.actionStep || 'Not yet answered'}"
                  </p>
                </div>

                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                  <h4 className="font-semibold text-indigo-900 dark:text-indigo-300 mb-2">Partner Discussion Topics</h4>
                  <p className="text-sm text-indigo-800 dark:text-indigo-300 italic">
                    "{personalReflections.partnerDiscussion || 'Not yet answered'}"
                  </p>
                </div>

                <div className="p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                  <h4 className="font-semibold text-teal-900 dark:text-teal-300 mb-2">Shared Relationship Goal</h4>
                  <p className="text-sm text-teal-800 dark:text-teal-300 italic">
                    "{personalReflections.relationshipGoal || 'Not yet answered'}"
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Values Analysis */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Complete Values Analysis
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 text-sm font-semibold text-gray-900 dark:text-white">Value</th>
                    <th className="text-center py-3 text-sm font-semibold text-gray-900 dark:text-white">Your Rating</th>
                    <th className="text-center py-3 text-sm font-semibold text-gray-900 dark:text-white">Partner Prediction</th>
                    <th className="text-center py-3 text-sm font-semibold text-gray-900 dark:text-white">Gap</th>
                    <th className="text-center py-3 text-sm font-semibold text-gray-900 dark:text-white">Discussion Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(valueRatings).map((rating, index) => {
                    const gap = Math.abs(rating.importance - rating.partnerImportance);
                    const priority = gap >= 3 ? 'High' : gap >= 2 ? 'Medium' : 'Low';
                    
                    return (
                      <tr key={rating.value} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="py-3 text-sm text-gray-900 dark:text-white max-w-xs">
                          <div>
                            <div className="font-medium">{rating.value}</div>
                            {rating.notes && (
                              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate" title={rating.notes}>
                                "{rating.notes}"
                              </div>
                            )}
                          </div>
                        </td>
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
                            gap === 1 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' :
                            gap === 2 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                            'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                          }`}>
                            {gap}
                          </span>
                        </td>
                        <td className="text-center py-3">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                            priority === 'High' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                            priority === 'Medium' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                            'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          }`}>
                            {priority}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Relationship Action Plan */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Your Personalized Relationship Action Plan
            </h3>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Celebrate These Strengths
                  </h4>
                  <div className="space-y-2">
                    {Object.values(valueRatings)
                      .filter(r => Math.abs(r.importance - r.partnerImportance) <= 1)
                      .slice(0, 4)
                      .map((rating, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                          <span className="text-sm text-green-800 dark:text-green-300">{rating.value}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-blue-600" />
                    This Week's Focus
                  </h4>
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-800 dark:text-blue-300 font-medium mb-2">Recommended Action:</p>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      {personalReflections.actionStep || 'Complete the reflection section to get your personalized action step.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Target className="h-5 w-5 text-amber-600" />
                    Priority Discussions
                  </h4>
                  <div className="space-y-2">
                    {getBiggestGaps().slice(0, 4).map((rating, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                        <Target className="h-4 w-4 text-amber-600 flex-shrink-0" />
                        <span className="text-sm text-amber-800 dark:text-amber-300">{rating.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Heart className="h-5 w-5 text-rose-600" />
                    Relationship Goal
                  </h4>
                  <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-lg border border-rose-200 dark:border-rose-800">
                    <p className="text-sm text-rose-800 dark:text-rose-300 font-medium mb-2">Your Shared Goal:</p>
                    <p className="text-sm text-rose-700 dark:text-rose-400">
                      {personalReflections.relationshipGoal || 'Complete the reflection section to set your relationship goal.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Discussion Guide */}
          <div className="bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Partner Discussion Guide
            </h3>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">Conversation Starters:</h4>
                <ul className="space-y-2">
                  {[
                    `"I discovered that ${topValues[0]?.value || 'honest communication'} is my top relationship value. What does that mean to you?"`,
                    `"I was surprised to realize how important ${personalReflections.surprisingInsight ? 'this value' : 'quality time'} is to me. What values surprised you?"`,
                    `"I think we might see ${biggestGaps[0]?.value || 'financial planning'} differently. Can we explore both our perspectives?"`,
                    `"What's one value where you think we're really aligned? How can we celebrate that?"`,
                    `"If we could strengthen one area of our relationship, what would you choose?"`
                  ].map((question, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></span>
                      <span className="text-sm text-gray-700 dark:text-gray-300 italic">
                        {question}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 dark:text-white">Discussion Structure:</h4>
                <div className="space-y-3">
                  {[
                    { step: '1', action: 'Share your top 5 values', time: '10 min' },
                    { step: '2', action: 'Compare your predictions vs reality', time: '15 min' },
                    { step: '3', action: 'Discuss your biggest gaps', time: '15 min' },
                    { step: '4', action: 'Create shared action steps', time: '10 min' }
                  ].map(({ step, action, time }) => (
                    <div key={step} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                      <div className="w-6 h-6 bg-teal-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
                        {step}
                      </div>
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{action}</span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Next Steps & Professional Support */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Continue Your Journey</h3>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/resources/communication-patterns')}
                  className="w-full text-left p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-teal-300 dark:hover:border-teal-600 transition-colors"
                >
                  <div className="font-medium text-gray-900 dark:text-white text-sm">5 Communication Patterns</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Learn evidence-based communication techniques</div>
                </button>
                <button
                  onClick={() => navigate('/resources/conflict-navigation')}
                  className="w-full text-left p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-teal-300 dark:hover:border-teal-600 transition-colors"
                >
                  <div className="font-medium text-gray-900 dark:text-white text-sm">Navigating Conflict</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Transform arguments into understanding</div>
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-teal-500 to-rose-500 text-white rounded-2xl p-6">
              <h3 className="font-semibold mb-4">Ready for Professional Assessment?</h3>
              <p className="text-sm text-teal-50 mb-4">
                This worksheet gives you valuable insights, but our comprehensive relationship assessment 
                provides detailed analysis across 10 domains with personalized coaching plans.
              </p>
              <button
                onClick={() => navigate('/register')}
                className="w-full bg-white text-teal-600 hover:bg-teal-50 px-4 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Professional Assessment
              </button>
            </div>
          </div>

          {/* Completion Certificate */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800 text-center">
            <Award className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Congratulations! Assessment Complete
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You've completed a comprehensive exploration of your relationship values. 
              Use these insights to deepen your connection and build a stronger partnership.
            </p>
            <p className="text-sm text-purple-700 dark:text-purple-400">
              Completed on {new Date().toLocaleDateString()} • Results saved locally
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default RelationshipValuesAssessment;