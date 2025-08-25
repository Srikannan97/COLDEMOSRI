import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Square, 
  Upload,
  Download,
  Brain,
  Globe,
  Shield,
  AlertCircle,
  CheckCircle,
  Clock,
  Volume2,
  FileText,
  Languages
} from 'lucide-react';

interface RecordingSettings {
  quality: 'standard' | 'high' | 'ultra';
  format: 'wav' | 'mp3' | 'webm';
  transcriptionEnabled: boolean;
  realTimeAnalysis: boolean;
  culturalAnalysis: boolean;
  biasDetection: boolean;
  privacyMode: boolean;
}

interface TranscriptionSegment {
  id: string;
  speaker: 'coach' | 'client' | 'unknown';
  startTime: number;
  endTime: number;
  text: string;
  confidence: number;
  language?: string;
  culturalMarkers?: string[];
}

interface RealTimeInsight {
  id: string;
  timestamp: number;
  type: 'intervention' | 'cultural' | 'engagement' | 'bias_alert';
  message: string;
  severity: 'low' | 'medium' | 'high';
  recommendations?: string[];
}

interface SessionRecording {
  id: string;
  startTime: Date;
  duration: number;
  status: 'recording' | 'processing' | 'completed' | 'error';
  transcription?: TranscriptionSegment[];
  insights?: RealTimeInsight[];
  culturalAnalysis?: any;
  biasAnalysis?: any;
  audioUrl?: string;
  metadata: {
    participants: number;
    culturalContext?: string[];
    sessionType: string;
    objectives: string[];
  };
}

