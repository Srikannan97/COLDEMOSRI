// =========================================================
// SECURE SERVER-SIDE OPERATIONS
// File: supabase/functions/secure-operations/index.ts
// Purpose: Handle sensitive operations that require service role access
// =========================================================

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Server-side Supabase client with service role (has admin access)
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

interface SecureOperationRequest {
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

    const { operation, data, userToken }: SecureOperationRequest = await req.json();

    // Verify user authentication if required
    let user = null;
    if (userToken) {
      const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(userToken);
      if (userError || !userData.user) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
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
      case 'create_coaching_plan':
        result = await createCoachingPlan(data, user);
        break;
      case 'send_bulk_messages':
        result = await sendBulkMessages(data, user);
        break;
      case 'generate_analysis_report':
        result = await generateAnalysisReport(data, user);
        break;
      case 'admin_user_management':
        result = await adminUserManagement(data, user);
        break;
      default:
        throw new Error('Unknown operation');
    }

    return new Response(
      JSON.stringify({ success: true, data: result }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Secure operation error:', error);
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
// SECURE OPERATIONS (Server-side only)
// ========================================

async function createCoachingPlan(data: any, user: any) {
  // Verify user is a coach or admin
  const { data: userProfile } = await supabaseAdmin
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!userProfile || !['coach', 'admin'].includes(userProfile.role)) {
    throw new Error('Unauthorized: Coach access required');
  }

  // Use service role to create coaching plan with elevated privileges
  const { data: plan, error } = await supabaseAdmin
    .from('coaching_plans')
    .insert(data)
    .select()
    .single();

  if (error) throw error;
  return plan;
}

async function sendBulkMessages(data: any, user: any) {
  // Verify user is a coach or admin
  const { data: userProfile } = await supabaseAdmin
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!userProfile || !['coach', 'admin'].includes(userProfile.role)) {
    throw new Error('Unauthorized: Coach access required');
  }

  // Implement bulk messaging logic using service role
  // This would typically involve sending messages to multiple couples
  return { messagesSent: data.recipients?.length || 0 };
}

async function generateAnalysisReport(data: any, user: any) {
  // Verify user has access to the couple data
  const { data: access } = await supabaseAdmin
    .from('couple_members')
    .select('couple_id')
    .eq('user_id', user.id)
    .eq('couple_id', data.coupleId)
    .single();

  if (!access) {
    throw new Error('Unauthorized: No access to this couple');
  }

  // Generate comprehensive analysis using service role access
  // This could include sensitive data aggregation
  return { analysisId: 'generated-analysis-id' };
}

async function adminUserManagement(data: any, user: any) {
  // Verify user is admin
  const { data: userProfile } = await supabaseAdmin
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!userProfile || userProfile.role !== 'admin') {
    throw new Error('Unauthorized: Admin access required');
  }

  // Perform admin operations using service role
  return { operation: 'completed' };
}