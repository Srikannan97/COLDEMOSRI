import React, { useState, useEffect, useRef } from 'react';
import { Send, Users, Circle, Shield, AlertTriangle, UserX } from 'lucide-react';
import { supabase } from '../../../lib/database';
import { useUser } from '../../../hooks/useUser';

interface ChatUser {
  id: string;
  anonymous_name: string;
  status: 'online' | 'away' | 'busy';
  joined_at: string;
}

interface ChatMessage {
  id: string;
  content: string;
  anonymous_name: string;
  created_at: string;
  message_type: 'text' | 'system' | 'support';
  is_flagged: boolean;
}

interface ChatRoom {
  id: string;
  name: string;
  description: string;
  user_count: number;
  max_users: number;
  is_active: boolean;
}

export default function AnonymousChat() {
  const { user } = useUser();
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<ChatUser[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [anonymousName, setAnonymousName] = useState('');
  const [isTyping, setIsTyping] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    generateAnonymousName();
    fetchChatRooms();
  }, []);

  useEffect(() => {
    if (selectedRoom) {
      joinRoom(selectedRoom.id);
      fetchMessages();
      subscribeToRoom();
    }
  }, [selectedRoom]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAnonymousName = () => {
    const adjectives = [
      'Kind', 'Gentle', 'Caring', 'Supportive', 'Understanding',
      'Compassionate', 'Patient', 'Thoughtful', 'Wise', 'Loving'
    ];
    const animals = [
      'Butterfly', 'Dove', 'Swan', 'Deer', 'Fox',
      'Owl', 'Robin', 'Dolphin', 'Panda', 'Tiger'
    ];
    
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const animal = animals[Math.floor(Math.random() * animals.length)];
    const number = Math.floor(Math.random() * 999) + 1;
    
    setAnonymousName(`${adjective}${animal}${number}`);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChatRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_rooms')
        .select(`
          *,
          chat_room_users!left(id)
        `)
        .eq('is_active', true)
        .order('created_at');

      if (error) throw error;

      const processedRooms = data?.map(room => ({
        ...room,
        user_count: room.chat_room_users?.length || 0
      })) || [];

      setChatRooms(processedRooms);
      
      // Auto-select first room if none selected
      if (processedRooms.length > 0 && !selectedRoom) {
        setSelectedRoom(processedRooms[0]);
      }
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async (roomId: string) => {
    if (!user) return;

    try {
      // Add user to room
      await supabase
        .from('chat_room_users')
        .upsert([{
          room_id: roomId,
          user_id: user.id,
          anonymous_name: anonymousName,
          status: 'online',
          joined_at: new Date().toISOString()
        }]);

      // Send join message
      await supabase
        .from('chat_messages')
        .insert([{
          room_id: roomId,
          user_id: user.id,
          anonymous_name: anonymousName,
          content: `${anonymousName} joined the chat`,
          message_type: 'system',
          created_at: new Date().toISOString()
        }]);

      fetchOnlineUsers(roomId);
    } catch (error) {
      console.error('Error joining room:', error);
    }
  };

  const fetchMessages = async () => {
    if (!selectedRoom) return;

    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', selectedRoom.id)
        .eq('deleted', false)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const fetchOnlineUsers = async (roomId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_room_users')
        .select('*')
        .eq('room_id', roomId)
        .gte('last_seen', new Date(Date.now() - 5 * 60 * 1000).toISOString()); // Active in last 5 minutes

      if (error) throw error;
      setOnlineUsers(data || []);
    } catch (error) {
      console.error('Error fetching online users:', error);
    }
  };

  const subscribeToRoom = () => {
    if (!selectedRoom) return;

    const messageSubscription = supabase
      .channel(`chat-messages:${selectedRoom.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `room_id=eq.${selectedRoom.id}`
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new as ChatMessage]);
        }
      )
      .subscribe();

    const usersSubscription = supabase
      .channel(`chat-users:${selectedRoom.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_room_users',
          filter: `room_id=eq.${selectedRoom.id}`
        },
        () => {
          fetchOnlineUsers(selectedRoom.id);
        }
      )
      .subscribe();

    return () => {
      messageSubscription.unsubscribe();
      usersSubscription.unsubscribe();
    };
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedRoom || !user) return;

    try {
      const messageData = {
        room_id: selectedRoom.id,
        user_id: user.id,
        anonymous_name: anonymousName,
        content: newMessage.trim(),
        message_type: 'text',
        created_at: new Date().toISOString(),
        is_flagged: false
      };

      const { error } = await supabase
        .from('chat_messages')
        .insert([messageData]);

      if (error) throw error;

      setNewMessage('');

      // Update user's last seen
      await supabase
        .from('chat_room_users')
        .update({ last_seen: new Date().toISOString() })
        .eq('room_id', selectedRoom.id)
        .eq('user_id', user.id);

    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const flagMessage = async (messageId: string) => {
    try {
      await supabase
        .from('message_flags')
        .insert([{
          message_id: messageId,
          flagger_id: user?.id,
          reason: 'inappropriate_content',
          created_at: new Date().toISOString()
        }]);

      // Add to moderation queue
      await supabase
        .from('moderation_queue')
        .insert([{
          type: 'chat_message_flag',
          content_id: messageId,
          room_id: selectedRoom?.id,
          priority: 'high',
          created_at: new Date().toISOString()
        }]);

    } catch (error) {
      console.error('Error flagging message:', error);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-500';
      case 'away': return 'text-yellow-500';
      case 'busy': return 'text-red-500';
      default: return 'text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[800px] flex bg-white">
      {/* Room List Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Chat Rooms</h3>
          <p className="text-sm text-gray-600">Anonymous peer support</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {chatRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => setSelectedRoom(room)}
              className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                selectedRoom?.id === room.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{room.name}</h4>
                <div className="flex items-center text-sm text-gray-500">
                  <Users className="h-4 w-4 mr-1" />
                  {room.user_count}/{room.max_users}
                </div>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{room.description}</p>
            </button>
          ))}
        </div>

        {/* Anonymous Identity */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium mr-3">
              {anonymousName.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{anonymousName}</p>
              <div className="flex items-center text-xs text-gray-600">
                <Shield className="h-3 w-3 mr-1" />
                Anonymous
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      {selectedRoom ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{selectedRoom.name}</h3>
                <p className="text-sm text-gray-600">{selectedRoom.description}</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Circle className="h-2 w-2 fill-current text-green-500 mr-2" />
                  {onlineUsers.length} online
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="group">
                {message.message_type === 'system' ? (
                  <div className="text-center py-2">
                    <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      {message.content}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                      {message.anonymous_name.charAt(0)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-medium text-gray-900">
                          {message.anonymous_name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatTime(message.created_at)}
                        </span>
                      </div>
                      
                      <div className="bg-gray-100 rounded-lg px-3 py-2 relative">
                        <p className="text-gray-900 whitespace-pre-wrap">{message.content}</p>
                        
                        {/* Message Actions */}
                        <div className="absolute -right-1 -top-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => flagMessage(message.id)}
                            className="p-1 bg-white rounded-full shadow-sm border text-gray-400 hover:text-red-500 transition-colors"
                            title="Report message"
                          >
                            <AlertTriangle className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping.length > 0 && (
              <div className="text-sm text-gray-500 italic">
                {isTyping.join(', ')} {isTyping.length === 1 ? 'is' : 'are'} typing...
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-gray-200">
            <form onSubmit={sendMessage} className="flex items-end space-x-3">
              <div className="flex-1">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Send an anonymous message..."
                  rows={1}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  maxLength={1000}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(e);
                    }
                  }}
                />
              </div>
              
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            
            <p className="text-xs text-gray-500 mt-2 flex items-center">
              <Shield className="h-3 w-3 mr-1" />
              Messages are anonymous and moderated for safety
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Chat Room</h3>
            <p className="text-gray-600">Choose a room to start connecting with peers anonymously</p>
          </div>
        </div>
      )}

      {/* Online Users Sidebar */}
      {selectedRoom && (
        <div className="w-64 border-l border-gray-200 bg-gray-50">
          <div className="p-4 border-b border-gray-200">
            <h4 className="font-medium text-gray-900">Online Users</h4>
            <p className="text-sm text-gray-600">{onlineUsers.length} people online</p>
          </div>
          
          <div className="p-2 space-y-1 overflow-y-auto">
            {onlineUsers.map((chatUser) => (
              <div key={chatUser.id} className="flex items-center p-2 rounded hover:bg-white transition-colors">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-medium mr-3">
                  {chatUser.anonymous_name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {chatUser.anonymous_name}
                  </p>
                  <div className="flex items-center">
                    <Circle className={`h-2 w-2 fill-current mr-1 ${getStatusColor(chatUser.status)}`} />
                    <span className="text-xs text-gray-600 capitalize">{chatUser.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}