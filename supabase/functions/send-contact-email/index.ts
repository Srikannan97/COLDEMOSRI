import { Resend } from 'npm:resend@2.0.0';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { emailRateLimit } from '../_shared/rate-limit.ts';
import { withMonitoring, validateInput, validators, addSecurityHeaders } from '../_shared/monitoring.ts';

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

interface SystemNotification {
  type: 'welcome' | 'partner_joined' | 'assessment_complete' | 'coaching_plan_ready' | 'contact';
  recipients: string[];
  data: {
    name?: string;
    partnerName?: string;
    coupleId?: string;
    pairCode?: string;
    coachName?: string;
    subject?: string;
    message?: string;
    email?: string;
  };
}

// Email template functions
const createBaseTemplate = (title: string, content: string, footer?: string) => `
  <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg, #2CD5C4 0%, #59CBE8 100%); padding: 30px; border-radius: 16px; margin-bottom: 30px;">
      <h1 style="color: #00263E; margin: 0; font-size: 24px; font-weight: 700;">
        ${title}
      </h1>
      <p style="color: #00263E; margin: 10px 0 0 0; opacity: 0.8;">
        HeartConnect Therapy Portal
      </p>
    </div>
    
    ${content}
    
    <div style="margin-top: 30px; padding: 20px; background: #f0f9ff; border-radius: 12px; text-align: center;">
      <p style="color: #00263E; margin: 0; font-size: 14px;">
        ${footer || 'This email was sent from HeartConnect. Support: support@poojabharat.com'}
      </p>
    </div>
  </div>
`;

const getWelcomeEmailTemplate = (data: SystemNotification['data']) => createBaseTemplate(
  'Welcome to HeartConnect!',
  `
    <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
      <h2 style="color: #00263E; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Welcome, ${data.name}!</h2>
      <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
        Thank you for joining HeartConnect. You've taken an important step in strengthening your relationship.
      </p>
      <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
        Your couple ID: <strong>${data.coupleId}</strong><br>
        Your pair code: <strong>${data.pairCode}</strong>
      </p>
      <p style="color: #374151; line-height: 1.6;">
        Share your pair code with your partner so they can join you on this journey.
      </p>
    </div>
  `,
  'Welcome aboard! Reply to this email if you have any questions.'
);

const getPartnerJoinedTemplate = (data: SystemNotification['data']) => createBaseTemplate(
  'Your Partner Has Joined!',
  `
    <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
      <h2 style="color: #00263E; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Great news, ${data.name}!</h2>
      <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
        ${data.partnerName} has successfully joined HeartConnect using your pair code.
      </p>
      <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
        You can now both begin your assessment and start your relationship journey together.
      </p>
      <div style="text-align: center; margin: 24px 0;">
        <a href="https://connect.poojabharat.com/couples/dashboard" style="background: #2CD5C4; color: #00263E; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
          Start Assessment
        </a>
      </div>
    </div>
  `
);

const getAssessmentCompleteTemplate = (data: SystemNotification['data']) => createBaseTemplate(
  'Assessment Complete - Analysis Ready!',
  `
    <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
      <h2 style="color: #00263E; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Congratulations, ${data.name}!</h2>
      <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
        Both you and ${data.partnerName} have completed your relationship assessment.
      </p>
      <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
        Our AI system is now analysing your responses to create your personalised relationship analysis and coaching plan.
      </p>
      <div style="text-align: center; margin: 24px 0;">
        <a href="https://connect.poojabharat.com/couples/dashboard" style="background: #2CD5C4; color: #00263E; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
          View Analysis
        </a>
      </div>
    </div>
  `
);

const getCoachingPlanTemplate = (data: SystemNotification['data']) => createBaseTemplate(
  'Your Personalized Coaching Plan is Ready!',
  `
    <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
      <h2 style="color: #00263E; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Your Coaching Plan Awaits, ${data.name}!</h2>
      <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
        Based on your comprehensive assessment, we've created a personalised coaching plan designed specifically for you and ${data.partnerName}.
      </p>
      ${data.coachName ? `
        <p style="color: #374151; line-height: 1.6; margin-bottom: 16px;">
          You've been assigned to work with <strong>${data.coachName}</strong>, who will guide you through your relationship journey.
        </p>
      ` : ''}
      <div style="text-align: center; margin: 24px 0;">
        <a href="https://connect.poojabharat.com/couples/dashboard" style="background: #2CD5C4; color: #00263E; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
          View Your Plan
        </a>
      </div>
    </div>
  `
);

const getContactFormTemplate = (data: SystemNotification['data']) => createBaseTemplate(
  'New Contact Form Submission',
  `
    <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px; margin-bottom: 20px;">
      <h2 style="color: #00263E; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Contact Details</h2>
      
      <div style="margin-bottom: 16px;">
        <strong style="color: #00263E;">Name:</strong>
        <span style="color: #374151; margin-left: 8px;">${data.name}</span>
      </div>
      
      <div style="margin-bottom: 16px;">
        <strong style="color: #00263E;">Email:</strong>
        <span style="color: #374151; margin-left: 8px;">${data.email}</span>
      </div>
      
      <div style="margin-bottom: 16px;">
        <strong style="color: #00263E;">Subject:</strong>
        <span style="color: #374151; margin-left: 8px;">${data.subject || 'Not specified'}</span>
      </div>
    </div>
    
    <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 24px;">
      <h2 style="color: #00263E; margin: 0 0 16px 0; font-size: 18px; font-weight: 600;">Message</h2>
      <div style="background: #f9fafb; border-radius: 8px; padding: 16px; color: #374151; line-height: 1.6;">
        ${data.message?.replace(/\n/g, '<br>') || ''}
      </div>
    </div>
  `,
  `Reply directly to this email to respond to ${data.name}. Support: support@poojabharat.com`
);

