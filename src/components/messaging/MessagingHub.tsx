import React, { useState, useEffect, useCallback } from 'react';
import { 
  MessageCircle, 
  Users, 
  AlertTriangle, 
  Settings,
  Search,
  Plus,
  Archive,
  Filter,
  Bell,
  Shield,
  Heart,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Alert, AlertDescription } from '../ui/alert';
import { ConversationList } from './ConversationList';
import { MessageInterface } from './MessageInterface';
import { EmergencyAlert } from './EmergencyAlert';
import { CoachAssignmentPanel } from './CoachAssignmentPanel';
import { MessagingSettings } from './MessagingSettings';
import type { 
  UserActiveConversation, 
  ConversationContext,
  CrisisEscalation,
  UserPresence 
} from '../../types/messaging';
import { 
  getUserConversations,
  getActiveCrisisEscalations,
  createConversation,
  subscribeToConversationMessages,
  subscribeToCrisisEscalations,
  subscribeToUserPresence,
  updateUserPresence
} from '../../lib/messaging';
import { useAuth } from '../../hooks/useAuth';

interface MessagingHubProps {
  initialContext?: ConversationContext;
  coupleId?: string;
  partnerId?: string;
  coachId?: string;
}

export const MessagingHub: React.FC<MessagingHubProps> = ({
  initialContext = 'couple_private',
  coupleId,
  partnerId,
  coachId
}) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<UserActiveConversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<UserActiveConversation | null>(null);
  const [activeTab, setActiveTab] = useState('conversations');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterContext, setFilterContext] = useState<ConversationContext | 'all'>('all');
  const [crisisAlerts, setCrisisAlerts] = useState<CrisisEscalation[]>([]);
  const [userPresence, setUserPresence] = useState<Record<string, UserPresence>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Load user conversations
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getUserConversations();
      setConversations(data);
      
      // Auto-select first conversation if none selected
      if (!selectedConversation && data.length > 0) {
        setSelectedConversation(data[0]);
      }
    } catch (err) {
      console.error('Error loading conversations:', err);
      setError('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, [selectedConversation]);

  // Load crisis alerts
  const loadCrisisAlerts = useCallback(async () => {
    try {
      const alerts = await getActiveCrisisEscalations();
      setCrisisAlerts(alerts);
    } catch (err) {
      console.error('Error loading crisis alerts:', err);
    }
  }, []);

  // Initialize presence tracking
  useEffect(() => {
    if (user) {
      updateUserPresence('online', {
        type: 'web',
        sessionId: `session-${Date.now()}`
      });

      // Set offline on page unload
      const handleBeforeUnload = () => {
        updateUserPresence('offline');
      };

      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [user]);

  // Setup real-time subscriptions
  useEffect(() => {
    if (!user) return;

    // Subscribe to crisis escalations
    const crisisSubscription = subscribeToCrisisEscalations((payload) => {
      if (payload.eventType === 'INSERT') {
        setCrisisAlerts(prev => [payload.new, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setCrisisAlerts(prev => 
          prev.map(alert => 
            alert.id === payload.new.id ? payload.new : alert
          )
        );
      }
    });

    // Subscribe to user presence for conversation participants
    const participantIds = conversations.flatMap(conv => 
      conv.participants.map(p => p.user_id)
    );
    
    let presenceSubscription = null;
    if (participantIds.length > 0) {
      presenceSubscription = subscribeToUserPresence(participantIds, (payload) => {
        setUserPresence(prev => ({
          ...prev,
          [payload.new.user_id]: payload.new
        }));
      });
    }

    return () => {
      crisisSubscription.unsubscribe();
      presenceSubscription?.unsubscribe();
    };
  }, [user, conversations]);

  // Load data on mount
  useEffect(() => {
    loadConversations();
    loadCrisisAlerts();
  }, [loadConversations, loadCrisisAlerts]);

  // Filter conversations based on search and context
  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = searchTerm === '' || 
      conv.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.last_message_content?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesContext = filterContext === 'all' || conv.context === filterContext;
    
    return matchesSearch && matchesContext;
  });

  // Get conversation context options for filtering
  const contextOptions: Array<{ value: ConversationContext | 'all'; label: string }> = [
    { value: 'all', label: 'All Conversations' },
    { value: 'couple_private', label: 'Private with Partner' },
    { value: 'coach_individual', label: 'Individual Coaching' },
    { value: 'coach_couple', label: 'Couple Coaching' },
    { value: 'emergency', label: 'Emergency Support' },
    { value: 'support_group', label: 'Support Groups' }
  ];

  const handleCreateConversation = async (
    context: ConversationContext,
    participantIds: string[],
    title?: string
  ) => {
    try {
      const participants = participantIds.map(id => ({
        user_id: id,
        role: id === coachId ? 'coach' : 'partner' as const
      }));

      await createConversation({
        title: title || getDefaultConversationTitle(context),
        context,
        participants
      });

      // Reload conversations
      await loadConversations();
      setShowCreateDialog(false);
    } catch (err) {
      console.error('Error creating conversation:', err);
      setError('Failed to create conversation');
    }
  };

  const getDefaultConversationTitle = (context: ConversationContext): string => {
    const titles: Record<ConversationContext, string> = {
      couple_private: 'Private Conversation',
      coach_individual: 'Individual Coaching',
      coach_couple: 'Couple Coaching',
      emergency: 'Emergency Support',
      group_therapy: 'Group Therapy',
      support_group: 'Support Group',
      anonymous: 'Anonymous Chat'
    };
    return titles[context];
  };

  const getUnreadCount = () => {
    return conversations.reduce((total, conv) => total + conv.user_unread_count, 0);
  };

  const getCrisisCount = () => {
    return crisisAlerts.length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="w-8 h-8 text-purple-600" />
            HeartConnect Messaging
          </h1>
          <p className="text-gray-600 mt-1">
            Secure three-way communication hub for couples and coaches
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Crisis Alert Indicator */}
          {getCrisisCount() > 0 && (
            <Button
              variant="destructive"
              size="sm"
              className="animate-pulse"
              onClick={() => setActiveTab('crisis')}
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              {getCrisisCount()} Crisis Alert{getCrisisCount() !== 1 ? 's' : ''}
            </Button>
          )}

          {/* Notification Bell */}
          <div className="relative">
            <Button variant="outline" size="sm">
              <Bell className="w-4 h-4" />
              {getUnreadCount() > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                  {getUnreadCount()}
                </Badge>
              )}
            </Button>
          </div>

          {/* Settings */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettings(true)}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
          <Button 
            variant="outline" 
            size="sm" 
            className="ml-auto"
            onClick={() => setError(null)}
          >
            Dismiss
          </Button>
        </Alert>
      )}

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="conversations" className="relative">
            <MessageCircle className="w-4 h-4 mr-2" />
            Conversations
            {getUnreadCount() > 0 && (
              <Badge className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                {getUnreadCount()}
              </Badge>
            )}
          </TabsTrigger>
          
          <TabsTrigger value="crisis" className="relative">
            <AlertTriangle className="w-4 h-4 mr-2" />
            Crisis Management
            {getCrisisCount() > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                {getCrisisCount()}
              </Badge>
            )}
          </TabsTrigger>
          
          <TabsTrigger value="coaching">
            <Users className="w-4 h-4 mr-2" />
            Coach Assignment
          </TabsTrigger>
          
          <TabsTrigger value="analytics">
            <Zap className="w-4 h-4 mr-2" />
            Analytics
          </TabsTrigger>
          
          <TabsTrigger value="privacy">
            <Shield className="w-4 h-4 mr-2" />
            Privacy & Security
          </TabsTrigger>
        </TabsList>

        {/* Conversations Tab */}
        <TabsContent value="conversations" className="space-y-6">
          <div className="grid grid-cols-12 gap-6 h-[600px]">
            {/* Conversation List Panel */}
            <div className="col-span-4 space-y-4">
              {/* Search and Filters */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <div className="flex gap-2">
                  <select
                    value={filterContext}
                    onChange={(e) => setFilterContext(e.target.value as ConversationContext | 'all')}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    {contextOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCreateDialog(true)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Conversation List */}
              <ConversationList
                conversations={filteredConversations}
                selectedConversation={selectedConversation}
                userPresence={userPresence}
                onSelectConversation={setSelectedConversation}
                onRefresh={loadConversations}
              />
            </div>

            {/* Message Interface Panel */}
            <div className="col-span-8">
              {selectedConversation ? (
                <MessageInterface
                  conversation={selectedConversation}
                  userPresence={userPresence}
                  onConversationUpdate={loadConversations}
                />
              ) : (
                <Card className="h-full flex items-center justify-center">
                  <CardContent className="text-center">
                    <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Select a Conversation
                    </h3>
                    <p className="text-gray-600">
                      Choose a conversation from the list to start messaging
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Crisis Management Tab */}
        <TabsContent value="crisis">
          <EmergencyAlert
            crisisEscalations={crisisAlerts}
            onEscalationUpdate={loadCrisisAlerts}
          />
        </TabsContent>

        {/* Coach Assignment Tab */}
        <TabsContent value="coaching">
          <CoachAssignmentPanel
            conversations={conversations}
            onAssignmentUpdate={loadConversations}
          />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Messaging Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <p className="text-gray-600">
                  Communication insights and analytics coming soon...
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy & Security Tab */}
        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Privacy & Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">End-to-End Encryption</h4>
                    <p className="text-sm text-gray-600">
                      All messages are encrypted in transit and at rest
                    </p>
                  </div>
                  <Badge variant="outline" className="text-green-600">
                    Enabled
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">Crisis Detection</h4>
                    <p className="text-sm text-gray-600">
                      AI-powered monitoring for safety and wellbeing
                    </p>
                  </div>
                  <Badge variant="outline" className="text-green-600">
                    Active
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">Coach Access Controls</h4>
                    <p className="text-sm text-gray-600">
                      Granular permissions for therapeutic oversight
                    </p>
                  </div>
                  <Badge variant="outline" className="text-blue-600">
                    Configured
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Settings Modal */}
      {showSettings && (
        <MessagingSettings
          onClose={() => setShowSettings(false)}
          onSettingsUpdate={loadConversations}
        />
      )}

      {/* Create Conversation Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create New Conversation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Conversation Type
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                  <option value="couple_private">Private with Partner</option>
                  <option value="coach_individual">Individual Coaching</option>
                  <option value="coach_couple">Couple Coaching</option>
                  <option value="support_group">Support Group</option>
                </select>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowCreateDialog(false)}
                >
                  Cancel
                </Button>
                <Button className="flex-1">
                  Create
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};