const SessionRecorder: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [currentSession, setCurrentSession] = useState<SessionRecording | null>(null);
  const [transcriptionSegments, setTranscriptionSegments] = useState<TranscriptionSegment[]>([]);
  const [realTimeInsights, setRealTimeInsights] = useState<RealTimeInsight[]>([]);
  const [recordingSettings, setRecordingSettings] = useState<RecordingSettings>({
    quality: 'high',
    format: 'wav',
    transcriptionEnabled: true,
    realTimeAnalysis: true,
    culturalAnalysis: true,
    biasDetection: true,
    privacyMode: false
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
    };
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: recordingSettings.quality === 'ultra' ? 48000 : 
                     recordingSettings.quality === 'high' ? 44100 : 22050
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: `audio/${recordingSettings.format === 'webm' ? 'webm' : 'wav'}`,
        audioBitsPerSecond: recordingSettings.quality === 'ultra' ? 320000 : 
                           recordingSettings.quality === 'high' ? 192000 : 128000
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          
          // Process real-time transcription if enabled
          if (recordingSettings.transcriptionEnabled && recordingSettings.realTimeAnalysis) {
            processRealTimeAudio(event.data);
          }
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: `audio/${recordingSettings.format}` 
        });
        processCompletedRecording(audioBlob);
      };

      // Create new session
      const newSession: SessionRecording = {
        id: `session_${Date.now()}`,
        startTime: new Date(),
        duration: 0,
        status: 'recording',
        metadata: {
          participants: 2, // Default for couples coaching
          sessionType: 'couples_coaching',
          objectives: ['Improve communication', 'Build trust'],
          culturalContext: ['Mixed cultural background']
        }
      };

      setCurrentSession(newSession);
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      setTranscriptionSegments([]);
      setRealTimeInsights([]);

      mediaRecorder.start(1000); // Collect data every second

      // Start recording timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      // Simulate real-time insights
      if (recordingSettings.realTimeAnalysis) {
        setTimeout(() => simulateRealTimeInsights(), 5000);
      }

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        recordingIntervalRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
      } else {
        mediaRecorderRef.current.pause();
        if (recordingIntervalRef.current) {
          clearInterval(recordingIntervalRef.current);
        }
      }
      setIsPaused(!isPaused);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }

      setIsRecording(false);
      setIsPaused(false);

      // Update session status
      if (currentSession) {
        setCurrentSession(prev => prev ? {
          ...prev,
          status: 'processing',
          duration: recordingTime
        } : null);
      }
    }
  };

  const processRealTimeAudio = async (audioData: Blob) => {
    // Simulate real-time transcription processing
    // In a real implementation, this would send audio to a transcription service
    
    if (Math.random() > 0.7) { // Simulate intermittent transcription
      const mockSegment: TranscriptionSegment = {
        id: `segment_${Date.now()}`,
        speaker: Math.random() > 0.5 ? 'coach' : 'client',
        startTime: recordingTime - 2,
        endTime: recordingTime,
        text: generateMockTranscription(),
        confidence: 0.85 + Math.random() * 0.15,
        culturalMarkers: recordingSettings.culturalAnalysis ? 
          ['indirect_communication', 'family_reference'] : undefined
      };

      setTranscriptionSegments(prev => [...prev, mockSegment]);

      // Generate insights based on transcription
      if (recordingSettings.realTimeAnalysis) {
        generateInsightFromTranscription(mockSegment);
      }
    }
  };

  const generateMockTranscription = (): string => {
    const mockPhrases = [
      "I feel like we need to work on our communication",
      "When you say that, it reminds me of my family dynamics",
      "That's a really good point about cultural differences",
      "I appreciate you sharing that with me",
      "How does that make you feel in the moment?",
      "Let's explore that pattern together",
      "I notice you mentioned your cultural background",
      "That's showing real progress in your relationship"
    ];
    return mockPhrases[Math.floor(Math.random() * mockPhrases.length)];
  };

  const generateInsightFromTranscription = (segment: TranscriptionSegment) => {
    if (segment.text.toLowerCase().includes('cultural') || 
        segment.text.toLowerCase().includes('family')) {
      
      const insight: RealTimeInsight = {
        id: `insight_${Date.now()}`,
        timestamp: segment.endTime,
        type: 'cultural',
        message: 'Cultural context mentioned - opportunity for deeper exploration',
        severity: 'medium',
        recommendations: [
          'Ask about cultural influences',
          'Explore family dynamics',
          'Validate cultural perspective'
        ]
      };

      setRealTimeInsights(prev => [...prev, insight]);
    }

    if (recordingSettings.biasDetection) {
      // Simulate bias detection
      if (Math.random() > 0.95) { // Rare bias alerts
        const biasInsight: RealTimeInsight = {
          id: `bias_${Date.now()}`,
          timestamp: segment.endTime,
          type: 'bias_alert',
          message: 'Potential cultural assumption detected',
          severity: 'high',
          recommendations: [
            'Rephrase to be more culturally neutral',
            'Ask for clarification rather than assuming',
            'Acknowledge cultural differences'
          ]
        };

        setRealTimeInsights(prev => [...prev, biasInsight]);
      }
    }
  };

  const simulateRealTimeInsights = () => {
    if (!isRecording) return;

    const insights: RealTimeInsight[] = [
      {
        id: `insight_${Date.now()}_1`,
        timestamp: recordingTime,
        type: 'intervention',
        message: 'Good timing for a powerful question',
        severity: 'medium',
        recommendations: ['Ask about underlying emotions', 'Explore deeper patterns']
      },
      {
        id: `insight_${Date.now()}_2`,
        timestamp: recordingTime + 1,
        type: 'engagement',
        message: 'Client engagement appears high - good momentum',
        severity: 'low',
        recommendations: ['Continue current approach', 'Build on this energy']
      }
    ];

    setRealTimeInsights(prev => [...prev, ...insights]);

    // Schedule next batch of insights
    setTimeout(() => simulateRealTimeInsights(), 15000 + Math.random() * 10000);
  };

  const processCompletedRecording = async (audioBlob: Blob) => {
    // Create audio URL for playback
    const audioUrl = URL.createObjectURL(audioBlob);

    if (currentSession) {
      // Simulate processing time
      setTimeout(() => {
        setCurrentSession(prev => prev ? {
          ...prev,
          status: 'completed',
          audioUrl,
          transcription: transcriptionSegments,
          insights: realTimeInsights,
          culturalAnalysis: recordingSettings.culturalAnalysis ? {
            culturalMarkers: ['high_context_communication', 'collectivist_values'],
            adaptationOpportunities: ['More indirect communication', 'Family-centered approach'],
            culturalSensitivityScore: 78
          } : undefined,
          biasAnalysis: recordingSettings.biasDetection ? {
            biasScore: 12,
            detectedIssues: ['Minor cultural assumption'],
            recommendations: ['Increase cultural awareness']
          } : undefined
        } : null);
      }, 3000);
    }
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'cultural': return <Globe className="h-4 w-4 text-purple-500" />;
      case 'bias_alert': return <Shield className="h-4 w-4 text-red-500" />;
      case 'intervention': return <Brain className="h-4 w-4 text-blue-500" />;
      case 'engagement': return <Volume2 className="h-4 w-4 text-green-500" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Session Recorder</h1>
          <p className="text-muted-foreground">
            Record, transcribe, and analyze coaching sessions with AI insights
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={isRecording ? 'destructive' : 'outline'}>
            {isRecording ? 'Recording' : 'Ready'}
          </Badge>
          {currentSession?.status === 'processing' && (
            <Badge variant="secondary">Processing</Badge>
          )}
        </div>
      </div>

      {/* Recording Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Mic className="h-5 w-5" />
            <span>Recording Controls</span>
          </CardTitle>
          <CardDescription>
            Control session recording and real-time analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {!isRecording ? (
                <Button onClick={startRecording} className="flex items-center space-x-2">
                  <Mic className="h-4 w-4" />
                  <span>Start Recording</span>
                </Button>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button 
                    onClick={pauseRecording} 
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    <span>{isPaused ? 'Resume' : 'Pause'}</span>
                  </Button>
                  <Button 
                    onClick={stopRecording} 
                    variant="destructive"
                    className="flex items-center space-x-2"
                  >
                    <Square className="h-4 w-4" />
                    <span>Stop</span>
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono text-lg">
                  {formatTime(recordingTime)}
                </span>
              </div>
              {isRecording && !isPaused && (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-red-500">Live</span>
                </div>
              )}
            </div>
          </div>

          {/* Recording Progress */}
          {isRecording && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Session Progress</span>
                <span>{formatTime(recordingTime)}</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((recordingTime / 3600) * 100, 100)}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="realtime" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="realtime">Real-time Analysis</TabsTrigger>
          <TabsTrigger value="transcription">Transcription</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="playback">Playback & Export</TabsTrigger>
        </TabsList>

        {/* Real-time Analysis Tab */}
        <TabsContent value="realtime" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Live Insights</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{realTimeInsights.length}</div>
                <p className="text-xs text-muted-foreground">Generated this session</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cultural Markers</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {transcriptionSegments.filter(s => s.culturalMarkers?.length).length}
                </div>
                <p className="text-xs text-muted-foreground">Identified in transcript</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bias Alerts</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {realTimeInsights.filter(i => i.type === 'bias_alert').length}
                </div>
                <p className="text-xs text-muted-foreground">Flagged for review</p>
              </CardContent>
            </Card>
          </div>

          {/* Real-time Insights Feed */}
          <Card>
            <CardHeader>
              <CardTitle>Live Insights Feed</CardTitle>
              <CardDescription>AI-generated recommendations and alerts</CardDescription>
            </CardHeader>
            <CardContent>
              {realTimeInsights.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Brain className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Start recording to see real-time insights</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {realTimeInsights.slice().reverse().map((insight) => (
                    <Alert key={insight.id}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          {getInsightIcon(insight.type)}
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-sm">{insight.message}</span>
                              <Badge variant={getSeverityColor(insight.severity)}>
                                {insight.severity}
                              </Badge>
                            </div>
                            {insight.recommendations && (
                              <div className="text-xs text-muted-foreground">
                                <p className="font-medium mb-1">Recommendations:</p>
                                <ul className="space-y-0.5">
                                  {insight.recommendations.map((rec, idx) => (
                                    <li key={idx} className="flex items-start">
                                      <span className="w-1 h-1 bg-current rounded-full mt-1.5 mr-2 flex-shrink-0" />
                                      {rec}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          {formatTime(insight.timestamp)}
                        </span>
                      </div>
                    </Alert>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transcription Tab */}
        <TabsContent value="transcription" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Live Transcription</CardTitle>
              <CardDescription>
                Real-time speech-to-text with speaker identification
              </CardDescription>
            </CardHeader>
            <CardContent>
              {transcriptionSegments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Start recording to see live transcription</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {transcriptionSegments.map((segment) => (
                    <div 
                      key={segment.id} 
                      className={`p-3 rounded-lg border ${
                        segment.speaker === 'coach' ? 'bg-blue-50 border-blue-200' : 
                        segment.speaker === 'client' ? 'bg-green-50 border-green-200' : 
                        'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs capitalize">
                            {segment.speaker}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(segment.startTime)} - {formatTime(segment.endTime)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-xs text-muted-foreground">
                            {Math.round(segment.confidence * 100)}%
                          </span>
                          {segment.confidence > 0.8 ? 
                            <CheckCircle className="h-3 w-3 text-green-500" /> : 
                            <AlertCircle className="h-3 w-3 text-yellow-500" />
                          }
                        </div>
                      </div>
                      
                      <p className="text-sm">{segment.text}</p>
                      
                      {segment.culturalMarkers && segment.culturalMarkers.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {segment.culturalMarkers.map((marker, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              <Globe className="h-2 w-2 mr-1" />
                              {marker.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recording Settings</CardTitle>
                <CardDescription>Configure audio recording parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Audio Quality</label>
                  <select 
                    value={recordingSettings.quality} 
                    onChange={(e) => setRecordingSettings(prev => ({ 
                      ...prev, 
                      quality: e.target.value as 'standard' | 'high' | 'ultra'
                    }))}
                    className="w-full p-2 border rounded"
                    disabled={isRecording}
                  >
                    <option value="standard">Standard (22kHz)</option>
                    <option value="high">High (44kHz)</option>
                    <option value="ultra">Ultra (48kHz)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">File Format</label>
                  <select 
                    value={recordingSettings.format} 
                    onChange={(e) => setRecordingSettings(prev => ({ 
                      ...prev, 
                      format: e.target.value as 'wav' | 'mp3' | 'webm'
                    }))}
                    className="w-full p-2 border rounded"
                    disabled={isRecording}
                  >
                    <option value="wav">WAV (Uncompressed)</option>
                    <option value="mp3">MP3 (Compressed)</option>
                    <option value="webm">WebM (Web Optimized)</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Analysis Settings</CardTitle>
                <CardDescription>Configure real-time AI features</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="text-sm font-medium">Live Transcription</label>
                    <p className="text-xs text-muted-foreground">
                      Real-time speech-to-text conversion
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={recordingSettings.transcriptionEnabled}
                    onChange={(e) => setRecordingSettings(prev => ({ 
                      ...prev, 
                      transcriptionEnabled: e.target.checked
                    }))}
                    disabled={isRecording}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="text-sm font-medium">Real-time Analysis</label>
                    <p className="text-xs text-muted-foreground">
                      AI coaching insights during session
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={recordingSettings.realTimeAnalysis}
                    onChange={(e) => setRecordingSettings(prev => ({ 
                      ...prev, 
                      realTimeAnalysis: e.target.checked
                    }))}
                    disabled={isRecording}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="text-sm font-medium">Cultural Analysis</label>
                    <p className="text-xs text-muted-foreground">
                      Detect cultural contexts and markers
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={recordingSettings.culturalAnalysis}
                    onChange={(e) => setRecordingSettings(prev => ({ 
                      ...prev, 
                      culturalAnalysis: e.target.checked
                    }))}
                    disabled={isRecording}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="text-sm font-medium">Bias Detection</label>
                    <p className="text-xs text-muted-foreground">
                      Monitor for potential bias in coaching
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={recordingSettings.biasDetection}
                    onChange={(e) => setRecordingSettings(prev => ({ 
                      ...prev, 
                      biasDetection: e.target.checked
                    }))}
                    disabled={isRecording}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="text-sm font-medium">Privacy Mode</label>
                    <p className="text-xs text-muted-foreground">
                      Enhanced privacy for sensitive sessions
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={recordingSettings.privacyMode}
                    onChange={(e) => setRecordingSettings(prev => ({ 
                      ...prev, 
                      privacyMode: e.target.checked
                    }))}
                    disabled={isRecording}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Playback & Export Tab */}
        <TabsContent value="playback" className="space-y-4">
          {currentSession && currentSession.status === 'completed' ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Session Playback</CardTitle>
                  <CardDescription>
                    Review recorded session with analysis overlay
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {currentSession.audioUrl && (
                      <audio 
                        controls 
                        className="w-full"
                        src={currentSession.audioUrl}
                      />
                    )}
                    
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <h4 className="font-medium">Session Information</h4>
                        <div className="text-sm space-y-1">
                          <p>Duration: {formatTime(currentSession.duration)}</p>
                          <p>Participants: {currentSession.metadata.participants}</p>
                          <p>Type: {currentSession.metadata.sessionType.replace('_', ' ')}</p>
                          <p>Started: {currentSession.startTime.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium">Analysis Summary</h4>
                        <div className="text-sm space-y-1">
                          <p>Transcript segments: {currentSession.transcription?.length || 0}</p>
                          <p>AI insights: {currentSession.insights?.length || 0}</p>
                          <p>Cultural markers: {
                            currentSession.culturalAnalysis ? 
                            currentSession.culturalAnalysis.culturalMarkers.length : 0
                          }</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Export Options</CardTitle>
                  <CardDescription>Export session data and analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
                    <Button variant="outline" className="justify-start">
                      <Download className="h-4 w-4 mr-2" />
                      Audio File
                    </Button>
                    <Button variant="outline" className="justify-start">
                      <FileText className="h-4 w-4 mr-2" />
                      Transcript
                    </Button>
                    <Button variant="outline" className="justify-start">
                      <Brain className="h-4 w-4 mr-2" />
                      AI Analysis
                    </Button>
                    <Button variant="outline" className="justify-start">
                      <Upload className="h-4 w-4 mr-2" />
                      Full Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-8">
                <div className="text-center text-muted-foreground">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Complete a recording session to access playback and export options</p>
                  {currentSession?.status === 'processing' && (
                    <div className="mt-4">
                      <Progress value={66} className="w-48 mx-auto" />
                      <p className="text-sm mt-2">Processing recording...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SessionRecorder;