import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Heart, MapPin, Video, MessageCircle, Clock, CheckCircle, Calendar, Target, Award } from 'lucide-react';

const LongDistanceRelationshipArticle: React.FC = () => {
  const navigate = useNavigate();

  const strategies = [
    {
      category: "Communication Excellence",
      icon: MessageCircle,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      description: "Mastering digital connection to maintain emotional intimacy across distance",
      techniques: [
        {
          name: "Scheduled Quality Conversations",
          description: "Move beyond quick check-ins to meaningful dialogue",
          implementation: "Schedule 30-45 minute video calls 2-3 times per week focused on deep sharing rather than logistics",
          timing: "Choose times when both partners are mentally present and not rushed"
        },
        {
          name: "Asynchronous Emotional Connection", 
          description: "Stay connected throughout the day despite different schedules",
          implementation: "Send voice messages throughout the day sharing thoughts, feelings, and experiences in detail",
          timing: "Share morning intentions and evening reflections consistently"
        },
        {
          name: "Digital Body Language Awareness",
          description: "Compensating for the loss of physical presence cues",
          implementation: "Be extra intentional about tone, facial expressions, and energy in video calls",
          timing: "Start each conversation by checking in about energy levels and emotional state"
        }
      ]
    },
    {
      category: "Intimacy Maintenance",
      icon: Heart,
      color: "text-rose-600 bg-rose-50 border-rose-200",
      description: "Keeping emotional and physical intimacy alive without physical presence",
      techniques: [
        {
          name: "Synchronized Activities",
          description: "Creating shared experiences despite being apart",
          implementation: "Watch movies together online, cook the same meal while video chatting, read the same book",
          timing: "Plan these activities weekly as 'virtual dates'"
        },
        {
          name: "Physical Connection Rituals",
          description: "Maintaining physical intimacy through creative means",
          implementation: "Send care packages, wear each other's clothes, schedule video calls during daily routines",
          timing: "Create physical reminders of your partner's presence in your daily environment"
        },
        {
          name: "Future-Focused Intimacy",
          description: "Building anticipation and shared dreams",
          implementation: "Plan specific reunions, discuss future living arrangements, create vision boards together",
          timing: "Monthly future-planning sessions to maintain hope and direction"
        }
      ]
    },
    {
      category: "Trust Building Across Distance",
      icon: Target,
      color: "text-green-600 bg-green-50 border-green-200",
      description: "Maintaining security and trust when you can't monitor each other's daily lives",
      techniques: [
        {
          name: "Radical Transparency",
          description: "Sharing more than you normally would about daily life and interactions",
          implementation: "Share social plans, new friendships, and daily schedules openly and proactively",
          timing: "Daily sharing of plans and weekly recap of social interactions"
        },
        {
          name: "Consistent Availability",
          description: "Being predictably reachable within agreed-upon parameters",
          implementation: "Establish communication windows and stick to them religiously",
          timing: "Create a shared calendar showing availability and expected response times"
        },
        {
          name: "Trust Verification Without Surveillance",
          description: "Building security through transparency rather than control",
          implementation: "Share photos of your day, introduce your partner virtually to new friends, discuss temptations openly",
          timing: "Weekly trust check-ins to address any concerns before they become problems"
        }
      ]
    },
    {
      category: "Managing Loneliness & Social Needs",
      icon: Users,
      color: "text-purple-600 bg-purple-50 border-purple-200",
      description: "Balancing individual social needs with relationship commitment",
      techniques: [
        {
          name: "Individual Social Life Development",
          description: "Building fulfilling local connections that support rather than threaten the relationship",
          implementation: "Cultivate friendships and hobbies that energize you for your relationship",
          timing: "Plan social activities that you can share with your partner virtually afterward"
        },
        {
          name: "Couple Social Integration",
          description: "Including your partner in your local social world virtually",
          implementation: "Have your partner join group video calls, introduce them to local friends, share stories",
          timing: "Monthly virtual introductions to important people in your life"
        },
        {
          name: "Loneliness Management Strategies",
          description: "Healthy ways to cope with the inevitable loneliness",
          implementation: "Develop personal practices for difficult moments, create comfort rituals, seek appropriate support",
          timing: "Establish daily practices and emergency protocols for very difficult days"
        }
      ]
    }
  ];

  const practicalTools = [
    {
      tool: "Communication Schedule Template",
      description: "Structure your long-distance communication for maximum connection",
      schedule: [
        "Daily: Good morning/goodnight texts with intentional content",
        "Every other day: 15-minute voice/video call for life updates",
        "Twice weekly: 45-60 minute deep conversation calls",
        "Weekly: Shared activity (movie, game, virtual date)",
        "Monthly: Relationship check-in and future planning session"
      ]
    },
    {
      tool: "Reunion Planning Framework",
      description: "Make the most of your precious time together",
      framework: [
        "Pre-visit: Discuss expectations, plan mix of together time and personal space",
        "First 24 hours: Focus on reconnection without pressure for perfection",
        "Middle period: Balance relationship time with including partner in your local life",
        "Last 24 hours: Discuss the visit openly and plan the next connection",
        "Post-visit: Process the experience and adjust future plans based on learnings"
      ]
    }
  ];

  const commonChallenges = [
    {
      challenge: "Time Zone Difficulties",
      impact: "Scheduling becomes a constant negotiation and someone is always compromising their ideal timing",
      solutions: [
        "Create a shared calendar showing both time zones clearly",
        "Rotate who accommodates the other's schedule weekly",
        "Use asynchronous communication to reduce scheduling pressure",
        "Plan some conversations at mutually convenient times even if not ideal for either"
      ]
    },
    {
      challenge: "Jealousy and Insecurity",
      impact: "Uncertainty about your partner's daily life can trigger fears and controlling behaviors",
      solutions: [
        "Increase transparency about social interactions and new friendships",
        "Address insecurities through individual therapy rather than partner restriction",
        "Create agreements about social boundaries that both partners feel good about",
        "Practice self-soothing techniques for moments of anxiety"
      ]
    },
    {
      challenge: "Different Local Life Developments",
      impact: "Growing apart due to different experiences and social circles",
      solutions: [
        "Actively share new experiences with your partner through photos, stories, and video",
        "Include your partner virtually in important life events when possible",
        "Maintain some shared interests and goals independent of location",
        "Plan for how differences in growth will be integrated when reunited"
      ]
    },
    {
      challenge: "Physical and Sexual Intimacy",
      impact: "Maintaining physical connection and sexual intimacy without physical presence",
      solutions: [
        "Be creative and intentional about maintaining physical connection",
        "Communicate openly about needs and boundaries around virtual intimacy",
        "Focus on emotional intimacy as the foundation for physical reconnection",
        "Plan special ways to reconnect physically during visits"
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
            <MapPin className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Long-Distance Relationships</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Long-Distance Relationship Success Strategies
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">11 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Expert strategies</span>
            </div>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Long-distance relationships face unique challenges, but with the right strategies, they can thrive and 
              even develop deeper emotional intimacy than geographically close couples. This comprehensive guide 
              provides proven techniques for maintaining connection, building trust, and navigating the complexities 
              of love across distance.
            </p>
          </div>
        </header>

        {/* Core Strategies */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            4 Essential Strategy Categories
          </h2>
          
          <div className="space-y-8">
            {strategies.map((strategy, index) => {
              const IconComponent = strategy.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${strategy.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${strategy.color}`}>
                        <IconComponent className={`h-6 w-6 ${strategy.color.split(' ')[0]}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {strategy.category}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">{strategy.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {strategy.techniques.map((technique, techniqueIndex) => (
                      <div key={techniqueIndex} className="border-l-4 border-gray-200 dark:border-gray-600 pl-6">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                          {technique.name}
                        </h4>
                        <p className="text-gray-700 dark:text-gray-300 mb-3 text-sm">
                          {technique.description}
                        </p>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">HOW TO IMPLEMENT:</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{technique.implementation}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">TIMING GUIDANCE:</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{technique.timing}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Practical Tools */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Practical Tools for Long-Distance Success
            </h2>
            
            <div className="space-y-8">
              {practicalTools.map((tool, index) => (
                <div key={index} className="bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-teal-200 dark:border-teal-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    🛠️ {tool.tool}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">{tool.description}</p>
                  <div className="space-y-2">
                    {(tool.schedule || tool.framework)?.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex items-start gap-2 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Common Challenges */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Overcoming Common Long-Distance Challenges
            </h2>
            
            <div className="space-y-8">
              {commonChallenges.map((challenge, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Challenge: {challenge.challenge}
                      </h3>
                      <p className="text-gray-700 dark:text-gray-300 text-sm mb-4">
                        <strong>Impact:</strong> {challenge.impact}
                      </p>
                    </div>
                  </div>
                  
                  <div className="ml-12">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3">Proven Solutions:</h4>
                    <div className="grid md:grid-cols-2 gap-3">
                      {challenge.solutions.map((solution, solutionIndex) => (
                        <div key={solutionIndex} className="flex items-start gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <Target className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-green-800 dark:text-green-300">{solution}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Success Metrics */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-2xl p-8 border border-green-200 dark:border-green-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Signs Your Long-Distance Relationship is Thriving
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Emotional Indicators</h3>
                <div className="space-y-2">
                  {[
                    "You feel excited rather than anxious about your daily calls",
                    "Your partner is the first person you want to share news with",
                    "You maintain individual growth while staying connected",
                    "Conflicts are resolved efficiently without festering",
                    "You both have clear, aligned goals for closing the distance"
                  ].map((indicator, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <Heart className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{indicator}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Behavioral Indicators</h3>
                <div className="space-y-2">
                  {[
                    "You maintain your communication schedule consistently",
                    "Both partners actively work toward closing the distance",
                    "You include each other in your local lives virtually",
                    "Trust issues are addressed openly without accusation",
                    "Reunions feel natural and connected, not awkward"
                  ].map((indicator, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{indicator}</span>
                    </div>
                  ))}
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
              Professional Support for Long-Distance Love
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Long-distance relationships require specialized strategies and support. Our relationship assessment 
              includes specific recommendations for maintaining connection across distance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Personalized Guidance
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

export default LongDistanceRelationshipArticle;