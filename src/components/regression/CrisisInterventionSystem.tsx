import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Progress } from '../ui/progress';
import {
  AlertTriangle,
  Phone,
  MessageCircle,
  Calendar,
  Clock,
  Shield,
  Heart,
  Users,
  Zap,
  CheckCircle,
  XCircle,
  Activity,
  Bell,
  Target,
  Headphones,
  Video
} from 'lucide-react';

interface CrisisInterventionSystemProps {
  alertId: string;
  coupleId: string;
  severity: 'severe' | 'critical';
  riskFactors: string[];
  className?: string;
}

interface EmergencyContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  specialty: string[];
  availability: 'available' | 'busy' | 'unavailable';
  responseTime: number; // minutes
}

interface EmergencyProtocol {
  id: string;
  name: string;
  description: string;
  severity: 'severe' | 'critical';
  steps: EmergencyStep[];
  timeline: number; // minutes
  priority: number;
}

interface EmergencyStep {
  id: string;
  description: string;
  action: string;
  timeframe: number; // minutes
  completed: boolean;
  assignedTo?: string;
  notes?: string;
  completedAt?: Date;
}

interface CrisisSession {
  id: string;
  type: 'phone' | 'video' | 'emergency_visit';
  scheduledAt: Date;
  duration: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  facilitator: string;
  participants: string[];
  notes?: string;
}

