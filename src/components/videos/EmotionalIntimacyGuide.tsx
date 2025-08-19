import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  BookOpen, 
  Play, 
  Heart, 
  Users, 
  Clock, 
  CheckCircle,
  Target,
  MessageCircle,
  Shield,
  Award,
  Pause,
  SkipForward
} from 'lucide-react';

const EmotionalIntimacyGuide: React.FC = () => {
  const navigate = useNavigate();
  const [currentModule, setCurrentModule] = useState(1);
  const [completedModules, setCompletedModules] = useState<Set<number>>(new Set());
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const modules = [
    {
      title: "Understanding Emotional Intimacy",
      duration: "3:30",
      description: "Learn what emotional intimacy really means and why it's the foundation of lasting relationships",
      keyPoints: [
        "The difference between emotional and physical intimacy",
        "Why emotional safety comes before emotional closeness",
        "Common barriers to emotional intimacy",
        "Signs of healthy emotional connection"
      ],
      exercise: {
        title: "Intimacy Self-Assessment",
        description: "Reflect on your current level of emotional intimacy",
        questions: [
          "On a scale of 1-10, how emotionally connected do you feel to your partner?",
          "What makes you feel most emotionally close to your partner?",
          "When do you feel most emotionally distant or disconnected?",
          "What would help you feel safer being vulnerable?"
        ]
      }
    },
    {
      title: "Building Emotional Safety",
      duration: "4:15",
      description: "Create the psychological safety necessary for deep emotional connection",
      keyPoints: [
        "The neuroscience of emotional safety",
        "How to respond to your partner's emotions",
        "Creating predictable emotional responsiveness",
        "Repairing after emotional safety is broken"
      ],
      exercise: {
        title: "Safety Building Practice",
        description: "Practice creating emotional safety in daily interactions",
        questions: [
          "What does your partner do that makes you feel emotionally safe?",
          "What do you do that might make your partner feel unsafe?",
          "How can you better respond when your partner shares emotions?",
          "What agreement can you make about handling big emotions?"
        ]
      }
    },
    {
      title: "The Art of Vulnerable Sharing",
      duration: "3:45",
      description: "Learn to share your inner world in ways that build connection rather than create distance",
      keyPoints: [
        "Timing and setting for vulnerable conversations",
        "How to share without overwhelming your partner",
        "The difference between vulnerability and emotional dumping",
        "Gradual vulnerability building strategies"
      ],
      exercise: {
        title: "Vulnerability Practice",
        description: "Practice sharing vulnerably in a structured way",
        questions: [
          "What's one small vulnerability you could share this week?",
          "How do you prefer to receive vulnerable sharing from your partner?",
          "What fears do you have about being vulnerable?",
          "How can you support your partner when they're vulnerable?"
        ]
      }
    },
    {
      title: "Active Emotional Listening",
      duration: "4:00",
      description: "Master the skills of hearing and responding to emotions effectively",
      keyPoints: [
        "Listening for emotions beneath the words",
        "Reflecting emotions vs. reflecting content",
        "When and how to offer advice vs. support",
        "Body language and emotional listening"
      ],
      exercise: {
        title: "Listening Skills Practice",
        description: "Practice advanced emotional listening techniques",
        questions: [
          "How well do you currently listen to your partner's emotions?",
          "What distracts you from listening fully?",
          "How does your partner prefer to be heard?",
          "What listening skills do you want to develop?"
        ]
      }
    },
    {
      title: "Maintaining Intimacy Through Challenges",
      duration: "3:20",
      description: "Keep emotional connection strong during stress, conflict, and life transitions",
      keyPoints: [
        "Emotional intimacy during conflict",
        "Supporting each other through individual challenges",
        "Maintaining connection during busy or stressful periods",
        "Growing together through life changes"
      ],
      exercise: {
        title: "Challenge Resilience Planning",
        description: "Create strategies for maintaining intimacy during difficult times",
        questions: [
          "How does stress affect your emotional connection?",
          "What helps you stay connected during challenging times?",
          "How can you support each other's individual growth?",
          "What systems can you create for maintaining intimacy?"
        ]
      }
    }
  ];

  const handleModuleComplete = (moduleIndex: number) => {
    setCompletedModules(prev => new Set(prev).add(moduleIndex + 1));
    if (moduleIndex + 1 < modules.length) {
      setCurrentModule(moduleIndex + 2);
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    // In a real implementation, this would control video playback
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDuration = modules.reduce((sum, module) => {
    const [mins, secs] = module.duration.split(':').map(Number);
    return sum + mins * 60 + secs;
  }, 0);

  const currentModuleData = modules[currentModule - 1];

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
            <Play className="h-5 w-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Video Guide</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Building Emotional Intimacy: A Step-by-Step Guide
          </h1>
          <div className="flex items-center gap-6 text-gray-600 dark:text-gray-400 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm">{formatTime(totalDuration)} total</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span className="text-sm">5 interactive modules</span>
            </div>
          </div>
          <div className="bg-gradient-to-r from-rose-50 to-purple-50 dark:from-rose-900/20 dark:to-purple-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-6">
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              Master the art of deep emotional connection with this comprehensive video guide. Each module 
              combines expert instruction with practical exercises to help you build lasting emotional intimacy 
              with your partner through proven techniques and real-world application.
            </p>
          </div>
        </header>

        {/* Module Navigation */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Course Modules</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {modules.map((module, index) => {
              const moduleNumber = index + 1;
              const isActive = currentModule === moduleNumber;
              const isCompleted = completedModules.has(moduleNumber);
              
              return (
                <button
                  key={index}
                  onClick={() => setCurrentModule(moduleNumber)}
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
                      {isCompleted ? <CheckCircle className="h-4 w-4" /> : moduleNumber}
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{module.duration}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
                    {module.title}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {module.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Current Module Content */}
        {currentModuleData && (
          <section className="mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Video Player Simulation */}
              <div className="bg-gray-900 aspect-video flex items-center justify-center relative">
                <div className="text-center text-white">
                  <h2 className="text-2xl font-bold mb-4">Module {currentModule}: {currentModuleData.title}</h2>
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={handlePlayPause}
                      className="bg-teal-600 hover:bg-teal-700 text-white p-4 rounded-full transition-colors"
                    >
                      {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                    </button>
                  </div>
                  <div className="mt-4 text-sm text-gray-300">
                    {formatTime(currentTime)} / {currentModuleData.duration}
                  </div>
                </div>
                
                {/* Video Controls */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-black/50 rounded-lg p-3">
                    <div className="w-full bg-gray-600 rounded-full h-1 mb-2">
                      <div className="bg-teal-600 h-1 rounded-full w-1/3"></div>
                    </div>
                    <div className="flex items-center justify-between text-white text-sm">
                      <span>Module {currentModule} of {modules.length}</span>
                      <span>{currentModuleData.duration}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Module Content */}
              <div className="p-8">
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    What You'll Learn
                  </h3>
                  <div className="grid md:grid-cols-2 gap-3">
                    {currentModuleData.keyPoints.map((point, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                        <CheckCircle className="h-4 w-4 text-teal-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-teal-800 dark:text-teal-300">{point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Exercise */}
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Interactive Exercise: {currentModuleData.exercise.title}
                  </h4>
                  <p className="text-blue-800 dark:text-blue-200 text-sm mb-4">
                    {currentModuleData.exercise.description}
                  </p>
                  
                  <div className="space-y-4">
                    {currentModuleData.exercise.questions.map((question, index) => (
                      <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          {index + 1}. {question}
                        </label>
                        <textarea
                          placeholder="Your reflection..."
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                          rows={3}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 text-center">
                    <button
                      onClick={() => handleModuleComplete(currentModule - 1)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 mx-auto"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Complete Module {currentModule}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Progress Overview */}
        <section className="mb-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Your Progress
            </h3>
            
            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                <div className="text-2xl font-bold text-teal-600 mb-1">
                  {completedModules.size}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Modules Completed</div>
              </div>
              
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {Math.round((completedModules.size / modules.length) * 100)}%
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Course Progress</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {formatTime(Math.floor((completedModules.size / modules.length) * totalDuration))}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Time Invested</div>
              </div>
            </div>

            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-2">
              <div
                className="bg-gradient-to-r from-teal-600 to-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${(completedModules.size / modules.length) * 100}%` }}
              ></div>
            </div>
            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              {completedModules.size} of {modules.length} modules completed
            </div>
          </div>
        </section>

        {/* Next Steps */}
        {completedModules.size === modules.length && (
          <section className="mb-12">
            <div className="bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-2xl p-8 border border-green-200 dark:border-green-800">
              <div className="text-center">
                <Award className="h-16 w-16 text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  Congratulations! Course Complete
                </h2>
                <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
                  You've completed all 5 modules on building emotional intimacy. You now have the tools 
                  and knowledge to create deeper emotional connection in your relationship.
                </p>
                
                <div className="grid md:grid-cols-3 gap-4 mb-8">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <Heart className="h-8 w-8 text-rose-600 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">Practice Daily</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Apply one technique each day</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">Share & Practice</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Discuss learnings with your partner</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">Build Gradually</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Increase intimacy slowly and safely</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Call to Action */}
        <section>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 text-center">
            <Target className="h-12 w-12 text-teal-600 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Ready for Personalized Intimacy Coaching?
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              While this guide provides excellent foundation skills, every relationship has unique intimacy 
              patterns and needs. Our comprehensive assessment provides personalized strategies for your specific dynamic.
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
                More Video Guides
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default EmotionalIntimacyGuide;