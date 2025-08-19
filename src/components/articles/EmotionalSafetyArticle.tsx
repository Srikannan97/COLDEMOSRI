import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Shield, Heart, Users, Clock, CheckCircle, AlertTriangle, Award } from 'lucide-react';

const EmotionalSafetyArticle: React.FC = () => {
  const navigate = useNavigate();

  const safetyFoundations = [
    {
      title: "Predictable Responsiveness",
      icon: CheckCircle,
      description: "Being consistently available and responsive to your partner's emotional needs.",
      indicators: [
        "Your partner feels comfortable sharing vulnerable thoughts with you",
        "You respond to emotional bids for connection with attention and care",
        "Your reactions to your partner's emotions are generally supportive and understanding",
        "Your partner doesn't walk on eggshells around you"
      ],
      practices: [
        "When your partner shares something important, put down what you're doing and give full attention",
        "Respond to emotional sharing with curiosity rather than immediate advice or judgment",
        "Show up consistently in small moments - these build trust for big moments",
        "Apologize quickly and sincerely when you miss or dismiss your partner's emotional needs"
      ]
    },
    {
      title: "Non-Judgment Zone Creation",
      icon: Shield,
      description: "Creating space where both partners can be authentic without fear of criticism or rejection.",
      indicators: [
        "Your partner shares their true thoughts and feelings, even when they differ from yours",
        "Mistakes are met with understanding rather than immediate criticism",
        "Both partners can express needs without being labeled as 'needy' or 'demanding'",
        "Past hurts or failures aren't repeatedly brought up as weapons"
      ],
      practices: [
        "Practice the phrase 'That makes sense' even when you disagree with the content",
        "Separate the behavior from the person when addressing concerns",
        "Ask 'What do you need from me right now?' instead of trying to fix or advise",
        "Create agreements about how to handle differences in opinions or values"
      ]
    },
    {
      title: "Emotional Validation Skills",
      icon: Heart,
      description: "Acknowledging and affirming your partner's emotional experience as valid and understandable.",
      indicators: [
        "Your partner feels heard and understood, even during disagreements",
        "You can reflect back your partner's emotions accurately",
        "Your partner says they feel 'seen' by you",
        "Conflicts de-escalate when you validate rather than defend"
      ],
      practices: [
        "Use phrases like 'It makes sense that you'd feel that way because...'",
        "Reflect emotions before content: 'You sound frustrated' before 'Here's what I think'",
        "Ask about the emotion behind the words: 'What are you feeling right now?'",
        "Validate the emotion even if you disagree with the expression of it"
      ]
    },
    {
      title: "Conflict Safety Protocols",
      icon: Users,
      description: "Having agreed-upon ways to handle disagreements that protect both partners' emotional well-being.",
      indicators: [
        "Both partners feel safe to bring up concerns or complaints",
        "Conflicts stay focused on the issue rather than attacking character",
        "Both partners have ways to take breaks when emotions get too intense",
        "There's a clear process for repairing connection after disagreements"
      ],
      practices: [
        "Establish a signal or phrase for when things are getting too heated",
        "Agree on a cooling-off period protocol (20 minutes to 24 hours)",
        "Practice 'soft startup' - beginning difficult conversations gently",
        "Create a repair ritual for reconnecting after conflicts"
      ]
    }
  ];

  const redFlags = [
    {
      warning: "Emotional Unpredictability",
      description: "When your partner never knows which version of you they'll encounter",
      impact: "Creates hypervigilance and prevents authentic self-expression",
      solution: "Develop emotional self-awareness and regulation practices"
    },
    {
      warning: "Criticism vs. Complaint",
      description: "Attacking your partner's character rather than addressing specific behaviors",
      impact: "Triggers defensiveness and shuts down communication",
      solution: "Focus on specific situations and your own emotional response"
    },
    {
      warning: "Emotional Dismissal",
      description: "Minimizing, ignoring, or invalidating your partner's emotional experiences",
      impact: "Creates emotional isolation and erodes trust over time",
      solution: "Practice curiosity about emotions you don't understand"
    },
    {
      warning: "Stonewalling",
      description: "Shutting down emotionally and refusing to engage in resolution",
      impact: "Leaves partner feeling abandoned and problems unresolved",
      solution: "Learn to communicate your need for space while staying connected"
    }
  ];

  const buildingSafetyExercises = [
    {
      title: "Daily Emotional Temperature Check",
      duration: "3 minutes",
      description: "Brief daily check-in to stay connected to each other's emotional state",
      steps: [
        "Ask: 'What's your emotional temperature today on a scale of 1-10?'",
        "Listen without trying to fix or change anything",
        "Ask: 'What would help you feel supported today?'",
        "Offer specific support based on their answer"
      ]
    },
    {
      title: "Weekly Safety Audit",
      duration: "15 minutes", 
      description: "Regular assessment of emotional safety in your relationship",
      steps: [
        "Each partner answers: 'This week I felt most emotionally safe when...'",
        "Share: 'This week I felt less safe when...' (without blame)",
        "Discuss: 'One thing we could do differently next week is...'",
        "Plan one specific action to increase emotional safety"
      ]
    },
    {
      title: "Vulnerability Practice",
      duration: "10 minutes",
      description: "Structured practice of sharing and receiving vulnerable emotions",
      steps: [
        "One partner shares something they feel vulnerable about (2 minutes)",
        "Other partner reflects what they heard without advice (1 minute)",
        "Sharing partner says if they feel heard and understood",
        "Switch roles and repeat the process"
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
            <Shield className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Trust & Safety</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Creating Emotional Safety in Relationships
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">9 min read</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Expert-reviewed</span>
            </div>
          </div>
          <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Emotional safety is the foundation of deep intimacy and lasting love. Learn how to create an 
              environment where vulnerability thrives, trust deepens, and both partners can show up authentically 
              without fear of judgment or rejection.
            </p>
          </div>
        </header>

        {/* Foundation Elements */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            The 4 Pillars of Emotional Safety
          </h2>
          
          <div className="space-y-8">
            {safetyFoundations.map((foundation, index) => {
              const IconComponent = foundation.icon;
              return (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center">
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {foundation.title}
                      </h3>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mt-3">{foundation.description}</p>
                  </div>

                  <div className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Indicators */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          Signs This is Present
                        </h4>
                        <div className="space-y-2">
                          {foundation.indicators.map((indicator, indicatorIndex) => (
                            <div key={indicatorIndex} className="flex items-start gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                              <div className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-green-800 dark:text-green-300">{indicator}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Practices */}
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Target className="h-4 w-4 text-teal-600" />
                          How to Build This
                        </h4>
                        <div className="space-y-2">
                          {foundation.practices.map((practice, practiceIndex) => (
                            <div key={practiceIndex} className="flex items-start gap-2 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                              <div className="w-1.5 h-1.5 bg-teal-600 rounded-full mt-2 flex-shrink-0"></div>
                              <span className="text-sm text-teal-800 dark:text-teal-300">{practice}</span>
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

        {/* Red Flags Section */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center flex items-center justify-center gap-2">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              Recognizing Emotional Unsafety
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {redFlags.map((flag, index) => (
                <div key={index} className="border-l-4 border-red-400 bg-red-50 dark:bg-red-900/20 p-6 rounded-r-lg">
                  <h3 className="font-semibold text-red-900 dark:text-red-300 mb-2">
                    🚩 {flag.warning}
                  </h3>
                  <p className="text-red-800 dark:text-red-200 text-sm mb-3 leading-relaxed">
                    <strong>What it looks like:</strong> {flag.description}
                  </p>
                  <p className="text-red-700 dark:text-red-300 text-sm mb-3">
                    <strong>Impact:</strong> {flag.impact}
                  </p>
                  <p className="text-red-900 dark:text-red-200 text-sm font-medium">
                    <strong>Path forward:</strong> {flag.solution}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Practical Exercises */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-8 border border-blue-200 dark:border-blue-800">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8 text-center">
              Building Safety: 3 Essential Exercises
            </h2>
            
            <div className="space-y-8">
              {buildingSafetyExercises.map((exercise, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {exercise.title}
                    </h3>
                    <span className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                      {exercise.duration}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">{exercise.description}</p>
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white">Step-by-step process:</h4>
                    {exercise.steps.map((step, stepIndex) => (
                      <div key={stepIndex} className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                          {stepIndex + 1}
                        </div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recovery from Breaks in Safety */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Repairing Safety After It's Been Broken
            </h2>
            
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6 mb-6">
              <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                <strong>Important:</strong> Even the safest relationships experience moments where safety is compromised. 
                The key is recognizing these moments quickly and having a process for repair and reconnection.
              </p>
            </div>

            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Recognize</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Notice when your partner withdraws emotionally or when you've been reactive rather than responsive.
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="h-8 w-8 text-amber-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Acknowledge</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Take responsibility for your part without defensiveness. Validate your partner's experience.
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Reconnect</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Focus on rebuilding connection through understanding and commitment to do better.
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Repair Conversation Template:</h4>
                <div className="space-y-3 text-sm">
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>1. Acknowledge:</strong> "I realize that when I [specific behavior], it probably felt [emotion] for you."
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>2. Take responsibility:</strong> "That wasn't the impact I wanted to have, and I take full responsibility for my part."
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>3. Ask for understanding:</strong> "Can you help me understand how that affected you?"
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>4. Commit to change:</strong> "Next time, I commit to [specific different behavior]. How does that sound to you?"
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>5. Reconnect:</strong> "What would help you feel close to me again right now?"
                  </p>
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
              Build Deeper Safety Together
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Ready to assess and strengthen the emotional safety in your relationship? Our comprehensive 
              assessment includes specific measures of trust, safety, and emotional connection.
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
                More Resources
              </button>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
};

export default EmotionalSafetyArticle;