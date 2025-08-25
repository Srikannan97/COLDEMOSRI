import React, { useState, useRef, useCallback } from 'react';
import { Mic, MicOff, Play, Pause, Square, Upload, Activity } from 'lucide-react';
import { logger } from '../../lib/logger';

interface VoiceAnalysisProps {
  onAnalysisComplete: (analysis: VoiceAnalysisResult) => void;
  spiritualContext: 'palmistry' | 'numerology' | 'handwriting' | 'astrology';
}

interface VoiceAnalysisResult {
  audioBlob: Blob;
  duration: number;
  transcription?: string;
  voicePatterns: {
    pitch: number[];
    energy: number[];
    pace: number;
    pauses: number[];
    tonalQuality: string;
    emotionalUndertone: string;
  };
  spiritualInsights: {
    communicationStyle: string;
    emotionalExpression: string;
    personalityIndicators: string[];
    relationshipCompatibility: string;
  };
}

export const VoiceAnalysisCapture: React.FC<VoiceAnalysisProps> = ({
  onAnalysisComplete,
  spiritualContext
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = useCallback(async () => {
    try {
      logger.info('voice', 'Starting voice recording', { spiritualContext });
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      const chunks: BlobPart[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm;codecs=opus' });
        setRecordedBlob(blob);
      };
      
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      logger.info('voice', 'Voice recording started successfully', { spiritualContext });
      
      // Start duration timer
      let seconds = 0;
      intervalRef.current = setInterval(() => {
        seconds++;
        setDuration(seconds);
      }, 1000);
      
    } catch (error) {
      logger.error('voice', 'Error starting recording', { error, spiritualContext });
      alert('Could not access microphone. Please check permissions.');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      logger.info('voice', 'Stopping voice recording', { duration, spiritualContext });
      mediaRecorderRef.current.stop();
      streamRef.current?.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  }, [isRecording]);

  const playRecording = useCallback(() => {
    if (recordedBlob && !isPlaying) {
      logger.userAction('play_recording', 'VoiceAnalysisCapture', { duration, spiritualContext });
      const audioUrl = URL.createObjectURL(recordedBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      
      audio.play();
      setIsPlaying(true);
      
      audio.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
    } else if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [recordedBlob, isPlaying]);

  const analyzeVoice = useCallback(async () => {
    if (!recordedBlob) return;
    
    logger.info('voice', 'Starting voice analysis', { duration, spiritualContext, blobSize: recordedBlob.size });
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    
    try {
      // Simulate progressive analysis
      const progressSteps = [
        { step: 20, message: 'Extracting audio features...' },
        { step: 40, message: 'Analyzing voice patterns...' },
        { step: 60, message: 'Processing spiritual insights...' },
        { step: 80, message: 'Generating compatibility analysis...' },
        { step: 100, message: 'Finalizing results...' }
      ];
      
      for (const { step, message } of progressSteps) {
        await new Promise(resolve => setTimeout(resolve, 800));
        setAnalysisProgress(step);
        logger.debug('voice', `Analysis progress: ${message}`, { progress: step, spiritualContext });
      }
      
      // Convert blob to base64 for API
      const arrayBuffer = await recordedBlob.arrayBuffer();
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
      
      // Mock analysis result (in production, this would call ML API)
      const mockAnalysis: VoiceAnalysisResult = {
        audioBlob: recordedBlob,
        duration,
        transcription: generateMockTranscription(spiritualContext),
        voicePatterns: {
          pitch: generateMockPitchData(),
          energy: generateMockEnergyData(),
          pace: Math.random() * 200 + 100, // words per minute
          pauses: generateMockPauses(),
          tonalQuality: ['warm', 'clear', 'resonant', 'gentle', 'strong'][Math.floor(Math.random() * 5)],
          emotionalUndertone: ['confident', 'contemplative', 'enthusiastic', 'calm', 'expressive'][Math.floor(Math.random() * 5)]
        },
        spiritualInsights: generateSpiritualInsights(spiritualContext)
      };
      
      onAnalysisComplete(mockAnalysis);
      
    } catch (error) {
      console.error('Voice analysis error:', error);
      alert('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    }
  }, [recordedBlob, duration, spiritualContext, onAnalysisComplete]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Voice Analysis for {spiritualContext.charAt(0).toUpperCase() + spiritualContext.slice(1)}
        </h3>
        <p className="text-sm text-gray-600">
          Speak naturally about your {spiritualContext} interests and relationship perspectives. 
          Your voice patterns reveal unique insights about communication style and compatibility.
        </p>
      </div>

      {/* Recording Interface */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-center space-x-4">
          {!isRecording && !recordedBlob && (
            <button
              onClick={startRecording}
              className="flex items-center space-x-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
            >
              <Mic className="w-5 h-5" />
              <span>Start Recording</span>
            </button>
          )}
          
          {isRecording && (
            <button
              onClick={stopRecording}
              className="flex items-center space-x-2 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Square className="w-5 h-5" />
              <span>Stop Recording</span>
            </button>
          )}
          
          {recordedBlob && !isAnalyzing && (
            <>
              <button
                onClick={playRecording}
                className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              
              <button
                onClick={analyzeVoice}
                className="flex items-center space-x-2 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Activity className="w-4 h-4" />
                <span>Analyze Voice</span>
              </button>
              
              <button
                onClick={() => {
                  setRecordedBlob(null);
                  setDuration(0);
                }}
                className="text-gray-500 hover:text-gray-700 px-3 py-2"
              >
                Record Again
              </button>
            </>
          )}
        </div>
        
        {/* Duration Display */}
        {(isRecording || recordedBlob) && (
          <div className="text-center mt-4">
            <div className="text-2xl font-mono text-gray-700">
              {formatDuration(duration)}
            </div>
            {isRecording && (
              <div className="flex items-center justify-center mt-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-2"></div>
                <span className="text-sm text-gray-600">Recording...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Analysis Progress */}
      {isAnalyzing && (
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-purple-900">Analyzing Voice Patterns</span>
            <span className="text-sm text-purple-700">{analysisProgress}%</span>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${analysisProgress}%` }}
            ></div>
          </div>
          <p className="text-xs text-purple-600 mt-2">
            Processing spiritual insights and compatibility patterns...
          </p>
        </div>
      )}

      {/* Recording Tips */}
      <div className="text-xs text-gray-500 space-y-1">
        <p>💡 <strong>Tips for best results:</strong></p>
        <p>• Record in a quiet environment</p>
        <p>• Speak naturally about your interests in {spiritualContext}</p>
        <p>• Share your relationship perspectives and values</p>
        <p>• Aim for 30-60 seconds of clear speech</p>
      </div>
    </div>
  );
};

// Mock data generation functions
function generateMockTranscription(context: string): string {
  const transcriptions = {
    palmistry: "I find palmistry fascinating because it connects our physical being to our emotional patterns. The lines on our hands seem to tell stories about how we connect with others and express love.",
    numerology: "Numbers have always resonated with me deeply. I believe our birth dates and names carry vibrational energy that influences how we relate to our partners and navigate relationships.",
    handwriting: "I'm curious about handwriting analysis because I think the way we write reflects our personality and communication style. It might reveal how compatible we are with someone we care about.",
    astrology: "Astrology helps me understand relationship dynamics better. I think our birth charts can show us how we love, what we need from partners, and where we might face challenges together."
  };
  return transcriptions[context];
}

function generateMockPitchData(): number[] {
  return Array.from({ length: 50 }, () => Math.random() * 200 + 100);
}

function generateMockEnergyData(): number[] {
  return Array.from({ length: 50 }, () => Math.random() * 100);
}

function generateMockPauses(): number[] {
  return Array.from({ length: 10 }, () => Math.random() * 2 + 0.5);
}

function generateSpiritualInsights(context: string) {
  const insights = {
    palmistry: {
      communicationStyle: "Intuitive and empathetic communicator who values emotional connection",
      emotionalExpression: "Expresses feelings through touch and physical presence",
      personalityIndicators: ["Emotionally intelligent", "Values deep connections", "Intuitive nature"],
      relationshipCompatibility: "Seeks partners who appreciate emotional depth and physical affection"
    },
    numerology: {
      communicationStyle: "Analytical yet spiritual, seeks meaning in conversations",
      emotionalExpression: "Expresses love through meaningful gestures and symbolic acts",
      personalityIndicators: ["Philosophical mindset", "Values harmony", "Seeks deeper purpose"],
      relationshipCompatibility: "Compatible with partners who share spiritual curiosity and life purpose"
    },
    handwriting: {
      communicationStyle: "Thoughtful and deliberate in expression, values written communication",
      emotionalExpression: "Shows love through words, letters, and thoughtful messages",
      personalityIndicators: ["Detail-oriented", "Values communication", "Expressive nature"],
      relationshipCompatibility: "Thrives with partners who appreciate verbal and written affection"
    },
    astrology: {
      communicationStyle: "Cosmic perspective on relationships, seeks universal connections",
      emotionalExpression: "Expresses emotions through understanding cosmic patterns and timing",
      personalityIndicators: ["Intuitive", "Values timing", "Seeks cosmic harmony"],
      relationshipCompatibility: "Best matched with partners who share interest in spiritual growth"
    }
  };
  return insights[context];
}