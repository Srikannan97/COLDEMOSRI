// =========================================================
// AI CONTENT GENERATOR - SECURE SERVER-SIDE FUNCTION
// File: supabase/functions/ai-content-generator/index.ts
// Purpose: Generate marketing content using AI APIs with secure key handling
// =========================================================

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface AIContentRequest {
  contentType: 'email' | 'social_post' | 'blog_post' | 'ad_copy' | 'proposal' | 'newsletter' | 'landing_page';
  prompt: string;
  brandVoice?: string;
  targetAudience?: string;
  tone?: 'professional' | 'friendly' | 'authoritative' | 'empathetic' | 'urgent';
  length?: 'short' | 'medium' | 'long';
  userToken: string;
}

// Server-side AI API client (keys never exposed to client)
class SecureAIClient {
  private openaiKey: string;
  private anthropicKey: string;

  constructor() {
    this.openaiKey = Deno.env.get('OPENAI_API_KEY') ?? '';
    this.anthropicKey = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
    
    if (!this.openaiKey && !this.anthropicKey) {
      throw new Error('No AI API keys configured');
    }
  }

  async generateContent(request: AIContentRequest): Promise<string> {
    // Use Anthropic Claude for therapy/relationship content (more appropriate)
    if (this.anthropicKey) {
      return this.generateWithClaude(request);
    }
    
    // Fallback to OpenAI if Claude not available
    if (this.openaiKey) {
      return this.generateWithOpenAI(request);
    }
    
    throw new Error('No AI service available');
  }

  private async generateWithClaude(request: AIContentRequest): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildUserPrompt(request);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.anthropicKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Claude API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result.content[0].text;
  }

  private async generateWithOpenAI(request: AIContentRequest): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildUserPrompt(request);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.openaiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result.choices[0].message.content;
  }

  private buildSystemPrompt(request: AIContentRequest): string {
    return `You are a professional content writer specializing in relationship coaching and therapy services for PoojaBharat's HeartConnect platform.

Brand Voice: ${request.brandVoice || 'Professional, empathetic, and evidence-based'}
Tone: ${request.tone || 'professional'}
Content Type: ${request.contentType}

Guidelines:
- Use evidence-based relationship advice
- Maintain professional therapeutic boundaries
- Be culturally sensitive and inclusive
- Include actionable insights
- Avoid making medical or psychological diagnoses
- Focus on growth, healing, and connection
- Use "we" language to build trust and collaboration`;
  }

  private buildUserPrompt(request: AIContentRequest): string {
    let lengthGuidance = '';
    switch (request.length) {
      case 'short': lengthGuidance = 'Keep it concise (100-200 words)'; break;
      case 'medium': lengthGuidance = 'Medium length (300-500 words)'; break;
      case 'long': lengthGuidance = 'Detailed content (600-1000 words)'; break;
      default: lengthGuidance = 'Appropriate length for the content type';
    }

    return `Create ${request.contentType} content with the following requirements:

Prompt: ${request.prompt}
Target Audience: ${request.targetAudience || 'Couples seeking relationship improvement'}
Length: ${lengthGuidance}

Please create engaging, helpful content that aligns with PoojaBharat's mission of transforming relationships through professional guidance.`;
  }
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

    const requestData: AIContentRequest = await req.json();

    // Validate required fields
    if (!requestData.contentType || !requestData.prompt || !requestData.userToken) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: contentType, prompt, and userToken are required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Verify user authentication and permissions
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(requestData.userToken);
    
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Check if user has permission to generate AI content
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('role, tier, tier_limits')
      .eq('id', user.id)
      .single();

    if (!profile || !['coach', 'admin'].includes(profile.role)) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized: AI content generation requires coach or admin access' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Check tier limits for AI tools
    if (!profile.tier_limits?.ai_tools) {
      return new Response(
        JSON.stringify({ error: 'AI tools not available on your current plan' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Generate content using secure AI client
    const aiClient = new SecureAIClient();
    const generatedContent = await aiClient.generateContent(requestData);

    // Log the content generation for analytics
    await supabaseAdmin
      .from('ai_marketing_content')
      .insert({
        user_id: user.id,
        content_type: requestData.contentType,
        title: `AI Generated ${requestData.contentType}`,
        content_body: generatedContent,
        ai_prompt: requestData.prompt,
        ai_model: this.anthropicKey ? 'claude-3-sonnet' : 'gpt-4',
        tone: requestData.tone || 'professional',
        brand_voice: requestData.brandVoice,
        target_audience: requestData.targetAudience
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        content: generatedContent,
        contentType: requestData.contentType,
        generatedAt: new Date().toISOString()
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('AI content generation error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Failed to generate content' 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});