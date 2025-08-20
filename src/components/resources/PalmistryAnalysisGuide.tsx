import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Hand, 
  Heart, 
  Users, 
  Clock, 
  CheckCircle,
  Target,
  Eye,
  Star,
  Shield,
  Award,
  Upload,
  Camera,
  Lightbulb
} from 'lucide-react';

const PalmistryAnalysisGuide: React.FC = () => {
  const navigate = useNavigate();
  const [selectedHandType, setSelectedHandType] = useState<string>('');
  const [palmFeatures, setPalmFeatures] = useState<Record<string, boolean>>({});

  const handTypes = [
    {
      type: "Earth Hand",
      icon: "🌍",
      characteristics: "Square palm, short fingers",
      personality: ["Practical and reliable", "Down-to-earth approach", "Values stability", "Action-oriented"],
      relationshipStyle: "Prefers consistent, steady relationships with clear expectations and minimal drama",
      compatibility: "Works well with other Earth hands and Water hands who appreciate stability"
    },
    {
      type: "Air Hand", 
      icon: "💨",
      characteristics: "Square palm, long fingers",
      personality: ["Intellectual and communicative", "Values mental connection", "Enjoys variety", "Socially oriented"],
      relationshipStyle: "Needs mental stimulation and communication; thrives on shared ideas and social activities",
      compatibility: "Connects well with Fire hands for excitement and other Air hands for intellectual compatibility"
    },
    {
      type: "Water Hand",
      icon: "🌊", 
      characteristics: "Rectangular palm, long fingers",
      personality: ["Emotionally intuitive", "Highly empathetic", "Values deep connection", "Sensitive to energy"],
      relationshipStyle: "Seeks emotional depth and spiritual connection; needs understanding and gentle communication",
      compatibility: "Harmonises with Earth hands for grounding and other Water hands for emotional understanding"
    },
    {
      type: "Fire Hand",
      icon: "🔥",
      characteristics: "Rectangular palm, short fingers", 
      personality: ["Passionate and energetic", "Action-focused", "Values adventure", "Natural leaders"],
      relationshipStyle: "Needs excitement and passion; appreciates spontaneity and shared adventures",
      compatibility: "Thrives with Air hands for mental stimulation and other Fire hands for shared intensity"
    }
  ];

  const palmLines = [
    {
      line: "Heart Line",
      location: "Top horizontal line across palm",
      relationshipMeaning: "Reveals emotional approach to love and relationships",
      interpretations: [
        { pattern: "Deep, clear line", meaning: "Strong emotional connections, capacity for deep love" },
        { pattern: "Curved upward", meaning: "Optimistic about love, expressive with emotions" },
        { pattern: "Multiple branches", meaning: "Multiple sources of emotional fulfillment" },
        { pattern: "Straight line", meaning: "Practical approach to love, steady emotions" }
      ]
    },
    {
      line: "Head Line", 
      location: "Middle horizontal line",
      relationshipMeaning: "Shows communication style and decision-making in relationships",
      interpretations: [
        { pattern: "Long, straight line", meaning: "Logical approach to relationship decisions" },
        { pattern: "Curved downward", meaning: "Creative, intuitive communication style" },
        { pattern: "Short line", meaning: "Decisive, direct communication preferences" },
        { pattern: "Forked ending", meaning: "Ability to see multiple perspectives" }
      ]
    },
    {
      line: "Life Line",
      location: "Curves around thumb base",
      relationshipMeaning: "Indicates energy levels and approach to life's challenges in relationships",
      interpretations: [
        { pattern: "Deep, unbroken line", meaning: "Strong vitality for relationship building" },
        { pattern: "Close to thumb", meaning: "Prefers close, intimate relationships" },
        { pattern: "Wide curve", meaning: "Adventurous, open to new relationship experiences" },
        { pattern: "Multiple lines", meaning: "Multiple sources of life energy and support" }
      ]
    },
    {
      line: "Fate Line",
      location: "Vertical line up centre of palm",
      relationshipMeaning: "Shows commitment patterns and relationship destiny",
      interpretations: [
        { pattern: "Strong, clear line", meaning: "Strong sense of relationship purpose and commitment" },
        { pattern: "Broken or fragmented", meaning: "Relationship growth through various life phases" },
        { pattern: "Multiple fate lines", meaning: "Ability to maintain multiple important relationships" },
        { pattern: "Absent or faint", meaning: "Creates own relationship path, independent spirit" }
      ]
    }
  ];

  const mounts = [
    {
      mount: "Mount of Venus",
      location: "Base of thumb",
      significance: "Love, passion, and sensuality in relationships",
      interpretations: [
        "Well-developed: Strong capacity for love and affection",
        "Firm texture: Loyal and devoted partner",
        "Soft texture: Gentle, romantic nature", 
        "Large mount: Passionate and expressive in love"
      ]
    },
    {
      mount: "Mount of Luna",
      location: "Opposite side from thumb",
      significance: "Intuition, imagination, and emotional depth",
      interpretations: [
        "Well-developed: Highly intuitive about partner's needs",
        "Prominent: Creative approach to relationship challenges",
        "Lines toward mount: Strong emotional imagination",
        "Connected to other lines: Integrates intuition with practical love"
      ]
    }
  ];

  const relationshipInsights = [
    {
      insight: "Compatibility Assessment",
      description: "How palm reading reveals relationship compatibility",
      factors: [
        "Hand type compatibility (Earth + Water = stability + emotion)",
        "Heart line similarities indicate emotional compatibility",
        "Mount development shows shared values and interests",
        "Overall palm balance reflects relationship harmony potential"
      ]
    },
    {
      insight: "Communication Patterns",
      description: "Palm features that reveal communication styles",
      factors: [
        "Head line length and curve indicate thinking and expression patterns",
        "Heart line depth shows emotional expressiveness",
        "Finger length ratios reveal communication preferences",
        "Mount of Mercury development indicates communication skills"
      ]
    },
    {
      insight: "Relationship Challenges",
      description: "Areas where palmistry can highlight potential relationship friction",
      factors: [
        "Conflicting hand types may indicate different life pace preferences",
        "Heart line differences can show emotional expression mismatches", 
        "Mount imbalances might reveal different priority areas",
        "Line breaks or islands can indicate areas needing extra attention"
      ]
    }
  ];

  const practicalApplication = [
    {
      step: "Photo Upload Process",
      description: "How to capture clear palm images for accurate analysis",
      instructions: [
        "Use natural lighting or bright indoor light",
        "Capture both palms with fingers slightly spread",
        "Ensure lines are clearly visible in the photo",
        "Take multiple angles if lines aren't clear"
      ]
    },
    {
      step: "Privacy and Consent",
      description: "Complete control over your palmistry analysis",
      instructions: [
        "Palmistry analysis is completely optional",
        "You choose whether to share results with your partner",
        "Images are securely stored and encrypted",
        "You can delete images at any time"
      ]
    },
    {
      step: "Professional Analysis",
      description: "How our expert palmists interpret your results",
      instructions: [
        "Certified palmistry experts analyse your images",
        "Focus on relationship-relevant insights only",
        "Integration with psychological assessment results",
        "Personalised recommendations based on palm patterns"
      ]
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
            <Hand className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Palmistry Analysis</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Palmistry Analysis for Relationship Understanding
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">12 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="text-sm">Completely private</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Discover how the ancient art of palmistry provides insights into personality traits, communication styles, 
              and relationship compatibility. Our expert palmists analyse your hand features to reveal patterns that 
              can help you understand yourself and your partner more deeply.
            </p>
          </div>
        </header>

        {/* Hand Types */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Understanding Hand Types in Relationships
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {handTypes.map((hand, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20">
                  <div className="flex items-center gap-4">
                    <div className="text-3xl">{hand.icon}</div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {hand.type}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{hand.characteristics}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Personality Traits</h4>
                    <div className="space-y-2">
                      {hand.personality.map((trait, traitIndex) => (
                        <div key={traitIndex} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{trait}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Relationship Style</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{hand.relationshipStyle}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Compatibility</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{hand.compatibility}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Palm Lines */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Major Palm Lines and Relationship Meanings
            </h2>
            
            <div className="space-y-8">
              {palmLines.map((line, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-b-0">
                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{line.line}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{line.location}</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{line.relationshipMeaning}</p>
                    </div>
                    
                    <div className="md:col-span-2">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">Interpretations</h4>
                      <div className="grid md:grid-cols-2 gap-3">
                        {line.interpretations.map((interpretation, interpIndex) => (
                          <div key={interpIndex} className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                            <p className="text-sm font-medium text-amber-900 dark:text-amber-300 mb-1">
                              {interpretation.pattern}
                            </p>
                            <p className="text-xs text-amber-800 dark:text-amber-200">
                              {interpretation.meaning}
                            </p>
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

        {/* Mounts Analysis */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Palm Mounts and Love Compatibility
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {mounts.map((mount, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{mount.mount}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{mount.location}</p>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">{mount.significance}</p>
                  
                  <div className="space-y-2">
                    {mount.interpretations.map((interpretation, interpIndex) => (
                      <div key={interpIndex} className="flex items-start gap-2 p-2 bg-purple-50 dark:bg-purple-900/20 rounded">
                        <Star className="h-3 w-3 text-purple-600 mt-0.5 flex-shrink-0" />
                        <span className="text-xs text-purple-800 dark:text-purple-300">{interpretation}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Relationship Insights */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-rose-50 to-purple-50 dark:from-rose-900/20 dark:to-purple-900/20 rounded-2xl p-8 border border-rose-200 dark:border-rose-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              How Palmistry Insights Help Your Relationship
            </h2>
            
            <div className="space-y-8">
              {relationshipInsights.map((insight, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">{insight.insight}</h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">{insight.description}</p>
                  <div className="grid md:grid-cols-2 gap-3">
                    {insight.factors.map((factor, factorIndex) => (
                      <div key={factorIndex} className="flex items-start gap-2 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                        <Target className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-teal-800 dark:text-teal-300">{factor}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Practical Application */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              How Our Palmistry Analysis Works
            </h2>
            
            <div className="space-y-8">
              {practicalApplication.map((step, index) => (
                <div key={index} className="flex items-start gap-6">
                  <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">{step.step}</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">{step.description}</p>
                    <div className="space-y-2">
                      {step.instructions.map((instruction, instrIndex) => (
                        <div key={instrIndex} className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{instruction}</span>
                        </div>
                      ))}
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
            <Hand className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Discover Your Palm's Relationship Secrets
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Ready to unlock the insights hidden in your palms? Our comprehensive relationship assessment 
              includes optional palmistry analysis as part of your complete spiritual and psychological profile.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Include Palmistry in My Assessment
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

export default PalmistryAnalysisGuide;