export const CrisisInterventionSystem: React.FC<CrisisInterventionSystemProps> = ({
  alertId,
  coupleId,
  severity,
  riskFactors,
  className
}) => {
  const [isActivated, setIsActivated] = useState(false);
  const [activeProtocol, setActiveProtocol] = useState<EmergencyProtocol | null>(null);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [selectedContact, setSelectedContact] = useState<EmergencyContact | null>(null);
  const [crisisSessions, setCrisisSessions] = useState<CrisisSession[]>([]);
  const [emergencyNotes, setEmergencyNotes] = useState('');
  const [safetyAssessment, setSafetyAssessment] = useState({
    physicalSafety: 'unknown',
    emotionalStability: 'unknown',
    suicidalIdeation: 'unknown',
    substanceUse: 'unknown',
    domesticViolence: 'unknown'
  });

  useEffect(() => {
    initializeCrisisSystem();
  }, [alertId, severity]);

  const initializeCrisisSystem = async () => {
    try {
      // Load emergency contacts
      const contacts: EmergencyContact[] = [
        {
          id: 'crisis_001',
          name: 'Dr. Emily Rodriguez',
          role: 'Crisis Intervention Specialist',
          phone: '+1-555-CRISIS',
          email: 'emily.rodriguez@heartconnect.com',
          specialty: ['crisis_intervention', 'suicide_prevention', 'trauma_therapy'],
          availability: 'available',
          responseTime: 5
        },
        {
          id: 'crisis_002',
          name: 'Michael Thompson',
          role: 'Emergency Response Coordinator',
          phone: '+1-555-HELP-NOW',
          email: 'michael.thompson@heartconnect.com',
          specialty: ['emergency_coordination', 'resource_deployment'],
          availability: 'available',
          responseTime: 10
        },
        {
          id: 'crisis_003',
          name: 'Dr. Sarah Kim',
          role: 'Clinical Director',
          phone: '+1-555-CLINICAL',
          email: 'sarah.kim@heartconnect.com',
          specialty: ['clinical_supervision', 'risk_assessment'],
          availability: 'available',
          responseTime: 15
        }
      ];

      setEmergencyContacts(contacts);

      // Load appropriate protocol based on severity
      const protocol = await loadEmergencyProtocol(severity, riskFactors);
      setActiveProtocol(protocol);

    } catch (error) {
      console.error('Failed to initialize crisis system:', error);
    }
  };

  const loadEmergencyProtocol = async (
    severity: string, 
    riskFactors: string[]
  ): Promise<EmergencyProtocol> => {
    const protocols: Record<string, EmergencyProtocol> = {
      critical: {
        id: 'protocol_critical',
        name: 'Critical Crisis Intervention Protocol',
        description: 'Immediate response for critical relationship crisis situations',
        severity: 'critical',
        priority: 1,
        timeline: 15,
        steps: [
          {
            id: 'step_1',
            description: 'Immediate safety assessment and contact',
            action: 'Contact couple immediately to assess safety',
            timeframe: 5,
            completed: false
          },
          {
            id: 'step_2',
            description: 'Activate emergency response team',
            action: 'Notify all emergency contacts and activate crisis team',
            timeframe: 10,
            completed: false
          },
          {
            id: 'step_3',
            description: 'Emergency session scheduling',
            action: 'Schedule immediate emergency intervention session',
            timeframe: 15,
            completed: false
          },
          {
            id: 'step_4',
            description: 'Safety plan implementation',
            action: 'Develop and implement immediate safety plan',
            timeframe: 30,
            completed: false
          },
          {
            id: 'step_5',
            description: 'Continuous monitoring activation',
            action: 'Activate 24/7 monitoring and support system',
            timeframe: 60,
            completed: false
          }
        ]
      },
      severe: {
        id: 'protocol_severe',
        name: 'Severe Crisis Response Protocol',
        description: 'Urgent response for severe relationship regression',
        severity: 'severe',
        priority: 2,
        timeline: 60,
        steps: [
          {
            id: 'step_1',
            description: 'Priority contact and assessment',
            action: 'Contact couple within 1 hour for assessment',
            timeframe: 60,
            completed: false
          },
          {
            id: 'step_2',
            description: 'Emergency session scheduling',
            action: 'Schedule emergency coaching session within 4 hours',
            timeframe: 240,
            completed: false
          },
          {
            id: 'step_3',
            description: 'Support system activation',
            action: 'Deploy additional support resources and peer support',
            timeframe: 120,
            completed: false
          },
          {
            id: 'step_4',
            description: 'Intensive monitoring setup',
            action: 'Set up daily check-ins and progress monitoring',
            timeframe: 180,
            completed: false
          }
        ]
      }
    };

    return protocols[severity] || protocols.severe;
  };

  const activateCrisisProtocol = async () => {
    try {
      setIsActivated(true);
      
      console.log(`Activating crisis protocol for alert ${alertId}`);
      console.log(`Severity: ${severity}, Risk Factors: ${riskFactors.join(', ')}`);

      // Start protocol timer
      if (activeProtocol) {
        // Auto-assign first available emergency contact
        const availableContact = emergencyContacts.find(c => c.availability === 'available');
        if (availableContact) {
          setSelectedContact(availableContact);
          
          // Mark first step as in progress
          setActiveProtocol(prev => {
            if (!prev) return prev;
            const updatedSteps = [...prev.steps];
            if (updatedSteps[0]) {
              updatedSteps[0] = { ...updatedSteps[0], assignedTo: availableContact.id };
            }
            return { ...prev, steps: updatedSteps };
          });
        }
      }

      // Send immediate notifications
      await sendEmergencyNotifications();

    } catch (error) {
      console.error('Failed to activate crisis protocol:', error);
    }
  };

  const sendEmergencyNotifications = async () => {
    try {
      console.log('Sending emergency notifications to crisis team...');
      
      // Simulate notification sending
      for (const contact of emergencyContacts) {
        if (contact.availability === 'available') {
          console.log(`Notifying ${contact.name} via phone: ${contact.phone}`);
          console.log(`Notifying ${contact.name} via email: ${contact.email}`);
        }
      }

      // Schedule immediate callback
      await scheduleEmergencySession();

    } catch (error) {
      console.error('Failed to send emergency notifications:', error);
    }
  };

  const scheduleEmergencySession = async () => {
    try {
      const newSession: CrisisSession = {
        id: `crisis_session_${Date.now()}`,
        type: severity === 'critical' ? 'phone' : 'video',
        scheduledAt: new Date(Date.now() + (severity === 'critical' ? 5 : 15) * 60 * 1000),
        duration: 60,
        status: 'scheduled',
        facilitator: selectedContact?.name || 'Emergency Team',
        participants: [coupleId],
        notes: `Emergency session for ${severity} crisis alert ${alertId}`
      };

      setCrisisSessions(prev => [...prev, newSession]);
      console.log(`Scheduled ${newSession.type} session for ${newSession.scheduledAt.toLocaleTimeString()}`);

    } catch (error) {
      console.error('Failed to schedule emergency session:', error);
    }
  };

  const completeProtocolStep = async (stepId: string, notes?: string) => {
    try {
      setActiveProtocol(prev => {
        if (!prev) return prev;
        
        const updatedSteps = prev.steps.map(step =>
          step.id === stepId
            ? { ...step, completed: true, completedAt: new Date(), notes }
            : step
        );
        
        return { ...prev, steps: updatedSteps };
      });

      console.log(`Completed protocol step: ${stepId}`);

    } catch (error) {
      console.error('Failed to complete protocol step:', error);
    }
  };

  const updateSafetyAssessment = (category: string, value: string) => {
    setSafetyAssessment(prev => ({
      ...prev,
      [category]: value
    }));
  };

  const getStepStatusIcon = (step: EmergencyStep) => {
    if (step.completed) return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (step.assignedTo) return <Activity className="h-4 w-4 text-blue-500" />;
    return <Clock className="h-4 w-4 text-gray-400" />;
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'available': return 'text-green-600 bg-green-50';
      case 'busy': return 'text-yellow-600 bg-yellow-50';
      case 'unavailable': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSafetyLevelColor = (level: string) => {
    switch (level) {
      case 'safe': return 'text-green-600 bg-green-50';
      case 'at_risk': return 'text-yellow-600 bg-yellow-50';
      case 'high_risk': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Crisis Alert Header */}
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertTitle className="text-red-800">
          {severity === 'critical' ? 'CRITICAL CRISIS ALERT' : 'SEVERE CRISIS ALERT'}
        </AlertTitle>
        <AlertDescription className="text-red-700">
          Immediate intervention required for couple {coupleId}. 
          Risk factors: {riskFactors.join(', ')}.
          {!isActivated && ' Click "Activate Crisis Protocol" to begin emergency response.'}
        </AlertDescription>
      </Alert>

      {!isActivated ? (
        /* Activation Button */
        <Card className="border-red-200">
          <CardContent className="p-6 text-center">
            <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Crisis Intervention Protocol Ready
            </h3>
            <p className="text-gray-600 mb-6">
              This will immediately activate emergency response procedures including:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-sm">
              <div className="flex items-center justify-center space-x-2">
                <Phone className="h-4 w-4 text-blue-500" />
                <span>Immediate contact</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Users className="h-4 w-4 text-purple-500" />
                <span>Crisis team activation</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Calendar className="h-4 w-4 text-green-500" />
                <span>Emergency session</span>
              </div>
            </div>
            <Button 
              onClick={activateCrisisProtocol}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg"
            >
              <Zap className="h-5 w-5 mr-2" />
              Activate Crisis Protocol
            </Button>
          </CardContent>
        </Card>
      ) : (
        /* Active Crisis Management */
        <>
          {/* Protocol Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2 text-blue-500" />
                {activeProtocol?.name}
              </CardTitle>
              <CardDescription>
                Timeline: {activeProtocol?.timeline} minutes • Priority: Level {activeProtocol?.priority}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeProtocol?.steps.map((step, index) => (
                  <div key={step.id} className="flex items-start space-x-3 p-3 rounded-lg border">
                    <div className="flex-shrink-0 mt-0.5">
                      {getStepStatusIcon(step)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-gray-900">{step.description}</h4>
                        <Badge variant="outline">
                          {step.timeframe}min
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{step.action}</p>
                      {step.assignedTo && (
                        <p className="text-xs text-blue-600 mt-1">
                          Assigned to: {emergencyContacts.find(c => c.id === step.assignedTo)?.name}
                        </p>
                      )}
                      {!step.completed && step.assignedTo && (
                        <div className="mt-2 flex space-x-2">
                          <Button 
                            size="sm" 
                            onClick={() => completeProtocolStep(step.id, `Completed at ${new Date().toLocaleTimeString()}`)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Complete
                          </Button>
                        </div>
                      )}
                      {step.completed && step.completedAt && (
                        <p className="text-xs text-green-600 mt-1">
                          ✓ Completed at {step.completedAt.toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contacts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Headphones className="h-5 w-5 mr-2 text-purple-500" />
                Emergency Response Team
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {emergencyContacts.map((contact) => (
                  <div 
                    key={contact.id} 
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedContact?.id === contact.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedContact(contact)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{contact.name}</h4>
                      <Badge className={getAvailabilityColor(contact.availability)}>
                        {contact.availability}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{contact.role}</p>
                    <div className="text-xs text-gray-500">
                      <p className="flex items-center">
                        <Phone className="h-3 w-3 mr-1" />
                        {contact.phone}
                      </p>
                      <p className="mt-1">Response: ~{contact.responseTime} min</p>
                    </div>
                    <div className="flex space-x-1 mt-2">
                      <Button size="sm" className="flex-1">
                        <Phone className="h-4 w-4 mr-1" />
                        Call
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        Message
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Safety Assessment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2 text-green-500" />
                Safety Assessment
              </CardTitle>
              <CardDescription>
                Immediate safety evaluation for crisis intervention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(safetyAssessment).map(([category, value]) => (
                  <div key={category} className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      {category.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </label>
                    <Select value={value} onValueChange={(newValue) => updateSafetyAssessment(category, newValue)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unknown">Unknown</SelectItem>
                        <SelectItem value="safe">Safe</SelectItem>
                        <SelectItem value="at_risk">At Risk</SelectItem>
                        <SelectItem value="high_risk">High Risk</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
              
              <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Safety Assessment Notes
                </label>
                <Textarea
                  placeholder="Document safety concerns, protective factors, and immediate recommendations..."
                  rows={3}
                  value={emergencyNotes}
                  onChange={(e) => setEmergencyNotes(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Emergency Sessions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Video className="h-5 w-5 mr-2 text-red-500" />
                Emergency Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {crisisSessions.length === 0 ? (
                <div className="text-center py-6">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">No emergency sessions scheduled</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {crisisSessions.map((session) => (
                    <div key={session.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {session.type === 'phone' ? (
                            <Phone className="h-4 w-4 text-blue-500" />
                          ) : session.type === 'video' ? (
                            <Video className="h-4 w-4 text-purple-500" />
                          ) : (
                            <Users className="h-4 w-4 text-green-500" />
                          )}
                          <span className="font-medium">
                            {session.type.replace('_', ' ').toUpperCase()} Session
                          </span>
                        </div>
                        <Badge 
                          variant="outline"
                          className={session.status === 'scheduled' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 bg-gray-50'}
                        >
                          {session.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p>Facilitator: {session.facilitator}</p>
                        <p>Scheduled: {session.scheduledAt.toLocaleString()}</p>
                        <p>Duration: {session.duration} minutes</p>
                      </div>
                      {session.status === 'scheduled' && (
                        <div className="flex space-x-2 mt-3">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <Activity className="h-4 w-4 mr-1" />
                            Start Session
                          </Button>
                          <Button size="sm" variant="outline">
                            Reschedule
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Crisis Resources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Heart className="h-5 w-5 mr-2 text-pink-500" />
                Emergency Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="h-20 flex-col">
                  <Phone className="h-6 w-6 mb-2 text-red-500" />
                  <span>Crisis Hotline</span>
                  <span className="text-xs text-gray-500">24/7 Support</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <MessageCircle className="h-6 w-6 mb-2 text-blue-500" />
                  <span>Crisis Chat</span>
                  <span className="text-xs text-gray-500">Instant Help</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Shield className="h-6 w-6 mb-2 text-green-500" />
                  <span>Safety Planning</span>
                  <span className="text-xs text-gray-500">Emergency Plan</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Target className="h-6 w-6 mb-2 text-purple-500" />
                  <span>Local Resources</span>
                  <span className="text-xs text-gray-500">Find Help Nearby</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};