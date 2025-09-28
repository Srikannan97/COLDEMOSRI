// Simple test version of spiritual analysis function
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('🧪 Test function started');

    // Test 1: Basic environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');

    console.log('Environment check:', {
      hasSupabaseUrl: !!supabaseUrl,
      hasServiceKey: !!supabaseServiceKey,
      hasAnthropicKey: !!anthropicKey
    });

    // Test 2: Create Supabase client
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    console.log('✅ Supabase client created');

    // Test 3: Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
      console.log('✅ Request body parsed:', requestBody);
    } catch (error) {
      console.error('❌ Failed to parse request body:', error);
      throw new Error('Invalid JSON in request body');
    }

    // Test 4: Validate required fields
    const { userId, analysisType, data } = requestBody;
    if (!userId || !analysisType || !data) {
      throw new Error('Missing required fields: userId, analysisType, data');
    }

    console.log('✅ Request validation passed');

    // Test 5: Check Anthropic API key
    if (!anthropicKey) {
      console.warn('⚠️ ANTHROPIC_API_KEY not set');
      return new Response(
        JSON.stringify({
          success: false,
          error: {
            code: 'MISSING_API_KEY',
            message: 'ANTHROPIC_API_KEY environment variable not set'
          },
          tests: {
            hasSupabaseUrl: !!supabaseUrl,
            hasServiceKey: !!supabaseServiceKey,
            hasAnthropicKey: !!anthropicKey,
            requestParsed: true,
            validationPassed: true
          }
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200
        }
      );
    }

    // Test 6: Simple database operation
    try {
      const { data: testData, error: dbError } = await supabase
        .from('ai_analysis_status')
        .select('count')
        .limit(1);

      if (dbError) {
        console.error('❌ Database test failed:', dbError);
        throw new Error(`Database error: ${dbError.message}`);
      }

      console.log('✅ Database connection test passed');
    } catch (dbError) {
      console.error('❌ Database connection failed:', dbError);
      throw new Error(`Database connection failed: ${dbError.message}`);
    }

    // All tests passed
    return new Response(
      JSON.stringify({
        success: true,
        message: 'All tests passed! Function is working correctly.',
        tests: {
          hasSupabaseUrl: !!supabaseUrl,
          hasServiceKey: !!supabaseServiceKey,
          hasAnthropicKey: !!anthropicKey,
          requestParsed: true,
          validationPassed: true,
          databaseConnected: true
        },
        receivedData: {
          userId,
          analysisType,
          dataKeys: Object.keys(data)
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error) {
    console.error('💥 Test function error:', error);

    return new Response(
      JSON.stringify({
        success: false,
        error: {
          code: 'TEST_FUNCTION_ERROR',
          message: error.message,
          timestamp: new Date().toISOString()
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});