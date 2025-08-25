import React, { useState, useEffect, useRef } from 'react';
import { Send, MoreVertical, Flag, Heart, ThumbsUp, Shield } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';

interface Message {
  id: string;
  content: string;
  anonymous_name: string;
  created_at: string;
  edited_at?: string;
  reactions: Record<string, number>;
  is_flagged: boolean;
  is_moderator: boolean;
}

interface GroupChatProps {
  group: {
    id: string;
    name: string;
    type: string;
  };
}

export default function GroupChat({ group }: GroupChatProps) {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [anonymousName, setAnonymousName] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    generateAnonymousName();
    fetchMessages();
    subscribeToMessages();
  }, [group.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAnonymousName = () => {
    const adjectives = [
      'Caring', 'Supportive', 'Understanding', 'Gentle', 'Wise',
      'Compassionate', 'Encouraging', 'Patient', 'Thoughtful', 'Kind'
    ];
    const nouns = [
      'Heart', 'Soul', 'Spirit', 'Friend', 'Companion',
      'Guide', 'Helper', 'Listener', 'Supporter', 'Angel'
    ];
    
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const number = Math.floor(Math.random() * 999) + 1;
    
    setAnonymousName(`${adjective}${noun}${number}`);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('group_messages')
        .select('*')
        .eq('group_id', group.id)
        .eq('deleted', false)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) throw error;
      
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const subscription = supabase
      .channel(`group-messages:${group.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'group_messages',
          filter: `group_id=eq.${group.id}`
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new as Message]);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      const messageData = {
        group_id: group.id,
        user_id: user.id,
        content: newMessage.trim(),
        anonymous_name: anonymousName,
        created_at: new Date().toISOString(),
        reactions: {},
        is_flagged: false,
        is_moderator: false // TODO: Check if user is moderator
      };

      const { error } = await supabase
        .from('group_messages')
        .insert([messageData]);

      if (error) throw error;

      setNewMessage('');

      // Log activity for community insights
      await supabase.from('community_activity').insert([{
        action: 'message_sent',
        group_id: group.id,
        anonymous_id: anonymousName,
        timestamp: new Date().toISOString()
      }]);

    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const addReaction = async (messageId: string, emoji: string) => {
    try {
      const message = messages.find(m => m.id === messageId);
      if (!message) return;

      const currentReactions = message.reactions || {};
      const newCount = (currentReactions[emoji] || 0) + 1;
      const updatedReactions = { ...currentReactions, [emoji]: newCount };

      const { error } = await supabase
        .from('group_messages')
        .update({ reactions: updatedReactions })
        .eq('id', messageId);

      if (error) throw error;

      // Update local state
      setMessages(prev => prev.map(m => 
        m.id === messageId 
          ? { ...m, reactions: updatedReactions }
          : m
      ));
    } catch (error) {
      console.error('Error adding reaction:', error);
    }
  };

  const flagMessage = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('message_flags')
        .insert([{
          message_id: messageId,
          flagger_id: user?.id,
          reason: 'inappropriate_content',
          created_at: new Date().toISOString()
        }]);

      if (error) throw error;

      // Notify moderators (would be implemented with real-time notifications)
      await supabase.from('moderation_queue').insert([{
        type: 'message_flag',
        content_id: messageId,
        group_id: group.id,
        priority: 'medium',
        created_at: new Date().toISOString()
      }]);

    } catch (error) {
      console.error('Error flagging message:', error);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Heart className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Start the conversation
            </h3>
            <p className="text-gray-600">
              Be the first to share your thoughts and support others in this group.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className="group">
              <div className="flex items-start space-x-3">
                {/* Anonymous Avatar */}
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {message.anonymous_name.charAt(0)}
                    </span>
                  </div>
                </div>

                {/* Message Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {message.anonymous_name}
                    </span>
                    {message.is_moderator && (
                      <Shield className="h-4 w-4 text-blue-600" />
                    )}
                    <span className="text-xs text-gray-500">
                      {formatTime(message.created_at)}
                    </span>
                  </div>

                  <div className="bg-gray-50 rounded-lg px-4 py-3 relative group-hover:bg-gray-100 transition-colors">
                    <p className="text-gray-900 whitespace-pre-wrap">{message.content}</p>
                    
                    {message.edited_at && (
                      <span className="text-xs text-gray-400 italic mt-1 block">
                        edited
                      </span>
                    )}

                    {/* Message Actions */}
                    <div className="absolute -right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => addReaction(message.id, '❤️')}
                          className="p-1 text-gray-400 hover:text-red-500 hover:bg-white rounded transition-colors"
                          title="React with heart"
                        >
                          <Heart className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => addReaction(message.id, '👍')}
                          className="p-1 text-gray-400 hover:text-blue-500 hover:bg-white rounded transition-colors"
                          title="Give thumbs up"
                        >
                          <ThumbsUp className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => flagMessage(message.id)}
                          className="p-1 text-gray-400 hover:text-orange-500 hover:bg-white rounded transition-colors"
                          title="Report message"
                        >
                          <Flag className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Reactions */}
                    {Object.keys(message.reactions || {}).length > 0 && (
                      <div className="flex items-center space-x-2 mt-2">
                        {Object.entries(message.reactions).map(([emoji, count]) => (
                          <button
                            key={emoji}
                            onClick={() => addReaction(message.id, emoji)}
                            className="flex items-center space-x-1 px-2 py-1 bg-white rounded-full text-xs hover:bg-gray-200 transition-colors"
                          >
                            <span>{emoji}</span>
                            <span className="text-gray-600">{count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t bg-white p-4">
        <form onSubmit={sendMessage} className="flex items-end space-x-4">
          <div className="flex-1">
            <div className="relative">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Share your thoughts with the group..."
                rows={2}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                maxLength={2000}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
              />
              <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                {newMessage.length}/2000
              </div>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="flex-shrink-0 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-2 flex items-center">
          <Shield className="h-3 w-3 mr-1" />
          Posting as <strong className="mx-1">{anonymousName}</strong>
          • Your identity remains completely private
        </p>
      </div>
    </div>
  );
}