import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Shield, 
  Users, 
  Home, 
  Clock, 
  Download,
  CheckCircle,
  Target,
  Heart,
  MessageCircle,
  Calendar,
  AlertTriangle
} from 'lucide-react';

const BoundariesAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [currentSection, setCurrentSection] = useState(1);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [reflectionNotes, setReflectionNotes] = useState<Record<string, string>>({});

  const boundaryCategories = [
    {
      category: "Emotional Boundaries",
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      description: "How you protect and share your emotional energy and inner world",
      questions: [
        {
          id: "emotional_sharing",
          question: "I feel comfortable sharing my deepest emotions with my partner",
          scale: "comfort"
        },
        {
          id: "emotional_pressure",
          question: "My partner respects when I need space to process emotions",
          scale: "agreement"
        },
        {
          id: "emotional_responsibility",
          question: "I take responsibility for my own emotions rather than blaming my partner",
          scale: "agreement"
        },
        {
          id: "emotional_support",
          question: "I can ask for emotional support without feeling guilty",
          scale: "comfort"
        }
      ]
    },
    {
      category: "Physical Boundaries",
      icon: Shield,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      description: "Your comfort levels with physical touch, space, and intimacy",
      questions: [
        {
          id: "physical_affection",
          question: "I can communicate my physical affection needs clearly",
          scale: "comfort"
        },
        {
          id: "personal_space",
          question: "My need for personal space is respected",
          scale: "agreement"
        },
        {
          id: "intimate_boundaries",
          question: "I feel safe saying no to physical intimacy when I'm not interested",
          scale: "comfort"
        },
        {
          id: "physical_autonomy",
          question: "My partner asks for consent before physical affection",
          scale: "agreement"
        }
      ]
    },
    {
      category: "Time & Energy Boundaries",
      icon: Clock,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      description: "How you manage time together, apart, and with others",
      questions: [
        {
          id: "alone_time",
          question: "I can take time for myself without feeling guilty",
          scale: "comfort"
        },
        {
          id: "friend_time",
          question: "I maintain friendships outside the relationship without conflict",
          scale: "agreement"
        },
        {
          id: "work_boundaries",
          question: "We have clear agreements about work time vs. relationship time",
          scale: "agreement"
        },
        {
          id: "quality_time",
          question: "I can ask for focused time together when I need it",
          scale: "comfort"
        }
      ]
    },
    {
      category: "Social & Family Boundaries",
      icon: Users,
      color: "text-green-600 bg-green-50 border-green-200",
      description: "Boundaries with friends, family, and social obligations",
      questions: [
        {
          id: "family_involvement",
          question: "We have clear boundaries with extended family involvement",
          scale: "agreement"
        },
        {
          id: "social_decisions",
          question: "I can decline social invitations without my partner taking it personally",
          scale: "comfort"
        },
        {
          id: "friend_support",
          question: "My partner supports my friendships even when they don't personally connect with my friends",
          scale: "agreement"
        },
        {
          id: "couple_privacy",
          question: "We agree on what relationship details to keep private vs. share with others",
          scale: "agreement"
        }
      ]
    },
    {
      category: "Digital & Privacy Boundaries",
      icon: MessageCircle,
      color: "text-purple-600 bg-purple-50 border-purple-200",
      description: "Boundaries around technology, social media, and personal privacy",
      questions: [
        {
          id: "phone_privacy",
          question: "I have appropriate privacy with my personal devices and accounts",
          scale: "agreement"
        },
        {
          id: "social_media",
          question: "We have clear agreements about social media and sharing relationship details",
          scale: "agreement"
        },
        {
          id: "digital_time",
          question: "We balance screen time with relationship time effectively",
          scale: "agreement"
        },
        {
          id: "communication_boundaries",
          question: "I can choose not to respond to texts/calls immediately without conflict",
          scale: "comfort"
        }
      ]
    },
    {
      category: "Financial Boundaries",
      icon: Home,
      color: "text-indigo-600 bg-indigo-50 border-indigo-200",
      description: "Boundaries around money decisions, spending, and financial independence",
      questions: [
        {
          id: "spending_autonomy",
          question: "I can make reasonable personal purchases without asking permission",
          scale: "comfort"
        },
        {
          id: "financial_decisions",
          question: "We have clear agreements about financial decision-making",
          scale: "agreement"
        },
        {
          id: "money_discussions",
          question: "I can bring up financial concerns without fear of conflict",
          scale: "comfort"
        },
        {
          id: "financial_goals",
          question: "My individual financial goals are respected alongside our shared goals",
          scale: "agreement"
        }
      ]
    }
  ];

  const scaleLabels = {
    comfort: ["Very Uncomfortable", "Uncomfortable", "Neutral", "Comfortable", "Very Comfortable"],
    agreement: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]
  };

  const handleResponse = (questionId: string, value: number) => {
    setResponses(prev => ({ ...prev, [questionId]: value }));
  };

  const handleReflectionChange = (questionId: string, value: string) => {
    setReflectionNotes(prev => ({ ...prev, [questionId]: value }));
  };

  const calculateCategoryScore = (category: any) => {
    const categoryResponses = category.questions
      .map((q: any) => responses[q.id])
      .filter((r: any) => r !== undefined);
    
    if (categoryResponses.length === 0) return 0;
    
    return Math.round(
      (categoryResponses.reduce((sum: number, score: number) => sum + score, 0) / categoryResponses.length) * 20
    );
  };

  const getCurrentCategoryData = () => {
    return boundaryCategories[currentSection - 1];
  };

  const getOverallScore = () => {
    const allScores = boundaryCategories.map(cat => calculateCategoryScore(cat)).filter(score => score > 0);
    if (allScores.length === 0) return 0;
    return Math.round(allScores.reduce((sum, score) => sum + score, 0) / allScores.length);
  };

  const getRecommendations = () => {
    const categoryScores = boundaryCategories.map(cat => ({
      name: cat.category,
      score: calculateCategoryScore(cat)
    }));
    
    const lowScores = categoryScores.filter(cat => cat.score < 60 && cat.score > 0);
    const highScores = categoryScores.filter(cat => cat.score >= 80);
    
    return { lowScores, highScores };
  };

  const downloadResults = () => {
    const { lowScores, highScores } = getRecommendations();
    const results = {
      overallScore: getOverallScore(),
      categoryScores: boundaryCategories.map(cat => ({
        category: cat.category,
        score: calculateCategoryScore(cat)
      })),
      strengths: highScores,
      growthAreas: lowScores,
      responses,
      reflectionNotes,
      completed: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `boundaries-assessment-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentCategory = getCurrentCategoryData();
  const IconComponent = currentCategory?.icon;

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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Interactive Assessment</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Assessment Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Shield className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Boundaries Assessment</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Relationship Boundaries Assessment
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">35 min exercise</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">6 boundary categories</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Identify healthy boundaries and learn to communicate them effectively with your partner. 
              This comprehensive assessment covers emotional, physical, time, social, digital, and financial 
              boundaries to help you create a relationship that honors both partners' needs.
            </p>
          </div>
        </header>

        {/* Progress & Navigation */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Section {currentSection} of {boundaryCategories.length}
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Overall Progress:</span>
              <span className="font-semibold text-teal-600">{Math.round((currentSection / boundaryCategories.length) * 100)}%</span>
            </div>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-teal-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentSection / boundaryCategories.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Category Navigation */}
        <div className="mb-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {boundaryCategories.map((category, index) => {
              const CategoryIcon = category.icon;
              const isActive = currentSection === index + 1;
              const isCompleted = category.questions.every(q => responses[q.id] !== undefined);
              
              return (
                <button
                  key={index}
                  onClick={() => setCurrentSection(index + 1)}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 text-center ${
                    isActive
                      ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                      : isCompleted
                      ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <CategoryIcon className={`h-5 w-5 mx-auto mb-1 ${
                    isActive ? 'text-teal-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  <div className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    {category.category.split(' ')[0]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Current Category Assessment */}
        {currentCategory && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <div className={`rounded-xl p-6 mb-8 ${currentCategory.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${currentCategory.color}`}>
                    {IconComponent && <IconComponent className={`h-6 w-6 ${currentCategory.color.split(' ')[0]}`} />}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {currentCategory.category}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">{currentCategory.description}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                {currentCategory.questions.map((question, questionIndex) => {
                  const currentResponse = responses[question.id];
                  const scaleType = question.scale as keyof typeof scaleLabels;
                  
                  return (
                    <div key={questionIndex} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                        {question.question}
                      </h3>
                      
                      <div className="mb-6">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-3">
                          <span>{scaleLabels[scaleType][0]}</span>
                          <span>{scaleLabels[scaleType][4]}</span>
                        </div>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map(rating => (
                            <button
                              key={rating}
                              onClick={() => handleResponse(question.id, rating)}
                              className={`flex-1 py-3 rounded-lg border-2 transition-all duration-200 ${
                                currentResponse === rating
                                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-600 dark:text-gray-400'
                              }`}
                            >
                              <div className="font-semibold">{rating}</div>
                              <div className="text-xs mt-1">{scaleLabels[scaleType][rating - 1]}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {currentResponse && currentResponse <= 3 && (
                        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 border border-amber-200 dark:border-amber-800">
                          <label className="block text-sm font-medium text-amber-900 dark:text-amber-300 mb-2">
                            This area might need attention. What would improve this boundary for you?
                          </label>
                          <textarea
                            value={reflectionNotes[question.id] || ''}
                            onChange={(e) => handleReflectionChange(question.id, e.target.value)}
                            placeholder="Reflect on what changes would help you feel more comfortable with this boundary..."
                            className="w-full px-3 py-2 border border-amber-200 dark:border-amber-800 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 dark:bg-amber-900/10 dark:text-white text-sm"
                            rows={3}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Category Score */}
              <div className="mt-8 text-center">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6">
                  <div className="text-2xl font-bold text-teal-600 mb-1">
                    {calculateCategoryScore(currentCategory)}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {currentCategory.category} Health Score
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between">
                  {currentSection > 1 && (
                    <button
                      onClick={() => setCurrentSection(currentSection - 1)}
                      className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Previous Category
                    </button>
                  )}
                  
                  {currentSection < boundaryCategories.length ? (
                    <button
                      onClick={() => setCurrentSection(currentSection + 1)}
                      className="ml-auto bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                    >
                      Next Category
                    </button>
                  ) : (
                    <button
                      onClick={() => setCurrentSection(boundaryCategories.length + 1)}
                      className="ml-auto bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                    >
                      View Results
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Results Section */}
        {currentSection === boundaryCategories.length + 1 && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Your Boundaries Assessment Results
                </h2>
                <button
                  onClick={downloadResults}
                  className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Results
                </button>
              </div>

              {/* Overall Score */}
              <div className="text-center mb-8 p-6 bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-xl border border-teal-200 dark:border-teal-800">
                <div className="text-4xl font-bold text-teal-600 mb-2">
                  {getOverallScore()}%
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Overall Boundary Health
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {getOverallScore() >= 80 ? 'Excellent boundary health' :
                   getOverallScore() >= 60 ? 'Good foundation with room for improvement' :
                   'Significant opportunities for boundary strengthening'}
                </p>
              </div>

              {/* Category Breakdown */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {boundaryCategories.map((category, index) => {
                  const CategoryIcon = category.icon;
                  const score = calculateCategoryScore(category);
                  
                  return (
                    <div key={index} className="p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center gap-3 mb-3">
                        <CategoryIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                        <h3 className="font-semibold text-gray-900 dark:text-white">{category.category}</h3>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mr-4">
                          <div
                            className={`h-2 rounded-full transition-all duration-300 ${
                              score >= 80 ? 'bg-green-600' :
                              score >= 60 ? 'bg-amber-600' : 'bg-red-600'
                            }`}
                            style={{ width: `${score}%` }}
                          ></div>
                        </div>
                        <span className="font-semibold text-gray-900 dark:text-white">{score}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Insights */}
              {(() => {
                const { lowScores, highScores } = getRecommendations();
                return (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        Boundary Strengths
                      </h3>
                      <div className="space-y-2">
                        {highScores.length > 0 ? highScores.map((strength, index) => (
                          <div key={index} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                            <div className="font-medium text-green-900 dark:text-green-300">{strength.name}</div>
                            <div className="text-sm text-green-800 dark:text-green-200">{strength.score}% - Excellent boundary health</div>
                          </div>
                        )) : (
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Complete more sections to see your strengths
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Target className="h-5 w-5 text-amber-600" />
                        Growth Opportunities
                      </h3>
                      <div className="space-y-2">
                        {lowScores.length > 0 ? lowScores.map((area, index) => (
                          <div key={index} className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                            <div className="font-medium text-amber-900 dark:text-amber-300">{area.name}</div>
                            <div className="text-sm text-amber-800 dark:text-amber-200">{area.score}% - Focus area for improvement</div>
                          </div>
                        )) : (
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            {getOverallScore() > 0 ? 'Great work! No major boundary concerns identified.' : 'Complete the assessment to see recommendations'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </section>
        )}

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Target className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Strengthen Your Relationship Boundaries
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Healthy boundaries are essential for lasting relationships. Our comprehensive assessment 
              provides personalized boundary-building strategies based on your unique relationship dynamics.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Personalized Boundary Plan
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                More Relationship Tools
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default BoundariesAssessment;