export interface VideoSession {
  id: string;
  type: 'individual' | 'couple' | 'group' | 'coach';
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  participants: Participant[];
  coach?: {
    id: string;
    name: string;
    avatar?: string;
  };
  scheduledAt: Date;
  duration: number; // in minutes
  recordingConsent: ConsentStatus;
  analysis?: SessionAnalysis;
  metadata: SessionMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  role: 'client' | 'coach' | 'observer';
  avatar?: string;
  connectionStatus: 'connected' | 'connecting' | 'disconnected' | 'failed';
  audioEnabled: boolean;
  videoEnabled: boolean;
  screenSharing: boolean;
}

export interface ConsentStatus {
  recording: boolean;
  analysis: boolean;
  sharing: boolean;
  consentedBy: string[];
  consentedAt: Date;
}

export interface SessionAnalysis {
  id: string;
  sessionId: string;
  summary: string;
  keyInsights: string[];
  actionItems: ActionItem[];
  emotionalStates: EmotionalAnalysis[];
  communicationPatterns: CommunicationPattern[];
  effectivenessScore: number;
  recommendations: string[];
  crisisAlerts?: CrisisAlert[];
  createdAt: Date;
}

export interface ActionItem {
  id: string;
  description: string;
  assignedTo: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  completed: boolean;
}

export interface EmotionalAnalysis {
  timestamp: number;
  participantId: string;
  emotion: string;
  confidence: number;
  intensity: number;
  context?: string;
}

export interface CommunicationPattern {
  type: 'interruption' | 'silence' | 'dominance' | 'engagement' | 'conflict';
  participants: string[];
  frequency: number;
  severity: number;
  timestamps: number[];
}

export interface CrisisAlert {
  id: string;
  sessionId: string;
  type: 'emotional_distress' | 'conflict_escalation' | 'safety_concern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  resolved: boolean;
  response?: string;
}

export interface SessionMetadata {
  title: string;
  description?: string;
  agenda?: string[];
  goals?: string[];
  tags?: string[];
  environment: 'development' | 'production';
  quality: VideoQuality;
}

export interface VideoQuality {
  resolution: string;
  fps: number;
  bitrate: number;
  codec: string;
}

export interface WebRTCConfig {
  iceServers: RTCIceServer[];
  videoConstraints: MediaStreamConstraints['video'];
  audioConstraints: MediaStreamConstraints['audio'];
  dataChannelConfig?: RTCDataChannelInit;
}

export interface SessionRecording {
  id: string;
  sessionId: string;
  filePath: string;
  duration: number;
  size: number;
  format: string;
  quality: VideoQuality;
  consent: ConsentStatus;
  analysisStatus: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
}

export interface CoachingAssistance {
  sessionId: string;
  suggestions: CoachingSuggestion[];
  moodTracking: MoodEvent[];
  interventions: Intervention[];
  realTimeMetrics: RealTimeMetrics;
}

export interface CoachingSuggestion {
  id: string;
  type: 'question' | 'technique' | 'redirect' | 'support';
  message: string;
  confidence: number;
  timing: 'immediate' | 'soon' | 'later';
  category: string;
}

export interface MoodEvent {
  timestamp: number;
  participantId: string;
  mood: string;
  confidence: number;
  change: 'improving' | 'stable' | 'declining';
}

export interface Intervention {
  id: string;
  type: 'crisis' | 'guidance' | 'mediation' | 'support';
  trigger: string;
  action: string;
  timestamp: Date;
  success: boolean;
}

export interface RealTimeMetrics {
  engagement: number; // 0-100
  participation: Record<string, number>;
  emotionalStability: number;
  sessionQuality: number;
}

export interface VideoSessionContextProps {
  session: VideoSession | null;
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
  isConnected: boolean;
  isRecording: boolean;
  analysis: SessionAnalysis | null;
  error: string | null;
  
  // Actions
  joinSession: (sessionId: string) => Promise<void>;
  leaveSession: () => void;
  toggleAudio: () => void;
  toggleVideo: () => void;
  startScreenShare: () => Promise<void>;
  stopScreenShare: () => void;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  sendMessage: (message: string) => void;
  reportCrisis: (type: string, description: string) => void;
}