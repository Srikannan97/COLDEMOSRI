import React, { useState, useEffect } from 'react';
import { Users, Lock, Globe, Plus, Search, Calendar, MessageCircle } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';
import GroupCreationModal from './GroupCreationModal';
import GroupChat from './GroupChat';

interface SupportGroup {
  id: string;
  name: string;
  description: string;
  type: 'public' | 'private';
  category: string;
  member_count: number;
  created_at: string;
  is_member: boolean;
  last_activity: string;
  moderator_name: string;
}

export default function PeerSupportGroups() {
  const { user } = useUser();
  const [groups, setGroups] = useState<SupportGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<SupportGroup | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 'all', label: 'All Categories' },
    { id: 'communication', label: 'Communication' },
    { id: 'trust', label: 'Trust & Intimacy' },
    { id: 'conflict', label: 'Conflict Resolution' },
    { id: 'long-distance', label: 'Long Distance' },
    { id: 'cultural', label: 'Cultural Differences' },
    { id: 'spiritual', label: 'Spiritual Growth' },
    { id: 'parenting', label: 'Co-parenting' },
    { id: 'financial', label: 'Financial Stress' }
  ];

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      
      // Fetch groups with member count and user membership status
      const { data: groupsData, error } = await supabase
        .from('peer_support_groups')
        .select(`
          *,
          group_members!left (user_id),
          group_moderators!left (user_id, profiles(display_name))
        `)
        .eq('active', true)
        .order('last_activity', { ascending: false });

      if (error) throw error;

      const processedGroups = groupsData?.map(group => ({
        ...group,
        member_count: group.group_members?.length || 0,
        is_member: group.group_members?.some((member: any) => member.user_id === user?.id) || false,
        moderator_name: group.group_moderators?.[0]?.profiles?.display_name || 'Community Team'
      })) || [];

      setGroups(processedGroups);
    } catch (error) {
      console.error('Error fetching groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const joinGroup = async (groupId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('group_members')
        .insert([{
          group_id: groupId,
          user_id: user.id,
          joined_at: new Date().toISOString()
        }]);

      if (error) throw error;

      // Update local state
      setGroups(groups.map(group => 
        group.id === groupId 
          ? { ...group, is_member: true, member_count: group.member_count + 1 }
          : group
      ));

      // Log anonymized activity
      await supabase.from('community_activity').insert([{
        action: 'group_joined',
        group_id: groupId,
        anonymous_id: `anon_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString()
      }]);

    } catch (error) {
      console.error('Error joining group:', error);
    }
  };

  const leaveGroup = async (groupId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', user.id);

      if (error) throw error;

      setGroups(groups.map(group => 
        group.id === groupId 
          ? { ...group, is_member: false, member_count: group.member_count - 1 }
          : group
      ));

    } catch (error) {
      console.error('Error leaving group:', error);
    }
  };

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || group.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (selectedGroup) {
    return (
      <div className="h-[800px]">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <button
              onClick={() => setSelectedGroup(null)}
              className="text-blue-600 hover:text-blue-800 mb-2"
            >
              ← Back to Groups
            </button>
            <h2 className="text-2xl font-bold text-gray-900">{selectedGroup.name}</h2>
            <p className="text-gray-600">{selectedGroup.description}</p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center text-sm text-gray-500">
              <Users className="h-4 w-4 mr-1" />
              {selectedGroup.member_count} members
            </span>
            {selectedGroup.type === 'private' && (
              <Lock className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>
        
        <GroupChat group={selectedGroup} />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Peer Support Groups</h2>
          <p className="text-gray-600">Connect with others facing similar challenges</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Group
        </button>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search groups..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Groups Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-lg h-48"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map(group => (
            <div
              key={group.id}
              className="bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedGroup(group)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                      {group.type === 'private' ? (
                        <Lock className="h-4 w-4 ml-2 text-gray-400" />
                      ) : (
                        <Globe className="h-4 w-4 ml-2 text-gray-400" />
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                      {group.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    {group.member_count} members
                  </span>
                  <span className="flex items-center">
                    <MessageCircle className="h-4 w-4 mr-1" />
                    Active
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Moderated by {group.moderator_name}
                  </span>
                  
                  <div className="flex space-x-2">
                    {group.is_member ? (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            leaveGroup(group.id);
                          }}
                          className="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
                        >
                          Leave
                        </button>
                        <button
                          onClick={() => setSelectedGroup(group)}
                          className="px-3 py-1 text-xs bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                        >
                          Enter
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          joinGroup(group.id);
                        }}
                        className="px-3 py-1 text-xs bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
                      >
                        Join
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredGroups.length === 0 && !loading && (
        <div className="text-center py-12">
          <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No groups found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedCategory !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Be the first to create a support group'}
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create New Group
          </button>
        </div>
      )}

      {/* Group Creation Modal */}
      {showCreateModal && (
        <GroupCreationModal
          onClose={() => setShowCreateModal(false)}
          onGroupCreated={fetchGroups}
        />
      )}
    </div>
  );
}