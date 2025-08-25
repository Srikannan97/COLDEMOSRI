import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Users, 
  Plus, 
  MessageCircle, 
  Calendar, 
  FileText, 
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Target,
  Lightbulb,
  Share2,
  Video,
  Send,
  Paperclip,
  Star,
  Award,
  TrendingUp
} from 'lucide-react';
import { 
  createCollaborationSession, 
  getUserCollaborations 
} from '../../lib/marketplace/marketplace-database';
import type { CollaborationSession, CollaborationParticipant } from '../../types/database';

export const CollaborationHub: React.FC = () => {
  const [collaborations, setCollaborations] = useState<CollaborationSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedCollaboration, setSelectedCollaboration] = useState<CollaborationSession | null>(null);
  
  // Create collaboration form
  const [collaborationForm, setCollaborationForm] = useState({
    title: '',
    description: '',
    type: 'co_creation' as const,
    deliverables: [''],
    timeline: [
      {
        phase: '',
        description: '',
        start_date: '',
        end_date: '',
        deliverables: [''],
        responsible_participants: [''],
        status: 'not_started' as const
      }
    ],
    meeting_schedule: {
      frequency: 'weekly',
      time: '',
      timezone: 'UTC',
      platform: 'zoom'
    }
  });

  // Chat state for active collaboration
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    loadCollaborations();
  }, []);

  const loadCollaborations = async () => {
    try {
      setLoading(true);
      const collaborationsData = await getUserCollaborations('current-user-id');
      setCollaborations(collaborationsData);
    } catch (error) {
      console.error('Error loading collaborations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCollaboration = async () => {
    try {
      const collaborationData: Partial<CollaborationSession> = {
        title: collaborationForm.title,
        description: collaborationForm.description,
        type: collaborationForm.type,
        organizer_id: 'current-user-id',
        deliverables: collaborationForm.deliverables.filter(d => d.trim()),
        timeline: collaborationForm.timeline,
        communication_channels: {
          chat: true,
          video: true,
          documents: true
        },
        shared_resources: [],
        meeting_schedule: collaborationForm.meeting_schedule,
        progress_updates: []
      };

      await createCollaborationSession(collaborationData);
      setShowCreateForm(false);
      setCollaborationForm({
        title: '',
        description: '',
        type: 'co_creation',
        deliverables: [''],
        timeline: [{
          phase: '',
          description: '',
          start_date: '',
          end_date: '',
          deliverables: [''],
          responsible_participants: [''],
          status: 'not_started'
        }],
        meeting_schedule: {
          frequency: 'weekly',
          time: '',
          timezone: 'UTC',
          platform: 'zoom'
        }
      });
      
      await loadCollaborations();
      alert('Collaboration created successfully!');
    } catch (error) {
      console.error('Error creating collaboration:', error);
      alert('Error creating collaboration. Please try again.');
    }
  };

  const getCollaborationTypeIcon = (type: string) => {
    switch (type) {
      case 'co_creation': return <Lightbulb className="h-4 w-4 text-yellow-500" />;
      case 'peer_review': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'expert_consultation': return <Award className="h-4 w-4 text-purple-500" />;
      case 'research_collaboration': return <Target className="h-4 w-4 text-blue-500" />;
      default: return <Users className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const addDeliverable = () => {
    setCollaborationForm(prev => ({
      ...prev,
      deliverables: [...prev.deliverables, '']
    }));
  };

  const updateDeliverable = (index: number, value: string) => {
    setCollaborationForm(prev => ({
      ...prev,
      deliverables: prev.deliverables.map((d, i) => i === index ? value : d)
    }));
  };

  const sendMessage = () => {
    if (chatMessage.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        author: 'current-user',
        content: chatMessage,
        timestamp: new Date().toISOString(),
        type: 'text'
      };
      setMessages(prev => [...prev, newMessage]);
      setChatMessage('');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Collaboration Hub</h1>
            <p className="text-gray-600">
              Connect with peers, create resources together, and share expertise
            </p>
          </div>
          
          <Button 
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Start Collaboration
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Collaborations</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {collaborations.filter(c => c.status === 'active').length}
                  </p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed Projects</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {collaborations.filter(c => c.status === 'completed').length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Participants</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {collaborations.reduce((sum, c) => sum + c.participants.length, 0)}
                  </p>
                </div>
                <User className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Resources Created</p>
                  <p className="text-2xl font-bold text-gray-900">12</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {selectedCollaboration ? (
          /* Active Collaboration View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Collaboration Area */}
            <div className="lg:col-span-2">
              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedCollaboration(null)}
                      >
                        ← Back
                      </Button>
                      {getCollaborationTypeIcon(selectedCollaboration.type)}
                      <div>
                        <CardTitle>{selectedCollaboration.title}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                          {selectedCollaboration.description}
                        </p>
                      </div>
                    </div>
                    
                    <span className={`px-2 py-1 text-xs rounded-md ${getStatusColor(selectedCollaboration.status)}`}>
                      {selectedCollaboration.status}
                    </span>
                  </div>
                </CardHeader>
              </Card>

              <Tabs defaultValue="chat" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="chat">Chat</TabsTrigger>
                  <TabsTrigger value="tasks">Tasks</TabsTrigger>
                  <TabsTrigger value="files">Files</TabsTrigger>
                  <TabsTrigger value="meetings">Meetings</TabsTrigger>
                </TabsList>

                {/* Chat Tab */}
                <TabsContent value="chat" className="mt-4">
                  <Card>
                    <CardContent className="p-4">
                      {/* Chat Messages */}
                      <div className="h-96 overflow-y-auto mb-4 space-y-3">
                        {messages.length === 0 ? (
                          <div className="text-center text-gray-500 mt-20">
                            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                            <p>No messages yet. Start the conversation!</p>
                          </div>
                        ) : (
                          messages.map((message) => (
                            <div key={message.id} className="flex items-start gap-3">
                              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                <User className="h-4 w-4 text-white" />
                              </div>
                              <div className="flex-1">
                                <div className="bg-gray-100 rounded-lg px-3 py-2">
                                  <p className="text-sm">{message.content}</p>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Message Input */}
                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          placeholder="Type your message..."
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                          className="flex-1"
                        />
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-gray-500"
                        >
                          <Paperclip className="h-4 w-4" />
                        </Button>
                        <Button onClick={sendMessage} className="bg-blue-600 hover:bg-blue-700">
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Tasks Tab */}
                <TabsContent value="tasks" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Project Timeline</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {selectedCollaboration.timeline.map((phase, index) => (
                          <div key={index} className="border-l-4 border-blue-500 pl-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-gray-900">
                                {phase.phase || `Phase ${index + 1}`}
                              </h4>
                              <span className={`px-2 py-1 text-xs rounded-md ${getStatusColor(phase.status)}`}>
                                {phase.status.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">
                              {phase.description}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span>{phase.start_date} - {phase.end_date}</span>
                              <span>{phase.deliverables.length} deliverables</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Files Tab */}
                <TabsContent value="files" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Shared Files</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8">
                        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">No files shared yet</p>
                        <Button className="mt-4 bg-blue-600 hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Upload File
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Meetings Tab */}
                <TabsContent value="meetings" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Scheduled Meetings</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Calendar className="h-5 w-5 text-blue-600" />
                            <div>
                              <p className="font-medium">Weekly Check-in</p>
                              <p className="text-sm text-gray-600">Every Monday at 10:00 AM UTC</p>
                            </div>
                          </div>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <Video className="h-4 w-4 mr-2" />
                            Join Meeting
                          </Button>
                        </div>

                        <Button className="w-full bg-green-600 hover:bg-green-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Schedule New Meeting
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Participants */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Participants ({selectedCollaboration.participants.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedCollaboration.participants.map((participant, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">Participant {index + 1}</p>
                          <p className="text-xs text-gray-600 capitalize">{participant.role}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-md ${
                          participant.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {participant.status}
                        </span>
                      </div>
                    ))}
                    
                    <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Invite Participant
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Deliverables */}
              <Card>
                <CardHeader>
                  <CardTitle>Deliverables</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {selectedCollaboration.deliverables.map((deliverable, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{deliverable}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Progress Updates */}
              <Card>
                <CardHeader>
                  <CardTitle>Progress Updates</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedCollaboration.progress_updates.length === 0 ? (
                      <p className="text-sm text-gray-600">No updates yet</p>
                    ) : (
                      selectedCollaboration.progress_updates.map((update, index) => (
                        <div key={index} className="border-l-2 border-blue-500 pl-3">
                          <p className="text-sm font-medium">{update.content}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(update.update_date).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    )}
                    
                    <Button size="sm" className="w-full bg-green-600 hover:bg-green-700">
                      Add Update
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          /* Collaborations List */
          <Tabs defaultValue="active" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="planning">Planning</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {collaborations.filter(c => c.status === 'active').map((collaboration) => (
                  <Card key={collaboration.id} className="group hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2">
                          {getCollaborationTypeIcon(collaboration.type)}
                          <span className="text-sm text-gray-600 capitalize">
                            {collaboration.type.replace('_', ' ')}
                          </span>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-md ${getStatusColor(collaboration.status)}`}>
                          {collaboration.status}
                        </span>
                      </div>

                      <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {collaboration.title}
                      </h3>

                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {collaboration.description}
                      </p>

                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {collaboration.participants.length}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {collaboration.timeline.length} phases
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Progress</span>
                          <span className="text-gray-900">65%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: '65%' }}></div>
                        </div>
                      </div>

                      <Button 
                        onClick={() => setSelectedCollaboration(collaboration)}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                      >
                        Open Collaboration
                      </Button>
                    </CardContent>
                  </Card>
                ))}

                {collaborations.filter(c => c.status === 'active').length === 0 && (
                  <Card className="col-span-full">
                    <CardContent className="p-8 text-center">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No active collaborations</h3>
                      <p className="text-gray-600">
                        Start a new collaboration to work with peers on exciting projects.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="opportunities" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {/* Sample collaboration opportunities */}
                {[
                  {
                    title: "Advanced Couples Communication Framework",
                    description: "Looking for experienced coaches to co-create a comprehensive framework for advanced communication techniques.",
                    type: "co_creation",
                    organizer: "Dr. Sarah Johnson",
                    participants: 3,
                    timeline: "6 weeks"
                  },
                  {
                    title: "Cultural Adaptation Research Study",
                    description: "Research collaboration to study effectiveness of coaching methods across different cultural contexts.",
                    type: "research_collaboration",
                    organizer: "Research Institute",
                    participants: 8,
                    timeline: "12 weeks"
                  },
                  {
                    title: "Digital Tools Assessment Review",
                    description: "Peer review of digital relationship assessment tools for accuracy and cultural sensitivity.",
                    type: "peer_review",
                    organizer: "Tech Team",
                    participants: 5,
                    timeline: "3 weeks"
                  }
                ].map((opportunity, index) => (
                  <Card key={index} className="group hover:shadow-lg transition-shadow duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2">
                          {getCollaborationTypeIcon(opportunity.type)}
                          <span className="text-sm text-gray-600 capitalize">
                            {opportunity.type.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="px-2 py-1 text-xs rounded-md bg-green-100 text-green-800">
                          Open
                        </span>
                      </div>

                      <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {opportunity.title}
                      </h3>

                      <p className="text-sm text-gray-600 mb-4">
                        {opportunity.description}
                      </p>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Organizer:</span>
                          <span className="font-medium">{opportunity.organizer}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Participants:</span>
                          <span>{opportunity.participants} needed</span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Timeline:</span>
                          <span>{opportunity.timeline}</span>
                        </div>
                      </div>

                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        Express Interest
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Create Collaboration Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Start New Collaboration</h2>
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowCreateForm(false)}
                  >
                    ×
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title
                    </label>
                    <Input
                      type="text"
                      placeholder="Enter collaboration title..."
                      value={collaborationForm.title}
                      onChange={(e) => setCollaborationForm(prev => ({ 
                        ...prev, 
                        title: e.target.value 
                      }))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Describe the collaboration goals and expectations..."
                      value={collaborationForm.description}
                      onChange={(e) => setCollaborationForm(prev => ({ 
                        ...prev, 
                        description: e.target.value 
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Collaboration Type
                    </label>
                    <Select 
                      value={collaborationForm.type} 
                      onValueChange={(value: any) => setCollaborationForm(prev => ({ 
                        ...prev, 
                        type: value 
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="co_creation">Co-Creation</SelectItem>
                        <SelectItem value="peer_review">Peer Review</SelectItem>
                        <SelectItem value="expert_consultation">Expert Consultation</SelectItem>
                        <SelectItem value="research_collaboration">Research Collaboration</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Deliverables
                    </label>
                    {collaborationForm.deliverables.map((deliverable, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <Input
                          type="text"
                          placeholder="Add a deliverable..."
                          value={deliverable}
                          onChange={(e) => updateDeliverable(index, e.target.value)}
                          className="flex-1"
                        />
                        {index > 0 && (
                          <Button
                            type="button"
                            onClick={() => setCollaborationForm(prev => ({
                              ...prev,
                              deliverables: prev.deliverables.filter((_, i) => i !== index)
                            }))}
                            className="bg-red-600 hover:bg-red-700"
                            size="sm"
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button
                      type="button"
                      onClick={addDeliverable}
                      className="bg-blue-600 hover:bg-blue-700 w-full"
                      size="sm"
                    >
                      Add Deliverable
                    </Button>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button 
                      variant="ghost" 
                      onClick={() => setShowCreateForm(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateCollaboration}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Create Collaboration
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};