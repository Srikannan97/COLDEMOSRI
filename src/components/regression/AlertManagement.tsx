import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  MessageSquare,
  Calendar,
  TrendingDown,
  Eye,
  Edit,
  Send,
  Filter,
  Search,
  MoreHorizontal,
  Bell,
  Users,
  Activity
} from 'lucide-react';

interface AlertManagementProps {
  isCoach?: boolean;
  coachId?: string;
  className?: string;
}

interface RegressionAlert {
  id: string;
  coupleId: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  confidence: number;
  description: string;
  detectedAt: Date;
  riskFactors: Array<{
    type: string;
    description: string;
    severity: number;
    probability: number;
  }>;
  status: 'pending' | 'acknowledged' | 'in_progress' | 'escalated' | 'resolved';
  assignedCoachId?: string;
  assignedCoachName?: string;
  responseTime?: Date;
  resolutionTime?: Date;
  notes?: string[];
  interventions?: Array<{
    id: string;
    type: string;
    description: string;
    scheduledDate: Date;
    status: string;
  }>;
}

interface FilterOptions {
  severity: string;
  status: string;
  assignedCoach: string;
  dateRange: string;
}

export const AlertManagement: React.FC<AlertManagementProps> = ({
  isCoach = false,
  coachId,
  className
}) => {
  const [alerts, setAlerts] = useState<RegressionAlert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<RegressionAlert | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    severity: 'all',
    status: 'all',
    assignedCoach: 'all',
    dateRange: '7'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [filters, coachId]);

  const loadAlerts = async () => {
    try {
      // Simulate API call - replace with actual implementation
      const sampleAlerts: RegressionAlert[] = [
        {
          id: 'alert_001',
          coupleId: 'couple_123',
          severity: 'severe',
          confidence: 0.87,
          description: 'Significant decline in communication quality and trust levels detected',
          detectedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          riskFactors: [
            {
              type: 'communication',
              description: 'Communication quality declining rapidly',
              severity: 0.8,
              probability: 0.9
            },
            {
              type: 'trust_erosion',
              description: 'Trust levels showing downward trend',
              severity: 0.7,
              probability: 0.8
            }
          ],
          status: 'acknowledged',
          assignedCoachId: 'coach_001',
          assignedCoachName: 'Dr. Sarah Johnson',
          responseTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
          notes: ['Initial assessment completed', 'Emergency session scheduled'],
          interventions: [
            {
              id: 'int_001',
              type: 'emergency_session',
              description: 'Emergency coaching session within 4 hours',
              scheduledDate: new Date(Date.now() + 2 * 60 * 60 * 1000),
              status: 'scheduled'
            }
          ]
        },
        {
          id: 'alert_002',
          coupleId: 'couple_456',
          severity: 'moderate',
          confidence: 0.74,
          description: 'Declining intimacy levels and emotional connection patterns',
          detectedAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
          riskFactors: [
            {
              type: 'intimacy_withdrawal',
              description: 'Gradual reduction in intimacy metrics',
              severity: 0.6,
              probability: 0.75
            }
          ],
          status: 'in_progress',
          assignedCoachId: 'coach_002',
          assignedCoachName: 'Michael Chen',
          responseTime: new Date(Date.now() - 5 * 60 * 60 * 1000),
          notes: ['Couple contacted', 'Additional resources provided'],
          interventions: [
            {
              id: 'int_002',
              type: 'resource_deployment',
              description: 'Intimacy rebuilding resources deployed',
              scheduledDate: new Date(Date.now() - 1 * 60 * 60 * 1000),
              status: 'completed'
            }
          ]
        },
        {
          id: 'alert_003',
          coupleId: 'couple_789',
          severity: 'critical',
          confidence: 0.92,
          description: 'Multiple critical factors: trust breach, communication breakdown, commitment doubt',
          detectedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
          riskFactors: [
            {
              type: 'trust_erosion',
              description: 'Severe trust issues detected',
              severity: 0.95,
              probability: 0.9
            },
            {
              type: 'commitment_doubt',
              description: 'Commitment levels critically low',
              severity: 0.9,
              probability: 0.85
            }
          ],
          status: 'pending',
          notes: []
        }
      ];

      // Filter alerts based on current filters
      let filteredAlerts = sampleAlerts;

      if (isCoach && coachId) {
        filteredAlerts = filteredAlerts.filter(alert => 
          alert.assignedCoachId === coachId || !alert.assignedCoachId
        );
      }

      if (filters.severity !== 'all') {
        filteredAlerts = filteredAlerts.filter(alert => alert.severity === filters.severity);
      }

      if (filters.status !== 'all') {
        filteredAlerts = filteredAlerts.filter(alert => alert.status === filters.status);
      }

      setAlerts(filteredAlerts);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load alerts:', error);
      setLoading(false);
    }
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      // Simulate API call
      console.log(`Acknowledging alert ${alertId}`);
      
      setAlerts(prevAlerts =>
        prevAlerts.map(alert =>
          alert.id === alertId
            ? { ...alert, status: 'acknowledged', responseTime: new Date() }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const handleStartIntervention = async (alertId: string) => {
    try {
      console.log(`Starting intervention for alert ${alertId}`);
      
      setAlerts(prevAlerts =>
        prevAlerts.map(alert =>
          alert.id === alertId
            ? { ...alert, status: 'in_progress' }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to start intervention:', error);
    }
  };

  const handleResolveAlert = async (alertId: string) => {
    try {
      console.log(`Resolving alert ${alertId}`);
      
      setAlerts(prevAlerts =>
        prevAlerts.map(alert =>
          alert.id === alertId
            ? { ...alert, status: 'resolved', resolutionTime: new Date() }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const handleAddNote = async (alertId: string, note: string) => {
    try {
      console.log(`Adding note to alert ${alertId}: ${note}`);
      
      setAlerts(prevAlerts =>
        prevAlerts.map(alert =>
          alert.id === alertId
            ? { ...alert, notes: [...(alert.notes || []), `${new Date().toLocaleString()}: ${note}`] }
            : alert
        )
      );
      
      setNewNote('');
    } catch (error) {
      console.error('Failed to add note:', error);
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'severe': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'mild': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'acknowledged': return 'bg-yellow-100 text-yellow-800';
      case 'escalated': return 'bg-purple-100 text-purple-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="h-4 w-4" />;
      case 'in_progress': return <Activity className="h-4 w-4" />;
      case 'acknowledged': return <Eye className="h-4 w-4" />;
      case 'escalated': return <TrendingDown className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  };

  const filteredAlerts = alerts.filter(alert =>
    alert.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    alert.coupleId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (alert.assignedCoachName && alert.assignedCoachName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alert Management</h1>
          <p className="text-gray-600">Monitor and manage regression alerts</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="px-3 py-1">
            <Bell className="h-3 w-3 mr-1" />
            {filteredAlerts.filter(a => a.status === 'pending').length} Pending
          </Badge>
        </div>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={filters.severity} onValueChange={(value) => setFilters({...filters, severity: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="severe">Severe</SelectItem>
                <SelectItem value="moderate">Moderate</SelectItem>
                <SelectItem value="mild">Mild</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="acknowledged">Acknowledged</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="escalated">Escalated</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.dateRange} onValueChange={(value) => setFilters({...filters, dateRange: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Last 24 hours</SelectItem>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Alerts Found</h3>
              <p className="text-gray-500">
                {searchQuery || filters.severity !== 'all' || filters.status !== 'all'
                  ? 'No alerts match your current filters.'
                  : 'All relationships are within healthy parameters.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => (
            <Card key={alert.id} className={`border-l-4 ${getSeverityColor(alert.severity)}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                        {alert.severity.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className={getStatusColor(alert.status)}>
                        {getStatusIcon(alert.status)}
                        <span className="ml-1">{alert.status.replace('_', ' ').toUpperCase()}</span>
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {(alert.confidence * 100).toFixed(0)}% confidence
                      </span>
                    </div>

                    <h3 className="font-medium text-gray-900 mb-2">{alert.description}</h3>

                    <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                      <span>Couple: {alert.coupleId}</span>
                      <span>Detected: {formatTimeAgo(alert.detectedAt)}</span>
                      {alert.assignedCoachName && (
                        <span className="flex items-center">
                          <User className="h-3 w-3 mr-1" />
                          {alert.assignedCoachName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1 mb-3">
                      {alert.riskFactors.map((factor, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {factor.type.replace('_', ' ')} ({(factor.probability * 100).toFixed(0)}%)
                        </Badge>
                      ))}
                    </div>

                    {alert.interventions && alert.interventions.length > 0 && (
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Interventions: </span>
                        {alert.interventions.map((intervention, index) => (
                          <span key={intervention.id}>
                            {intervention.description}
                            {index < alert.interventions!.length - 1 && ', '}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col space-y-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" onClick={() => setSelectedAlert(alert)}>
                          <Eye className="h-4 w-4 mr-1" />
                          Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Alert Details</DialogTitle>
                          <DialogDescription>
                            {selectedAlert?.description}
                          </DialogDescription>
                        </DialogHeader>
                        {selectedAlert && (
                          <Tabs defaultValue="overview" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                              <TabsTrigger value="overview">Overview</TabsTrigger>
                              <TabsTrigger value="risk-factors">Risk Factors</TabsTrigger>
                              <TabsTrigger value="actions">Actions</TabsTrigger>
                            </TabsList>
                            
                            <TabsContent value="overview" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-medium text-gray-600">Couple ID</label>
                                  <p className="text-sm text-gray-900">{selectedAlert.coupleId}</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-gray-600">Severity</label>
                                  <Badge className={getSeverityColor(selectedAlert.severity)}>
                                    {selectedAlert.severity.toUpperCase()}
                                  </Badge>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-gray-600">Confidence</label>
                                  <p className="text-sm text-gray-900">{(selectedAlert.confidence * 100).toFixed(1)}%</p>
                                </div>
                                <div>
                                  <label className="text-sm font-medium text-gray-600">Status</label>
                                  <Badge className={getStatusColor(selectedAlert.status)}>
                                    {selectedAlert.status.replace('_', ' ').toUpperCase()}
                                  </Badge>
                                </div>
                              </div>
                              
                              {selectedAlert.notes && selectedAlert.notes.length > 0 && (
                                <div>
                                  <label className="text-sm font-medium text-gray-600">Notes</label>
                                  <div className="mt-1 space-y-1">
                                    {selectedAlert.notes.map((note, index) => (
                                      <p key={index} className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                                        {note}
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </TabsContent>

                            <TabsContent value="risk-factors" className="space-y-4">
                              {selectedAlert.riskFactors.map((factor, index) => (
                                <Card key={index}>
                                  <CardContent className="p-4">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <h4 className="font-medium text-gray-900">
                                          {factor.type.replace('_', ' ').toUpperCase()}
                                        </h4>
                                        <p className="text-sm text-gray-600 mt-1">{factor.description}</p>
                                      </div>
                                      <div className="text-right">
                                        <p className="text-sm font-medium text-gray-900">
                                          {(factor.probability * 100).toFixed(0)}% probability
                                        </p>
                                        <p className="text-sm text-gray-600">
                                          Severity: {(factor.severity * 100).toFixed(0)}%
                                        </p>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              ))}
                            </TabsContent>

                            <TabsContent value="actions" className="space-y-4">
                              <div className="space-y-4">
                                {isCoach && selectedAlert.status === 'pending' && (
                                  <Button 
                                    onClick={() => handleAcknowledgeAlert(selectedAlert.id)}
                                    className="w-full"
                                  >
                                    <Eye className="h-4 w-4 mr-2" />
                                    Acknowledge Alert
                                  </Button>
                                )}

                                {isCoach && selectedAlert.status === 'acknowledged' && (
                                  <Button 
                                    onClick={() => handleStartIntervention(selectedAlert.id)}
                                    className="w-full"
                                  >
                                    <Activity className="h-4 w-4 mr-2" />
                                    Start Intervention
                                  </Button>
                                )}

                                {isCoach && selectedAlert.status === 'in_progress' && (
                                  <Button 
                                    onClick={() => handleResolveAlert(selectedAlert.id)}
                                    className="w-full"
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Mark as Resolved
                                  </Button>
                                )}

                                <div className="space-y-2">
                                  <label className="text-sm font-medium text-gray-600">Add Note</label>
                                  <Textarea
                                    placeholder="Add a note about this alert..."
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    rows={3}
                                  />
                                  <Button 
                                    onClick={() => handleAddNote(selectedAlert.id, newNote)}
                                    disabled={!newNote.trim()}
                                    size="sm"
                                  >
                                    <Send className="h-4 w-4 mr-2" />
                                    Add Note
                                  </Button>
                                </div>

                                <Button variant="outline" className="w-full">
                                  <Calendar className="h-4 w-4 mr-2" />
                                  Schedule Follow-up
                                </Button>
                              </div>
                            </TabsContent>
                          </Tabs>
                        )}
                      </DialogContent>
                    </Dialog>

                    {isCoach && alert.status === 'pending' && (
                      <Button 
                        size="sm" 
                        onClick={() => handleAcknowledgeAlert(alert.id)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Acknowledge
                      </Button>
                    )}

                    {isCoach && alert.status === 'acknowledged' && (
                      <Button 
                        size="sm" 
                        onClick={() => handleStartIntervention(alert.id)}
                      >
                        <Activity className="h-4 w-4 mr-1" />
                        Start
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};