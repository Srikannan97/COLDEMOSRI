import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Play, 
  Heart, 
  MessageCircle, 
  Clock, 
  CheckCircle,
  Target,
  Gift,
  Users,
  Hand,
  Award,
  Star
} from 'lucide-react';

const LoveLanguagesGuide: React.FC = () => {
  const navigate = useNavigate();
  const [currentSegment, setCurrentSegment] = useState(1);
  const [quizResponses, setQuizResponses] = useState<Record<string, string>>({});
  const [partnerQuizResponses, setPartnerQuizResponses] = useState<Record<string, string>>({});

  const loveLanguages = [
    {
      language: "Words of Affirmation",
      icon: MessageCircle,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      description: "Verbal and written expressions of love, appreciation, and encouragement",
      examples: [
        "\"I'm so proud of how hard you've been working\"",
        "\"You make me feel so loved and secure\"",
        "\"I notice how patient you are with others - it's one of the things I love about you\"",
        "Leaving encouraging notes or sending supportive texts"
      ],
      whenToUse: [
        "When your partner achieves something or works hard",
        "During stressful times to provide encouragement",
        "To acknowledge character traits you admire",
        "When you notice positive changes or growth"
      ],
      commonMistakes: [
        "Generic compliments instead of specific observations",
        "Only expressing appreciation when you want something",
        "Criticism that overshadows positive words",
        "Assuming your partner knows how you feel without saying it"
      ]
    },
    {
      language: "Quality Time",
      icon: Users,
      color: "text-green-600 bg-green-50 border-green-200",
      description: "Focused attention and meaningful shared experiences",
      examples: [
        "Device-free dinner conversations",
        "Taking walks together with intentional dialogue",
        "Shared hobbies or activities you both enjoy",
        "Regular date nights with planning and anticipation"
      ],
      whenToUse: [
        "When life gets busy and you feel disconnected",
        "During relationship transitions or changes",
        "To celebrate milestones or achievements together",
        "As regular relationship maintenance and connection"
      ],
      commonMistakes: [
        "Being physically present but mentally elsewhere",
        "Multitasking during 'quality time'",
        "Assuming quantity of time equals quality",
        "Not planning or prioritizing time together"
      ]
    },
    {
      language: "Acts of Service",
      icon: Hand,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      description: "Helpful actions that make your partner's life easier or better",
      examples: [
        "Doing chores without being asked",
        "Running errands to save your partner time",
        "Preparing your partner's favourite meal",
        "Taking care of responsibilities when your partner is stressed"
      ],
      whenToUse: [
        "When your partner is overwhelmed or stressed",
        "During busy periods or major life events",
        "To show support for your partner's goals",
        "As ongoing expressions of care and consideration"
      ],
      commonMistakes: [
        "Doing things your way instead of how your partner prefers",
        "Expecting immediate recognition or gratitude",
        "Using acts of service to avoid emotional intimacy",
        "Only helping when asked instead of anticipating needs"
      ]
    },
    {
      language: "Physical Touch",
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      description: "Appropriate physical affection and non-sexual touch",
      examples: [
        "Holding hands while walking or watching TV",
        "Hugs when greeting, leaving, or during emotional moments",
        "Back rubs or shoulder massage during stress",
        "Cuddling while talking or relaxing together"
      ],
      whenToUse: [
        "During emotional conversations for comfort",
        "When reuniting after time apart",
        "During stressful situations for reassurance",
        "As regular daily connection rituals"
      ],
      commonMistakes: [
        "Assuming touch is always welcome without checking",
        "Only initiating touch when wanting intimacy",
        "Ignoring your partner's touch preferences or boundaries",
        "Using touch to avoid verbal communication"
      ]
    },
    {
      language: "Receiving Gifts",
      icon: Gift,
      color: "text-purple-600 bg-purple-50 border-purple-200",
      description: "Thoughtful symbols of love and consideration",
      examples: [
        "Small surprise gifts that show you were thinking of them",
        "Bringing home their favourite treat or coffee",
        "Handmade items or personal, meaningful tokens",
        "Gifts that support their interests or goals"
      ],
      whenToUse: [
        "When you see something that reminds you of your partner",
        "During challenging times to show support",
        "To celebrate achievements or milestones",
        "As surprise gestures to brighten their day"
      ],
      commonMistakes: [
        "Focusing on expensive items instead of thoughtfulness",
        "Giving gifts you would want instead of what they would appreciate",
        "Using gifts to apologize instead of addressing issues",
        "Only giving gifts on special occasions"
      ]
    }
  ];

  const quizQuestions = [
    {
      id: "stress_support",
      question: "When your partner is stressed, what would be most meaningful to them?",
      options: [
        { value: "words", text: "Hearing encouraging words and emotional support" },
        { value: "time", text: "Having your undivided attention and presence" },
        { value: "service", text: "You taking care of tasks to reduce their burden" },
        { value: "touch", text: "Physical comfort like hugs or back rubs" },
        { value: "gifts", text: "A thoughtful surprise that shows you care" }
      ]
    },
    {
      id: "appreciation_preference",
      question: "Your partner feels most appreciated when you:",
      options: [
        { value: "words", text: "Tell them specifically what you love about them" },
        { value: "time", text: "Plan special time together doing something they enjoy" },
        { value: "service", text: "Do something helpful without them asking" },
        { value: "touch", text: "Show affection through physical closeness" },
        { value: "gifts", text: "Surprise them with something meaningful" }
      ]
    },
    {
      id: "conflict_comfort",
      question: "After a disagreement, your partner reconnects best through:",
      options: [
        { value: "words", text: "Verbal acknowledgment and discussion" },
        { value: "time", text: "Spending quality time together" },
        { value: "service", text: "Helpful actions that show care" },
        { value: "touch", text: "Physical affection and closeness" },
        { value: "gifts", text: "A peace offering or thoughtful gesture" }
      ]
    },
    {
      id: "celebration_preference",
      question: "When celebrating achievements, your partner most enjoys:",
      options: [
        { value: "words", text: "Hearing how proud you are of them" },
        { value: "time", text: "Celebrating together with focused attention" },
        { value: "service", text: "You handling responsibilities so they can relax" },
        { value: "touch", text: "Physical celebration like hugs and high-fives" },
        { value: "gifts", text: "A meaningful gift that commemorates the achievement" }
      ]
    },
    {
      id: "daily_love",
      question: "Your partner feels most loved in daily life when you:",
      options: [
        { value: "words", text: "Regularly express love and appreciation verbally" },
        { value: "time", text: "Prioritize time together in your daily routine" },
        { value: "service", text: "Help with daily tasks and responsibilities" },
        { value: "touch", text: "Include physical affection in daily interactions" },
        { value: "gifts", text: "Occasionally surprise them with small thoughtful items" }
      ]
    }
  ];

  const handleQuizResponse = (questionId: string, value: string, isPartner: boolean = false) => {
    if (isPartner) {
      setPartnerQuizResponses(prev => ({ ...prev, [questionId]: value }));
    } else {
      setQuizResponses(prev => ({ ...prev, [questionId]: value }));
    }
  };

  const calculateLoveLanguage = (responses: Record<string, string>) => {
    const counts = { words: 0, time: 0, service: 0, touch: 0, gifts: 0 };
    
    Object.values(responses).forEach(response => {
      if (counts.hasOwnProperty(response)) {
        counts[response as keyof typeof counts]++;
      }
    });

    const sortedLanguages = Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .map(([language, count]) => ({ language, count }));

    return sortedLanguages;
  };

  const segments = [
    { title: "Introduction to Love Languages", duration: "2:30" },
    { title: "Words of Affirmation in Action", duration: "2:15" },
    { title: "Quality Time Deep Dive", duration: "2:45" },
    { title: "Acts of Service Examples", duration: "2:20" },
    { title: "Physical Touch Guidelines", duration: "1:50" },
    { title: "Receiving Gifts Thoughtfully", duration: "1:40" },
    { title: "Love Language Quiz", duration: "3:00" },
    { title: "Creating Your Action Plan", duration: "2:10" }
  ];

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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Video Guide</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Guide Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Star className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Love Languages</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Love Languages in Action: Real Examples
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">12 min watch</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">Interactive quiz included</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              See how understanding love languages transforms relationship dynamics with real couple stories and examples. 
              This interactive guide includes a comprehensive quiz to identify both your and your partner's primary 
              love languages, plus specific action plans for each combination.
            </p>
          </div>
        </header>

        {/* Video Segments */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Video Player Simulation */}
            <div className="bg-gradient-to-br from-purple-900 to-pink-900 aspect-video flex items-center justify-center relative">
              <div className="text-center text-white">
                <h2 className="text-2xl font-bold mb-4">Segment {currentSegment}: {segments[currentSegment - 1]?.title}</h2>
                <div className="flex items-center justify-center gap-4">
                  <button className="bg-white/20 hover:bg-white/30 text-white p-4 rounded-full transition-colors">
                    <Play className="h-8 w-8" />
                  </button>
                </div>
                <div className="mt-4 text-sm text-gray-300">
                  {segments[currentSegment - 1]?.duration}
                </div>
              </div>
              
              {/* Segment Progress */}
              <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-black/50 rounded-lg p-3">
                  <div className="flex justify-between text-white text-sm mb-2">
                    <span>Segment {currentSegment} of {segments.length}</span>
                    <span>{segments[currentSegment - 1]?.duration}</span>
                  </div>
                  <div className="w-full bg-gray-600 rounded-full h-1">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-1 rounded-full w-2/3"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Video Navigation */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 dark:text-white">Video Segments</h3>
                <div className="flex gap-2">
                  {currentSegment > 1 && (
                    <button
                      onClick={() => setCurrentSegment(currentSegment - 1)}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                    >
                      Previous
                    </button>
                  )}
                  {currentSegment < segments.length && (
                    <button
                      onClick={() => setCurrentSegment(currentSegment + 1)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                    >
                      Next Segment
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Love Language Details */}
            <div className="p-8">
              {currentSegment >= 2 && currentSegment <= 6 && (
                <div className="space-y-6">
                  {(() => {
                    const languageIndex = currentSegment - 2;
                    const language = loveLanguages[languageIndex];
                    if (!language) return null;
                    
                    const IconComponent = language.icon;
                    
                    return (
                      <div>
                        <div className={`rounded-xl p-6 mb-6 ${language.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${language.color}`}>
                              <IconComponent className={`h-6 w-6 ${language.color.split(' ')[0]}`} />
                            </div>
                            <div>
                              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                {language.language}
                              </h3>
                              <p className="text-gray-600 dark:text-gray-400">{language.description}</p>
                            </div>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Examples</h4>
                            <div className="space-y-2">
                              {language.examples.map((example, index) => (
                                <div key={index} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                                  <p className="text-sm text-green-800 dark:text-green-300">{example}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">When to Use</h4>
                            <div className="space-y-2">
                              {language.whenToUse.map((situation, index) => (
                                <div key={index} className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                  <p className="text-sm text-blue-800 dark:text-blue-300">{situation}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Avoid These Mistakes</h4>
                            <div className="space-y-2">
                              {language.commonMistakes.map((mistake, index) => (
                                <div key={index} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                  <p className="text-sm text-red-800 dark:text-red-300">{mistake}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Love Language Quiz */}
              {currentSegment === 7 && (
                <div className="space-y-8">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                      Interactive Love Language Quiz
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Answer these questions to identify your partner's primary love language
                    </p>
                  </div>

                  {quizQuestions.map((question, index) => (
                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
                        {index + 1}. {question.question}
                      </h4>
                      <div className="space-y-3">
                        {question.options.map((option, optionIndex) => (
                          <button
                            key={optionIndex}
                            onClick={() => handleQuizResponse(question.id, option.value)}
                            className={`w-full p-4 text-left border-2 rounded-lg transition-all duration-200 ${
                              quizResponses[question.id] === option.value
                                ? 'border-purple-300 dark:border-purple-600 bg-purple-50 dark:bg-purple-900/20 text-purple-600'
                                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {option.text}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  {Object.keys(quizResponses).length === quizQuestions.length && (
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                      <h4 className="font-semibold text-purple-900 dark:text-purple-300 mb-4">
                        Your Partner's Likely Love Language
                      </h4>
                      {(() => {
                        const results = calculateLoveLanguage(quizResponses);
                        const topLanguage = results[0];
                        const languageMap = {
                          words: "Words of Affirmation",
                          time: "Quality Time", 
                          service: "Acts of Service",
                          touch: "Physical Touch",
                          gifts: "Receiving Gifts"
                        };
                        
                        return (
                          <div className="space-y-3">
                            <div className="text-lg font-semibold text-purple-800 dark:text-purple-200">
                              Primary: {languageMap[topLanguage.language as keyof typeof languageMap]} ({topLanguage.count}/5 responses)
                            </div>
                            <div className="text-sm text-purple-700 dark:text-purple-300">
                              Secondary languages: {results.slice(1, 3).map(r => languageMap[r.language as keyof typeof languageMap]).join(', ')}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {/* Action Plan */}
              {currentSegment === 8 && (
                <div className="space-y-8">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                      Your Love Language Action Plan
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Based on your quiz results, here's your personalized plan for the next 30 days
                    </p>
                  </div>

                  {Object.keys(quizResponses).length === quizQuestions.length && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                      {(() => {
                        const results = calculateLoveLanguage(quizResponses);
                        const primaryLanguage = results[0].language;
                        const languageData = loveLanguages.find(l => 
                          l.language.toLowerCase().includes(primaryLanguage) ||
                          primaryLanguage === 'words' && l.language.includes('Affirmation') ||
                          primaryLanguage === 'time' && l.language.includes('Time') ||
                          primaryLanguage === 'service' && l.language.includes('Service') ||
                          primaryLanguage === 'touch' && l.language.includes('Touch') ||
                          primaryLanguage === 'gifts' && l.language.includes('Gifts')
                        );

                        if (!languageData) return null;

                        return (
                          <div className="space-y-6">
                            <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
                              <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                Your Partner's Primary Love Language
                              </h4>
                              <div className="text-2xl font-bold text-purple-600 mb-2">
                                {languageData.language}
                              </div>
                              <p className="text-gray-600 dark:text-gray-400 text-sm">
                                {languageData.description}
                              </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                              <div>
                                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">This Week's Actions</h4>
                                <div className="space-y-2">
                                  {languageData.examples.slice(0, 3).map((example, index) => (
                                    <div key={index} className="flex items-start gap-2 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                                      <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                                      <span className="text-sm text-teal-800 dark:text-teal-300">{example}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Best Opportunities</h4>
                                <div className="space-y-2">
                                  {languageData.whenToUse.slice(0, 3).map((opportunity, index) => (
                                    <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                      <Target className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                      <span className="text-sm text-blue-800 dark:text-blue-300">{opportunity}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Award className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Master All Five Love Languages
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Understanding love languages is just the beginning. Our comprehensive relationship assessment 
              helps you apply love language insights along with communication, conflict resolution, and 
              intimacy building strategies.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Complete Relationship Analysis
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                More Video Guides
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoveLanguagesGuide;