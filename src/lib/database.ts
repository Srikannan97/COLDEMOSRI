import { supabase } from './supabase';
import { isCoach, isAdmin } from './config';
import type { 
  AppUser, 
  Couple, 
  CoupleMembers, 
  Assessment, 
  Question, 
  Submission, 
  Response,
  Consents,
  Message,
  CoachingPlan,
  CoachingTask,
  PartnerMessage,
  RelationshipAnalysis,
  PalmistrySubmission,
  AstrologyBirthdata,
  NumerologyProfile,
  ProgressTracking,
  UserProfile
} from '../types/database';

// Export supabase for use in other components
export { supabase };

// Server-side operations client
export const callTherapyOperation = async (operation: string, data: any, accessToken?: string) => {
  try {
    let token = accessToken;
    
    if (!token) {
      const { data: { session } } = await supabase.auth.getSession();
      token = session?.access_token;
    }
    
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(`${supabase.supabaseUrl}/functions/v1/therapy-portal-operations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        operation,
        data,
        userToken: token
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Operation failed');
    }

    return result.data;
  } catch (error) {
    console.error('Therapy operation failed:', error);
    throw error;
  }
};

// User Profile Management
export const createUserProfile = async (authUser: any, userData: any = {}, accessToken?: string) => {
  // Use server-side operation with retry mechanism for auth token issues
  const maxRetries = 3;
  const retryDelay = 1000; // 1 second
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await callTherapyOperation('create_user_profile', {
        userData
      }, accessToken);
    } catch (error: any) {
      console.log(`Profile creation attempt ${attempt}/${maxRetries}:`, error.message);
      
      // Retry only on authorization errors
      if (error.message?.includes('Unauthorized') && attempt < maxRetries) {
        console.log(`Retrying in ${retryDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
        continue;
      }
      
      // If it's not an auth error or we've exhausted retries, throw the error
      throw error;
    }
  }
};

// Couple Management
export const createCouple = async (authUser: any, userData: any) => {
  // Use server-side operation for couple creation with profiles
  return await callTherapyOperation('create_couple_with_profiles', {
    userData: userData
  });
};

export const joinCouple = async (pairCode: string, authUser: any, userData: any) => {
  // Use server-side operation for joining couple with profiles
  return await callTherapyOperation('join_couple_with_profiles', {
    pairCode: pairCode,
    userData: userData
  });
};

