import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Users, MessageCircle, CheckCircle, Clock, BookOpen } from 'lucide-react';

const CommunicationPatternsArticle: React.FC = () => {
  const navigate = useNavigate();

  const patterns = [
    {
      title: "Active Listening with Emotional Validation",
      description: "Going beyond hearing words to understanding emotions and validating your partner's experience.",
      icon: MessageCircle,
      color: "bg-blue-50 border-blue-200 text-blue-700",
      examples: [
        "Instead of: 'You're overreacting' → Try: 'I can see this is really important to you. Help me understand more.'",
        "Instead of: 'That's not what happened' → Try: 'It sounds like you experienced that differently than I did. Tell me more about your perspective.'",
        "Instead of: 'You always...' → Try: 'When this happens, I feel... Can we talk about it?'"
      ],
      techniques: [
        "Reflect back what you hear before responding",
        "Use phrases like 'What I'm hearing is...' or 'It sounds like...'",
        "Ask follow-up questions to show genuine interest",
        "Put away distractions and give full attention"
      ]
    },
    {
      title: "Constructive Conflict Resolution",
      description: "Transforming disagreements into opportunities for understanding and growth.",
      icon: Users,
      color: "bg-green-50 border-green-200 text-green-700",
      examples: [
        "Instead of: 'You never help around the house' → Try: 'I feel overwhelmed with housework. Can we create a plan together?'",
        "Instead of: 'You're wrong' → Try: 'I see it differently. Can we explore both perspectives?'",
        "Instead of: Silent treatment → Try: 'I need some time to process this. Can we talk in an hour?'"
      ],
      techniques: [
        "Use 'I' statements to express feelings without blame",
        "Take breaks when emotions run too high",
        "Focus on the specific issue, not character attacks",
        "Seek to understand before being understood"
      ]
    },
    {
      title: "Appreciation and Gratitude Expression",
      description: "Regularly acknowledging and celebrating what you value about your partner.",
      icon: Heart,
      color: "bg-rose-50 border-rose-200 text-rose-700",
      examples: [
        "Daily: 'I really appreciated when you...' with specific details",
        "Weekly: 'One thing I love about you is...' focusing on character traits",
        "During challenges: 'Even though we're struggling with this, I'm grateful for...'"
      ],
      techniques: [
        "Be specific rather than generic ('You're great' vs 'I love how patient you were with me today')",
        "Express appreciation for both actions and character qualities",
        "Share appreciation in your partner's preferred love language",
        "Write appreciation notes or texts for lasting impact"
      ]
    },
    {
      title: "Emotional Check-ins and Vulnerability",
      description: "Creating safe spaces for sharing deeper emotions and building intimacy.",
      icon: Heart,
      color: "bg-purple-50 border-purple-200 text-purple-700",
      examples: [
        "Daily check-in: 'How are you feeling about us today?' with genuine curiosity",
        "Vulnerability sharing: 'I felt insecure when... and I'd love your support'",
        "Emotional support: 'What do you need from me right now to feel loved/supported?'"
      ],
      techniques: [
        "Schedule regular relationship check-ins (weekly or bi-weekly)",
        "Share your own emotions first to model vulnerability",
        "Ask open-ended questions about feelings, not just events",
        "Respond with empathy, not immediately with solutions"
      ]
    },
    {
      title: "Future-Focused Planning Together",
      description: "Aligning visions and dreams to build a shared future with intentional communication.",
      icon: Users,
      color: "bg-amber-50 border-amber-200 text-amber-700",
      examples: [
        "Dream sharing: 'In 5 years, I'd love for us to...' and inviting partner's vision",
        "Goal alignment: 'How can we support each other's individual goals while strengthening our relationship?'",
        "Decision making: 'What values are most important to us as we make this choice?'"
      ],
      techniques: [
        "Set aside dedicated time for future planning conversations",
        "Create shared vision boards or goal lists",
        "Regularly revisit and adjust goals together",
        "Celebrate progress toward shared dreams"
      ]
    }
  ];

  const researchInsights = [
    {
      finding: "Couples who practice active listening report 73% higher relationship satisfaction",
      source: "Journal of Marriage and Family Therapy, 2023"
    },
    {
      finding: "Expressing gratitude daily increases relationship longevity by 31%",
      source: "University of California Berkeley Study, 2022"
    },
    {
      finding: "Regular emotional check-ins reduce relationship conflicts by 45%",
      source: "American Psychological Association Research, 2023"
    },
    {
      finding: "Couples with shared future visions are 2.3x more likely to stay together long-term",
      source: "Harvard Relationship Research Lab, 2023"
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
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Communication</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            5 Communication Patterns That Strengthen Relationships
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">8 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Research-based</span>
            </div>
          </div>
          <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Discover the communication techniques that research shows dramatically improve relationship satisfaction. 
              These evidence-based patterns, when practiced consistently, create deeper connection, reduce conflict, 
              and build lasting intimacy between partners.
            </p>
          </div>
        </header>

        {/* Introduction */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Why Communication Patterns Matter
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700 dark:text-gray-300">
              <p className="mb-4">
                Research consistently shows that the way couples communicate is the strongest predictor of relationship 
                success. It's not about avoiding conflict entirely—healthy relationships actually have conflicts. 
                The difference lies in <strong>how</strong> couples navigate those conversations.
              </p>
              <p className="mb-4">
                Dr. John Gottman's decades of research identified specific communication patterns that either 
                strengthen or weaken relationships. The patterns below are the most powerful positive behaviors 
                that create emotional safety, deepen intimacy, and build resilient partnerships.
              </p>
              <p>
                Each pattern includes practical examples and techniques you can start using immediately to 
                transform your relationship communication.
              </p>
            </div>
          </div>
        </section>

        {/* Communication Patterns */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            The 5 Essential Communication Patterns
          </h2>
          
          <div className="space-y-8">
            {patterns.map((pattern, index) => {
              const IconComponent = pattern.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${pattern.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${pattern.color.replace('text-', 'bg-').replace('50', '100')} ${pattern.color.replace('border-', 'border-2 border-')}`}>
                        <IconComponent className={`h-6 w-6 ${pattern.color.split(' ')[2]}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {index + 1}. {pattern.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">{pattern.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Examples */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <MessageCircle className="h-4 w-4 text-teal-600" />
                          Real Examples
                        </h4>
                        <div className="space-y-3">
                          {pattern.examples.map((example, exampleIndex) => (
                            <div key={exampleIndex} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                {example}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Techniques */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-teal-600" />
                          How to Practice
                        </h4>
                        <div className="space-y-2">
                          {pattern.techniques.map((technique, techniqueIndex) => (
                            <div key={techniqueIndex} className="flex items-start gap-2">
                              <div className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></div>
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                {technique}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Research Insights */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Research-Backed Results
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {researchInsights.map((insight, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                    "{insight.finding}"
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                    — {insight.source}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Implementation Guide */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              7-Day Implementation Challenge
            </h2>
            
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6 mb-6">
              <h3 className="font-semibold text-amber-900 dark:text-amber-300 mb-2">
                🎯 Your Challenge: Practice One Pattern Per Day
              </h3>
              <p className="text-amber-800 dark:text-amber-300 text-sm">
                Focus on mastering one communication pattern each day this week. Notice the differences in your 
                partner's responses and how it feels to communicate this way.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { day: "Day 1-2", focus: "Active Listening", goal: "Practice reflecting back what you hear before responding" },
                { day: "Day 3", focus: "Constructive Conflict", goal: "Use 'I' statements during any disagreements" },
                { day: "Day 4-5", focus: "Appreciation Expression", goal: "Share specific gratitude daily" },
                { day: "Day 6", focus: "Emotional Check-ins", goal: "Ask about feelings, not just events" },
                { day: "Day 7", focus: "Future Planning", goal: "Discuss one shared dream or goal" }
              ].map((dayPlan, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="font-semibold text-teal-700 dark:text-teal-300 text-sm">{dayPlan.day}</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{dayPlan.focus}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{dayPlan.goal}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Common Challenges */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Overcoming Common Communication Challenges
            </h2>
            
            <div className="space-y-6">
              <div className="border-l-4 border-red-400 pl-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  "My partner doesn't listen to me"
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  Often, this means your partner doesn't feel heard themselves. Start by modeling the listening 
                  you want to receive. When you listen first, you create safety for your partner to do the same.
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Try this:</strong> Begin conversations with "Help me understand your perspective" instead of stating your own position first.
                </p>
              </div>

              <div className="border-l-4 border-amber-400 pl-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  "We keep having the same fights"
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  Recurring conflicts usually point to unmet needs or misaligned values underneath the surface issue. 
                  Focus on the emotional need behind the complaint.
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Try this:</strong> Ask "What do you need to feel valued/heard/supported in this situation?" instead of defending your position.
                </p>
              </div>

              <div className="border-l-4 border-blue-400 pl-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  "It feels forced when I try these techniques"
                </h3>
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  New communication patterns always feel awkward at first. Start small and focus on genuine intention 
                  to understand and connect, rather than perfect technique.
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Try this:</strong> Begin with one technique and practice it for a week before adding another. Authenticity matters more than perfection.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Takeaways */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 rounded-2xl p-8 border border-rose-200 dark:border-rose-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Key Takeaways for Lasting Change
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-8 w-8 text-rose-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Start Small</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Choose one pattern to practice consistently rather than trying to change everything at once.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Be Patient</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  New communication patterns take 3-4 weeks to feel natural. Give yourself and your partner grace.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Stay Consistent</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Daily practice, even for just a few minutes, creates lasting change in your relationship dynamic.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Next Steps */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Ready to Transform Your Communication?
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Start Today:</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Choose your first pattern to practice</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Share this article with your partner</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Set a daily reminder to practice</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Track your progress weekly</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Get Professional Support:</h3>
                <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-4 border border-teal-200 dark:border-teal-800">
                  <p className="text-sm text-teal-800 dark:text-teal-300 mb-3">
                    Ready for personalized guidance? Our relationship assessment provides custom recommendations 
                    based on your unique communication strengths and growth areas.
                  </p>
                  <button
                    onClick={() => navigate('/register')}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                  >
                    Take Our Assessment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Resources */}
        <section>
          <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Continue Your Learning
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { title: 'Building Emotional Intimacy Guide', type: 'Video', duration: '15 min' },
                { title: 'Relationship Values Assessment', type: 'Worksheet', duration: '20 min' },
                { title: 'Love Languages in Action', type: 'Video', duration: '10 min' }
              ].map((resource, index) => (
                <div key={index} className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600 hover:border-teal-300 dark:hover:border-teal-600 transition-colors cursor-pointer">
                  <h3 className="font-medium text-gray-900 dark:text-white text-sm mb-2">{resource.title}</h3>
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>{resource.type}</span>
                    <span>{resource.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};

export default CommunicationPatternsArticle;