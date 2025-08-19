import { supabase } from './supabase';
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
  ProgressTracking
} from '../types/database';

// Export supabase for use in other components
export { supabase };

// User Profile Management
export const createUserProfile = async (userId: string, email: string, userData: any) => {
  const isCoach = ['poojaset@gmail.com', 'bharat.consultant@gmail.com'].includes(email);
  const isAdmin = email === 'support@poojabharat.com';
  
  let role: string;
  if (isAdmin) role = 'admin';
  else if (isCoach) role = 'coach';
  else role = 'couple_creator'; // Will be updated when joining

  // Create user_profiles entry (for marketing portal compatibility)
  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .insert({
      id: userId,
      email: email,
      role: role,
      first_name: userData.firstName,
      last_name: userData.lastName,
      tier: isCoach || isAdmin ? 'professional' : 'free',
      tier_limits: {
        ai_tools: isCoach || isAdmin,
        campaigns: isCoach || isAdmin,
        max_webinars: isCoach || isAdmin ? 10 : 1,
        max_customers: isCoach || isAdmin ? 1000 : 10
      }
    })
    .select()
    .single();

  if (profileError) throw profileError;

  // Create app_users entry (for therapy portal)
  const { error: appUserError } = await supabase
    .from('app_users')
    .insert({
      user_id: userId,
      full_name: `${userData.firstName} ${userData.lastName}`,
      role: isAdmin ? 'admin' : isCoach ? 'coach' : 'partner'
    });

  if (appUserError) throw appUserError;

  return profile;
};

// Couple Management
export const createCouple = async (createdBy: string) => {
  const { data, error } = await supabase
    .from('couples')
    .insert({
      created_by: createdBy
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const joinCouple = async (pairCode: string, userId: string) => {
  // Find couple by pair code
  const { data: couple, error: coupleError } = await supabase
    .from('couples')
    .select('*')
    .eq('pair_code', pairCode)
    .single();

  if (coupleError) throw coupleError;

  // Check if couple is full
  const { data: members, error: membersError } = await supabase
    .from('couple_members')
    .select('*')
    .eq('couple_id', couple.id);

  if (membersError) throw membersError;
  if (members.length >= 2) throw new Error('This couple is already complete');

  // Add as Partner B
  const { data: member, error } = await supabase
    .from('couple_members')
    .insert({
      couple_id: couple.id,
      user_id: userId,
      label: 'B'
    })
    .select()
    .single();

  if (error) throw error;

  // Update user role to couple_invitee
  await supabase
    .from('user_profiles')
    .update({ role: 'couple_invitee' })
    .eq('id', userId);

  return { couple, member };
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

  if (error) throw error;
  return data;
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
  // Check if submission already exists
  const { data: existing, error: existingError } = await supabase
    .from('submissions')
    .select('*')
    .eq('assessment_id', assessmentId)
    .eq('user_id', userId)
    .single();

  if (existingError && existingError.code !== 'PGRST116') throw existingError;
  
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

  if (error) throw error;
  return data;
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

  if (error) throw error;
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
      from_user:user_profiles!from_user_id(*),
      to_user:user_profiles!to_user_id(*)
    `)
    .eq('couple_id', coupleId);

  if (userId) {
    query = query.or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`);
  }

  const { data, error } = await query.order('created_at', { ascending: true });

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
  const { data, error } = await supabase
    .from('submissions')
    .select(`
      *,
      assessments (*)
    `)
    .eq('assessment_id', coupleId); // This should be fixed to match couple members

  if (error) throw error;
  return data || [];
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

// Risk Assessment
export const getCoupleRiskIndex = async (coupleId: string) => {
  const { data, error } = await supabase
    .from('v_couple_risk_index')
    .select('*')
    .eq('couple_id', coupleId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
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

  if (error) throw error;
  return data;
};

export const saveNumerologyProfile = async (
  coupleId: string,
  userId: string,
  numerologyData: {
    dob: string;
    lifePath: number;
    expression: number;
    soulUrge: number;
    summary: string;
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

  if (error) throw error;
  return data;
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