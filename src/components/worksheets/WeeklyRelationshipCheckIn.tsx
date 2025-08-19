import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Heart, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Download, 
  Share2,
  Star,
  Target,
  MessageCircle,
  TrendingUp,
  Users,
  Lightbulb,
  Award,
  Plus,
  Minus,
  Save,
  RefreshCw
} from 'lucide-react';

interface CheckInData {
  weekOf: string;
  appreciations: {
    partner1: string[];
    partner2: string[];
  };
  challenges: {
    relationship: string[];
    individual: string[];
  };
  emotions: {
    partner1: { emotion: string; intensity: number; reason: string }[];
    partner2: { emotion: string; intensity: number; reason: string }[];
  };
  intimacy: {
    emotional: number;
    physical: number;
    intellectual: number;
    spiritual: number;
    notes: string;
  };
  communication: {
    quality: number;
    frequency: number;
    conflicts: number;
    resolution: string;
  };
  goals: {
    lastWeek: { goal: string; achieved: boolean; notes: string }[];
    thisWeek: { goal: string; priority: 'low' | 'medium' | 'high'; responsible: string }[];
  };
  dateNight: {
    happened: boolean;
    activity: string;
    satisfaction: number;
    nextWeekPlan: string;
  };
  gratitude: {
    relationship: string[];
    life: string[];
  };
  improvements: {
    individual: string[];
    relationship: string[];
  };
  nextWeekFocus: string;
  overallSatisfaction: number;
  notes: string;
}

