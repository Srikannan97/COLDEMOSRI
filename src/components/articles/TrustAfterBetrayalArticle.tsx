import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Shield, TrendingUp, Clock, CheckCircle, Heart, AlertTriangle, Target, Award } from 'lucide-react';

const TrustAfterBetrayalArticle: React.FC = () => {
  const navigate = useNavigate();

  const healingStages = [
    {
      stage: "Discovery & Crisis (Weeks 1-4)",
      icon: AlertTriangle,
      color: "text-red-600 bg-red-50 border-red-200",
      description: "The immediate aftermath of discovering betrayal",
      tasks: {
        betrayed: [
          "Allow yourself to feel the full range of emotions without judgment",
          "Seek support from trusted friends, family, or therapist",
          "Avoid making permanent decisions while in emotional crisis",
          "Practice basic self-care: eat, sleep, hydrate"
        ],
        betrayer: [
          "Take full responsibility without minimizing or making excuses",
          "Answer all questions honestly, even if painful",
          "Give your partner space to process emotions without pressuring",
          "Seek individual therapy to understand why the betrayal occurred"
        ]
      },
      warning: "This stage is about survival and stabilization, not immediate forgiveness or decisions about the future."
    },
    {
      stage: "Understanding & Processing (Weeks 5-16)",
      icon: Target,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      description: "Making sense of what happened and beginning to process the trauma",
      tasks: {
        betrayed: [
          "Process the betrayal with a qualified therapist or counselor",
          "Identify what you need to feel safe in the relationship",
          "Express your emotions and needs clearly to your partner",
          "Begin to separate the betrayal from your self-worth"
        ],
        betrayer: [
          "Continue individual therapy to address underlying issues",
          "Demonstrate changed behavior consistently, not just words",
          "Be patient with your partner's healing timeline",
          "Work on becoming the person who would never betray again"
        ]
      },
      warning: "Healing isn't linear - expect good days and setbacks. Focus on overall trajectory, not daily fluctuations."
    },
    {
      stage: "Rebuilding & Reconnection (Months 4-12)",
      icon: TrendingUp,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      description: "Actively working to rebuild trust and emotional connection",
      tasks: {
        betrayed: [
          "Communicate your ongoing needs for safety and reassurance",
          "Practice vulnerability in small, manageable steps",
          "Notice and acknowledge positive changes in your partner",
          "Work together on relationship goals beyond the betrayal"
        ],
        betrayer: [
          "Maintain transparency and accountability without being asked",
          "Continue demonstrating trustworthy behavior in all areas",
          "Support your partner's healing without rushing the process",
          "Show appreciation for your partner's willingness to work on the relationship"
        ]
      },
      warning: "Trust is rebuilt through consistent actions over time. There are no shortcuts, but progress is possible."
    },
    {
      stage: "New Normal & Growth (Year 2+)",
      icon: Heart,
      color: "text-green-600 bg-green-50 border-green-200",
      description: "Establishing a new relationship foundation based on lessons learned",
      tasks: {
        betrayed: [
          "Integrate the experience as part of your relationship story without it defining everything",
          "Use the growth from this experience to deepen intimacy",
          "Develop new relationship skills that make you stronger than before",
          "Help others who may be going through similar experiences"
        ],
        betrayer: [
          "Use lessons learned to become a better partner in all areas",
          "Maintain accountability practices as ongoing relationship maintenance",
          "Share your story (when appropriate) to help other couples",
          "Continue personal growth work to prevent future betrayals"
        ]
      },
      warning: "The goal isn't to return to how things were, but to create something new and stronger."
    }
  ];

  const trustBuildingActions = [
    {
      category: "Daily Trust Builders",
      icon: CheckCircle,
      actions: [
        "Follow through on small commitments consistently",
        "Share your location and schedule openly",
        "Volunteer information about your day, thoughts, and interactions",
        "Ask 'How can I show you that you matter to me today?'"
      ]
    },
    {
      category: "Weekly Rebuilding Rituals",
      icon: Heart,
      actions: [
        "Schedule a weekly check-in about trust and safety",
        "Share appreciation for efforts being made to rebuild",
        "Discuss any concerns or fears openly without defensiveness",
        "Plan one meaningful connection activity together"
      ]
    },
    {
      category: "Monthly Progress Reviews",
      icon: TrendingUp,
      actions: [
        "Assess progress toward rebuilding goals together",
        "Adjust expectations and timelines based on actual healing",
        "Celebrate small wins and improvements",
        "Identify areas that still need attention or support"
      ]
    }
  ];

  const professionalHelp = [
    {
      situation: "Betrayal involves addiction (substance, gambling, etc.)",
      recommendation: "Individual addiction treatment for betrayer + couples therapy with addiction specialization",
      urgency: "Immediate"
    },
    {
      situation: "Physical or emotional abuse is present",
      recommendation: "Individual safety planning and trauma therapy before couples work",
      urgency: "Critical"
    },
    {
      situation: "Multiple betrayals or pattern of deception",
      recommendation: "Extended individual therapy + specialized betrayal trauma treatment",
      urgency: "High"
    },
    {
      situation: "Suicidal thoughts or severe depression",
      recommendation: "Immediate mental health crisis support + individual therapy",
      urgency: "Emergency"
    },
    {
      situation: "Inability to stop destructive patterns after 6 months",
      recommendation: "Intensive therapy or specialized betrayal recovery program",
      urgency: "High"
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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Resource Library</span>
            </div>
          </div>
        </div>
      </header>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Article Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Shield className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Trust & Recovery</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Rebuilding Trust After Betrayal
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">15 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Trauma-informed</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              <span className="text-sm">Advanced level</span>
            </div>
          </div>
          <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Betrayal in relationships creates deep wounds, but healing and renewed trust are possible with commitment, 
              professional support, and the right framework. This comprehensive guide provides a roadmap for both partners 
              through the complex journey of rebuilding after trust has been broken.
            </p>
          </div>
        </header>

        {/* Important Disclaimer */}
        <section className="mb-12">
          <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-6 rounded-r-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 dark:text-red-300 mb-2">Important Considerations</h3>
                <ul className="text-red-800 dark:text-red-200 text-sm space-y-1">
                  <li>• This guide is for relationships where both partners are committed to healing</li>
                  <li>• If abuse is present, prioritize safety and seek specialized support immediately</li>
                  <li>• Professional therapy is strongly recommended for betrayal recovery</li>
                  <li>• Healing timelines vary greatly - be patient with the process</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Healing Stages */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            The 4 Stages of Trust Recovery
          </h2>
          
          <div className="space-y-8">
            {healingStages.map((stage, index) => {
              const IconComponent = stage.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${stage.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stage.color}`}>
                        <IconComponent className={`h-6 w-6 ${stage.color.split(' ')[0]}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          Stage {index + 1}: {stage.stage}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">{stage.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      {/* Betrayed Partner Tasks */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Heart className="h-4 w-4 text-rose-600" />
                          For the Betrayed Partner
                        </h4>
                        <div className="space-y-2">
                          {stage.tasks.betrayed.map((task, taskIndex) => (
                            <div key={taskIndex} className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                              <div className="w-1.5 h-1.5 bg-rose-600 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-rose-800 dark:text-rose-300">{task}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Betrayer Tasks */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Shield className="h-4 w-4 text-blue-600" />
                          For the Betraying Partner
                        </h4>
                        <div className="space-y-2">
                          {stage.tasks.betrayer.map((task, taskIndex) => (
                            <div key={taskIndex} className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-blue-800 dark:text-blue-300">{task}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                      <p className="text-amber-800 dark:text-amber-300 text-sm">
                        <strong>Key Insight:</strong> {stage.warning}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Daily Trust Building */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Practical Trust Rebuilding Actions
            </h2>
            
            <div className="space-y-8">
              {trustBuildingActions.map((category, index) => {
                const IconComponent = category.icon;
                return (
                  <div key={index}>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <IconComponent className="h-5 w-5 text-teal-600" />
                      {category.category}
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {category.actions.map((action, actionIndex) => (
                        <div key={actionIndex} className="flex items-start gap-2 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                          <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-teal-800 dark:text-teal-300">{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* When to Seek Professional Help */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              When Professional Help is Essential
            </h2>
            
            <div className="space-y-4">
              {professionalHelp.map((scenario, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{scenario.situation}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      scenario.urgency === 'Emergency' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' :
                      scenario.urgency === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' :
                      scenario.urgency === 'High' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400' :
                      'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                    }`}>
                      {scenario.urgency}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">{scenario.recommendation}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Crisis Resources</h3>
              <div className="space-y-2 text-sm">
                <p className="text-gray-700 dark:text-gray-300">
                  <strong>National Suicide Prevention Lifeline:</strong> 988 or 1-800-273-8255
                </p>
                <p className="text-gray-700 dark:text-gray-300">
                  <strong>Crisis Text Line:</strong> Text HOME to 741741
                </p>
                <p className="text-gray-700 dark:text-gray-300">
                  <strong>National Domestic Violence Hotline:</strong> 1-800-799-7233
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Success Stories & Hope */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Hope and Healing: What Success Looks Like
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Relationships Can Become Stronger</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">67% of couples who complete betrayal recovery report higher intimacy than before</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Improved communication skills benefit all areas of the relationship</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Deeper emotional intimacy often develops through the healing process</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Individual growth and self-awareness increase significantly</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Realistic Expectations</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Trust rebuilding typically takes 1-3 years with consistent effort</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Progress isn't linear - expect setbacks and difficult days</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Both partners must be willing to do their individual work</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Professional support significantly improves success rates</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Heart className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Professional Support for Your Journey
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Healing from betrayal is one of the most challenging relationship experiences. Our platform 
              connects you with specialized coaches who understand trauma-informed relationship recovery.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Find Professional Support
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                More Healing Resources
              </button>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};

export default TrustAfterBetrayalArticle;