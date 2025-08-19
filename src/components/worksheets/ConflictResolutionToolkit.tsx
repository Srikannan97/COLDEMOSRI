import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Download,
  MessageCircle,
  Heart,
  Target,
  Shield,
  Pause,
  RefreshCw
} from 'lucide-react';

const ConflictResolutionToolkit: React.FC = () => {
  const navigate = useNavigate();
  const [activeTemplate, setActiveTemplate] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [conflictType, setConflictType] = useState<string>('');
  const [responses, setResponses] = useState<Record<string, string>>({});

  const templates = [
    {
      title: "Soft Startup Template",
      description: "Begin difficult conversations without triggering defensiveness",
      icon: MessageCircle,
      color: "text-blue-600 bg-blue-50 border-blue-200",
      when: "When you need to bring up a concern or complaint",
      steps: [
        {
          step: "State your feelings without blame",
          template: "I feel _____ when _____",
          example: "I feel overwhelmed when the kitchen stays messy after dinner",
          userInput: "feeling_statement"
        },
        {
          step: "Describe the specific situation",
          template: "The specific situation is _____",
          example: "The specific situation is that dishes pile up and I end up cleaning them late at night",
          userInput: "situation_description"
        },
        {
          step: "Express what you need",
          template: "What I need is _____",
          example: "What I need is help creating a routine where we clean as we cook",
          userInput: "need_statement"
        },
        {
          step: "Ask for collaboration",
          template: "Can we figure out a solution together?",
          example: "Can we figure out a kitchen routine that works for both of us?",
          userInput: "collaboration_request"
        }
      ]
    },
    {
      title: "De-escalation Protocol",
      description: "Cool down heated discussions and return to productive dialogue",
      icon: Pause,
      color: "text-amber-600 bg-amber-50 border-amber-200",
      when: "When the conversation is getting too heated or emotional",
      steps: [
        {
          step: "Recognize escalation signs",
          template: "I notice that _____ (physical/emotional signs)",
          example: "I notice that my heart is racing and I'm starting to raise my voice",
          userInput: "escalation_signs"
        },
        {
          step: "Call for a pause",
          template: "I need to pause this conversation because _____",
          example: "I need to pause this conversation because I want to respond thoughtfully, not reactively",
          userInput: "pause_reason"
        },
        {
          step: "Set return time",
          template: "Can we continue this in _____ (specific time)?",
          example: "Can we continue this in 20 minutes after I take some deep breaths?",
          userInput: "return_time"
        },
        {
          step: "Reconnect before resuming",
          template: "Before we continue, I want you to know _____",
          example: "Before we continue, I want you to know that I love you and I want to solve this together",
          userInput: "reconnection_statement"
        }
      ]
    },
    {
      title: "Repair Conversation Framework",
      description: "Heal from conflicts and rebuild connection after arguments",
      icon: RefreshCw,
      color: "text-green-600 bg-green-50 border-green-200",
      when: "After a conflict to repair and reconnect",
      steps: [
        {
          step: "Take responsibility for your part",
          template: "I take responsibility for _____ during our conflict",
          example: "I take responsibility for raising my voice and making you feel unheard",
          userInput: "responsibility_statement"
        },
        {
          step: "Acknowledge impact on partner",
          template: "I imagine that felt _____ for you",
          example: "I imagine that felt dismissive and hurtful for you",
          userInput: "impact_acknowledgment"
        },
        {
          step: "Ask for their experience",
          template: "Can you help me understand how that affected you?",
          example: "Can you help me understand how that affected you?",
          userInput: "experience_inquiry"
        },
        {
          step: "Commit to different behavior",
          template: "Next time, I will _____ instead",
          example: "Next time, I will take a break when I feel my voice rising",
          userInput: "behavior_commitment"
        },
        {
          step: "Request reconnection",
          template: "What would help you feel close to me again?",
          example: "What would help you feel close to me again?",
          userInput: "reconnection_request"
        }
      ]
    },
    {
      title: "Understanding Beneath the Surface",
      description: "Uncover the deeper needs and emotions behind surface-level conflicts",
      icon: Target,
      color: "text-purple-600 bg-purple-50 border-purple-200",
      when: "When conflicts keep recurring or seem disproportionate to the trigger",
      steps: [
        {
          step: "Identify the surface issue",
          template: "On the surface, we're arguing about _____",
          example: "On the surface, we're arguing about who takes out the trash",
          userInput: "surface_issue"
        },
        {
          step: "Explore underlying emotions",
          template: "But underneath, I think I'm feeling _____",
          example: "But underneath, I think I'm feeling unappreciated and taken for granted",
          userInput: "underlying_emotions"
        },
        {
          step: "Identify the deeper need",
          template: "What I really need is _____",
          example: "What I really need is to feel like we're a team and my contributions matter",
          userInput: "deeper_need"
        },
        {
          step: "Connect to relationship values",
          template: "This connects to my value of _____ in our relationship",
          example: "This connects to my value of partnership and mutual support in our relationship",
          userInput: "relationship_value"
        },
        {
          step: "Request understanding",
          template: "Can you help me feel _____ in our relationship?",
          example: "Can you help me feel appreciated and supported in our relationship?",
          userInput: "understanding_request"
        }
      ]
    }
  ];

  const conflictTypes = [
    { value: "household", label: "Household Management" },
    { value: "money", label: "Money & Finances" },
    { value: "time", label: "Time & Priorities" },
    { value: "family", label: "Family & In-laws" },
    { value: "intimacy", label: "Intimacy & Affection" },
    { value: "communication", label: "Communication Style" },
    { value: "future", label: "Future Plans & Goals" },
    { value: "trust", label: "Trust & Security" },
    { value: "other", label: "Other Issue" }
  ];

  const handleStepComplete = (templateIndex: number, stepIndex: number) => {
    const stepKey = `template${templateIndex}-step${stepIndex}`;
    setCompletedSteps(prev => new Set(prev).add(stepKey));
  };

  const handleResponseChange = (key: string, value: string) => {
    setResponses(prev => ({ ...prev, [key]: value }));
  };

  const downloadResults = () => {
    const results = {
      conflictType,
      responses,
      completedSteps: Array.from(completedSteps),
      templates: templates.map(t => t.title),
      created: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conflict-resolution-plan-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Interactive Worksheet</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Worksheet Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Users className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Interactive Toolkit</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Conflict Resolution Toolkit
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">30 min exercise</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">4 conversation templates</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-amber-50 to-red-50 dark:from-amber-900/20 dark:to-red-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Master the art of productive conflict resolution with step-by-step conversation templates. 
              Each template guides you through proven frameworks for navigating disagreements constructively, 
              from initial approach through complete resolution and reconnection.
            </p>
          </div>
        </header>

        {/* Conflict Type Selection */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Step 1: Identify Your Conflict Type
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Understanding the category of your conflict helps choose the most effective approach.
            </p>
            
            <div className="grid md:grid-cols-3 gap-4">
              {conflictTypes.map((type, index) => (
                <button
                  key={index}
                  onClick={() => setConflictType(type.value)}
                  className={`p-4 text-left border-2 rounded-lg transition-all duration-200 ${
                    conflictType === type.value
                      ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <div className="font-medium">{type.label}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Conversation Templates */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                Step 2: Choose Your Conversation Template
              </h2>
              {Object.keys(responses).length > 0 && (
                <button
                  onClick={downloadResults}
                  className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download My Plan
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {templates.map((template, templateIndex) => {
                const IconComponent = template.icon;
                return (
                  <div
                    key={templateIndex}
                    className={`p-6 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                      activeTemplate === templateIndex
                        ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                    onClick={() => setActiveTemplate(activeTemplate === templateIndex ? null : templateIndex)}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${template.color}`}>
                        <IconComponent className={`h-5 w-5 ${template.color.split(' ')[0]}`} />
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{template.title}</h3>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{template.description}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      <strong>Best for:</strong> {template.when}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Active Template Details */}
            {activeTemplate !== null && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
                <div className={`rounded-xl p-6 mb-6 ${templates[activeTemplate].color.replace('text-', 'bg-').replace('50', '500/10')}`}>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {templates[activeTemplate].title}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {templates[activeTemplate].description}
                  </p>
                </div>

                <div className="space-y-6">
                  {templates[activeTemplate].steps.map((step, stepIndex) => {
                    const stepKey = `template${activeTemplate}-step${stepIndex}`;
                    const isCompleted = completedSteps.has(stepKey);
                    
                    return (
                      <div key={stepIndex} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                        <div className="flex items-start gap-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-white ${
                            isCompleted ? 'bg-green-600' : 'bg-gray-400'
                          }`}>
                            {stepIndex + 1}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                              {step.step}
                            </h4>
                            
                            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
                              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">TEMPLATE:</p>
                              <p className="text-gray-800 dark:text-gray-200 font-mono text-sm mb-3">
                                "{step.template}"
                              </p>
                              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">EXAMPLE:</p>
                              <p className="text-gray-700 dark:text-gray-300 text-sm italic">
                                "{step.example}"
                              </p>
                            </div>

                            <div className="space-y-3">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Your personalized version:
                              </label>
                              <textarea
                                value={responses[step.userInput] || ''}
                                onChange={(e) => handleResponseChange(step.userInput, e.target.value)}
                                placeholder={`Write your version of: ${step.template}`}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none dark:bg-gray-700 dark:text-white"
                                rows={3}
                              />
                              
                              {responses[step.userInput] && (
                                <button
                                  onClick={() => handleStepComplete(activeTemplate, stepIndex)}
                                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                                    isCompleted
                                      ? 'bg-green-600 text-white'
                                      : 'bg-teal-600 hover:bg-teal-700 text-white'
                                  }`}
                                >
                                  {isCompleted ? (
                                    <>
                                      <CheckCircle className="h-4 w-4" />
                                      Completed
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle className="h-4 w-4" />
                                      Mark Complete
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Emergency Protocols */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              Emergency Conflict Protocols
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-6 border border-red-200 dark:border-red-800">
                <h3 className="font-semibold text-red-900 dark:text-red-300 mb-4">When to Stop and Seek Help</h3>
                <ul className="text-sm text-red-800 dark:text-red-200 space-y-2">
                  <li>• Any threat of physical violence or actual violence</li>
                  <li>• Verbal abuse, name-calling, or character assassination</li>
                  <li>• Bringing up past betrayals as weapons</li>
                  <li>• Either partner expressing thoughts of self-harm</li>
                  <li>• Substance use during or to cope with conflict</li>
                  <li>• Same conflict repeating without resolution for months</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-4">Immediate De-escalation</h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                  <li>• "I need to take a break to respond thoughtfully"</li>
                  <li>• "Let's agree to talk about this tomorrow when we're calmer"</li>
                  <li>• "I can see we're both really upset. How can we slow this down?"</li>
                  <li>• "I love you and I want to solve this together"</li>
                  <li>• "What do you need from me right now to feel safe?"</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Shield className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Transform Conflict into Connection
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              These templates provide a strong foundation, but every relationship is unique. Our comprehensive 
              assessment includes personalized conflict resolution strategies based on your specific dynamics.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Personalized Strategies
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                More Conflict Resources
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ConflictResolutionToolkit;