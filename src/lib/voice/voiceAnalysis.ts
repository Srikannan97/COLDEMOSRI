import {
  VoiceAnalysisResult,
  VoiceRecording,
  AudioProcessingConfig,
  VoiceProcessingSettings,
  EmotionalState,
  StressLevel,
  CommunicationStyle,
  CommunicationMetrics,
  ConflictPrediction,
  CulturalAccentProfile,
  VoicePattern,
  AudioFeatures
} from '../../types/voice';
import { AudioProcessor } from './audioProcessor';
import { supabase } from '../supabase';

export class VoiceAnalysisEngine {
  private audioProcessor: AudioProcessor;
  private settings: VoiceProcessingSettings;
  private speechToTextService: SpeechToTextService;
  private emotionClassifier: EmotionClassifier;
  private patternRecognizer: PatternRecognizer;

  constructor(
    config: AudioProcessingConfig,
    settings: VoiceProcessingSettings
  ) {
    this.audioProcessor = new AudioProcessor(config);
    this.settings = settings;
    this.speechToTextService = new SpeechToTextService();
    this.emotionClassifier = new EmotionClassifier();
    this.patternRecognizer = new PatternRecognizer();
  }

  async initialize(): Promise<void> {
    await this.audioProcessor.initialize();
    await this.speechToTextService.initialize();
    await this.emotionClassifier.initialize();
    await this.patternRecognizer.initialize();
  }

  async analyzeVoiceRecording(recording: VoiceRecording): Promise<VoiceAnalysisResult> {
    try {
      console.log(`Starting voice analysis for recording ${recording.id}`);
      
      // Step 1: Convert audio to processable format
      const audioBuffer = await this.extractAudioBuffer(recording.audioBlob);
      
      // Step 2: Extract audio features
      const audioFeatures = await this.audioProcessor.processAudioBuffer(audioBuffer);
      
      // Step 3: Transcribe speech
      const transcript = await this.speechToTextService.transcribe(recording.audioBlob);
      
      // Step 4: Parallel analysis
      const [
        emotionalState,
        stressLevel,
        communicationStyle,
        voicePatterns,
        culturalProfile,
        effectivenessScore
      ] = await Promise.all([
        this.analyzeEmotionalState(audioFeatures, transcript),
        this.analyzeStressLevel(audioFeatures, transcript),
        this.analyzeCommunicationStyle(audioFeatures, transcript),
        this.extractVoicePatterns(audioFeatures, transcript),
        this.analyzeCulturalAccent(audioFeatures, transcript),
        this.calculateEffectivenessScore(audioFeatures, transcript)
      ]);
      
      // Step 5: Generate suggestions
      const suggestions = await this.generateSuggestions(
        emotionalState,
        stressLevel,
        communicationStyle,
        voicePatterns
      );
      
      // Step 6: Create analysis result
      const result: VoiceAnalysisResult = {
        id: `analysis-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: recording.userId,
        audioUrl: await this.uploadAudioIfNeeded(recording),
        transcript,
        emotionalState,
        communicationStyle,
        stressLevel,
        effectivenessScore,
        suggestions,
        patterns: voicePatterns,
        timestamp: new Date(),
        duration: recording.duration,
        confidence: this.calculateOverallConfidence(emotionalState, stressLevel, communicationStyle)
      };
      
      // Step 7: Store analysis results
      await this.storeAnalysisResult(result);
      
      // Step 8: Update user patterns and trends
      await this.updateUserPatterns(recording.userId, result);
      
      console.log(`Voice analysis completed for recording ${recording.id}`);
      return result;
      
    } catch (error) {
      console.error('Voice analysis failed:', error);
      throw new Error(`Voice analysis failed: ${error}`);
    }
  }

  private async extractAudioBuffer(audioBlob: Blob): Promise<ArrayBuffer> {
    try {
      // Handle encrypted audio
      if (audioBlob.type === 'application/octet-stream') {
        return await this.decryptAudioBlob(audioBlob);
      }
      
      return await audioBlob.arrayBuffer();
    } catch (error) {
      throw new Error(`Failed to extract audio buffer: ${error}`);
    }
  }

  private async decryptAudioBlob(encryptedBlob: Blob): Promise<ArrayBuffer> {
    try {
      const encryptedBuffer = await encryptedBlob.arrayBuffer();
      const view = new Uint8Array(encryptedBuffer);
      
      // Extract metadata length
      const metadataLength = new Uint32Array(view.slice(0, 4).buffer)[0];
      
      // Extract metadata
      const metadataBytes = view.slice(4, 4 + metadataLength);
      const metadata = JSON.parse(new TextDecoder().decode(metadataBytes));
      
      // Extract encrypted data
      const encryptedData = view.slice(4 + metadataLength);
      
      // Retrieve decryption key
      const decryptionKey = await this.getDecryptionKey(metadata.keyId);
      
      // Decrypt data
      const decryptedData = await crypto.subtle.decrypt(
        {
          name: metadata.algorithm,
          iv: new Uint8Array(metadata.iv)
        },
        decryptionKey,
        encryptedData
      );
      
      return decryptedData;
    } catch (error) {
      throw new Error(`Failed to decrypt audio: ${error}`);
    }
  }

  private async getDecryptionKey(keyId: string): Promise<CryptoKey> {
    try {
      const keyData = localStorage.getItem(`voice-encryption-key-${keyId}`);
      if (!keyData) {
        throw new Error('Decryption key not found');
      }
      
      const keyBytes = new Uint8Array(
        atob(keyData).split('').map(char => char.charCodeAt(0))
      );
      
      return await crypto.subtle.importKey(
        'raw',
        keyBytes,
        { name: 'AES-GCM' },
        false,
        ['decrypt']
      );
    } catch (error) {
      throw new Error(`Failed to retrieve decryption key: ${error}`);
    }
  }

  private async analyzeEmotionalState(
    features: AudioFeatures,
    transcript: string
  ): Promise<EmotionalState> {
    if (!this.settings.enableEmotionDetection) {
      return {
        primary: 'neutral',
        confidence: 0,
        intensity: 0,
        valence: 0,
        arousal: 0
      };
    }

    // Audio-based emotion analysis
    const audioEmotion = this.audioProcessor.analyzeEmotionalState(features);
    
    // Text-based emotion analysis
    const textEmotion = await this.emotionClassifier.analyzeTextEmotion(transcript);
    
    // Combine audio and text analysis
    return this.combineEmotionalAnalysis(audioEmotion, textEmotion);
  }

  private async analyzeStressLevel(
    features: AudioFeatures,
    transcript: string
  ): Promise<StressLevel> {
    if (!this.settings.enableStressMonitoring) {
      return {
        level: 'low',
        indicators: [],
        confidence: 0,
        interventionSuggested: false
      };
    }

    return this.audioProcessor.analyzeStressLevel(features, transcript);
  }

  private async analyzeCommunicationStyle(
    features: AudioFeatures,
    transcript: string
  ): Promise<CommunicationStyle> {
    return this.audioProcessor.analyzeCommunicationStyle(features, transcript);
  }

  private async extractVoicePatterns(
    features: AudioFeatures,
    transcript: string
  ): Promise<VoicePattern[]> {
    return this.patternRecognizer.extractPatterns(features, transcript);
  }

  private async analyzeCulturalAccent(
    features: AudioFeatures,
    transcript: string
  ): Promise<CulturalAccentProfile> {
    if (!this.settings.enableCulturalAdaptation) {
      return {
        confidence: 0,
        culturalAdaptations: [],
        communicationNorms: []
      };
    }

    // Simplified accent detection based on prosodic features
    const accentIndicators = {
      pitchRange: features.fundamentalFrequency,
      rhythmPattern: features.zeroCrossingRate,
      vowelCharacteristics: features.spectralCentroid,
      intonationPattern: features.spectralBandwidth
    };

    // Cultural adaptation suggestions
    const adaptations = this.generateCulturalAdaptations(accentIndicators);
    
    return {
      confidence: 0.6, // Placeholder confidence
      culturalAdaptations: adaptations,
      communicationNorms: this.getCommunicationNorms(adaptations)
    };
  }

  private async calculateEffectivenessScore(
    features: AudioFeatures,
    transcript: string
  ): Promise<number> {
    // Factors that contribute to communication effectiveness
    const clarity = features.harmonicsRatio;
    const engagement = Math.min(features.energy + features.spectralFlux, 1);
    const coherence = this.calculateTextCoherence(transcript);
    const emotional_appropriateness = this.calculateEmotionalAppropriateness(features);
    
    // Weighted combination
    const score = (
      clarity * 0.25 +
      engagement * 0.25 +
      coherence * 0.25 +
      emotional_appropriateness * 0.25
    );
    
    return Math.max(0, Math.min(1, score));
  }

  private async generateSuggestions(
    emotionalState: EmotionalState,
    stressLevel: StressLevel,
    communicationStyle: CommunicationStyle,
    patterns: VoicePattern[]
  ): Promise<string[]> {
    const suggestions: string[] = [];

    // Stress-based suggestions
    if (stressLevel.level === 'high' || stressLevel.level === 'critical') {
      suggestions.push('Consider taking a few deep breaths before continuing');
      suggestions.push('Try to speak more slowly and deliberately');
    }

    // Emotional state suggestions
    if (emotionalState.arousal > 0.8) {
      suggestions.push('Your energy is high - channel it positively in your communication');
    } else if (emotionalState.arousal < 0.2) {
      suggestions.push('Consider adding more energy and enthusiasm to engage your listener');
    }

    // Communication style suggestions
    if (communicationStyle.clarity < 0.5) {
      suggestions.push('Try to articulate more clearly for better understanding');
    }
    
    if (communicationStyle.empathy < 0.4) {
      suggestions.push('Consider acknowledging your partner\'s perspective more explicitly');
    }

    // Pattern-based suggestions
    const negativePatterns = patterns.filter(p => p.name.includes('tension') || p.name.includes('stress'));
    if (negativePatterns.length > 0) {
      suggestions.push('Your voice shows signs of tension - try some relaxation techniques');
    }

    return suggestions;
  }

  private calculateOverallConfidence(
    emotionalState: EmotionalState,
    stressLevel: StressLevel,
    communicationStyle: CommunicationStyle
  ): number {
    return (
      emotionalState.confidence +
      stressLevel.confidence +
      communicationStyle.clarity
    ) / 3;
  }

  private async uploadAudioIfNeeded(recording: VoiceRecording): Promise<string> {
    // Only upload if sharing is enabled
    if (!this.settings.shareWithCoach && !this.settings.shareWithPartner) {
      return ''; // Return empty URL if not sharing
    }

    try {
      const fileName = `voice-recordings/${recording.userId}/${recording.id}.webm`;
      
      const { data, error } = await supabase.storage
        .from('voice-recordings')
        .upload(fileName, recording.audioBlob, {
          contentType: recording.audioBlob.type,
          upsert: false
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('voice-recordings')
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (error) {
      console.error('Failed to upload audio:', error);
      return '';
    }
  }

  private async storeAnalysisResult(result: VoiceAnalysisResult): Promise<void> {
    try {
      const { error } = await supabase
        .from('voice_analysis_results')
        .insert({
          id: result.id,
          user_id: result.userId,
          audio_url: result.audioUrl,
          transcript: result.transcript,
          emotional_state: result.emotionalState,
          communication_style: result.communicationStyle,
          stress_level: result.stressLevel,
          effectiveness_score: result.effectivenessScore,
          suggestions: result.suggestions,
          patterns: result.patterns,
          duration: result.duration,
          confidence: result.confidence,
          created_at: result.timestamp.toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Failed to store analysis result:', error);
      // Don't throw - analysis should succeed even if storage fails
    }
  }

  private async updateUserPatterns(userId: string, result: VoiceAnalysisResult): Promise<void> {
    try {
      // Update user's communication patterns
      await supabase.rpc('update_user_voice_patterns', {
        p_user_id: userId,
        p_emotional_state: result.emotionalState,
        p_stress_level: result.stressLevel,
        p_communication_style: result.communicationStyle,
        p_effectiveness_score: result.effectivenessScore
      });
    } catch (error) {
      console.error('Failed to update user patterns:', error);
      // Don't throw - pattern updates are not critical
    }
  }

  // Utility methods
  private combineEmotionalAnalysis(
    audioEmotion: EmotionalState,
    textEmotion: any
  ): EmotionalState {
    // Weight audio analysis higher for emotional state
    const audioWeight = 0.7;
    const textWeight = 0.3;

    return {
      primary: audioEmotion.primary, // Prioritize audio for primary emotion
      secondary: [...(audioEmotion.secondary || []), ...(textEmotion.secondary || [])],
      confidence: audioEmotion.confidence * audioWeight + (textEmotion.confidence || 0) * textWeight,
      intensity: audioEmotion.intensity * audioWeight + (textEmotion.intensity || 0) * textWeight,
      valence: audioEmotion.valence * audioWeight + (textEmotion.valence || 0) * textWeight,
      arousal: audioEmotion.arousal * audioWeight + (textEmotion.arousal || 0) * textWeight
    };
  }

  private generateCulturalAdaptations(accentIndicators: any): string[] {
    const adaptations: string[] = [];
    
    if (accentIndicators.pitchRange > 200) {
      adaptations.push('high-pitch-cultural-norm');
    }
    
    if (accentIndicators.rhythmPattern > 0.1) {
      adaptations.push('fast-speech-cultural-adaptation');
    }
    
    return adaptations;
  }

  private getCommunicationNorms(adaptations: string[]): string[] {
    // Map adaptations to communication norms
    const norms: string[] = [];
    
    adaptations.forEach(adaptation => {
      switch (adaptation) {
        case 'high-pitch-cultural-norm':
          norms.push('Higher pitch may indicate respect or formality in some cultures');
          break;
        case 'fast-speech-cultural-adaptation':
          norms.push('Fast speech patterns may be culturally normal - adjust expectations');
          break;
      }
    });
    
    return norms;
  }

  private calculateTextCoherence(transcript: string): number {
    // Simple coherence calculation based on sentence structure
    const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgWordsPerSentence = transcript.split(/\s+/).length / sentences.length;
    
    // Optimal range is 10-20 words per sentence
    if (avgWordsPerSentence >= 10 && avgWordsPerSentence <= 20) {
      return 1.0;
    } else if (avgWordsPerSentence < 5 || avgWordsPerSentence > 30) {
      return 0.3;
    } else {
      return 0.7;
    }
  }

  private calculateEmotionalAppropriateness(features: AudioFeatures): number {
    // Check if emotional expression matches content
    // This is a simplified heuristic
    const energyLevel = features.energy;
    const pitchStability = 1 - (features.spectralBandwidth / 1000);
    
    // Appropriate emotional expression should have moderate energy and stable pitch
    return Math.min((energyLevel * 0.6 + pitchStability * 0.4), 1);
  }

  async dispose(): Promise<void> {
    await this.audioProcessor.dispose();
    await this.speechToTextService.dispose();
    await this.emotionClassifier.dispose();
    await this.patternRecognizer.dispose();
  }
}

// Supporting classes
class SpeechToTextService {
  private recognition: any = null;

  async initialize(): Promise<void> {
    if ('webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';
    } else if ('SpeechRecognition' in window) {
      this.recognition = new (window as any).SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';
    }
  }

  async transcribe(audioBlob: Blob): Promise<string> {
    if (!this.recognition) {
      return '[Speech-to-text not available]';
    }

    return new Promise((resolve, reject) => {
      const audio = new Audio();
      audio.src = URL.createObjectURL(audioBlob);
      
      this.recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        resolve(transcript);
      };
      
      this.recognition.onerror = (error: any) => {
        console.warn('Speech recognition error:', error);
        resolve('[Transcription failed]');
      };
      
      // Start recognition
      try {
        this.recognition.start();
        audio.play();
      } catch (error) {
        resolve('[Transcription not available]');
      }
    });
  }

  async dispose(): Promise<void> {
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }
  }
}

class EmotionClassifier {
  async initialize(): Promise<void> {
    // Initialize emotion classification model
  }

  async analyzeTextEmotion(text: string): Promise<any> {
    // Simplified text emotion analysis
    const positiveWords = ['happy', 'love', 'great', 'wonderful', 'amazing', 'excited'];
    const negativeWords = ['sad', 'angry', 'hate', 'terrible', 'awful', 'frustrated'];
    
    const words = text.toLowerCase().split(/\s+/);
    const positiveCount = words.filter(word => positiveWords.includes(word)).length;
    const negativeCount = words.filter(word => negativeWords.includes(word)).length;
    
    const valence = (positiveCount - negativeCount) / words.length;
    
    return {
      valence: Math.max(-1, Math.min(1, valence)),
      confidence: 0.5, // Low confidence for simple algorithm
      intensity: Math.abs(valence),
      secondary: []
    };
  }

  async dispose(): Promise<void> {
    // Cleanup resources
  }
}

class PatternRecognizer {
  async initialize(): Promise<void> {
    // Initialize pattern recognition models
  }

  async extractPatterns(features: AudioFeatures, transcript: string): Promise<VoicePattern[]> {
    const patterns: VoicePattern[] = [];
    
    // Energy pattern
    patterns.push({
      type: 'prosodic',
      name: 'energy_level',
      value: features.energy,
      description: `Energy level: ${features.energy > 0.7 ? 'high' : features.energy > 0.3 ? 'moderate' : 'low'}`,
      trend: this.calculateTrend(features.energy, 0.5)
    });
    
    // Pitch pattern
    patterns.push({
      type: 'prosodic',
      name: 'pitch_stability',
      value: 1 - (features.spectralBandwidth / 1000),
      description: `Pitch stability: ${features.spectralBandwidth < 200 ? 'stable' : 'variable'}`,
      trend: this.calculateTrend(1 - (features.spectralBandwidth / 1000), 0.7)
    });
    
    // Speaking rate pattern (based on zero crossing rate)
    patterns.push({
      type: 'behavioral',
      name: 'speaking_rate',
      value: features.zeroCrossingRate * 10, // Normalize
      description: `Speaking rate: ${features.zeroCrossingRate > 0.08 ? 'fast' : features.zeroCrossingRate > 0.04 ? 'normal' : 'slow'}`,
      trend: this.calculateTrend(features.zeroCrossingRate * 10, 0.5)
    });
    
    return patterns;
  }

  private calculateTrend(value: number, baseline: number): VoicePattern['trend'] {
    if (value > baseline * 1.1) return 'increasing';
    if (value < baseline * 0.9) return 'decreasing';
    return 'stable';
  }

  async dispose(): Promise<void> {
    // Cleanup resources
  }
}