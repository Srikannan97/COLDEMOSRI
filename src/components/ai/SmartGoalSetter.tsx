// Smart goal setting component with AI-powered suggestions

import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Brain, 
  Calendar, 
  TrendingUp, 
  Users, 
  Star,
  CheckCircle,
  Circle,
  Plus,
  Edit3,
  Trash2,
  Clock,
  BarChart3,
  Lightbulb,
  AlertCircle,
  Heart,
  Moon,
  Sun
} from 'lucide-react';
import type { 
  SmartGoal, 
  GoalSuggestion, 
  GoalType,
  GoalStatus,
  MeasurableMetric,
  GoalMilestone,
  SpiritualAlignment,
  PartnerAlignment,
  SeasonalAdaptation
} from '../../types/ai-insights';
import type { Domain } from '../../types/database';

interface SmartGoalSetterProps {
  coupleId: string;
  userId?: string;
  className?: string;
  onGoalCreated?: (goal: SmartGoal) => void;
  onGoalUpdated?: (goal: SmartGoal) => void;
}

interface GoalSetterState {
  suggestions: GoalSuggestion[];
  existingGoals: SmartGoal[];
  loading: boolean;
  error: string | null;
  activeTab: 'suggestions' | 'existing' | 'create';
  selectedSuggestion: GoalSuggestion | null;
  customGoal: Partial<SmartGoal>;
  editingGoal: SmartGoal | null;
}

