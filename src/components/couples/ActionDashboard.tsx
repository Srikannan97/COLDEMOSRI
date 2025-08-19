import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  Circle, 
  Clock, 
  Target, 
  MessageCircle, 
  Calendar,
  User,
  Loader,
  Play,
  BookOpen,
  Plus
} from 'lucide-react';
import * as database from '../../lib/database';
import { useAuth } from '../../contexts/AuthContext';
import MessagingCenter from './MessagingCenter';

interface ActionDashboardProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
}

interface CoachingTask {
  id: string;
  title: string;
  description: string;
  task_type: string;
  priority: string;
  status: string;
  progress_percentage: number;
  due_date?: string;
  estimated_duration?: number;
  coach_notes?: string;
  partner_notes?: string;
  created_at: string;
}

const ActionDashboard: React.FC<ActionDashboardProps> = ({ coupleId, partnerLabel }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<CoachingTask[]>([]);
  const [coachingPlan, setCoachingPlan] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'tasks' | 'messages'>('tasks');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingTasks, setUpdatingTasks] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      loadTasks();
      loadCoachingPlan();
    }
  }, [user, coupleId]);

  const loadTasks = async () => {
    if (!user) return;
    
    try {
      const tasksData = await database.getTasksForPartner(coupleId, user.id);
      setTasks(tasksData || []);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCoachingPlan = async () => {
    try {
      const planData = await database.getCoachingPlan(coupleId);
      setCoachingPlan(planData);
    } catch (error) {
      console.error('Failed to load coaching plan:', error);
    }
  };

  const handleUpdateProgress = async (taskId: string, progress: number) => {
    setUpdatingTasks(prev => new Set(prev).add(taskId));
    
    try {
      await database.updateTaskProgress(taskId, progress);
      await loadTasks(); // Reload to get updated data
    } catch (error) {
      console.error('Failed to update progress:', error);
    } finally {
      setUpdatingTasks(prev => {
        const newSet = new Set(prev);
        newSet.delete(taskId);
        return newSet;
      });
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    await handleUpdateProgress(taskId, 100);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400';
      case 'low': return 'text-green-600 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400';
      default: return 'text-gray-600 bg-gray-50 border-gray-200 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
      case 'in_progress': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400';
      case 'assigned': return 'text-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-gray-400';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-gray-400';
    }
  };

  const activeTasks = tasks.filter(task => task.status !== 'completed');
  const completedTasks = tasks.filter(task => task.status === 'completed');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading your action plan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-2 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'tasks'
                ? 'bg-teal-600 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Your Action Plan
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'messages'
                ? 'bg-teal-600 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Coach Messages
          </button>
        </div>
      </div>

      {activeTab === 'tasks' && (
        <>
          {/* Coaching Plan Overview */}
          {coachingPlan && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <Target className="h-6 w-6 text-teal-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Your Personalized Plan</h2>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-4">{coachingPlan.description}</p>
              
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">
                    Created: {new Date(coachingPlan.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">
                    Duration: {coachingPlan.duration_weeks} weeks
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-400">
                    Progress: {Math.round(coachingPlan.progress_percentage || 0)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Active Tasks */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Play className="h-5 w-5 text-teal-600" />
                Active Tasks ({activeTasks.length})
              </h3>
            </div>

            {activeTasks.length === 0 ? (
              <div className="text-center py-8">
                <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">No active tasks. Great work!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeTasks.map((task) => (
                  <div key={task.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-gray-900 dark:text-white">{task.title}</h4>
                          <span className={`text-xs px-2 py-1 rounded-full border ${getPriorityColor(task.priority)}`}>
                            {task.priority} priority
                          </span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{task.description}</p>
                        
                        {task.coach_notes && (
                          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                            <div className="flex items-center gap-2 mb-1">
                              <User className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium text-blue-900 dark:text-blue-300">Coach Notes</span>
                            </div>
                            <p className="text-sm text-blue-800 dark:text-blue-300">{task.coach_notes}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2 ml-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(task.status)}`}>
                          {task.status.replace('_', ' ')}
                        </span>
                        {task.due_date && (
                          <span className="text-xs text-gray-500">
                            Due: {new Date(task.due_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Progress</span>
                        <span className="font-medium text-gray-900 dark:text-white">{task.progress_percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${task.progress_percentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {task.progress_percentage < 100 && (
                        <>
                          <button
                            onClick={() => handleUpdateProgress(task.id, Math.min(task.progress_percentage + 25, 100))}
                            disabled={updatingTasks.has(task.id)}
                            className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                          >
                            {updatingTasks.has(task.id) ? (
                              <Loader className="h-3 w-3 animate-spin" />
                            ) : (
                              'Update Progress'
                            )}
                          </button>
                          <button
                            onClick={() => handleCompleteTask(task.id)}
                            disabled={updatingTasks.has(task.id)}
                            className="border border-teal-600 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Mark Complete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed Tasks */}
          {completedTasks.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Completed Tasks ({completedTasks.length})
              </h3>
              
              <div className="space-y-3">
                {completedTasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Completed {new Date(task.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'messages' && (
        <MessagingCenter coupleId={coupleId} partnerLabel={partnerLabel} />
      )}
    </div>
  );
};

export default ActionDashboard;