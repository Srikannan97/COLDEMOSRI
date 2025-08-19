import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Play, 
  Heart, 
  Brain, 
  Clock, 
  CheckCircle,
  Target,
  Lightbulb,
  Pause,
  Eye,
  Ear,
  MessageCircle,
  Shield,
  Award,
  Timer,
  Download
} from 'lucide-react';

const MindfulCommunicationGuide: React.FC = () => {
  const navigate = useNavigate();
  const [currentTechnique, setCurrentTechnique] = useState(1);
  const [practiceLog, setPracticeLog] = useState<Record<string, any>>({});
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());

  const mindfulnesstechniques = [
    {
      title: "Mindful Listening with STOP Technique",
      duration: "4:30",
      difficulty: "Beginner",
      description: "Learn to pause your internal commentary and truly hear your partner",
      components: {
        S: "Stop what you're doing and give full attention",
        T: "Take a breath before responding",
        O: "Observe your partner's words, tone, and body language",
        P: "Proceed with curiosity rather than judgment"
      },
      practice: {
        title: "Daily STOP Practice",
        duration: "10 minutes daily for 1 week",
        instructions: [
          "Practice STOP during one conversation each day",
          "Notice when your mind starts formulating responses while your partner is talking",
          "Gently redirect attention back to your partner's words",
          "End each practice session by sharing one thing you noticed"
        ]
      },
      commonChallenges: [
        "Mind wandering to your own response",
        "Feeling impatient to share your perspective", 
        "Judging what your partner is saying",
        "Getting distracted by emotions triggered by their words"
      ],
      benefits: [
        "Reduces misunderstandings by 40%",
        "Increases partner's feeling of being heard",
        "Decreases defensive reactions",
        "Improves emotional regulation during conversations"
      ]
    },
    {
      title: "Emotional Regulation Through Breathing",
      duration: "3:45",
      difficulty: "Beginner",
      description: "Use breath work to stay calm and present during challenging conversations",
      components: {
        "4-7-8": "Inhale for 4, hold for 7, exhale for 8",
        "Box": "Inhale for 4, hold for 4, exhale for 4, hold for 4",
        "Coherent": "5 seconds in, 5 seconds out for 3-5 minutes",
        "Reset": "3 deep breaths with longer exhales before speaking"
      },
      practice: {
        title: "Breath Awareness Training",
        duration: "5 minutes, 3 times daily for 1 week",
        instructions: [
          "Practice chosen breathing technique during calm moments first",
          "Use breathing when you notice emotional reactivity rising",
          "Signal to your partner when you need a breathing moment",
          "Return to conversation with increased calm and clarity"
        ]
      },
      commonChallenges: [
        "Remembering to breathe when emotions are high",
        "Partner feeling dismissed when you pause to breathe",
        "Thinking breathing is 'silly' or unnecessary",
        "Rushing through the breathing without genuine centering"
      ],
      benefits: [
        "Reduces physiological stress response",
        "Increases thoughtful responding vs. reacting",
        "Models emotional regulation for your partner",
        "Creates space for wisdom to emerge"
      ]
    },
    {
      title: "Present Moment Awareness Practice",
      duration: "5:15",
      difficulty: "Intermediate", 
      description: "Cultivate full presence during conversations by anchoring in the now",
      components: {
        "5-4-3-2-1": "Notice 5 things you see, 4 you hear, 3 you feel, 2 you smell, 1 you taste",
        "Body": "Feel your feet on the ground and your body in the chair",
        "Environment": "Notice temperature, lighting, sounds around you",
        "Partner": "Really see your partner's face, posture, and energy"
      },
      practice: {
        title: "Presence Anchoring",
        duration: "Start of each important conversation for 2 weeks",
        instructions: [
          "Begin conversations by taking 30 seconds to notice your environment",
          "Make eye contact and really see your partner before speaking",
          "When mind wanders, gently return attention to the present moment",
          "Use physical sensations as anchors to present moment awareness"
        ]
      },
      commonChallenges: [
        "Mind constantly planning responses or dwelling on past",
        "Feeling self-conscious about pausing to center",
        "Impatience with 'slowing down' conversation pace",
        "Difficulty maintaining presence when topics are emotionally charged"
      ],
      benefits: [
        "Increases empathy and understanding",
        "Reduces anxiety about conversation outcomes",
        "Improves ability to read partner's emotional state",
        "Creates deeper sense of connection and intimacy"
      ]
    },
    {
      title: "Non-Violent Communication Framework",
      duration: "6:20",
      difficulty: "Intermediate",
      description: "Express needs and feelings without blame or criticism using Marshall Rosenberg's NVC model",
      components: {
        "Observation": "State facts without evaluation or interpretation",
        "Feelings": "Express emotions without 'you' statements",
        "Needs": "Identify underlying needs behind the feelings",
        "Requests": "Make specific, doable requests for behavior"
      },
      practice: {
        title: "NVC Daily Practice",
        duration: "One NVC conversation daily for 2 weeks",
        instructions: [
          "Choose one minor issue to practice NVC framework",
          "Write out your observation, feeling, need, and request before speaking",
          "Speak slowly and pause between each component",
          "Ask your partner to reflect back what they heard"
        ]
      },
      commonChallenges: [
        "Mixing observations with judgments or interpretations",
        "Expressing feelings that are actually thoughts ('I feel like you don't care')",
        "Making demands instead of requests",
        "Impatience with the structured approach"
      ],
      benefits: [
        "Eliminates blame and criticism from communication",
        "Increases understanding of underlying needs",
        "Reduces defensive reactions",
        "Creates collaborative problem-solving approach"
      ]
    },
    {
      title: "Compassionate Response Techniques",
      duration: "4:50",
      difficulty: "Advanced",
      description: "Respond to your partner's emotions with empathy and understanding, even during conflict",
      components: {
        "Reflect": "Mirror back the emotion you're hearing",
        "Validate": "Acknowledge that their feelings make sense",
        "Inquire": "Ask questions to understand more deeply",
        "Support": "Offer comfort or help without trying to fix"
      },
      practice: {
        title: "Compassionate Response Challenge",
        duration: "Practice with every emotional expression for 1 week",
        instructions: [
          "When partner expresses any emotion, reflect it back first",
          "Validate their emotional experience before sharing your own",
          "Ask one question to understand their experience more deeply",
          "Offer support based on what they need, not what you think they need"
        ]
      },
      commonChallenges: [
        "Wanting to fix or solve instead of just understanding",
        "Taking partner's emotions personally",
        "Rushing to share your own perspective",
        "Feeling frustrated when emotions seem 'irrational'"
      ],
      benefits: [
        "Partner feels deeply heard and understood",
        "Conflicts de-escalate more quickly",
        "Increases emotional intimacy and trust",
        "Models emotional intelligence for your partner"
      ]
    },
    {
      title: "Mindful Conflict Navigation",
      duration: "5:35",
      difficulty: "Advanced",
      description: "Apply mindfulness principles to transform conflicts into opportunities for connection",
      components: {
        "Pause": "Create space between trigger and response",
        "Breathe": "Use breath to regulate nervous system",
        "Feel": "Notice emotions in your body without acting on them",
        "Choose": "Respond from wisdom rather than reactivity"
      },
      practice: {
        title: "Conflict Mindfulness Protocol",
        duration: "Apply during any disagreement for 2 weeks",
        instructions: [
          "When conflict begins, both partners take 3 conscious breaths",
          "Share what you're feeling in your body, not just your thoughts",
          "Listen to understand your partner's emotional experience",
          "Focus on finding solutions that honor both people's needs"
        ]
      },
      commonChallenges: [
        "Forgetting mindfulness practices when emotions are high",
        "Partner not participating in mindful approach",
        "Feeling like mindfulness slows down resolution",
        "Difficulty accessing compassion during hurt or anger"
      ],
      benefits: [
        "Transforms conflict from destructive to constructive",
        "Increases mutual understanding during disagreements",
        "Reduces emotional reactivity and escalation",
        "Builds confidence in handling difficult conversations"
      ]
    }
  ];

  const practiceSchedule = [
    { week: 1, focus: "STOP Technique", goal: "Master mindful listening basics" },
    { week: 2, focus: "Breath Regulation", goal: "Stay calm during emotional conversations" },
    { week: 3, focus: "Present Moment", goal: "Increase conversation presence and awareness" },
    { week: 4, focus: "NVC Framework", goal: "Express needs without blame or criticism" },
    { week: 5, focus: "Compassionate Response", goal: "Respond with empathy to all emotions" },
    { week: 6, focus: "Conflict Mindfulness", goal: "Transform disagreements into understanding" }
  ];

  const handleExerciseComplete = (techniqueIndex: number) => {
    setCompletedExercises(prev => new Set(prev).add(techniqueIndex + 1));
    
    // Auto-advance to next technique
    if (techniqueIndex + 1 < mindfulnesstechniques.length) {
      setCurrentTechnique(techniqueIndex + 2);
    }
  };

  const handlePracticeLog = (techniqueId: number, day: number, reflection: string) => {
    setPracticeLog(prev => ({
      ...prev,
      [`technique${techniqueId}_day${day}`]: reflection
    }));
  };

  const downloadProgress = () => {
    const progressData = {
      completedExercises: Array.from(completedExercises),
      practiceLog,
      currentTechnique,
      created: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(progressData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindful-communication-progress-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentTechniqueData = mindfulnesstechniques[currentTechnique - 1];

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
              <span className="text-xl font-bold text-gray-900 dark:text-white">Video Guide</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Guide Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 text-teal-600 mb-4">
            <Lightbulb className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Mindfulness</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Mindful Communication Techniques
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">20 min watch</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">6 interactive techniques</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Learn mindfulness practices that improve listening, empathy, and emotional regulation. 
              This comprehensive guide teaches 6 research-backed techniques for bringing mindful awareness 
              to your relationship communication, reducing reactivity, and increasing genuine connection.
            </p>
          </div>
        </header>

        {/* Technique Navigation */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Mindfulness Techniques</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mindfulnesstechniques.map((technique, index) => {
              const techniqueNumber = index + 1;
              const isActive = currentTechnique === techniqueNumber;
              const isCompleted = completedExercises.has(techniqueNumber);
              
              return (
                <button
                  key={index}
                  onClick={() => setCurrentTechnique(techniqueNumber)}
                  className={`p-4 text-left border-2 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                      : isCompleted
                      ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                      isCompleted 
                        ? 'bg-green-600 text-white' 
                        : isActive 
                        ? 'bg-teal-600 text-white' 
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}>
                      {isCompleted ? <CheckCircle className="h-4 w-4" /> : techniqueNumber}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {technique.duration} • {technique.difficulty}
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
                    {technique.title}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {technique.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Current Technique Content */}
        {currentTechniqueData && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Video Player */}
              <div className="bg-gradient-to-br from-green-900 to-teal-900 aspect-video flex items-center justify-center relative">
                <div className="text-center text-white">
                  <h2 className="text-2xl font-bold mb-4">Technique {currentTechnique}: {currentTechniqueData.title}</h2>
                  <div className="flex items-center justify-center gap-4">
                    <button className="bg-white/20 hover:bg-white/30 text-white p-4 rounded-full transition-colors">
                      <Play className="h-8 w-8" />
                    </button>
                  </div>
                  <div className="mt-4 text-sm text-gray-300">
                    {currentTechniqueData.duration} • {currentTechniqueData.difficulty}
                  </div>
                </div>
                
                {/* Video Progress */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-black/50 rounded-lg p-3">
                    <div className="flex justify-between text-white text-sm mb-2">
                      <span>Technique {currentTechnique} of {mindfulnesstechniques.length}</span>
                      <span>{currentTechniqueData.duration}</span>
                    </div>
                    <div className="w-full bg-gray-600 rounded-full h-1">
                      <div className="bg-gradient-to-r from-green-500 to-teal-500 h-1 rounded-full w-1/2"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technique Content */}
              <div className="p-8">
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    Technique Components
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {Object.entries(currentTechniqueData.components).map(([key, description], index) => (
                      <div key={index} className="p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {key}
                          </div>
                          <span className="font-semibold text-teal-900 dark:text-teal-300">{key}</span>
                        </div>
                        <p className="text-sm text-teal-800 dark:text-teal-200">{description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Practice Exercise */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800 mb-8">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-4 flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Practice Exercise: {currentTechniqueData.practice.title}
                  </h4>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-blue-800 dark:text-blue-200 text-sm mb-4">
                        <strong>Duration:</strong> {currentTechniqueData.practice.duration}
                      </p>
                      <div className="space-y-2">
                        {currentTechniqueData.practice.instructions.map((instruction, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 mt-0.5">
                              {index + 1}
                            </div>
                            <span className="text-sm text-blue-800 dark:text-blue-200">{instruction}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h5 className="font-medium text-blue-900 dark:text-blue-300 mb-3">Practice Reflection</h5>
                      <textarea
                        placeholder="How did this practice go? What did you notice?"
                        className="w-full px-3 py-2 border border-blue-200 dark:border-blue-800 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-blue-900/10 dark:text-white text-sm"
                        rows={4}
                        value={practiceLog[`technique${currentTechnique}_reflection`] || ''}
                        onChange={(e) => setPracticeLog(prev => ({
                          ...prev,
                          [`technique${currentTechnique}_reflection`]: e.target.value
                        }))}
                      />
                    </div>
                  </div>

                  <div className="mt-6 text-center">
                    <button
                      onClick={() => handleExerciseComplete(currentTechnique - 1)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mx-auto"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Complete Technique {currentTechnique}
                    </button>
                  </div>
                </div>

                {/* Common Challenges & Benefits */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Shield className="h-5 w-5 text-red-600" />
                      Common Challenges
                    </h4>
                    <div className="space-y-2">
                      {currentTechniqueData.commonChallenges.map((challenge, index) => (
                        <div key={index} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                          <p className="text-sm text-red-800 dark:text-red-300">{challenge}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <Award className="h-5 w-5 text-green-600" />
                      Proven Benefits
                    </h4>
                    <div className="space-y-2">
                      {currentTechniqueData.benefits.map((benefit, index) => (
                        <div key={index} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                          <p className="text-sm text-green-800 dark:text-green-300">{benefit}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 6-Week Practice Schedule */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                6-Week Mindful Communication Mastery Plan
              </h3>
              {Object.keys(practiceLog).length > 0 && (
                <button
                  onClick={downloadProgress}
                  className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Progress
                </button>
              )}
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {practiceSchedule.map((week, index) => (
                <div
                  key={index}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                    index + 1 === currentTechnique
                      ? 'border-teal-300 dark:border-teal-600 bg-teal-50 dark:bg-teal-900/20'
                      : completedExercises.has(index + 1)
                      ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-600'
                  }`}
                >
                  <div className="text-center mb-4">
                    <div className="font-semibold text-gray-900 dark:text-white">Week {week.week}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{week.focus}</div>
                  </div>
                  
                  <div className="text-xs text-gray-500 dark:text-gray-400 text-center mb-4">
                    {week.goal}
                  </div>

                  <div className="text-center">
                    {completedExercises.has(index + 1) ? (
                      <div className="flex items-center justify-center gap-2 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Completed</span>
                      </div>
                    ) : index + 1 === currentTechnique ? (
                      <div className="flex items-center justify-center gap-2 text-teal-600">
                        <Timer className="h-4 w-4" />
                        <span className="text-sm font-medium">Current</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2 text-gray-400">
                        <Clock className="h-4 w-4" />
                        <span className="text-sm">Upcoming</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Reference Guide */}
        <section className="mb-12">
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-800">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
              Quick Reference: Mindful Communication in Action
            </h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Before Difficult Conversations</h4>
                <div className="space-y-3">
                  {[
                    "Take 3 deep breaths to center yourself",
                    "Set intention for understanding, not winning",
                    "Notice your emotional state and any triggers",
                    "Remind yourself that you're on the same team"
                  ].map((step, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4">During Emotional Moments</h4>
                <div className="space-y-3">
                  {[
                    "Pause and breathe when you feel reactivity rising",
                    "Reflect back what you're hearing before responding",
                    "Ask 'What do you need from me right now?'",
                    "Validate emotions even if you disagree with actions"
                  ].map((step, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Progress Tracking */}
        {completedExercises.size > 0 && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Your Mindfulness Progress
              </h3>
              
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {completedExercises.size}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Techniques Mastered</div>
                </div>
                
                <div className="text-center p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-teal-600 mb-1">
                    {Math.round((completedExercises.size / mindfulnesstechniques.length) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Course Progress</div>
                </div>
                
                <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {completedExercises.size}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Weeks Practiced</div>
                </div>
              </div>

              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-2">
                <div
                  className="bg-gradient-to-r from-green-600 to-teal-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${(completedExercises.size / mindfulnesstechniques.length) * 100}%` }}
                ></div>
              </div>
              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                {completedExercises.size} of {mindfulnesstechniques.length} techniques completed
              </div>
            </div>
          </section>
        )}

        {/* Course Completion */}
        {completedExercises.size === mindfulnesstechniques.length && (
          <section className="mb-12">
            <div className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-2xl p-8 border border-green-200 dark:border-green-800 text-center">
              <Award className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Mindful Communication Mastery Achieved!
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                Congratulations! You've completed all 6 mindful communication techniques. You now have 
                powerful tools for staying present, regulating emotions, and responding with wisdom during 
                all types of relationship conversations.
              </p>
              
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <Lightbulb className="h-8 w-8 text-amber-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Keep Practicing</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Use these techniques daily for lasting change</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <Heart className="h-8 w-8 text-rose-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Share & Teach</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Help your partner learn these techniques too</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Advanced Practice</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Apply mindfulness to all relationship areas</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Brain className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Integrate Mindfulness Into Your Relationship
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Mindful communication is a powerful foundation, but every relationship has unique patterns and triggers. 
              Our comprehensive assessment provides personalized mindfulness strategies for your specific communication style.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Personalized Mindfulness Plan
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border-2 border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                More Communication Resources
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MindfulCommunicationGuide;