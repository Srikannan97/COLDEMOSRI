import { supabase } from '../supabase';
import { logger } from '../logger';
import type { AnalysisWorkflowStatus, AgenticProcessingQueue, WorkflowConfiguration } from '../../types/workflow';

export class AgenticAnalysisManager {
  private static instance: AgenticAnalysisManager;
  private processingQueue: Map<string, AgenticProcessingQueue> = new Map();
  private activeProcesses: Map<string, Promise<any>> = new Map();
  private config: WorkflowConfiguration;

  private constructor(config?: Partial<WorkflowConfiguration>) {
    this.config = {
      enable_background_processing: true,
      enable_real_time_updates: true,
      max_concurrent_analyses: 3,
      default_analysis_timeout: 300000, // 5 minutes
      retry_configuration: {
        max_retries: 3,
        retry_delay: 5000,
        exponential_backoff: true
      },
      notification_preferences: {
        email_notifications: true,
        browser_notifications: true,
        mobile_push: false
      },
      ...config
    };
  }

  public static getInstance(config?: Partial<WorkflowConfiguration>): AgenticAnalysisManager {
    if (!AgenticAnalysisManager.instance) {
      AgenticAnalysisManager.instance = new AgenticAnalysisManager(config);
    }
    return AgenticAnalysisManager.instance;
  }

