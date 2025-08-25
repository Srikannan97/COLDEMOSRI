import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, MessageCircle, Users, Eye, Ban, Check, X } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';

interface ModerationItem {
  id: string;
  type: 'message_flag' | 'user_report' | 'post_flag' | 'chat_message_flag';
  content_id: string;
  reporter_id?: string;
  reason: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  created_at: string;
  reviewed_at?: string;
  reviewer_id?: string;
  content_preview?: string;
  user_involved?: string;
}

interface ModerationStats {
  pending_items: number;
  resolved_today: number;
  total_flags: number;
  active_moderators: number;
}

export default function ModerationCenter() {
  const { user } = useUser();
  const [moderationItems, setModerationItems] = useState<ModerationItem[]>([]);
  const [stats, setStats] = useState<ModerationStats>({
    pending_items: 0,
    resolved_today: 0,
    total_flags: 0,
    active_moderators: 0
  });
  const [selectedItem, setSelectedItem] = useState<ModerationItem | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'reviewed'>('pending');
  const [filterPriority, setFilterPriority] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModerationItems();
    fetchStats();
  }, [filterStatus, filterPriority]);

  const fetchModerationItems = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('moderation_queue')
        .select('*')
        .order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      if (filterPriority !== 'all') {
        query = query.eq('priority', filterPriority);
      }

      const { data, error } = await query.limit(50);
      if (error) throw error;

      // Fetch additional content details
      const itemsWithContent = await Promise.all(
        (data || []).map(async (item) => {
          let contentPreview = '';
          let userInvolved = '';

          try {
            switch (item.type) {
              case 'message_flag':
              case 'chat_message_flag':
                const { data: messageData } = await supabase
                  .from(item.type === 'message_flag' ? 'group_messages' : 'chat_messages')
                  .select('content, anonymous_name')
                  .eq('id', item.content_id)
                  .single();
                
                if (messageData) {
                  contentPreview = messageData.content.substring(0, 100) + '...';
                  userInvolved = messageData.anonymous_name;
                }
                break;

              case 'post_flag':
                const { data: postData } = await supabase
                  .from('forum_posts')
                  .select('title, content, anonymous_name')
                  .eq('id', item.content_id)
                  .single();
                
                if (postData) {
                  contentPreview = `${postData.title}: ${postData.content.substring(0, 100)}...`;
                  userInvolved = postData.anonymous_name;
                }
                break;

              case 'user_report':
                const { data: userData } = await supabase
                  .from('community_members')
                  .select('anonymous_name')
                  .eq('user_id', item.content_id)
                  .single();
                
                if (userData) {
                  userInvolved = userData.anonymous_name;
                  contentPreview = `User behavior report`;
                }
                break;
            }
          } catch (error) {
            console.error('Error fetching content details:', error);
          }

          return {
            ...item,
            content_preview: contentPreview,
            user_involved: userInvolved
          };
        })
      );

      setModerationItems(itemsWithContent);
    } catch (error) {
      console.error('Error fetching moderation items:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const [pendingRes, resolvedRes, totalRes, moderatorsRes] = await Promise.all([
        supabase.from('moderation_queue').select('id', { count: 'exact' }).eq('status', 'pending'),
        supabase.from('moderation_queue').select('id', { count: 'exact' })
          .eq('status', 'resolved')
          .gte('reviewed_at', today),
        supabase.from('moderation_queue').select('id', { count: 'exact' }),
        supabase.from('community_members').select('id', { count: 'exact' })
          .in('role', ['moderator', 'admin'])
      ]);

      setStats({
        pending_items: pendingRes.count || 0,
        resolved_today: resolvedRes.count || 0,
        total_flags: totalRes.count || 0,
        active_moderators: moderatorsRes.count || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleModerationAction = async (itemId: string, action: 'approve' | 'reject' | 'remove') => {
    if (!user) return;

    try {
      let status = 'resolved';
      
      const moderationItem = moderationItems.find(item => item.id === itemId);
      if (!moderationItem) return;

      // Update moderation item status
      await supabase
        .from('moderation_queue')
        .update({
          status,
          reviewed_at: new Date().toISOString(),
          reviewer_id: user.id,
          action_taken: action
        })
        .eq('id', itemId);

      // Take action on the content
      switch (action) {
        case 'remove':
          await removeContent(moderationItem);
          break;
        case 'approve':
          await approveContent(moderationItem);
          break;
        case 'reject':
          // Content stays but flag is dismissed
          break;
      }

      // Log moderation action
      await supabase.from('moderation_logs').insert([{
        moderator_id: user.id,
        action: action,
        target_type: moderationItem.type,
        target_id: moderationItem.content_id,
        reason: `Moderation action: ${action}`,
        timestamp: new Date().toISOString()
      }]);

      fetchModerationItems();
      setSelectedItem(null);
    } catch (error) {
      console.error('Error handling moderation action:', error);
    }
  };

  const removeContent = async (item: ModerationItem) => {
    try {
      switch (item.type) {
        case 'message_flag':
          await supabase
            .from('group_messages')
            .update({ deleted: true, deleted_reason: 'moderated' })
            .eq('id', item.content_id);
          break;

        case 'chat_message_flag':
          await supabase
            .from('chat_messages')
            .update({ deleted: true, deleted_reason: 'moderated' })
            .eq('id', item.content_id);
          break;

        case 'post_flag':
          await supabase
            .from('forum_posts')
            .update({ deleted: true, deleted_reason: 'moderated' })
            .eq('id', item.content_id);
          break;

        case 'user_report':
          // Temporarily suspend user
          await supabase
            .from('community_members')
            .update({ 
              status: 'suspended',
              suspended_until: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
            })
            .eq('user_id', item.content_id);
          break;
      }
    } catch (error) {
      console.error('Error removing content:', error);
    }
  };

  const approveContent = async (item: ModerationItem) => {
    try {
      // Mark content as reviewed and approved
      const updateData = { 
        is_flagged: false,
        moderator_reviewed: true,
        reviewed_at: new Date().toISOString()
      };

      switch (item.type) {
        case 'message_flag':
          await supabase
            .from('group_messages')
            .update(updateData)
            .eq('id', item.content_id);
          break;

        case 'chat_message_flag':
          await supabase
            .from('chat_messages')
            .update(updateData)
            .eq('id', item.content_id);
          break;

        case 'post_flag':
          await supabase
            .from('forum_posts')
            .update(updateData)
            .eq('id', item.content_id);
          break;
      }
    } catch (error) {
      console.error('Error approving content:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'message_flag':
      case 'chat_message_flag':
        return MessageCircle;
      case 'post_flag':
        return AlertTriangle;
      case 'user_report':
        return Users;
      default:
        return AlertTriangle;
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return time.toLocaleDateString();
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
          <Shield className="h-8 w-8 mr-3 text-blue-600" />
          Moderation Center
        </h2>
        <p className="text-gray-600">Monitor and moderate community content for safety</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-6 border">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900">{stats.pending_items}</p>
              <p className="text-sm text-gray-600">Pending Items</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border">
          <div className="flex items-center">
            <Check className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900">{stats.resolved_today}</p>
              <p className="text-sm text-gray-600">Resolved Today</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border">
          <div className="flex items-center">
            <Eye className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900">{stats.total_flags}</p>
              <p className="text-sm text-gray-600">Total Reports</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 border">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-2xl font-semibold text-gray-900">{stats.active_moderators}</p>
              <p className="text-sm text-gray-600">Active Moderators</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Moderation Queue */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse bg-white rounded-lg border p-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gray-200 rounded"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : moderationItems.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No moderation items</h3>
          <p className="text-gray-600">
            {filterStatus === 'pending' 
              ? 'Great! No pending items to review'
              : 'No items match your current filters'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {moderationItems.map((item) => {
            const TypeIcon = getTypeIcon(item.type);
            
            return (
              <div
                key={item.id}
                className="bg-white rounded-lg border hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedItem(item)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <TypeIcon className="h-6 w-6 text-gray-600" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-medium text-gray-900 capitalize">
                            {item.type.replace('_', ' ')}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                            {item.priority}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                            item.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                        
                        <p className="text-gray-600 mb-2">
                          <strong>Reason:</strong> {item.reason}
                        </p>
                        
                        {item.content_preview && (
                          <p className="text-sm text-gray-500 mb-2">
                            <strong>Content:</strong> {item.content_preview}
                          </p>
                        )}
                        
                        {item.user_involved && (
                          <p className="text-sm text-gray-500 mb-2">
                            <strong>User:</strong> {item.user_involved}
                          </p>
                        )}
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>Reported {formatTimeAgo(item.created_at)}</span>
                          {item.reviewed_at && (
                            <span>Reviewed {formatTimeAgo(item.reviewed_at)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {item.status === 'pending' && (
                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleModerationAction(item.id, 'approve');
                          }}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors flex items-center"
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleModerationAction(item.id, 'remove');
                          }}
                          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors flex items-center"
                        >
                          <Ban className="h-4 w-4 mr-1" />
                          Remove
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleModerationAction(item.id, 'reject');
                          }}
                          className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition-colors flex items-center"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed View Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Moderation Review</h2>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Report Details</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Type</p>
                        <p className="text-sm text-gray-900 capitalize">{selectedItem.type.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Priority</p>
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getPriorityColor(selectedItem.priority)}`}>
                          {selectedItem.priority}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Status</p>
                        <p className="text-sm text-gray-900 capitalize">{selectedItem.status}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Reported</p>
                        <p className="text-sm text-gray-900">{formatTimeAgo(selectedItem.created_at)}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Reason</h3>
                  <p className="text-gray-700 bg-gray-50 rounded-lg p-4">{selectedItem.reason}</p>
                </div>
                
                {selectedItem.description && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Additional Details</h3>
                    <p className="text-gray-700 bg-gray-50 rounded-lg p-4">{selectedItem.description}</p>
                  </div>
                )}
                
                {selectedItem.content_preview && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Content Preview</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-gray-700">{selectedItem.content_preview}</p>
                      {selectedItem.user_involved && (
                        <p className="text-sm text-gray-500 mt-2">
                          Posted by: {selectedItem.user_involved}
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                {selectedItem.status === 'pending' && (
                  <div className="flex justify-end space-x-4 pt-6 border-t">
                    <button
                      onClick={() => handleModerationAction(selectedItem.id, 'reject')}
                      className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Dismiss Report
                    </button>
                    <button
                      onClick={() => handleModerationAction(selectedItem.id, 'approve')}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Approve Content
                    </button>
                    <button
                      onClick={() => handleModerationAction(selectedItem.id, 'remove')}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Remove Content
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}