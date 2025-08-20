import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Star, 
  Heart, 
  Users, 
  Clock, 
  CheckCircle,
  Target,
  Calendar,
  Sun,
  Moon,
  Shield,
  Award,
  MapPin,
  Timer,
  Lightbulb
} from 'lucide-react';

const VedicAstrologyGuide: React.FC = () => {
  const navigate = useNavigate();
  const [selectedExample, setSelectedExample] = useState<number | null>(null);

  const zodiacSigns = [
    {
      sign: "Aries (Mesha)",
      element: "Fire",
      dates: "March 21 - April 19",
      relationshipTraits: ["Direct communicator", "Values honesty", "Needs independence", "Passionate lover"],
      compatibility: "Best with Leo, Sagittarius (fire signs) and Gemini, Aquarius (air signs)",
      challenges: "May be impatient with slower-paced partners"
    },
    {
      sign: "Taurus (Vrishabha)", 
      element: "Earth",
      dates: "April 20 - May 20",
      relationshipTraits: ["Loyal and devoted", "Values stability", "Sensual nature", "Protective partner"],
      compatibility: "Harmonises with Virgo, Capricorn (earth signs) and Cancer, Pisces (water signs)",
      challenges: "Can be possessive or resistant to change"
    },
    {
      sign: "Gemini (Mithuna)",
      element: "Air", 
      dates: "May 21 - June 20",
      relationshipTraits: ["Excellent communicator", "Needs mental stimulation", "Adaptable", "Socially oriented"],
      compatibility: "Connects with Libra, Aquarius (air signs) and Aries, Leo (fire signs)",
      challenges: "May seem inconsistent or need too much variety"
    },
    {
      sign: "Cancer (Karka)",
      element: "Water",
      dates: "June 21 - July 22", 
      relationshipTraits: ["Emotionally intuitive", "Nurturing nature", "Values home/family", "Deeply caring"],
      compatibility: "Bonds with Scorpio, Pisces (water signs) and Taurus, Virgo (earth signs)",
      challenges: "Can be overly sensitive or moody"
    }
  ];

  const vedicConcepts = [
    {
      concept: "Kundali Matching (Gun Milan)",
      description: "Traditional 36-point compatibility system",
      factors: [
        "Varna (spiritual compatibility) - 1 point",
        "Vashya (dominance compatibility) - 2 points", 
        "Tara (birth star compatibility) - 3 points",
        "Yoni (sexual compatibility) - 4 points",
        "Graha Maitri (planetary friendship) - 5 points",
        "Gana (temperament match) - 6 points",
        "Rashi (moon sign harmony) - 7 points",
        "Nadi (health and progeny) - 8 points"
      ],
      interpretation: [
        "18-24 points: Average compatibility",
        "25-32 points: Good compatibility", 
        "33-36 points: Excellent compatibility",
        "Below 18 points: Significant challenges (careful consideration needed)"
      ]
    },
    {
      concept: "Planetary Influences on Relationships",
      description: "How different planets affect relationship dynamics",
      factors: [
        "Venus (Shukra): Love, romance, and attraction",
        "Mars (Mangal): Passion, conflict, and sexual energy",
        "Moon (Chandra): Emotions, intuition, and comfort",
        "Mercury (Budha): Communication and intellectual connection",
        "Jupiter (Guru): Wisdom, growth, and spiritual connection",
        "Saturn (Shani): Commitment, responsibility, and long-term stability"
      ],
      interpretation: [
        "Strong Venus: Natural romantic and harmonious relationships",
        "Mars dominance: Passionate but potentially volatile relationships",
        "Moon emphasis: Emotionally nurturing and intuitive partnerships",
        "Mercury focus: Communication-based and intellectually stimulating bonds"
      ]
    },
    {
      concept: "Dasha Periods and Relationship Timing",
      description: "Planetary periods that influence relationship phases",
      factors: [
        "Venus Dasha: Prime time for love, marriage, and relationship harmony",
        "Mars Dasha: Period of passionate relationships but potential conflicts",
        "Moon Dasha: Focus on emotional security and family matters",
        "Jupiter Dasha: Spiritual growth and wisdom in relationships",
        "Saturn Dasha: Testing period requiring commitment and patience",
        "Mercury Dasha: Communication-focused relationship development"
      ],
      interpretation: [
        "Favourable periods: Best times for marriage, commitment, major relationship decisions",
        "Challenging periods: Times requiring extra patience and understanding",
        "Neutral periods: Good for steady relationship maintenance and growth",
        "Transition periods: Natural times for relationship evolution and change"
      ]
    }
  ];

  const practicalBenefits = [
    {
      benefit: "Timing Guidance",
      icon: Timer,
      description: "Understanding when to make important relationship decisions",
      examples: [
        "Best periods for marriage or commitment ceremonies",
        "Times when patience and understanding are especially needed",
        "Optimal periods for resolving conflicts or having difficult conversations",
        "Favourable times for starting families or making major life changes together"
      ]
    },
    {
      benefit: "Compatibility Understanding",
      icon: Heart,
      description: "Deep insights into natural harmony and potential challenge areas",
      examples: [
        "Why you might naturally understand each other in some areas but clash in others",
        "Communication styles that work best for your astrological combination",
        "Areas where you complement each other vs. areas requiring conscious effort",
        "Understanding different emotional needs and expressions based on moon signs"
      ]
    },
    {
      benefit: "Personal Growth Insights",
      icon: Lightbulb,
      description: "Understanding individual tendencies and growth opportunities",
      examples: [
        "Natural relationship patterns and how to work with them consciously",
        "Areas where each partner can develop to support the relationship better",
        "Understanding why certain behaviours or situations trigger specific responses",
        "Spiritual lessons and growth opportunities within the relationship"
      ]
    }
  ];

  const birthDataRequirements = [
    {
      requirement: "Exact Birth Date",
      importance: "Essential",
      details: "Day, month, and year of birth",
      why: "Determines sun sign, moon sign, and planetary positions"
    },
    {
      requirement: "Precise Birth Time",
      importance: "Critical", 
      details: "Hour and minute of birth (as accurate as possible)",
      why: "Determines rising sign (Lagna) and house positions"
    },
    {
      requirement: "Birth Location",
      importance: "Essential",
      details: "City and country where you were born",
      why: "Accounts for geographic coordinates and time zone calculations"
    },
    {
      requirement: "Time Zone Information",
      importance: "Important",
      details: "Time zone offset at birth location during birth year",
      why: "Ensures accurate planetary position calculations"
    }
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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Spiritual Insights</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Guide Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Star className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Vedic Astrology</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Vedic Astrology for Relationship Compatibility
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">15 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="text-sm">Completely confidential</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Explore how the ancient science of Vedic astrology provides profound insights into relationship compatibility, 
              timing, and dynamics. Our expert astrologers use traditional techniques to help you understand your cosmic 
              connection and navigate relationship challenges with celestial wisdom.
            </p>
          </div>
        </header>

        {/* Zodiac Signs and Relationships */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Zodiac Signs in Relationships
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {zodiacSigns.map((sign, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
                  <div className="flex items-center gap-3">
                    <Star className="h-8 w-8 text-purple-600" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {sign.sign}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{sign.dates} • {sign.element} Element</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Relationship Traits</h4>
                    <div className="space-y-1">
                      {sign.relationshipTraits.map((trait, traitIndex) => (
                        <div key={traitIndex} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-purple-600 rounded-full"></div>
                          <span className="text-sm text-gray-700 dark:text-gray-300">{trait}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Compatibility</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{sign.compatibility}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Potential Challenges</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{sign.challenges}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Vedic Concepts */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Advanced Vedic Compatibility Analysis
            </h2>
            
            <div className="space-y-10">
              {vedicConcepts.map((concept, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-8 last:border-b-0">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{concept.concept}</h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-6">{concept.description}</p>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">Factors Analysed</h4>
                      <div className="space-y-2">
                        {concept.factors.map((factor, factorIndex) => (
                          <div key={factorIndex} className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <Target className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-blue-800 dark:text-blue-300">{factor}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">Interpretation Guide</h4>
                      <div className="space-y-2">
                        {concept.interpretation.map((interp, interpIndex) => (
                          <div key={interpIndex} className="flex items-start gap-2 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                            <Star className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-purple-800 dark:text-purple-300">{interp}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Practical Benefits */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-8 border border-amber-200 dark:border-amber-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              How Vedic Astrology Helps Your Relationship
            </h2>
            
            <div className="space-y-8">
              {practicalBenefits.map((benefit, index) => {
                const IconComponent = benefit.icon;
                return (
                  <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                        <IconComponent className="h-5 w-5 text-amber-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{benefit.benefit}</h3>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">{benefit.description}</p>
                    <div className="grid md:grid-cols-2 gap-3">
                      {benefit.examples.map((example, exampleIndex) => (
                        <div key={exampleIndex} className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                          <CheckCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-amber-800 dark:text-amber-300">{example}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Birth Data Requirements */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              What Information We Need for Your Chart
            </h2>
            
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 mb-8">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="h-5 w-5 text-blue-600" />
                <span className="font-semibold text-blue-900 dark:text-blue-300">Privacy Guarantee</span>
              </div>
              <p className="text-blue-800 dark:text-blue-300 text-sm">
                Your birth information is used solely for astrological calculation and is stored securely. 
                This data is never shared with your partner unless you explicitly choose to do so.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {birthDataRequirements.map((req, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                      req.importance === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' :
                      req.importance === 'Essential' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400' :
                      'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                    }`}>
                      {index + 1}
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{req.requirement}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      req.importance === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' :
                      req.importance === 'Essential' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400' :
                      'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                    }`}>
                      {req.importance}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">{req.details}</p>
                  <p className="text-gray-600 dark:text-gray-400 text-xs">{req.why}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Star className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Unlock Your Cosmic Relationship Blueprint
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Ready to discover what the stars reveal about your relationship? Our comprehensive assessment 
              includes optional Vedic astrology analysis as part of your complete spiritual and psychological profile.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Include Astrology in My Assessment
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

export default VedicAstrologyGuide;