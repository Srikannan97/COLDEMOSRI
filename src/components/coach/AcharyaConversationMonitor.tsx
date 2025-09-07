import React, { useState, useEffect } from 'react';
import { MessageCircle, User, Clock, Sparkles, Eye, Search, Filter } from 'lucide-react';
import { supabase } from '../../lib/database';
import { useAuth } from '../../contexts/AuthContext';

interface AcharyaConversation {
  id: string;
  user_id: string;
  user_message: string;
  bot_response: string;
  intent: string;
  confidence: number;
  created_at: string;
  user_profile?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

interface AcharyaConversationMonitorProps {
  clientIds?: string[];
  showAllConversations?: boolean;
}

const AcharyaConversationMonitor: React.FC<AcharyaConversationMonitorProps> = ({
  clientIds = [],
  showAllConversations = false
}) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<AcharyaConversation[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<AcharyaConversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [intentFilter, setIntentFilter] = useState('all');
  const [selectedConversation, setSelectedConversation] = useState<AcharyaConversation | null>(null);

  useEffect(() => {
    loadConversations();
  }, [clientIds, showAllConversations]);

  useEffect(() => {
    filterConversations();
  }, [conversations, searchTerm, intentFilter]);

  const loadConversations = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      let query = supabase
        .from('acharya_conversations')
        .select(`
          *,
          user_profiles!inner (
            first_name,
            last_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      // Filter by client IDs if provided
      if (clientIds.length > 0 && !showAllConversations) {
        query = query.in('user_id', clientIds);
      }

      const { data, error } = await query.limit(100);

      if (error) {
        console.error('Error loading Acharya conversations:', error);
        return;
      }

      setConversations(data || []);
    } catch (error) {
      console.error('Error in loadConversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterConversations = () => {
    let filtered = conversations;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(conv => 
        conv.user_message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        JSON.parse(conv.bot_response).message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.user_profile?.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.user_profile?.last_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Intent filter
    if (intentFilter !== 'all') {
      filtered = filtered.filter(conv => conv.intent === intentFilter);
    }

    setFilteredConversations(filtered);
  };

  const getIntentColor = (intent: string) => {
    const colors = {
      'greeting': 'bg-green-100 text-green-800',
      'palmistry_query': 'bg-purple-100 text-purple-800',
      'astrology_query': 'bg-blue-100 text-blue-800',
      'numerology_query': 'bg-indigo-100 text-indigo-800',
      'handwriting_query': 'bg-pink-100 text-pink-800',
      'matchmaking_query': 'bg-red-100 text-red-800',
      'remedy_request': 'bg-yellow-100 text-yellow-800',
      'mantra_request': 'bg-orange-100 text-orange-800',
      'general_spiritual_query': 'bg-gray-100 text-gray-800'
    };
    return colors[intent] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getUniqueIntents = () => {
    const intents = conversations.map(conv => conv.intent);
    return [...new Set(intents)];
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <MessageCircle className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Acharya Conversations Monitor
              </h3>
              <p className="text-sm text-gray-600">
                View your clients' spiritual guidance conversations
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            {filteredConversations.length} conversations
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={intentFilter}
                onChange={(e) => setIntentFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                <option value="all">All Topics</option>
                {getUniqueIntents().map(intent => (
                  <option key={intent} value={intent}>
                    {intent.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Conversations List */}
      <div className="divide-y divide-gray-200">
        {filteredConversations.length === 0 ? (
          <div className="p-8 text-center">
            <MessageCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations found</h3>
            <p className="text-gray-600">
              {searchTerm || intentFilter !== 'all' 
                ? 'Try adjusting your filters'
                : 'Your clients haven\'t started any Acharya conversations yet'
              }
            </p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <div
              key={conversation.id}
              className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => setSelectedConversation(conversation)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="font-medium text-gray-900">
                        {conversation.user_profile?.first_name} {conversation.user_profile?.last_name}
                      </span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getIntentColor(conversation.intent)}`}>
                      {conversation.intent.replace('_', ' ')}
                    </span>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(conversation.created_at)}</span>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Client Question:</p>
                    <p className="text-gray-900 line-clamp-2">{conversation.user_message}</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-orange-700 mb-1 flex items-center">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Acharya Response:
                    </p>
                    <p className="text-gray-700 line-clamp-2">
                      {JSON.parse(conversation.bot_response).message?.substring(0, 150)}...
                    </p>
                  </div>
                </div>

                <div className="ml-4 flex-shrink-0">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {Math.round(conversation.confidence * 100)}%
                    </div>
                    <div className="text-xs text-gray-500">confidence</div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detailed View Modal */}
      {selectedConversation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-\[90vh\] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Conversation Details
                </h3>
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Client Information</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p><strong>Name:</strong> {selectedConversation.user_profile?.first_name} {selectedConversation.user_profile?.last_name}</p>
                    <p><strong>Email:</strong> {selectedConversation.user_profile?.email}</p>
                    <p><strong>Date:</strong> {formatDate(selectedConversation.created_at)}</p>
                    <p><strong>Topic:</strong> <span className={`px-2 py-1 rounded-full text-xs font-medium ${getIntentColor(selectedConversation.intent)}`}>
                      {selectedConversation.intent.replace('_', ' ')}
                    </span></p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Client Question</h4>
                  <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400">
                    <p>{selectedConversation.user_message}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-orange-700 mb-2 flex items-center">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Acharya's Response
                  </h4>
                  <div className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-400">
                    <div className="whitespace-pre-wrap">
                      {JSON.parse(selectedConversation.bot_response).message}
                    </div>
                    
                    {JSON.parse(selectedConversation.bot_response).blessings && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm font-medium text-yellow-800 mb-1">🌟 Spiritual Blessing:</p>
                        <p className="text-yellow-700 italic">
                          {JSON.parse(selectedConversation.bot_response).blessings}
                        </p>
                      </div>
                    )}

                    {JSON.parse(selectedConversation.bot_response).suggestions && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-orange-800 mb-2">Suggested Follow-ups:</p>
                        <ul className="space-y-1">
                          {JSON.parse(selectedConversation.bot_response).suggestions.map((suggestion, index) => (
                            <li key={index} className="text-sm text-orange-700">
                              • {suggestion}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    <strong>AI Confidence:</strong> {Math.round(selectedConversation.confidence * 100)}%
                  </div>
                  <div className="text-sm text-gray-500">
                    Conversation ID: {selectedConversation.id}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AcharyaConversationMonitor;