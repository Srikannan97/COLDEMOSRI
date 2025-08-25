import React, { useState, useEffect } from 'react';
import {
  Users,
  Crown,
  Shield,
  Star,
  Award,
  Settings,
  UserCheck,
  UserPlus,
  UserX,
  Eye,
  EyeOff,
  MessageCircle,
  Heart,
  BookOpen,
  HelpCircle,
  AlertTriangle,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  Filter,
  Search,
  MoreVertical,
  Edit,
  Trash2
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import * as database from '../../lib/database';

interface UserRole {
  id: string;
  user_id: string;
  anonymous_handle: string;
  current_roles: CommunityRole[];
  reputation_score: number;
  contribution_level: string;
  last_active: string;
  account_status: 'active' | 'suspended' | 'restricted';
  moderation_notes?: string;
}

interface CommunityRole {
  id: string;
  name: string;
  display_name: string;
  description: string;
  permissions: string[];
  requirements: {
    min_reputation: number;
    min_days_active: number;
    special_criteria?: string[];
  };
  badge_color: string;
  is_public: boolean;
  can_assign: boolean;
  max_holders?: number;
}

interface RoleApplication {
  id: string;
  user_id: string;
  role_id: string;
  application_reason: string;
  status: 'pending' | 'approved' | 'rejected';
  applied_at: string;
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
}

interface ModerationAction {
  id: string;
  target_user_id: string;
  action_type: 'warning' | 'temp_restriction' | 'suspension' | 'role_revoke' | 'role_grant';
  reason: string;
  duration_days?: number;
  performed_by: string;
  performed_at: string;
}

const RoleManagementInterface: React.FC = () => {
  const { user } = useAuth();
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [availableRoles, setAvailableRoles] = useState<CommunityRole[]>([]);
  const [roleApplications, setRoleApplications] = useState<RoleApplication[]>([]);
  const [moderationActions, setModerationActions] = useState<ModerationAction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-roles');
  const [selectedUser, setSelectedUser] = useState<UserRole | null>(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  // Check if current user has management permissions
  const [canManageRoles, setCanManageRoles] = useState(false);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (user?.id) {
      loadRoleData();
      checkUserPermissions();
    }
  }, [user?.id]);

  const loadRoleData = async () => {
    try {
      setIsLoading(true);
      
      const [rolesData, availableRolesData, applicationsData, actionsData] = await Promise.all([
        database.getCommunityUsers(),
        database.getAvailableRoles(),
        database.getRoleApplications(),
        database.getModerationActions()
      ]);
      
      setUserRoles(rolesData);
      setAvailableRoles(availableRolesData);
      setRoleApplications(applicationsData);
      setModerationActions(actionsData);
    } catch (error) {
      console.error('Failed to load role data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkUserPermissions = async () => {
    try {
      const permissions = await database.getUserPermissions(user!.id);
      setUserPermissions(permissions);
      setCanManageRoles(permissions.includes('manage_roles') || permissions.includes('admin'));
    } catch (error) {
      console.error('Failed to check user permissions:', error);
    }
  };

  const handleRoleApplication = async (roleId: string, reason: string) => {
    try {
      await database.submitRoleApplication({
        user_id: user!.id,
        role_id: roleId,
        application_reason: reason
      });
      
      setShowApplicationModal(false);
      loadRoleData();
    } catch (error) {
      console.error('Failed to submit role application:', error);
    }
  };

  const handleApplicationReview = async (applicationId: string, status: 'approved' | 'rejected', notes: string) => {
    try {
      await database.reviewRoleApplication(applicationId, {
        status,
        review_notes: notes,
        reviewed_by: user!.id
      });
      
      loadRoleData();
    } catch (error) {
      console.error('Failed to review application:', error);
    }
  };

  const handleAssignRole = async (userId: string, roleId: string, reason: string) => {
    try {
      await database.assignUserRole(userId, roleId, {
        assigned_by: user!.id,
        reason
      });
      
      loadRoleData();
    } catch (error) {
      console.error('Failed to assign role:', error);
    }
  };

  const handleRevokeRole = async (userId: string, roleId: string, reason: string) => {
    try {
      await database.revokeUserRole(userId, roleId, {
        revoked_by: user!.id,
        reason
      });
      
      loadRoleData();
    } catch (error) {
      console.error('Failed to revoke role:', error);
    }
  };

  const getRoleIcon = (roleName: string) => {
    switch (roleName.toLowerCase()) {
      case 'moderator': return Shield;
      case 'mentor': return Star;
      case 'contributor': return UserCheck;
      case 'community_leader': return Crown;
      case 'expert': return Award;
      case 'helper': return Heart;
      default: return Users;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'suspended': return 'text-red-600 bg-red-100';
      case 'restricted': return 'text-yellow-600 bg-yellow-100';
      case 'pending': return 'text-blue-600 bg-blue-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderMyRolesTab = () => {
    const currentUserData = userRoles.find(u => u.user_id === user?.id);
    
    return (
      <div className="space-y-6">
        {/* Current Roles */}
        <Card>
          <CardHeader>
            <CardTitle>My Current Roles</CardTitle>
            <CardDescription>
              Your active roles and permissions in the community
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentUserData?.current_roles && currentUserData.current_roles.length > 0 ? (
              <div className="grid gap-4">
                {currentUserData.current_roles.map((role) => {
                  const RoleIcon = getRoleIcon(role.name);
                  return (
                    <div
                      key={role.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg`} style={{ backgroundColor: `${role.badge_color}20` }}>
                          <RoleIcon className="h-5 w-5" style={{ color: role.badge_color }} />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {role.display_name}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {role.description}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Permissions: {role.permissions.length}
                        </div>
                        {role.is_public && (
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            Public Badge
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 mb-2">
                  No special roles assigned
                </p>
                <p className="text-sm text-gray-400">
                  Participate in the community to unlock special roles!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Available Roles */}
        <Card>
          <CardHeader>
            <CardTitle>Available Roles</CardTitle>
            <CardDescription>
              Roles you can apply for based on your activity and reputation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {availableRoles.filter(role => {
                // Filter out roles user already has
                const hasRole = currentUserData?.current_roles.some(ur => ur.id === role.id);
                if (hasRole) return false;
                
                // Check if user meets requirements
                const meetsReputation = (currentUserData?.reputation_score || 0) >= role.requirements.min_reputation;
                return meetsReputation;
              }).map((role) => {
                const RoleIcon = getRoleIcon(role.name);
                const hasApplication = roleApplications.some(app => 
                  app.user_id === user?.id && app.role_id === role.id && app.status === 'pending'
                );
                
                return (
                  <div
                    key={role.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg`} style={{ backgroundColor: `${role.badge_color}20` }}>
                        <RoleIcon className="h-5 w-5" style={{ color: role.badge_color }} />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {role.display_name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                          {role.description}
                        </p>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Requires: {role.requirements.min_reputation} reputation points
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      {hasApplication ? (
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                          Application Pending
                        </span>
                      ) : (
                        <button
                          onClick={() => setShowApplicationModal(true)}
                          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* My Applications */}
        <Card>
          <CardHeader>
            <CardTitle>My Applications</CardTitle>
            <CardDescription>
              Track the status of your role applications
            </CardDescription>
          </CardHeader>
          <CardContent>
            {roleApplications.filter(app => app.user_id === user?.id).length > 0 ? (
              <div className="space-y-3">
                {roleApplications.filter(app => app.user_id === user?.id).map((application) => {
                  const role = availableRoles.find(r => r.id === application.role_id);
                  return (
                    <div
                      key={application.id}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                    >
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {role?.display_name || 'Unknown Role'}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Applied {new Date(application.applied_at).toLocaleDateString()}
                        </div>
                        {application.review_notes && (
                          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Notes: {application.review_notes}
                          </div>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                        {application.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6">
                <MessageCircle className="h-8 w-8 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">
                  No applications submitted yet
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderRoleManagementTab = () => {
    if (!canManageRoles) {
      return (
        <Card>
          <CardContent className="text-center py-12">
            <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Access Restricted
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              You don't have permission to manage community roles.
            </p>
          </CardContent>
        </Card>
      );
    }

    const filteredUsers = userRoles.filter(user => {
      const matchesSearch = user.anonymous_handle.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = filterRole === 'all' || user.current_roles.some(role => role.name === filterRole);
      return matchesSearch && matchesRole;
    });

    return (
      <div className="space-y-6">
        {/* Search and Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All Roles</option>
                {availableRoles.map(role => (
                  <option key={role.id} value={role.name}>
                    {role.display_name}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Users List */}
        <Card>
          <CardHeader>
            <CardTitle>Community Members</CardTitle>
            <CardDescription>
              Manage roles and permissions for community members
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredUsers.map((userRole) => (
                <div
                  key={userRole.id}
                  className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/20 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-teal-600" />
                    </div>
                    
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {userRole.anonymous_handle}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {userRole.reputation_score} reputation • {userRole.contribution_level}
                      </div>
                      <div className="flex gap-1 mt-1">
                        {userRole.current_roles.map(role => {
                          const RoleIcon = getRoleIcon(role.name);
                          return (
                            <span
                              key={role.id}
                              className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full"
                              style={{ backgroundColor: `${role.badge_color}20`, color: role.badge_color }}
                            >
                              <RoleIcon className="h-3 w-3" />
                              {role.display_name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(userRole.account_status)}`}>
                      {userRole.account_status}
                    </span>
                    
                    <button
                      onClick={() => setSelectedUser(userRole)}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center animate-pulse mx-auto mb-4">
            <Crown className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading role management...</p>
        </div>
      </div>
    );
  }

  const navigation = [
    { id: 'my-roles', label: 'My Roles', icon: Star },
    ...(canManageRoles ? [{ id: 'role-management', label: 'Role Management', icon: Crown }] : []),
    { id: 'permissions', label: 'Permissions', icon: Shield }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-2">Role Management</h1>
            <p className="text-purple-100">
              Manage your roles and permissions in the community
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <nav className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <ul className="space-y-2">
                {navigation.map(({ id, label, icon: Icon }) => (
                  <li key={id}>
                    <button
                      onClick={() => setActiveTab(id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left ${
                        activeTab === id
                          ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 border border-purple-200 dark:border-purple-800'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      <span className="font-medium">{label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'my-roles' && renderMyRolesTab()}
            {activeTab === 'role-management' && renderRoleManagementTab()}
            {activeTab === 'permissions' && (
              <Card>
                <CardHeader>
                  <CardTitle>My Permissions</CardTitle>
                  <CardDescription>
                    Current permissions granted by your roles
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {userPermissions.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {userPermissions.map((permission, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg"
                        >
                          <Check className="h-4 w-4 text-teal-600" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {permission.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Shield className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 dark:text-gray-400">
                        No special permissions assigned
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleManagementInterface;