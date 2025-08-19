// =========================================================
// SECURE AI CLIENT - CLIENT-SIDE INTERFACE
// File: src/lib/ai-client.ts
// Purpose: Client-side interface for AI content generation (server-side processing)
// =========================================================

import { supabase } from './supabase';
import { publicConfig } from './config';

export interface AIContentRequest {
  contentType: 'email' | 'social_post' | 'blog_post' | 'ad_copy' | 'proposal' | 'newsletter' | 'landing_page';
  prompt: string;
  brandVoice?: string;
  targetAudience?: string;
  tone?: 'professional' | 'friendly' | 'authoritative' | 'empathetic' | 'urgent';
  length?: 'short' | 'medium' | 'long';
}

export interface AIContentResponse {
  success: boolean;
  content?: string;
  contentType?: string;
  generatedAt?: string;
  error?: string;
}

/**
 * Secure AI Content Generator
 * All API keys are handled server-side for security
 */
export class AIContentClient {
  
  async generateContent(request: AIContentRequest): Promise<AIContentResponse> {
    try {
      // Get current user session token
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        throw new Error('Authentication required for AI content generation');
      }

      // Call secure server-side function
      const response = await fetch(`${publicConfig.supabase.url}/functions/v1/ai-content-generator`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          ...request,
          userToken: session.access_token
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate content');
      }

      return result;

    } catch (error) {
      console.error('AI content generation failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'AI content generation failed'
      };
    }
  }

  async generateEmail(subject: string, audience: string, tone: string = 'professional'): Promise<string> {
    const response = await this.generateContent({
      contentType: 'email',
      prompt: `Create an email with subject: ${subject}`,
      targetAudience: audience,
      tone: tone as any,
      length: 'medium'
    });

    if (response.success && response.content) {
      return response.content;
    }

    throw new Error(response.error || 'Failed to generate email content');
  }

  async generateSocialPost(topic: string, platform: string = 'linkedin'): Promise<string> {
    const response = await this.generateContent({
      contentType: 'social_post',
      prompt: `Create a ${platform} post about: ${topic}`,
      tone: 'friendly',
      length: 'short'
    });

    if (response.success && response.content) {
      return response.content;
    }

    throw new Error(response.error || 'Failed to generate social media content');
  }

  async generateBlogPost(title: string, audience: string = 'couples seeking relationship improvement'): Promise<string> {
    const response = await this.generateContent({
      contentType: 'blog_post',
      prompt: `Write a blog post titled: ${title}`,
      targetAudience: audience,
      tone: 'professional',
      length: 'long'
    });

    if (response.success && response.content) {
      return response.content;
    }

    throw new Error(response.error || 'Failed to generate blog content');
  }
}

export const aiClient = new AIContentClient();