Deno.serve(
  withMonitoring('send-contact-email', async (req, logger, monitor) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method !== 'POST') {
      logger.warn('Invalid method attempted', { method: req.method });
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        {
          status: 405,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Apply rate limiting
    const rateLimitResponse = emailRateLimit(req);
    if (rateLimitResponse) {
      logger.warn('Rate limit exceeded', { 
        ip: req.headers.get('x-forwarded-for') || 'unknown' 
      });
      return rateLimitResponse;
    }

    let body;
    try {
      body = await req.json();
    } catch (error) {
      logger.error('Invalid JSON in request body', error);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
    
    // Check if this is a system notification or contact form
    if (body.type && ['welcome', 'partner_joined', 'assessment_complete', 'coaching_plan_ready'].includes(body.type)) {
      logger.info('Processing system notification', { type: body.type });
      const response = await monitor.time(
        'system_notification_processing',
        () => handleSystemNotification(body as SystemNotification, logger),
        { type: body.type }
      );
      return addSecurityHeaders(response);
    } else {
      logger.info('Processing contact form submission');
      const response = await monitor.time(
        'contact_form_processing', 
        () => handleContactForm(body as ContactFormData, logger),
        { type: 'contact_form' }
      );
      return addSecurityHeaders(response);
    }
  })
);

const handleSystemNotification = async (notification: SystemNotification, logger: any) => {
  // Validate notification structure
  const validation = validateInput(notification, {
    type: validators.isString,
    recipients: (val) => Array.isArray(val) && val.length > 0 && val.every(validators.email),
    data: validators.isString // Just check it exists, structure varies by type
  }, ['type', 'recipients', 'data']);

  if (!validation.isValid) {
    logger.error('Invalid system notification data', { errors: validation.errors });
    return new Response(
      JSON.stringify({ error: 'Invalid notification data', details: validation.errors }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }

  const resend = new Resend(Deno.env.get('RESEND_API_KEY'));
  
  let template: string;
  let subject: string;
  let from = 'HeartConnect <noreply@poojabharat.com>';
  
  switch (notification.type) {
    case 'welcome':
      template = getWelcomeEmailTemplate(notification.data);
      subject = 'Welcome to HeartConnect - Let\'s Begin Your Journey!';
      break;
    case 'partner_joined':
      template = getPartnerJoinedTemplate(notification.data);
      subject = `${notification.data.partnerName} has joined HeartConnect!`;
      break;
    case 'assessment_complete':
      template = getAssessmentCompleteTemplate(notification.data);
      subject = 'Assessment Complete - Your Analysis is Ready!';
      break;
    case 'coaching_plan_ready':
      template = getCoachingPlanTemplate(notification.data);
      subject = 'Your Personalized Coaching Plan is Ready!';
      break;
    default:
      throw new Error('Unknown notification type');
  }

  const { data, error } = await resend.emails.send({
    from,
    to: notification.recipients,
    subject,
    html: template,
  });

  if (error) {
    logger.error('Failed to send system notification', error, { 
      type: notification.type, 
      recipients: notification.recipients 
    });
    return new Response(
      JSON.stringify({ error: 'Failed to send notification' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  logger.info('System notification sent successfully', { 
    type: notification.type,
    messageId: data?.id,
    recipients: notification.recipients.length
  });

  return new Response(
    JSON.stringify({ success: true, messageId: data?.id }),
    {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    }
  );
};

const handleContactForm = async (formData: ContactFormData, logger: any) => {
  // Validate contact form data
  const validation = validateInput(formData, {
    name: validators.nonEmpty,
    email: validators.email,
    subject: validators.maxLength(200),
    message: validators.nonEmpty,
    type: validators.isString
  }, ['name', 'email', 'message']);

  if (!validation.isValid) {
    logger.warn('Invalid contact form submission', { errors: validation.errors });
    return new Response(
      JSON.stringify({ error: 'Invalid form data', details: validation.errors }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  const { name, email, subject, message, type = 'general' } = formData;

  const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

  const emailSubject = subject || `New Contact Form Submission - ${type}`;
  const template = getContactFormTemplate({
    name,
    email,
    subject,
    message
  });
    
  const { data, error } = await resend.emails.send({
    from: 'HeartConnect <noreply@poojabharat.com>',
    to: ['support@poojabharat.com'],
    replyTo: email,
    subject: emailSubject,
    html: template,
  });

  if (error) {
    logger.error('Failed to send contact email', error, { 
      senderEmail: email, 
      subject: emailSubject 
    });
    return new Response(
      JSON.stringify({ error: 'Failed to send email. Please try again later.' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  logger.info('Contact form email sent successfully', { 
    messageId: data?.id,
    senderEmail: email,
    subject: emailSubject
  });
  return new Response(
    JSON.stringify({ 
      success: true,
      message: 'Thank you for your message. We\'ll get back to you soon!',
      messageId: data?.id
    }),
    {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    }
  );
};