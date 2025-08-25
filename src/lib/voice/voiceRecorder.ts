import { VoiceRecording, AudioProcessingConfig, VoiceProcessingSettings } from '../../types/voice';
import { MessageEncryption } from '../encryption/message-encryption';

export class VoiceRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private isRecording: boolean = false;
  private recordingStartTime: number = 0;
  private audioChunks: Blob[] = [];
  private config: AudioProcessingConfig;
  private settings: VoiceProcessingSettings;

  constructor(
    config: AudioProcessingConfig,
    settings: VoiceProcessingSettings
  ) {
    this.config = config;
    this.settings = settings;
  }

  async initialize(): Promise<void> {
    try {
      // Request microphone access
      this.audioStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: this.config.sampleRate,
          channelCount: this.config.channels,
          echoCancellation: true,
          noiseSuppression: this.config.noiseReduction,
          autoGainControl: true,
        }
      });

      // Create audio context for real-time analysis
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: this.config.sampleRate,
      });

      // Set up MediaRecorder
      const options: MediaRecorderOptions = {
        mimeType: this.getSupportedMimeType(),
        bitsPerSecond: this.calculateBitRate(),
      };

      this.mediaRecorder = new MediaRecorder(this.audioStream, options);
      this.setupMediaRecorderEvents();

    } catch (error) {
      throw new Error(`Failed to initialize voice recorder: ${error}`);
    }
  }

  private getSupportedMimeType(): string {
    const types = [
      'audio/webm;codecs=opus',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/webm',
      'audio/ogg',
    ];

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }

    throw new Error('No supported audio format found');
  }

  private calculateBitRate(): number {
    // Calculate based on quality settings
    const baseRate = 128000; // 128 kbps baseline
    const qualityMultiplier = this.config.bitDepth / 16; // Scale with bit depth
    return Math.floor(baseRate * qualityMultiplier);
  }

  private setupMediaRecorderEvents(): void {
    if (!this.mediaRecorder) return;

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.audioChunks.push(event.data);
      }
    };

    this.mediaRecorder.onstop = async () => {
      try {
        const audioBlob = new Blob(this.audioChunks, {
          type: this.mediaRecorder?.mimeType || 'audio/webm',
        });

        const recording = await this.createVoiceRecording(audioBlob);
        
        // Clear chunks for next recording
        this.audioChunks = [];
        
        // Emit recording event
        this.onRecordingComplete?.(recording);
      } catch (error) {
        console.error('Error processing recording:', error);
        this.onRecordingError?.(error as Error);
      }
    };

    this.mediaRecorder.onerror = (event) => {
      console.error('MediaRecorder error:', event);
      this.onRecordingError?.(new Error('Recording failed'));
    };
  }

  async startRecording(): Promise<void> {
    if (!this.mediaRecorder || this.isRecording) {
      throw new Error('Recorder not initialized or already recording');
    }

    try {
      this.audioChunks = [];
      this.recordingStartTime = Date.now();
      
      // Start recording with time slicing for better memory management
      this.mediaRecorder.start(1000); // 1 second chunks
      this.isRecording = true;

      this.onRecordingStart?.();
    } catch (error) {
      throw new Error(`Failed to start recording: ${error}`);
    }
  }

  async stopRecording(): Promise<void> {
    if (!this.mediaRecorder || !this.isRecording) {
      throw new Error('Not currently recording');
    }

    try {
      this.mediaRecorder.stop();
      this.isRecording = false;
      
      this.onRecordingStop?.();
    } catch (error) {
      throw new Error(`Failed to stop recording: ${error}`);
    }
  }

  private async createVoiceRecording(audioBlob: Blob): Promise<VoiceRecording> {
    const duration = (Date.now() - this.recordingStartTime) / 1000;
    const userId = await this.getCurrentUserId();
    
    // Encrypt audio if privacy settings require it
    let finalBlob = audioBlob;
    let encrypted = false;

    if (this.settings.privacyLevel === 'strict') {
      finalBlob = await this.encryptAudioBlob(audioBlob);
      encrypted = true;
    }

    const recording: VoiceRecording = {
      id: this.generateRecordingId(),
      userId,
      audioBlob: finalBlob,
      duration,
      timestamp: new Date(),
      analyzed: false,
      encrypted,
    };

    return recording;
  }

  private async encryptAudioBlob(audioBlob: Blob): Promise<Blob> {
    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Generate encryption key
      const encryptionKey = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
      
      // Encrypt audio data
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encryptedData = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        encryptionKey,
        uint8Array
      );
      
      // Store encryption metadata
      const encryptionMetadata = {
        algorithm: 'AES-GCM',
        keyId: await this.storeEncryptionKey(encryptionKey),
        iv: Array.from(iv),
        originalSize: arrayBuffer.byteLength,
      };
      
      // Combine metadata and encrypted data
      const metadataString = JSON.stringify(encryptionMetadata);
      const metadataBytes = new TextEncoder().encode(metadataString);
      const metadataLength = new Uint32Array([metadataBytes.length]);
      
      const combinedBuffer = new ArrayBuffer(
        4 + metadataBytes.length + encryptedData.byteLength
      );
      
      const view = new Uint8Array(combinedBuffer);
      view.set(new Uint8Array(metadataLength.buffer), 0);
      view.set(metadataBytes, 4);
      view.set(new Uint8Array(encryptedData), 4 + metadataBytes.length);
      
      return new Blob([combinedBuffer], { type: 'application/octet-stream' });
    } catch (error) {
      console.error('Audio encryption failed:', error);
      throw new Error('Failed to encrypt audio data');
    }
  }

  private async storeEncryptionKey(key: CryptoKey): Promise<string> {
    // In a real implementation, store this securely
    const keyId = this.generateKeyId();
    const exportedKey = await crypto.subtle.exportKey('raw', key);
    
    // Store in secure local storage or send to secure backend
    localStorage.setItem(
      `voice-encryption-key-${keyId}`,
      btoa(String.fromCharCode(...new Uint8Array(exportedKey)))
    );
    
    return keyId;
  }

  async pauseRecording(): Promise<void> {
    if (!this.mediaRecorder || !this.isRecording) {
      throw new Error('Not currently recording');
    }

    if (this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
      this.onRecordingPause?.();
    }
  }

  async resumeRecording(): Promise<void> {
    if (!this.mediaRecorder) {
      throw new Error('Recorder not initialized');
    }

    if (this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
      this.onRecordingResume?.();
    }
  }

  getRecordingDuration(): number {
    if (!this.isRecording) return 0;
    return (Date.now() - this.recordingStartTime) / 1000;
  }

  getAudioLevel(): number {
    if (!this.audioContext || !this.audioStream) return 0;

    try {
      const source = this.audioContext.createMediaStreamSource(this.audioStream);
      const analyser = this.audioContext.createAnalyser();
      
      analyser.fftSize = 256;
      source.connect(analyser);
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataArray);
      
      // Calculate RMS level
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i] * dataArray[i];
      }
      
      const rms = Math.sqrt(sum / dataArray.length);
      return rms / 255; // Normalize to 0-1
    } catch (error) {
      console.warn('Failed to get audio level:', error);
      return 0;
    }
  }

  async dispose(): Promise<void> {
    if (this.isRecording) {
      await this.stopRecording();
    }

    if (this.audioStream) {
      this.audioStream.getTracks().forEach(track => track.stop());
      this.audioStream = null;
    }

    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }

    this.mediaRecorder = null;
    this.audioChunks = [];
  }

  // Event handlers (to be set by consumer)
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
  onRecordingPause?: () => void;
  onRecordingResume?: () => void;
  onRecordingComplete?: (recording: VoiceRecording) => void;
  onRecordingError?: (error: Error) => void;
  onAudioLevelUpdate?: (level: number) => void;

  // Real-time audio level monitoring
  startAudioLevelMonitoring(intervalMs: number = 100): void {
    const updateLevel = () => {
      if (this.isRecording) {
        const level = this.getAudioLevel();
        this.onAudioLevelUpdate?.(level);
        setTimeout(updateLevel, intervalMs);
      }
    };
    
    if (this.isRecording) {
      updateLevel();
    }
  }

  // Utility methods
  private generateRecordingId(): string {
    return `voice-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateKeyId(): string {
    return `key-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private async getCurrentUserId(): Promise<string> {
    // In a real app, get from auth context
    return 'current-user-id';
  }

  // Static utility methods
  static async checkMicrophonePermission(): Promise<PermissionState> {
    try {
      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      return result.state;
    } catch (error) {
      // Fallback for browsers that don't support permissions API
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
        return 'granted';
      } catch {
        return 'denied';
      }
    }
  }

  static async requestMicrophonePermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      return false;
    }
  }

  static getSupportedFormats(): string[] {
    const formats = [
      'audio/webm;codecs=opus',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/webm',
      'audio/ogg',
      'audio/wav',
    ];

    return formats.filter(format => MediaRecorder.isTypeSupported(format));
  }

  static getDefaultConfig(): AudioProcessingConfig {
    return {
      sampleRate: 44100,
      bufferSize: 2048,
      channels: 1,
      bitDepth: 16,
      noiseReduction: true,
      normalization: true,
    };
  }

  static getDefaultSettings(): VoiceProcessingSettings {
    return {
      enableEmotionDetection: true,
      enableStressMonitoring: true,
      enableCulturalAdaptation: true,
      privacyLevel: 'standard',
      dataRetentionDays: 30,
      shareWithCoach: false,
      shareWithPartner: false,
    };
  }
}