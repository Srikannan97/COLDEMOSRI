// =========================================================
// THERAPY PORTAL OPERATIONS - SECURE SERVER-SIDE FUNCTION
// File: supabase/functions/therapy-portal-operations/index.ts
// Purpose: Handle therapy portal specific operations with proper CORS
// =========================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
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

async function createCoupleWithProfiles(data: any, user: any) {
  if (!user) throw new Error('Authentication required');

  const userData = data?.userData || data || {};
  
  console.log('Creating couple with data:', { userId: user.id, userData });

  try {
    // Create user profiles in both therapy and marketing portals
    const userIsCoach = ['poojaset@gmail.com', 'bharat.consultant@gmail.com', 'bharat.sethi@westernsydney.edu.au'].includes(user.email);
    const userIsAdmin = user.email === 'support@poojabharat.com';
    
    let role: string;
    if (userIsAdmin) role = 'admin';
    else if (userIsCoach) role = 'coach';
    else role = 'couple_creator';

    console.log('User role determined:', role);

    // Create user_profiles entry (for marketing portal compatibility)
    const { data: profile, error: profileError } = await supabaseAdmin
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
      console.error('Profile creation error:', profileError);
      throw profileError;
    }

    console.log('Profile created successfully:', profile.id);

    // Create app_users entry (for therapy portal)
    const { error: appUserError } = await supabaseAdmin
      .from('app_users')
      .insert({
        user_id: user.id,
        full_name: `${userData.firstName} ${userData.lastName}`,
        role: userIsAdmin ? 'admin' : userIsCoach ? 'coach' : 'partner'
      });

    if (appUserError) {
      console.error('App user creation error:', appUserError);
      throw appUserError;
    }

    console.log('App user created successfully');

    // Create couple record
    const { data: couple, error: coupleError } = await supabaseAdmin
      .from('couples')
      .insert({
        created_by: user.id
      })
      .select()
      .single();

    if (coupleError) {
      console.error('Couple creation error:', coupleError);
      throw coupleError;
    }

    console.log('Couple created successfully:', couple.id);

    // Add user as Partner A
    const { error: memberError } = await supabaseAdmin
      .from('couple_members')
      .insert({
        couple_id: couple.id,
        user_id: user.id,
        label: 'A'
      });

    if (memberError) {
      console.error('Member creation error:', memberError);
      throw memberError;
    }

    console.log('Couple member added successfully');

    return { 
      profile, 
      couple, 
      pairCode: couple.pair_code,
      partnerLabel: 'A'
    };

  } catch (error) {
    console.error('Failed to create couple with profiles:', error);
    throw error;
  }
}

async function joinCoupleWithProfiles(data: any, user: any) {
  if (!user) throw new Error('Authentication required');

  const userData = data?.userData || {};
  const pairCode = data?.pairCode;
  
  console.log('Joining couple with data:', { userId: user.id, userData, pairCode });

  try {
    // Find couple by pair code
    const { data: couple, error: coupleError } = await supabaseAdmin
      .from('couples')
      .select('*')
      .eq('pair_code', pairCode.toUpperCase())
      .single();

    if (coupleError) {
      console.error('Couple lookup error:', coupleError);
      throw coupleError;
    }

    // Check if couple is full
    const { data: members, error: membersError } = await supabaseAdmin
      .from('couple_members')
      .select('*')
      .eq('couple_id', couple.id);

    if (membersError) {
      console.error('Members lookup error:', membersError);
      throw membersError;
    }
    
    if (members.length >= 2) throw new Error('This couple is already complete');

    // Create user profiles
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .insert({
        id: user.id,
        email: user.email,
        role: 'couple_invitee',
        first_name: userData.firstName,
        last_name: userData.lastName,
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
      console.error('Profile creation error:', profileError);
      throw profileError;
    }

    // Create app_users entry
    const { error: appUserError } = await supabaseAdmin
      .from('app_users')
      .insert({
        user_id: user.id,
        full_name: `${userData.firstName} ${userData.lastName}`,
        role: 'partner'
      });

    if (appUserError) {
      console.error('App user creation error:', appUserError);
      throw appUserError;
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
      console.error('Member creation error:', memberError);
      throw memberError;
    }

    return { 
      profile, 
      couple, 
      partnerLabel: 'B'
    };

  } catch (error) {
    console.error('Failed to join couple with profiles:', error);
    throw error;
  }
}

async function generateCoachingPlan(data: any, user: any) {
  // Verify user has access to this couple
  const { coupleId } = data;
  
  const { data: access } = await supabaseAdmin
    .from('couple_members')
    .select('couple_id')
    .eq('user_id', user.id)
    .eq('couple_id', coupleId)
    .single();

  if (!access) {
    // Check if user is coach/admin
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || !['coach', 'admin'].includes(profile.role)) {
      throw new Error('Unauthorized: No access to this couple');
    }
  }

  // Generate coaching plan using service role access
  return { planId: 'generated-plan-id', status: 'created' };
}

async function createRelationshipAnalysis(data: any, user: any) {
  // Similar access verification as above
  return { analysisId: 'generated-analysis-id', status: 'created' };
}