import React, { useState } from 'react';
import { Play, Code, Eye, EyeOff, MessageSquare } from 'lucide-react';
import AnonymousMessagingHub from './AnonymousMessagingHub';

/**
 * Demo component showcasing the Anonymous Messaging UI
 * This demonstrates the components in action and provides usage examples
 */
const AnonymousMessagingDemo: React.FC = () => {
  const [showDemo, setShowDemo] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  
  // Mock data for demonstration
  const mockAnonymousId = 'anon_user_demo_123';

  const usageExample = `
import { AnonymousChatInterface, ConversationList, AnonymousMessagingHub } from '../components/messaging';

// Basic Anonymous Chat Interface
<AnonymousChatInterface
  sessionId="session_abc123"
  currentAnonymousId="anon_user_456"
  partnerAnonymousId="anon_user_789"
  onMessageSent={(message) => console.log('Sent:', message)}
  maxMessageLifespan={24} // hours
  allowedMessageTypes={['text']}
/>

// Complete Messaging Hub with Conversation List
<AnonymousMessagingHub
  currentAnonymousId="anon_user_456"
  onClose={() => setShowMessaging(false)}
  defaultView="conversations"
/>

// Individual Components
<ConversationList
  currentAnonymousId="anon_user_456"
  onConversationSelect={(conv) => setActive(conv)}
/>

// Features:
// ✅ Real-time messaging with Supabase subscriptions
// ✅ Message delivery status indicators
// ✅ Typing indicators for anonymous users
// ✅ Auto-expiring messages for privacy
// ✅ Mobile-responsive design
// ✅ Dark mode support
// ✅ Anonymous identity protection
// ✅ Conversation management
// ✅ Message expiration warnings
`;

  return (
    <div className="p-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Anonymous Messaging Components Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Privacy-focused messaging system with auto-expiring messages and anonymous identity protection.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {[
            {
              icon: <MessageSquare className="h-6 w-6" />,
              title: "Anonymous Chat Interface",
              description: "Real-time messaging with anonymous identity protection"
            },
            {
              icon: <Eye className="h-6 w-6" />,
              title: "Message Delivery Status",
              description: "Visual indicators for sent, delivered, and read status"
            },
            {
              icon: <EyeOff className="h-6 w-6" />,
              title: "Typing Indicators",
              description: "Anonymous typing indicators without revealing identity"
            },
            {
              icon: <MessageSquare className="h-6 w-6" />,
              title: "Conversation List",
              description: "Organized list of anonymous contacts with filtering"
            },
            {
              icon: <MessageSquare className="h-6 w-6" />,
              title: "Expiration Warnings",
              description: "Visual warnings when messages are about to expire"
            },
            {
              icon: <MessageSquare className="h-6 w-6" />,
              title: "Mobile Responsive",
              description: "Optimized for both desktop and mobile experiences"
            }
          ].map((feature, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="text-teal-600 mb-4">{feature.icon}</div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Demo Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Interactive Demo
            </h2>
            <div className="flex items-center gap-2">
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('preview')}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    viewMode === 'preview'
                      ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Eye className="h-4 w-4 inline mr-1" />
                  Preview
                </button>
                <button
                  onClick={() => setViewMode('code')}
                  className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                    viewMode === 'code'
                      ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Code className="h-4 w-4 inline mr-1" />
                  Code
                </button>
              </div>
              <button
                onClick={() => setShowDemo(!showDemo)}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Play className="h-4 w-4" />
                {showDemo ? 'Hide Demo' : 'Show Demo'}
              </button>
            </div>
          </div>

          {viewMode === 'code' ? (
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
              <pre className="text-sm">
                <code>{usageExample}</code>
              </pre>
            </div>
          ) : showDemo ? (
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
              <AnonymousMessagingHub
                currentAnonymousId={mockAnonymousId}
                onClose={() => setShowDemo(false)}
                className="max-w-full"
              />
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              Click "Show Demo" to see the Anonymous Messaging components in action
            </div>
          )}
        </div>

        {/* Integration Notes */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4">
            Integration Notes
          </h3>
          <ul className="space-y-2 text-blue-800 dark:text-blue-200 text-sm">
            <li>• <strong>Database Migration:</strong> Run the anonymous_messaging_system.sql migration</li>
            <li>• <strong>Supabase Setup:</strong> Ensure real-time subscriptions are enabled</li>
            <li>• <strong>Authentication:</strong> Anonymous IDs should be generated securely</li>
            <li>• <strong>Privacy:</strong> Messages auto-expire for user privacy protection</li>
            <li>• <strong>Responsive:</strong> Components adapt to mobile and desktop layouts</li>
            <li>• <strong>Coordination:</strong> Uses hooks pattern for system coordination</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AnonymousMessagingDemo;