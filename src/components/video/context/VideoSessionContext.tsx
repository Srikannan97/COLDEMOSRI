import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { WebRTCManager } from '../core/WebRTCManager';
import { SessionRecorder } from '../core/SessionRecorder';
import { AISessionAnalyzer } from '../analysis/AISessionAnalyzer';
import { SessionScheduler } from '../scheduling/SessionScheduler';
import { VideoSession, VideoSessionContextProps, WebRTCConfig } from '../types';
import { supabase } from '../../../lib/database';

interface VideoSessionState {
  session: VideoSession | null;
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
  isConnected: boolean;
  isRecording: boolean;
  analysis: any;
  error: string | null;
  isLoading: boolean;
}

type VideoSessionAction =
  | { type: 'SET_SESSION'; payload: VideoSession }
  | { type: 'SET_LOCAL_STREAM'; payload: MediaStream }
  | { type: 'ADD_REMOTE_STREAM'; payload: { participantId: string; stream: MediaStream } }
  | { type: 'REMOVE_REMOTE_STREAM'; payload: string }
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'SET_RECORDING'; payload: boolean }
  | { type: 'SET_ANALYSIS'; payload: any }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'RESET' };

const initialState: VideoSessionState = {
  session: null,
  localStream: null,
  remoteStreams: new Map(),
  isConnected: false,
  isRecording: false,
  analysis: null,
  error: null,
  isLoading: false
};

