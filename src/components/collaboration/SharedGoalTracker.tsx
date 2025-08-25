import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Target, Star, Clock, Users, Trophy, AlertCircle, CheckCircle2, Plus, Settings } from 'lucide-react';
import { SharedGoal, GoalMilestone, CelebrationTrigger } from '../../types/collaboration';
import { useSupabase } from '../../lib/database';

interface SharedGoalTrackerProps {
  coupleId: string;
  coachId?: string;
  onGoalUpdate?: (goal: SharedGoal) => void;
  onCelebrationTriggered?: (celebration: CelebrationTrigger) => void;
}

export const SharedGoalTracker: React.FC<SharedGoalTrackerProps> = ({
  coupleId,
  coachId,
  onGoalUpdate,
  onCelebrationTriggered
}) => {
  const { supabase } = useSupabase();
  const [goals, setGoals] = useState<SharedGoal[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<SharedGoal | null>(null);
  const [showNewGoalForm, setShowNewGoalForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load goals
  useEffect(() => {
    loadGoals();
  }, [coupleId]);

  const loadGoals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('shared_goals')
        .select(`
          *,
          milestones:goal_milestones(*),
          celebrations:celebration_triggers(*)
        `)
        .eq('couple_id', coupleId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGoals(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const createGoal = async (goalData: Partial<SharedGoal>) => {
    try {
      const newGoal: SharedGoal = {
        id: crypto.randomUUID(),
        coupleId,
        title: goalData.title || '',
        description: goalData.description || '',
        category: goalData.category || 'communication',
        targetDate: goalData.targetDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        status: 'active',
        priority: goalData.priority || 'medium',
        milestones: [],
        progress: 0,
        completedMilestones: 0,
        totalMilestones: 0,
        coachId,
        requiresCoachApproval: Boolean(coachId),
        partner1Progress: 0,
        partner2Progress: 0,
        lastActivityDate: new Date(),
        pointsAwarded: 0,
        celebrationTriggers: generateCelebrationTriggers()
      };

      const { error } = await supabase
        .from('shared_goals')
        .insert([newGoal]);

      if (error) throw error;

      await loadGoals();
      setShowNewGoalForm(false);
      
      if (onGoalUpdate) {
        onGoalUpdate(newGoal);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create goal');
    }
  };

  const updateGoalProgress = async (goalId: string, partnerId: string, progress: number) => {
    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;

      const updatedGoal = {
        ...goal,
        [partnerId === 'partner1' ? 'partner1Progress' : 'partner2Progress']: progress,
        progress: Math.round((goal.partner1Progress + goal.partner2Progress) / 2),
        lastActivityDate: new Date()
      };

      // Check for celebration triggers
      checkCelebrationTriggers(updatedGoal);

      const { error } = await supabase
        .from('shared_goals')
        .update(updatedGoal)
        .eq('id', goalId);

      if (error) throw error;

      await loadGoals();
      
      if (onGoalUpdate) {
        onGoalUpdate(updatedGoal);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update progress');
    }
  };

  const completeMilestone = async (goalId: string, milestoneId: string) => {
    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;

      const milestone = goal.milestones.find(m => m.id === milestoneId);
      if (!milestone) return;

      const updatedMilestone = {
        ...milestone,
        isCompleted: true,
        completedDate: new Date()
      };

      const updatedGoal = {
        ...goal,
        milestones: goal.milestones.map(m => 
          m.id === milestoneId ? updatedMilestone : m
        ),
        completedMilestones: goal.completedMilestones + 1,
        progress: Math.round(((goal.completedMilestones + 1) / goal.totalMilestones) * 100),
        pointsAwarded: goal.pointsAwarded + milestone.pointValue
      };

      // Check for milestone celebration
      const celebrationTrigger = goal.celebrationTriggers.find(
        t => t.type === 'milestone' && !t.isTriggered
      );
      
      if (celebrationTrigger) {
        celebrationTrigger.isTriggered = true;
        celebrationTrigger.triggeredDate = new Date();
        if (onCelebrationTriggered) {
          onCelebrationTriggered(celebrationTrigger);
        }
      }

      const { error } = await supabase
        .from('shared_goals')
        .update(updatedGoal)
        .eq('id', goalId);

      if (error) throw error;

      await loadGoals();
      
      if (onGoalUpdate) {
        onGoalUpdate(updatedGoal);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete milestone');
    }
  };

  const generateCelebrationTriggers = (): CelebrationTrigger[] => {
    return [
      {
        id: crypto.randomUUID(),
        type: 'milestone',
        threshold: 1,
        title: 'First Milestone!',
        description: 'Celebrate completing your first milestone together',
        rewardType: 'badge',
        rewardData: { badgeName: 'First Step', icon: '🎯' },
        isTriggered: false
      },
      {
        id: crypto.randomUUID(),
        type: 'goal_completion',
        threshold: 100,
        title: 'Goal Achieved!',
        description: 'Congratulations on achieving your shared goal',
        rewardType: 'date_suggestion',
        rewardData: { 
          suggestion: 'Plan a special celebration date to honor your achievement',
          ideas: ['Romantic dinner', 'Weekend getaway', 'Couples spa day']
        },
        isTriggered: false
      },
      {
        id: crypto.randomUUID(),
        type: 'streak',
        threshold: 7,
        title: 'Weekly Warriors',
        description: 'Seven days of consistent progress',
        rewardType: 'points',
        rewardData: { points: 100, multiplier: 1.5 },
        isTriggered: false
      }
    ];
  };

  const checkCelebrationTriggers = (goal: SharedGoal) => {
    goal.celebrationTriggers.forEach(trigger => {
      if (trigger.isTriggered) return;

      let shouldTrigger = false;
      
      switch (trigger.type) {
        case 'milestone':
          shouldTrigger = goal.completedMilestones >= trigger.threshold;
          break;
        case 'goal_completion':
          shouldTrigger = goal.progress >= trigger.threshold;
          break;
        case 'improvement':
          // Check for significant improvement
          shouldTrigger = goal.progress - (goal.partner1Progress + goal.partner2Progress) / 2 >= trigger.threshold;
          break;
      }

      if (shouldTrigger && onCelebrationTriggered) {
        trigger.isTriggered = true;
        trigger.triggeredDate = new Date();
        onCelebrationTriggered(trigger);
      }
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'communication': return '💬';
      case 'intimacy': return '💕';
      case 'spiritual': return '🙏';
      case 'lifestyle': return '🏠';
      case 'financial': return '💰';
      case 'family': return '👨‍👩‍👧‍👦';
      default: return '🎯';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Shared Goals</h2>
          <p className="text-gray-600 mt-1">Track your relationship goals together</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowNewGoalForm(true)}
          className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 shadow-lg"
        >
          <Plus size={20} />
          New Goal
        </motion.button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2"
        >
          <AlertCircle size={20} />
          {error}
        </motion.div>
      )}

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {goals.map((goal) => (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => setSelectedGoal(goal)}
              className="bg-white rounded-2xl p-6 shadow-lg border hover:shadow-xl transition-all cursor-pointer"
            >
              {/* Goal Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getCategoryIcon(goal.category)}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900 line-clamp-2">{goal.title}</h3>
                    <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium border ${getPriorityColor(goal.priority)}`}>
                      {goal.priority} priority
                    </span>
                  </div>
                </div>
                {goal.status === 'completed' && (
                  <div className="text-green-500">
                    <CheckCircle2 size={24} />
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Progress</span>
                  <span className="text-sm font-medium text-gray-900">{goal.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full"
                  />
                </div>
              </div>

              {/* Partner Progress */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="text-center p-2 bg-blue-50 rounded-lg">
                  <div className="text-xs text-blue-600 mb-1">Partner 1</div>
                  <div className="font-semibold text-blue-700">{goal.partner1Progress}%</div>
                </div>
                <div className="text-center p-2 bg-purple-50 rounded-lg">
                  <div className="text-xs text-purple-600 mb-1">Partner 2</div>
                  <div className="font-semibold text-purple-700">{goal.partner2Progress}%</div>
                </div>
              </div>

              {/* Milestones */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-600">
                    {goal.completedMilestones} / {goal.totalMilestones} milestones
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  {new Date(goal.targetDate).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <Trophy size={14} />
                  {goal.pointsAwarded} pts
                </div>
              </div>

              {coachId && goal.requiresCoachApproval && (
                <div className="mt-3 flex items-center gap-2 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                  <AlertCircle size={12} />
                  Coach approval required
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {goals.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Target size={64} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-600 mb-2">No goals yet</h3>
          <p className="text-gray-500 mb-6">Start by creating your first shared goal</p>
          <button
            onClick={() => setShowNewGoalForm(true)}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium"
          >
            Create Your First Goal
          </button>
        </motion.div>
      )}

      {/* New Goal Form Modal */}
      <AnimatePresence>
        {showNewGoalForm && (
          <NewGoalForm
            onSubmit={createGoal}
            onCancel={() => setShowNewGoalForm(false)}
            requiresCoachApproval={Boolean(coachId)}
          />
        )}
      </AnimatePresence>

      {/* Goal Details Modal */}
      <AnimatePresence>
        {selectedGoal && (
          <GoalDetailsModal
            goal={selectedGoal}
            onClose={() => setSelectedGoal(null)}
            onUpdateProgress={updateGoalProgress}
            onCompleteMilestone={completeMilestone}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// New Goal Form Component
interface NewGoalFormProps {
  onSubmit: (goal: Partial<SharedGoal>) => void;
  onCancel: () => void;
  requiresCoachApproval: boolean;
}

const NewGoalForm: React.FC<NewGoalFormProps> = ({ onSubmit, onCancel, requiresCoachApproval }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'communication' as SharedGoal['category'],
    priority: 'medium' as SharedGoal['priority'],
    targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      targetDate: new Date(formData.targetDate)
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onCancel}
    >
      <motion.form
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-4">Create New Goal</h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Goal Title
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            placeholder="e.g., Improve daily communication"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            rows={3}
            placeholder="Describe your goal in detail..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as SharedGoal['category'] }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="communication">Communication</option>
              <option value="intimacy">Intimacy</option>
              <option value="spiritual">Spiritual</option>
              <option value="lifestyle">Lifestyle</option>
              <option value="financial">Financial</option>
              <option value="family">Family</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as SharedGoal['priority'] }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target Date
          </label>
          <input
            type="date"
            required
            value={formData.targetDate}
            onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          />
        </div>

        {requiresCoachApproval && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-amber-700 text-sm">
              <AlertCircle size={16} />
              This goal will require coach approval before activation
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700"
          >
            Create Goal
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};

// Goal Details Modal Component
interface GoalDetailsModalProps {
  goal: SharedGoal;
  onClose: () => void;
  onUpdateProgress: (goalId: string, partnerId: string, progress: number) => void;
  onCompleteMilestone: (goalId: string, milestoneId: string) => void;
}

const GoalDetailsModal: React.FC<GoalDetailsModalProps> = ({
  goal,
  onClose,
  onUpdateProgress,
  onCompleteMilestone
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
      >
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{goal.title}</h3>
            <p className="text-gray-600 mt-1">{goal.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2"
          >
            ×
          </button>
        </div>

        {/* Progress Section */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">Overall Progress</h4>
          <div className="bg-gray-200 rounded-full h-4 mb-4">
            <div
              className="bg-gradient-to-r from-pink-500 to-purple-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${goal.progress}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-blue-600 font-medium">Partner 1 Progress</div>
              <div className="text-2xl font-bold text-blue-700">{goal.partner1Progress}%</div>
              <input
                type="range"
                min="0"
                max="100"
                value={goal.partner1Progress}
                onChange={(e) => onUpdateProgress(goal.id, 'partner1', parseInt(e.target.value))}
                className="w-full mt-2"
              />
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-purple-600 font-medium">Partner 2 Progress</div>
              <div className="text-2xl font-bold text-purple-700">{goal.partner2Progress}%</div>
              <input
                type="range"
                min="0"
                max="100"
                value={goal.partner2Progress}
                onChange={(e) => onUpdateProgress(goal.id, 'partner2', parseInt(e.target.value))}
                className="w-full mt-2"
              />
            </div>
          </div>
        </div>

        {/* Milestones Section */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3">Milestones</h4>
          <div className="space-y-3">
            {goal.milestones.map((milestone) => (
              <div
                key={milestone.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  milestone.isCompleted
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onCompleteMilestone(goal.id, milestone.id)}
                    disabled={milestone.isCompleted}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      milestone.isCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-pink-500'
                    }`}
                  >
                    {milestone.isCompleted && <CheckCircle2 size={16} />}
                  </button>
                  <div>
                    <div className="font-medium text-gray-900">{milestone.title}</div>
                    <div className="text-sm text-gray-600">{milestone.description}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900">{milestone.pointValue} pts</div>
                  <div className="text-xs text-gray-500">
                    {new Date(milestone.targetDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Goal Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium text-gray-700">Category</div>
            <div className="text-gray-600">{goal.category}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Priority</div>
            <div className="text-gray-600">{goal.priority}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Target Date</div>
            <div className="text-gray-600">
              {new Date(goal.targetDate).toLocaleDateString()}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Points Earned</div>
            <div className="text-gray-600">{goal.pointsAwarded}</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SharedGoalTracker;