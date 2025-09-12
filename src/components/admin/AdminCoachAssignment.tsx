import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { 
  Users, 
  UserCheck, 
  Search, 
  Plus, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  Heart,
  User,
  Calendar,
  Clock,
  Target,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { supabase } from '../../lib/database';

interface Couple {
  id: string;
  pair_code: string;
  status: string;
  created_at: string;
  assigned_coach_id?: string;
  coach_name?: string;
  member_count: number;
  partner_a?: string;
  partner_b?: string;
}

interface Coach {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  specializations?: string[];
  client_count: number;
  max_clients: number;
  availability: 'available' | 'busy' | 'full';
}

interface AdminCoachAssignmentProps {
  className?: string;
}

export default function AdminCoachAssignment({ className }: AdminCoachAssignmentProps) {
  const [couples, setCouples] = useState<Couple[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCouple, setSelectedCouple] = useState<Couple | null>(null);
  const [assigningCoach, setAssigningCoach] = useState(false);

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'pending', label: 'Pending' },
    { value: 'unassigned', label: 'Unassigned' },
    { value: 'completed', label: 'Completed' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load couples with coach assignments
      const { data: couplesData, error: couplesError } = await supabase
        .from('couples')
        .select(`
          id,
          pair_code,
          status,
          created_at,
          assigned_coach_id,
          user_profiles!assigned_coach_id (
            first_name,
            last_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (couplesError) throw couplesError;

      // Get couple member counts
      const couplesWithMembers = await Promise.all(
        (couplesData || []).map(async (couple: any) => {
          const { count } = await supabase
            .from('couple_members')
            .select('*', { count: 'exact', head: true })
            .eq('couple_id', couple.id);

          return {
            ...couple,
            member_count: count || 0,
            coach_name: couple.user_profiles ? 
              `${couple.user_profiles.first_name} ${couple.user_profiles.last_name}` : 
              null
          };
        })
      );

      setCouples(couplesWithMembers);

      // Load coaches with client counts
      const { data: coachesData, error: coachesError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('role', 'coach');

      if (coachesError) throw coachesError;

      // Get client counts for each coach
      const coachesWithCounts = await Promise.all(
        (coachesData || []).map(async (coach: any) => {
          const { count } = await supabase
            .from('couples')
            .select('*', { count: 'exact', head: true })
            .eq('assigned_coach_id', coach.id)
            .in('status', ['active', 'pending']);

          const clientCount = count || 0;
          const maxClients = 20; // Default max clients per coach

          return {
            ...coach,
            client_count: clientCount,
            max_clients: maxClients,
            availability: clientCount >= maxClients ? 'full' : 
                         clientCount >= maxClients * 0.8 ? 'busy' : 'available'
          };
        })
      );

      setCoaches(coachesWithCounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignCoach = async (coupleId: string, coachId: string) => {
    try {
      setAssigningCoach(true);
      
      const { error } = await supabase
        .from('couples')
        .update({ 
          assigned_coach_id: coachId,
          status: 'active'
        })
        .eq('id', coupleId);

      if (error) throw error;

      await loadData();
      setShowAssignModal(false);
      setSelectedCouple(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign coach');
    } finally {
      setAssigningCoach(false);
    }
  };

  const handleUnassignCoach = async (coupleId: string) => {
    try {
      const { error } = await supabase
        .from('couples')
        .update({ 
          assigned_coach_id: null,
          status: 'pending'
        })
        .eq('id', coupleId);

      if (error) throw error;

      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unassign coach');
    }
  };

  const filteredCouples = couples.filter(couple => {
    const matchesSearch = !searchTerm || 
      couple.pair_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      couple.coach_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === 'all' || 
      (selectedStatus === 'unassigned' && !couple.assigned_coach_id) ||
      couple.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeColor = (status: string, hasCoach: boolean) => {
    if (!hasCoach) return 'bg-yellow-100 text-yellow-800';
    
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAvailabilityBadgeColor = (availability: string) => {
    switch (availability) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'busy': return 'bg-yellow-100 text-yellow-800';
      case 'full': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <UserCheck className="h-6 w-6" />
            Coach Assignment Management
          </h2>
          <p className="text-gray-600 mt-1">Assign coaches to couples and manage workloads</p>
        </div>
        <Button onClick={loadData} variant="outline" className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Couples</p>
                <p className="text-2xl font-bold">{couples.length}</p>
              </div>
              <Heart className="h-8 w-8 text-pink-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unassigned</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {couples.filter(c => !c.assigned_coach_id).length}
                </p>
              </div>
              <User className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Coaches</p>
                <p className="text-2xl font-bold text-green-600">{coaches.length}</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Available Coaches</p>
                <p className="text-2xl font-bold text-blue-600">
                  {coaches.filter(c => c.availability === 'available').length}
                </p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label className="text-sm font-medium">Search</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search couples or coaches..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Filter by Status</Label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <div className="text-sm text-gray-600">
                <div>Showing {filteredCouples.length} of {couples.length} couples</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Couples Table */}
      <Card>
        <CardHeader>
          <CardTitle>Couple-Coach Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              <span className="ml-2">Loading assignments...</span>
            </div>
          ) : filteredCouples.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No couples found matching your criteria</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Couple</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Assigned Coach</th>
                    <th className="text-left p-3">Created</th>
                    <th className="text-left p-3">Members</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCouples.map((couple) => (
                    <tr key={couple.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">
                        <div className="font-medium">{couple.pair_code}</div>
                        <div className="text-sm text-gray-500">ID: {couple.id.slice(0, 8)}</div>
                      </td>
                      <td className="p-3">
                        <Badge className={getStatusBadgeColor(couple.status, !!couple.assigned_coach_id)}>
                          {couple.assigned_coach_id ? couple.status : 'Unassigned'}
                        </Badge>
                      </td>
                      <td className="p-3">
                        {couple.coach_name ? (
                          <div>
                            <div className="font-medium">{couple.coach_name}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              Assigned
                            </div>
                          </div>
                        ) : (
                          <div className="text-gray-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3 text-yellow-500" />
                            No coach assigned
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(couple.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-sm">
                          {couple.member_count}/2 members
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {couple.assigned_coach_id ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUnassignCoach(couple.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedCouple(couple);
                                setShowAssignModal(true);
                              }}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Coach Assignment Modal */}
      {showAssignModal && selectedCouple && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Assign Coach to Couple {selectedCouple.pair_code}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-gray-600 mb-4">
                  Select an available coach to assign to this couple:
                </div>
                
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {coaches.map((coach) => (
                    <div 
                      key={coach.id} 
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="font-medium">
                          {coach.first_name} {coach.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{coach.email}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {coach.client_count}/{coach.max_clients} clients
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Badge className={getAvailabilityBadgeColor(coach.availability)}>
                          {coach.availability}
                        </Badge>
                        
                        <Button
                          size="sm"
                          disabled={coach.availability === 'full' || assigningCoach}
                          onClick={() => handleAssignCoach(selectedCouple.id, coach.id)}
                        >
                          {assigningCoach ? (
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                          ) : (
                            <>
                              <ArrowRight className="h-3 w-3 mr-1" />
                              Assign
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowAssignModal(false);
                      setSelectedCouple(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}