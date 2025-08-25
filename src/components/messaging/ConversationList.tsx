import React, { useState, useEffect } from 'react';
import { MessageCircle, User, Clock, Shield, Search, Filter, EyeOff, Users } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Conversation {
  id: string;
  anonymous_session_id: string;
  partner_anonymous_id: string;
  partner_display_name: string;
  last_message: {
    content: string;
    created_at: string;
    from_anonymous_id: string;
  } | null;
  unread_count: number;
  compatibility_score?: number;
  conversation_type: 'anonymous_match' | 'therapy_partner' | 'compatibility_test';
  last_activity: string;
  expires_at?: string;
  status: 'active' | 'expired' | 'blocked' | 'pending';
}

interface ConversationListProps {
  currentAnonymousId: string;
  onConversationSelect: (conversation: Conversation) => void;
  selectedConversationId?: string;
  className?: string;
}

const ConversationList: React.FC<ConversationListProps> = ({
  currentAnonymousId,
  onConversationSelect,
  selectedConversationId,
  className = ''
}) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'anonymous_match' | 'therapy_partner' | 'compatibility_test'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'unread' | 'compatibility'>('recent');

  useEffect(() => {
    loadConversations();
    subscribeToConversationUpdates();
  }, [currentAnonymousId]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      
      // Load anonymous conversations
      const { data, error } = await supabase
        .from('anonymous_conversations')
        .select(`
          *,
          last_message:anonymous_messages(content, created_at, from_anonymous_id),
          compatibility_results:anonymous_compatibility_results(compatibility_scores)
        `)
        .or(`partner_a_anonymous_id.eq.${currentAnonymousId},partner_b_anonymous_id.eq.${currentAnonymousId}`)
        .order('last_activity', { ascending: false });

      if (error) throw error;

      const formattedConversations: Conversation[] = (data || []).map(conv => ({
        id: conv.id,
        anonymous_session_id: conv.anonymous_session_id,
        partner_anonymous_id: conv.partner_a_anonymous_id === currentAnonymousId 
          ? conv.partner_b_anonymous_id 
          : conv.partner_a_anonymous_id,
        partner_display_name: conv.partner_display_name || 'Anonymous Match',
        last_message: conv.last_message || null,
        unread_count: conv.unread_count || 0,
        compatibility_score: conv.compatibility_results?.compatibility_scores?.overall || 0,
        conversation_type: conv.conversation_type,
        last_activity: conv.last_activity,
        expires_at: conv.expires_at,
        status: conv.status
      }));

      setConversations(formattedConversations);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToConversationUpdates = () => {
    const channel = supabase
      .channel('conversation-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'anonymous_conversations'
        },
        () => {
          loadConversations();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'anonymous_messages'
        },
        () => {
          loadConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const filteredAndSortedConversations = React.useMemo(() => {
    let filtered = conversations;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(conv =>
        conv.partner_display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.last_message?.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(conv => conv.conversation_type === filterType);
    }

    // Apply sorting
    switch (sortBy) {
      case 'recent':
        filtered.sort((a, b) => new Date(b.last_activity).getTime() - new Date(a.last_activity).getTime());
        break;
      case 'unread':
        filtered.sort((a, b) => b.unread_count - a.unread_count);
        break;
      case 'compatibility':
        filtered.sort((a, b) => (b.compatibility_score || 0) - (a.compatibility_score || 0));
        break;
    }

    return filtered;
  }, [conversations, searchTerm, filterType, sortBy]);

  const getConversationIcon = (type: string) => {
    switch (type) {
      case 'anonymous_match':
        return <EyeOff className="h-4 w-4" />;
      case 'therapy_partner':
        return <Users className="h-4 w-4" />;
      case 'compatibility_test':
        return <MessageCircle className="h-4 w-4" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'anonymous_match':
        return 'text-teal-600 bg-teal-50 dark:bg-teal-900/20';
      case 'therapy_partner':
        return 'text-rose-600 bg-rose-50 dark:bg-rose-900/20';
      case 'compatibility_test':
        return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const isExpiringSoon = (expiresAt?: string) => {
    if (!expiresAt) return false;
    const hoursLeft = (new Date(expiresAt).getTime() - new Date().getTime()) / (1000 * 60 * 60);
    return hoursLeft <= 24;
  };

  if (isLoading) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}>
        <div className="p-4">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Shield className="h-5 w-5 text-teal-600" />
            Anonymous Chats
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 dark:bg-gray-700 dark:text-white"
            >
              <option value="recent">Recent</option>
              <option value="unread">Unread</option>
              <option value="compatibility">Compatibility</option>
            </select>
            <Filter className="h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Search and Filter */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto">
            {[
              { key: 'all', label: 'All' },
              { key: 'anonymous_match', label: 'Matches' },
              { key: 'therapy_partner', label: 'Therapy' },
              { key: 'compatibility_test', label: 'Tests' }
            ].map(filter => (
              <button
                key={filter.key}
                onClick={() => setFilterType(filter.key as typeof filterType)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  filterType === filter.key
                    ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/20 dark:text-teal-400'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Conversations */}
      <div className="max-h-96 overflow-y-auto">
        {filteredAndSortedConversations.length === 0 ? (
          <div className="p-8 text-center">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm || filterType !== 'all' 
                ? 'No conversations found matching your criteria'
                : 'No anonymous conversations yet'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredAndSortedConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => onConversationSelect(conversation)}
                className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                  selectedConversationId === conversation.id 
                    ? 'bg-teal-50 dark:bg-teal-900/20' 
                    : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-full ${getTypeColor(conversation.conversation_type)}`}>
                    {getConversationIcon(conversation.conversation_type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {conversation.partner_display_name}
                      </h4>
                      <div className="flex items-center gap-2">
                        {conversation.compatibility_score && conversation.compatibility_score > 0 && (
                          <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 px-2 py-1 rounded-full">
                            {Math.round(conversation.compatibility_score)}% match
                          </span>
                        )}
                        <span className="text-xs text-gray-500">
                          {formatTime(conversation.last_activity)}
                        </span>
                      </div>
                    </div>

                    {conversation.last_message && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate mb-1">
                        {conversation.last_message.from_anonymous_id === currentAnonymousId ? 'You: ' : ''}
                        {conversation.last_message.content}
                      </p>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${getTypeColor(conversation.conversation_type)}`}>
                          {conversation.conversation_type.replace('_', ' ')}
                        </span>
                        {conversation.status !== 'active' && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            ({conversation.status})
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isExpiringSoon(conversation.expires_at) && (
                          <Clock className="h-3 w-3 text-orange-500" />
                        )}
                        {conversation.unread_count > 0 && (
                          <span className="bg-teal-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                            {conversation.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConversationList;