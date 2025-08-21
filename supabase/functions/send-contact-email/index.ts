import { Resend } from 'npm:resend@2.0.0';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-requested-with',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  type?: string;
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

    const { name, email, subject, message, type = 'general' }: ContactFormData = await req.json();

    // Validate required fields
    if (!name || !email || !message) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: name, email, and message are required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Initialize Resend with API key from environment
    const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

    // Determine email subject
    const emailSubject = subject || `New Contact Form Submission - ${type}`;
    
    // Create HTML email template
    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #2CD5C4 0%, #59CBE8 100%); padding: 30px; border-radius: 16px; margin-bottom: 30px;">
          <h1 style="color: #00263E; margin: 0; font-size: 24px; font-weight: 700;">
            New Contact Form Submission
          </h1>
          <p style="color: #00263E; margin: 10px 0 0 0; opacity: 0.8;">
            HeartConnect Therapy Portal
          </p>
        </div>
        
        <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
          <h2 style="color: #00263E; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Contact Details</h2>
          
          <div style="margin-bottom: 16px;">
            <strong style="color: #00263E;">Name:</strong>
            <span style="color: #374151; margin-left: 8px;">${name}</span>
          </div>
          
          <div style="margin-bottom: 16px;">
            <strong style="color: #00263E;">Email:</strong>
            <span style="color: #374151; margin-left: 8px;">${email}</span>
          </div>
          
          <div style="margin-bottom: 16px;">
            <strong style="color: #00263E;">Subject:</strong>
            <span style="color: #374151; margin-left: 8px;">${subject || 'Not specified'}</span>
          </div>
          
          <div style="margin-bottom: 16px;">
            <strong style="color: #00263E;">Type:</strong>
            <span style="color: #374151; margin-left: 8px;">${type}</span>
          </div>
        </div>
        
        <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px;">
          <h2 style="color: #00263E; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Message</h2>
          <div style="background: #f9fafb; border-radius: 8px; padding: 16px; color: #374151; line-height: 1.6;">
            ${message.replace(/\n/g, '<br>')}
          </div>
        </div>
        
        <div style="margin-top: 30px; padding: 20px; background: #f0f9ff; border-radius: 12px; text-align: center;">
          <p style="color: #00263E; margin: 0; font-size: 14px;">
            This email was sent from the HeartConnect contact form.<br>
            Reply directly to this email to respond to ${name}. Support: support@poojabharat.com
          </p>
        </div>
      </div>
    `;

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: 'HeartConnect <noreply@poojabharat.com>',
      to: ['support@poojabharat.com'],
      replyTo: email,
      subject: emailSubject,
      html: htmlContent,
    });

    if (error) {
      console.error('Failed to send email:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to send email. Please try again later.' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully',
        id: data?.id 
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'An unexpected error occurred' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});