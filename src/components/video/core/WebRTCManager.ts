import { EventEmitter } from 'events';
import { WebRTCConfig, Participant } from '../types';

export class WebRTCManager extends EventEmitter {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStreams: Map<string, MediaStream> = new Map();
  private dataChannel: RTCDataChannel | null = null;
  private isInitiator = false;
  private config: WebRTCConfig;
  private sessionId: string;

  constructor(config: WebRTCConfig, sessionId: string) {
    super();
    this.config = config;
    this.sessionId = sessionId;
    this.setupPeerConnection();
  }

  private setupPeerConnection(): void {
    this.peerConnection = new RTCPeerConnection({
      iceServers: this.config.iceServers,
      iceCandidatePoolSize: 10,
    });

    // Handle ICE candidates
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.emit('iceCandidate', event.candidate);
      }
    };

    // Handle remote streams
    this.peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      const participantId = event.track.id.split('-')[0]; // Extract participant ID
      this.remoteStreams.set(participantId, remoteStream);
      this.emit('remoteStream', { participantId, stream: remoteStream });
    };

    // Handle connection state changes
    this.peerConnection.onconnectionstatechange = () => {
      const state = this.peerConnection?.connectionState;
      this.emit('connectionStateChange', state);
      
      if (state === 'failed') {
        this.handleConnectionFailure();
      }
    };

    // Handle data channel
    this.peerConnection.ondatachannel = (event) => {
      const channel = event.channel;
      this.setupDataChannel(channel);
    };
  }

  private setupDataChannel(channel: RTCDataChannel): void {
    channel.onopen = () => {
      this.emit('dataChannelOpen');
    };

    channel.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.emit('dataChannelMessage', data);
      } catch (error) {
        console.error('Failed to parse data channel message:', error);
      }
    };

    channel.onerror = (error) => {
      console.error('Data channel error:', error);
      this.emit('dataChannelError', error);
    };
  }

  async initializeLocalStream(): Promise<MediaStream> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: this.config.videoConstraints,
        audio: this.config.audioConstraints,
      });

      this.localStream = stream;
      
      // Add tracks to peer connection
      if (this.peerConnection) {
        stream.getTracks().forEach(track => {
          this.peerConnection!.addTrack(track, stream);
        });
      }

      this.emit('localStream', stream);
      return stream;
    } catch (error) {
      console.error('Failed to initialize local stream:', error);
      this.emit('streamError', error);
      throw error;
    }
  }

  async createOffer(): Promise<RTCSessionDescriptionInit> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    this.isInitiator = true;

    // Create data channel for messaging
    this.dataChannel = this.peerConnection.createDataChannel('messages', 
      this.config.dataChannelConfig
    );
    this.setupDataChannel(this.dataChannel);

    const offer = await this.peerConnection.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true,
    });

    await this.peerConnection.setLocalDescription(offer);
    return offer;
  }

  async createAnswer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    await this.peerConnection.setRemoteDescription(offer);
    const answer = await this.peerConnection.createAnswer();
    await this.peerConnection.setLocalDescription(answer);

    return answer;
  }

  async setRemoteAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    await this.peerConnection.setRemoteDescription(answer);
  }

  async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    try {
      await this.peerConnection.addIceCandidate(candidate);
    } catch (error) {
      console.error('Failed to add ICE candidate:', error);
    }
  }

  sendMessage(message: any): void {
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(JSON.stringify(message));
    } else {
      console.warn('Data channel not available for messaging');
    }
  }

  toggleAudio(): boolean {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        this.emit('audioToggled', audioTrack.enabled);
        return audioTrack.enabled;
      }
    }
    return false;
  }

  toggleVideo(): boolean {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        this.emit('videoToggled', videoTrack.enabled);
        return videoTrack.enabled;
      }
    }
    return false;
  }

  async startScreenShare(): Promise<MediaStream> {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: 'screen' },
        audio: true,
      });

      // Replace video track
      if (this.peerConnection && this.localStream) {
        const videoTrack = screenStream.getVideoTracks()[0];
        const sender = this.peerConnection.getSenders().find(s => 
          s.track?.kind === 'video'
        );

        if (sender) {
          await sender.replaceTrack(videoTrack);
        }

        // Stop original video track
        const originalVideoTrack = this.localStream.getVideoTracks()[0];
        if (originalVideoTrack) {
          originalVideoTrack.stop();
        }

        // Update local stream
        this.localStream.removeTrack(this.localStream.getVideoTracks()[0]);
        this.localStream.addTrack(videoTrack);

        // Handle screen share end
        videoTrack.onended = () => {
          this.stopScreenShare();
        };
      }

      this.emit('screenShareStarted', screenStream);
      return screenStream;
    } catch (error) {
      console.error('Failed to start screen share:', error);
      this.emit('screenShareError', error);
      throw error;
    }
  }

  async stopScreenShare(): Promise<void> {
    try {
      // Get camera stream again
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: this.config.videoConstraints,
        audio: false, // Keep existing audio
      });

      if (this.peerConnection && this.localStream) {
        const videoTrack = cameraStream.getVideoTracks()[0];
        const sender = this.peerConnection.getSenders().find(s => 
          s.track?.kind === 'video'
        );

        if (sender) {
          await sender.replaceTrack(videoTrack);
        }

        // Update local stream
        const screenTrack = this.localStream.getVideoTracks()[0];
        if (screenTrack) {
          screenTrack.stop();
          this.localStream.removeTrack(screenTrack);
        }
        this.localStream.addTrack(videoTrack);
      }

      this.emit('screenShareStopped');
    } catch (error) {
      console.error('Failed to stop screen share:', error);
      this.emit('screenShareError', error);
    }
  }

  private handleConnectionFailure(): void {
    console.warn('Connection failed, attempting to restart');
    this.emit('connectionFailed');
    
    // Implement reconnection logic
    setTimeout(() => {
      this.attemptReconnection();
    }, 2000);
  }

  private async attemptReconnection(): Promise<void> {
    try {
      // Create new peer connection
      this.setupPeerConnection();
      
      // Re-add local stream
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => {
          this.peerConnection!.addTrack(track, this.localStream!);
        });
      }

      this.emit('reconnectionAttempt');
    } catch (error) {
      console.error('Reconnection failed:', error);
      this.emit('reconnectionFailed', error);
    }
  }

  getConnectionStats(): Promise<RTCStatsReport> | null {
    return this.peerConnection?.getStats() || null;
  }

  disconnect(): void {
    // Stop all tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    // Clear remote streams
    this.remoteStreams.clear();

    // Close data channel
    if (this.dataChannel) {
      this.dataChannel.close();
      this.dataChannel = null;
    }

    // Close peer connection
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    this.emit('disconnected');
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  getRemoteStreams(): Map<string, MediaStream> {
    return this.remoteStreams;
  }

  getConnectionState(): RTCPeerConnectionState | null {
    return this.peerConnection?.connectionState || null;
  }
}