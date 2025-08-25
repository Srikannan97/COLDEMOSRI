// Core components
export { default as VideoCallInterface } from './ui/VideoCallInterface';
export { default as SessionPreparation } from './ui/SessionPreparation';

// Context and hooks
export { VideoSessionProvider, useVideoSession } from './context/VideoSessionContext';

// Core classes
export { WebRTCManager } from './core/WebRTCManager';
export { SessionRecorder } from './core/SessionRecorder';
export { AISessionAnalyzer } from './analysis/AISessionAnalyzer';
export { SessionScheduler } from './scheduling/SessionScheduler';

// Types
export type {
  VideoSession,
  Participant,
  SessionAnalysis,
  EmotionalAnalysis,
  CommunicationPattern,
  CrisisAlert,
  ConsentStatus,
  SessionRecording,
  CoachingAssistance,
  VideoSessionContextProps,
  WebRTCConfig
} from './types';