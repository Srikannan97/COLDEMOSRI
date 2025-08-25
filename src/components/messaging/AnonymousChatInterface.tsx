import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, User, Clock, Loader, CheckCircle, Shield, EyeOff, Timer } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import MessageDeliveryStatus from './MessageDeliveryStatus';
import TypingIndicator from './TypingIndicator';
import MessageExpirationWarning from './MessageExpirationWarning';

interface AnonymousMessage {
  id: string;
  anonymous_session_id: string;
  from_anonymous_id: string;
  to_anonymous_id: string;
  content: string;
  message_type: 'text' | 'system' | 'compatibility_result';
  delivery_status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  expires_at: string;
  created_at: string;
  read_at?: string;
  delivered_at?: string;
}

interface AnonymousChatInterfaceProps {
  sessionId: string;
  currentAnonymousId: string;
  partnerAnonymousId: string;
  onMessageSent?: (message: AnonymousMessage) => void;
  maxMessageLifespan?: number; // hours
  allowedMessageTypes?: string[];
}

const AnonymousChatInterface: React.FC<AnonymousChatInterfaceProps> = ({
  sessionId,
  currentAnonymousId,
  partnerAnonymousId,
  onMessageSent,
  maxMessageLifespan = 24,
  allowedMessageTypes = ['text']
}) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<AnonymousMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadMessages();
    subscribeToMessages();
    subscribeToTypingIndicators();
  }, [sessionId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Auto-cleanup expired messages
    const interval = setInterval(() => {
      setMessages(prev => prev.filter(msg => new Date(msg.expires_at) > new Date()));
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  const loadMessages = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('anonymous_messages')
        .select('*')
        .eq('anonymous_session_id', sessionId)
        .order('created_at', { ascending: true })
        .gte('expires_at', new Date().toISOString());

      if (error) throw error;

      setMessages(data || []);
      setConnectionStatus('connected');
    } catch (error) {
      console.error('Failed to load anonymous messages:', error);
      setConnectionStatus('disconnected');
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`anonymous-messages:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'anonymous_messages',
          filter: `anonymous_session_id=eq.${sessionId}`
        },
        (payload) => {
          const newMessage = payload.new as AnonymousMessage;
          setMessages(prev => [...prev, newMessage]);
          
          // Mark as delivered if it's for us
          if (newMessage.to_anonymous_id === currentAnonymousId) {
            markMessageAsDelivered(newMessage.id);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'anonymous_messages',
          filter: `anonymous_session_id=eq.${sessionId}`
        },
        (payload) => {
          const updatedMessage = payload.new as AnonymousMessage;
          setMessages(prev => prev.map(msg => 
            msg.id === updatedMessage.id ? updatedMessage : msg
          ));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const subscribeToTypingIndicators = () => {
    const channel = supabase
      .channel(`typing:${sessionId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const typingUsers = Object.keys(state).filter(key => 
          key !== currentAnonymousId && state[key][0]?.typing
        );
        setPartnerTyping(typingUsers.length > 0);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    const messageContent = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    try {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + maxMessageLifespan);

      const { data, error } = await supabase
        .from('anonymous_messages')
        .insert({
          anonymous_session_id: sessionId,
          from_anonymous_id: currentAnonymousId,
          to_anonymous_id: partnerAnonymousId,
          content: messageContent,
          message_type: 'text',
          delivery_status: 'sending',
          expires_at: expiresAt.toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      // Update delivery status to sent
      await updateMessageDeliveryStatus(data.id, 'sent');
      
      onMessageSent?.(data);
      setIsTyping(false);
      updateTypingStatus(false);
    } catch (error) {
      console.error('Failed to send anonymous message:', error);
      // Show error state or retry mechanism
    } finally {
      setIsSending(false);
    }
  };

  const markMessageAsDelivered = async (messageId: string) => {
    try {
      await updateMessageDeliveryStatus(messageId, 'delivered');
    } catch (error) {
      console.error('Failed to mark message as delivered:', error);
    }
  };

  const markMessageAsRead = async (messageId: string) => {
    try {
      await supabase
        .from('anonymous_messages')
        .update({
          delivery_status: 'read',
          read_at: new Date().toISOString()
        })
        .eq('id', messageId);
    } catch (error) {
      console.error('Failed to mark message as read:', error);
    }
  };

  const updateMessageDeliveryStatus = async (messageId: string, status: AnonymousMessage['delivery_status']) => {
    const updateData: any = { delivery_status: status };
    if (status === 'delivered') {
      updateData.delivered_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('anonymous_messages')
      .update(updateData)
      .eq('id', messageId);

    if (error) throw error;
  };

  const updateTypingStatus = async (typing: boolean) => {
    const channel = supabase.channel(`typing:${sessionId}`);
    
    if (typing) {
      await channel.track({
        user_id: currentAnonymousId,
        typing: true,
        timestamp: new Date().toISOString()
      });
    } else {
      await channel.untrack();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    
    if (!isTyping && e.target.value.length > 0) {
      setIsTyping(true);
      updateTypingStatus(true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      updateTypingStatus(false);
    }, 2000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const isFromCurrentUser = (message: AnonymousMessage) => 
    message.from_anonymous_id === currentAnonymousId;

  const getMessageTimeLeft = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const hoursLeft = Math.max(0, Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60)));
    return hoursLeft;
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 h-96 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-8 w-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Establishing secure connection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 h-96 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-teal-600" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Anonymous Chat
              </h3>
            </div>
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
              connectionStatus === 'connected' 
                ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                : connectionStatus === 'connecting'
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500' :
                connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
              }`} />
              {connectionStatus}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <EyeOff className="h-4 w-4" />
            <span>Identity Protected</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Start an anonymous conversation with your potential match!
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Messages expire in {maxMessageLifespan} hours for privacy
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const hoursLeft = getMessageTimeLeft(message.expires_at);
            const isExpiringSoon = hoursLeft <= 2;
            
            return (
              <div
                key={message.id}
                className={`flex ${isFromCurrentUser(message) ? 'justify-end' : 'justify-start'}`}
                onMouseEnter={() => {
                  if (!isFromCurrentUser(message) && !message.read_at) {
                    markMessageAsRead(message.id);
                  }
                }}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg relative ${
                    isFromCurrentUser(message)
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  {isExpiringSoon && (
                    <MessageExpirationWarning hoursLeft={hoursLeft} />
                  )}
                  
                  <div className="flex items-center gap-2 mb-2">
                    <User className="h-3 w-3" />
                    <span className="text-xs font-medium">
                      {isFromCurrentUser(message) ? 'You' : 'Anonymous Match'}
                    </span>
                  </div>
                  
                  <p className="text-sm leading-relaxed mb-2">{message.content}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 opacity-60" />
                      <span className="text-xs opacity-60">
                        {new Date(message.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    
                    {isFromCurrentUser(message) && (
                      <MessageDeliveryStatus
                        status={message.delivery_status}
                        deliveredAt={message.delivered_at}
                        readAt={message.read_at}
                      />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1 mt-1">
                    <Timer className="h-3 w-3 opacity-40" />
                    <span className="text-xs opacity-40">
                      {hoursLeft}h left
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
        
        {partnerTyping && (
          <TypingIndicator 
            isAnonymous={true}
            userName="Anonymous Match"
          />
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={handleInputChange}
            placeholder="Send an anonymous message..."
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors dark:bg-gray-700 dark:text-white"
            disabled={isSending || connectionStatus !== 'connected'}
            maxLength={500}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || isSending || connectionStatus !== 'connected'}
            className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-1"
          >
            {isSending ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>
        
        <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            <span>Messages auto-delete in {maxMessageLifespan}h</span>
          </div>
          <span>{newMessage.length}/500</span>
        </div>
      </div>
    </div>
  );
};

export default AnonymousChatInterface;