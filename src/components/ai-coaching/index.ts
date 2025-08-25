// AI Coaching Components - Main Export Module

// Dashboard Components
export { default as AICoachingDashboard } from './dashboard/AICoachingDashboard';

// Session Recording and Analysis
export { default as SessionRecorder } from './session-recorder/SessionRecorder';

// Research Tools
export { default as ResearchDesigner } from './research-tools/ResearchDesigner';

// Analytics Components (to be created as needed)
export { default as SessionAnalytics } from './analytics/SessionAnalytics';
export { default as BiasMonitor } from './analytics/BiasMonitor';
export { default as CulturalInsightsDashboard } from './analytics/CulturalInsightsDashboard';

// Component Types and Interfaces
export interface AICoachingComponentProps {
  coachId?: string;
  sessionId?: string;
  culturalContext?: any;
  onInsightGenerated?: (insight: any) => void;
  onBiasDetected?: (bias: any) => void;
  onCulturalAdaptation?: (adaptation: any) => void;
}

export interface SessionRecorderProps extends AICoachingComponentProps {
  onRecordingComplete?: (recording: any) => void;
  onTranscriptionUpdate?: (transcription: any) => void;
  settings?: {
    quality: 'standard' | 'high' | 'ultra';
    format: 'wav' | 'mp3' | 'webm';
    transcriptionEnabled: boolean;
    realTimeAnalysis: boolean;
    culturalAnalysis: boolean;
    biasDetection: boolean;
  };
}

export interface ResearchDesignerProps extends AICoachingComponentProps {
  onStudyCreated?: (study: any) => void;
  onAnalysisComplete?: (analysis: any) => void;
  permissions?: {
    canCreateStudies: boolean;
    canAnalyzeData: boolean;
    canAccessResults: boolean;
  };
}

// Component Configuration
export const AI_COACHING_COMPONENTS = {
  DASHBOARD: 'AICoachingDashboard',
  SESSION_RECORDER: 'SessionRecorder', 
  RESEARCH_DESIGNER: 'ResearchDesigner',
  SESSION_ANALYTICS: 'SessionAnalytics',
  BIAS_MONITOR: 'BiasMonitor',
  CULTURAL_INSIGHTS: 'CulturalInsightsDashboard'
} as const;

// Default component props
export const DEFAULT_PROPS: Partial<AICoachingComponentProps> = {
  culturalContext: {
    primaryCulture: 'mixed',
    communicationStyle: 'mixed',
    collectivismIndividualism: 'mixed'
  }
};

// Component metadata for dynamic loading
export const COMPONENT_METADATA = {
  [AI_COACHING_COMPONENTS.DASHBOARD]: {
    displayName: 'AI Coaching Dashboard',
    description: 'Comprehensive dashboard for AI-enhanced coaching insights',
    category: 'dashboard',
    features: ['real-time insights', 'session analysis', 'professional development', 'ethics monitoring'],
    permissions: ['view_insights', 'manage_sessions']
  },
  [AI_COACHING_COMPONENTS.SESSION_RECORDER]: {
    displayName: 'Session Recorder',
    description: 'Record and analyze coaching sessions with AI insights',
    category: 'recording',
    features: ['audio recording', 'real-time transcription', 'bias detection', 'cultural analysis'],
    permissions: ['record_sessions', 'access_transcripts']
  },
  [AI_COACHING_COMPONENTS.RESEARCH_DESIGNER]: {
    displayName: 'Research Designer',
    description: 'Design and manage coaching effectiveness research studies',
    category: 'research',
    features: ['study design', 'data analysis', 'meta-analysis', 'cultural validation'],
    permissions: ['create_studies', 'analyze_data', 'access_results']
  }
} as const;