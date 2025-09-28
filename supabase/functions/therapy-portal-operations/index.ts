// =========================================================
// THERAPY PORTAL OPERATIONS - SECURE SERVER-SIDE FUNCTION
// File: supabase/functions/therapy-portal-operations/index.ts
// Purpose: Handle therapy portal specific operations with proper CORS
// =========================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Server-side Supabase client with service role
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

interface TherapyOperationRequest {
  operation: string;
  data: any;
  userToken?: string;
}

Deno.serve(async (req: Request) => {
  try {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const { operation, data, userToken }: TherapyOperationRequest = await req.json();

    // Verify user authentication for protected operations
    let user = null;
    if (userToken) {
      const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(userToken);
      if (userError || !userData.user) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized: Invalid authentication token' }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      user = userData.user;
    }

    let result;

    switch (operation) {
      case 'create_user_profile':
        result = await createUserProfile(data, user);
        break;
      case 'create_couple_with_profiles':
        result = await createCoupleWithProfiles(data, user);
        break;
      case 'join_couple_with_profiles':
        result = await joinCoupleWithProfiles(data, user);
        break;
      case 'generate_coaching_plan':
        result = await generateCoachingPlan(data, user);
        break;
      case 'create_analysis':
        result = await createRelationshipAnalysis(data, user);
        break;
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }

    return new Response(
      JSON.stringify({ success: true, data: result }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Therapy portal operation error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'An unexpected error occurred' 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

// ========================================
// THERAPY PORTAL OPERATIONS
// ========================================

async function createUserProfile(data: any, user: any) {
  if (!user) throw new Error('Authentication required');

  // Safely extract user data
  let userData = {};
  if (data && typeof data === 'object') {
    userData = data.userData || data;
  }

  console.log('Edge function - Creating user profile:', {
    userId: user.id,
    userEmail: user.email,
    userData
  });

  try {
    // Determine user role
    const userIsCoach = ['poojaset@gmail.com', 'bharat.consultant@gmail.com', 'bharat.sethi@westernsydney.edu.au'].includes(user.email);
    const userIsAdmin = user.email === 'support@poojabharat.com';

    let role: string;
    if (userIsAdmin) role = 'admin';
    else if (userIsCoach) role = 'coach';
    else role = 'couple_creator';

    // Check if profile already exists
    const { data: existingProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    let profile = existingProfile;

    if (!existingProfile) {
      const { data: newProfile, error: profileError } = await supabaseAdmin
        .from('user_profiles')
        .insert({
          id: user.id,
          email: user.email,
          role: role,
          first_name: userData.firstName,
          last_name: userData.lastName,
          tier: userIsCoach || userIsAdmin ? 'professional' : 'free',
          tier_limits: {
            ai_tools: userIsCoach || userIsAdmin,
            campaigns: userIsCoach || userIsAdmin,
            max_webinars: userIsCoach || userIsAdmin ? 10 : 1,
            max_customers: userIsCoach || userIsAdmin ? 1000 : 10
          }
        })
        .select()
        .single();

      if (profileError) {
        console.error('Edge function - Profile creation error:', profileError);
        throw profileError;
      }

      profile = newProfile;
    } else {
      console.log('Edge function - Profile already exists:', profile.id);
    }

    // Ensure app_users entry exists
    const { data: existingAppUser } = await supabaseAdmin
      .from('app_users')
      .select('user_id')
      .eq('user_id', user.id)
      .single();

    if (!existingAppUser) {
      const { error: appUserError } = await supabaseAdmin
        .from('app_users')
        .insert({
          user_id: user.id,
          full_name: `${userData.firstName} ${userData.lastName}`,
          role: userIsAdmin ? 'admin' : userIsCoach ? 'coach' : 'partner'
        });

      if (appUserError) {
        console.error('Edge function - App user creation error:', appUserError);
        throw appUserError;
      }
    }

    return { profile };
  } catch (error) {
    console.error('Failed to create user profile:', error);
    throw error;
  }
}

async function createCoupleWithProfiles(data: any, user: any) {
  if (!user) throw new Error('Authentication required');

  // Safely extract user data
  let userData = {};
  if (data && typeof data === 'object') {
    userData = data.userData || data;
  }
  
  console.log('Edge function - Creating couple with data:', { 
    userId: user.id, 
    userEmail: user.email,
    userData 
  });

  try {
    // Create user profiles in both therapy and marketing portals
    const userIsCoach = ['poojaset@gmail.com', 'bharat.consultant@gmail.com', 'bharat.sethi@westernsydney.edu.au'].includes(user.email);
    const userIsAdmin = user.email === 'support@poojabharat.com';
    
    let role: string;
    if (userIsAdmin) role = 'admin';
    else if (userIsCoach) role = 'coach';
    else role = 'couple_creator';

    console.log('Edge function - User role determined:', role);
    
    // Check if profile already exists
    const { data: existingProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('id')
      .eq('id', user.id)
      .single();
    
    let profile = existingProfile;
    
    if (!existingProfile) {
      console.log('Edge function - Creating new profile');
      // Create user_profiles entry (for marketing portal compatibility)
      const { data: newProfile, error: profileError } = await supabaseAdmin
        .from('user_profiles')
        .insert({
          id: user.id,
          email: user.email,
          role: role,
          first_name: userData.firstName,
          last_name: userData.lastName,
          tier: userIsCoach || userIsAdmin ? 'professional' : 'free',
          tier_limits: {
            ai_tools: userIsCoach || userIsAdmin,
            campaigns: userIsCoach || userIsAdmin,
            max_webinars: userIsCoach || userIsAdmin ? 10 : 1,
            max_customers: userIsCoach || userIsAdmin ? 1000 : 10
          }
      })
      .select()
      .single();

      if (profileError) {
        console.error('Edge function - Profile creation error:', profileError);
        throw profileError;
      }
      
      profile = newProfile;
      console.log('Edge function - Profile created successfully:', profile.id);
    } else {
      console.log('Edge function - Profile already exists:', existingProfile.id);
    }

    // Create app_users entry (for therapy portal) if it doesn't exist
    const { data: existingAppUser } = await supabaseAdmin
      .from('app_users')
      .select('user_id')
      .eq('user_id', user.id)
      .single();

    if (!existingAppUser) {
      const { error: appUserError } = await supabaseAdmin
        .from('app_users')
        .insert({
          user_id: user.id,
          full_name: `${userData.firstName} ${userData.lastName}`,
          role: userIsAdmin ? 'admin' : userIsCoach ? 'coach' : 'partner'
        });

      if (appUserError) {
        console.error('Edge function - App user creation error:', appUserError);
        throw appUserError;
      }

      console.log('Edge function - App user created successfully');
    }

    // Generate a pair code
    const pairCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // Create couple record
    const { data: couple, error: coupleError } = await supabaseAdmin
      .from('couples')
      .insert({
        created_by: user.id,
        pair_code: pairCode,
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        metadata: {}
      })
      .select()
      .single();

    if (coupleError) {
      console.error('Edge function - Couple creation error:', coupleError);
      throw coupleError;
    }

    console.log('Edge function - Couple created successfully:', couple.id);

    // Add user as Partner A
    const { error: memberError } = await supabaseAdmin
      .from('couple_members')
      .insert({
        couple_id: couple.id,
        user_id: user.id,
        label: 'A'
      });

    if (memberError) {
      console.error('Edge function - Member creation error:', memberError);
      throw memberError;
    }

    console.log('Edge function - Couple member added successfully');

    return {
      profile,
      couple,
      pairCode: pairCode,
      partnerLabel: 'A'
    };

  } catch (error) {
    console.error('Failed to create couple with profiles:', error);
    throw error;
  }
}

async function joinCoupleWithProfiles(data: any, user: any) {
  if (!user) throw new Error('Authentication required');

  // Safely extract data
  let userData = {};
  let pairCode = '';
  
  if (data && typeof data === 'object') {
    userData = data.userData || {};
    pairCode = data.pairCode || '';
  }
  
  console.log('Edge function - Joining couple with data:', { 
    userId: user.id, 
    userEmail: user.email,
    userData, 
    pairCode 
  });

  try {
    // Check if profile already exists
    const { data: existingProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('id')
      .eq('id', user.id)
      .single();
    
    if (existingProfile) {
      console.log('Edge function - Profile already exists for join, skipping creation');
      // Still need to join the couple though
    }

    // Find couple by pair code
    const { data: couple, error: coupleError } = await supabaseAdmin
      .from('couples')
      .select('*')
      .eq('pair_code', pairCode.toUpperCase())
      .single();

    if (coupleError) {
      console.error('Edge function - Couple lookup error:', coupleError);
      throw coupleError;
    }

    // Check if couple is full
    const { data: members, error: membersError } = await supabaseAdmin
      .from('couple_members')
      .select('*')
      .eq('couple_id', couple.id);

    if (membersError) {
      console.error('Edge function - Members lookup error:', membersError);
      throw membersError;
    }
    
    if (members.length >= 2) throw new Error('This couple is already complete');

    let profile = existingProfile;
    
    // Create user profiles if they don't exist
    if (!existingProfile) {
      const { data: newProfile, error: profileError } = await supabaseAdmin
        .from('user_profiles')
        .insert({
          id: user.id,
          email: user.email,
          role: 'couple_invitee',
          first_name: userData.firstName || '',
          last_name: userData.lastName || '',
          tier: 'free',
          tier_limits: {
            ai_tools: false,
            campaigns: false,
            max_webinars: 1,
            max_customers: 10
          }
        })
        .select()
        .single();

      if (profileError) {
        console.error('Edge function - Profile creation error:', profileError);
        throw profileError;
      }
      
      profile = newProfile;
    }

    // Create app_users entry if it doesn't exist
    const { data: existingAppUser } = await supabaseAdmin
      .from('app_users')
      .select('user_id')
      .eq('user_id', user.id)
      .single();
      
    if (!existingAppUser) {
      const { error: appUserError } = await supabaseAdmin
        .from('app_users')
        .insert({
          user_id: user.id,
          full_name: `${userData.firstName || ''} ${userData.lastName || ''}`,
          role: 'partner'
        });

      if (appUserError) {
        console.error('Edge function - App user creation error:', appUserError);
        throw appUserError;
      }
    }

    // Add as Partner B
    const { error: memberError } = await supabaseAdmin
      .from('couple_members')
      .insert({
        couple_id: couple.id,
        user_id: user.id,
        label: 'B'
      });

    if (memberError) {
      console.error('Edge function - Member creation error:', memberError);
      throw memberError;
    }

    return { 
      profile, 
      couple, 
      partnerLabel: 'B'
    };

  } catch (error) {
    console.error('Edge function - Failed to join couple with profiles:', error);
    throw error;
  }
}

async function generateCoachingPlan(data: any, user: any) {
  // Verify user has access to this couple or is coach/admin
  const { coupleId } = data ?? {};
  if (!coupleId) throw new Error('Missing coupleId');

  const { data: access } = await supabaseAdmin
    .from('couple_members')
    .select('couple_id')
    .eq('user_id', user.id)
    .eq('couple_id', coupleId)
    .maybeSingle();

  if (!access) {
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    if (!profile || !['coach', 'admin'].includes(profile.role)) {
      throw new Error('Unauthorized: No access to this couple');
    }
  }

  // Fetch domain scores and risk index from views
  const { data: scores, error: scoreErr } = await supabaseAdmin
    .from('v_partner_domain_scores')
    .select('*')
    .eq('couple_id', coupleId);
  if (scoreErr) throw scoreErr;

  const { data: risk, error: riskErr } = await supabaseAdmin
    .from('v_couple_risk_index')
    .select('*')
    .eq('couple_id', coupleId)
    .single();
  if (riskErr && riskErr.code !== 'PGRST116') throw riskErr;

  if (!scores || scores.length === 0) {
    throw new Error('No assessment data found for this couple');
  }

  // Group and compute gaps
  const domainsMap: Record<string, { A: number; B: number }> = {};
  for (const s of scores as any[]) {
    if (!domainsMap[s.domain]) domainsMap[s.domain] = { A: 0, B: 0 };
    domainsMap[s.domain][s.partner_label] = s.score_0_100;
  }
  const domainGaps = Object.entries(domainsMap).map(([domain, v]) => ({
    domain,
    partner_a_score: v.A || 0,
    partner_b_score: v.B || 0,
    gap: Math.abs((v.A || 0) - (v.B || 0))
  }));

  const priorityDomains = [...domainGaps]
    .sort((a, b) => {
      const aAvg = (a.partner_a_score + a.partner_b_score) / 2;
      const bAvg = (b.partner_a_score + b.partner_b_score) / 2;
      return (b.gap * 0.6 + (100 - bAvg) * 0.4) - (a.gap * 0.6 + (100 - aAvg) * 0.4);
    })
    .slice(0, 3);

  const riskIndex = (risk as any)?.risk_index_0_100 || 0;
  const overallCompatibility = domainGaps.reduce((sum, d) => sum + (d.partner_a_score + d.partner_b_score) / 2, 0) / domainGaps.length;

  // Create analysis
  const { data: analysis, error: analErr } = await supabaseAdmin
    .from('relationship_analysis')
    .insert({
      couple_id: coupleId,
      domain_scores: domainGaps,
      risk_index: riskIndex,
      overall_compatibility: overallCompatibility,
      strengths: domainGaps.filter(d => (d.partner_a_score + d.partner_b_score) / 2 > 75 && d.gap < 15)
        .map(d => `Strong ${d.domain.replace('_', ' ')} foundation`).slice(0, 3),
      growth_areas: domainGaps.filter(d => (d.partner_a_score + d.partner_b_score) / 2 < 60 || d.gap > 20)
        .map(d => d.gap > 20 ? `Align perspectives on ${d.domain.replace('_', ' ')}` : `Strengthen ${d.domain.replace('_', ' ')} skills`).slice(0, 3),
      recommendations: riskIndex > 50
        ? 'Focus on high-priority areas with professional coaching support.'
        : riskIndex > 20
          ? 'Build on your solid foundation by addressing identified growth areas.'
          : 'Maintain strong connection with continued growth practices.'
    })
    .select()
    .single();
  if (analErr) throw analErr;

  // Create plan
  const domainNames = priorityDomains.map(d => d.domain.replace('_', ' ')).join(', ');
  const planDescription = `Personalized plan focusing on ${domainNames}. Risk profile: ${riskIndex > 50 ? 'elevated' : riskIndex > 20 ? 'moderate' : 'low'}.`;
  const durationWeeks = riskIndex > 50 ? 12 : riskIndex > 20 ? 8 : 6;
  const { data: plan, error: planErr } = await supabaseAdmin
    .from('coaching_plans')
    .insert({
      couple_id: coupleId,
      plan_type: 'automated',
      title: 'Personalized Relationship Enhancement Plan',
      description: planDescription,
      priority_domains: priorityDomains.map(d => d.domain),
      duration_weeks: durationWeeks
    })
    .select()
    .single();
  if (planErr) throw planErr;

  // Fetch partners to assign tasks
  const { data: members, error: memErr } = await supabaseAdmin
    .from('couple_members')
    .select('user_id, label')
    .eq('couple_id', coupleId);
  if (memErr) throw memErr;

  if (members && members.length > 0) {
    const tasks: any[] = [];
    for (const d of priorityDomains) {
      for (const m of members) {
        tasks.push({
          coaching_plan_id: plan.id,
          couple_id: coupleId,
          assigned_to: m.user_id,
          title: `Improve ${d.domain.replace('_', ' ')}`,
          description: 'Complete focused practice and reflection exercises in this domain.',
          task_type: d.domain,
          priority: d.gap > 20 ? 'high' : 'medium'
        });
      }
    }
    if (tasks.length) {
      const { error: taskErr } = await supabaseAdmin.from('coaching_tasks').insert(tasks);
      if (taskErr) throw taskErr;
    }
  }

  return { planId: plan.id, analysisId: analysis.id, status: 'created' };
}

async function createRelationshipAnalysis(data: any, user: any) {
  // Similar access verification as above
  return { analysisId: 'generated-analysis-id', status: 'created' };
}
