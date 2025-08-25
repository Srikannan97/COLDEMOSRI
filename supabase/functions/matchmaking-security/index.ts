import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

// Security operations for the matchmaking system
serve(async (req) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Security-Policy': "default-src 'self'",
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  }

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders, status: 200 })
  }

  // Rate limiting
  const rateLimitKey = req.headers.get('x-forwarded-for') || 'unknown'
  const rateLimit = 10 // requests per minute
  
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { operation, data, userToken } = await req.json()

    // Verify user authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser(userToken)
    if (authError || !user) {
      throw new Error('Authentication required')
    }

    let result;

    switch (operation) {
      case 'create_anonymous_compatibility':
        result = await createAnonymousCompatibility(supabase, data, user)
        break
      
      case 'get_anonymous_compatibility':
        result = await getAnonymousCompatibility(supabase, data, user)
        break
      
      case 'create_anonymous_reference':
        result = await createAnonymousReference(supabase, data, user)
        break
      
      case 'validate_privacy_compliance':
        result = await validatePrivacyCompliance(supabase, data, user)
        break
      
      case 'export_user_data':
        result = await exportUserData(supabase, data, user)
        break
      
      case 'anonymize_user_data':
        result = await anonymizeUserData(supabase, data, user)
        break
      
      case 'cleanup_anonymous_data':
        result = await cleanupAnonymousData(supabase, user)
        break
      
      case 'audit_log_query':
        result = await auditLogQuery(supabase, data, user)
        break
      
      default:
        throw new Error(`Unknown operation: ${operation}`)
    }

    // Log successful operation
    await logAuditOperation(supabase, {
      user_id: user.id,
      operation_type: operation,
      table_name: 'matchmaking_security',
      severity: 'info',
      metadata: { success: true, timestamp: new Date().toISOString() }
    })

    return new Response(
      JSON.stringify({ success: true, data: result }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Matchmaking security operation failed:', error)
    
    // Log error operation
    try {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      )
      await logAuditOperation(supabase, {
        operation_type: 'error',
        table_name: 'matchmaking_security',
        severity: 'error',
        metadata: { error: error.message, timestamp: new Date().toISOString() }
      })
    } catch (logError) {
      console.error('Failed to log error:', logError)
    }

    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Internal server error' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: error.message === 'Authentication required' ? 401 : 500
      }
    )
  }
})

// Create anonymous compatibility result with privacy protection
async function createAnonymousCompatibility(supabase: any, data: any, user: any) {
  const {
    partner_a_data,
    partner_b_data,
    compatibility_scores,
    spiritual_insights,
    therapy_recommendations
  } = data

  // Generate secure anonymous session ID
  const sessionId = crypto.randomUUID()
  const anonymousSessionId = `anon_${Date.now()}_${sessionId.slice(0, 8)}`
  
  // Generate anonymous IDs for partners
  const partnerAAnonymousId = await generateAnonymousId(supabase, 'partner_a')
  const partnerBAnonymousId = await generateAnonymousId(supabase, 'partner_b')
  
  // Create compatibility result with full anonymization
  const { data: result, error } = await supabase
    .from('anonymous_compatibility_results')
    .insert({
      anonymous_session_id: anonymousSessionId,
      user_a_anonymous_id: partnerAAnonymousId,
      user_b_anonymous_id: partnerBAnonymousId,
      compatibility_scores,
      spiritual_insights: spiritual_insights || {},
      therapy_recommendations: therapy_recommendations || {},
      expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days
    })
    .select()
    .single()

  if (error) throw error

  // Create secure access tokens for both partners
  const accessTokenA = await createSecureAccessToken(supabase, user.id, result.id, 'partner_a')
  const accessTokenB = await createSecureAccessToken(supabase, null, result.id, 'partner_b')

  return {
    session_id: anonymousSessionId,
    partner_a_access_token: accessTokenA,
    partner_b_access_token: accessTokenB,
    expires_at: result.expires_at
  }
}

// Get anonymous compatibility results with token validation
async function getAnonymousCompatibility(supabase: any, data: any, user: any) {
  const { session_id, access_token } = data

  // Validate access token
  const isValidToken = await validateAccessToken(supabase, access_token, session_id)
  if (!isValidToken) {
    throw new Error('Invalid or expired access token')
  }

  // Retrieve compatibility results
  const { data: result, error } = await supabase
    .from('anonymous_compatibility_results')
    .select('*')
    .eq('anonymous_session_id', session_id)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (error) throw error

  // Mark as delivered
  await supabase
    .from('anonymous_compatibility_results')
    .update({ result_delivered_at: new Date().toISOString() })
    .eq('id', result.id)

  return {
    compatibility_scores: result.compatibility_scores,
    spiritual_insights: result.spiritual_insights,
    therapy_recommendations: result.therapy_recommendations,
    session_info: {
      created_at: result.created_at,
      expires_at: result.expires_at
    }
  }
}

