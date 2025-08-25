import React, { useState } from 'react';
import {
  Target,
  Plus,
  Calendar,
  Star,
  Sparkles,
  Users,
  Heart,
  MessageCircle,
  Clock,
  X,
  Save,
  Lightbulb
} from 'lucide-react';

interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  target_value: number;
  current_value: number;
  target_date: string;
  priority: 'low' | 'medium' | 'high';
  is_shared: boolean;
  spiritual_alignment?: string;
  seasonal_factor?: string;
  ai_suggested?: boolean;
}

interface GoalSettingEngineProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
  onGoalCreated?: (goal: Goal) => void;
  spiritualInsights?: any;
}

const GoalSettingEngine: React.FC<GoalSettingEngineProps> = ({
  coupleId,
  partnerLabel,
  onGoalCreated,
  spiritualInsights
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    title: '',
    description: '',
    category: 'communication',
    target_value: 30,
    priority: 'medium',
    is_shared: true,
    target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  // AI-suggested goals based on analysis gaps
  const aiSuggestedGoals = [
    {
      title: 'Weekly Deep Conversations',
      description: 'Schedule 30 minutes of uninterrupted conversation twice a week',
      category: 'communication',
      target_value: 8,
      priority: 'high' as const,
      reasoning: 'Your communication scores show room for growth in emotional intimacy',
      spiritual_alignment: 'mercury_communication',
      icon: MessageCircle
    },
    {
      title: 'Daily Gratitude Practice',
      description: 'Share one thing you appreciate about each other every day',
      category: 'intimacy',
      target_value: 30,
      priority: 'medium' as const,
      reasoning: 'Gratitude practices strengthen emotional bonds and positive sentiment',
      spiritual_alignment: 'venus_love_energy',
      icon: Heart
    },
    {
      title: 'Conflict Resolution Skills',
      description: 'Practice active listening and empathy during disagreements',
      category: 'conflict',
      target_value: 5,
      priority: 'high' as const,
      reasoning: 'Your conflict resolution patterns suggest this could improve harmony',
      spiritual_alignment: 'saturn_wisdom',
      icon: Target
    },
    {
      title: 'Quality Time Rituals',
      description: 'Create weekly rituals for connection without distractions',
      category: 'time',
      target_value: 12,
      priority: 'medium' as const,
      reasoning: 'Time management scores indicate need for intentional togetherness',
      spiritual_alignment: 'moon_cycles',
      icon: Clock
    }
  ];

  const categories = [
    { id: 'communication', label: 'Communication', icon: MessageCircle, color: 'blue' },
    { id: 'intimacy', label: 'Intimacy', icon: Heart, color: 'red' },
    { id: 'trust', label: 'Trust', icon: Star, color: 'yellow' },
    { id: 'conflict', label: 'Conflict Resolution', icon: Target, color: 'orange' },
    { id: 'time', label: 'Quality Time', icon: Clock, color: 'purple' },
    { id: 'growth', label: 'Personal Growth', icon: Sparkles, color: 'green' }
  ];

  const handleCreateGoal = (goal: Partial<Goal> | typeof aiSuggestedGoals[0]) => {
    const goalData: Goal = {
      id: `goal_${Date.now()}`,
      title: goal.title || '',
      description: goal.description || '',
      category: goal.category || 'communication',
      target_value: goal.target_value || 30,
      current_value: 0,
      target_date: 'target_date' in goal ? goal.target_date! : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      priority: goal.priority || 'medium',
      is_shared: 'is_shared' in goal ? goal.is_shared! : true,
      spiritual_alignment: goal.spiritual_alignment,
      seasonal_factor: getCurrentSeasonalFactor(),
      ai_suggested: 'reasoning' in goal
    };

    onGoalCreated?.(goalData);
    setIsCreateModalOpen(false);
    setNewGoal({
      title: '',
      description: '',
      category: 'communication',
      target_value: 30,
      priority: 'medium',
      is_shared: true,
      target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  };

  const getCurrentSeasonalFactor = () => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'spring_growth';
    if (month >= 5 && month <= 7) return 'summer_expansion';
    if (month >= 8 && month <= 10) return 'autumn_reflection';
    return 'winter_intimacy';
  };

  const getSeasonalRecommendation = () => {
    const factor = getCurrentSeasonalFactor();
    const recommendations = {
      spring_growth: 'Spring energy supports new beginnings and personal development goals',
      summer_expansion: 'Summer warmth is perfect for social activities and adventure goals',
      autumn_reflection: 'Autumn encourages introspection and relationship deepening goals',
      winter_intimacy: 'Winter nurtures cozy connection and intimate bonding goals'
    };
    return recommendations[factor];
  };

  return (
    <div className="space-y-6">
      {/* AI Suggestions Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 rounded-2xl p-6 border border-purple-200 dark:border-purple-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Lightbulb className="h-6 w-6 text-purple-600" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI-Suggested Goals</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Personalized recommendations based on your relationship analysis
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Custom
          </button>
        </div>

        {/* Seasonal Factor */}
        <div className="mb-4 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="h-4 w-4 text-yellow-500" />
            <span className="font-medium text-gray-900 dark:text-white">Seasonal Guidance:</span>
            <span className="text-gray-600 dark:text-gray-400">{getSeasonalRecommendation()}</span>
          </div>
        </div>

        {/* AI Suggestions Grid */}
        <div className="grid md:grid-cols-2 gap-4">
          {aiSuggestedGoals.map((goal, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/20">
                    <goal.icon className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{goal.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      goal.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300' :
                      'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300'
                    }`}>
                      {goal.priority} priority
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{goal.description}</p>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-3">
                <p className="text-xs text-blue-800 dark:text-blue-300">
                  <strong>AI Insight:</strong> {goal.reasoning}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Target className="h-3 w-3" />
                  <span>Target: {goal.target_value} times</span>
                  {goal.spiritual_alignment && (
                    <>
                      <Sparkles className="h-3 w-3" />
                      <span>Spiritually aligned</span>
                    </>
                  )}
                </div>
                <button
                  onClick={() => handleCreateGoal(goal)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                >
                  Add Goal
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Custom Goal Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Create Custom Goal</h3>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter goal title..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Describe what you want to achieve..."
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Category
                    </label>
                    <select
                      value={newGoal.category}
                      onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Priority
                    </label>
                    <select
                      value={newGoal.priority}
                      onChange={(e) => setNewGoal({ ...newGoal, priority: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Target Value
                    </label>
                    <input
                      type="number"
                      value={newGoal.target_value}
                      onChange={(e) => setNewGoal({ ...newGoal, target_value: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      placeholder="30"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Target Date
                    </label>
                    <input
                      type="date"
                      value={newGoal.target_date}
                      onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={newGoal.is_shared}
                    onChange={(e) => setNewGoal({ ...newGoal, is_shared: e.target.checked })}
                    className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 dark:focus:ring-purple-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Share with partner
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleCreateGoal(newGoal)}
                  disabled={!newGoal.title || !newGoal.description}
                  className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  Create Goal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalSettingEngine;