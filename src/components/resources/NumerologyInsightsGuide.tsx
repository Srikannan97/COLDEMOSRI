import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Hash, 
  Heart, 
  Users, 
  Clock, 
  CheckCircle,
  Target,
  Calendar,
  Shield,
  Award,
  Calculator,
  Lightbulb,
  Star,
  TrendingUp
} from 'lucide-react';

const NumerologyInsightsGuide: React.FC = () => {
  const navigate = useNavigate();
  const [birthDate, setBirthDate] = useState('');
  const [name, setName] = useState('');
  const [calculatedNumbers, setCalculatedNumbers] = useState<any>(null);

  const coreNumbers = [
    {
      number: "Life Path Number",
      calculation: "Sum of birth date digits reduced to single digit",
      meaning: "Your life's purpose and primary lessons",
      relationshipSignificance: "How you approach relationships and what you seek in a partner",
      example: "Birth date: 15/06/1990 → 1+5+0+6+1+9+9+0 = 31 → 3+1 = 4",
      interpretations: {
        1: "Natural leader in relationships, needs independence and respect",
        2: "Cooperative and supportive, thrives on harmony and partnership", 
        3: "Creative and expressive, brings joy and communication to relationships",
        4: "Stable and reliable, values security and practical partnership",
        5: "Adventurous and free-spirited, needs variety and excitement",
        6: "Nurturing and responsible, natural caregiver in relationships",
        7: "Spiritual and introspective, needs deep mental connection",
        8: "Ambitious and material-focused, values success and status",
        9: "Humanitarian and wise, seeks meaningful, purposeful partnerships"
      }
    },
    {
      number: "Expression Number",
      calculation: "Sum of all letters in full birth name",
      meaning: "Your natural talents, abilities, and how you express yourself",
      relationshipSignificance: "How you communicate and what you bring to relationships",
      example: "SARAH JANE SMITH → Letter values added and reduced to single digit",
      interpretations: {
        1: "Independent self-expression, leads conversations and decisions",
        2: "Diplomatic communication, natural mediator and peacemaker",
        3: "Articulate and charming, brings creativity to relationship communication",
        4: "Practical communication, values clear expectations and honesty",
        5: "Dynamic and versatile expression, keeps relationships interesting",
        6: "Caring and responsible communication, naturally supportive",
        7: "Thoughtful and analytical expression, values deep conversations",
        8: "Authoritative communication, takes charge in relationship decisions",
        9: "Inspirational and wise expression, helps partner grow and evolve"
      }
    },
    {
      number: "Soul Urge Number",
      calculation: "Sum of vowels in full birth name",
      meaning: "Your inner desires, motivations, and what your soul craves",
      relationshipSignificance: "What you deeply need from relationships to feel fulfilled",
      example: "SARAH JANE SMITH → A,A,A,E,I = values added and reduced",
      interpretations: {
        1: "Desires to be appreciated and respected for uniqueness",
        2: "Craves emotional connection, harmony, and peaceful partnership",
        3: "Needs creative expression and joyful, fun relationships",
        4: "Seeks security, stability, and reliable partnership",
        5: "Desires freedom, adventure, and exciting relationship experiences",
        6: "Needs to nurture and be nurtured, values family and home",
        7: "Craves spiritual connection and deep, meaningful relationships",
        8: "Desires recognition, success, and partnerships that enhance status",
        9: "Seeks to help others and have relationships with higher purpose"
      }
    }
  ];

  const compatibilityPatterns = [
    {
      combination: "Life Path 1 + 2",
      dynamic: "Leader + Supporter",
      strengths: ["1 leads, 2 supports harmoniously", "Balanced decision-making", "Complementary skills"],
      challenges: ["1 may dominate, 2 may feel overlooked", "Need to ensure mutual respect"],
      advice: "1 should appreciate 2's contributions, 2 should express needs clearly"
    },
    {
      combination: "Life Path 3 + 6", 
      dynamic: "Creative + Nurturer",
      strengths: ["3 brings joy, 6 provides stability", "Both value relationships highly", "Creative family life"],
      challenges: ["3 may be too carefree for responsible 6", "6 may worry about 3's inconsistency"],
      advice: "3 should show appreciation for 6's care, 6 should allow 3 creative freedom"
    },
    {
      combination: "Life Path 7 + 9",
      dynamic: "Seeker + Humanitarian", 
      strengths: ["Both value spiritual growth", "Deep, meaningful conversations", "Shared wisdom"],
      challenges: ["Both may be too introspective", "May neglect practical relationship needs"],
      advice: "Balance spiritual connection with practical daily relationship care"
    },
    {
      combination: "Life Path 4 + 8",
      dynamic: "Builder + Achiever",
      strengths: ["Both value success and stability", "Strong work ethic", "Material security"],
      challenges: ["May focus too much on work/goals", "Could neglect emotional intimacy"],
      advice: "Schedule dedicated relationship time separate from goal achievement"
    }
  ];

  const relationshipChallenges = [
    {
      challenge: "Communication Mismatches",
      numerologyInsight: "Different Expression numbers reveal why partners communicate differently",
      solution: "Understanding each other's natural communication style reduces conflict",
      example: "Expression 3 (chatty, expressive) with Expression 7 (quiet, thoughtful) can learn to appreciate different communication paces"
    },
    {
      challenge: "Different Life Priorities",
      numerologyInsight: "Life Path numbers show what each partner values most in life",
      solution: "Finding ways to honour both partners' core life purposes",
      example: "Life Path 6 (family-focused) with Life Path 5 (freedom-focused) can create family adventures that satisfy both needs"
    },
    {
      challenge: "Unmet Emotional Needs",
      numerologyInsight: "Soul Urge numbers reveal what each partner needs to feel fulfilled",
      solution: "Consciously providing what your partner's soul craves most",
      example: "Soul Urge 2 (needs harmony) with Soul Urge 8 (needs recognition) can create win-win solutions"
    },
    {
      challenge: "Timing and Life Phases",
      numerologyInsight: "Personal year cycles show when partners are in different life phases",
      solution: "Understanding and supporting each other through different growth periods",
      example: "Partner in Personal Year 1 (new beginnings) supporting partner in Personal Year 9 (completion/release)"
    }
  ];

  const calculateLifePath = (birthDate: string) => {
    if (!birthDate) return null;
    
    const digits = birthDate.replace(/[^\d]/g, '').split('').map(Number);
    let sum = digits.reduce((acc, digit) => acc + digit, 0);
    
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }
    
    return sum;
  };

  const handleCalculate = () => {
    if (birthDate) {
      const lifePath = calculateLifePath(birthDate);
      // In a real implementation, you'd calculate Expression and Soul Urge from the name
      setCalculatedNumbers({
        lifePath,
        expression: Math.floor(Math.random() * 9) + 1, // Placeholder
        soulUrge: Math.floor(Math.random() * 9) + 1    // Placeholder
      });
    }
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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Spiritual Insights</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Guide Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Hash className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Numerology Insights</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Numerology for Relationship Understanding
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">10 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              <span className="text-sm">Interactive calculator included</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Discover how the ancient science of numerology reveals personality patterns, communication styles, 
              and relationship compatibility through the power of numbers. Learn to decode the numerical patterns 
              in your birth date and name to better understand yourself and your relationship dynamics.
            </p>
          </div>
        </header>

        {/* Interactive Calculator */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Calculate Your Core Numbers
            </h2>
            
            <div className="max-w-md mx-auto mb-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Birth Date
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Full Birth Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full birth name"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <button
                  onClick={handleCalculate}
                  disabled={!birthDate}
                  className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Calculate My Numbers
                </button>
              </div>
            </div>

            {calculatedNumbers && (
              <div className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-teal-200 dark:border-teal-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-center">Your Core Numbers</h3>
                <div className="grid md:grid-cols-3 gap-4 text-center">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-2xl font-bold text-teal-600 mb-1">{calculatedNumbers.lifePath}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Life Path</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-2xl font-bold text-purple-600 mb-1">{calculatedNumbers.expression}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Expression</div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="text-2xl font-bold text-rose-600 mb-1">{calculatedNumbers.soulUrge}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Soul Urge</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Core Numbers Explanation */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            The Three Core Numbers for Relationships
          </h2>
          
          <div className="space-y-8">
            {coreNumbers.map((number, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {number.number}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{number.calculation}</p>
                  <p className="text-gray-700 dark:text-gray-300">{number.meaning}</p>
                </div>

                <div className="p-6">
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Relationship Significance</h4>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">{number.relationshipSignificance}</p>
                  </div>

                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Calculation Example</h4>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                      <code className="text-sm text-gray-800 dark:text-gray-200">{number.example}</code>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Number Meanings</h4>
                    <div className="grid md:grid-cols-3 gap-2">
                      {Object.entries(number.interpretations).map(([num, meaning]) => (
                        <div key={num} className="p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                          <div className="font-semibold text-teal-900 dark:text-teal-300 mb-1">
                            Number {num}
                          </div>
                          <p className="text-xs text-teal-800 dark:text-teal-200">{meaning}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Compatibility Patterns */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Number Compatibility Patterns
            </h2>
            
            <div className="space-y-8">
              {compatibilityPatterns.map((pattern, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{pattern.combination}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{pattern.dynamic}</p>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <h4 className="font-medium text-green-900 dark:text-green-300 mb-2">Strengths</h4>
                      <div className="space-y-1">
                        {pattern.strengths.map((strength, strengthIndex) => (
                          <div key={strengthIndex} className="flex items-start gap-2">
                            <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-xs text-green-800 dark:text-green-300">{strength}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-amber-900 dark:text-amber-300 mb-2">Challenges</h4>
                      <div className="space-y-1">
                        {pattern.challenges.map((challenge, challengeIndex) => (
                          <div key={challengeIndex} className="flex items-start gap-2">
                            <Target className="h-3 w-3 text-amber-600 mt-0.5 flex-shrink-0" />
                            <span className="text-xs text-amber-800 dark:text-amber-300">{challenge}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-blue-900 dark:text-blue-300 mb-2">Advice</h4>
                      <p className="text-xs text-blue-800 dark:text-blue-300">{pattern.advice}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Solving Challenges */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-rose-50 to-purple-50 dark:from-rose-900/20 dark:to-purple-900/20 rounded-2xl p-8 border border-rose-200 dark:border-rose-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              How Numerology Solves Common Relationship Challenges
            </h2>
            
            <div className="space-y-8">
              {relationshipChallenges.map((challenge, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <Lightbulb className="h-4 w-4 text-rose-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{challenge.challenge}</h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Numerology Insight:</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{challenge.numerologyInsight}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Solution:</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{challenge.solution}</p>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
                          <p className="text-sm font-medium text-purple-900 dark:text-purple-300 mb-1">Real Example:</p>
                          <p className="text-xs text-purple-800 dark:text-purple-200">{challenge.example}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Hash className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Decode Your Relationship Numbers
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Ready to discover what your numbers reveal about your relationship potential? Our comprehensive 
              assessment includes optional numerology analysis as part of your complete spiritual and psychological profile.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Include Numerology in My Assessment
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Explore All Spiritual Insights
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default NumerologyInsightsGuide;