function videoSessionReducer(state: VideoSessionState, action: VideoSessionAction): VideoSessionState {
  switch (action.type) {
    case 'SET_SESSION':
      return { ...state, session: action.payload };
    case 'SET_LOCAL_STREAM':
      return { ...state, localStream: action.payload };
    case 'ADD_REMOTE_STREAM':
      const newRemoteStreams = new Map(state.remoteStreams);
      newRemoteStreams.set(action.payload.participantId, action.payload.stream);
      return { ...state, remoteStreams: newRemoteStreams };
    case 'REMOVE_REMOTE_STREAM':
      const updatedRemoteStreams = new Map(state.remoteStreams);
      updatedRemoteStreams.delete(action.payload);
      return { ...state, remoteStreams: updatedRemoteStreams };
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.payload };
    case 'SET_RECORDING':
      return { ...state, isRecording: action.payload };
    case 'SET_ANALYSIS':
      return { ...state, analysis: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const VideoSessionContext = createContext<VideoSessionContextProps | null>(null);

interface VideoSessionProviderProps {
  children: React.ReactNode;
  config?: Partial<WebRTCConfig>;
}

export const VideoSessionProvider: React.FC<VideoSessionProviderProps> = ({ 
  children, 
  config 
}) => {
  const [state, dispatch] = useReducer(videoSessionReducer, initialState);
  
  // Managers
  const webRTCManagerRef = React.useRef<WebRTCManager | null>(null);
  const sessionRecorderRef = React.useRef<SessionRecorder | null>(null);
  const aiAnalyzerRef = React.useRef<AISessionAnalyzer | null>(null);
  const schedulerRef = React.useRef<SessionScheduler>(new SessionScheduler());

  const defaultConfig: WebRTCConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ],
    videoConstraints: {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 30 }
    },
    audioConstraints: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    },
    dataChannelConfig: {
      ordered: true
    }
  };

  const webRTCConfig = { ...defaultConfig, ...config };

  // Initialize session
  const joinSession = useCallback(async (sessionId: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // Load session data
      const session = await schedulerRef.current.getSession(sessionId);
      if (!session) {
        throw new Error('Session not found');
      }

      dispatch({ type: 'SET_SESSION', payload: session });

      // Initialize WebRTC manager
      webRTCManagerRef.current = new WebRTCManager(webRTCConfig, sessionId);
      
      // Set up WebRTC event listeners
      setupWebRTCListeners(webRTCManagerRef.current);

      // Initialize local stream
      const localStream = await webRTCManagerRef.current.initializeLocalStream();
      dispatch({ type: 'SET_LOCAL_STREAM', payload: localStream });

      // Initialize session recorder
      sessionRecorderRef.current = new SessionRecorder(sessionId, session.recordingConsent);
      
      // Initialize AI analyzer
      aiAnalyzerRef.current = new AISessionAnalyzer(sessionId, session.participants);
      setupAnalyzerListeners(aiAnalyzerRef.current);

      // Start real-time analysis
      aiAnalyzerRef.current.startRealTimeAnalysis();

      // Create WebRTC offer and handle signaling
      await initializeSignaling(sessionId);

      dispatch({ type: 'SET_CONNECTED', payload: true });
      
    } catch (error) {
      console.error('Failed to join session:', error);
      dispatch({ type: 'SET_ERROR', payload: (error as Error).message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [webRTCConfig]);

  const setupWebRTCListeners = (manager: WebRTCManager) => {
    manager.on('localStream', (stream: MediaStream) => {
      dispatch({ type: 'SET_LOCAL_STREAM', payload: stream });
    });

    manager.on('remoteStream', ({ participantId, stream }: { participantId: string; stream: MediaStream }) => {
      dispatch({ type: 'ADD_REMOTE_STREAM', payload: { participantId, stream } });
    });

    manager.on('connectionStateChange', (state: RTCPeerConnectionState) => {
      dispatch({ type: 'SET_CONNECTED', payload: state === 'connected' });
    });

    manager.on('connectionFailed', () => {
      dispatch({ type: 'SET_ERROR', payload: 'Connection failed. Attempting to reconnect...' });
    });

    manager.on('disconnected', () => {
      dispatch({ type: 'SET_CONNECTED', payload: false });
    });

    // Handle signaling through data channel
    manager.on('dataChannelMessage', handleSignalingMessage);
  };

  const setupAnalyzerListeners = (analyzer: AISessionAnalyzer) => {
    analyzer.on('emotionalStateDetected', (emotionData: any) => {
      // Handle real-time emotion detection
      console.log('Emotion detected:', emotionData);
    });

    analyzer.on('crisisDetected', (alert: any) => {
      // Handle crisis alerts
      dispatch({ type: 'SET_ERROR', payload: `Crisis alert: ${alert.description}` });
    });

    analyzer.on('analysisComplete', (analysis: any) => {
      dispatch({ type: 'SET_ANALYSIS', payload: analysis });
    });
  };

  const initializeSignaling = async (sessionId: string) => {
    if (!webRTCManagerRef.current) return;

    try {
      // Create offer
      const offer = await webRTCManagerRef.current.createOffer();
      
      // Send offer through signaling server (Supabase realtime)
      const { error } = await supabase
        .from('video_signaling')
        .insert({
          session_id: sessionId,
          type: 'offer',
          data: offer,
          sender_id: 'current_user_id', // Replace with actual user ID
          created_at: new Date().toISOString()
        });

      if (error) {
        throw new Error(`Failed to send offer: ${error.message}`);
      }

      // Listen for answers and ICE candidates
      const subscription = supabase
        .channel(`video_session_${sessionId}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'video_signaling',
          filter: `session_id=eq.${sessionId}`
        }, (payload) => {
          handleSignalingMessage(payload.new);
        })
        .subscribe();

      // Store subscription for cleanup
      (webRTCManagerRef.current as any).signalingSubscription = subscription;

    } catch (error) {
      console.error('Signaling initialization failed:', error);
      throw error;
    }
  };

  const handleSignalingMessage = async (message: any) => {
    if (!webRTCManagerRef.current) return;

    try {
      switch (message.type) {
        case 'offer':
          // Handle incoming offer
          const answer = await webRTCManagerRef.current.createAnswer(message.data);
          
          // Send answer back
          await supabase
            .from('video_signaling')
            .insert({
              session_id: state.session?.id,
              type: 'answer',
              data: answer,
              sender_id: 'current_user_id',
              created_at: new Date().toISOString()
            });
          break;

        case 'answer':
          // Handle incoming answer
          await webRTCManagerRef.current.setRemoteAnswer(message.data);
          break;

        case 'ice-candidate':
          // Handle ICE candidate
          await webRTCManagerRef.current.addIceCandidate(message.data);
          break;
      }
    } catch (error) {
      console.error('Failed to handle signaling message:', error);
    }
  };

  // Session actions
  const leaveSession = useCallback(() => {
    try {
      // Stop recording if active
      if (sessionRecorderRef.current?.isCurrentlyRecording()) {
        sessionRecorderRef.current.stopRecording();
      }

      // Stop AI analysis
      if (aiAnalyzerRef.current) {
        aiAnalyzerRef.current.stopRealTimeAnalysis();
        aiAnalyzerRef.current.destroy();
      }

      // Disconnect WebRTC
      if (webRTCManagerRef.current) {
        webRTCManagerRef.current.disconnect();
        
        // Clean up signaling subscription
        const subscription = (webRTCManagerRef.current as any).signalingSubscription;
        if (subscription) {
          subscription.unsubscribe();
        }
      }

      // Reset state
      dispatch({ type: 'RESET' });

    } catch (error) {
      console.error('Error leaving session:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Error leaving session' });
    }
  }, []);

  const toggleAudio = useCallback(() => {
    if (webRTCManagerRef.current) {
      webRTCManagerRef.current.toggleAudio();
    }
  }, []);

  const toggleVideo = useCallback(() => {
    if (webRTCManagerRef.current) {
      webRTCManagerRef.current.toggleVideo();
    }
  }, []);

  const startScreenShare = useCallback(async () => {
    if (webRTCManagerRef.current) {
      await webRTCManagerRef.current.startScreenShare();
    }
  }, []);

  const stopScreenShare = useCallback(async () => {
    if (webRTCManagerRef.current) {
      await webRTCManagerRef.current.stopScreenShare();
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (!sessionRecorderRef.current || !state.localStream) return;

    try {
      const streams = [state.localStream, ...Array.from(state.remoteStreams.values())];
      await sessionRecorderRef.current.startRecording(streams);
      dispatch({ type: 'SET_RECORDING', payload: true });
    } catch (error) {
      console.error('Failed to start recording:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to start recording' });
    }
  }, [state.localStream, state.remoteStreams]);

  const stopRecording = useCallback(async () => {
    if (!sessionRecorderRef.current) return;

    try {
      const recording = await sessionRecorderRef.current.stopRecording();
      dispatch({ type: 'SET_RECORDING', payload: false });
      
      // Optionally trigger analysis of the recording
      if (aiAnalyzerRef.current && state.session) {
        const analysis = await aiAnalyzerRef.current.generateSessionSummary({
          duration: recording.duration * 1000,
          recording,
          session: state.session
        });
        dispatch({ type: 'SET_ANALYSIS', payload: analysis });
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to stop recording' });
    }
  }, [state.session]);

  const sendMessage = useCallback((message: string) => {
    if (webRTCManagerRef.current) {
      webRTCManagerRef.current.sendMessage({
        type: 'chat',
        message,
        timestamp: Date.now()
      });
    }
  }, []);

  const reportCrisis = useCallback((type: string, description: string) => {
    // This would implement crisis reporting functionality
    console.log('Crisis reported:', { type, description });
    
    // Send immediate alert to coach/support
    if (webRTCManagerRef.current) {
      webRTCManagerRef.current.sendMessage({
        type: 'crisis_alert',
        crisisType: type,
        description,
        timestamp: Date.now(),
        urgent: true
      });
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (webRTCManagerRef.current) {
        webRTCManagerRef.current.disconnect();
      }
      if (sessionRecorderRef.current) {
        sessionRecorderRef.current.stopRecording().catch(console.error);
      }
      if (aiAnalyzerRef.current) {
        aiAnalyzerRef.current.destroy();
      }
    };
  }, []);

  const contextValue: VideoSessionContextProps = {
    ...state,
    joinSession,
    leaveSession,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare,
    startRecording,
    stopRecording,
    sendMessage,
    reportCrisis
  };

  return (
    <VideoSessionContext.Provider value={contextValue}>
      {children}
    </VideoSessionContext.Provider>
  );
};

export const useVideoSession = (): VideoSessionContextProps => {
  const context = useContext(VideoSessionContext);
  if (!context) {
    throw new Error('useVideoSession must be used within a VideoSessionProvider');
  }
  return context;
};