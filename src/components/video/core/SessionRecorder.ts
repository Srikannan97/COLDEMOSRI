import { EventEmitter } from 'events';
import { ConsentStatus, SessionRecording, VideoQuality } from '../types';

export class SessionRecorder extends EventEmitter {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private isRecording = false;
  private startTime: number = 0;
  private sessionId: string;
  private consent: ConsentStatus;

  constructor(sessionId: string, consent: ConsentStatus) {
    super();
    this.sessionId = sessionId;
    this.consent = consent;
  }

  async startRecording(streams: MediaStream[]): Promise<void> {
    if (!this.consent.recording) {
      throw new Error('Recording consent not granted');
    }

    if (this.isRecording) {
      throw new Error('Recording already in progress');
    }

    try {
      // Combine all streams
      const combinedStream = this.combineStreams(streams);
      
      // Check browser support
      if (!MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
        throw new Error('WebM VP9 codec not supported');
      }

      this.mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp9,opus',
        videoBitsPerSecond: 2500000, // 2.5 Mbps
        audioBitsPerSecond: 128000,  // 128 kbps
      });

      this.setupRecorderEvents();
      
      this.mediaRecorder.start(1000); // Collect data every second
      this.isRecording = true;
      this.startTime = Date.now();
      
      this.emit('recordingStarted', {
        sessionId: this.sessionId,
        timestamp: new Date(),
      });

      console.log('Session recording started');
    } catch (error) {
      console.error('Failed to start recording:', error);
      this.emit('recordingError', error);
      throw error;
    }
  }

  stopRecording(): Promise<SessionRecording> {
    return new Promise((resolve, reject) => {
      if (!this.isRecording || !this.mediaRecorder) {
        reject(new Error('No recording in progress'));
        return;
      }

      const recordingCompleteHandler = async () => {
        try {
          const recording = await this.processRecording();
          resolve(recording);
        } catch (error) {
          reject(error);
        }
      };

      this.once('recordingProcessed', recordingCompleteHandler);
      this.mediaRecorder.stop();
      this.isRecording = false;

      this.emit('recordingStopped', {
        sessionId: this.sessionId,
        duration: Date.now() - this.startTime,
      });
    });
  }

  private combineStreams(streams: MediaStream[]): MediaStream {
    if (streams.length === 0) {
      throw new Error('No streams provided for recording');
    }

    if (streams.length === 1) {
      return streams[0];
    }

    // Create a new MediaStream to combine all tracks
    const combinedStream = new MediaStream();
    
    // Add all video tracks
    streams.forEach(stream => {
      stream.getVideoTracks().forEach(track => {
        combinedStream.addTrack(track);
      });
    });

    // Add all audio tracks
    streams.forEach(stream => {
      stream.getAudioTracks().forEach(track => {
        combinedStream.addTrack(track);
      });
    });

    return combinedStream;
  }

  private setupRecorderEvents(): void {
    if (!this.mediaRecorder) return;

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
        
        // Emit progress update
        this.emit('recordingProgress', {
          duration: Date.now() - this.startTime,
          dataSize: this.getTotalSize(),
        });
      }
    };

    this.mediaRecorder.onstop = () => {
      this.processRecording();
    };

    this.mediaRecorder.onerror = (error) => {
      console.error('MediaRecorder error:', error);
      this.emit('recordingError', error);
    };
  }

  private async processRecording(): Promise<SessionRecording> {
    try {
      if (this.recordedChunks.length === 0) {
        throw new Error('No recorded data available');
      }

      // Create blob from recorded chunks
      const recordingBlob = new Blob(this.recordedChunks, {
        type: 'video/webm;codecs=vp9,opus'
      });

      // Generate unique filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `session-${this.sessionId}-${timestamp}.webm`;

      // Calculate recording metadata
      const duration = Date.now() - this.startTime;
      const size = recordingBlob.size;
      
      const recording: SessionRecording = {
        id: this.generateRecordingId(),
        sessionId: this.sessionId,
        filePath: filename,
        duration: Math.floor(duration / 1000), // Convert to seconds
        size,
        format: 'webm',
        quality: this.getRecordingQuality(),
        consent: this.consent,
        analysisStatus: 'pending',
        createdAt: new Date(),
      };

      // Upload to storage (implementation depends on storage service)
      await this.uploadRecording(recordingBlob, filename);

      // Clean up
      this.recordedChunks = [];
      this.mediaRecorder = null;

      this.emit('recordingProcessed', recording);
      return recording;
    } catch (error) {
      console.error('Failed to process recording:', error);
      this.emit('recordingError', error);
      throw error;
    }
  }

  private async uploadRecording(blob: Blob, filename: string): Promise<void> {
    try {
      // This would integrate with your storage service (Supabase, AWS S3, etc.)
      // For now, we'll create a download link for the user
      
      const formData = new FormData();
      formData.append('file', blob, filename);
      formData.append('sessionId', this.sessionId);
      formData.append('consent', JSON.stringify(this.consent));

      // Example upload to Supabase storage
      const response = await fetch('/api/upload-recording', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Recording uploaded successfully:', result);
      
    } catch (error) {
      console.error('Failed to upload recording:', error);
      
      // Fallback: Create downloadable blob URL
      const url = URL.createObjectURL(blob);
      this.emit('recordingReady', {
        filename,
        url,
        size: blob.size,
      });
      
      throw error;
    }
  }

  private getRecordingQuality(): VideoQuality {
    return {
      resolution: '1920x1080', // This would be determined from actual stream
      fps: 30,
      bitrate: 2500000,
      codec: 'vp9',
    };
  }

  private getTotalSize(): number {
    return this.recordedChunks.reduce((total, chunk) => total + chunk.size, 0);
  }

  private generateRecordingId(): string {
    return `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  pauseRecording(): void {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.pause();
      this.emit('recordingPaused');
    }
  }

  resumeRecording(): void {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.resume();
      this.emit('recordingResumed');
    }
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  getRecordingDuration(): number {
    return this.isRecording ? Date.now() - this.startTime : 0;
  }

  getRecordingSize(): number {
    return this.getTotalSize();
  }

  updateConsent(consent: ConsentStatus): void {
    this.consent = consent;
    this.emit('consentUpdated', consent);
  }
}