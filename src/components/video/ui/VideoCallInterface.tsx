import React, { useEffect, useRef, useState } from 'react';
import { 
  VideoIcon, 
  VideoSlashIcon, 
  MicrophoneIcon, 
  MicrophoneSlashIcon,
  PhoneXMarkIcon,
  ArrowsPointingOutIcon,
  DocumentIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { VideoSession, Participant, SessionAnalysis, CrisisAlert } from '../types';

interface VideoCallInterfaceProps {
  session: VideoSession;
  localStream: MediaStream | null;
  remoteStreams: Map<string, MediaStream>;
  isConnected: boolean;
  isRecording: boolean;
  analysis: SessionAnalysis | null;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleRecording: () => void;
  onScreenShare: () => void;
  onEndCall: () => void;
  onReportCrisis: (type: string, description: string) => void;
}

const VideoCallInterface: React.FC<VideoCallInterfaceProps> = ({
  session,
  localStream,
  remoteStreams,
  isConnected,
  isRecording,
  analysis,
  onToggleAudio,
  onToggleVideo,
  onToggleRecording,
  onScreenShare,
  onEndCall,
  onReportCrisis
}) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [activeCrisisAlerts, setActiveCrisisAlerts] = useState<CrisisAlert[]>([]);

  // Initialize local video
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Handle remote streams
  useEffect(() => {
    remoteStreams.forEach((stream, participantId) => {
      const videoElement = remoteVideoRefs.current.get(participantId);
      if (videoElement) {
        videoElement.srcObject = stream;
      }
    });
  }, [remoteStreams]);

  // Monitor crisis alerts
  useEffect(() => {
    if (analysis?.crisisAlerts) {
      const activeAlerts = analysis.crisisAlerts.filter(alert => !alert.resolved);
      setActiveCrisisAlerts(activeAlerts);
    }
  }, [analysis?.crisisAlerts]);

  const handleToggleAudio = () => {
    const newState = !audioEnabled;
    setAudioEnabled(newState);
    onToggleAudio();
  };

  const handleToggleVideo = () => {
    const newState = !videoEnabled;
    setVideoEnabled(newState);
    onToggleVideo();
  };

  const handleScreenShare = async () => {
    try {
      await onScreenShare();
      setIsScreenSharing(!isScreenSharing);
    } catch (error) {
      console.error('Failed to toggle screen share:', error);
    }
  };

  const renderParticipantVideo = (participant: Participant) => {
    return (
      <div key={participant.id} className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
        <video
          ref={(el) => {
            if (el) {
              remoteVideoRefs.current.set(participant.id, el);
            }
          }}
          autoPlay
          playsInline
          muted={false}
          className="w-full h-full object-cover"
        />
        
        {/* Participant Info Overlay */}
        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
          {participant.name}
        </div>

        {/* Connection Status */}
        <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${
          participant.connectionStatus === 'connected' 
            ? 'bg-green-500' 
            : participant.connectionStatus === 'connecting'
            ? 'bg-yellow-500'
            : 'bg-red-500'
        }`} />

        {/* Audio/Video Status */}
        <div className="absolute bottom-2 right-2 flex space-x-1">
          {!participant.audioEnabled && (
            <MicrophoneSlashIcon className="w-4 h-4 text-red-500" />
          )}
          {!participant.videoEnabled && (
            <VideoSlashIcon className="w-4 h-4 text-red-500" />
          )}
        </div>
      </div>
    );
  };

  const renderLocalVideo = () => {
    return (
      <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden border-2 border-blue-500">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover mirror"
        />
        
        <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
          You {isScreenSharing && '(Screen)'}
        </div>

        {/* Recording indicator */}
        {isRecording && (
          <div className="absolute top-2 left-2 flex items-center space-x-1 bg-red-500 text-white px-2 py-1 rounded-full text-xs">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span>REC</span>
          </div>
        )}
      </div>
    );
  };

  const renderCrisisAlert = (alert: CrisisAlert) => {
    return (
      <div 
        key={alert.id}
        className={`p-3 rounded-lg border-l-4 ${
          alert.severity === 'critical' 
            ? 'bg-red-50 border-red-500 text-red-800'
            : alert.severity === 'high'
            ? 'bg-orange-50 border-orange-500 text-orange-800'
            : 'bg-yellow-50 border-yellow-500 text-yellow-800'
        }`}
      >
        <div className="flex items-start space-x-2">
          <ExclamationTriangleIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h4 className="font-medium text-sm">Crisis Alert - {alert.type.replace('_', ' ')}</h4>
            <p className="text-sm mt-1">{alert.description}</p>
            <div className="mt-2 flex space-x-2">
              <button 
                onClick={() => onReportCrisis(alert.type, alert.description)}
                className="px-2 py-1 bg-white border border-current rounded text-xs hover:bg-opacity-80"
              >
                Report
              </button>
              <button className="px-2 py-1 bg-white border border-current rounded text-xs hover:bg-opacity-80">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const participantGridClass = () => {
    const participantCount = session.participants.length + 1; // +1 for local video
    if (participantCount <= 2) return 'grid-cols-1 md:grid-cols-2';
    if (participantCount <= 4) return 'grid-cols-2';
    return 'grid-cols-2 md:grid-cols-3';
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-800">
        <div className="flex items-center space-x-4">
          <h1 className="text-lg font-semibold">{session.metadata.title}</h1>
          <div className={`flex items-center space-x-2 text-sm ${
            isConnected ? 'text-green-400' : 'text-red-400'
          }`}>
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
            <span>{isConnected ? 'Connected' : 'Connecting...'}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Session Time */}
          <div className="text-sm text-gray-300">
            {new Date().toLocaleTimeString()}
          </div>

          {/* Analysis Toggle */}
          <button
            onClick={() => setShowAnalysis(!showAnalysis)}
            className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
            title="Toggle Analysis"
          >
            {showAnalysis ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Crisis Alerts */}
      {activeCrisisAlerts.length > 0 && (
        <div className="px-4 py-2 space-y-2">
          {activeCrisisAlerts.map(renderCrisisAlert)}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Grid */}
        <div className="flex-1 p-4">
          <div className={`grid ${participantGridClass()} gap-4 h-full`}>
            {/* Local Video */}
            {renderLocalVideo()}
            
            {/* Remote Videos */}
            {session.participants.map(renderParticipantVideo)}
          </div>
        </div>

        {/* Analysis Panel */}
        {showAnalysis && analysis && (
          <div className="w-80 bg-gray-800 border-l border-gray-700 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-4">Session Analysis</h3>
              
              {/* Real-time Metrics */}
              <div className="mb-6">
                <h4 className="font-medium text-sm text-gray-300 mb-2">Real-time Metrics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Engagement:</span>
                    <span className="text-green-400">85%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Emotional Stability:</span>
                    <span className="text-blue-400">Good</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Session Quality:</span>
                    <span className="text-green-400">{Math.round(analysis.effectivenessScore * 100)}%</span>
                  </div>
                </div>
              </div>

              {/* Key Insights */}
              <div className="mb-6">
                <h4 className="font-medium text-sm text-gray-300 mb-2">Key Insights</h4>
                <div className="space-y-2 text-sm">
                  {analysis.keyInsights.map((insight, index) => (
                    <div key={index} className="bg-gray-700 p-2 rounded text-xs">
                      {insight}
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h4 className="font-medium text-sm text-gray-300 mb-2">Recommendations</h4>
                <div className="space-y-2 text-sm">
                  {analysis.recommendations.map((rec, index) => (
                    <div key={index} className="bg-blue-900 bg-opacity-50 p-2 rounded text-xs">
                      {rec}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center p-4 bg-gray-800">
        <div className="flex items-center space-x-4">
          {/* Audio Toggle */}
          <button
            onClick={handleToggleAudio}
            className={`p-3 rounded-full transition-colors ${
              audioEnabled 
                ? 'bg-gray-700 hover:bg-gray-600' 
                : 'bg-red-600 hover:bg-red-700'
            }`}
            title={audioEnabled ? 'Mute Audio' : 'Unmute Audio'}
          >
            {audioEnabled ? (
              <MicrophoneIcon className="w-6 h-6" />
            ) : (
              <MicrophoneSlashIcon className="w-6 h-6" />
            )}
          </button>

          {/* Video Toggle */}
          <button
            onClick={handleToggleVideo}
            className={`p-3 rounded-full transition-colors ${
              videoEnabled 
                ? 'bg-gray-700 hover:bg-gray-600' 
                : 'bg-red-600 hover:bg-red-700'
            }`}
            title={videoEnabled ? 'Turn Off Video' : 'Turn On Video'}
          >
            {videoEnabled ? (
              <VideoIcon className="w-6 h-6" />
            ) : (
              <VideoSlashIcon className="w-6 h-6" />
            )}
          </button>

          {/* Screen Share */}
          <button
            onClick={handleScreenShare}
            className={`p-3 rounded-full transition-colors ${
              isScreenSharing 
                ? 'bg-blue-600 hover:bg-blue-700' 
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title="Share Screen"
          >
            <ArrowsPointingOutIcon className="w-6 h-6" />
          </button>

          {/* Recording */}
          {session.recordingConsent.recording && (
            <button
              onClick={onToggleRecording}
              className={`p-3 rounded-full transition-colors ${
                isRecording 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
              title={isRecording ? 'Stop Recording' : 'Start Recording'}
            >
              <DocumentIcon className="w-6 h-6" />
            </button>
          )}

          {/* End Call */}
          <button
            onClick={onEndCall}
            className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors"
            title="End Call"
          >
            <PhoneXMarkIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCallInterface;