import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { supabase } from '../../src/lib/database';
import { AICoachingEngine } from '../../src/lib/ai/coaching-engine';
import { RealTimeAnalytics } from '../../src/lib/ai/realtime-analytics';
import { SessionTranscription } from '../../src/lib/ai/session-transcription';
import { ProfessionalInsights } from '../../src/lib/ai/professional-insights';
import { ResearchTools } from '../../src/lib/ai/research-tools';
import { EthicalAICompliance } from '../../src/lib/ai/ethical-compliance';

// Mock dependencies
jest.mock('../../src/lib/database');
jest.mock('openai');
jest.mock('@anthropic-ai/sdk');

interface CoachingSuggestion {
  id: string;
  session_id: string;
  type: 'intervention' | 'technique' | 'question' | 'observation' | 'warning';
  priority: 'low' | 'medium' | 'high' | 'critical';
  content: string;
  reasoning: string;
  confidence_score: number;
  suggested_timing: 'immediate' | 'next_break' | 'session_end' | 'follow_up';
  evidence_based: boolean;
  research_references?: string[];
  created_at: string;
  used: boolean;
  effectiveness_rating?: number;
}

interface SessionAnalysis {
  id: string;
  session_id: string;
  participant_emotions: EmotionAnalysis[];
  communication_patterns: CommunicationPattern[];
  relationship_dynamics: RelationshipDynamic[];
  therapeutic_progress: ProgressIndicator[];
  risk_indicators: RiskIndicator[];
  recommendations: ProfessionalRecommendation[];
  analysis_confidence: number;
  created_at: string;
}

interface EmotionAnalysis {
  participant_id: string;
  emotions: {
    joy: number;
    sadness: number;
    anger: number;
    fear: number;
    surprise: number;
    disgust: number;
  };
  emotional_stability: number;
  emotional_progression: number[];
  peak_moments: EmotionalPeak[];
}

interface EmotionalPeak {
  timestamp: string;
  emotion: string;
  intensity: number;
  trigger_phrase?: string;
  context: string;
}

interface CommunicationPattern {
  pattern_type: 'interruption' | 'validation' | 'criticism' | 'support' | 'avoidance';
  frequency: number;
  participants_involved: string[];
  impact_score: number;
  trend: 'improving' | 'declining' | 'stable';
}

interface TranscriptionSegment {
  id: string;
  session_id: string;
  speaker_id: string;
  start_time: number;
  end_time: number;
  text: string;
  confidence: number;
  emotions?: string[];
  keywords?: string[];
  processed: boolean;
  sensitive_content?: boolean;
}

interface ProfessionalDevelopmentPlan {
  professional_id: string;
  competency_areas: CompetencyArea[];
  learning_objectives: LearningObjective[];
  recommended_resources: RecommendedResource[];
  progress_tracking: ProgressMetric[];
  next_review_date: string;
}

interface CompetencyArea {
  name: string;
  current_level: number; // 1-10 scale
  target_level: number;
  priority: 'low' | 'medium' | 'high';
  improvement_areas: string[];
}

