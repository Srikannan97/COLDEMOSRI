import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  DollarSign, 
  Target, 
  CheckCircle, 
  Clock, 
  Download,
  TrendingUp,
  Shield,
  Home,
  Plane,
  GraduationCap,
  Heart,
  AlertTriangle
} from 'lucide-react';

const FinancialValuesAlignment: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [partnerPredictions, setPartnerPredictions] = useState<Record<string, any>>({});

  const financialValues = [
    { value: "Security & Stability", description: "Having emergency funds and financial safety nets" },
    { value: "Adventure & Experiences", description: "Spending on travel, activities, and memorable experiences" },
    { value: "Generosity & Giving", description: "Donating to charity and helping family/friends financially" },
    { value: "Independence & Freedom", description: "Maintaining individual financial autonomy and choice" },
    { value: "Legacy & Future", description: "Building wealth for children, retirement, and future generations" },
    { value: "Quality & Luxury", description: "Investing in high-quality items and premium experiences" },
    { value: "Simplicity & Minimalism", description: "Keeping expenses low and living with less" },
    { value: "Growth & Investment", description: "Using money to build wealth through investments and business" },
    { value: "Education & Learning", description: "Spending on courses, books, and skill development" },
    { value: "Health & Wellness", description: "Investing in physical and mental health care" },
    { value: "Home & Comfort", description: "Creating a beautiful, comfortable living environment" },
    { value: "Social & Community", description: "Spending on social activities and community involvement" }
  ];

  const spendingCategories = [
    {
      category: "Housing",
      icon: Home,
      subcategories: ["Rent/Mortgage", "Utilities", "Maintenance", "Decor", "Improvements"]
    },
    {
      category: "Transportation", 
      icon: Plane,
      subcategories: ["Car payments", "Gas", "Insurance", "Maintenance", "Public transport"]
    },
    {
      category: "Food & Dining",
      icon: Heart,
      subcategories: ["Groceries", "Restaurants", "Takeout", "Specialty foods", "Entertainment dining"]
    },
    {
      category: "Personal Care",
      icon: Shield,
      subcategories: ["Healthcare", "Fitness", "Beauty", "Clothing", "Self-care"]
    },
    {
      category: "Education & Growth",
      icon: GraduationCap,
      subcategories: ["Courses", "Books", "Conferences", "Coaching", "Skills training"]
    },
    {
      category: "Entertainment",
      icon: TrendingUp,
      subcategories: ["Streaming", "Movies", "Hobbies", "Games", "Events"]
    }
  ];

  const goalTimeframes = [
    { timeframe: "immediate", label: "Next 6 months", priority: "High" },
    { timeframe: "short_term", label: "1-2 years", priority: "Medium" },
    { timeframe: "medium_term", label: "3-5 years", priority: "Medium" },
    { timeframe: "long_term", label: "5+ years", priority: "Low" }
  ];

  const handleValueRating = (value: string, rating: number, isPrediction: boolean = false) => {
    if (isPrediction) {
      setPartnerPredictions(prev => ({ ...prev, [value]: rating }));
    } else {
      setResponses(prev => ({ 
        ...prev, 
        values: { ...prev.values, [value]: rating }
      }));
    }
  };

  const handleSpendingPriority = (category: string, priority: number) => {
    setResponses(prev => ({
      ...prev,
      spending: { ...prev.spending, [category]: priority }
    }));
  };

  const calculateAlignment = () => {
    const values = responses.values || {};
    const predictions = partnerPredictions;
    
    let totalDifference = 0;
    let comparedValues = 0;

    Object.keys(values).forEach(value => {
      if (predictions[value]) {
        totalDifference += Math.abs(values[value] - predictions[value]);
        comparedValues++;
      }
    });

    if (comparedValues === 0) return 0;
    
    const avgDifference = totalDifference / comparedValues;
    return Math.max(0, 100 - (avgDifference * 25)); // Convert to 0-100 scale
  };

  const getAlignmentInsights = () => {
    const alignmentScore = calculateAlignment();
    const values = responses.values || {};
    const predictions = partnerPredictions;

    const gaps = Object.keys(values)
      .map(value => ({
        value,
        myRating: values[value],
        predictedPartner: predictions[value] || 0,
        gap: Math.abs(values[value] - (predictions[value] || 0))
      }))
      .filter(item => item.gap > 0)
      .sort((a, b) => b.gap - a.gap);

    return {
      score: alignmentScore,
      biggestGaps: gaps.slice(0, 3),
      strongAlignment: gaps.filter(item => item.gap <= 1).map(item => item.value)
    };
  };

  const downloadResults = () => {
    const insights = getAlignmentInsights();
    const results = {
      values: responses.values || {},
      partnerPredictions,
      spending: responses.spending || {},
      goals: responses.goals || {},
      insights,
      completed: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-values-assessment-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
              Back
            </button>
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">Interactive Worksheet</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Worksheet Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <DollarSign className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Financial Alignment</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Financial Values & Goals Alignment
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">45 min exercise</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">4-step process</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Navigate money conversations and create shared financial goals with structured exercises. 
              This comprehensive assessment helps couples identify values alignment, spending priorities, 
              and collaborative goal-setting strategies for financial harmony.
            </p>
          </div>
        </header>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Progress</h3>
            <span className="text-sm text-gray-600 dark:text-gray-400">Step {currentStep} of 4</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-teal-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Step 1: Financial Values */}
        {currentStep === 1 && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                Step 1: Rate Your Financial Values
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Rate how important each financial value is to you personally, then predict how your partner would rate them.
              </p>

              <div className="space-y-6">
                {financialValues.map((item, index) => {
                  const myRating = responses.values?.[item.value] || 0;
                  const partnerPrediction = partnerPredictions[item.value] || 0;
                  
                  return (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{item.value}</h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{item.description}</p>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Your Rating (1-5)
                          </label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(rating => (
                              <button
                                key={rating}
                                onClick={() => handleValueRating(item.value, rating)}
                                className={`w-10 h-10 rounded-lg border-2 transition-all duration-200 ${
                                  myRating === rating
                                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 text-gray-600 dark:text-gray-400'
                                }`}
                              >
                                {rating}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Partner's Likely Rating (1-5)
                          </label>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map(rating => (
                              <button
                                key={rating}
                                onClick={() => handleValueRating(item.value, rating, true)}
                                className={`w-10 h-10 rounded-lg border-2 transition-all duration-200 ${
                                  partnerPrediction === rating
                                    ? 'border-rose-600 bg-rose-50 dark:bg-rose-900/20 text-rose-600'
                                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 text-gray-600 dark:text-gray-400'
                                }`}
                              >
                                {rating}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {myRating > 0 && partnerPrediction > 0 && (
                        <div className={`mt-4 p-3 rounded-lg ${
                          Math.abs(myRating - partnerPrediction) <= 1 
                            ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                            : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
                        }`}>
                          <p className="text-sm">
                            <strong>Gap:</strong> {Math.abs(myRating - partnerPrediction)} points
                            {Math.abs(myRating - partnerPrediction) <= 1 
                              ? ' - Good alignment predicted!'
                              : ' - This might be worth discussing'
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 text-center">
                <button
                  onClick={() => setCurrentStep(2)}
                  disabled={Object.keys(responses.values || {}).length < 5}
                  className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                >
                  Continue to Spending Priorities
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Step 2: Spending Priorities */}
        {currentStep === 2 && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                Step 2: Rank Your Spending Priorities
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Rank each spending category by importance (1 = highest priority, 6 = lowest priority).
              </p>

              <div className="space-y-6">
                {spendingCategories.map((category, index) => {
                  const IconComponent = category.icon;
                  const currentPriority = responses.spending?.[category.category] || 0;
                  
                  return (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-lg flex items-center justify-center">
                          <IconComponent className="h-5 w-5 text-teal-600" />
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{category.category}</h3>
                      </div>
                      
                      <div className="grid grid-cols-3 md:grid-cols-5 gap-2 mb-4">
                        {category.subcategories.map((sub, subIndex) => (
                          <span key={subIndex} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded">
                            {sub}
                          </span>
                        ))}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Priority Ranking (1-6)
                        </label>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5, 6].map(priority => (
                            <button
                              key={priority}
                              onClick={() => handleSpendingPriority(category.category, priority)}
                              className={`w-10 h-10 rounded-lg border-2 transition-all duration-200 ${
                                currentPriority === priority
                                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 text-gray-600 dark:text-gray-400'
                              }`}
                            >
                              {priority}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 text-center">
                <button
                  onClick={() => setCurrentStep(3)}
                  disabled={Object.keys(responses.spending || {}).length < 6}
                  className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                >
                  Continue to Financial Goals
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Step 3: Financial Goals */}
        {currentStep === 3 && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                Step 3: Set Your Financial Goals
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Define specific financial goals for different timeframes and their importance to you.
              </p>

              <div className="space-y-8">
                {goalTimeframes.map((timeframe, index) => (
                  <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                      {timeframe.label} Goals
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Primary Goal
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Build $10,000 emergency fund"
                          value={responses.goals?.[`${timeframe.timeframe}_primary`] || ''}
                          onChange={(e) => setResponses(prev => ({
                            ...prev,
                            goals: { ...prev.goals, [`${timeframe.timeframe}_primary`]: e.target.value }
                          }))}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Target Amount (if applicable)
                        </label>
                        <input
                          type="number"
                          placeholder="Amount in dollars"
                          value={responses.goals?.[`${timeframe.timeframe}_amount`] || ''}
                          onChange={(e) => setResponses(prev => ({
                            ...prev,
                            goals: { ...prev.goals, [`${timeframe.timeframe}_amount`]: e.target.value }
                          }))}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Importance Level (1-5)
                        </label>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map(importance => (
                            <button
                              key={importance}
                              onClick={() => setResponses(prev => ({
                                ...prev,
                                goals: { ...prev.goals, [`${timeframe.timeframe}_importance`]: importance }
                              }))}
                              className={`w-10 h-10 rounded-lg border-2 transition-all duration-200 ${
                                responses.goals?.[`${timeframe.timeframe}_importance`] === importance
                                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 text-gray-600 dark:text-gray-400'
                              }`}
                            >
                              {importance}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 text-center">
                <button
                  onClick={() => setCurrentStep(4)}
                  className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                >
                  Continue to Results
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Step 4: Results & Analysis */}
        {currentStep === 4 && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Your Financial Values Analysis
                </h2>
                <button
                  onClick={downloadResults}
                  className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Results
                </button>
              </div>

              <div className="space-y-8">
                {/* Alignment Score */}
                <div className="text-center p-6 bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-xl border border-teal-200 dark:border-teal-800">
                  <div className="text-4xl font-bold text-teal-600 mb-2">
                    {Math.round(calculateAlignment())}%
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Predicted Values Alignment
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Based on your ratings and predictions of your partner's values
                  </p>
                </div>

                {/* Insights */}
                {(() => {
                  const insights = getAlignmentInsights();
                  return (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-amber-600" />
                          Discussion Priorities
                        </h3>
                        <div className="space-y-3">
                          {insights.biggestGaps.map((gap, index) => (
                            <div key={index} className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                              <div className="font-medium text-amber-900 dark:text-amber-300">{gap.value}</div>
                              <div className="text-sm text-amber-800 dark:text-amber-200">
                                Your rating: {gap.myRating}, Predicted partner: {gap.predictedPartner} ({gap.gap} point gap)
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          Strong Alignment Areas
                        </h3>
                        <div className="space-y-2">
                          {insights.strongAlignment.slice(0, 5).map((value, index) => (
                            <div key={index} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                              <div className="text-sm font-medium text-green-900 dark:text-green-300">{value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Conversation Starters */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-4">
                    Conversation Starters for Financial Discussions
                  </h3>
                  <div className="space-y-3">
                    {[
                      "What did money mean in your family growing up?",
                      "When do you feel most and least secure about money?", 
                      "What financial goal would make you feel most proud to achieve together?",
                      "How do you prefer to make financial decisions - together or separately?",
                      "What's your biggest fear about money in our relationship?"
                    ].map((question, index) => (
                      <div key={index} className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-700">
                        <p className="text-sm text-blue-800 dark:text-blue-200">"{question}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Navigation */}
        <div className="flex justify-between items-center">
          {currentStep > 1 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous Step
            </button>
          )}
          
          {currentStep < 4 && (
            <button
              onClick={() => setCurrentStep(currentStep + 1)}
              className="ml-auto bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Next Step
            </button>
          )}
        </div>

        {/* Call to Action */}
        {currentStep === 4 && (
          <section className="mt-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
              <Target className="h-12 w-12 text-teal-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Ready for Professional Financial Coaching?
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
                Financial harmony is one of the strongest predictors of relationship success. Our comprehensive 
                assessment includes detailed financial compatibility analysis and personalized strategies.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/register')}
                  className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                >
                  Get Professional Guidance
                </button>
                <button
                  onClick={() => navigate('/resources')}
                  className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
                >
                  More Financial Resources
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default FinancialValuesAlignment;