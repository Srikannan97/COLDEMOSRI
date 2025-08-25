import React, { useState, useEffect } from 'react';
import { Shield, MessageSquare, Users, X } from 'lucide-react';
import AnonymousChatInterface from './AnonymousChatInterface';
import ConversationList from './ConversationList';
import MessageExpirationWarning from './MessageExpirationWarning';
import { useAuth } from '../../contexts/AuthContext';

interface AnonymousMessagingHubProps {
  currentAnonymousId: string;
  onClose?: () => void;
  className?: string;
  defaultView?: 'conversations' | 'chat';
}

interface SelectedConversation {
  id: string;
  anonymous_session_id: string;
  partner_anonymous_id: string;
  partner_display_name: string;
  conversation_type: string;
  status: string;
  expires_at?: string;
}

const AnonymousMessagingHub: React.FC<AnonymousMessagingHubProps> = ({
  currentAnonymousId,
  onClose,
  className = '',
  defaultView = 'conversations'
}) => {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<'conversations' | 'chat'>(defaultView);
  const [selectedConversation, setSelectedConversation] = useState<SelectedConversation | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleConversationSelect = (conversation: any) => {
    setSelectedConversation(conversation);
    if (isMobile) {
      setActiveView('chat');
    }
  };

  const handleBackToConversations = () => {
    setActiveView('conversations');
    if (isMobile) {
      setSelectedConversation(null);
    }
  };

  const handleMessageSent = (message: any) => {
    console.log('Message sent:', message);
    // Optional callback for message tracking
  };

  const isConversationExpiringSoon = () => {
    if (!selectedConversation?.expires_at) return false;
    const hoursLeft = (new Date(selectedConversation.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60);
    return hoursLeft <= 24;
  };

  const getConversationExpiryHours = () => {
    if (!selectedConversation?.expires_at) return 0;
    return Math.max(0, Math.ceil((new Date(selectedConversation.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60)));
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg">
              <Shield className="h-6 w-6 text-teal-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Anonymous Messaging
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Privacy-protected conversations
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* View Toggle for Desktop */}
            {!isMobile && (
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setActiveView('conversations')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'conversations'
                      ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  Conversations
                </button>
                <button
                  onClick={() => setActiveView('chat')}
                  disabled={!selectedConversation}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'chat' && selectedConversation
                      ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  Chat
                </button>
              </div>
            )}

            {onClose && (
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Back Button */}
        {isMobile && activeView === 'chat' && selectedConversation && (
          <div className="mt-4 flex items-center gap-2">
            <button
              onClick={handleBackToConversations}
              className="flex items-center gap-2 text-teal-600 hover:text-teal-700 transition-colors"
            >
              <Users className="h-4 w-4" />
              <span className="text-sm font-medium">Back to Conversations</span>
            </button>
          </div>
        )}

        {/* Conversation Expiry Warning */}
        {selectedConversation && isConversationExpiringSoon() && (
          <div className="mt-4">
            <MessageExpirationWarning
              hoursLeft={getConversationExpiryHours()}
              variant="banner"
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1">
        {/* Desktop Layout */}
        {!isMobile ? (
          <div className="grid grid-cols-5 h-[600px]">
            {/* Conversations Sidebar */}
            <div className={`col-span-2 border-r border-gray-200 dark:border-gray-700 ${
              activeView === 'conversations' ? '' : 'hidden lg:block'
            }`}>
              <ConversationList
                currentAnonymousId={currentAnonymousId}
                onConversationSelect={handleConversationSelect}
                selectedConversationId={selectedConversation?.id}
                className="h-full rounded-none border-none"
              />
            </div>

            {/* Chat Area */}
            <div className={`col-span-3 ${
              activeView === 'chat' && selectedConversation ? '' : 'hidden lg:flex lg:items-center lg:justify-center'
            }`}>
              {selectedConversation ? (
                <div className="h-full flex flex-col">
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {selectedConversation.partner_display_name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                          {selectedConversation.conversation_type.replace('_', ' ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          selectedConversation.status === 'active'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                        }`}>
                          {selectedConversation.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Chat Interface */}
                  <div className="flex-1">
                    <AnonymousChatInterface
                      sessionId={selectedConversation.anonymous_session_id}
                      currentAnonymousId={currentAnonymousId}
                      partnerAnonymousId={selectedConversation.partner_anonymous_id}
                      onMessageSent={handleMessageSent}
                      maxMessageLifespan={24}
                      allowedMessageTypes={['text']}
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Select a Conversation
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Choose a conversation from the list to start messaging
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Mobile Layout */
          <div className="h-[600px]">
            {activeView === 'conversations' ? (
              <ConversationList
                currentAnonymousId={currentAnonymousId}
                onConversationSelect={handleConversationSelect}
                selectedConversationId={selectedConversation?.id}
                className="h-full rounded-none border-none"
              />
            ) : selectedConversation ? (
              <AnonymousChatInterface
                sessionId={selectedConversation.anonymous_session_id}
                currentAnonymousId={currentAnonymousId}
                partnerAnonymousId={selectedConversation.partner_anonymous_id}
                onMessageSent={handleMessageSent}
                maxMessageLifespan={24}
                allowedMessageTypes={['text']}
              />
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center py-12">
                  <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No Conversation Selected
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Go back to select a conversation
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/20">
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span>End-to-end privacy protection</span>
          </div>
          <div className="text-xs">
            Messages auto-expire for security
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnonymousMessagingHub;