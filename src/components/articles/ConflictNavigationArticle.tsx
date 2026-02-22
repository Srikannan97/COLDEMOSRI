import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Users, Target, CheckCircle, Clock, BookOpen, AlertTriangle, Heart, TrendingUp, Zap, Eye } from 'lucide-react';

const ConflictNavigationArticle: React.FC = () => {
  const navigate = useNavigate();

  const conflictStrategies = [
    {
      title: "The Pause and Perspective Reset",
      description: "Creating space to shift from reactive conflict to thoughtful dialogue.",
      icon: Clock,
      color: "bg-blue-50 border-blue-200 text-blue-700",
      examples: [
        "Instead of: Escalating immediately → Try: 'I can feel my emotions rising. Can we take a 10-minute break so I can respond thoughtfully?'",
        "Instead of: 'You're being ridiculous!' → Try: 'I'm having a strong reaction. Let me take a moment to understand what's happening for me.'",
        "Instead of: Fighting when tired/stressed → Try: 'I want to give this conversation the attention it deserves. Can we revisit this when we're both refreshed?'"
      ],
      techniques: [
        "Use the 24-hour rule for major decisions during conflict",
        "Practice deep breathing or brief meditation before responding",
        "Physically move to a neutral space if emotions are high",
        "Set a specific time to return to the conversation"
      ],
      benefits: [
        "Prevents saying things you'll regret later",
        "Allows logical thinking to re-engage",
        "Shows respect for both your emotions and your partner's",
        "Creates safety for vulnerable conversations"
      ]
    },
    {
      title: "Curiosity Over Defensiveness",
      description: "Approaching your partner's concerns with genuine interest rather than automatic defense.",
      icon: Eye,
      color: "bg-green-50 border-green-200 text-green-700",
      examples: [
        "Instead of: 'That's not true!' → Try: 'Help me understand what you experienced that felt that way to you.'",
        "Instead of: 'You're wrong about what happened' → Try: 'It sounds like we experienced that situation very differently. Can you walk me through your perspective?'",
        "Instead of: 'You always misunderstand me' → Try: 'I clearly didn't communicate well. What did you hear me saying?'"
      ],
      techniques: [
        "Ask genuine questions about your partner's experience",
        "Use phrases like 'Help me understand...' or 'What was that like for you?'",
        "Acknowledge what makes sense about their perspective before sharing yours",
        "Look for the valid point within their complaint"
      ],
      benefits: [
        "De-escalates defensive spirals immediately",
        "Helps you understand your partner's inner world",
        "Creates emotional safety for sharing vulnerable feelings",
        "Often reveals the real issue beneath surface complaints"
      ]
    },
    {
      title: "Speaking from Your Own Experience",
      description: "Using 'I' statements to express your feelings without attacking your partner's character.",
      icon: Heart,
      color: "bg-rose-50 border-rose-200 text-rose-700",
      examples: [
        "Instead of: 'You never listen to me' → Try: 'I feel unheard when I share something important and don't get a response. Could we find a way for me to feel more heard?'",
        "Instead of: 'You're so selfish' → Try: 'I feel disconnected when our plans change without discussion. I need to feel included in decisions that affect both of us.'",
        "Instead of: 'You don't care about me' → Try: 'I'm feeling insecure about us right now. I could use some reassurance about how you feel about our relationship.'"
      ],
      techniques: [
        "Start with 'I feel...' rather than 'You are...' or 'You always...'",
        "Focus on the specific behavior and its impact on you",
        "Express what you need rather than what your partner should stop doing",
        "Take responsibility for your emotions while still addressing the issue"
      ],
      benefits: [
        "Reduces your partner's defensiveness dramatically",
        "Helps your partner understand your emotional experience",
        "Creates opportunity for empathy and problem-solving",
        "Models vulnerability and emotional responsibility"
      ]
    },
    {
      title: "Finding the Underlying Need",
      description: "Looking beneath surface complaints to understand the deeper emotional needs driving the conflict.",
      icon: Target,
      color: "bg-purple-50 border-purple-200 text-purple-700",
      examples: [
        "Surface complaint: 'You're always on your phone' → Underlying need: 'I need to feel prioritized and valued in our relationship'",
        "Surface complaint: 'You spent too much money' → Underlying need: 'I need to feel secure and included in our financial decisions'",
        "Surface complaint: 'You never help with housework' → Underlying need: 'I need to feel supported and appreciated in our partnership'"
      ],
      techniques: [
        "Ask yourself: 'What do I really need in this situation?' before speaking",
        "Listen for the emotion behind your partner's complaint",
        "Ask: 'What would help you feel most loved/supported/valued in this situation?'",
        "Focus solutions on meeting the underlying need, not just fixing the surface issue"
      ],
      benefits: [
        "Addresses root causes rather than symptoms",
        "Creates lasting solutions instead of temporary fixes",
        "Builds deeper emotional understanding between partners",
        "Transforms complaints into opportunities for deeper connection"
      ]
    },
    {
      title: "Co-Creating Solutions Together",
      description: "Moving from adversarial problem-solving to collaborative partnership in addressing challenges.",
      icon: Users,
      color: "bg-amber-50 border-amber-200 text-amber-700",
      examples: [
        "Instead of: 'Here's what you need to do...' → Try: 'This is affecting both of us. What ideas do you have for how we could handle this together?'",
        "Instead of: 'The problem is that you...' → Try: 'We have a challenge here. How can we work as a team to solve this?'",
        "Instead of: Unilateral decisions → Try: 'I have some ideas, but I'd love to hear your thoughts first and then we can build a plan together.'"
      ],
      techniques: [
        "Use 'we' language: 'How can we solve this?' instead of 'You need to...'",
        "Brainstorm multiple solutions before evaluating any of them",
        "Ask for your partner's input before sharing your preferred solution",
        "Create agreements that both partners feel good about"
      ],
      benefits: [
        "Builds teamwork and partnership mindset",
        "Ensures both partners feel heard and valued",
        "Creates buy-in for solutions from both people",
        "Strengthens the relationship while solving the problem"
      ]
    }
  ];

  const conflictStages = [
    {
      stage: "Recognition",
      description: "Notice early signs of tension before escalation",
      indicators: ["Body language changes", "Tone shifts", "Defensive responses", "Emotional temperature rising"],
      action: "Take a conscious pause and check in with yourself and your partner"
    },
    {
      stage: "De-escalation", 
      description: "Lower the emotional intensity to enable productive conversation",
      indicators: ["Raised voices", "Blame language", "Past grievances surfacing", "Fight-or-flight activation"],
      action: "Use breathing, take space, or switch to validation and curiosity"
    },
    {
      stage: "Understanding",
      description: "Seek to truly comprehend each other's perspectives and needs",
      indicators: ["Calmer emotional state", "Willingness to listen", "Curiosity emerging", "Defensive walls lowering"],
      action: "Ask questions, reflect back what you hear, validate emotions"
    },
    {
      stage: "Problem-Solving",
      description: "Collaborate on solutions that address both partners' needs",
      indicators: ["Shared understanding achieved", "Both feeling heard", "Focus on solutions", "Partnership mindset"],
      action: "Brainstorm together, compromise, create agreements both feel good about"
    },
    {
      stage: "Reconnection",
      description: "Repair any emotional disconnection and strengthen the bond",
      indicators: ["Resolution achieved", "Emotions settled", "Gratitude possible", "Intimacy accessible"],
      action: "Express appreciation, physical affection, recommit to the relationship"
    }
  ];

  const researchInsights = [
    {
      finding: "Couples who take breaks during heated arguments are 47% more likely to reach satisfactory resolutions",
      source: "Gottman Institute Research, 2023"
    },
    {
      finding: "Using 'I' statements instead of 'You' statements reduces partner defensiveness by 62%",
      source: "Journal of Marital and Family Therapy, 2022"
    },
    {
      finding: "Couples who focus on underlying needs rather than surface complaints report 73% higher problem-solving satisfaction",
      source: "University of Washington Relationship Lab, 2023"
    },
    {
      finding: "Collaborative problem-solving increases relationship satisfaction by 41% compared to individual decision-making",
      source: "American Psychological Association Study, 2023"
    }
  ];

  const commonConflictTriggers = [
    {
      trigger: "Feeling Unheard or Dismissed",
      deeperNeed: "Validation and emotional safety",
      approach: "Practice active listening and validate emotions before problem-solving",
      example: "'I can see this really matters to you. Help me understand why it's so important.'"
    },
    {
      trigger: "Different Values or Priorities",
      deeperNeed: "Acceptance and compromise",
      approach: "Explore the values underlying different preferences and find creative compromises",
      example: "'It sounds like family time is really important to you, and career growth is important to me. How can we honor both?'"
    },
    {
      trigger: "Unmet Expectations",
      deeperNeed: "Clarity and reliability",
      approach: "Make expectations explicit and create agreements about responsibilities",
      example: "'I realize I had expectations I never clearly communicated. Can we talk about what we both need moving forward?'"
    },
    {
      trigger: "Past Hurts or Resentments",
      deeperNeed: "Healing and trust repair",
      approach: "Address old wounds with compassion and create new positive experiences",
      example: "'I know I hurt you before. What would help you feel safe to trust me again in this area?'"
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
          <div className="flex items-center gap-2 text-rose-600 mb-4">
            <Shield className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Conflict Resolution</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Navigating Conflict: From Argument to Understanding
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">12 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Research-based</span>
            </div>
          </div>
          <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Transform your approach to relationship conflicts with these research-proven strategies. 
              Learn how to turn arguments into opportunities for deeper understanding, stronger connection, 
              and lasting resolution of underlying relationship issues.
            </p>
          </div>
        </header>

        {/* Introduction */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Why Conflict Navigation Matters More Than Conflict Avoidance
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700 dark:text-gray-300">
              <p className="mb-4">
                Many people believe that healthy relationships don't have conflicts. Research shows the opposite is true. 
                The strongest, most satisfied couples actually have conflicts regularly—they've just learned to navigate 
                them in ways that bring them closer together rather than driving them apart.
              </p>
              <p className="mb-4">
                Dr. John Gottman's research reveals that it's not the presence of conflict that predicts relationship 
                failure, but rather <strong>how couples handle conflict</strong> when it arises. Couples who master 
                these conflict navigation skills report significantly higher relationship satisfaction and longevity.
              </p>
              <p>
                The strategies below will help you transform conflicts from relationship threats into opportunities 
                for deeper intimacy, mutual understanding, and collaborative problem-solving.
              </p>
            </div>
          </div>
        </section>

        {/* The 5 Stages of Healthy Conflict */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            The 5 Stages of Healthy Conflict Navigation
          </h2>
          
          <div className="space-y-6">
            {conflictStages.map((stage, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-rose-600 text-white rounded-xl flex items-center justify-center font-bold text-lg">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {stage.stage}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">{stage.description}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        Signs to Watch For
                      </h4>
                      <div className="space-y-2">
                        {stage.indicators.map((indicator, indicatorIndex) => (
                          <div key={indicatorIndex} className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full flex-shrink-0"></div>
                            <span className="text-sm text-gray-700 dark:text-gray-300">{indicator}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <Zap className="h-4 w-4 text-teal-600" />
                        What to Do
                      </h4>
                      <div className="p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                        <p className="text-sm text-teal-800 dark:text-teal-300 leading-relaxed">
                          {stage.action}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Core Conflict Navigation Strategies */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            5 Essential Conflict Navigation Strategies
          </h2>
          
          <div className="space-y-8">
            {conflictStrategies.map((strategy, index) => {
              const IconComponent = strategy.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className={`p-6 border-b border-gray-200 dark:border-gray-700 ${strategy.color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${strategy.color.replace('text-', 'bg-').replace('50', '100')} ${strategy.color.replace('border-', 'border-2 border-')}`}>
                        <IconComponent className={`h-6 w-6 ${strategy.color.split(' ')[2]}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {index + 1}. {strategy.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">{strategy.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid lg:grid-cols-3 gap-6">
                      {/* Examples */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Heart className="h-4 w-4 text-rose-600" />
                          Real Examples
                        </h4>
                        <div className="space-y-3">
                          {strategy.examples.map((example, exampleIndex) => (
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
                          <Target className="h-4 w-4 text-teal-600" />
                          How to Practice
                        </h4>
                        <div className="space-y-2">
                          {strategy.techniques.map((technique, techniqueIndex) => (
                            <div key={techniqueIndex} className="flex items-start gap-2">
                              <div className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></div>
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                {technique}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Benefits */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                          The Results
                        </h4>
                        <div className="space-y-2">
                          {strategy.benefits.map((benefit, benefitIndex) => (
                            <div key={benefitIndex} className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                {benefit}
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

        {/* Common Conflict Triggers */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Understanding Common Conflict Triggers
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Most relationship conflicts stem from a handful of universal triggers. Understanding these patterns 
              helps you address the root cause rather than just the surface symptom.
            </p>
            
            <div className="space-y-6">
              {commonConflictTriggers.map((item, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Trigger: {item.trigger}
                      </h3>
                      <div className="mb-4">
                        <span className="text-sm font-medium text-rose-600 dark:text-rose-400">Deeper Need: </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{item.deeperNeed}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-teal-600 dark:text-teal-400">Approach: </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{item.approach}</span>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                      <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">Try This Instead:</h4>
                      <p className="text-sm text-blue-800 dark:text-blue-300 italic leading-relaxed">
                        {item.example}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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

        {/* Practical Conflict Resolution Script */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Your Conflict Navigation Script
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Use this step-by-step script during conflicts to guide yourself from argument to understanding:
            </p>
            
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6 mb-6">
              <h3 className="font-semibold text-amber-900 dark:text-amber-300 mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5" />
                When You Notice Conflict Rising:
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-amber-800 dark:text-amber-300">Step 1: Pause and Ground Yourself</h4>
                  <p className="text-sm text-amber-700 dark:text-amber-300 pl-4">
                    "I notice I'm getting activated. Let me take a breath and choose my response."
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-amber-800 dark:text-amber-300">Step 2: Express What You're Experiencing</h4>
                  <p className="text-sm text-amber-700 dark:text-amber-300 pl-4">
                    "I'm feeling [emotion] right now, and I want to understand what's happening between us."
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-amber-800 dark:text-amber-300">Step 3: Get Curious About Your Partner</h4>
                  <p className="text-sm text-amber-700 dark:text-amber-300 pl-4">
                    "Help me understand your perspective. What's most important to you in this situation?"
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-amber-800 dark:text-amber-300">Step 4: Validate Before Problem-Solving</h4>
                  <p className="text-sm text-amber-700 dark:text-amber-300 pl-4">
                    "What I'm hearing is... [reflect back]. That makes sense because... [validate their experience]."
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-amber-800 dark:text-amber-300">Step 5: Collaborate on Solutions</h4>
                  <p className="text-sm text-amber-700 dark:text-amber-300 pl-4">
                    "Now that I understand what you need, how can we solve this together in a way that works for both of us?"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Advanced Conflict Scenarios */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Advanced Scenarios: When Conflicts Get Complex
            </h2>
            
            <div className="space-y-8">
              <div className="border-l-4 border-red-400 pl-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  When Your Partner Shuts Down or Withdraws
                </h3>
                <div className="space-y-3">
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>What's happening:</strong> Your partner may be emotionally flooded and unable to process. 
                    Pushing for resolution often makes this worse.
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Try this approach:</strong> "I can see you're overwhelmed right now. What would help you feel 
                    safe to continue this conversation? We can take a break and come back to this when you're ready."
                  </p>
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                    <p className="text-sm text-red-800 dark:text-red-300">
                      <strong>Important:</strong> Respect their need for space, but set a specific time to reconnect. 
                      "Let's take 2 hours and then check in about when we can finish talking about this."
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-l-4 border-orange-400 pl-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  When the Same Fight Keeps Happening
                </h3>
                <div className="space-y-3">
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>What's happening:</strong> You're likely arguing about the symptom, not the root cause. 
                    There's probably an unmet need or unspoken expectation driving the pattern.
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Try this approach:</strong> "We keep having this same conflict, which tells me there's 
                    something deeper we haven't addressed yet. What do you think you really need in this situation?"
                  </p>
                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                    <p className="text-sm text-orange-800 dark:text-orange-300">
                      <strong>Deep dive question:</strong> "If this issue were completely resolved, what would that 
                      give you? What would you feel that you're not feeling now?"
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-l-4 border-purple-400 pl-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  When Past Hurts Keep Coming Up
                </h3>
                <div className="space-y-3">
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>What's happening:</strong> Unhealed wounds from previous conflicts or betrayals are 
                    being triggered by current situations.
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Try this approach:</strong> "I hear that this is bringing up pain from before. That hurt 
                    is valid and important. How can I help you heal from that while we also address today's issue?"
                  </p>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                    <p className="text-sm text-purple-800 dark:text-purple-300">
                      <strong>Healing focus:</strong> Address both the old wound and the current trigger. 
                      Sometimes the old hurt needs attention before you can solve the new problem.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Implementation Challenge */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 rounded-2xl p-8 border border-rose-200 dark:border-rose-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              14-Day Conflict Navigation Challenge
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Week 1: Foundation Building</h3>
                <div className="space-y-3">
                  {[
                    { day: "Days 1-2", focus: "Practice the pause", goal: "Take 3 deep breaths before responding to any friction" },
                    { day: "Days 3-4", focus: "Get curious", goal: "Ask one genuine question about your partner's perspective during disagreements" },
                    { day: "Days 5-7", focus: "Use 'I' statements", goal: "Express your feelings without blaming language" }
                  ].map((week1, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-rose-200 dark:border-rose-700">
                      <div className="w-8 h-8 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center text-rose-700 dark:text-rose-300 text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm">{week1.day}: {week1.focus}</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{week1.goal}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Week 2: Advanced Skills</h3>
                <div className="space-y-3">
                  {[
                    { day: "Days 8-10", focus: "Identify underlying needs", goal: "Look beneath surface complaints to understand deeper needs" },
                    { day: "Days 11-12", focus: "Collaborative solutions", goal: "Create solutions together instead of defending positions" },
                    { day: "Days 13-14", focus: "Reconnection rituals", goal: "Develop ways to restore closeness after conflicts" }
                  ].map((week2, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-rose-200 dark:border-rose-700">
                      <div className="w-8 h-8 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center text-rose-700 dark:text-rose-300 text-sm font-semibold">
                        {index + 4}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm">{week2.day}: {week2.focus}</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{week2.goal}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">📊 Track Your Progress</h4>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white mb-1">Daily Check-in Questions:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Did we pause during any friction today?</li>
                    <li>• Did we practice curiosity over defensiveness?</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white mb-1">Weekly Reflection:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• What conflict pattern did we break?</li>
                    <li>• Where did we show growth?</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white mb-1">Success Indicators:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Faster resolution times</li>
                    <li>• Feeling closer after conflicts</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Emergency Conflict Management */}
        <section className="mb-12">
          <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-8 border border-red-200 dark:border-red-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              When Conflicts Escalate: Emergency Strategies
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-red-900 dark:text-red-300 mb-4">If You're Getting Triggered:</h3>
                <div className="space-y-3">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Physical Signs to Watch:</h4>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      <li>• Heart racing or chest tightness</li>
                      <li>• Feeling hot or flushed</li>
                      <li>• Urge to yell or say hurtful things</li>
                      <li>• Mind going blank or racing thoughts</li>
                    </ul>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">Emergency Responses:</h4>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      <li>• "I need a 20-minute break to calm down"</li>
                      <li>• "I love you and I'm too activated to think clearly right now"</li>
                      <li>• "Let me take some space so I can show up better for this conversation"</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-red-900 dark:text-red-300 mb-4">If Your Partner Is Triggered:</h3>
                <div className="space-y-3">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">What NOT to Do:</h4>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      <li>• Don't chase them if they ask for space</li>
                      <li>• Don't try to logic them out of their emotions</li>
                      <li>• Don't take their words personally in that moment</li>
                      <li>• Don't escalate by getting triggered yourself</li>
                    </ul>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">What TO Do:</h4>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      <li>• Stay calm and grounded yourself</li>
                      <li>• Offer space: "Take the time you need"</li>
                      <li>• Reassure: "I love you and we'll work this out"</li>
                      <li>• Set time to reconnect: "Let's talk when we're both ready"</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Key Takeaways */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-teal-50 to-green-50 dark:from-teal-900/20 dark:to-green-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Key Takeaways for Lasting Change
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Safety First</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Create emotional safety before trying to solve problems. When partners feel safe, they can be vulnerable.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Eye className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Seek Understanding</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Understanding doesn't mean agreeing. You can validate your partner's experience while maintaining your own perspective.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-rose-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Team Mindset</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  You're not opponents fighting to win. You're teammates working together to solve challenges.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* When to Seek Professional Help */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              When to Seek Professional Support
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-amber-600">Consider Professional Help If:</h3>
                <div className="space-y-2">
                  {[
                    "Conflicts regularly escalate to yelling, name-calling, or threats",
                    "One or both partners frequently shut down or withdraw completely",
                    "The same issues keep recurring without any resolution",
                    "You feel unsafe (emotionally or physically) during conflicts",
                    "Conflicts are happening daily and affecting your mental health",
                    "You can't remember the last time you felt close after a disagreement"
                  ].map((sign, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{sign}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-teal-600">You're On the Right Track If:</h3>
                <div className="space-y-2">
                  {[
                    "You can laugh together after conflicts sometimes",
                    "Both partners feel heard, even when you disagree",
                    "You're both willing to take responsibility for your part",
                    "Conflicts lead to solutions and positive changes",
                    "You feel closer and more understanding after working through issues",
                    "You can discuss the relationship itself without it becoming a fight"
                  ].map((sign, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{sign}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-teal-50 dark:bg-teal-900/20 rounded-lg p-6 border border-teal-200 dark:border-teal-800">
              <div className="flex items-center gap-3 mb-4">
                <Heart className="h-6 w-6 text-teal-600" />
                <h4 className="font-semibold text-teal-900 dark:text-teal-300">Professional Relationship Assessment</h4>
              </div>
              <p className="text-sm text-teal-800 dark:text-teal-300 mb-4">
                Not sure if you need professional help? Our comprehensive relationship assessment evaluates your 
                conflict resolution patterns and provides personalized recommendations for improvement.
              </p>
              <button
                onClick={() => navigate('/register')}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Take Our Relationship Assessment
              </button>
            </div>
          </div>
        </section>

        {/* Quick Reference Guide */}
        <section className="mb-12">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Quick Reference: Conflict to Connection
            </h2>
            
            <div className="bg-white dark:bg-gray-700 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
              <div className="grid md:grid-cols-5 gap-6 text-center">
                <div>
                  <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">1. PAUSE</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Notice activation, breathe deeply</p>
                </div>
                <div>
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Eye className="h-6 w-6 text-amber-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">2. CURIOUS</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Ask about their experience</p>
                </div>
                <div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Heart className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">3. VALIDATE</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Acknowledge their feelings</p>
                </div>
                <div>
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Target className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">4. COLLABORATE</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Create solutions together</p>
                </div>
                <div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">5. RECONNECT</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Restore intimacy and closeness</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Next Steps */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Transform Your Conflict Patterns Starting Today
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Immediate Action Steps:</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Commit to taking pauses during the next conflict</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Practice one 'I' statement today about a minor issue</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Share this article with your partner and discuss which pattern to try first</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Set up a weekly relationship check-in to practice these skills</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Get Personalised Guidance:</h3>
                <div className="bg-rose-50 dark:bg-rose-900/20 rounded-lg p-4 border border-rose-200 dark:border-rose-800">
                  <p className="text-sm text-rose-800 dark:text-rose-300 mb-3">
                    Every couple has unique conflict patterns and triggers. Our relationship assessment identifies 
                    your specific areas for improvement and provides customised strategies for your situation.
                  </p>
                  <button
                    onClick={() => navigate('/register')}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors mb-3"
                  >
                    Discover Your Conflict Patterns
                  </button>
                  <p className="text-xs text-rose-700 dark:text-rose-400 text-center">
                    Comprehensive assessment + personalized coaching plan
                  </p>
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
                { title: '5 Communication Patterns That Strengthen Relationships', type: 'Article', duration: '8 min', path: '/resources/communication-patterns' },
                { title: 'Relationship Values Assessment', type: 'Worksheet', duration: '20 min' },
                { title: 'Building Emotional Intimacy Guide', type: 'Video', duration: '15 min' }
              ].map((resource, index) => (
                <div 
                  key={index} 
                  className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600 hover:border-teal-300 dark:hover:border-teal-600 transition-colors cursor-pointer"
                  onClick={() => resource.path && navigate(resource.path)}
                >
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

export default ConflictNavigationArticle;