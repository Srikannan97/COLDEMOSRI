import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Brain, 
  MessageSquare, 
  TrendingUp, 
  Lightbulb, 
  Target, 
  Clock,
  User,
  Heart,
  CheckCircle,
  AlertCircle,
  Star,
  Play,
  Pause
} from 'lucide-react';
import { supabase } from '@/lib/database';
import { useAuth } from '@/contexts/AuthContext';
import { AICoachingSession } from './AICoachingSession';
import { InterventionLibrary } from './InterventionLibrary';

interface CoachingSession {
  id: string;
  client_id?: string;
  session_type: string;
  session_context: any;
  ai_suggestions: any[];
  interventions_used: any[];
  effectiveness_ratings: any;
  coach_feedback: string;
  client_outcomes: any;
  session_notes: string;
  duration_minutes?: number;
  session_date: string;
}

interface AIInsight {
  type: 'suggestion' | 'warning' | 'opportunity' | 'pattern';
  title: string;
  description: string;
  confidence: number;
  source: string;
  actionable: boolean;
}

const CoachingAssistance: React.FC = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<CoachingSession[]>([]);
  const [activeSession, setActiveSession] = useState<CoachingSession | null>(null);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [sessionContext, setSessionContext] = useState('');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCoachingSessions();
      generateAIInsights();
    }
  }, [user]);

  const fetchCoachingSessions = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('ai_coaching_sessions')
        .select('*')
        .eq('coach_id', user.id)
        .order('session_date', { ascending: false })
        .limit(10);

      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error fetching coaching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAIInsights = () => {
    // Simulated AI insights - in production, this would come from AI analysis
    const insights: AIInsight[] = [
      {
        type: 'suggestion',
        title: 'Consider Gottman Method',
        description: 'Based on communication patterns observed, the Gottman Method\'s "Four Horsemen" framework could be beneficial for this couple.',
        confidence: 0.85,
        source: 'Pattern Analysis',
        actionable: true
      },
      {
        type: 'opportunity',
        title: 'Spiritual Practice Integration',
        description: 'Client\'s spiritual background suggests opportunities for meditation-based interventions.',
        confidence: 0.92,
        source: 'Cultural Assessment',
        actionable: true
      },
      {
        type: 'pattern',
        title: 'Communication Improvement',
        description: 'Your clients show 23% better outcomes when using active listening techniques.',
        confidence: 0.76,
        source: 'Historical Data',
        actionable: false
      },
      {
        type: 'warning',
        title: 'Escalation Risk',
        description: 'Current interaction patterns suggest potential for conflict escalation. Consider de-escalation techniques.',
        confidence: 0.68,
        source: 'Risk Assessment',
        actionable: true
      }
    ];

    setAiInsights(insights);
  };

  const startNewSession = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('ai_coaching_sessions')
        .insert({
          coach_id: user.id,
          session_type: 'individual', // Default, can be changed
          session_context: { initialContext: sessionContext },
          ai_suggestions: [],
          interventions_used: [],
          effectiveness_ratings: {},
          session_date: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      
      setActiveSession(data);
      setIsSessionActive(true);
      await fetchCoachingSessions();
    } catch (error) {
      console.error('Error starting session:', error);
    }
  };

  const endSession = async () => {
    if (!activeSession) return;

    try {
      const endTime = new Date();
      const startTime = new Date(activeSession.session_date);
      const duration = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));

      const { error } = await supabase
        .from('ai_coaching_sessions')
        .update({
          duration_minutes: duration,
          session_notes: sessionContext
        })
        .eq('id', activeSession.id);

      if (error) throw error;

      setIsSessionActive(false);
      setActiveSession(null);
      setSessionContext('');
      await fetchCoachingSessions();
    } catch (error) {
      console.error('Error ending session:', error);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'suggestion': return <Lightbulb className="w-5 h-5 text-yellow-500" />;
      case 'warning': return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'opportunity': return <Target className="w-5 h-5 text-green-500" />;
      case 'pattern': return <TrendingUp className="w-5 h-5 text-blue-500" />;
      default: return <Brain className="w-5 h-5 text-gray-500" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'suggestion': return 'bg-yellow-50 border-yellow-200';
      case 'warning': return 'bg-red-50 border-red-200';
      case 'opportunity': return 'bg-green-50 border-green-200';
      case 'pattern': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI-Enhanced Coaching</h2>
          <p className="text-gray-600 mt-1">Real-time coaching assistance and insights</p>
        </div>
        <div className="flex gap-2">
          {!isSessionActive ? (
            <Button onClick={startNewSession} className="bg-blue-600 hover:bg-blue-700">
              <Play className="w-4 h-4 mr-2" />
              Start Session
            </Button>
          ) : (
            <Button onClick={endSession} variant="outline" className="border-red-300 text-red-600">
              <Pause className="w-4 h-4 mr-2" />
              End Session
            </Button>
          )}
        </div>
      </div>

      {/* Active Session Panel */}
      {isSessionActive && activeSession && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-blue-800">
              <Brain className="w-5 h-5" />
              <span>Active Session</span>
              <Badge className="bg-blue-600 text-white">Live</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Describe the current session context, client concerns, or observations..."
              value={sessionContext}
              onChange={(e) => setSessionContext(e.target.value)}
              rows={4}
              className="bg-white"
            />
            <div className="flex justify-between text-sm text-blue-600">
              <span>Session started: {new Date(activeSession.session_date).toLocaleTimeString()}</span>
              <span>Duration: {Math.round((new Date().getTime() - new Date(activeSession.session_date).getTime()) / (1000 * 60))} min</span>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="insights" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="interventions">Interventions</TabsTrigger>
          <TabsTrigger value="sessions">Session History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {aiInsights.map((insight, index) => (
              <Card key={index} className={`border-2 ${getInsightColor(insight.type)}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {getInsightIcon(insight.type)}
                      <CardTitle className="text-lg">{insight.title}</CardTitle>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {Math.round(insight.confidence * 100)}% confident
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-gray-700">{insight.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Source: {insight.source}</span>
                    {insight.actionable && (
                      <Button size="sm" variant="outline">
                        Apply Suggestion
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="interventions">
          <InterventionLibrary />
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          {sessions.length > 0 ? (
            <div className="space-y-4">
              {sessions.map((session) => (
                <Card key={session.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Badge className="bg-gray-100 text-gray-800">
                            {session.session_type}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {new Date(session.session_date).toLocaleDateString()}
                          </span>
                          {session.duration_minutes && (
                            <span className="text-sm text-gray-600">
                              {session.duration_minutes} min
                            </span>
                          )}
                        </div>
                        <p className="text-gray-700 line-clamp-2">
                          {session.session_notes || 'No session notes available'}
                        </p>
                        <div className="flex space-x-4 text-sm text-gray-600">
                          <span>Interventions: {session.interventions_used?.length || 0}</span>
                          <span>AI Suggestions: {session.ai_suggestions?.length || 0}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Brain className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Sessions Yet</h3>
                <p className="text-gray-600">Start your first AI-assisted coaching session to see insights and recommendations.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{sessions.length}</p>
                    <p className="text-sm text-gray-600">Total Sessions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">78%</p>
                    <p className="text-sm text-gray-600">Improvement Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Lightbulb className="w-8 h-8 text-yellow-600" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">145</p>
                    <p className="text-sm text-gray-600">AI Suggestions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Star className="w-8 h-8 text-purple-600" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">4.8</p>
                    <p className="text-sm text-gray-600">Avg. Effectiveness</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Effectiveness Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Intervention Effectiveness Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center text-gray-500">
                  <TrendingUp className="w-12 h-12 mx-auto mb-2" />
                  <p>Chart visualization would go here</p>
                  <p className="text-sm">Integration with charting library needed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { CoachingAssistance };