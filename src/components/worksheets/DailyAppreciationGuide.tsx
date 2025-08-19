import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Heart, 
  Star, 
  CheckCircle, 
  Clock, 
  Download,
  Plus,
  Trash2,
  Calendar,
  Target,
  Award,
  Lightbulb
} from 'lucide-react';

const DailyAppreciationGuide: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTechniques, setSelectedTechniques] = useState<string[]>([]);
  const [personalizedPlan, setPersonalizedPlan] = useState<any>(null);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [completedDays, setCompletedDays] = useState<Set<string>>(new Set());

  const appreciationCategories = [
    {
      category: "Character & Personality",
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      description: "Appreciating who your partner is at their core",
      techniques: [
        {
          name: "Character Spotlight",
          description: "Focus on one character trait you admire",
          example: "I love how patient you are with others, especially when they're struggling",
          frequency: "Daily",
          difficulty: "Beginner"
        },
        {
          name: "Values in Action",
          description: "Notice when your partner lives their values",
          example: "I saw your integrity today when you chose honesty even though it was difficult",
          frequency: "2-3x per week",
          difficulty: "Intermediate"
        },
        {
          name: "Growth Recognition",
          description: "Acknowledge personal growth and positive changes",
          example: "I've noticed how you've been working on listening better, and it really shows",
          frequency: "Weekly",
          difficulty: "Advanced"
        }
      ]
    },
    {
      category: "Actions & Efforts",
      icon: CheckCircle,
      color: "text-green-600 bg-green-50 border-green-200",
      description: "Recognizing what your partner does for you and the relationship",
      techniques: [
        {
          name: "Daily Acts Notice",
          description: "Acknowledge everyday actions that make your life better",
          example: "Thank you for making coffee this morning - it made my day start so much better",
          frequency: "Daily",
          difficulty: "Beginner"
        },
        {
          name: "Effort Recognition",
          description: "Appreciate the intention behind actions, even if outcome isn't perfect",
          example: "I really appreciate that you tried to surprise me with dinner, even though it didn't turn out as planned",
          frequency: "As needed",
          difficulty: "Intermediate"
        },
        {
          name: "Invisible Labor Appreciation",
          description: "Notice and thank for things often taken for granted",
          example: "I want to acknowledge how you always remember to pay the bills on time - that gives me such peace of mind",
          frequency: "Weekly",
          difficulty: "Advanced"
        }
      ]
    },
    {
      category: "Impact & Influence",
      icon: Star,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      description: "Expressing how your partner positively affects your life",
      techniques: [
        {
          name: "Life Enhancement",
          description: "Share how your partner makes your life better",
          example: "Being with you makes me feel more confident and capable in everything I do",
          frequency: "2-3x per week",
          difficulty: "Intermediate"
        },
        {
          name: "Inspiration Acknowledgment",
          description: "Tell your partner how they inspire you to be better",
          example: "Watching how dedicated you are to your health motivates me to take better care of myself",
          frequency: "Weekly",
          difficulty: "Advanced"
        },
        {
          name: "Future Excitement",
          description: "Express enthusiasm about your shared future",
          example: "I get so excited thinking about all the adventures we'll have together",
          frequency: "Weekly",
          difficulty: "Beginner"
        }
      ]
    },
    {
      category: "Presence & Energy",
      icon: Lightbulb,
      color: "text-purple-600 bg-purple-50 border-purple-200",
      description: "Appreciating your partner's energy and presence in your life",
      techniques: [
        {
          name: "Energy Appreciation",
          description: "Acknowledge how your partner's presence affects you",
          example: "Your calm energy really helped me feel centered during that stressful situation",
          frequency: "2-3x per week",
          difficulty: "Intermediate"
        },
        {
          name: "Presence Gratitude",
          description: "Express gratitude for simply being in your life",
          example: "I'm just so grateful that you're mine and that we get to do life together",
          frequency: "Weekly",
          difficulty: "Beginner"
        },
        {
          name: "Unique Qualities",
          description: "Celebrate what makes your partner uniquely them",
          example: "Nobody else has your ability to make me laugh when I'm feeling down - it's such a gift",
          frequency: "Weekly",
          difficulty: "Advanced"
        }
      ]
    }
  ];

  const thirtyDayChallenge = [
    { week: 1, focus: "Daily Character Appreciation", goal: "Notice and express one character trait daily" },
    { week: 2, focus: "Action Acknowledgment", goal: "Thank your partner for specific daily actions" },
    { week: 3, focus: "Impact Expression", goal: "Share how your partner positively affects your life" },
    { week: 4, focus: "Presence & Energy Gratitude", goal: "Appreciate your partner's energy and unique qualities" }
  ];

  const handleTechniqueToggle = (techniqueName: string) => {
    setSelectedTechniques(prev => 
      prev.includes(techniqueName)
        ? prev.filter(t => t !== techniqueName)
        : [...prev, techniqueName]
    );
  };

  const handleCreatePlan = () => {
    const selectedTechniqueObjects = appreciationCategories
      .flatMap(cat => cat.techniques)
      .filter(tech => selectedTechniques.includes(tech.name));

    setPersonalizedPlan({
      techniques: selectedTechniqueObjects,
      startDate: new Date().toISOString().split('T')[0],
      duration: 30
    });
  };

  const handleDayComplete = (dayKey: string) => {
    setCompletedDays(prev => new Set(prev).add(dayKey));
  };

  const downloadPlan = () => {
    const planData = {
      personalizedPlan,
      selectedTechniques,
      completedDays: Array.from(completedDays),
      created: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(planData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appreciation-practice-plan-${new Date().toISOString().split('T')[0]}.json`;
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
            <Heart className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Interactive Worksheet</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Daily Appreciation Practice Guide
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">15 min setup</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">30 techniques available</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-teal-50 to-rose-50 dark:from-teal-900/20 dark:to-rose-900/20 border border-teal-200 dark:border-teal-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Build a sustainable gratitude practice that strengthens your relationship bonds. Choose from 30 different 
              appreciation techniques organized by category, create your personalized plan, and track your progress 
              through a transformative 30-day journey.
            </p>
          </div>
        </header>

        {/* Step 1: Technique Selection */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8">
              Step 1: Choose Your Appreciation Techniques
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Select 5-10 techniques that resonate with you. You'll use these to create your personalized 30-day practice plan.
            </p>

            <div className="space-y-8">
              {appreciationCategories.map((category, categoryIndex) => {
                const IconComponent = category.icon;
                return (
                  <div key={categoryIndex} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                    <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${category.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${category.color}`}>
                          <IconComponent className={`h-6 w-6 ${category.color.split(' ')[0]}`} />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {category.category}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">{category.description}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="space-y-4">
                        {category.techniques.map((technique, techniqueIndex) => (
                          <div
                            key={techniqueIndex}
                            className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                              selectedTechniques.includes(technique.name)
                                ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                            }`}
                            onClick={() => handleTechniqueToggle(technique.name)}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-gray-900 dark:text-white">{technique.name}</h4>
                              <div className="flex items-center gap-2">
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  technique.difficulty === 'Beginner' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' :
                                  technique.difficulty === 'Intermediate' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400' :
                                  'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                                }`}>
                                  {technique.difficulty}
                                </span>
                                <div className={`w-5 h-5 rounded border-2 transition-colors ${
                                  selectedTechniques.includes(technique.name)
                                    ? 'bg-teal-600 border-teal-600'
                                    : 'border-gray-300 dark:border-gray-600'
                                }`}>
                                  {selectedTechniques.includes(technique.name) && (
                                    <CheckCircle className="w-3 h-3 text-white m-0.5" />
                                  )}
                                </div>
                              </div>
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{technique.description}</p>
                            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                              <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">EXAMPLE:</p>
                              <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{technique.example}"</p>
                            </div>
                            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
                              <span>Frequency: {technique.frequency}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedTechniques.length > 0 && (
              <div className="mt-8 p-6 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Selected Techniques ({selectedTechniques.length})
                </h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedTechniques.map((technique, index) => (
                    <span
                      key={index}
                      className="bg-teal-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
                    >
                      {technique}
                      <button
                        onClick={() => handleTechniqueToggle(technique)}
                        className="hover:bg-teal-700 rounded-full p-0.5"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <button
                  onClick={handleCreatePlan}
                  className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Create My Personalized Plan
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Step 2: Personalized Plan */}
        {personalizedPlan && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                  Your 30-Day Appreciation Plan
                </h2>
                <button
                  onClick={downloadPlan}
                  className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Plan
                </button>
              </div>

              {/* 30-Day Challenge Overview */}
              <div className="grid md:grid-cols-4 gap-4 mb-8">
                {thirtyDayChallenge.map((week, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                      currentWeek === week.week
                        ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                    onClick={() => setCurrentWeek(week.week)}
                  >
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-white">Week {week.week}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{week.focus}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">{week.goal}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Daily Tracking */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Week {currentWeek} Daily Tracker
                </h3>
                
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: 7 }, (_, index) => {
                    const dayKey = `week${currentWeek}-day${index + 1}`;
                    const isCompleted = completedDays.has(dayKey);
                    
                    return (
                      <div key={index} className="text-center">
                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Day {index + 1}
                        </div>
                        <button
                          onClick={() => handleDayComplete(dayKey)}
                          className={`w-12 h-12 rounded-full border-2 transition-all duration-200 ${
                            isCompleted
                              ? 'bg-green-600 border-green-600 text-white'
                              : 'border-gray-300 dark:border-gray-600 hover:border-green-300 dark:hover:border-green-600 text-gray-400'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle className="h-6 w-6 mx-auto" />
                          ) : (
                            <div className="w-2 h-2 bg-gray-400 rounded-full mx-auto"></div>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                    Week {currentWeek} Focus: {thirtyDayChallenge[currentWeek - 1].focus}
                  </h4>
                  <p className="text-blue-800 dark:text-blue-300 text-sm">
                    {thirtyDayChallenge[currentWeek - 1].goal}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Quick Start Guide */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-8 border border-amber-200 dark:border-amber-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Quick Start: 5-Minute Daily Practice
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-amber-600">1</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Notice</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Pay attention to one specific thing your partner did, said, or demonstrated today.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-amber-600">2</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Express</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Share your appreciation specifically and genuinely, explaining why it mattered to you.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-amber-600">3</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Connect</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Notice how expressing appreciation affects both your mood and your partner's response.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Advanced Techniques */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Advanced Appreciation Strategies
            </h2>
            
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
                  <h3 className="font-semibold text-purple-900 dark:text-purple-300 mb-3">Written Appreciation</h3>
                  <ul className="text-sm text-purple-800 dark:text-purple-300 space-y-1">
                    <li>• Write weekly appreciation letters</li>
                    <li>• Leave surprise notes in unexpected places</li>
                    <li>• Create appreciation lists for anniversaries</li>
                    <li>• Send appreciation texts at random times</li>
                  </ul>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-6 border border-green-200 dark:border-green-800">
                  <h3 className="font-semibold text-green-900 dark:text-green-300 mb-3">Public Appreciation</h3>
                  <ul className="text-sm text-green-800 dark:text-green-300 space-y-1">
                    <li>• Express appreciation in front of friends/family</li>
                    <li>• Share gratitude on social media (if comfortable)</li>
                    <li>• Thank your partner in group settings</li>
                    <li>• Brag about your partner to others</li>
                  </ul>
                </div>
              </div>

              <div className="bg-rose-50 dark:bg-rose-900/20 rounded-lg p-6 border border-rose-200 dark:border-rose-800">
                <h3 className="font-semibold text-rose-900 dark:text-rose-300 mb-3">
                  Physical Appreciation Expressions
                </h3>
                <div className="grid md:grid-cols-3 gap-4 text-sm text-rose-800 dark:text-rose-300">
                  <div>
                    <p className="font-medium mb-1">Touch:</p>
                    <ul className="space-y-1">
                      <li>• Appreciation hugs</li>
                      <li>• Hand holding with gratitude</li>
                      <li>• Back rubs while expressing thanks</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Gifts:</p>
                    <ul className="space-y-1">
                      <li>• Small meaningful tokens</li>
                      <li>• Favorite treats or coffee</li>
                      <li>• Flowers with appreciation notes</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Actions:</p>
                    <ul className="space-y-1">
                      <li>• Do their chores as appreciation</li>
                      <li>• Plan their favorite activities</li>
                      <li>• Give time and space they value</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Award className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Ready to Transform Your Relationship?
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              While appreciation practices are powerful, our comprehensive assessment provides personalized 
              recommendations for all areas of your relationship, including specific gratitude practices 
              tailored to your unique dynamic.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Personalized Recommendations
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

export default DailyAppreciationGuide;