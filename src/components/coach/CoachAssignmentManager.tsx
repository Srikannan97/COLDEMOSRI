import React, { useState, useEffect } from 'react';
import { Users, UserPlus, UserMinus, Crown, Calendar, AlertTriangle, CheckCircle, Loader } from 'lucide-react';
import * as database from '../../lib/database';
import { useAuth } from '../../contexts/AuthContext';

interface Coach {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
}

interface Couple {
  id: string;
  pair_code: string;
  created_at: string;
  assigned_coach_id?: string;
  couple_members: Array<{
    user_id: string;
    label: string;
    user_profiles: {
      first_name: string;
      last_name: string;
      email: string;
    };
  }>;
  assignment_info?: {
    is_primary_coach: boolean;
    assigned_at: string;
    assignment_notes?: string;
  };
}

const CoachAssignmentManager: React.FC = () => {
  const { user } = useAuth();
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [unassignedCouples, setUnassignedCouples] = useState<Couple[]>([]);
  const [selectedCoach, setSelectedCoach] = useState<string>('');
  const [assignedCouples, setAssignedCouples] = useState<Couple[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'assign' | 'manage'>('assign');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCoach) {
      loadCoachAssignments(selectedCoach);
    }
  }, [selectedCoach]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [coachesData, couplesData] = await Promise.all([
        database.getAllCoaches(),
        database.getAllUnassignedCouples()
      ]);
      setCoaches(coachesData || []);
      setUnassignedCouples(couplesData || []);
    } catch (error: any) {
      setError(`Failed to load data: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCoachAssignments = async (coachId: string) => {
    try {
      const data = await database.getCoachClients(coachId);
      setAssignedCouples(data || []);
    } catch (error: any) {
      setError(`Failed to load coach assignments: ${error.message}`);
    }
  };

  const handleAssignCoach = async (coupleId: string, isPrimary: boolean = true) => {
    if (!selectedCoach) {
      setError('Please select a coach first');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      await database.assignCoachToCouple(selectedCoach, coupleId, isPrimary);
      
      setSuccess('Coach assigned successfully');
      await loadData();
      await loadCoachAssignments(selectedCoach);
    } catch (error: any) {
      setError(`Failed to assign coach: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnassignCoach = async (coupleId: string) => {
    if (!selectedCoach) return;

    try {
      setIsLoading(true);
      setError(null);
      
      await database.unassignCoachFromCouple(selectedCoach, coupleId);
      
      setSuccess('Coach unassigned successfully');
      await loadData();
      await loadCoachAssignments(selectedCoach);
    } catch (error: any) {
      setError(`Failed to unassign coach: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCoupleDisplayName = (couple: Couple) => {
    const memberA = couple.couple_members?.find(m => m.label === 'A');
    const memberB = couple.couple_members?.find(m => m.label === 'B');
    
    const nameA = memberA ? `${memberA.user_profiles.first_name} ${memberA.user_profiles.last_name}` : 'Partner A';
    const nameB = memberB ? `${memberB.user_profiles.first_name} ${memberB.user_profiles.last_name}` : 'Partner B';
    
    return `${nameA} & ${nameB}`;
  };

  if (isLoading && coaches.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Loading...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Coach Assignment Manager
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Assign coaches to couples and manage coaching relationships
        </p>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center">
          <CheckCircle className="h-5 w-5 mr-2" />
          {success}
          <button onClick={() => setSuccess(null)} className="ml-auto text-green-600 hover:text-green-800">×</button>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2" />
          {error}
          <button onClick={() => setError(null)} className="ml-auto text-red-600 hover:text-red-800">×</button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="mb-8">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('assign')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'assign'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <UserPlus className="h-5 w-5 inline mr-2" />
              Assign Coaches
            </button>
            <button
              onClick={() => setActiveTab('manage')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'manage'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Users className="h-5 w-5 inline mr-2" />
              Manage Assignments
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 'assign' && (
        <div className="space-y-8">
          {/* Coach Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Select Coach
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coaches.map(coach => (
                <div
                  key={coach.id}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedCoach === coach.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-blue-300'
                  }`}
                  onClick={() => setSelectedCoach(coach.id)}
                >
                  <div className="flex items-center">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {coach.first_name} {coach.last_name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{coach.email}</p>
                      <div className="flex items-center mt-2">
                        {coach.role === 'admin' && (
                          <Crown className="h-4 w-4 text-yellow-500 mr-1" />
                        )}
                        <span className="text-xs font-medium px-2 py-1 rounded bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          {coach.role}
                        </span>
                      </div>
                    </div>
                    {selectedCoach === coach.id && (
                      <CheckCircle className="h-6 w-6 text-blue-500" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Unassigned Couples */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Unassigned Couples ({unassignedCouples.length})
            </h2>
            
            {unassignedCouples.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                All couples have been assigned to coaches
              </p>
            ) : (
              <div className="space-y-4">
                {unassignedCouples.map(couple => (
                  <div
                    key={couple.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg"
                  >
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {getCoupleDisplayName(couple)}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Pair Code: {couple.pair_code} • Created: {formatDate(couple.created_at)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleAssignCoach(couple.id, true)}
                      disabled={!selectedCoach || isLoading}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      Assign Coach
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'manage' && (
        <div className="space-y-8">
          {/* Selected Coach's Assignments */}
          {selectedCoach && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                {coaches.find(c => c.id === selectedCoach)?.first_name} {coaches.find(c => c.id === selectedCoach)?.last_name}'s Assignments ({assignedCouples.length})
              </h2>
              
              {assignedCouples.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  This coach has no assigned couples
                </p>
              ) : (
                <div className="space-y-4">
                  {assignedCouples.map(couple => (
                    <div
                      key={couple.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {getCoupleDisplayName(couple)}
                          </h3>
                          {couple.assignment_info?.is_primary_coach && (
                            <div className="flex items-center">
                              <Crown className="h-4 w-4 text-yellow-500 mr-1" />
                              <span className="text-xs font-medium px-2 py-1 rounded bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                Primary Coach
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Pair Code: {couple.pair_code} • Assigned: {couple.assignment_info?.assigned_at ? formatDate(couple.assignment_info.assigned_at) : 'Unknown'}
                        </p>
                        {couple.assignment_info?.assignment_notes && (
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                            Notes: {couple.assignment_info.assignment_notes}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleUnassignCoach(couple.id)}
                        disabled={isLoading}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                      >
                        <UserMinus className="h-4 w-4 mr-2" />
                        Unassign
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!selectedCoach && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                Select a coach from the "Assign Coaches" tab to view their assignments
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CoachAssignmentManager;