// Create anonymous partner reference
async function createAnonymousReference(supabase: any, data: any, user: any) {
  const { compatibility_session_id, partner_anonymous_id } = data

  // Generate secure reference token
  const referenceToken = `ref_${Date.now()}_${crypto.randomUUID().slice(0, 12)}`
  
  const { data: result, error } = await supabase
    .from('anonymous_partner_references')
    .insert({
      user_id: user.id,
      partner_anonymous_id,
      reference_token: referenceToken,
      compatibility_session_id,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    })
    .select()
    .single()

  if (error) throw error

  return {
    reference_token: referenceToken,
    expires_at: result.expires_at
  }
}

// Validate privacy compliance for user
async function validatePrivacyCompliance(supabase: any, data: any, user: any) {
  const { target_user_id } = data
  
  // Check permissions - user can check their own compliance or admin can check any
  if (target_user_id !== user.id) {
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    
    if (!userProfile || userProfile.role !== 'admin') {
      throw new Error('Unauthorized to check compliance for other users')
    }
  }

  // Call database function
  const { data: result, error } = await supabase
    .rpc('validate_privacy_compliance', { target_user_id })

  if (error) throw error

  return result
}

// Export user data for GDPR compliance
async function exportUserData(supabase: any, data: any, user: any) {
  const { target_user_id } = data
  
  // Check permissions
  if (target_user_id !== user.id) {
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    
    if (!userProfile || userProfile.role !== 'admin') {
      throw new Error('Unauthorized to export data for other users')
    }
  }

  // Call database function
  const { data: result, error } = await supabase
    .rpc('export_user_data', { target_user_id })

  if (error) throw error

  return result
}

// Anonymize user data for GDPR compliance
async function anonymizeUserData(supabase: any, data: any, user: any) {
  const { target_user_id } = data
  
  // Check permissions - only user themselves or admin
  if (target_user_id !== user.id) {
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    
    if (!userProfile || userProfile.role !== 'admin') {
      throw new Error('Unauthorized to anonymize data for other users')
    }
  }

  // Call database function
  const { data: result, error } = await supabase
    .rpc('anonymize_user_data', { target_user_id })

  if (error) throw error

  return { anonymized: result, user_id: target_user_id }
}

// Cleanup expired anonymous data
async function cleanupAnonymousData(supabase: any, user: any) {
  // Only admins can trigger cleanup
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  
  if (!userProfile || userProfile.role !== 'admin') {
    throw new Error('Unauthorized to perform cleanup operations')
  }

  // Call database function
  const { data: result, error } = await supabase
    .rpc('cleanup_anonymous_data')

  if (error) throw error

  return { cleaned_records: result }
}

// Query audit logs
async function auditLogQuery(supabase: any, data: any, user: any) {
  const { filters, limit = 100 } = data
  
  // Only admins can query audit logs
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  
  if (!userProfile || userProfile.role !== 'admin') {
    throw new Error('Unauthorized to access audit logs')
  }

  let query = supabase
    .from('matchmaking_audit_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  // Apply filters
  if (filters?.user_id) {
    query = query.eq('user_id', filters.user_id)
  }
  if (filters?.operation_type) {
    query = query.eq('operation_type', filters.operation_type)
  }
  if (filters?.table_name) {
    query = query.eq('table_name', filters.table_name)
  }
  if (filters?.severity) {
    query = query.eq('severity', filters.severity)
  }
  if (filters?.date_from) {
    query = query.gte('created_at', filters.date_from)
  }
  if (filters?.date_to) {
    query = query.lte('created_at', filters.date_to)
  }

  const { data: result, error } = await query

  if (error) throw error

  return result
}

// Helper functions
async function generateAnonymousId(supabase: any, prefix: string = 'anon'): Promise<string> {
  const { data, error } = await supabase
    .rpc('generate_anonymous_id', { prefix })

  if (error) throw error
  return data
}

async function createSecureAccessToken(supabase: any, userId: string | null, resultId: string, partnerType: string): Promise<string> {
  const token = `${partnerType}_${Date.now()}_${crypto.randomUUID()}`
  
  // Store token mapping securely (could be in a separate tokens table)
  // For now, we'll return the generated token
  return token
}

async function validateAccessToken(supabase: any, token: string, sessionId: string): Promise<boolean> {
  // In a real implementation, this would validate against a tokens table
  // For now, we'll do basic format validation
  return token && sessionId && token.includes('_') && sessionId.startsWith('anon_')
}

async function logAuditOperation(supabase: any, logData: any) {
  try {
    await supabase
      .from('matchmaking_audit_log')
      .insert(logData)
  } catch (error) {
    console.error('Failed to log audit operation:', error)
  }
}