export const addCoupleCreator = async (coupleId: string, userId: string) => {
  const { data, error } = await supabase
    .from('couple_members')
    .insert({
      couple_id: coupleId,
      user_id: userId,
      label: 'A'
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getCoupleMembers = async (coupleId: string) => {
  try {
    const { data, error } = await supabase
      .from('couple_members')
      .select(`
        *,
        user_profiles (
          id,
          first_name,
          last_name,
          email
        )
      `)
      .eq('couple_id', coupleId);

    if (error) {
      if (error.code === '42P17') {
        throw new Error('Database configuration error: Infinite recursion in policies. Please contact support.');
      }
      throw error;
    }
    return data || [];
  } catch (error) {
    console.error('Failed to get couple members:', error);
    throw error;
  }
};

// Assessment System
export const getActiveAssessment = async () => {
  const { data, error } = await supabase
    .from('assessments')
    .select(`
      *,
      questions (
        *,
        question_options (*)
      )
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error) throw error;
  return data;
};

export const createSubmission = async (assessmentId: string, userId: string) => {
  try {
    // Check if submission already exists
    const { data: existing, error: existingError } = await supabase
      .from('submissions')
      .select('*')
      .eq('assessment_id', assessmentId)
      .eq('user_id', userId)
      .single();

    if (existingError && existingError.code !== 'PGRST116') {
      console.error('Error checking existing submission:', existingError);
      
      // Handle the infinite recursion policy error
      if (existingError.code === '42P17' && existingError.message?.includes('infinite recursion')) {
        throw new Error('Database policy error: The couple_members table has recursive policies. Please contact support.');
      }
      
      throw existingError;
    }
    
    if (existing) {
      return existing;
    }

    const { data, error } = await supabase
      .from('submissions')
      .insert({
        assessment_id: assessmentId,
        user_id: userId,
        status: 'in_progress'
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating submission:', error);
      
      // Handle policy errors
      if (error.code === '42P17' && error.message?.includes('infinite recursion')) {
        throw new Error('Database policy error: Cannot create submission due to recursive policies. Please contact support.');
      }
      
      throw error;
    }
    return data;
  } catch (error) {
    console.error('Failed to create submission:', error);
    throw error;
  }
};

export const saveResponse = async (
  assessmentId: string,
  submissionId: string,
  questionId: string,
  userId: string,
  value: number | string
) => {
  const responseData = {
    assessment_id: assessmentId,
    submission_id: submissionId,
    question_id: questionId,
    user_id: userId,
    ...(typeof value === 'number' ? { value_numeric: value } : { value_text: value })
  };

  const { data, error } = await supabase
    .from('responses')
    .upsert(responseData, {
      onConflict: 'submission_id,question_id'
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const completeSubmission = async (submissionId: string) => {
  const { data, error } = await supabase
    .from('submissions')
    .update({
      status: 'complete',
      completed_at: new Date().toISOString()
    })
    .eq('id', submissionId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Consent Management
export const saveConsents = async (coupleId: string, userId: string, consents: Partial<Consents>) => {
  console.log('Saving consents:', { coupleId, userId, consents });
  
  const { data, error } = await supabase
    .from('consents')
    .upsert({
      couple_id: coupleId,
      user_id: userId,
      ...consents
    }, {
      onConflict: 'couple_id,user_id'
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to save consents:', error);
    throw error;
  }
  
  console.log('Consents saved successfully:', data);
  return data;
};

export const getConsents = async (coupleId: string, userId: string) => {
  const { data, error } = await supabase
    .from('consents')
    .select('*')
    .eq('couple_id', coupleId)
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
};

// Coaching Plans & Tasks
export const getCoachingPlan = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('coaching_plans')
    .select(`
      *,
      coaching_tasks (*)
    `)
    .eq('couple_id', coupleId)
    .eq('is_active', true)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
};

export const createCoachingPlan = async (planData: {
  couple_id: string;
  plan_type: string;
  title: string;
  description: string;
  priority_domains: string[];
  duration_weeks: number;
  created_by?: string;
}) => {
  const { data, error } = await supabase
    .from('coaching_plans')
    .insert(planData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getTasksForPartner = async (coupleId: string, userId: string) => {
  const { data, error } = await supabase
    .from('coaching_tasks')
    .select('*')
    .eq('couple_id', coupleId)
    .eq('assigned_to', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const updateTaskProgress = async (taskId: string, progress: number, notes?: string) => {
  const updateData: any = { 
    progress_percentage: progress,
    updated_at: new Date().toISOString()
  };
  
  if (notes) updateData.partner_notes = notes;
  if (progress === 100) {
    updateData.status = 'completed';
    updateData.completed_at = new Date().toISOString();
  } else if (progress > 0) {
    updateData.status = 'in_progress';
  }

  const { data, error } = await supabase
    .from('coaching_tasks')
    .update(updateData)
    .eq('id', taskId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const createCoachingTask = async (taskData: {
  coaching_plan_id: string;
  couple_id: string;
  assigned_to: string;
  title: string;
  description: string;
  task_type?: string;
  priority?: string;
  due_date?: string;
  estimated_duration?: number;
  coach_notes?: string;
}) => {
  const { data, error } = await supabase
    .from('coaching_tasks')
    .insert(taskData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Messaging System
export const sendMessage = async (
  coupleId: string,
  fromUserId: string,
  toUserId: string,
  content: string,
  messageType: string = 'coaching_feedback'
) => {
  const { data, error } = await supabase
    .from('partner_messages')
    .insert({
      couple_id: coupleId,
      from_user_id: fromUserId,
      to_user_id: toUserId,
      content: content,
      message_type: messageType
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getMessagesForCouple = async (coupleId: string, userId?: string) => {
  let query = supabase
    .from('partner_messages')
    .select(`
      *,
      from_user:user_profiles!from_user_id(id, first_name, last_name, role),
      to_user:user_profiles!to_user_id(id, first_name, last_name, role)
    `)
    .eq('couple_id', coupleId);

  if (userId) {
    query = query.or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`);
  }

  const { data, error } = await query.order('created_at', { ascending: true });

  if (error) throw error;
  return data;
};

export const markMessageAsRead = async (messageId: string) => {
  const { data, error } = await supabase
    .from('partner_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('id', messageId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Analysis & Insights
export const createRelationshipAnalysis = async (analysisData: {
  couple_id: string;
  assessment_id?: string;
  domain_scores: any;
  risk_index: number;
  overall_compatibility: number;
  strengths: string[];
  growth_areas: string[];
  recommendations: string;
}) => {
  const { data, error } = await supabase
    .from('relationship_analysis')
    .insert(analysisData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getCoupleAnalysis = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('relationship_analysis')
    .select('*')
    .eq('couple_id', coupleId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
};

// Views for Partner Domain Scores
export const getPartnerDomainScores = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('v_partner_domain_scores')
    .select('*')
    .eq('couple_id', coupleId);

  if (error) throw error;
  return data;
};

export const getCoupleRiskIndex = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('v_couple_risk_index')
    .select('*')
    .eq('couple_id', coupleId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
};

export const getCoupleGaps = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('v_couple_domain_gaps')
    .select('*')
    .eq('couple_id', coupleId)
    .order('gap', { ascending: false });

  if (error) throw error;
  return data;
};

// Coach Analytics
export const getCouplesForCoach = async () => {
  const { data, error } = await supabase
    .from('couples')
    .select(`
      *,
      couple_members!inner(
        user_id,
        label,
        user_profiles!inner(
          first_name,
          last_name,
          email
        )
      )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const getAssessmentsForCouple = async (coupleId: string) => {
  // Get submissions for couple members
  const { data: members, error: membersError } = await supabase
    .from('couple_members')
    .select('user_id')
    .eq('couple_id', coupleId);

  if (membersError) throw membersError;

  if (!members || members.length === 0) return [];

  const userIds = members.map(m => m.user_id);

  const { data, error } = await supabase
    .from('submissions')
    .select(`
      *,
      assessments (*)
    `)
    .in('user_id', userIds);

  if (error) throw error;
  return data || [];
};

// Spiritual Insights
export const savePalmistrySubmission = async (
  coupleId: string,
  userId: string,
  palmData: {
    dominantHand: string;
    leftPalmPath?: string;
    rightPalmPath?: string;
    notes?: string;
    additionalData?: any;
  }
) => {
  const { data, error } = await supabase
    .from('palmistry_submissions')
    .insert({
      couple_id: coupleId,
      user_id: userId,
      dominant_hand: palmData.dominantHand,
      left_palm_path: palmData.leftPalmPath,
      right_palm_path: palmData.rightPalmPath,
      notes: palmData.notes
    })
    .select()
    .single();

  // Save additional palmistry data if provided
  if (palmData.additionalData) {
    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        entity_type: 'palmistry_additional',
        entity_id: coupleId,
        file_name: `palmistry_context_${userId}.json`,
        file_url: JSON.stringify(palmData.additionalData),
        description: 'Additional palmistry analysis context and preferences'
      });
  }
  if (error) throw error;
  return data;
};

export const saveAstrologyData = async (
  coupleId: string,
  userId: string,
  astrologyData: {
    dob: string;
    tob: string;
    pob: string;
    tzOffset: number;
    additionalData?: any;
  }
) => {
  const { data, error } = await supabase
    .from('astrology_birthdata')
    .insert({
      couple_id: coupleId,
      user_id: userId,
      dob: astrologyData.dob,
      tob: astrologyData.tob,
      pob: astrologyData.pob,
      tz_offset_minutes: astrologyData.tzOffset
    })
    .select()
    .single();

  // Save additional astrology data if provided
  if (astrologyData.additionalData) {
    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        entity_type: 'astrology_additional',
        entity_id: coupleId,
        file_name: `astrology_context_${userId}.json`,
        file_url: JSON.stringify(astrologyData.additionalData),
        description: 'Additional astrology context and preferences'
      });
  }
  if (error) throw error;
  return data;
};

export const saveNumerologyProfile = async (
  coupleId: string,
  userId: string,
  numerologyData: {
    dob: string;
    fullBirthName: string;
    currentName?: string;
    lifePath: number;
    expression: number;
    soulUrge: number;
    summary: string;
    additionalData?: any;
  }
) => {
  const { data, error } = await supabase
    .from('numerology_profiles')
    .insert({
      couple_id: coupleId,
      user_id: userId,
      dob: numerologyData.dob,
      life_path: numerologyData.lifePath,
      expression: numerologyData.expression,
      soul_urge: numerologyData.soulUrge,
      summary: numerologyData.summary
    })
    .select()
    .single();

  // Save additional numerology data if provided
  if (numerologyData.additionalData) {
    await supabase
      .from('document_attachments')
      .insert({
        user_id: userId,
        entity_type: 'numerology_additional',
        entity_id: coupleId,
        file_name: `numerology_details_${userId}.json`,
        file_url: JSON.stringify({
          fullBirthName: numerologyData.fullBirthName,
          currentName: numerologyData.currentName,
          ...numerologyData.additionalData
        }),
        description: 'Comprehensive numerology analysis data'
      });
  }
  if (error) throw error;
  return data;
};

export const saveHandwritingData = async (
  coupleId: string,
  userId: string,
  handwritingData: {
    samples: {
      emotional: string;
      conflict: string;
      future: string;
      daily: string;
      signature: string;
    };
    writingDetails: {
      preferredHand: string;
      writingStyle: string;
      writingSpeed: string;
      pressureLevel: string;
    };
    questions: any;
    emotionalPatterns?: string[];
    conflictWritingStyle?: string;
    analysisGoals?: string;
    relationshipFocus?: string;
  }
) => {
  // Store comprehensive handwriting data
  const { data, error } = await supabase
    .from('document_attachments')
    .insert({
      user_id: userId,
      entity_type: 'handwriting_sample',
      entity_id: coupleId,
      file_name: `handwriting_analysis_${userId}.json`,
      file_url: JSON.stringify(handwritingData),
      description: 'Comprehensive handwriting samples and analysis data for relationship-focused graphology'
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Generic attachment saver (e.g., face photo, handwriting photo)
export const saveAttachment = async (
  userId: string,
  coupleId: string,
  entityType: string,
  fileName: string,
  fileUrl: string,
  description?: string
) => {
  const { data, error } = await supabase
    .from('document_attachments')
    .insert({
      user_id: userId,
      entity_type: entityType,
      entity_id: coupleId,
      file_name: fileName,
      file_url: fileUrl,
      description: description || null
    })
    .select()
    .single();
  if (error) throw error;
  return data;
};

// Enhanced Spiritual Data Collection with Comprehensive Context
export const saveComprehensivePalmistryData = async (
  coupleId: string,
  userId: string,
  palmData: {
    dominantHand: string;
    dominantHandReason: string;
    leftPalmPath?: string;
    rightPalmPath?: string;
    notes?: string;
    personalityInterests: string[];
    relationshipCuriosity: string;
    previousExperience: string;
    analysisGoals: string;
    specificQuestions: string;
  }
) => {
  // Save base palmistry data
  const { data: submission, error } = await supabase
    .from('palmistry_submissions')
    .insert({
      couple_id: coupleId,
      user_id: userId,
      dominant_hand: palmData.dominantHand,
      left_palm_path: palmData.leftPalmPath,
      right_palm_path: palmData.rightPalmPath,
      notes: palmData.notes
    })
    .select()
    .single();

  if (error) throw error;

  // Save comprehensive context data
  await supabase
    .from('document_attachments')
    .insert({
      user_id: userId,
      entity_type: 'palmistry_context',
      entity_id: coupleId,
      file_name: `palmistry_comprehensive_${userId}.json`,
      file_url: JSON.stringify({
        dominantHandReason: palmData.dominantHandReason,
        personalityInterests: palmData.personalityInterests,
        relationshipCuriosity: palmData.relationshipCuriosity,
        previousExperience: palmData.previousExperience,
        analysisGoals: palmData.analysisGoals,
        specificQuestions: palmData.specificQuestions,
        dataCollectedAt: new Date().toISOString()
      }),
      description: 'Comprehensive palmistry analysis context and user preferences'
    });

  return submission;
};

export const saveComprehensiveAstrologyData = async (
  coupleId: string,
  userId: string,
  astrologyData: {
    dob: string;
    tob: string;
    pob: string;
    tzOffset: number;
    birthTimeAccuracy: string;
    astrologyInterests: string[];
    previousExperience: string;
    relationshipQuestions: string;
    specificInterests: string;
    lifeEvents: string;
  }
) => {
  // Save base astrology data
  const { data: birthdata, error } = await supabase
    .from('astrology_birthdata')
    .insert({
      couple_id: coupleId,
      user_id: userId,
      dob: astrologyData.dob,
      tob: astrologyData.tob,
      pob: astrologyData.pob,
      tz_offset_minutes: astrologyData.tzOffset
    })
    .select()
    .single();

  if (error) throw error;

  // Save comprehensive context
  await supabase
    .from('document_attachments')
    .insert({
      user_id: userId,
      entity_type: 'astrology_context',
      entity_id: coupleId,
      file_name: `astrology_comprehensive_${userId}.json`,
      file_url: JSON.stringify({
        birthTimeAccuracy: astrologyData.birthTimeAccuracy,
        astrologyInterests: astrologyData.astrologyInterests,
        previousExperience: astrologyData.previousExperience,
        relationshipQuestions: astrologyData.relationshipQuestions,
        specificInterests: astrologyData.specificInterests,
        lifeEvents: astrologyData.lifeEvents,
        dataCollectedAt: new Date().toISOString()
      }),
      description: 'Comprehensive astrology analysis context and user preferences'
    });

  return birthdata;
};

export const saveComprehensiveNumerologyData = async (
  coupleId: string,
  userId: string,
  numerologyData: {
    dob: string;
    fullBirthName: string;
    currentName: string;
    lifePath: number;
    expression: number;
    soulUrge: number;
    summary: string;
    nameChangeHistory: string;
    lifeEvents: string;
    relationshipChallenges: string;
    numerologyInterests: string[];
    previousExperience: string;
    specificNumbers: string;
  }
) => {
  // Save base numerology data
  const { data: profile, error } = await supabase
    .from('numerology_profiles')
    .insert({
      couple_id: coupleId,
      user_id: userId,
      dob: numerologyData.dob,
      life_path: numerologyData.lifePath,
      expression: numerologyData.expression,
      soul_urge: numerologyData.soulUrge,
      summary: numerologyData.summary
    })
    .select()
    .single();

  if (error) throw error;

  // Save comprehensive context
  await supabase
    .from('document_attachments')
    .insert({
      user_id: userId,
      entity_type: 'numerology_context',
      entity_id: coupleId,
      file_name: `numerology_comprehensive_${userId}.json`,
      file_url: JSON.stringify({
        fullBirthName: numerologyData.fullBirthName,
        currentName: numerologyData.currentName,
        nameChangeHistory: numerologyData.nameChangeHistory,
        lifeEvents: numerologyData.lifeEvents,
        relationshipChallenges: numerologyData.relationshipChallenges,
        numerologyInterests: numerologyData.numerologyInterests,
        previousExperience: numerologyData.previousExperience,
        specificNumbers: numerologyData.specificNumbers,
        dataCollectedAt: new Date().toISOString()
      }),
      description: 'Comprehensive numerology analysis context and user preferences'
    });

  return profile;
};

export const saveComprehensiveHandwritingData = async (
  coupleId: string,
  userId: string,
  handwritingData: {
    emotionalSample: string;
    conflictSample: string;
    futureSample: string;
    dailySample: string;
    signatureSample: string;
    preferredHand: string;
    writingStyle: string;
    writingSpeed: string;
    pressureLevel: string;
    emotionalPatterns: string[];
    conflictWritingStyle: string;
    stressPatterns: string;
    analysisGoals: string;
    relationshipFocus: string;
    communicationChallenges: string;
    writingExperience: string;
    specificInterests: string;
  }
) => {
  // Save comprehensive handwriting analysis data
  const { data, error } = await supabase
    .from('document_attachments')
    .insert({
      user_id: userId,
      entity_type: 'handwriting_comprehensive',
      entity_id: coupleId,
      file_name: `handwriting_comprehensive_${userId}.json`,
      file_url: JSON.stringify({
        samples: {
          emotional: handwritingData.emotionalSample,
          conflict: handwritingData.conflictSample,
          future: handwritingData.futureSample,
          daily: handwritingData.dailySample,
          signature: handwritingData.signatureSample
        },
        writingDetails: {
          preferredHand: handwritingData.preferredHand,
          writingStyle: handwritingData.writingStyle,
          writingSpeed: handwritingData.writingSpeed,
          pressureLevel: handwritingData.pressureLevel
        },
        patterns: {
          emotional: handwritingData.emotionalPatterns,
          conflict: handwritingData.conflictWritingStyle,
          stress: handwritingData.stressPatterns
        },
        goals: {
          analysis: handwritingData.analysisGoals,
          relationship: handwritingData.relationshipFocus,
          communication: handwritingData.communicationChallenges
        },
        experience: {
          level: handwritingData.writingExperience,
          interests: handwritingData.specificInterests
        },
        dataCollectedAt: new Date().toISOString()
      }),
      description: 'Comprehensive handwriting analysis samples and context for relationship-focused graphology'
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Enhanced Analysis Data Retrieval
export const getComprehensiveSpiritualInsights = async (coupleId: string) => {
  try {
    const [palmistry, astrology, numerology, handwriting, contexts] = await Promise.all([
      supabase.from('palmistry_submissions').select('*').eq('couple_id', coupleId),
      supabase.from('astrology_birthdata').select('*').eq('couple_id', coupleId),
      supabase.from('numerology_profiles').select('*').eq('couple_id', coupleId),
      supabase.from('document_attachments').select('*').eq('entity_id', coupleId).eq('entity_type', 'handwriting_comprehensive'),
      supabase.from('document_attachments').select('*').eq('entity_id', coupleId).in('entity_type', ['palmistry_context', 'astrology_context', 'numerology_context'])
    ]);

    // Parse context data
    const parsedContexts = contexts.data?.map(context => ({
      ...context,
      parsedData: JSON.parse(context.file_url)
    })) || [];

    return {
      palmistry: palmistry.data || [],
      astrology: astrology.data || [],
      numerology: numerology.data || [],
      handwriting: handwriting.data?.map(hw => ({
        ...hw,
        parsedData: JSON.parse(hw.file_url)
      })) || [],
      contexts: parsedContexts
    };
  } catch (error) {
    console.warn('Failed to gather comprehensive spiritual insights:', error);
    return { palmistry: [], astrology: [], numerology: [], handwriting: [], contexts: [] };
  }
};

// Progress Tracking
export const getCoupleProgress = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('progress_tracking')
    .select('*')
    .eq('couple_id', coupleId)
    .order('recorded_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const recordProgress = async (progressData: {
  couple_id: string;
  user_id?: string;
  tracking_type: string;
  metric_name: string;
  metric_value: number;
  target_value?: number;
  notes?: string;
  recorded_by?: string;
}) => {
  const { data, error } = await supabase
    .from('progress_tracking')
    .insert(progressData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Session Management
export const getTherapySessions = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('therapy_sessions')
    .select(`
      *,
      coach:user_profiles(first_name, last_name)
    `)
    .eq('couple_id', coupleId)
    .order('scheduled_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const createTherapySession = async (sessionData: {
  couple_id: string;
  coach_id?: string;
  session_type: string;
  scheduled_at: string;
  duration_minutes?: number;
  session_notes?: string;
}) => {
  const { data, error } = await supabase
    .from('therapy_sessions')
    .insert(sessionData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Helper functions for user lookup
export const getUserProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data;
};

export const getCoupleForUser = async (userId: string) => {
  const { data, error } = await supabase
    .from('couple_members')
    .select(`
      couple_id,
      label,
      couples (
        id,
        pair_code,
        created_at
      )
    `)
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
};

// Coach-specific queries
export const getCoachClients = async (coachId: string) => {
  // For now, coaches can see all couples. In future, implement assignment system
  const { data, error } = await supabase
    .from('couples')
    .select(`
      *,
      couple_members (
        user_id,
        label,
        user_profiles (first_name, last_name, email)
      )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const getCoupleById = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('couples')
    .select(`
      *,
      couple_members (
        user_id,
        label,
        user_profiles (id, first_name, last_name, email, role)
      )
    `)
    .eq('id', coupleId)
    .single();

  if (error) throw error;
  return data;
};

// Homework Management (from the schema)
export const getHomeworkForCouple = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('homework')
    .select('*')
    .eq('couple_id', coupleId)
    .order('assigned_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const createHomework = async (homeworkData: {
  couple_id: string;
  session_id?: string;
  domain?: string;
  title: string;
  description?: string;
  due_date?: string;
  assigned_by: string;
}) => {
  const { data, error } = await supabase
    .from('homework')
    .insert(homeworkData)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateHomeworkStatus = async (homeworkId: string, status: string, progressNote?: string) => {
  const updateData: any = { status };
  if (progressNote) updateData.progress_note = progressNote;

  const { data, error } = await supabase
    .from('homework')
    .update(updateData)
    .eq('id', homeworkId)
    .select()
    .single();

  if (error) throw error;
  return data;
};