// Acharya Chat Widget Component
// Floating chat interface for spiritual guidance

import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, User, Sparkles, Heart, Star } from 'lucide-react';
import { acharyaChatbotEngine, AcharyaResponse, UserContext } from '../../lib/chatbot/AcharyaChatbotEngine';
import { useAuth } from '../../contexts/AuthContext';
import { getUserDisplayName } from '../../lib/encryption/user-data-encryption';

interface Message {
  id: string;
  type: 'user' | 'acharya';
  content: string;
  timestamp: Date;
  actions?: any[];
  remedies?: any[];
  blessings?: string;
}

export interface AcharyaChatWidgetProps {
  initialOpen?: boolean;
  position?: 'bottom-right' | 'bottom-left';
  theme?: 'traditional' | 'modern';
}

const AcharyaChatWidget: React.FC<AcharyaChatWidgetProps> = ({
  initialOpen = false,
  position = 'bottom-right',
  theme = 'traditional'
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Show welcome message when chat opens
      const welcomeMessage: Message = {
        id: '1',
        type: 'acharya',
        content: `🙏 Namaste ${user ? getUserDisplayName(user) : 'dear soul'}! I am Acharya Ravikishan Sharma, your personal spiritual guide. I've been carefully studying your spiritual journey and analysing your unique energy patterns. Based on what I've observed about your path so far, I sense there are important insights waiting to be revealed. What specific aspect of your spiritual journey would you like to explore together today?`,
        timestamp: new Date(),
        blessings: "May divine light guide your path 🌟"
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !user || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Simulate typing delay
      setTimeout(async () => {
        const userContext: UserContext = {
          userId: user.id,
          userEmail: user.email || '',
          currentPage: window.location.pathname,
          conversationHistory: messages,
          userName: user ? getUserDisplayName(user) : 'dear soul'
        };

        const response: AcharyaResponse = await acharyaChatbotEngine.processUserMessage(
          inputMessage.trim(),
          userContext
        );

        const acharyaMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'acharya',
          content: response.message,
          timestamp: new Date(),
          actions: response.actions,
          remedies: response.remedies,
          blessings: response.blessings
        };

        setMessages(prev => [...prev, acharyaMessage]);
        setIsTyping(false);
        setIsLoading(false);
      }, 1500);

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'acharya',
        content: "🙏 I apologize, but I'm having difficulty connecting to the divine wisdom at the moment. Please try again in a few moments.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickAction = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  const positionClasses = {
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4'
  };

  const themeClasses = {
    traditional: {
      primary: 'bg-gradient-to-br from-orange-500 to-red-600',
      secondary: 'bg-gradient-to-br from-orange-50 to-amber-50',
      accent: 'text-orange-600'
    },
    modern: {
      primary: 'bg-gradient-to-br from-purple-500 to-indigo-600', 
      secondary: 'bg-gradient-to-br from-purple-50 to-indigo-50',
      accent: 'text-purple-600'
    }
  };

  const currentTheme = themeClasses[theme];

  if (!user) return null;

  return (
    <div className={`fixed z-50 ${positionClasses[position]}`}>
      {isOpen ? (
        <div className="bg-white rounded-2xl shadow-2xl w-96 h-[600px] flex flex-col border-2 border-orange-200">
          {/* Header */}
          <div className={`${currentTheme.primary} rounded-t-2xl p-4 text-white`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Acharya Ravikishan</h3>
                  <p className="text-sm opacity-90">Spiritual Guide</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] ${
                  message.type === 'user'
                    ? 'bg-blue-500 text-white rounded-2xl rounded-br-md'
                    : `${currentTheme.secondary} text-gray-800 rounded-2xl rounded-bl-md border border-orange-100`
                } p-3 shadow-sm`}>
                  {message.type === 'acharya' && (
                    <div className="flex items-center space-x-2 mb-2">
                      <Sparkles className={`w-4 h-4 ${currentTheme.accent}`} />
                      <span className={`text-sm font-semibold ${currentTheme.accent}`}>
                        Acharya Ravikishan
                      </span>
                    </div>
                  )}
                  
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  
                  {message.blessings && (
                    <div className={`mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm italic ${currentTheme.accent}`}>
                      <Star className="w-4 h-4 inline mr-1" />
                      {message.blessings}
                    </div>
                  )}

                  {message.actions && (
                    <div className="mt-3 space-y-2">
                      {message.actions.map((action, index) => (
                        <button
                          key={index}
                          className={`w-full text-left p-2 bg-white border border-orange-200 rounded-lg hover:bg-orange-50 transition-colors text-sm ${currentTheme.accent}`}
                          onClick={() => {
                            // Handle action click
                            console.log('Action clicked:', action);
                          }}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className={`${currentTheme.secondary} rounded-2xl rounded-bl-md p-3 border border-orange-100`}>
                  <div className="flex items-center space-x-2">
                    <Sparkles className={`w-4 h-4 ${currentTheme.accent}`} />
                    <div className="flex space-x-1">
                      <div className={`w-2 h-2 ${currentTheme.primary} rounded-full animate-bounce`}></div>
                      <div className={`w-2 h-2 ${currentTheme.primary} rounded-full animate-bounce animation-delay-200`}></div>
                      <div className={`w-2 h-2 ${currentTheme.primary} rounded-full animate-bounce animation-delay-400`}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          <div className="px-4 py-2">
            <div className="flex flex-wrap gap-2">
              {[
                "Explain my palmistry",
                "Check compatibility",
                "Suggest remedies",
                "Need spiritual guidance"
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleQuickAction(suggestion)}
                  className={`px-3 py-1 bg-orange-100 ${currentTheme.accent} rounded-full text-sm hover:bg-orange-200 transition-colors`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask Acharya for guidance..."
                className="flex-1 p-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 bg-white placeholder-gray-500 font-medium"
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isLoading}
                className={`${currentTheme.primary} text-white p-3 rounded-full hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className={`${currentTheme.primary} text-white p-4 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 relative`}
        >
          <MessageCircle className="w-6 h-6" />
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-yellow-800" />
          </div>
        </button>
      )}
    </div>
  );
};

export default AcharyaChatWidget;
