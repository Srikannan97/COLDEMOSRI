export interface VoiceAnalysisResult {
  id: string;
  userId: string;
  audioUrl: string;
  transcript: string;
  emotionalState: EmotionalState;
  communicationStyle: CommunicationStyle;
  stressLevel: StressLevel;
  effectivenessScore: number;
  suggestions: string[];
  patterns: VoicePattern[];
  timestamp: Date;
  duration: number; // in seconds
  confidence: number; // 0-1
}

export interface EmotionalState {
  primary: 'happy' | 'sad' | 'angry' | 'anxious' | 'calm' | 'excited' | 'neutral';
  secondary?: string[];
  confidence: number;
  intensity: number; // 0-1
  valence: number; // -1 to 1 (negative to positive)
  arousal: number; // 0-1 (calm to excited)
}

export interface CommunicationStyle {
  tone: 'formal' | 'casual' | 'intimate' | 'professional' | 'playful' | 'serious';
  pace: 'slow' | 'normal' | 'fast' | 'varied';
  volume: 'quiet' | 'normal' | 'loud' | 'varied';
  clarity: number; // 0-1
  engagement: number; // 0-1
  empathy: number; // 0-1
  assertiveness: number; // 0-1
}

export interface StressLevel {
  level: 'low' | 'moderate' | 'high' | 'critical';
  indicators: StressIndicator[];
  confidence: number;
  interventionSuggested: boolean;
  interventionType?: 'breathing' | 'pause' | 'professional_help' | 'partner_support';
}

export interface StressIndicator {
  type: 'vocal_tension' | 'speech_rate' | 'pitch_variation' | 'filler_words' | 'breathing_pattern';
  severity: number; // 0-1
  description: string;
}

export interface VoicePattern {
  type: 'emotional' | 'linguistic' | 'prosodic' | 'behavioral';
  name: string;
  value: number;
  description: string;
  trend?: 'increasing' | 'decreasing' | 'stable';
}

export interface CulturalAccentProfile {
  detectedAccent?: string;
  confidence: number;
  culturalAdaptations: string[];
  communicationNorms: string[];
}

export interface CommunicationMetrics {
  messageId: string;
  effectivenessScore: number;
  recipientEngagement: number;
  responseTime?: number; // minutes
  responseType?: 'positive' | 'neutral' | 'negative' | 'none';
  conflictPrediction: ConflictPrediction;
  relationshipHealthImpact: number; // -1 to 1
}

export interface ConflictPrediction {
  risk: 'low' | 'moderate' | 'high';
  confidence: number;
  indicators: string[];
  preventionSuggestions: string[];
}

export interface VoiceRecording {
  id: string;
  userId: string;
  audioBlob: Blob;
  duration: number;
  timestamp: Date;
  analyzed: boolean;
  encrypted: boolean;
}

export interface VoiceProcessingSettings {
  enableEmotionDetection: boolean;
  enableStressMonitoring: boolean;
  enableCulturalAdaptation: boolean;
  privacyLevel: 'basic' | 'standard' | 'strict';
  dataRetentionDays: number;
  shareWithCoach: boolean;
  shareWithPartner: boolean;
}

export interface AudioProcessingConfig {
  sampleRate: number;
  bufferSize: number;
  channels: number;
  bitDepth: number;
  noiseReduction: boolean;
  normalization: boolean;
}

export interface VoiceAnalysisSession {
  id: string;
  userId: string;
  partnerId?: string;
  recordings: VoiceRecording[];
  analysis: VoiceAnalysisResult[];
  sessionMetrics: SessionMetrics;
  startTime: Date;
  endTime?: Date;
  context: 'casual_chat' | 'conflict_resolution' | 'intimacy' | 'planning' | 'therapy';
}

export interface SessionMetrics {
  totalMessages: number;
  averageEffectiveness: number;
  emotionalTrend: string;
  stressProgression: string;
  communicationQuality: number;
  recommendations: string[];
}

// Coach Dashboard Integration Types
export interface CoachVoiceInsights {
  clientId: string;
  weeklyTrends: VoiceTrend[];
  communicationPatterns: PatternSummary[];
  interventionAlerts: InterventionAlert[];
  progressMetrics: ProgressMetric[];
}

export interface VoiceTrend {
  date: Date;
  emotionalStability: number;
  communicationEffectiveness: number;
  stressLevel: number;
  relationshipHealth: number;
}

export interface PatternSummary {
  pattern: string;
  frequency: number;
  impact: 'positive' | 'negative' | 'neutral';
  description: string;
}

export interface InterventionAlert {
  type: 'stress' | 'conflict' | 'communication_breakdown';
  severity: 'low' | 'medium' | 'high';
  message: string;
  suggestedAction: string;
  timestamp: Date;
}

export interface ProgressMetric {
  metric: string;
  currentValue: number;
  previousValue: number;
  trend: 'improving' | 'declining' | 'stable';
  goalValue?: number;
}

// Privacy and Security Types
export interface VoicePrivacySettings {
  dataRetention: number; // days
  encryptionLevel: 'standard' | 'enhanced';
  shareWithCoach: boolean;
  shareWithPartner: boolean;
  deleteAfterAnalysis: boolean;
  anonymizeData: boolean;
}

export interface EncryptionMetadata {
  algorithm: string;
  keyId: string;
  iv: string;
  timestamp: Date;
}

// Web Audio API Integration Types
export interface AudioContext {
  context: AudioContext;
  analyzer: AnalyserNode;
  recorder: MediaRecorder;
  stream: MediaStream;
}

export interface AudioFeatures {
  mfcc: number[];
  spectralCentroid: number;
  spectralBandwidth: number;
  spectralRolloff: number;
  zeroCrossingRate: number;
  fundamentalFrequency: number;
  harmonicsRatio: number;
  spectralFlux: number;
  energy: number;
}