  public async initializeUserAnalysis(
    userId: string,
    analysisType: 'psychological' | 'palmistry' | 'astrology' | 'numerology' | 'handwriting' | 'voice' | 'comprehensive_psychological',
    inputData: any,
    priority: 'low' | 'medium' | 'high' | 'urgent' = 'medium'
  ): Promise<string> {
    try {
      // Create analysis workflow status record
      const workflowStatus: Omit<AnalysisWorkflowStatus, 'id' | 'created_at' | 'updated_at'> = {
        user_id: userId,
        analysis_type: analysisType,
        status: 'pending',
        progress_percentage: 0,
        started_at: new Date().toISOString()
      };

      const { data: statusRecord, error: statusError } = await supabase
        .from('analysis_workflow_status')
        .insert(workflowStatus)
        .select()
        .single();

      if (statusError) throw statusError;

      // Add to processing queue
      const queueItem: Omit<AgenticProcessingQueue, 'id' | 'created_at' | 'updated_at'> = {
        user_id: userId,
        analysis_type: analysisType,
        priority,
        status: 'queued',
        input_data: inputData,
        retry_count: 0,
        max_retries: this.config.retry_configuration.max_retries,
        estimated_duration: this.getEstimatedDuration(analysisType)
      };

      const { data: queueRecord, error: queueError } = await supabase
        .from('agentic_processing_queue')
        .insert(queueItem)
        .select()
        .single();

      if (queueError) throw queueError;

      // Start background processing if enabled
      if (this.config.enable_background_processing) {
        this.processAnalysisQueue();
      }

      // Send real-time update
      if (this.config.enable_real_time_updates) {
        await this.sendRealtimeUpdate(userId, 'analysis_started', {
          analysis_type: analysisType,
          status: 'pending',
          queue_id: queueRecord.id
        });
      }

      logger.info('analysis_workflow', `Analysis ${analysisType} initialized for user ${userId}`, {
        statusId: statusRecord.id,
        queueId: queueRecord.id
      });

      return statusRecord.id;

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to initialize analysis ${analysisType} for user ${userId}`, error);
      throw error;
    }
  }

  public async processAnalysisQueue(): Promise<void> {
    try {
      // Get queued items with priority ordering
      const { data: queueItems, error } = await supabase
        .from('agentic_processing_queue')
        .select('*')
        .eq('status', 'queued')
        .order('priority', { ascending: false })
        .order('created_at', { ascending: true })
        .limit(this.config.max_concurrent_analyses);

      if (error) throw error;
      if (!queueItems || queueItems.length === 0) return;

      // Process each queued item
      for (const item of queueItems) {
        if (this.activeProcesses.size < this.config.max_concurrent_analyses) {
          const processPromise = this.processAnalysisItem(item);
          this.activeProcesses.set(item.id, processPromise);
          
          // Clean up completed processes
          processPromise.finally(() => {
            this.activeProcesses.delete(item.id);
          });
        }
      }

    } catch (error: any) {
      logger.error('analysis_workflow', 'Failed to process analysis queue', error);
    }
  }

  private async processAnalysisItem(queueItem: AgenticProcessingQueue): Promise<void> {
    try {
      // Update queue item to processing
      await supabase
        .from('agentic_processing_queue')
        .update({
          status: 'processing',
          processing_start_time: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', queueItem.id);

      // Update workflow status to processing
      await supabase
        .from('analysis_workflow_status')
        .update({
          status: 'processing',
          progress_percentage: 10,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', queueItem.user_id)
        .eq('analysis_type', queueItem.analysis_type);

      // Send real-time update
      await this.sendRealtimeUpdate(queueItem.user_id, 'analysis_progress', {
        analysis_type: queueItem.analysis_type,
        status: 'processing',
        progress: 10
      });

      // Perform the actual analysis (delegated to specific analysis engines)
      const analysisResult = await this.performAnalysis(queueItem.analysis_type, queueItem.input_data, queueItem.user_id);

      // Update completion status
      await this.completeAnalysis(queueItem, analysisResult);

    } catch (error: any) {
      await this.handleAnalysisError(queueItem, error);
    }
  }

  private async performAnalysis(analysisType: string, inputData: any, userId: string): Promise<any> {
    // This method delegates to specific analysis engines
    // Each analysis type has its own processing logic
    
    switch (analysisType) {
      case 'psychological':
        return this.performPsychologicalAnalysis(inputData, userId);
      case 'comprehensive_psychological':
        return this.performComprehensivePsychologicalAnalysis(inputData, userId);
      case 'palmistry':
        return this.performPalmistryAnalysis(inputData, userId);
      case 'astrology':
        return this.performAstrologyAnalysis(inputData, userId);
      case 'numerology':
        return this.performNumerologyAnalysis(inputData, userId);
      case 'handwriting':
        return this.performHandwritingAnalysis(inputData, userId);
      default:
        throw new Error(`Unsupported analysis type: ${analysisType}`);
    }
  }

  private async performPsychologicalAnalysis(inputData: any, userId: string): Promise<any> {
    // Mock implementation - replace with actual psychological analysis logic
    await this.updateAnalysisProgress(userId, 'psychological', 50);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    await this.updateAnalysisProgress(userId, 'psychological', 90);
    
    return {
      personality_traits: ['openness', 'conscientiousness', 'extraversion'],
      emotional_intelligence: 85,
      communication_style: 'collaborative',
      relationship_readiness: 78
    };
  }

  private async performPalmistryAnalysis(inputData: any, userId: string): Promise<any> {
    // Mock implementation - replace with actual palmistry analysis logic
    await this.updateAnalysisProgress(userId, 'palmistry', 30);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 15000));
    
    await this.updateAnalysisProgress(userId, 'palmistry', 80);
    
    return {
      life_lines: 'strong and clear',
      heart_line: 'indicates emotional stability',
      head_line: 'shows analytical thinking',
      spiritual_insights: ['intuitive', 'empathetic']
    };
  }

  private async performAstrologyAnalysis(inputData: any, userId: string): Promise<any> {
    // Mock implementation - replace with actual astrology analysis logic
    await this.updateAnalysisProgress(userId, 'astrology', 40);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 12000));
    
    await this.updateAnalysisProgress(userId, 'astrology', 85);
    
    return {
      sun_sign: inputData.sun_sign || 'Leo',
      moon_sign: 'Virgo',
      rising_sign: 'Gemini',
      compatibility_factors: ['venus_placement', 'mars_alignment'],
      spiritual_path: 'growth-oriented'
    };
  }

  private async performNumerologyAnalysis(inputData: any, userId: string): Promise<any> {
    // Mock implementation - replace with actual numerology analysis logic
    await this.updateAnalysisProgress(userId, 'numerology', 60);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 8000));
    
    await this.updateAnalysisProgress(userId, 'numerology', 95);
    
    return {
      life_path_number: 7,
      expression_number: 3,
      soul_urge_number: 9,
      personality_insights: ['analytical', 'spiritual', 'communicative']
    };
  }

  private async performHandwritingAnalysis(inputData: any, userId: string): Promise<any> {
    // Mock implementation - replace with actual handwriting analysis logic
    await this.updateAnalysisProgress(userId, 'handwriting', 35);

    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 20000));

    await this.updateAnalysisProgress(userId, 'handwriting', 90);

    return {
      personality_traits: ['detail-oriented', 'creative', 'independent'],
      emotional_state: 'balanced',
      communication_style: 'thoughtful',
      relationship_indicators: ['commitment-focused', 'empathetic']
    };
  }

  private async performComprehensivePsychologicalAnalysis(inputData: any, userId: string): Promise<any> {
    await this.updateAnalysisProgress(userId, 'comprehensive_psychological', 10);

    try {
      // Import the WorldClassAssessmentEngine
      const { WorldClassAssessmentEngine } = await import('../assessments/WorldClassAssessmentEngine');

      await this.updateAnalysisProgress(userId, 'comprehensive_psychological', 20);

      // Get existing spiritual data if available
      const existingSpiritualData = await this.getExistingSpiritualData(userId);

      await this.updateAnalysisProgress(userId, 'comprehensive_psychological', 30);

      // Get existing assessment data if available
      const existingAssessmentData = await this.getExistingAssessmentData(userId);

      await this.updateAnalysisProgress(userId, 'comprehensive_psychological', 50);

      // Conduct the comprehensive assessment
      const profile = await WorldClassAssessmentEngine.conductComprehensiveAssessment(
        inputData,
        existingSpiritualData,
        existingAssessmentData
      );

      await this.updateAnalysisProgress(userId, 'comprehensive_psychological', 80);

      // Store the comprehensive profile in the database
      await this.storeComprehensiveProfile(userId, profile);

      await this.updateAnalysisProgress(userId, 'comprehensive_psychological', 95);

      // Generate AI coaching recommendations
      const coachingRecommendations = await this.generateCoachingRecommendations(userId, profile);

      await this.updateAnalysisProgress(userId, 'comprehensive_psychological', 100);

      return {
        ...profile,
        coaching_recommendations: coachingRecommendations,
        analysis_metadata: {
          analysis_type: 'comprehensive_psychological',
          completion_date: new Date().toISOString(),
          version: '2.0'
        }
      };

    } catch (error: any) {
      logger.error('analysis_workflow', `Comprehensive psychological analysis failed for user ${userId}`, error);
      throw error;
    }
  }

  private async getExistingSpiritualData(userId: string): Promise<any> {
    try {
      const { data: spiritualProfile, error: spiritualError } = await supabase
        .from('user_spiritual_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      const { data: astrologyData, error: astrologyError } = await supabase
        .from('astro_analysis')
        .select('*')
        .eq('user_id', userId)
        .single();

      const { data: palmistryData, error: palmistryError } = await supabase
        .from('palmistry_analysis')
        .select('*')
        .eq('user_id', userId)
        .single();

      return {
        spiritual_profile: spiritualProfile,
        astrology_analysis: astrologyData,
        palmistry_analysis: palmistryData
      };
    } catch (error: any) {
      logger.info('analysis_workflow', `No existing spiritual data found for user ${userId}`);
      return null;
    }
  }

  private async getExistingAssessmentData(userId: string): Promise<any> {
    try {
      const { data: assessmentData, error } = await supabase
        .from('personality_assessments')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      return assessmentData;
    } catch (error: any) {
      logger.info('analysis_workflow', `No existing assessment data found for user ${userId}`);
      return null;
    }
  }

  private async storeComprehensiveProfile(userId: string, profile: any): Promise<void> {
    try {
      // Store in comprehensive_personality_profiles table
      await supabase
        .from('comprehensive_personality_profiles')
        .upsert({
          user_id: userId,
          personality_dimensions: profile.personality_dimensions,
          emotional_intelligence: profile.emotional_intelligence,
          cognitive_patterns: profile.cognitive_patterns,
          relationship_dynamics: profile.relationship_dynamics,
          compatibility_insights: profile.compatibility_insights,
          summary: profile.summary,
          overall_score: profile.overall_score,
          assessment_metadata: profile.assessment_metadata,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      // Update individual_user_profiles completion status
      await supabase
        .from('individual_user_profiles')
        .update({
          psychological_assessment_completed: true,
          comprehensive_analysis_completed: true,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to store comprehensive profile for user ${userId}`, error);
      throw error;
    }
  }

  private async generateCoachingRecommendations(userId: string, profile: any): Promise<any> {
    try {
      // Generate AI-powered coaching recommendations based on the comprehensive profile
      const recommendations = {
        immediate_actions: [],
        relationship_focus_areas: [],
        personal_growth_priorities: [],
        communication_improvements: [],
        compatibility_enhancement_tips: []
      };

      // Based on personality dimensions
      const personalityDimensions = profile.personality_dimensions;

      // Low conscientiousness recommendations
      if (personalityDimensions.conscientiousness?.score < 60) {
        recommendations.personal_growth_priorities.push({
          area: 'Organization & Planning',
          suggestion: 'Develop daily routines and use planning tools to improve goal achievement',
          priority: 'medium',
          timeframe: '2-4 weeks'
        });
      }

      // Low emotional stability recommendations
      if (personalityDimensions.emotional_stability?.score < 60) {
        recommendations.immediate_actions.push({
          area: 'Stress Management',
          suggestion: 'Practice mindfulness and stress-reduction techniques daily',
          priority: 'high',
          timeframe: '1-2 weeks'
        });
      }

      // Based on relationship dynamics
      const relationshipDynamics = profile.relationship_dynamics;

      // Attachment style recommendations
      if (relationshipDynamics.attachment_style?.primary_style === 'anxious') {
        recommendations.relationship_focus_areas.push({
          area: 'Attachment Security',
          suggestion: 'Work on building self-confidence and trusting in relationship stability',
          priority: 'high',
          timeframe: '1-3 months'
        });
      }

      // Communication style recommendations
      const communicationStyle = relationshipDynamics.communication_style;
      if (communicationStyle?.directness < 60) {
        recommendations.communication_improvements.push({
          area: 'Direct Communication',
          suggestion: 'Practice expressing needs and feelings more directly and clearly',
          priority: 'medium',
          timeframe: '3-6 weeks'
        });
      }

      // Compatibility enhancement based on top strengths and development areas
      if (profile.summary?.development_areas) {
        profile.summary.development_areas.forEach((area: string) => {
          recommendations.compatibility_enhancement_tips.push({
            area: area,
            suggestion: `Focus on developing ${area} to improve relationship compatibility`,
            priority: 'medium',
            timeframe: '1-3 months'
          });
        });
      }

      return recommendations;

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to generate coaching recommendations for user ${userId}`, error);
      return {
        immediate_actions: [],
        relationship_focus_areas: [],
        personal_growth_priorities: [],
        communication_improvements: [],
        compatibility_enhancement_tips: []
      };
    }
  }

  private async updateAnalysisProgress(userId: string, analysisType: string, progress: number): Promise<void> {
    try {
      await supabase
        .from('analysis_workflow_status')
        .update({
          progress_percentage: progress,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('analysis_type', analysisType);

      // Send real-time update
      await this.sendRealtimeUpdate(userId, 'analysis_progress', {
        analysis_type: analysisType,
        progress: progress
      });

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to update progress for ${analysisType}`, error);
    }
  }

  private async completeAnalysis(queueItem: AgenticProcessingQueue, result: any): Promise<void> {
    const completionTime = new Date().toISOString();
    
    try {
      // Update queue item to completed
      await supabase
        .from('agentic_processing_queue')
        .update({
          status: 'completed',
          result_data: result,
          processing_end_time: completionTime,
          actual_duration: Date.now() - new Date(queueItem.processing_start_time || queueItem.created_at).getTime(),
          updated_at: completionTime
        })
        .eq('id', queueItem.id);

      // Update workflow status to completed
      await supabase
        .from('analysis_workflow_status')
        .update({
          status: 'completed',
          progress_percentage: 100,
          completed_at: completionTime,
          updated_at: completionTime
        })
        .eq('user_id', queueItem.user_id)
        .eq('analysis_type', queueItem.analysis_type);

      // Update individual profile completion status
      await this.updateProfileCompletionStatus(queueItem.user_id, queueItem.analysis_type);

      // Send real-time completion update
      await this.sendRealtimeUpdate(queueItem.user_id, 'analysis_completed', {
        analysis_type: queueItem.analysis_type,
        status: 'completed',
        result: result
      });

      logger.info('analysis_workflow', `Analysis ${queueItem.analysis_type} completed for user ${queueItem.user_id}`);

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to complete analysis ${queueItem.analysis_type}`, error);
      throw error;
    }
  }

  private async handleAnalysisError(queueItem: AgenticProcessingQueue, error: any): Promise<void> {
    const shouldRetry = queueItem.retry_count < queueItem.max_retries;
    
    try {
      if (shouldRetry) {
        // Retry with exponential backoff
        const retryDelay = this.config.retry_configuration.exponential_backoff
          ? this.config.retry_configuration.retry_delay * Math.pow(2, queueItem.retry_count)
          : this.config.retry_configuration.retry_delay;

        setTimeout(async () => {
          await supabase
            .from('agentic_processing_queue')
            .update({
              status: 'queued',
              retry_count: queueItem.retry_count + 1,
              updated_at: new Date().toISOString()
            })
            .eq('id', queueItem.id);

          this.processAnalysisQueue();
        }, retryDelay);

      } else {
        // Mark as failed
        await supabase
          .from('agentic_processing_queue')
          .update({
            status: 'failed',
            updated_at: new Date().toISOString()
          })
          .eq('id', queueItem.id);

        await supabase
          .from('analysis_workflow_status')
          .update({
            status: 'failed',
            error_message: error.message,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', queueItem.user_id)
          .eq('analysis_type', queueItem.analysis_type);
      }

      logger.error('analysis_workflow', `Analysis error for ${queueItem.analysis_type}`, {
        error: error.message,
        shouldRetry,
        retryCount: queueItem.retry_count
      });

    } catch (updateError: any) {
      logger.error('analysis_workflow', 'Failed to handle analysis error', updateError);
    }
  }

  private async updateProfileCompletionStatus(userId: string, analysisType: string): Promise<void> {
    try {
      const updateField = `${analysisType}_analysis_completed`;
      
      await supabase
        .from('individual_user_profiles')
        .update({
          [updateField]: true,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      // Recalculate profile completeness score
      await supabase.rpc('calculate_profile_completeness', { user_id: userId });

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to update profile completion status for ${analysisType}`, error);
    }
  }

  private async sendRealtimeUpdate(userId: string, eventType: string, payload: any): Promise<void> {
    try {
      if (!this.config.enable_real_time_updates) return;

      // Send to Supabase Realtime channel
      await supabase.channel(`user_${userId}`).send({
        type: 'broadcast',
        event: eventType,
        payload: {
          user_id: userId,
          timestamp: new Date().toISOString(),
          ...payload
        }
      });

      // Store realtime status update for persistence
      await supabase
        .from('realtime_status_updates')
        .insert({
          user_id: userId,
          event_type: eventType,
          payload: payload,
          timestamp: new Date().toISOString()
        });

    } catch (error: any) {
      logger.error('analysis_workflow', 'Failed to send realtime update', error);
    }
  }

  private getEstimatedDuration(analysisType: string): number {
    // Return estimated duration in milliseconds
    const durations = {
      psychological: 15000,  // 15 seconds
      comprehensive_psychological: 45000,  // 45 seconds
      palmistry: 20000,      // 20 seconds
      astrology: 18000,      // 18 seconds
      numerology: 12000,     // 12 seconds
      handwriting: 25000     // 25 seconds
    };

    return durations[analysisType as keyof typeof durations] || 15000;
  }

  public async getUserAnalysisProgress(userId: string): Promise<any> {
    try {
      const { data: statusData, error } = await supabase
        .from('analysis_workflow_status')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return statusData || [];
    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to get analysis progress for user ${userId}`, error);
      throw error;
    }
  }

  public async cancelAnalysis(userId: string, analysisType: string): Promise<void> {
    try {
      // Cancel queue item
      await supabase
        .from('agentic_processing_queue')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('analysis_type', analysisType)
        .in('status', ['queued', 'processing']);

      // Update workflow status
      await supabase
        .from('analysis_workflow_status')
        .update({
          status: 'failed',
          error_message: 'Cancelled by user',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('analysis_type', analysisType)
        .in('status', ['pending', 'processing']);

      logger.info('analysis_workflow', `Analysis ${analysisType} cancelled for user ${userId}`);

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to cancel analysis ${analysisType} for user ${userId}`, error);
      throw error;
    }
  }

  public async retryAnalysis(userId: string, analysisType: string): Promise<void> {
    try {
      logger.info('analysis_workflow', `Retrying analysis ${analysisType} for user ${userId}`);

      // Get the failed analysis data
      const { data: queueData, error: queueError } = await supabase
        .from('agentic_processing_queue')
        .select('*')
        .eq('user_id', userId)
        .eq('analysis_type', analysisType)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (queueError && queueError.code !== 'PGRST116') {
        throw queueError;
      }

      // If no queue item exists, create a new one
      if (!queueData) {
        // Get input data from the spiritual analysis tables
        const inputData = await this.getAnalysisInputData(userId, analysisType);

        if (!inputData) {
          throw new Error(`No input data found for ${analysisType} analysis`);
        }

        // Initialize a new analysis
        await this.initializeUserAnalysis(userId, analysisType as any, inputData, 'high');

      } else {
        // Reset existing queue item
        await supabase
          .from('agentic_processing_queue')
          .update({
            status: 'queued',
            retry_count: queueData.retry_count + 1,
            processing_start_time: null,
            processing_end_time: null,
            updated_at: new Date().toISOString()
          })
          .eq('id', queueData.id);

        // Start processing the queue
        this.processAnalysisQueue();
      }

      logger.info('analysis_workflow', `Analysis retry initiated for ${analysisType} - user ${userId}`);

    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to retry analysis ${analysisType} for user ${userId}`, error);
      throw error;
    }
  }

  private async getAnalysisInputData(userId: string, analysisType: string): Promise<any> {
    try {
      switch (analysisType) {
        case 'astrology': {
          const { data, error } = await supabase
            .from('astro_analysis')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) return null;

          return {
            birthDate: data.birth_date,
            birthTime: data.birth_time,
            birthLocation: data.birth_location,
            timeAccuracy: data.time_accuracy,
            interests: data.interests || [],
            relationshipQuestions: data.relationship_questions || ''
          };
        }

        case 'palmistry': {
          const { data, error } = await supabase
            .from('palmistry_analysis')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) return null;

          return {
            dominantHand: data.dominant_hand,
            images: {
              leftPalm: data.left_palm_image_url,
              rightPalm: data.right_palm_image_url
            },
            experienceLevel: data.experience_level,
            interests: data.interests || [],
            relationshipCuriosity: data.relationship_curiosity || ''
          };
        }

        case 'numerology': {
          const { data, error } = await supabase
            .from('user_spiritual_profiles')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) return null;

          return {
            birthDate: data.birth_date,
            fullBirthName: data.full_birth_name,
            currentName: data.current_name,
            relationshipChallenges: data.relationship_challenges || ''
          };
        }

        case 'handwriting': {
          const { data, error } = await supabase
            .from('user_spiritual_profiles')
            .select('*')
            .eq('user_id', userId)
            .single();

          if (error) return null;

          return {
            writingSamples: data.writing_samples || {},
            preferredHand: data.preferred_hand || 'right',
            writingStyle: data.writing_style || 'normal',
            writingSpeed: data.writing_speed || 'medium',
            pressureLevel: data.pressure_level || 'medium'
          };
        }

        default:
          return null;
      }
    } catch (error: any) {
      logger.error('analysis_workflow', `Failed to get input data for ${analysisType}`, error);
      return null;
    }
  }
}

export const analysisManager = AgenticAnalysisManager.getInstance();