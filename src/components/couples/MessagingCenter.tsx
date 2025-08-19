import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, User, Clock, Loader, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import * as database from '../../lib/database';
import { useAuth } from '../../contexts/AuthContext';

interface Message {
  id: string;
  couple_id: string;
  from_user_id: string;
  to_user_id: string;
  content: string;
  message_type: string;
  task_id?: string;
  read_at?: string;
  created_at: string;
  from_user: {
    first_name: string;
    last_name: string;
    role: string;
  };
  to_user: {
    first_name: string;
    last_name: string;
    role: string;
  };
}

interface MessagingCenterProps {
  coupleId: string;
  partnerLabel: 'A' | 'B';
}

const MessagingCenter: React.FC<MessagingCenterProps> = ({ coupleId, partnerLabel }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [selectedCoach, setSelectedCoach] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      loadMessages();
      loadCoaches();
      subscribeToMessages();
    }
  }, [user, coupleId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    if (!user) return;
    
    try {
      const messagesData = await database.getMessagesForCouple(coupleId, user.id);
      setMessages(messagesData || []);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCoaches = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, first_name, last_name, email')
        .in('role', ['coach', 'admin']);

      if (error) throw error;
      setCoaches(data || []);
      
      // Auto-select first coach if only one
      if (data && data.length === 1) {
        setSelectedCoach(data[0].id);
      }
    } catch (error) {
      console.error('Failed to load coaches:', error);
    }
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`messages:${coupleId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'partner_messages',
          filter: `couple_id=eq.${coupleId}`
        },
        (payload) => {
          loadMessages(); // Reload to get populated user data
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedCoach || !user || isSending) return;

    setIsSending(true);
    try {
      await database.sendMessage(coupleId, user.id, selectedCoach, newMessage.trim());
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const isFromCurrentUser = (message: Message) => message.from_user_id === user?.id;
  const isFromCoach = (message: Message) => ['coach', 'admin'].includes(message.from_user.role);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 h-96 flex items-center justify-center">
        <Loader className="h-6 w-6 animate-spin text-teal-600" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 h-96 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-teal-600" />
            Coach Messages
          </h3>
          {coaches.length > 1 && (
            <select
              value={selectedCoach || ''}
              onChange={(e) => setSelectedCoach(e.target.value)}
              className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Coach</option>
              {coaches.map((coach) => (
                <option key={coach.id} value={coach.id}>
                  {coach.first_name} {coach.last_name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No messages yet. Start a conversation with your coach!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${isFromCurrentUser(message) ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                  isFromCurrentUser(message)
                    ? 'bg-teal-600 text-white'
                    : isFromCoach(message)
                    ? 'bg-rose-50 dark:bg-rose-900/20 text-gray-900 dark:text-white border border-rose-200 dark:border-rose-800'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <User className="h-3 w-3" />
                  <span className="text-xs font-medium">
                    {isFromCurrentUser(message) ? 'You' : `${message.from_user.first_name} ${message.from_user.last_name}`}
                    {isFromCoach(message) && !isFromCurrentUser(message) && (
                      <span className="ml-1 text-rose-600 dark:text-rose-400">(Coach)</span>
                    )}
                  </span>
                </div>
                <p className="text-sm leading-relaxed">{message.content}</p>
                <div className="flex items-center gap-1 mt-2">
                  <Clock className="h-3 w-3 opacity-60" />
                  <span className="text-xs opacity-60">
                    {new Date(message.created_at).toLocaleTimeString()}
                  </span>
                  {message.read_at && isFromCurrentUser(message) && (
                    <CheckCircle className="h-3 w-3 opacity-60 ml-1" />
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        {!selectedCoach ? (
          <div className="text-center py-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">Select a coach to start messaging</p>
          </div>
        ) : (
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || isSending}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-1"
            >
              {isSending ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default MessagingCenter;