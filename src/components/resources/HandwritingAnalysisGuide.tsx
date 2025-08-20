import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  PenTool, 
  Heart, 
  Users, 
  Clock, 
  CheckCircle,
  Target,
  MessageCircle,
  TrendingUp,
  Shield,
  Award,
  Upload,
  Camera,
  Lightbulb,
  Eye,
  Brain
} from 'lucide-react';

const HandwritingAnalysisGuide: React.FC = () => {
  const navigate = useNavigate();
  const [selectedWritingStyle, setSelectedWritingStyle] = useState<string>('');

  const handwritingTraits = [
    {
      category: "Letter Size and Relationship Behaviour",
      icon: TrendingUp,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      description: "How the size of your writing reveals your relationship approach",
      traits: [
        {
          feature: "Large Writing",
          meaning: "Outgoing, expressive personality in relationships",
          relationshipStyle: "Enjoys being the centre of attention, expressive with emotions, needs appreciation",
          compatibility: "Works well with partners who appreciate expressiveness and don't feel overshadowed"
        },
        {
          feature: "Small Writing", 
          meaning: "Detail-oriented, introspective nature",
          relationshipStyle: "Prefers intimate conversations, notices small gestures, values depth over breadth",
          compatibility: "Harmonises with partners who appreciate subtlety and don't need constant external validation"
        },
        {
          feature: "Medium Writing",
          meaning: "Balanced approach to relationships",
          relationshipStyle: "Adapts well to partner's communication style, balanced between social and intimate time",
          compatibility: "Generally compatible with most personality types due to adaptability"
        }
      ]
    },
    {
      category: "Slant and Emotional Expression",
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      description: "How letter slant reveals emotional expression patterns in relationships",
      traits: [
        {
          feature: "Right Slant",
          meaning: "Emotionally expressive and future-focused",
          relationshipStyle: "Openly shares feelings, makes decisions with heart, seeks emotional connection",
          compatibility: "Best with partners who appreciate emotional openness and can handle intensity"
        },
        {
          feature: "Left Slant",
          meaning: "Reserved emotional expression, self-protective",
          relationshipStyle: "Takes time to open up emotionally, values independence, practical in love",
          compatibility: "Works with patient partners who don't take emotional reserve personally"
        },
        {
          feature: "Vertical Writing",
          meaning: "Balanced emotional control",
          relationshipStyle: "Thinks before expressing emotions, balanced between heart and head decisions",
          compatibility: "Compatible with both emotional and logical partners due to balance"
        }
      ]
    },
    {
      category: "Pressure and Relationship Intensity",
      icon: Target,
      color: "text-green-600 bg-green-50 border-green-200",
      description: "Writing pressure indicates emotional intensity and commitment depth",
      traits: [
        {
          feature: "Heavy Pressure",
          meaning: "Intense emotions and strong convictions",
          relationshipStyle: "Deep commitment, passionate about relationships, can be intense during conflicts",
          compatibility: "Needs partners who can handle emotional intensity and appreciate depth"
        },
        {
          feature: "Light Pressure",
          meaning: "Gentle nature, adaptable personality",
          relationshipStyle: "Easy-going approach to relationships, avoids heavy emotional drama, flexible",
          compatibility: "Works well with partners who appreciate gentleness and don't create unnecessary drama"
        },
        {
          feature: "Variable Pressure",
          meaning: "Changeable moods and energy levels",
          relationshipStyle: "Energy varies with emotional state, needs understanding about mood changes",
          compatibility: "Benefits from patient partners who provide emotional stability"
        }
      ]
    },
    {
      category: "Spacing and Social Preferences",
      icon: Users,
      color: "text-purple-600 bg-purple-50 border-purple-200",
      description: "How spacing patterns reveal social needs and relationship boundaries",
      traits: [
        {
          feature: "Wide Word Spacing",
          meaning: "Values personal space and independence",
          relationshipStyle: "Needs alone time to recharge, values individual identity within relationship",
          compatibility: "Best with partners who respect need for space and have their own interests"
        },
        {
          feature: "Narrow Word Spacing",
          meaning: "Prefers closeness and connection",
          relationshipStyle: "Enjoys spending lots of time together, thrives on constant connection",
          compatibility: "Harmonises with partners who also enjoy high levels of togetherness"
        },
        {
          feature: "Variable Spacing",
          meaning: "Flexible social needs depending on circumstances",
          relationshipStyle: "Social needs change based on stress levels and life circumstances",
          compatibility: "Needs understanding partners who can adapt to changing social needs"
        }
      ]
    }
  ];

  const relationshipInsights = [
    {
      insight: "Communication Style Compatibility",
      description: "How handwriting reveals natural communication patterns between partners",
      applications: [
        "Letter formation indicates directness vs. diplomatic communication preferences",
        "Writing speed shows whether partner needs time to process or prefers quick exchanges",
        "Connectivity between letters reveals logical vs. intuitive thinking patterns",
        "Baseline consistency indicates emotional stability in communication"
      ]
    },
    {
      insight: "Emotional Compatibility Assessment",
      description: "Understanding emotional expression and processing differences",
      applications: [
        "Pressure patterns show emotional intensity compatibility",
        "Slant differences reveal how partners express and receive emotions",
        "Loop formations indicate imagination and emotional complexity levels",
        "Margin preferences show comfort with emotional boundaries"
      ]
    },
    {
      insight: "Conflict Resolution Patterns",
      description: "How writing traits predict behaviour during relationship challenges",
      applications: [
        "Angular writing may indicate directness during conflicts",
        "Rounded writing suggests diplomatic approach to disagreements",
        "Pressure changes under stress reveal conflict behaviour patterns",
        "Letter connections show problem-solving approaches"
      ]
    },
    {
      insight: "Relationship Growth Potential",
      description: "Identifying areas for personal development within the relationship",
      applications: [
        "Writing inconsistencies reveal areas for emotional growth",
        "Formation patterns suggest communication skills to develop", 
        "Spacing patterns indicate boundary-setting abilities",
        "Overall rhythm shows adaptability and change readiness"
      ]
    }
  ];

  const analysisProcess = [
    {
      step: "Handwriting Sample Collection",
      description: "How to provide clear handwriting samples for accurate analysis",
      instructions: [
        "Write a provided text prompt in your natural handwriting style",
        "Use your preferred pen or pencil on unlined paper",
        "Write in a comfortable, relaxed environment",
        "Include both printed and cursive samples if you use both"
      ],
      privacy: "Samples are securely stored and only viewed by certified graphologists"
    },
    {
      step: "Professional Graphological Analysis",
      description: "Expert analysis by certified handwriting analysts",
      instructions: [
        "Certified graphologists examine letter formation, spacing, and pressure",
        "Focus specifically on relationship-relevant personality traits",
        "Compare patterns with established graphological research",
        "Generate personalised insights for relationship understanding"
      ],
      privacy: "Analysis focuses only on relationship insights, not personal identification"
    },
    {
      step: "Integration with Relationship Assessment",
      description: "Combining handwriting insights with psychological assessment",
      instructions: [
        "Correlate handwriting traits with assessment responses",
        "Identify consistency patterns between writing and reported behaviours",
        "Generate comprehensive personality profile combining both analyses",
        "Create targeted recommendations based on complete profile"
      ],
      privacy: "You control whether handwriting insights are shared with partner or coach"
    }
  ];

  const commonQuestions = [
    {
      question: "Is handwriting analysis scientifically valid?",
      answer: "Graphology has been studied for over 100 years with mixed scientific support. We use it as one insight tool among many, not as definitive personality assessment. It's most valuable when combined with other relationship analysis methods."
    },
    {
      question: "What if my handwriting is messy or hard to read?",
      answer: "Messy handwriting actually reveals personality traits too! Our analysts are trained to work with all handwriting styles. The key is that it's your natural writing, not trying to write perfectly."
    },
    {
      question: "Can I opt out of handwriting analysis?",
      answer: "Absolutely! Like all spiritual insights, handwriting analysis is completely optional. You have full control over which additional analyses you'd like to include in your assessment."
    },
    {
      question: "How is my handwriting sample stored securely?",
      answer: "Handwriting samples are encrypted and stored separately from your identity information. Only certified graphologists have access, and you can request deletion at any time."
    }
  ];

  const writingPrompts = [
    {
      purpose: "Emotional Expression Sample",
      prompt: "Write about a moment when you felt truly happy in your relationship. Describe what made that moment special and how it affected you emotionally.",
      analysisPoints: ["Emotional vocabulary usage", "Writing flow and rhythm", "Pressure variations with emotional content"]
    },
    {
      purpose: "Conflict Style Sample", 
      prompt: "Describe how you typically handle disagreements in relationships. What's your natural approach when conflicts arise?",
      analysisPoints: ["Writing pressure during difficult topics", "Letter formation changes", "Spacing patterns under stress"]
    },
    {
      purpose: "Future Vision Sample",
      prompt: "Write about your ideal relationship and what you hope to build with a partner. Include your dreams and aspirations for love.",
      analysisPoints: ["Optimism indicators in writing", "Forward slant patterns", "Creative letter formations"]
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
            <PenTool className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Handwriting Analysis</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Handwriting Analysis for Relationship Understanding
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">13 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="text-sm">Completely confidential</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Discover how the ancient art of graphology reveals personality traits, communication styles, 
              and relationship patterns through your unique handwriting. Our certified graphologists analyse 
              your writing samples to provide insights into emotional expression, conflict resolution style, 
              and compatibility factors that can transform your relationship understanding.
            </p>
          </div>
        </header>

        {/* Handwriting Traits Categories */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            What Your Handwriting Reveals About Your Relationship Style
          </h2>
          
          <div className="space-y-8">
            {handwritingTraits.map((category, categoryIndex) => {
              const IconComponent = category.icon;
              return (
                <div key={categoryIndex} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${category.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${category.color}`}>
                        <IconComponent className={`h-6 w-6 ${category.color.split(' ')[0]}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {category.category}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">{category.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-6">
                      {category.traits.map((trait, traitIndex) => (
                        <div key={traitIndex} className="border-l-4 border-gray-200 dark:border-gray-600 pl-6">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                            {trait.feature}
                          </h4>
                          <div className="grid md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Personality Meaning:</p>
                              <p className="text-gray-600 dark:text-gray-400">{trait.meaning}</p>
                            </div>
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Relationship Style:</p>
                              <p className="text-gray-600 dark:text-gray-400">{trait.relationshipStyle}</p>
                            </div>
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Compatibility:</p>
                              <p className="text-gray-600 dark:text-gray-400">{trait.compatibility}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Relationship Insights */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              How Handwriting Analysis Helps Your Relationship
            </h2>
            
            <div className="space-y-8">
              {relationshipInsights.map((insight, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-b-0">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">{insight.insight}</h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">{insight.description}</p>
                  <div className="grid md:grid-cols-2 gap-3">
                    {insight.applications.map((application, appIndex) => (
                      <div key={appIndex} className="flex items-start gap-2 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                        <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-teal-800 dark:text-teal-300">{application}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Analysis Process */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Our Handwriting Analysis Process
            </h2>
            
            <div className="space-y-8">
              {analysisProcess.map((step, index) => (
                <div key={index} className="flex items-start gap-6">
                  <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">{step.step}</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">{step.description}</p>
                    <div className="space-y-2 mb-4">
                      {step.instructions.map((instruction, instrIndex) => (
                        <div key={instrIndex} className="flex items-start gap-2">
                          <Target className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{instruction}</span>
                        </div>
                      ))}
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-2 mb-1">
                        <Shield className="h-4 w-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900 dark:text-blue-300">Privacy Protection</span>
                      </div>
                      <p className="text-sm text-blue-800 dark:text-blue-200">{step.privacy}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sample Writing Prompts */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Sample Writing Prompts for Analysis
            </h2>
            
            <div className="space-y-6">
              {writingPrompts.map((prompt, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">{prompt.purpose}</h3>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
                    <p className="text-gray-800 dark:text-gray-200 italic leading-relaxed">
                      "{prompt.prompt}"
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">What We Analyse:</h4>
                    <div className="flex flex-wrap gap-2">
                      {prompt.analysisPoints.map((point, pointIndex) => (
                        <span key={pointIndex} className="bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full text-sm">
                          {point}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-6">
              {commonQuestions.map((qa, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-b-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">{qa.question}</h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{qa.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <PenTool className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Discover What Your Handwriting Reveals About Love
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Ready to unlock the personality insights hidden in your handwriting? Our comprehensive relationship 
              assessment includes optional handwriting analysis as part of your complete spiritual and psychological profile.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Include Handwriting Analysis in My Assessment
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

export default HandwritingAnalysisGuide;