export const SmartGoalSetter: React.FC<SmartGoalSetterProps> = ({
  coupleId,
  userId,
  className = '',
  onGoalCreated,
  onGoalUpdated
}) => {
  const [state, setState] = useState<GoalSetterState>({
    suggestions: [],
    existingGoals: [],
    loading: true,
    error: null,
    activeTab: 'suggestions',
    selectedSuggestion: null,
    customGoal: {},
    editingGoal: null
  });

  useEffect(() => {
    loadGoalData();
  }, [coupleId, userId]);

  const loadGoalData = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const [suggestionsResponse, existingResponse] = await Promise.all([
        fetch('/api/ai/goals/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ coupleId, userId })
        }),
        fetch(`/api/ai/goals/existing?coupleId=${coupleId}&userId=${userId || ''}`)
      ]);

      if (!suggestionsResponse.ok || !existingResponse.ok) {
        throw new Error('Failed to load goal data');
      }

      const [suggestionsData, existingData] = await Promise.all([
        suggestionsResponse.json(),
        existingResponse.json()
      ]);

      setState(prev => ({
        ...prev,
        suggestions: suggestionsData.goal_suggestions || [],
        existingGoals: existingData.goals || [],
        loading: false
      }));
    } catch (error) {
      console.error('Error loading goal data:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load goals',
        loading: false
      }));
    }
  };

  const createGoalFromSuggestion = async (suggestion: GoalSuggestion) => {
    try {
      const response = await fetch('/api/ai/goals/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupleId,
          userId,
          goalData: {
            ...suggestion.suggested_goal,
            created_by_user_id: userId
          }
        })
      });

      if (!response.ok) throw new Error('Failed to create goal');
      
      const { goal } = await response.json();
      
      setState(prev => ({
        ...prev,
        existingGoals: [...prev.existingGoals, goal],
        selectedSuggestion: null,
        activeTab: 'existing'
      }));
      
      onGoalCreated?.(goal);
    } catch (error) {
      console.error('Error creating goal:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to create goal'
      }));
    }
  };

  const updateGoalProgress = async (goalId: string, progressData: any) => {
    try {
      const response = await fetch('/api/ai/goals/progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalId,
          ...progressData
        })
      });

      if (!response.ok) throw new Error('Failed to update progress');
      
      const { goal } = await response.json();
      
      setState(prev => ({
        ...prev,
        existingGoals: prev.existingGoals.map(g => g.id === goalId ? goal : g)
      }));
      
      onGoalUpdated?.(goal);
    } catch (error) {
      console.error('Error updating goal progress:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to update progress'
      }));
    }
  };

  const renderSuggestionsTab = () => (
    <div className="space-y-4">
      {state.suggestions.length === 0 ? (
        <div className="text-center py-8">
          <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No goal suggestions available.</p>
          <p className="text-gray-400 text-sm mt-2">
            Complete more assessments to get personalized suggestions!
          </p>
        </div>
      ) : (
        state.suggestions.map((suggestion, index) => (
          <GoalSuggestionCard
            key={index}
            suggestion={suggestion}
            onAccept={() => createGoalFromSuggestion(suggestion)}
            onDetails={() => setState(prev => ({ ...prev, selectedSuggestion: suggestion }))}
          />
        ))
      )}
    </div>
  );

  const renderExistingGoalsTab = () => (
    <div className="space-y-4">
      {state.existingGoals.length === 0 ? (
        <div className="text-center py-8">
          <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No goals created yet.</p>
          <button
            onClick={() => setState(prev => ({ ...prev, activeTab: 'suggestions' }))}
            className="text-blue-600 hover:text-blue-700 text-sm mt-2"
          >
            Check out AI suggestions →
          </button>
        </div>
      ) : (
        state.existingGoals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            onProgressUpdate={(progress) => updateGoalProgress(goal.id, progress)}
            onEdit={() => setState(prev => ({ ...prev, editingGoal: goal }))}
          />
        ))
      )}
    </div>
  );

  const renderCreateTab = () => (
    <CustomGoalCreator
      coupleId={coupleId}
      userId={userId}
      onGoalCreated={(goal) => {
        setState(prev => ({
          ...prev,
          existingGoals: [...prev.existingGoals, goal],
          customGoal: {},
          activeTab: 'existing'
        }));
        onGoalCreated?.(goal);
      }}
    />
  );

  if (state.loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-6"></div>
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="mb-4 p-4 border rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Target className="w-6 h-6 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900">Smart Goal Setting</h2>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4">
          {['suggestions', 'existing', 'create'].map((tab) => (
            <button
              key={tab}
              onClick={() => setState(prev => ({ ...prev, activeTab: tab as any }))}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                state.activeTab === tab
                  ? 'bg-green-100 text-green-700'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'suggestions' && <Brain className="w-4 h-4 inline mr-1" />}
              {tab === 'existing' && <CheckCircle className="w-4 h-4 inline mr-1" />}
              {tab === 'create' && <Plus className="w-4 h-4 inline mr-1" />}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {state.error && (
        <div className="p-4 bg-red-50 border-l-4 border-red-400">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-700">{state.error}</p>
              <button
                onClick={loadGoalData}
                className="text-red-600 hover:text-red-500 text-sm underline mt-1"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="p-6">
        {state.activeTab === 'suggestions' && renderSuggestionsTab()}
        {state.activeTab === 'existing' && renderExistingGoalsTab()}
        {state.activeTab === 'create' && renderCreateTab()}
      </div>

      {/* Suggestion Details Modal */}
      {state.selectedSuggestion && (
        <GoalSuggestionModal
          suggestion={state.selectedSuggestion}
          onClose={() => setState(prev => ({ ...prev, selectedSuggestion: null }))}
          onAccept={() => {
            createGoalFromSuggestion(state.selectedSuggestion!);
            setState(prev => ({ ...prev, selectedSuggestion: null }));
          }}
        />
      )}

      {/* Goal Edit Modal */}
      {state.editingGoal && (
        <GoalEditModal
          goal={state.editingGoal}
          onClose={() => setState(prev => ({ ...prev, editingGoal: null }))}
          onSave={(updatedGoal) => {
            setState(prev => ({
              ...prev,
              existingGoals: prev.existingGoals.map(g => g.id === updatedGoal.id ? updatedGoal : g),
              editingGoal: null
            }));
            onGoalUpdated?.(updatedGoal);
          }}
        />
      )}
    </div>
  );
};

// Goal suggestion card component
const GoalSuggestionCard: React.FC<{
  suggestion: GoalSuggestion;
  onAccept: () => void;
  onDetails: () => void;
}> = ({ suggestion, onAccept, onDetails }) => {
  const getGoalTypeIcon = (type: GoalType) => {
    const icons = {
      communication_improvement: Brain,
      intimacy_enhancement: Heart,
      trust_building: CheckCircle,
      conflict_resolution: AlertCircle,
      spiritual_growth: Moon,
      shared_experience: Users,
      personal_development: TrendingUp,
      relationship_milestone: Star
    };
    return icons[type] || Target;
  };

  const Icon = getGoalTypeIcon(suggestion.suggested_goal.goal_type!);

  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <Icon className="w-5 h-5 text-green-600" />
          <div>
            <h3 className="font-medium text-gray-900">{suggestion.suggested_goal.specific}</h3>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                AI Suggested
              </span>
              <span className="text-xs text-gray-500">
                {suggestion.suggested_goal.ai_confidence}% confidence
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-3">{suggestion.reasoning}</p>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-lg font-semibold text-orange-600">
            {suggestion.urgency_score}
          </div>
          <div className="text-xs text-gray-500">Urgency</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-blue-600">
            {suggestion.feasibility_score}
          </div>
          <div className="text-xs text-gray-500">Feasibility</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-green-600">
            {suggestion.impact_score}
          </div>
          <div className="text-xs text-gray-500">Impact</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onDetails}
          className="text-blue-600 hover:text-blue-700 text-sm"
        >
          View Details
        </button>
        <button
          onClick={onAccept}
          className="bg-green-600 text-white px-4 py-2 rounded-md text-sm hover:bg-green-700"
        >
          Accept Goal
        </button>
      </div>
    </div>
  );
};

// Goal card component for existing goals
const GoalCard: React.FC<{
  goal: SmartGoal;
  onProgressUpdate: (progress: any) => void;
  onEdit: () => void;
}> = ({ goal, onProgressUpdate, onEdit }) => {
  const [showProgress, setShowProgress] = useState(false);

  const getStatusColor = (status: GoalStatus) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      active: 'bg-blue-100 text-blue-800',
      paused: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      revised: 'bg-purple-100 text-purple-800'
    };
    return colors[status] || colors.draft;
  };

  const completedMilestones = goal.time_bound.milestones.filter(m => m.completed).length;
  const totalMilestones = goal.time_bound.milestones.length;

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-medium text-gray-900 mb-1">{goal.specific}</h3>
          <div className="flex items-center space-x-2">
            <span className={`text-xs px-2 py-1 rounded font-medium ${getStatusColor(goal.status)}`}>
              {goal.status}
            </span>
            {goal.ai_generated && (
              <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                AI Generated
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onEdit}
          className="text-gray-400 hover:text-gray-600"
        >
          <Edit3 className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm text-gray-600">{goal.progress_percentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${goal.progress_percentage}%` }}
          ></div>
        </div>
      </div>

      {/* Milestones Summary */}
      <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
        <span>Milestones: {completedMilestones}/{totalMilestones}</span>
        <span>Due: {new Date(goal.time_bound.target_date).toLocaleDateString()}</span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setShowProgress(!showProgress)}
          className="text-blue-600 hover:text-blue-700 text-sm"
        >
          {showProgress ? 'Hide Details' : 'Update Progress'}
        </button>
      </div>

      {/* Progress Update Form */}
      {showProgress && (
        <div className="mt-4 p-3 bg-gray-50 rounded border">
          <h4 className="font-medium text-gray-900 mb-2">Update Progress</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Progress Percentage
              </label>
              <input
                type="range"
                min="0"
                max="100"
                defaultValue={goal.progress_percentage}
                onChange={(e) => {
                  const newProgress = parseInt(e.target.value);
                  onProgressUpdate({ progress_percentage: newProgress });
                }}
                className="w-full"
              />
            </div>
            
            {/* Milestone Checkboxes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Milestones
              </label>
              <div className="space-y-2">
                {goal.time_bound.milestones.map((milestone, index) => (
                  <div key={index} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={milestone.completed}
                      onChange={(e) => {
                        onProgressUpdate({
                          milestone_id: milestone.id,
                          completed: e.target.checked
                        });
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      {milestone.description}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Custom goal creator component
const CustomGoalCreator: React.FC<{
  coupleId: string;
  userId?: string;
  onGoalCreated: (goal: SmartGoal) => void;
}> = ({ coupleId, userId, onGoalCreated }) => {
  const [goalData, setGoalData] = useState({
    specific: '',
    goal_type: 'personal_development' as GoalType,
    target_weeks: 8,
    description: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/ai/goals/smart-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupleId,
          userId,
          goalIdea: goalData.specific,
          goalType: goalData.goal_type,
          targetWeeks: goalData.target_weeks
        })
      });

      if (!response.ok) throw new Error('Failed to create custom goal');
      
      const { goal } = await response.json();
      onGoalCreated(goal);
      
      // Reset form
      setGoalData({
        specific: '',
        goal_type: 'personal_development',
        target_weeks: 8,
        description: ''
      });
    } catch (error) {
      console.error('Error creating custom goal:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          What would you like to work on?
        </label>
        <textarea
          value={goalData.specific}
          onChange={(e) => setGoalData(prev => ({ ...prev, specific: e.target.value }))}
          placeholder="Describe your relationship goal in detail..."
          className="w-full border rounded-md px-3 py-2"
          rows={3}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Goal Type
          </label>
          <select
            value={goalData.goal_type}
            onChange={(e) => setGoalData(prev => ({ ...prev, goal_type: e.target.value as GoalType }))}
            className="w-full border rounded-md px-3 py-2"
          >
            <option value="communication_improvement">Communication</option>
            <option value="intimacy_enhancement">Intimacy</option>
            <option value="trust_building">Trust Building</option>
            <option value="conflict_resolution">Conflict Resolution</option>
            <option value="spiritual_growth">Spiritual Growth</option>
            <option value="shared_experience">Shared Experience</option>
            <option value="personal_development">Personal Development</option>
            <option value="relationship_milestone">Milestone</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Timeline (weeks)
          </label>
          <input
            type="number"
            value={goalData.target_weeks}
            onChange={(e) => setGoalData(prev => ({ ...prev, target_weeks: parseInt(e.target.value) }))}
            min="1"
            max="52"
            className="w-full border rounded-md px-3 py-2"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || !goalData.specific.trim()}
        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Creating Smart Goal...' : 'Create AI-Enhanced Goal'}
      </button>
    </form>
  );
};

// Goal suggestion details modal
const GoalSuggestionModal: React.FC<{
  suggestion: GoalSuggestion;
  onClose: () => void;
  onAccept: () => void;
}> = ({ suggestion, onClose, onAccept }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Goal Details</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Goal Description</h3>
            <p className="text-gray-700">{suggestion.suggested_goal.specific}</p>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-2">Why This Goal?</h3>
            <p className="text-gray-700">{suggestion.reasoning}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {suggestion.urgency_score}
              </div>
              <div className="text-sm text-gray-600">Urgency Score</div>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {suggestion.feasibility_score}
              </div>
              <div className="text-sm text-gray-600">Feasibility</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {suggestion.impact_score}
              </div>
              <div className="text-sm text-gray-600">Impact</div>
            </div>
          </div>

          <div>
            <h3 className="font-medium text-gray-900 mb-2">Timeline</h3>
            <p className="text-gray-700">
              Target completion: {new Date(suggestion.suggested_goal.time_bound?.target_date || '').toLocaleDateString()}
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
            <button
              onClick={onAccept}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Accept This Goal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Goal edit modal
const GoalEditModal: React.FC<{
  goal: SmartGoal;
  onClose: () => void;
  onSave: (goal: SmartGoal) => void;
}> = ({ goal, onClose, onSave }) => {
  const [editedGoal, setEditedGoal] = useState(goal);

  const handleSave = () => {
    onSave(editedGoal);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Edit Goal</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Goal Description
            </label>
            <textarea
              value={editedGoal.specific}
              onChange={(e) => setEditedGoal(prev => ({ ...prev, specific: e.target.value }))}
              className="w-full border rounded-md px-3 py-2"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={editedGoal.status}
                onChange={(e) => setEditedGoal(prev => ({ ...prev, status: e.target.value as GoalStatus }))}
                className="w-full border rounded-md px-3 py-2"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Date
              </label>
              <input
                type="date"
                value={editedGoal.time_bound.target_date.split('T')[0]}
                onChange={(e) => setEditedGoal(prev => ({
                  ...prev,
                  time_bound: {
                    ...prev.time_bound,
                    target_date: new Date(e.target.value).toISOString()
                  }
                }))}
                className="w-full border rounded-md px-3 py-2"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartGoalSetter;