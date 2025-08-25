import { supabase } from '@/lib/database';

export interface CertificationRequirement {
  programs: string[];
  assessments: string[];
  portfolio_items: number | string[];
  experience_hours?: number;
  peer_reviews?: number;
}

export interface CertificationProgress {
  programsCompleted: string[];
  assessmentsPassed: string[];
  portfolioItems: any[];
  experienceHours: number;
  peerReviews: number;
  totalCredits: number;
}

export interface CertificationValidation {
  isValid: boolean;
  missingRequirements: string[];
  progress: CertificationProgress;
}

/**
 * Calculate certification progress for a user
 */
export const calculateCertificationProgress = async (
  userId: string, 
  certificationTypeId: string
): Promise<CertificationProgress> => {
  try {
    // Get certification requirements
    const { data: certType, error: certError } = await supabase
      .from('certification_types')
      .select('requirements')
      .eq('id', certificationTypeId)
      .single();

    if (certError) throw certError;

    const requirements: CertificationRequirement = certType.requirements;

    // Get completed programs
    const { data: completedPrograms, error: programError } = await supabase
      .from('user_progress')
      .select('program_id, professional_programs(program_type)')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .not('program_id', 'is', null);

    if (programError) throw programError;

    // Get passed assessments
    const { data: passedAssessments, error: assessmentError } = await supabase
      .from('assessment_submissions')
      .select('assessment_id, assessments(assessment_type)')
      .eq('user_id', userId)
      .eq('grading_status', 'graded')
      .gte('score', 70); // Assuming 70 is passing score

    if (assessmentError) throw assessmentError;

    // Get portfolio data
    const { data: portfolio, error: portfolioError } = await supabase
      .from('professional_portfolios')
      .select('portfolio_data')
      .eq('user_id', userId)
      .single();

    if (portfolioError && portfolioError.code !== 'PGRST116') throw portfolioError;

    // Get coaching sessions for experience hours
    const { data: sessions, error: sessionsError } = await supabase
      .from('ai_coaching_sessions')
      .select('duration_minutes')
      .eq('coach_id', userId);

    if (sessionsError) throw sessionsError;

    // Calculate totals
    const programsCompleted = completedPrograms
      ?.map(p => p.professional_programs?.program_type)
      .filter(Boolean) || [];

    const assessmentsPassed = passedAssessments
      ?.map(a => a.assessments?.assessment_type)
      .filter(Boolean) || [];

    const portfolioItems = portfolio?.portfolio_data?.items || [];
    
    const experienceHours = Math.floor(
      (sessions?.reduce((total, session) => total + (session.duration_minutes || 0), 0) || 0) / 60
    );

    // Get total credits from certification
    const { data: userCert, error: userCertError } = await supabase
      .from('user_certifications')
      .select('earned_credits')
      .eq('user_id', userId)
      .eq('certification_type_id', certificationTypeId)
      .single();

    if (userCertError && userCertError.code !== 'PGRST116') throw userCertError;

    return {
      programsCompleted,
      assessmentsPassed,
      portfolioItems,
      experienceHours,
      peerReviews: 0, // TODO: Implement peer review system
      totalCredits: userCert?.earned_credits || 0
    };

  } catch (error) {
    console.error('Error calculating certification progress:', error);
    return {
      programsCompleted: [],
      assessmentsPassed: [],
      portfolioItems: [],
      experienceHours: 0,
      peerReviews: 0,
      totalCredits: 0
    };
  }
};

/**
 * Validate if user meets certification requirements
 */
export const validateCertificationRequirements = async (
  userId: string,
  certificationTypeId: string
): Promise<CertificationValidation> => {
  try {
    // Get certification requirements
    const { data: certType, error: certError } = await supabase
      .from('certification_types')
      .select('requirements, total_credits_required')
      .eq('id', certificationTypeId)
      .single();

    if (certError) throw certError;

    const requirements: CertificationRequirement = certType.requirements;
    const progress = await calculateCertificationProgress(userId, certificationTypeId);
    
    const missingRequirements: string[] = [];

    // Check program requirements
    if (requirements.programs) {
      const missingPrograms = requirements.programs.filter(
        prog => !progress.programsCompleted.includes(prog)
      );
      if (missingPrograms.length > 0) {
        missingRequirements.push(`Complete programs: ${missingPrograms.join(', ')}`);
      }
    }

    // Check assessment requirements
    if (requirements.assessments) {
      const missingAssessments = requirements.assessments.filter(
        assess => !progress.assessmentsPassed.includes(assess)
      );
      if (missingAssessments.length > 0) {
        missingRequirements.push(`Pass assessments: ${missingAssessments.join(', ')}`);
      }
    }

    // Check portfolio requirements
    if (typeof requirements.portfolio_items === 'number') {
      if (progress.portfolioItems.length < requirements.portfolio_items) {
        missingRequirements.push(
          `Submit ${requirements.portfolio_items - progress.portfolioItems.length} more portfolio items`
        );
      }
    }

    // Check experience hours
    if (requirements.experience_hours && progress.experienceHours < requirements.experience_hours) {
      missingRequirements.push(
        `Complete ${requirements.experience_hours - progress.experienceHours} more practice hours`
      );
    }

    // Check total credits
    if (progress.totalCredits < certType.total_credits_required) {
      missingRequirements.push(
        `Earn ${certType.total_credits_required - progress.totalCredits} more credits`
      );
    }

    return {
      isValid: missingRequirements.length === 0,
      missingRequirements,
      progress
    };

  } catch (error) {
    console.error('Error validating certification requirements:', error);
    return {
      isValid: false,
      missingRequirements: ['Error validating requirements'],
      progress: {
        programsCompleted: [],
        assessmentsPassed: [],
        portfolioItems: [],
        experienceHours: 0,
        peerReviews: 0,
        totalCredits: 0
      }
    };
  }
};

/**
 * Award certification credits for completed activities
 */
export const awardCredits = async (
  userId: string,
  certificationTypeId: string,
  credits: number,
  activity: string
): Promise<boolean> => {
  try {
    // Get current certification
    const { data: userCert, error: getCertError } = await supabase
      .from('user_certifications')
      .select('earned_credits')
      .eq('user_id', userId)
      .eq('certification_type_id', certificationTypeId)
      .single();

    if (getCertError) throw getCertError;

    // Update credits
    const { error: updateError } = await supabase
      .from('user_certifications')
      .update({
        earned_credits: (userCert.earned_credits || 0) + credits,
        last_activity: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('certification_type_id', certificationTypeId);

    if (updateError) throw updateError;

    console.log(`Awarded ${credits} credits for ${activity} to user ${userId}`);
    return true;

  } catch (error) {
    console.error('Error awarding credits:', error);
    return false;
  }
};

/**
 * Check if certification is expired or expiring soon
 */
export const checkCertificationStatus = (
  issuedDate: string,
  validityPeriodMonths: number
): { 
  status: 'active' | 'expiring_soon' | 'expired',
  daysRemaining: number,
  expiryDate: Date
} => {
  const issued = new Date(issuedDate);
  const expiry = new Date(issued);
  expiry.setMonth(expiry.getMonth() + validityPeriodMonths);
  
  const today = new Date();
  const msRemaining = expiry.getTime() - today.getTime();
  const daysRemaining = Math.ceil(msRemaining / (1000 * 60 * 60 * 24));

  let status: 'active' | 'expiring_soon' | 'expired';
  if (daysRemaining < 0) {
    status = 'expired';
  } else if (daysRemaining <= 30) {
    status = 'expiring_soon';
  } else {
    status = 'active';
  }

  return {
    status,
    daysRemaining,
    expiryDate: expiry
  };
};

/**
 * Generate certificate data for download
 */
export const generateCertificateData = async (
  userId: string,
  certificationId: string
): Promise<{
  certificateNumber: string;
  recipientName: string;
  certificationName: string;
  issuedDate: string;
  expiryDate: string;
  creditsEarned: number;
}> => {
  try {
    // Get user and certification data
    const { data: certData, error: certError } = await supabase
      .from('user_certifications')
      .select(`
        *,
        certification_types (name, validity_period_months),
        users (
          first_name,
          last_name,
          user_profiles (first_name, last_name)
        )
      `)
      .eq('id', certificationId)
      .eq('user_id', userId)
      .single();

    if (certError) throw certError;

    // Generate certificate number
    const certificateNumber = `HC-${certData.certification_types.name.substring(0, 3).toUpperCase()}-${certData.id.substring(0, 8).toUpperCase()}`;

    // Get recipient name
    const profile = certData.users?.user_profiles;
    const recipientName = profile 
      ? `${profile.first_name} ${profile.last_name}`.trim()
      : `${certData.users?.first_name || ''} ${certData.users?.last_name || ''}`.trim() || 'Professional';

    return {
      certificateNumber,
      recipientName,
      certificationName: certData.certification_types.name,
      issuedDate: certData.issued_date,
      expiryDate: certData.expiry_date,
      creditsEarned: certData.earned_credits
    };

  } catch (error) {
    console.error('Error generating certificate data:', error);
    throw error;
  }
};

/**
 * Track learning analytics
 */
export const trackLearningEvent = async (
  userId: string,
  eventType: 'module_start' | 'module_complete' | 'assessment_start' | 'assessment_complete' | 'program_enroll' | 'program_complete',
  metadata: Record<string, any>
): Promise<void> => {
  try {
    // This would integrate with an analytics system
    console.log('Learning event tracked:', {
      userId,
      eventType,
      metadata,
      timestamp: new Date().toISOString()
    });

    // Could store in a learning_analytics table if needed
    // await supabase.from('learning_analytics').insert({
    //   user_id: userId,
    //   event_type: eventType,
    //   metadata,
    //   created_at: new Date().toISOString()
    // });

  } catch (error) {
    console.error('Error tracking learning event:', error);
  }
};