const WeeklyRelationshipCheckIn: React.FC = () => {
  const navigate = useNavigate();
  const [currentSection, setCurrentSection] = useState(0);
  const [checkInData, setCheckInData] = useState<CheckInData>({
    weekOf: new Date().toISOString().split('T')[0],
    appreciations: { partner1: [''], partner2: [''] },
    challenges: { relationship: [''], individual: [''] },
    emotions: { 
      partner1: [{ emotion: '', intensity: 5, reason: '' }], 
      partner2: [{ emotion: '', intensity: 5, reason: '' }] 
    },
    intimacy: { emotional: 5, physical: 5, intellectual: 5, spiritual: 5, notes: '' },
    communication: { quality: 5, frequency: 5, conflicts: 0, resolution: '' },
    goals: { 
      lastWeek: [{ goal: '', achieved: false, notes: '' }],
      thisWeek: [{ goal: '', priority: 'medium', responsible: '' }]
    },
    dateNight: { happened: false, activity: '', satisfaction: 5, nextWeekPlan: '' },
    gratitude: { relationship: [''], life: [''] },
    improvements: { individual: [''], relationship: [''] },
    nextWeekFocus: '',
    overallSatisfaction: 5,
    notes: ''
  });

  const [isCompleted, setIsCompleted] = useState(false);
  const [savedResults, setSavedResults] = useState<any>(null);

  const sections = [
    { title: 'Week Overview', icon: Calendar },
    { title: 'Appreciations', icon: Heart },
    { title: 'Emotional Check-in', icon: MessageCircle },
    { title: 'Intimacy Review', icon: Users },
    { title: 'Communication Assessment', icon: MessageCircle },
    { title: 'Goals & Progress', icon: Target },
    { title: 'Date Night Review', icon: Star },
    { title: 'Gratitude & Growth', icon: TrendingUp },
    { title: 'Week Ahead Planning', icon: Lightbulb }
  ];

  useEffect(() => {
    // Load saved data from localStorage
    const saved = localStorage.getItem('weeklyCheckIn');
    if (saved) {
      try {
        const parsedData = JSON.parse(saved);
        setCheckInData(parsedData);
      } catch (error) {
        console.error('Failed to load saved data:', error);
      }
    }
  }, []);

  const saveProgress = () => {
    localStorage.setItem('weeklyCheckIn', JSON.stringify(checkInData));
  };

  const updateData = (path: string, value: any) => {
    const keys = path.split('.');
    const newData = { ...checkInData };
    let current: any = newData;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    
    setCheckInData(newData);
    saveProgress();
  };

  const addArrayItem = (path: string, defaultValue: any) => {
    const keys = path.split('.');
    const newData = { ...checkInData };
    let current: any = newData;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]].push(defaultValue);
    
    setCheckInData(newData);
    saveProgress();
  };

  const removeArrayItem = (path: string, index: number) => {
    const keys = path.split('.');
    const newData = { ...checkInData };
    let current: any = newData;
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]].splice(index, 1);
    
    setCheckInData(newData);
    saveProgress();
  };

  const completeCheckIn = () => {
    const results = {
      completedAt: new Date().toISOString(),
      data: checkInData,
      insights: generateInsights(checkInData)
    };
    
    setSavedResults(results);
    setIsCompleted(true);
    localStorage.setItem('weeklyCheckInResults', JSON.stringify(results));
  };

  const generateInsights = (data: CheckInData) => {
    const insights = [];
    
    // Communication insights
    if (data.communication.quality < 3) {
      insights.push({
        area: 'Communication',
        level: 'attention',
        message: 'Focus on improving communication quality this week through active listening and daily check-ins.'
      });
    } else if (data.communication.quality >= 4) {
      insights.push({
        area: 'Communication',
        level: 'strength',
        message: 'Great communication! Continue these positive patterns.'
      });
    }

    // Intimacy insights
    const avgIntimacy = (data.intimacy.emotional + data.intimacy.physical + data.intimacy.intellectual + data.intimacy.spiritual) / 4;
    if (avgIntimacy < 3) {
      insights.push({
        area: 'Intimacy',
        level: 'attention',
        message: 'Consider prioritizing intimacy in multiple dimensions this week.'
      });
    }

    // Goal achievement
    const achievedGoals = data.goals.lastWeek.filter(g => g.achieved).length;
    if (achievedGoals === 0) {
      insights.push({
        area: 'Goals',
        level: 'attention',
        message: 'Consider setting smaller, more achievable weekly goals.'
      });
    }

    // Overall satisfaction
    if (data.overallSatisfaction >= 4) {
      insights.push({
        area: 'Overall',
        level: 'strength',
        message: 'Your relationship satisfaction is strong. Focus on maintaining these positive patterns.'
      });
    }

    return insights;
  };

  const downloadResults = () => {
    const dataStr = JSON.stringify(savedResults || { data: checkInData }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `relationship-checkin-${checkInData.weekOf}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  const resetWorksheet = () => {
    localStorage.removeItem('weeklyCheckIn');
    localStorage.removeItem('weeklyCheckInResults');
    window.location.reload();
  };

  if (isCompleted && savedResults) {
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
                Back to Resources
              </button>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <span className="text-xl font-bold text-gray-900 dark:text-white">Check-in Complete</span>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Completion Celebration */}
          <div className="text-center mb-12">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <Award className="h-12 w-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Week Check-in Complete! 🎉
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              Great work investing in your relationship this week. Here are your insights and recommendations.
            </p>
          </div>

          {/* Key Insights */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Your Week's Insights</h2>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="text-center p-6 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-800">
                <div className="text-3xl font-bold text-teal-600 mb-2">{checkInData.overallSatisfaction}/5</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Overall Satisfaction</div>
              </div>
              <div className="text-center p-6 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-200 dark:border-rose-800">
                <div className="text-3xl font-bold text-rose-600 mb-2">
                  {Math.round((checkInData.intimacy.emotional + checkInData.intimacy.physical + checkInData.intimacy.intellectual + checkInData.intimacy.spiritual) / 4 * 20)}%
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Intimacy Score</div>
              </div>
            </div>

            <div className="space-y-4">
              {savedResults.insights.map((insight: any, index: number) => (
                <div key={index} className={`p-4 rounded-lg border ${
                  insight.level === 'strength' 
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                    : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {insight.level === 'strength' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <Target className="h-5 w-5 text-amber-600" />
                    )}
                    <h3 className="font-semibold text-gray-900 dark:text-white">{insight.area}</h3>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{insight.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={downloadResults}
              className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              <Download className="h-4 w-4" />
              Download Results
            </button>
            <button
              onClick={resetWorksheet}
              className="flex items-center gap-2 border-2 border-gray-300 hover:border-teal-600 text-gray-700 dark:text-gray-300 hover:text-teal-600 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Start New Check-in
            </button>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-900/20 dark:to-blue-900/20 rounded-2xl p-8 border border-teal-200 dark:border-teal-800 mt-12">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Continue Your Relationship Journey
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Weekly check-ins are most effective when done consistently. Consider scheduling these every Sunday evening to maintain relationship awareness and growth.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/register')}
                className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Get Professional Assessment
              </button>
              <button
                onClick={() => navigate('/resources')}
                className="border border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Explore More Resources
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderCurrentSection = () => {
    switch (currentSection) {
      case 0: // Week Overview
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Week of:
              </label>
              <input
                type="date"
                value={checkInData.weekOf}
                onChange={(e) => updateData('weekOf', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Overall Relationship Satisfaction This Week (1-5)
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => updateData('overallSatisfaction', rating)}
                    className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                      checkInData.overallSatisfaction === rating
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                    }`}
                  >
                    <div className="text-lg font-semibold">{rating}</div>
                    <div className="text-xs">
                      {rating === 1 && 'Very Poor'}
                      {rating === 2 && 'Poor'}
                      {rating === 3 && 'Okay'}
                      {rating === 4 && 'Good'}
                      {rating === 5 && 'Excellent'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                This check-in will help you reflect on your relationship patterns, celebrate successes, 
                and identify areas for growth together.
              </p>
            </div>
          </div>
        );

      case 1: // Appreciations
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                What did you appreciate about your partner this week?
              </h3>
              {checkInData.appreciations.partner1.map((appreciation, index) => (
                <div key={index} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={appreciation}
                    onChange={(e) => {
                      const newAppreciations = [...checkInData.appreciations.partner1];
                      newAppreciations[index] = e.target.value;
                      updateData('appreciations.partner1', newAppreciations);
                    }}
                    placeholder="Something specific you appreciated..."
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                  {checkInData.appreciations.partner1.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('appreciations.partner1', index)}
                      className="p-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('appreciations.partner1', '')}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add another appreciation
              </button>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                What did your partner do that made you feel loved?
              </h3>
              {checkInData.appreciations.partner2.map((appreciation, index) => (
                <div key={index} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={appreciation}
                    onChange={(e) => {
                      const newAppreciations = [...checkInData.appreciations.partner2];
                      newAppreciations[index] = e.target.value;
                      updateData('appreciations.partner2', newAppreciations);
                    }}
                    placeholder="Something that made you feel loved..."
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                  {checkInData.appreciations.partner2.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('appreciations.partner2', index)}
                      className="p-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('appreciations.partner2', '')}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add another appreciation
              </button>
            </div>
          </div>
        );

      case 2: // Emotional Check-in
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Your Emotional Journey This Week
              </h3>
              {checkInData.emotions.partner1.map((emotion, index) => (
                <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg mb-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Emotion
                      </label>
                      <input
                        type="text"
                        value={emotion.emotion}
                        onChange={(e) => {
                          const newEmotions = [...checkInData.emotions.partner1];
                          newEmotions[index].emotion = e.target.value;
                          updateData('emotions.partner1', newEmotions);
                        }}
                        placeholder="e.g., grateful, anxious, excited"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Intensity (1-10)
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={emotion.intensity}
                        onChange={(e) => {
                          const newEmotions = [...checkInData.emotions.partner1];
                          newEmotions[index].intensity = parseInt(e.target.value);
                          updateData('emotions.partner1', newEmotions);
                        }}
                        className="w-full"
                      />
                      <div className="text-center text-sm text-gray-600 dark:text-gray-400">{emotion.intensity}</div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        What triggered this?
                      </label>
                      <input
                        type="text"
                        value={emotion.reason}
                        onChange={(e) => {
                          const newEmotions = [...checkInData.emotions.partner1];
                          newEmotions[index].reason = e.target.value;
                          updateData('emotions.partner1', newEmotions);
                        }}
                        placeholder="What caused this feeling?"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                  </div>
                  {checkInData.emotions.partner1.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('emotions.partner1', index)}
                      className="mt-3 text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('emotions.partner1', { emotion: '', intensity: 5, reason: '' })}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add another emotion
              </button>
            </div>
          </div>
        );

      case 3: // Intimacy Review
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Intimacy Assessment (Rate 1-5 for this week)
            </h3>
            
            {[
              { key: 'emotional', label: 'Emotional Intimacy', description: 'Deep conversations, sharing feelings, emotional support' },
              { key: 'physical', label: 'Physical Intimacy', description: 'Affection, touch, physical closeness' },
              { key: 'intellectual', label: 'Intellectual Intimacy', description: 'Sharing ideas, learning together, mental stimulation' },
              { key: 'spiritual', label: 'Spiritual Intimacy', description: 'Shared values, life purpose, spiritual connection' }
            ].map((intimacyType) => (
              <div key={intimacyType.key} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="mb-3">
                  <h4 className="font-semibold text-gray-900 dark:text-white">{intimacyType.label}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{intimacyType.description}</p>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => updateData(`intimacy.${intimacyType.key}`, rating)}
                      className={`flex-1 py-2 rounded-lg border-2 transition-colors ${
                        checkInData.intimacy[intimacyType.key as keyof typeof checkInData.intimacy] === rating
                          ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Intimacy Notes (optional)
              </label>
              <textarea
                value={checkInData.intimacy.notes}
                onChange={(e) => updateData('intimacy.notes', e.target.value)}
                placeholder="Any specific thoughts about intimacy this week..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none dark:bg-gray-700 dark:text-white"
                rows={3}
              />
            </div>
          </div>
        );

      case 4: // Communication Assessment
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Communication This Week
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Communication Quality (1-5)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => updateData('communication.quality', rating)}
                      className={`flex-1 py-2 rounded-lg border-2 transition-colors ${
                        checkInData.communication.quality === rating
                          ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Communication Frequency (1-5)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => updateData('communication.frequency', rating)}
                      className={`flex-1 py-2 rounded-lg border-2 transition-colors ${
                        checkInData.communication.frequency === rating
                          ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Number of conflicts/arguments this week
              </label>
              <input
                type="number"
                min="0"
                value={checkInData.communication.conflicts}
                onChange={(e) => updateData('communication.conflicts', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                How were conflicts resolved? (if any)
              </label>
              <textarea
                value={checkInData.communication.resolution}
                onChange={(e) => updateData('communication.resolution', e.target.value)}
                placeholder="Describe how you worked through any disagreements..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none dark:bg-gray-700 dark:text-white"
                rows={3}
              />
            </div>
          </div>
        );

      case 5: // Goals & Progress
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Last Week's Goals Review
              </h3>
              {checkInData.goals.lastWeek.map((goal, index) => (
                <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg mb-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <input
                        type="text"
                        value={goal.goal}
                        onChange={(e) => {
                          const newGoals = [...checkInData.goals.lastWeek];
                          newGoals[index].goal = e.target.value;
                          updateData('goals.lastWeek', newGoals);
                        }}
                        placeholder="What was your goal?"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={goal.achieved}
                        onChange={(e) => {
                          const newGoals = [...checkInData.goals.lastWeek];
                          newGoals[index].achieved = e.target.checked;
                          updateData('goals.lastWeek', newGoals);
                        }}
                        className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                      />
                      <label className="text-sm text-gray-700 dark:text-gray-300">Achieved</label>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={goal.notes}
                        onChange={(e) => {
                          const newGoals = [...checkInData.goals.lastWeek];
                          newGoals[index].notes = e.target.value;
                          updateData('goals.lastWeek', newGoals);
                        }}
                        placeholder="Notes or learnings..."
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                  </div>
                  {checkInData.goals.lastWeek.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('goals.lastWeek', index)}
                      className="mt-3 text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('goals.lastWeek', { goal: '', achieved: false, notes: '' })}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add another goal
              </button>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Goals for Next Week
              </h3>
              {checkInData.goals.thisWeek.map((goal, index) => (
                <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg mb-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <input
                        type="text"
                        value={goal.goal}
                        onChange={(e) => {
                          const newGoals = [...checkInData.goals.thisWeek];
                          newGoals[index].goal = e.target.value;
                          updateData('goals.thisWeek', newGoals);
                        }}
                        placeholder="What's your goal for next week?"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <select
                        value={goal.priority}
                        onChange={(e) => {
                          const newGoals = [...checkInData.goals.thisWeek];
                          newGoals[index].priority = e.target.value as 'low' | 'medium' | 'high';
                          updateData('goals.thisWeek', newGoals);
                        }}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-800 dark:text-white"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                      </select>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={goal.responsible}
                        onChange={(e) => {
                          const newGoals = [...checkInData.goals.thisWeek];
                          newGoals[index].responsible = e.target.value;
                          updateData('goals.thisWeek', newGoals);
                        }}
                        placeholder="Who's responsible?"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                  </div>
                  {checkInData.goals.thisWeek.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('goals.thisWeek', index)}
                      className="mt-3 text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('goals.thisWeek', { goal: '', priority: 'medium', responsible: '' })}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add another goal
              </button>
            </div>
          </div>
        );

      case 6: // Date Night Review
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Date Night & Quality Time
            </h3>
            
            <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <input
                type="checkbox"
                checked={checkInData.dateNight.happened}
                onChange={(e) => updateData('dateNight.happened', e.target.checked)}
                className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
              />
              <label className="text-gray-900 dark:text-white font-medium">
                We had a date night or special quality time this week
              </label>
            </div>

            {checkInData.dateNight.happened && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    What did you do?
                  </label>
                  <input
                    type="text"
                    value={checkInData.dateNight.activity}
                    onChange={(e) => updateData('dateNight.activity', e.target.value)}
                    placeholder="Describe your date or quality time activity..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    How satisfied were you? (1-5)
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => updateData('dateNight.satisfaction', rating)}
                        className={`flex-1 py-2 rounded-lg border-2 transition-colors ${
                          checkInData.dateNight.satisfaction === rating
                            ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20 text-teal-600'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                        }`}
                      >
                        {rating}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Plans for next week's quality time
              </label>
              <input
                type="text"
                value={checkInData.dateNight.nextWeekPlan}
                onChange={(e) => updateData('dateNight.nextWeekPlan', e.target.value)}
                placeholder="What would you like to do together next week?"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        );

      case 7: // Gratitude & Growth
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                What are you grateful for in your relationship this week?
              </h3>
              {checkInData.gratitude.relationship.map((item, index) => (
                <div key={index} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const newGratitude = [...checkInData.gratitude.relationship];
                      newGratitude[index] = e.target.value;
                      updateData('gratitude.relationship', newGratitude);
                    }}
                    placeholder="Something you're grateful for..."
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                  {checkInData.gratitude.relationship.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('gratitude.relationship', index)}
                      className="p-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('gratitude.relationship', '')}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add more gratitude
              </button>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Areas for individual growth this week
              </h3>
              {checkInData.improvements.individual.map((improvement, index) => (
                <div key={index} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={improvement}
                    onChange={(e) => {
                      const newImprovements = [...checkInData.improvements.individual];
                      newImprovements[index] = e.target.value;
                      updateData('improvements.individual', newImprovements);
                    }}
                    placeholder="How can you grow individually?"
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                  {checkInData.improvements.individual.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('improvements.individual', index)}
                      className="p-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('improvements.individual', '')}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add improvement area
              </button>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Areas for relationship growth
              </h3>
              {checkInData.improvements.relationship.map((improvement, index) => (
                <div key={index} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={improvement}
                    onChange={(e) => {
                      const newImprovements = [...checkInData.improvements.relationship];
                      newImprovements[index] = e.target.value;
                      updateData('improvements.relationship', newImprovements);
                    }}
                    placeholder="How can your relationship grow together?"
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                  />
                  {checkInData.improvements.relationship.length > 1 && (
                    <button
                      onClick={() => removeArrayItem('improvements.relationship', index)}
                      className="p-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => addArrayItem('improvements.relationship', '')}
                className="flex items-center gap-2 text-teal-600 hover:text-teal-700 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Add improvement area
              </button>
            </div>
          </div>
        );

      case 8: // Week Ahead Planning
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                What's your main focus for your relationship next week?
              </label>
              <textarea
                value={checkInData.nextWeekFocus}
                onChange={(e) => updateData('nextWeekFocus', e.target.value)}
                placeholder="Describe your primary relationship focus for the coming week..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none dark:bg-gray-700 dark:text-white"
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Additional notes or reflections
              </label>
              <textarea
                value={checkInData.notes}
                onChange={(e) => updateData('notes', e.target.value)}
                placeholder="Any other thoughts, feelings, or observations about your relationship this week..."
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none dark:bg-gray-700 dark:text-white"
                rows={4}
              />
            </div>

            <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-6 border border-teal-200 dark:border-teal-800">
              <h3 className="font-semibold text-teal-900 dark:text-teal-300 mb-3">
                🎯 Ready to Complete Your Check-in?
              </h3>
              <p className="text-sm text-teal-800 dark:text-teal-300 mb-4">
                You've made it through all sections! Your responses will be compiled into a comprehensive 
                summary with personalized insights and recommendations for the week ahead.
              </p>
              <button
                onClick={completeCheckIn}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Complete Check-in
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 py-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Resources
            </button>
            <div className="flex items-center space-x-2">
              <Calendar className="h-8 w-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">Weekly Relationship Check-in</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Progress Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 sticky top-24">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Progress</h3>
              <div className="space-y-3">
                {sections.map((section, index) => {
                  const IconComponent = section.icon;
                  return (
                    <button
                      key={index}
                      onClick={() => setCurrentSection(index)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${
                        currentSection === index
                          ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 border border-teal-200 dark:border-teal-800'
                          : currentSection > index
                          ? 'bg-green-50 dark:bg-green-900/20 text-green-600 border border-green-200 dark:border-green-800'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      <IconComponent className="h-4 w-4 flex-shrink-0" />
                      <span className="text-sm font-medium">{section.title}</span>
                      {currentSection > index && (
                        <CheckCircle className="h-4 w-4 text-green-600 ml-auto" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
                <div className="flex items-center gap-2 mb-2">
                  <Save className="h-4 w-4 text-teal-600" />
                  <span className="text-sm font-medium text-teal-900 dark:text-teal-300">Auto-Save</span>
                </div>
                <p className="text-xs text-teal-800 dark:text-teal-300">
                  Your progress is automatically saved as you complete each section.
                </p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
              {/* Section Header */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  {React.createElement(sections[currentSection].icon, {
                    className: "h-6 w-6 text-teal-600"
                  })}
                  <span className="text-sm font-medium text-teal-600 uppercase tracking-wide">
                    Section {currentSection + 1} of {sections.length}
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  {sections[currentSection].title}
                </h1>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-6">
                  <div
                    className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentSection + 1) / sections.length) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Section Content */}
              {renderCurrentSection()}

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
                  disabled={currentSection === 0}
                  className="flex items-center gap-2 px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </button>

                {currentSection === sections.length - 1 ? (
                  <button
                    onClick={completeCheckIn}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Complete Check-in
                    <CheckCircle className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentSection(Math.min(sections.length - 1, currentSection + 1))}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Next Section
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyRelationshipCheckIn;