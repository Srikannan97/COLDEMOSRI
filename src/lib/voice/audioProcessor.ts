import { AudioFeatures, AudioProcessingConfig, EmotionalState, StressLevel, CommunicationStyle } from '../../types/voice';

export class AudioProcessor {
  private audioContext: AudioContext | null = null;
  private analyzer: AnalyserNode | null = null;
  private config: AudioProcessingConfig;

  constructor(config: AudioProcessingConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: this.config.sampleRate,
      });
      
      this.analyzer = this.audioContext.createAnalyser();
      this.analyzer.fftSize = this.config.bufferSize;
      this.analyzer.smoothingTimeConstant = 0.8;
    } catch (error) {
      throw new Error(`Failed to initialize audio context: ${error}`);
    }
  }

  async processAudioBuffer(audioBuffer: ArrayBuffer): Promise<AudioFeatures> {
    if (!this.audioContext) {
      throw new Error('Audio context not initialized');
    }

    const audioData = await this.audioContext.decodeAudioData(audioBuffer);
    const channelData = audioData.getChannelData(0);

    return this.extractAudioFeatures(channelData, audioData.sampleRate);
  }

  private extractAudioFeatures(samples: Float32Array, sampleRate: number): AudioFeatures {
    const fftSize = 2048;
    const features: AudioFeatures = {
      mfcc: this.calculateMFCC(samples, sampleRate),
      spectralCentroid: this.calculateSpectralCentroid(samples),
      spectralBandwidth: this.calculateSpectralBandwidth(samples),
      spectralRolloff: this.calculateSpectralRolloff(samples),
      zeroCrossingRate: this.calculateZeroCrossingRate(samples),
      fundamentalFrequency: this.calculateFundamentalFrequency(samples, sampleRate),
      harmonicsRatio: this.calculateHarmonicsRatio(samples, sampleRate),
      spectralFlux: this.calculateSpectralFlux(samples),
      energy: this.calculateEnergy(samples)
    };

    return features;
  }

  private calculateMFCC(samples: Float32Array, sampleRate: number): number[] {
    // Simplified MFCC calculation - in production, use a proper MFCC library
    const fft = this.performFFT(samples);
    const melFilters = this.createMelFilterBank(fft.length / 2, sampleRate);
    const mfcc: number[] = [];

    for (let i = 0; i < 13; i++) {
      let sum = 0;
      for (let j = 0; j < melFilters.length; j++) {
        sum += Math.log(Math.max(fft[j] * melFilters[j], 1e-10)) * Math.cos((Math.PI * i * (j + 0.5)) / melFilters.length);
      }
      mfcc.push(sum);
    }

    return mfcc;
  }

  private performFFT(samples: Float32Array): Float32Array {
    // Simplified FFT - use a proper FFT library in production
    const N = samples.length;
    const fft = new Float32Array(N);
    
    for (let k = 0; k < N / 2; k++) {
      let real = 0, imag = 0;
      for (let n = 0; n < N; n++) {
        const angle = -2 * Math.PI * k * n / N;
        real += samples[n] * Math.cos(angle);
        imag += samples[n] * Math.sin(angle);
      }
      fft[k] = Math.sqrt(real * real + imag * imag);
    }
    
    return fft;
  }

  private createMelFilterBank(numFilters: number, sampleRate: number): number[] {
    // Simplified mel filter bank creation
    const melFilters = new Array(numFilters).fill(0).map((_, i) => {
      return Math.exp(-0.5 * Math.pow((i - numFilters / 2) / (numFilters / 6), 2));
    });
    
    return melFilters;
  }

  private calculateSpectralCentroid(samples: Float32Array): number {
    const fft = this.performFFT(samples);
    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < fft.length; i++) {
      numerator += i * fft[i];
      denominator += fft[i];
    }

    return denominator > 0 ? numerator / denominator : 0;
  }

  private calculateSpectralBandwidth(samples: Float32Array): number {
    const fft = this.performFFT(samples);
    const centroid = this.calculateSpectralCentroid(samples);
    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < fft.length; i++) {
      numerator += Math.pow(i - centroid, 2) * fft[i];
      denominator += fft[i];
    }

    return denominator > 0 ? Math.sqrt(numerator / denominator) : 0;
  }

  private calculateSpectralRolloff(samples: Float32Array): number {
    const fft = this.performFFT(samples);
    const totalEnergy = fft.reduce((sum, val) => sum + val, 0);
    const threshold = 0.85 * totalEnergy;
    let cumulativeEnergy = 0;

    for (let i = 0; i < fft.length; i++) {
      cumulativeEnergy += fft[i];
      if (cumulativeEnergy >= threshold) {
        return i / fft.length;
      }
    }

    return 1.0;
  }

  private calculateZeroCrossingRate(samples: Float32Array): number {
    let crossings = 0;
    for (let i = 1; i < samples.length; i++) {
      if ((samples[i] >= 0) !== (samples[i - 1] >= 0)) {
        crossings++;
      }
    }
    return crossings / (samples.length - 1);
  }

  private calculateFundamentalFrequency(samples: Float32Array, sampleRate: number): number {
    // Autocorrelation-based pitch detection
    const autocorr = this.autocorrelation(samples);
    const minPeriod = Math.floor(sampleRate / 800); // 800 Hz max
    const maxPeriod = Math.floor(sampleRate / 80);  // 80 Hz min

    let maxCorr = 0;
    let bestPeriod = 0;

    for (let period = minPeriod; period < Math.min(maxPeriod, autocorr.length); period++) {
      if (autocorr[period] > maxCorr) {
        maxCorr = autocorr[period];
        bestPeriod = period;
      }
    }

    return bestPeriod > 0 ? sampleRate / bestPeriod : 0;
  }

  private autocorrelation(samples: Float32Array): Float32Array {
    const result = new Float32Array(samples.length);
    for (let lag = 0; lag < samples.length; lag++) {
      let correlation = 0;
      for (let i = 0; i < samples.length - lag; i++) {
        correlation += samples[i] * samples[i + lag];
      }
      result[lag] = correlation;
    }
    return result;
  }

  private calculateHarmonicsRatio(samples: Float32Array, sampleRate: number): number {
    const f0 = this.calculateFundamentalFrequency(samples, sampleRate);
    if (f0 === 0) return 0;

    const fft = this.performFFT(samples);
    const fundamentalBin = Math.round((f0 * fft.length * 2) / sampleRate);
    
    let harmonicEnergy = 0;
    let totalEnergy = 0;

    for (let i = 0; i < fft.length; i++) {
      totalEnergy += fft[i] * fft[i];
      
      // Check if this bin is close to a harmonic
      for (let h = 1; h <= 5; h++) {
        const harmonicBin = fundamentalBin * h;
        if (Math.abs(i - harmonicBin) <= 2) {
          harmonicEnergy += fft[i] * fft[i];
          break;
        }
      }
    }

    return totalEnergy > 0 ? harmonicEnergy / totalEnergy : 0;
  }

  private calculateSpectralFlux(samples: Float32Array): number {
    const fft = this.performFFT(samples);
    // For real spectral flux, you'd need the previous frame's FFT
    // This is a simplified version
    let flux = 0;
    for (let i = 1; i < fft.length; i++) {
      const diff = fft[i] - fft[i - 1];
      if (diff > 0) {
        flux += diff;
      }
    }
    return flux / fft.length;
  }

  private calculateEnergy(samples: Float32Array): number {
    let energy = 0;
    for (let i = 0; i < samples.length; i++) {
      energy += samples[i] * samples[i];
    }
    return Math.sqrt(energy / samples.length);
  }

  analyzeEmotionalState(features: AudioFeatures): EmotionalState {
    // Emotion classification based on audio features
    const { mfcc, spectralCentroid, energy, fundamentalFrequency } = features;

    // Simplified emotion detection algorithm
    const arousal = this.calculateArousal(energy, spectralCentroid, features.zeroCrossingRate);
    const valence = this.calculateValence(mfcc, fundamentalFrequency, features.harmonicsRatio);

    let primary: EmotionalState['primary'];
    let intensity = Math.min(Math.sqrt(arousal * arousal + valence * valence), 1);

    if (arousal > 0.7) {
      primary = valence > 0.3 ? 'excited' : 'angry';
    } else if (arousal < 0.3) {
      primary = valence > 0.3 ? 'calm' : 'sad';
    } else {
      primary = valence > 0.5 ? 'happy' : valence < -0.3 ? 'anxious' : 'neutral';
    }

    return {
      primary,
      secondary: this.getSecondaryEmotions(arousal, valence),
      confidence: this.calculateEmotionConfidence(features),
      intensity,
      valence,
      arousal
    };
  }

  private calculateArousal(energy: number, spectralCentroid: number, zcr: number): number {
    // High energy, high spectral centroid, and high zero crossing rate indicate high arousal
    return Math.min((energy * 0.4 + spectralCentroid * 0.4 + zcr * 0.2) / 1000, 1);
  }

  private calculateValence(mfcc: number[], f0: number, harmonicsRatio: number): number {
    // Positive valence correlated with higher harmonics ratio and certain MFCC patterns
    const mfccVariance = this.calculateVariance(mfcc);
    return Math.max(Math.min((harmonicsRatio * 0.5 + (1 - mfccVariance) * 0.3 + (f0 - 150) / 200 * 0.2), 1), -1);
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  private getSecondaryEmotions(arousal: number, valence: number): string[] {
    const secondary: string[] = [];
    
    if (arousal > 0.8) secondary.push('energetic');
    if (arousal < 0.2) secondary.push('tired');
    if (valence > 0.8) secondary.push('joyful');
    if (valence < -0.8) secondary.push('distressed');
    if (Math.abs(valence) < 0.3 && arousal > 0.5) secondary.push('confused');

    return secondary;
  }

  private calculateEmotionConfidence(features: AudioFeatures): number {
    // Confidence based on feature consistency and energy levels
    const energyConfidence = Math.min(features.energy * 2, 1);
    const harmonicConfidence = features.harmonicsRatio;
    const spectralConfidence = Math.min(features.spectralCentroid / 2000, 1);
    
    return (energyConfidence + harmonicConfidence + spectralConfidence) / 3;
  }

  analyzeStressLevel(features: AudioFeatures, transcript?: string): StressLevel {
    const indicators: any[] = [];
    let stressScore = 0;

    // Vocal tension analysis
    const vocalTension = this.analyzeVocalTension(features);
    if (vocalTension.severity > 0.3) {
      indicators.push(vocalTension);
      stressScore += vocalTension.severity * 0.3;
    }

    // Speech rate analysis (would need timing information)
    const speechRate = this.analyzeSpeechRate(features, transcript);
    if (speechRate.severity > 0.3) {
      indicators.push(speechRate);
      stressScore += speechRate.severity * 0.2;
    }

    // Pitch variation analysis
    const pitchVariation = this.analyzePitchVariation(features);
    if (pitchVariation.severity > 0.3) {
      indicators.push(pitchVariation);
      stressScore += pitchVariation.severity * 0.25;
    }

    // Breathing pattern analysis
    const breathingPattern = this.analyzeBreathingPattern(features);
    if (breathingPattern.severity > 0.3) {
      indicators.push(breathingPattern);
      stressScore += breathingPattern.severity * 0.25;
    }

    let level: StressLevel['level'];
    if (stressScore < 0.3) level = 'low';
    else if (stressScore < 0.6) level = 'moderate';
    else if (stressScore < 0.8) level = 'high';
    else level = 'critical';

    return {
      level,
      indicators,
      confidence: this.calculateStressConfidence(indicators),
      interventionSuggested: level === 'high' || level === 'critical',
      interventionType: this.suggestIntervention(level, indicators)
    };
  }

  private analyzeVocalTension(features: AudioFeatures): any {
    // High spectral centroid and low harmonics ratio can indicate vocal tension
    const tension = (features.spectralCentroid / 2000) * (1 - features.harmonicsRatio);
    return {
      type: 'vocal_tension',
      severity: Math.min(tension, 1),
      description: `Vocal tension detected with severity ${(tension * 100).toFixed(1)}%`
    };
  }

  private analyzeSpeechRate(features: AudioFeatures, transcript?: string): any {
    // Simplified speech rate analysis based on zero crossing rate
    const rapidSpeech = features.zeroCrossingRate > 0.1 ? features.zeroCrossingRate : 0;
    return {
      type: 'speech_rate',
      severity: Math.min(rapidSpeech * 5, 1),
      description: `Speech rate appears ${rapidSpeech > 0.08 ? 'elevated' : 'normal'}`
    };
  }

  private analyzePitchVariation(features: AudioFeatures): any {
    // High spectral bandwidth can indicate pitch instability
    const variation = Math.min(features.spectralBandwidth / 500, 1);
    return {
      type: 'pitch_variation',
      severity: variation,
      description: `Pitch variation level: ${(variation * 100).toFixed(1)}%`
    };
  }

  private analyzeBreathingPattern(features: AudioFeatures): any {
    // Low energy segments might indicate breathing issues
    const breathingIrregularity = features.energy < 0.1 ? (0.1 - features.energy) * 10 : 0;
    return {
      type: 'breathing_pattern',
      severity: Math.min(breathingIrregularity, 1),
      description: `Breathing pattern analysis: ${breathingIrregularity > 0.3 ? 'irregular' : 'normal'}`
    };
  }

  private calculateStressConfidence(indicators: any[]): number {
    if (indicators.length === 0) return 1.0;
    const avgSeverity = indicators.reduce((sum, ind) => sum + ind.severity, 0) / indicators.length;
    return Math.min(avgSeverity + 0.3, 1.0);
  }

  private suggestIntervention(level: StressLevel['level'], indicators: any[]): StressLevel['interventionType'] {
    if (level === 'critical') return 'professional_help';
    if (level === 'high') {
      const hasBreathingIssues = indicators.some(i => i.type === 'breathing_pattern');
      return hasBreathingIssues ? 'breathing' : 'partner_support';
    }
    return 'pause';
  }

  analyzeCommunicationStyle(features: AudioFeatures, transcript?: string): CommunicationStyle {
    const pace = this.analyzePace(features);
    const volume = this.analyzeVolume(features);
    const tone = this.analyzeTone(features);
    const clarity = this.analyzeClarity(features);
    const engagement = this.analyzeEngagement(features, transcript);

    return {
      tone,
      pace,
      volume,
      clarity,
      engagement,
      empathy: this.analyzeEmpathy(features, transcript),
      assertiveness: this.analyzeAssertiveness(features, transcript)
    };
  }

  private analyzePace(features: AudioFeatures): CommunicationStyle['pace'] {
    const zcr = features.zeroCrossingRate;
    if (zcr > 0.12) return 'fast';
    if (zcr < 0.05) return 'slow';
    if (zcr > 0.08) return 'varied';
    return 'normal';
  }

  private analyzeVolume(features: AudioFeatures): CommunicationStyle['volume'] {
    const energy = features.energy;
    if (energy > 0.8) return 'loud';
    if (energy < 0.2) return 'quiet';
    if (features.spectralFlux > 0.1) return 'varied';
    return 'normal';
  }

  private analyzeTone(features: AudioFeatures): CommunicationStyle['tone'] {
    const f0 = features.fundamentalFrequency;
    const harmonics = features.harmonicsRatio;
    
    if (f0 > 200 && harmonics > 0.6) return 'playful';
    if (f0 < 120 && harmonics > 0.7) return 'serious';
    if (harmonics > 0.8) return 'intimate';
    if (features.spectralCentroid > 1500) return 'professional';
    return f0 > 160 ? 'casual' : 'formal';
  }

  private analyzeClarity(features: AudioFeatures): number {
    // High harmonics ratio and appropriate energy indicate good clarity
    return Math.min((features.harmonicsRatio * 0.7 + features.energy * 0.3), 1);
  }

  private analyzeEngagement(features: AudioFeatures, transcript?: string): number {
    // Engagement based on energy variation and spectral flux
    const energyVariation = features.spectralFlux;
    const baseEngagement = Math.min(features.energy + energyVariation, 1);
    
    // If transcript available, check for engagement markers
    if (transcript) {
      const questionMarks = (transcript.match(/\?/g) || []).length;
      const exclamations = (transcript.match(/!/g) || []).length;
      const engagementBonus = Math.min((questionMarks + exclamations) * 0.1, 0.3);
      return Math.min(baseEngagement + engagementBonus, 1);
    }
    
    return baseEngagement;
  }

  private analyzeEmpathy(features: AudioFeatures, transcript?: string): number {
    // Lower pitch with good harmonics can indicate empathetic tone
    const f0 = features.fundamentalFrequency;
    const harmonics = features.harmonicsRatio;
    
    let empathyScore = 0;
    if (f0 < 180 && f0 > 100) empathyScore += 0.3; // Calm pitch range
    if (harmonics > 0.6) empathyScore += 0.3; // Warm tone
    if (features.energy > 0.3 && features.energy < 0.7) empathyScore += 0.2; // Moderate energy
    
    // Transcript-based empathy markers
    if (transcript) {
      const empathyWords = ['understand', 'feel', 'sorry', 'support', 'care', 'listen'];
      const empathyMatches = empathyWords.filter(word => 
        transcript.toLowerCase().includes(word)
      ).length;
      empathyScore += Math.min(empathyMatches * 0.05, 0.2);
    }
    
    return Math.min(empathyScore, 1);
  }

  private analyzeAssertiveness(features: AudioFeatures, transcript?: string): number {
    // Higher energy and clearer articulation can indicate assertiveness
    const energy = features.energy;
    const clarity = features.harmonicsRatio;
    
    let assertivenessScore = energy * 0.5 + clarity * 0.3;
    
    if (transcript) {
      const assertiveWords = ['will', 'need', 'want', 'believe', 'think', 'should'];
      const assertiveMatches = assertiveWords.filter(word => 
        transcript.toLowerCase().includes(word)
      ).length;
      assertivenessScore += Math.min(assertiveMatches * 0.03, 0.2);
    }
    
    return Math.min(assertivenessScore, 1);
  }

  dispose(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.analyzer = null;
  }
}