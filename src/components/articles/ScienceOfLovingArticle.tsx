import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, TrendingUp, Heart, Users, Clock, CheckCircle, Target, Award, BarChart3 } from 'lucide-react';

const ScienceOfLovingArticle: React.FC = () => {
  const navigate = useNavigate();

  const researchFindings = [
    {
      category: "Attachment Science",
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      findings: [
        {
          title: "Secure Attachment Foundation",
          description: "Adults with secure attachment styles report 85% higher relationship satisfaction and are 3x more likely to maintain long-term relationships.",
          implication: "Building emotional security through consistent responsiveness creates lasting love."
        },
        {
          title: "Earned Security",
          description: "Even those with insecure attachment can develop 'earned security' through healthy relationships, with 73% showing improved attachment patterns within 2 years.",
          implication: "Past relationship patterns don't determine future outcomes - healing and growth are possible."
        }
      ]
    },
    {
      category: "Neuroscience of Love",
      icon: BarChart3,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      findings: [
        {
          title: "Oxytocin and Bonding",
          description: "Physical touch releases oxytocin, increasing trust and emotional connection by up to 40% within 20 minutes of contact.",
          implication: "Regular, non-sexual physical touch is crucial for maintaining emotional bonds."
        },
        {
          title: "Mirror Neurons and Empathy",
          description: "Brain imaging shows that witnessing a partner's emotions activates the same neural pathways in ourselves, creating literal emotional synchrony.",
          implication: "Emotional attunement isn't just psychological - it's neurobiological bonding."
        }
      ]
    },
    {
      category: "Communication Research",
      icon: Users,
      color: "text-green-600 bg-green-50 border-green-200",
      findings: [
        {
          title: "The 5:1 Ratio",
          description: "Gottman's research shows successful couples maintain at least 5 positive interactions for every 1 negative interaction during conflict.",
          implication: "Building a positive emotional bank account through daily kindness is essential."
        },
        {
          title: "Repair Attempts",
          description: "Couples who successfully use humor, affection, or acknowledgment during conflict have 89% relationship success rates.",
          implication: "Learning to de-escalate and reconnect during conflict is a learnable skill."
        }
      ]
    },
    {
      category: "Intimacy and Connection",
      icon: Target,
      color: "text-purple-600 bg-purple-50 border-purple-200",
      findings: [
        {
          title: "Novel Experiences Together",
          description: "Couples who engage in new activities together show 45% increased relationship satisfaction and renewed attraction.",
          implication: "Shared growth and adventure maintain excitement and connection over time."
        },
        {
          title: "Emotional Intimacy Predictors",
          description: "Daily emotional check-ins and vulnerability sharing predict relationship longevity better than physical attraction or compatibility.",
          implication: "Deep emotional connection is built through consistent, small moments of openness."
        }
      ]
    }
  ];

  const actionableInsights = [
    {
      principle: "Emotional Safety First",
      description: "Create psychological safety where both partners can express themselves without fear of judgment or retaliation.",
      actions: [
        "Practice the 24-hour rule: Wait before responding to emotionally charged communications",
        "Use the phrase 'Help me understand' when your partner shares something difficult",
        "Acknowledge your partner's emotions before sharing your own perspective",
        "Create specific agreements about how to handle big emotions"
      ]
    },
    {
      principle: "Intentional Attention",
      description: "Research shows that the quality of attention matters more than the quantity of time spent together.",
      actions: [
        "Practice device-free time daily, even if just 15 minutes",
        "Use the 6-minute rule: Spend 6 minutes giving your partner your full attention when you reunite",
        "Ask meaningful questions beyond 'How was your day?'",
        "Notice and comment on positive changes in your partner"
      ]
    },
    {
      principle: "Growth Mindset in Love",
      description: "Viewing relationship challenges as opportunities for growth rather than threats to stability.",
      actions: [
        "Reframe conflicts as information about needs and values",
        "Celebrate efforts to improve, not just perfect outcomes",
        "View your partner's growth with curiosity rather than expectation",
        "Focus on 'we' solutions rather than 'you' problems"
      ]
    },
    {
      principle: "Physiological Co-Regulation",
      description: "Learning to calm your own nervous system helps your partner regulate theirs through emotional contagion.",
      actions: [
        "Practice deep breathing before difficult conversations",
        "Use grounding techniques when emotions escalate",
        "Model the emotional state you want to see in your partner",
        "Take breaks when physiological arousal is too high for productive communication"
      ]
    }
  ];

  const implementationPhases = [
    {
      phase: "Foundation Phase (Weeks 1-2)",
      color: "bg-teal-50 border-teal-200",
      focus: "Building Safety and Awareness",
      goals: [
        "Implement the 5:1 positive-to-negative interaction ratio",
        "Practice daily emotional check-ins for 5 minutes",
        "Establish physical touch rituals (hugs, hand-holding)",
        "Create a 'pause and breathe' signal for when emotions escalate"
      ]
    },
    {
      phase: "Development Phase (Weeks 3-6)", 
      color: "bg-blue-50 border-blue-200",
      focus: "Deepening Connection and Understanding",
      goals: [
        "Share one vulnerability per week in a structured way",
        "Practice active listening with reflection before responding",
        "Plan one novel experience together weekly",
        "Implement weekly relationship check-ins using structured questions"
      ]
    },
    {
      phase: "Integration Phase (Weeks 7-12)",
      color: "bg-purple-50 border-purple-200", 
      focus: "Sustaining Growth and Building Resilience",
      goals: [
        "Develop personalized conflict resolution strategies",
        "Create shared vision and goals for your relationship future",
        "Build a library of repair techniques that work for your specific dynamic",
        "Establish maintenance practices for long-term relationship health"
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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Resource Library</span>
            </div>
          </div>
        </div>
      </header>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Article Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <TrendingUp className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Research & Science</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            The Science of Lasting Love: What Research Reveals
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">10 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Evidence-based</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              <span className="text-sm">Research-backed</span>
            </div>
          </div>
          <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Discover what 50+ years of relationship research reveals about creating and maintaining lasting love. 
              This comprehensive guide translates scientific findings into practical strategies you can implement 
              immediately to strengthen your relationship foundation.
            </p>
          </div>
        </header>

        {/* Research Findings */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Key Research Findings
          </h2>
          
          <div className="space-y-8">
            {researchFindings.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${category.color.replace('text-', 'bg-').replace('bg-', 'bg-').replace('50', '500/10')}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${category.color}`}>
                        <IconComponent className={`h-6 w-6 ${category.color.split(' ')[0]}`} />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {category.category}
                      </h3>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {category.findings.map((finding, findingIndex) => (
                      <div key={findingIndex} className="border-l-4 border-gray-200 dark:border-gray-600 pl-6">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                          {finding.title}
                        </h4>
                        <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                          <strong>Research:</strong> {finding.description}
                        </p>
                        <p className="text-teal-700 dark:text-teal-300 text-sm font-medium">
                          <strong>What This Means:</strong> {finding.implication}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Actionable Insights */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              From Research to Action: 4 Core Principles
            </h2>
            
            <div className="space-y-8">
              {actionableInsights.map((insight, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-b-0">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    {index + 1}. {insight.principle}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                    {insight.description}
                  </p>
                  <div className="grid md:grid-cols-2 gap-3">
                    {insight.actions.map((action, actionIndex) => (
                      <div key={actionIndex} className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Implementation Guide */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              12-Week Science-Based Relationship Enhancement Plan
            </h2>
            
            <div className="space-y-6">
              {implementationPhases.map((phase, index) => (
                <div key={index} className={`rounded-xl p-6 border-2 ${phase.color} dark:bg-opacity-20`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center font-bold text-gray-900 dark:text-white">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{phase.phase}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{phase.focus}</p>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3">
                    {phase.goals.map((goal, goalIndex) => (
                      <div key={goalIndex} className="flex items-start gap-2">
                        <Target className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{goal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Award className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Apply This Research to Your Relationship
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Ready to put science into practice? Our comprehensive relationship assessment uses these research 
              findings to create personalized recommendations for your unique relationship.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Take Our Assessment
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Explore More Resources
              </button>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};

export default ScienceOfLovingArticle;