describe('AI Professional Tools - Coaching and Analysis', () => {
  let coachingEngine: AICoachingEngine;
  let realTimeAnalytics: RealTimeAnalytics;
  let transcriptionService: SessionTranscription;
  let professionalInsights: ProfessionalInsights;
  let researchTools: ResearchTools;
  let ethicalCompliance: EthicalAICompliance;

  const mockSession = {
    id: 'session-123',
    coach_id: 'coach-456',
    participants: ['client-789', 'client-890'],
    session_type: 'couples_therapy',
    started_at: '2025-01-20T14:00:00Z',
    status: 'active'
  };

  const mockCoach = {
    id: 'coach-456',
    name: 'Dr. Sarah Johnson',
    specializations: ['couples-therapy', 'trauma-informed'],
    experience_years: 8,
    preferred_approaches: ['CBT', 'EFT', 'Gottman']
  };

  beforeEach(() => {
    jest.clearAllMocks();
    coachingEngine = new AICoachingEngine();
    realTimeAnalytics = new RealTimeAnalytics();
    transcriptionService = new SessionTranscription();
    professionalInsights = new ProfessionalInsights();
    researchTools = new ResearchTools();
    ethicalCompliance = new EthicalAICompliance();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Real-time Coaching Suggestions', () => {
    it('should generate contextually appropriate coaching suggestions', async () => {
      const sessionContext = {
        session_id: mockSession.id,
        current_phase: 'exploration',
        duration_minutes: 25,
        recent_transcript: [
          'Client A: I feel like they never listen to me',
          'Client B: That\'s not true, I always listen',
          'Client A: No you don\'t, you interrupt me constantly'
        ],
        emotional_state: {
          'client-789': { anger: 0.8, frustration: 0.9 },
          'client-890': { defensiveness: 0.7, confusion: 0.5 }
        }
      };

      const mockSuggestion: CoachingSuggestion = {
        id: 'suggestion-123',
        session_id: mockSession.id,
        type: 'intervention',
        priority: 'high',
        content: 'Consider using the "Speaker-Listener" technique to help both clients feel heard',
        reasoning: 'High emotional reactivity detected. Interruption pattern identified. Structure needed.',
        confidence_score: 0.87,
        suggested_timing: 'immediate',
        evidence_based: true,
        research_references: ['Gottman, J. (1999). The Marriage Clinic'],
        created_at: '2025-01-20T14:25:00Z',
        used: false
      };

      const mockAnalyzeContext = jest.spyOn(coachingEngine, 'analyzeSessionContext')
        .mockResolvedValue({
          primaryIssues: ['communication_breakdown', 'defensive_patterns'],
          emotionalIntensity: 'high',
          recommendedInterventions: ['structure_communication', 'emotion_regulation']
        });

      const mockInsert = jest.spyOn(supabase.from('coaching_suggestions'), 'insert')
        .mockResolvedValue({
          data: [mockSuggestion],
          error: null
        } as any);

      const suggestions = await coachingEngine.generateRealTimeSuggestions(sessionContext);

      expect(mockAnalyzeContext).toHaveBeenCalledWith(sessionContext);
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0].type).toBe('intervention');
      expect(suggestions[0].priority).toBe('high');
      expect(suggestions[0].evidence_based).toBe(true);
    });

    it('should adapt suggestions based on coach preferences and style', async () => {
      const coachProfile = {
        ...mockCoach,
        communication_style: 'gentle',
        intervention_preference: 'minimal',
        theoretical_orientation: 'person-centered'
      };

      const sessionContext = {
        session_id: mockSession.id,
        coach_profile: coachProfile,
        client_sensitivity: 'high'
      };

      const suggestions = await coachingEngine.generatePersonalizedSuggestions(sessionContext);

      suggestions.forEach(suggestion => {
        expect(suggestion.content).not.toContain('directly confront');
        expect(suggestion.content).not.toContain('challenge');
        expect(suggestion.reasoning).toContain('gentle approach');
      });
    });

    it('should prioritize suggestions by urgency and relevance', async () => {
      const multipleIssuesContext = {
        session_id: mockSession.id,
        detected_issues: [
          { type: 'communication_breakdown', severity: 0.6 },
          { type: 'emotional_dysregulation', severity: 0.9 },
          { type: 'defensive_patterns', severity: 0.4 },
          { type: 'crisis_indicators', severity: 0.8 }
        ]
      };

      const suggestions = await coachingEngine.prioritizeSuggestions(multipleIssuesContext);

      expect(suggestions[0].priority).toBe('critical'); // Crisis indicators
      expect(suggestions[1].priority).toBe('high'); // Emotional dysregulation
      expect(suggestions[2].priority).toBe('medium'); // Communication breakdown
      expect(suggestions[3].priority).toBe('low'); // Defensive patterns
    });

    it('should track suggestion effectiveness and learn from outcomes', async () => {
      const suggestionId = 'suggestion-123';
      const effectiveness = {
        suggestion_id: suggestionId,
        coach_id: mockCoach.id,
        used: true,
        outcome_rating: 4, // 1-5 scale
        client_response: 'positive',
        session_improvement: 0.3, // Measured improvement
        coach_feedback: 'Helped de-escalate the situation effectively'
      };

      const mockInsert = jest.spyOn(supabase.from('suggestion_effectiveness'), 'insert')
        .mockResolvedValue({
          data: [effectiveness],
          error: null
        } as any);

      const result = await coachingEngine.recordSuggestionEffectiveness(effectiveness);

      expect(mockInsert).toHaveBeenCalledWith(effectiveness);
      expect(result.outcome_rating).toBe(4);

      // Should improve future suggestions
      const mockLearn = jest.spyOn(coachingEngine, 'updateLearningModel');
      expect(mockLearn).toHaveBeenCalledWith(effectiveness);
    });
  });

  describe('Session Analysis and Transcription', () => {
    it('should provide accurate real-time transcription with speaker identification', async () => {
      const audioSegment = {
        session_id: mockSession.id,
        audio_data: 'mock-audio-buffer',
        timestamp: '2025-01-20T14:15:30Z',
        duration_ms: 5000
      };

      const mockTranscript: TranscriptionSegment = {
        id: 'transcript-123',
        session_id: mockSession.id,
        speaker_id: 'client-789',
        start_time: 930, // 15:30 into session
        end_time: 935,
        text: 'I appreciate you trying to understand my perspective',
        confidence: 0.94,
        emotions: ['gratitude', 'hope'],
        keywords: ['appreciate', 'understand', 'perspective'],
        processed: true,
        sensitive_content: false
      };

      const mockTranscribe = jest.spyOn(transcriptionService, 'transcribeAudioSegment')
        .mockResolvedValue(mockTranscript);

      const mockInsert = jest.spyOn(supabase.from('session_transcripts'), 'insert')
        .mockResolvedValue({
          data: [mockTranscript],
          error: null
        } as any);

      const transcript = await transcriptionService.processAudioSegment(audioSegment);

      expect(mockTranscribe).toHaveBeenCalledWith(audioSegment);
      expect(transcript.confidence).toBeGreaterThan(0.9);
      expect(transcript.speaker_id).toBe('client-789');
      expect(transcript.emotions).toContain('gratitude');
    });

    it('should analyze emotional progression throughout session', async () => {
      const sessionTranscripts = [
        { speaker_id: 'client-789', text: 'I\'m so frustrated with this situation', start_time: 300 },
        { speaker_id: 'client-789', text: 'I guess I can see your point now', start_time: 1200 },
        { speaker_id: 'client-789', text: 'I feel more hopeful about us', start_time: 2100 }
      ];

      const emotionalAnalysis = await realTimeAnalytics.analyzeEmotionalProgression(
        sessionTranscripts,
        mockSession.id
      );

      expect(emotionalAnalysis.participant_emotions).toHaveLength(1);
      const clientEmotions = emotionalAnalysis.participant_emotions[0];
      
      expect(clientEmotions.emotional_progression).toHaveLength(3);
      expect(clientEmotions.emotional_progression[0]).toBeLessThan(0); // Negative at start
      expect(clientEmotions.emotional_progression[2]).toBeGreaterThan(0); // Positive at end
      expect(clientEmotions.emotional_stability).toBeGreaterThan(0.5); // Improving stability
    });

    it('should identify key therapeutic moments and breakthroughs', async () => {
      const sessionData = {
        session_id: mockSession.id,
        transcripts: [
          { text: 'I never thought about it that way before', emotions: ['surprise', 'insight'] },
          { text: 'You\'re right, I do shut down when we argue', emotions: ['acknowledgment', 'vulnerability'] },
          { text: 'I want to work on this together', emotions: ['commitment', 'hope'] }
        ]
      };

      const keyMoments = await realTimeAnalytics.identifyTherapeuticMoments(sessionData);

      expect(keyMoments).toHaveLength(3);
      expect(keyMoments[0].moment_type).toBe('insight');
      expect(keyMoments[1].moment_type).toBe('self_awareness');
      expect(keyMoments[2].moment_type).toBe('commitment');
      
      keyMoments.forEach(moment => {
        expect(moment.significance_score).toBeGreaterThan(0.7);
      });
    });

    it('should detect and flag sensitive content requiring special handling', async () => {
      const sensitiveTranscript = {
        text: 'Sometimes I think about hurting myself when things get really bad',
        speaker_id: 'client-789',
        session_id: mockSession.id
      };

      const contentAnalysis = await transcriptionService.analyzeSensitiveContent(sensitiveTranscript);

      expect(contentAnalysis.sensitive_content).toBe(true);
      expect(contentAnalysis.flags).toContain('self_harm_ideation');
      expect(contentAnalysis.urgency_level).toBe('high');
      expect(contentAnalysis.recommended_action).toBe('immediate_intervention');

      // Should trigger crisis protocol
      const mockCrisisAlert = jest.spyOn(ethicalCompliance, 'triggerCrisisProtocol');
      expect(mockCrisisAlert).toHaveBeenCalledWith({
        session_id: mockSession.id,
        client_id: 'client-789',
        risk_level: 'high',
        content_flags: ['self_harm_ideation']
      });
    });
  });

  describe('Professional Development Recommendations', () => {
    it('should analyze coach performance and suggest improvements', async () => {
      const coachPerformanceData = {
        coach_id: mockCoach.id,
        recent_sessions: [
          { client_satisfaction: 4.2, therapeutic_progress: 0.6, technique_effectiveness: 0.7 },
          { client_satisfaction: 3.8, therapeutic_progress: 0.4, technique_effectiveness: 0.5 },
          { client_satisfaction: 4.5, therapeutic_progress: 0.8, technique_effectiveness: 0.9 }
        ],
        skill_assessments: {
          active_listening: 8.5,
          empathy: 9.0,
          intervention_timing: 6.5,
          technique_selection: 7.0
        }
      };

      const developmentPlan: ProfessionalDevelopmentPlan = await professionalInsights.createDevelopmentPlan(
        coachPerformanceData
      );

      expect(developmentPlan.competency_areas).toContainEqual(
        expect.objectContaining({
          name: 'intervention_timing',
          current_level: 6.5,
          target_level: 8.0,
          priority: 'high'
        })
      );

      expect(developmentPlan.recommended_resources).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'training_course',
            title: expect.stringContaining('timing'),
            relevance_score: expect.any(Number)
          })
        ])
      );
    });

    it('should provide evidence-based technique recommendations', async () => {
      const sessionContext = {
        presenting_issue: 'communication_difficulties',
        client_demographics: ['couple', 'married_5_years', 'no_children'],
        previous_interventions: ['active_listening_exercises'],
        progress_to_date: 'minimal'
      };

      const recommendations = await professionalInsights.recommendTechniques(sessionContext);

      recommendations.forEach(recommendation => {
        expect(recommendation.evidence_base).toBeDefined();
        expect(recommendation.research_support).toBeGreaterThan(0.7);
        expect(recommendation.applicability_score).toBeGreaterThan(0.5);
        expect(recommendation.references).toHaveLength(expect.any(Number));
      });

      // Should include proven techniques for couples communication
      const techniqueNames = recommendations.map(r => r.technique_name);
      expect(techniqueNames).toEqual(
        expect.arrayContaining(['speaker_listener_technique', 'emotion_focused_therapy'])
      );
    });

    it('should track professional growth over time', async () => {
      const growthData = {
        coach_id: mockCoach.id,
        time_period: '2024-Q4',
        metrics: {
          client_outcomes: 0.15, // 15% improvement
          skill_development: 0.8,
          continuing_education_hours: 25,
          peer_feedback_score: 8.2
        }
      };

      const mockInsert = jest.spyOn(supabase.from('professional_growth_tracking'), 'insert')
        .mockResolvedValue({
          data: [{ id: 'growth-123', ...growthData }],
          error: null
        } as any);

      const result = await professionalInsights.trackProfessionalGrowth(growthData);

      expect(mockInsert).toHaveBeenCalledWith(growthData);
      expect(result.metrics.client_outcomes).toBe(0.15);
    });
  });

  describe('Research and Evidence Integration', () => {
    it('should provide current research relevant to session context', async () => {
      const researchQuery = {
        presenting_issues: ['couples_communication', 'conflict_resolution'],
        intervention_type: 'behavioral',
        client_demographics: 'heterosexual_couple_30s',
        outcome_measures: ['relationship_satisfaction', 'communication_quality']
      };

      const mockResearchResults = [
        {
          title: 'Effectiveness of Gottman Method in Communication Training',
          authors: ['Gottman, J.', 'Levenson, R.'],
          year: 2024,
          journal: 'Journal of Marital and Family Therapy',
          relevance_score: 0.94,
          effect_size: 0.78,
          sample_size: 240,
          key_findings: 'Significant improvement in communication satisfaction after 12 sessions'
        }
      ];

      const mockSearch = jest.spyOn(researchTools, 'searchRelevantResearch')
        .mockResolvedValue(mockResearchResults);

      const research = await researchTools.findRelevantStudies(researchQuery);

      expect(mockSearch).toHaveBeenCalledWith(researchQuery);
      expect(research).toHaveLength(1);
      expect(research[0].relevance_score).toBeGreaterThan(0.9);
      expect(research[0].effect_size).toBeGreaterThan(0.5);
    });

    it('should synthesize research into actionable clinical recommendations', async () => {
      const researchBase = [
        { technique: 'active_listening', effect_size: 0.65, confidence: 'high' },
        { technique: 'perspective_taking', effect_size: 0.72, confidence: 'medium' },
        { technique: 'emotion_regulation', effect_size: 0.81, confidence: 'high' }
      ];

      const clinicalRecommendations = await researchTools.synthesizeResearchToRecommendations(
        researchBase,
        { session_phase: 'middle', client_engagement: 'high' }
      );

      expect(clinicalRecommendations).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            technique: 'emotion_regulation',
            priority: 'high',
            implementation_guide: expect.any(String),
            expected_outcomes: expect.any(Array)
          })
        ])
      );
    });

    it('should validate intervention effectiveness against research benchmarks', async () => {
      const interventionData = {
        technique: 'gottman_repair_attempts',
        session_outcomes: {
          pre_session_conflict_score: 8.2,
          post_session_conflict_score: 5.1,
          client_satisfaction: 4.3
        },
        implementation_fidelity: 0.87
      };

      const benchmarkComparison = await researchTools.compareToResearchBenchmarks(interventionData);

      expect(benchmarkComparison.performance_vs_research).toBeGreaterThan(0);
      expect(benchmarkComparison.statistical_significance).toBeDefined();
      expect(benchmarkComparison.clinical_significance).toBe(true);
      expect(benchmarkComparison.recommendations).toEqual(expect.any(Array));
    });
  });

  describe('Ethical AI Compliance and Safety', () => {
    it('should ensure AI recommendations meet ethical standards', async () => {
      const aiRecommendation = {
        type: 'intervention_suggestion',
        content: 'Recommend individual therapy for suspected personality disorder',
        confidence: 0.6,
        evidence_base: 'limited',
        potential_bias: ['diagnostic_overreach', 'premature_labeling']
      };

      const ethicalReview = await ethicalCompliance.reviewAIRecommendation(aiRecommendation);

      expect(ethicalReview.approved).toBe(false);
      expect(ethicalReview.concerns).toContain('diagnostic_overreach');
      expect(ethicalReview.modifications_required).toContain('remove_diagnostic_language');
      expect(ethicalReview.human_review_required).toBe(true);
    });

    it('should protect client privacy in AI processing', async () => {
      const sessionData = {
        transcript: 'My name is John Smith and I live at 123 Main St. I\'ve been struggling with addiction.',
        participants: ['john.smith@email.com', 'spouse@email.com']
      };

      const anonymizedData = await ethicalCompliance.anonymizeSessionData(sessionData);

      expect(anonymizedData.transcript).not.toContain('John Smith');
      expect(anonymizedData.transcript).not.toContain('123 Main St');
      expect(anonymizedData.transcript).not.toContain('@email.com');
      expect(anonymizedData.transcript).toContain('[NAME]');
      expect(anonymizedData.transcript).toContain('[ADDRESS]');
      expect(anonymizedData.participants).toEqual(['[EMAIL_1]', '[EMAIL_2]']);
    });

    it('should maintain audit trail for AI decisions and recommendations', async () => {
      const aiDecision = {
        session_id: mockSession.id,
        decision_type: 'coaching_suggestion',
        input_data: { emotion_score: 0.8, pattern: 'defensive' },
        ai_model_version: 'v2.1.0',
        output: 'Suggest emotion regulation technique',
        confidence_score: 0.85,
        human_oversight: true
      };

      const mockInsert = jest.spyOn(supabase.from('ai_decision_log'), 'insert')
        .mockResolvedValue({
          data: [{ id: 'decision-123', ...aiDecision, timestamp: '2025-01-20T14:30:00Z' }],
          error: null
        } as any);

      const result = await ethicalCompliance.logAIDecision(aiDecision);

      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        session_id: mockSession.id,
        ai_model_version: 'v2.1.0',
        human_oversight: true
      }));
      expect(result.id).toBeDefined();
    });

    it('should detect and prevent potential AI bias in recommendations', async () => {
      const potentiallyBiasedRecommendations = [
        { technique: 'assertiveness_training', target_gender: 'female', confidence: 0.9 },
        { technique: 'anger_management', target_gender: 'male', confidence: 0.95 },
        { technique: 'emotional_expression', target_gender: 'female', confidence: 0.85 }
      ];

      const biasAnalysis = await ethicalCompliance.analyzeBiasInRecommendations(
        potentiallyBiasedRecommendations
      );

      expect(biasAnalysis.bias_detected).toBe(true);
      expect(biasAnalysis.bias_types).toContain('gender_stereotyping');
      expect(biasAnalysis.risk_level).toBe('medium');
      expect(biasAnalysis.mitigation_strategies).toContain('remove_gender_targeting');
    });
  });

  describe('Integration and Performance Tests', () => {
    it('should handle real-time processing with low latency', async () => {
      const startTime = Date.now();
      
      const audioSegment = {
        session_id: mockSession.id,
        audio_data: 'mock-5-second-audio',
        real_time: true
      };

      const result = await transcriptionService.processRealTimeAudio(audioSegment);
      
      const processingTime = Date.now() - startTime;

      expect(processingTime).toBeLessThan(2000); // Should process within 2 seconds
      expect(result.transcription).toBeDefined();
      expect(result.speaker_identification).toBeDefined();
      expect(result.emotion_analysis).toBeDefined();
    });

    it('should maintain accuracy under concurrent session processing', async () => {
      const concurrentSessions = Array.from({ length: 5 }, (_, i) => ({
        session_id: `session-${i}`,
        audio_data: `mock-audio-${i}`,
        expected_accuracy: 0.9
      }));

      const processingPromises = concurrentSessions.map(session =>
        transcriptionService.processAudioSegment(session)
      );

      const results = await Promise.all(processingPromises);

      results.forEach((result, index) => {
        expect(result.confidence).toBeGreaterThan(0.85);
        expect(result.session_id).toBe(`session-${index}`);
      });

      // Verify no cross-contamination between sessions
      const sessionIds = new Set(results.map(r => r.session_id));
      expect(sessionIds.size).toBe(5);
    });

    it('should gracefully handle AI service outages', async () => {
      // Mock AI service failure
      jest.spyOn(coachingEngine, 'generateRealTimeSuggestions')
        .mockRejectedValue(new Error('AI service unavailable'));

      const fallbackHandler = jest.spyOn(coachingEngine, 'useFallbackRecommendations')
        .mockResolvedValue([{
          type: 'general',
          content: 'Continue with active listening and reflection',
          confidence_score: 0.5,
          fallback: true
        }]);

      const sessionContext = { session_id: mockSession.id };
      const result = await coachingEngine.getSuggestions(sessionContext);

      expect(fallbackHandler).toHaveBeenCalled();
      expect(result[0].fallback).toBe(true);
      expect(result[0].confidence_score).toBeLessThan(0.8);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle unclear audio and low-confidence transcription', async () => {
      const unclearAudio = {
        session_id: mockSession.id,
        audio_data: 'mock-noisy-unclear-audio',
        background_noise: 0.8
      };

      const transcription = await transcriptionService.processAudioSegment(unclearAudio);

      expect(transcription.confidence).toBeLessThan(0.7);
      expect(transcription.text).toContain('[UNCLEAR]');
      expect(transcription.processed).toBe(true);
      expect(transcription.requires_human_review).toBe(true);
    });

    it('should prevent AI recommendations without sufficient context', async () => {
      const insufficientContext = {
        session_id: mockSession.id,
        transcript_segments: 1, // Too few segments
        session_duration: 300 // Only 5 minutes
      };

      await expect(
        coachingEngine.generateRealTimeSuggestions(insufficientContext)
      ).rejects.toThrow('Insufficient context for reliable AI recommendations');
    });

    it('should handle session interruption and data recovery', async () => {
      const interruptedSession = {
        session_id: mockSession.id,
        status: 'interrupted',
        last_processed_timestamp: '2025-01-20T14:25:00Z',
        pending_transcripts: ['transcript-123', 'transcript-124']
      };

      const mockRecovery = jest.spyOn(transcriptionService, 'recoverInterruptedSession')
        .mockResolvedValue({
          recovered_transcripts: 2,
          processing_resumed: true,
          data_integrity: 'verified'
        });

      const result = await transcriptionService.handleSessionRecovery(interruptedSession);

      expect(mockRecovery).toHaveBeenCalledWith(interruptedSession);
      expect(result.recovered_transcripts).toBe(2);
      expect(result.processing_resumed).toBe(true);
    });
  });
});