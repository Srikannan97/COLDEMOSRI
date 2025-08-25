/**
 * Anonymous Community Platform Backend Services
 * 
 * Provides comprehensive backend services for the HeartConnect anonymous community platform.
 * Focuses on privacy-first community engagement with secure identity management.
 * 
 * Features:
 * - Anonymous identity generation and management
 * - Secure reputation scoring system  
 * - Content creation with anonymous attribution
 * - Role-based permissions system
 * - Privacy-protected interactions
 * - Community search without identity exposure
 * - Anonymous engagement tracking
 * 
 * @author HeartConnect Backend Team
 * @version 1.0.0
 * @created 2025-08-24
 */

import { supabase } from './database';

// =====================================================
// TYPE DEFINITIONS
// =====================================================

export interface AnonymousCommunityProfile {
  id: string;
  user_id: string;
  anonymous_handle: string;
  display_name?: string;
  avatar_seed: string;
  profile_hash: string;
  anonymity_level: number;
  is_verified: boolean;
  is_active: boolean;
  reputation_score: number;
  trust_level: number;
  community_points: number;
  total_posts: number;
  total_interactions: number;
  last_activity_at: string;
  created_at: string;
  updated_at: string;
}

export interface CommunityContent {
  id: string;
  anonymous_profile_id: string;
  content_type: 'post' | 'comment' | 'reply' | 'share' | 'question' | 'answer';
  title?: string;
  content: string;
  content_hash: string;
  parent_id?: string;
  thread_id?: string;
  reply_to_id?: string;
  category?: string;
  tags?: string[];
  topic?: string;
  upvotes: number;
  downvotes: number;
  reply_count: number;
  view_count: number;
  share_count: number;
  is_pinned: boolean;
  is_locked: boolean;
  is_archived: boolean;
  moderation_status: 'pending' | 'approved' | 'flagged' | 'removed';
  moderation_reason?: string;
  visibility_level: number;
  is_anonymous: boolean;
  is_sensitive: boolean;
  created_at: string;
  updated_at: string;
  last_activity_at: string;
}

export interface CommunityInteraction {
  id: string;
  anonymous_profile_id: string;
  content_id: string;
  interaction_type: 'upvote' | 'downvote' | 'bookmark' | 'share' | 'report' | 'follow' | 'block';
  interaction_value: number;
  interaction_data?: Record<string, any>;
  interaction_hash: string;
  is_anonymous: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnonymousReputationScore {
  id: string;
  anonymous_profile_id: string;
  content_quality_score: number;
  engagement_score: number;
  helpfulness_score: number;
  trustworthiness_score: number;
  community_contribution_score: number;
  total_reputation: number;
  reputation_trend: 'rising' | 'stable' | 'declining';
  last_calculated_at: string;
  calculation_version: number;
  reputation_hash: string;
  daily_reputation: number;
  weekly_reputation: number;
  monthly_reputation: number;
  created_at: string;
  updated_at: string;
}

export interface CommunityRole {
  id: string;
  role_name: string;
  role_description?: string;
  role_level: number;
  can_create_posts: boolean;
  can_comment: boolean;
  can_vote: boolean;
  can_report_content: boolean;
  can_moderate_content: boolean;
  can_pin_content: boolean;
  can_lock_threads: boolean;
  can_ban_users: boolean;
  can_manage_roles: boolean;
  can_access_analytics: boolean;
  min_reputation_required: number;
  min_trust_level_required: number;
  min_community_points_required: number;
  min_days_active: number;
  min_posts_created: number;
  min_helpful_interactions: number;
  is_default_role: boolean;
  is_system_role: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CommunitySearchResult {
  content_id: string;
  anonymous_handle: string;
  content_type: string;
  title?: string;
  content_preview: string;
  category?: string;
  tags?: string[];
  upvotes: number;
  downvotes: number;
  reply_count: number;
  created_at: string;
  relevance_score: number;
}

export interface CommunityEngagementAnalytics {
  id: string;
  date_bucket: string;
  hour_bucket?: number;
  total_active_users: number;
  total_posts_created: number;
  total_comments_created: number;
  total_votes_cast: number;
  total_content_views: number;
  total_content_shares: number;
  average_post_engagement_rate: number;
  average_comment_depth: number;
  average_thread_length: number;
  positive_interaction_percentage: number;
  content_quality_score: number;
  community_sentiment_score: number;
  category_engagement_breakdown?: Record<string, any>;
  topic_popularity_breakdown?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface CreateContentRequest {
  content_type: 'post' | 'comment' | 'reply' | 'share' | 'question' | 'answer';
  title?: string;
  content: string;
  parent_id?: string;
  category?: string;
  tags?: string[];
}

export interface InteractionRequest {
  interaction_type: 'upvote' | 'downvote' | 'bookmark' | 'share' | 'report' | 'follow' | 'block';
  interaction_value?: number;
}

export interface SearchRequest {
  query?: string;
  category?: string;
  content_type?: 'post' | 'comment' | 'reply' | 'share' | 'question' | 'answer';
  limit?: number;
  offset?: number;
}

// =====================================================
// ANONYMOUS COMMUNITY PROFILE MANAGEMENT
// =====================================================

export class AnonymousCommunityProfileManager {
  /**
   * Creates a new anonymous community profile for a user
   */
  static async createAnonymousProfile(
    userId: string,
    options: {
      display_name?: string;
      anonymity_level?: number;
    } = {}
  ): Promise<AnonymousCommunityProfile> {
    try {
      const { display_name, anonymity_level = 3 } = options;

      // Check if user already has an anonymous profile
      const { data: existingProfile } = await supabase
        .from('anonymous_community_profiles')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (existingProfile) {
        throw new Error('User already has an anonymous community profile');
      }

      // Call the database function to create the profile
      const { data, error } = await supabase
        .rpc('create_anonymous_community_profile', {
          p_user_id: userId,
          p_display_name: display_name,
          p_anonymity_level: anonymity_level
        });

      if (error) {
        console.error('Error creating anonymous profile:', error);
        throw new Error(`Failed to create anonymous profile: ${error.message}`);
      }

      // Fetch the created profile
      const { data: profile, error: fetchError } = await supabase
        .from('anonymous_community_profiles')
        .select('*')
        .eq('id', data)
        .single();

      if (fetchError) {
        console.error('Error fetching created profile:', fetchError);
        throw new Error(`Failed to fetch created profile: ${fetchError.message}`);
      }

      return profile as AnonymousCommunityProfile;
    } catch (error) {
      console.error('Error in createAnonymousProfile:', error);
      throw error;
    }
  }

  /**
   * Gets the anonymous community profile for a user
   */
  static async getAnonymousProfile(userId: string): Promise<AnonymousCommunityProfile | null> {
    try {
      const { data, error } = await supabase
        .from('anonymous_community_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Profile not found
        }
        console.error('Error fetching anonymous profile:', error);
        throw new Error(`Failed to fetch anonymous profile: ${error.message}`);
      }

      return data as AnonymousCommunityProfile;
    } catch (error) {
      console.error('Error in getAnonymousProfile:', error);
      throw error;
    }
  }

  /**
   * Updates an anonymous community profile
   */
  static async updateAnonymousProfile(
    userId: string,
    updates: Partial<Pick<AnonymousCommunityProfile, 'display_name' | 'anonymity_level'>>
  ): Promise<AnonymousCommunityProfile> {
    try {
      const { data, error } = await supabase
        .from('anonymous_community_profiles')
        .update(updates)
        .eq('user_id', userId)
        .select('*')
        .single();

      if (error) {
        console.error('Error updating anonymous profile:', error);
        throw new Error(`Failed to update anonymous profile: ${error.message}`);
      }

      return data as AnonymousCommunityProfile;
    } catch (error) {
      console.error('Error in updateAnonymousProfile:', error);
      throw error;
    }
  }

  /**
   * Gets profile reputation scores
   */
  static async getProfileReputation(profileId: string): Promise<AnonymousReputationScore | null> {
    try {
      const { data, error } = await supabase
        .from('anonymous_reputation_scores')
        .select('*')
        .eq('anonymous_profile_id', profileId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Reputation not found
        }
        console.error('Error fetching reputation scores:', error);
        throw new Error(`Failed to fetch reputation scores: ${error.message}`);
      }

      return data as AnonymousReputationScore;
    } catch (error) {
      console.error('Error in getProfileReputation:', error);
      throw error;
    }
  }

  /**
   * Recalculates reputation score for a profile
   */
  static async recalculateReputation(profileId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .rpc('calculate_reputation_score', {
          p_profile_id: profileId
        });

      if (error) {
        console.error('Error calculating reputation score:', error);
        throw new Error(`Failed to calculate reputation score: ${error.message}`);
      }

      return data as number;
    } catch (error) {
      console.error('Error in recalculateReputation:', error);
      throw error;
    }
  }
}

// =====================================================
// COMMUNITY CONTENT MANAGEMENT
// =====================================================

export class CommunityContentManager {
  /**
   * Creates new community content
   */
  static async createContent(
    profileId: string,
    contentRequest: CreateContentRequest
  ): Promise<CommunityContent> {
    try {
      const { content_type, title, content, parent_id, category, tags } = contentRequest;

      // Validate content
      if (!content || content.trim().length === 0) {
        throw new Error('Content cannot be empty');
      }

      if (content.length > 10000) {
        throw new Error('Content exceeds maximum length of 10000 characters');
      }

      if (title && title.length > 200) {
        throw new Error('Title exceeds maximum length of 200 characters');
      }

      // Call the database function to create content
      const { data, error } = await supabase
        .rpc('create_community_content', {
          p_profile_id: profileId,
          p_content_type: content_type,
          p_title: title,
          p_content: content,
          p_parent_id: parent_id,
          p_category: category,
          p_tags: tags
        });

      if (error) {
        console.error('Error creating community content:', error);
        throw new Error(`Failed to create community content: ${error.message}`);
      }

      // Fetch the created content
      const { data: createdContent, error: fetchError } = await supabase
        .from('community_content')
        .select('*')
        .eq('id', data)
        .single();

      if (fetchError) {
        console.error('Error fetching created content:', fetchError);
        throw new Error(`Failed to fetch created content: ${fetchError.message}`);
      }

      return createdContent as CommunityContent;
    } catch (error) {
      console.error('Error in createContent:', error);
      throw error;
    }
  }

  /**
   * Gets community content by ID
   */
  static async getContent(contentId: string): Promise<CommunityContent | null> {
    try {
      const { data, error } = await supabase
        .from('community_content')
        .select('*')
        .eq('id', contentId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Content not found
        }
        console.error('Error fetching content:', error);
        throw new Error(`Failed to fetch content: ${error.message}`);
      }

      // Increment view count
      await supabase
        .from('community_content')
        .update({ view_count: (data.view_count || 0) + 1 })
        .eq('id', contentId);

      return data as CommunityContent;
    } catch (error) {
      console.error('Error in getContent:', error);
      throw error;
    }
  }

  /**
   * Gets content with anonymous profile information
   */
  static async getContentWithProfile(contentId: string): Promise<{
    content: CommunityContent;
    profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score' | 'trust_level'>;
  } | null> {
    try {
      const { data, error } = await supabase
        .from('community_content')
        .select(`
          *,
          anonymous_community_profiles!inner(
            anonymous_handle,
            reputation_score,
            trust_level
          )
        `)
        .eq('id', contentId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('Error fetching content with profile:', error);
        throw new Error(`Failed to fetch content with profile: ${error.message}`);
      }

      return {
        content: data as CommunityContent,
        profile: data.anonymous_community_profiles as Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score' | 'trust_level'>
      };
    } catch (error) {
      console.error('Error in getContentWithProfile:', error);
      throw error;
    }
  }

  /**
   * Gets content replies/comments
   */
  static async getContentReplies(
    contentId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score' | 'trust_level'> }>> {
    try {
      const { data, error } = await supabase
        .from('community_content')
        .select(`
          *,
          anonymous_community_profiles!inner(
            anonymous_handle,
            reputation_score,
            trust_level
          )
        `)
        .eq('parent_id', contentId)
        .eq('moderation_status', 'approved')
        .order('created_at', { ascending: true })
        .range(offset, offset + limit - 1);

      if (error) {
        console.error('Error fetching content replies:', error);
        throw new Error(`Failed to fetch content replies: ${error.message}`);
      }

      return data.map(item => ({
        ...item,
        profile: item.anonymous_community_profiles
      })) as Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score' | 'trust_level'> }>;
    } catch (error) {
      console.error('Error in getContentReplies:', error);
      throw error;
    }
  }

  /**
   * Updates community content
   */
  static async updateContent(
    contentId: string,
    profileId: string,
    updates: Partial<Pick<CommunityContent, 'title' | 'content' | 'category' | 'tags'>>
  ): Promise<CommunityContent> {
    try {
      // Verify ownership
      const { data: existingContent } = await supabase
        .from('community_content')
        .select('anonymous_profile_id')
        .eq('id', contentId)
        .single();

      if (!existingContent || existingContent.anonymous_profile_id !== profileId) {
        throw new Error('Unauthorized to update this content');
      }

      const { data, error } = await supabase
        .from('community_content')
        .update(updates)
        .eq('id', contentId)
        .select('*')
        .single();

      if (error) {
        console.error('Error updating content:', error);
        throw new Error(`Failed to update content: ${error.message}`);
      }

      return data as CommunityContent;
    } catch (error) {
      console.error('Error in updateContent:', error);
      throw error;
    }
  }

  /**
   * Deletes community content
   */
  static async deleteContent(contentId: string, profileId: string): Promise<boolean> {
    try {
      // Verify ownership
      const { data: existingContent } = await supabase
        .from('community_content')
        .select('anonymous_profile_id')
        .eq('id', contentId)
        .single();

      if (!existingContent || existingContent.anonymous_profile_id !== profileId) {
        throw new Error('Unauthorized to delete this content');
      }

      const { error } = await supabase
        .from('community_content')
        .delete()
        .eq('id', contentId);

      if (error) {
        console.error('Error deleting content:', error);
        throw new Error(`Failed to delete content: ${error.message}`);
      }

      return true;
    } catch (error) {
      console.error('Error in deleteContent:', error);
      throw error;
    }
  }
}

// =====================================================
// COMMUNITY INTERACTION MANAGEMENT
// =====================================================

export class CommunityInteractionManager {
  /**
   * Handles community interactions (votes, bookmarks, etc.)
   */
  static async handleInteraction(
    profileId: string,
    contentId: string,
    interactionRequest: InteractionRequest
  ): Promise<boolean> {
    try {
      const { interaction_type, interaction_value = 1 } = interactionRequest;

      // Validate interaction value
      if (interaction_value < -5 || interaction_value > 5) {
        throw new Error('Interaction value must be between -5 and 5');
      }

      // Call the database function to handle interaction
      const { data, error } = await supabase
        .rpc('handle_community_interaction', {
          p_profile_id: profileId,
          p_content_id: contentId,
          p_interaction_type: interaction_type,
          p_interaction_value: interaction_value
        });

      if (error) {
        console.error('Error handling community interaction:', error);
        throw new Error(`Failed to handle community interaction: ${error.message}`);
      }

      return data as boolean;
    } catch (error) {
      console.error('Error in handleInteraction:', error);
      throw error;
    }
  }

  /**
   * Gets user interactions for specific content
   */
  static async getUserContentInteractions(
    profileId: string,
    contentId: string
  ): Promise<CommunityInteraction[]> {
    try {
      const { data, error } = await supabase
        .from('community_interactions')
        .select('*')
        .eq('anonymous_profile_id', profileId)
        .eq('content_id', contentId);

      if (error) {
        console.error('Error fetching user interactions:', error);
        throw new Error(`Failed to fetch user interactions: ${error.message}`);
      }

      return data as CommunityInteraction[];
    } catch (error) {
      console.error('Error in getUserContentInteractions:', error);
      throw error;
    }
  }

  /**
   * Gets all interactions for a piece of content
   */
  static async getContentInteractions(
    contentId: string,
    interactionType?: string
  ): Promise<CommunityInteraction[]> {
    try {
      let query = supabase
        .from('community_interactions')
        .select('*')
        .eq('content_id', contentId);

      if (interactionType) {
        query = query.eq('interaction_type', interactionType);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching content interactions:', error);
        throw new Error(`Failed to fetch content interactions: ${error.message}`);
      }

      return data as CommunityInteraction[];
    } catch (error) {
      console.error('Error in getContentInteractions:', error);
      throw error;
    }
  }

  /**
   * Removes an interaction
   */
  static async removeInteraction(
    profileId: string,
    contentId: string,
    interactionType: string
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('community_interactions')
        .delete()
        .eq('anonymous_profile_id', profileId)
        .eq('content_id', contentId)
        .eq('interaction_type', interactionType);

      if (error) {
        console.error('Error removing interaction:', error);
        throw new Error(`Failed to remove interaction: ${error.message}`);
      }

      return true;
    } catch (error) {
      console.error('Error in removeInteraction:', error);
      throw error;
    }
  }
}

// =====================================================
// COMMUNITY SEARCH AND DISCOVERY
// =====================================================

export class CommunitySearchManager {
  /**
   * Searches community content anonymously
   */
  static async searchContent(searchRequest: SearchRequest): Promise<CommunitySearchResult[]> {
    try {
      const { query, category, content_type, limit = 20, offset = 0 } = searchRequest;

      // Call the database function for anonymous search
      const { data, error } = await supabase
        .rpc('search_community_content', {
          p_search_query: query,
          p_category: category,
          p_content_type: content_type,
          p_limit: limit,
          p_offset: offset
        });

      if (error) {
        console.error('Error searching community content:', error);
        throw new Error(`Failed to search community content: ${error.message}`);
      }

      return data as CommunitySearchResult[];
    } catch (error) {
      console.error('Error in searchContent:', error);
      throw error;
    }
  }

  /**
   * Gets trending content
   */
  static async getTrendingContent(
    timeframe: 'hour' | 'day' | 'week' | 'month' = 'day',
    limit: number = 20
  ): Promise<Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>> {
    try {
      let timeCondition: string;
      switch (timeframe) {
        case 'hour':
          timeCondition = "created_at >= NOW() - INTERVAL '1 hour'";
          break;
        case 'day':
          timeCondition = "created_at >= NOW() - INTERVAL '1 day'";
          break;
        case 'week':
          timeCondition = "created_at >= NOW() - INTERVAL '1 week'";
          break;
        case 'month':
          timeCondition = "created_at >= NOW() - INTERVAL '1 month'";
          break;
        default:
          timeCondition = "created_at >= NOW() - INTERVAL '1 day'";
      }

      // Use a more complex query for trending content
      const { data, error } = await supabase
        .from('community_content')
        .select(`
          *,
          anonymous_community_profiles!inner(
            anonymous_handle,
            reputation_score
          )
        `)
        .eq('moderation_status', 'approved')
        .lte('visibility_level', 3)
        .gte('created_at', new Date(Date.now() - (timeframe === 'hour' ? 3600000 : timeframe === 'day' ? 86400000 : timeframe === 'week' ? 604800000 : 2592000000)).toISOString())
        .order('upvotes', { ascending: false })
        .order('reply_count', { ascending: false })
        .order('view_count', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching trending content:', error);
        throw new Error(`Failed to fetch trending content: ${error.message}`);
      }

      return data.map(item => ({
        ...item,
        profile: item.anonymous_community_profiles
      })) as Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>;
    } catch (error) {
      console.error('Error in getTrendingContent:', error);
      throw error;
    }
  }

  /**
   * Gets recent community activity
   */
  static async getRecentActivity(
    limit: number = 20,
    offset: number = 0
  ): Promise<Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>> {
    try {
      const { data, error } = await supabase
        .from('community_content')
        .select(`
          *,
          anonymous_community_profiles!inner(
            anonymous_handle,
            reputation_score
          )
        `)
        .eq('moderation_status', 'approved')
        .lte('visibility_level', 3)
        .order('last_activity_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        console.error('Error fetching recent activity:', error);
        throw new Error(`Failed to fetch recent activity: ${error.message}`);
      }

      return data.map(item => ({
        ...item,
        profile: item.anonymous_community_profiles
      })) as Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>;
    } catch (error) {
      console.error('Error in getRecentActivity:', error);
      throw error;
    }
  }

  /**
   * Gets content by category
   */
  static async getContentByCategory(
    category: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>> {
    try {
      const { data, error } = await supabase
        .from('community_content')
        .select(`
          *,
          anonymous_community_profiles!inner(
            anonymous_handle,
            reputation_score
          )
        `)
        .eq('category', category)
        .eq('moderation_status', 'approved')
        .lte('visibility_level', 3)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        console.error('Error fetching content by category:', error);
        throw new Error(`Failed to fetch content by category: ${error.message}`);
      }

      return data.map(item => ({
        ...item,
        profile: item.anonymous_community_profiles
      })) as Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>;
    } catch (error) {
      console.error('Error in getContentByCategory:', error);
      throw error;
    }
  }
}

// =====================================================
// COMMUNITY ROLE MANAGEMENT
// =====================================================

export class CommunityRoleManager {
  /**
   * Gets all available community roles
   */
  static async getAllRoles(): Promise<CommunityRole[]> {
    try {
      const { data, error } = await supabase
        .from('community_roles_permissions')
        .select('*')
        .eq('is_active', true)
        .order('role_level', { ascending: true });

      if (error) {
        console.error('Error fetching community roles:', error);
        throw new Error(`Failed to fetch community roles: ${error.message}`);
      }

      return data as CommunityRole[];
    } catch (error) {
      console.error('Error in getAllRoles:', error);
      throw error;
    }
  }

  /**
   * Gets roles for a specific profile
   */
  static async getProfileRoles(profileId: string): Promise<CommunityRole[]> {
    try {
      const { data, error } = await supabase
        .from('anonymous_profile_roles')
        .select(`
          *,
          community_roles_permissions!inner(*)
        `)
        .eq('anonymous_profile_id', profileId)
        .eq('is_active', true);

      if (error) {
        console.error('Error fetching profile roles:', error);
        throw new Error(`Failed to fetch profile roles: ${error.message}`);
      }

      return data.map(item => item.community_roles_permissions) as CommunityRole[];
    } catch (error) {
      console.error('Error in getProfileRoles:', error);
      throw error;
    }
  }

  /**
   * Checks if a profile has a specific permission
   */
  static async hasPermission(profileId: string, permission: keyof CommunityRole): Promise<boolean> {
    try {
      const roles = await this.getProfileRoles(profileId);
      return roles.some(role => role[permission] === true);
    } catch (error) {
      console.error('Error in hasPermission:', error);
      return false;
    }
  }

  /**
   * Gets profile permissions summary
   */
  static async getProfilePermissions(profileId: string): Promise<Partial<CommunityRole>> {
    try {
      const roles = await this.getProfileRoles(profileId);
      
      // Merge permissions from all roles (any role granting permission = true)
      const permissions: Partial<CommunityRole> = {};
      
      const permissionKeys = [
        'can_create_posts', 'can_comment', 'can_vote', 'can_report_content',
        'can_moderate_content', 'can_pin_content', 'can_lock_threads',
        'can_ban_users', 'can_manage_roles', 'can_access_analytics'
      ] as const;

      permissionKeys.forEach(key => {
        permissions[key] = roles.some(role => role[key] === true);
      });

      return permissions;
    } catch (error) {
      console.error('Error in getProfilePermissions:', error);
      throw error;
    }
  }
}

// =====================================================
// COMMUNITY ANALYTICS MANAGER
// =====================================================

export class CommunityAnalyticsManager {
  /**
   * Gets engagement analytics for a date range
   */
  static async getEngagementAnalytics(
    startDate: string,
    endDate: string
  ): Promise<CommunityEngagementAnalytics[]> {
    try {
      const { data, error } = await supabase
        .from('community_engagement_analytics')
        .select('*')
        .gte('date_bucket', startDate)
        .lte('date_bucket', endDate)
        .order('date_bucket', { ascending: false });

      if (error) {
        console.error('Error fetching engagement analytics:', error);
        throw new Error(`Failed to fetch engagement analytics: ${error.message}`);
      }

      return data as CommunityEngagementAnalytics[];
    } catch (error) {
      console.error('Error in getEngagementAnalytics:', error);
      throw error;
    }
  }

  /**
   * Gets community statistics summary
   */
  static async getCommunityStats(): Promise<{
    total_profiles: number;
    active_profiles: number;
    total_posts: number;
    total_comments: number;
    total_interactions: number;
    average_reputation: number;
  }> {
    try {
      const { data, error } = await supabase
        .rpc('get_community_statistics');

      if (error) {
        console.error('Error fetching community stats:', error);
        
        // Fallback to manual calculation
        const [profilesData, contentData, interactionsData] = await Promise.all([
          supabase.from('anonymous_community_profiles').select('*', { count: 'exact' }),
          supabase.from('community_content').select('*', { count: 'exact' }),
          supabase.from('community_interactions').select('*', { count: 'exact' })
        ]);

        const activeProfiles = await supabase
          .from('anonymous_community_profiles')
          .select('*', { count: 'exact' })
          .gte('last_activity_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

        const posts = await supabase
          .from('community_content')
          .select('*', { count: 'exact' })
          .eq('content_type', 'post');

        const comments = await supabase
          .from('community_content')
          .select('*', { count: 'exact' })
          .in('content_type', ['comment', 'reply']);

        const avgReputation = await supabase
          .from('anonymous_community_profiles')
          .select('reputation_score');

        const avgRep = avgReputation.data
          ? avgReputation.data.reduce((sum, profile) => sum + profile.reputation_score, 0) / avgReputation.data.length
          : 0;

        return {
          total_profiles: profilesData.count || 0,
          active_profiles: activeProfiles.count || 0,
          total_posts: posts.count || 0,
          total_comments: comments.count || 0,
          total_interactions: interactionsData.count || 0,
          average_reputation: avgRep
        };
      }

      return data;
    } catch (error) {
      console.error('Error in getCommunityStats:', error);
      throw error;
    }
  }

  /**
   * Updates engagement analytics (typically called by cron job)
   */
  static async updateEngagementAnalytics(): Promise<boolean> {
    try {
      const { error } = await supabase
        .rpc('update_engagement_analytics');

      if (error) {
        console.error('Error updating engagement analytics:', error);
        throw new Error(`Failed to update engagement analytics: ${error.message}`);
      }

      return true;
    } catch (error) {
      console.error('Error in updateEngagementAnalytics:', error);
      throw error;
    }
  }
}

// =====================================================
// MAIN ANONYMOUS COMMUNITY SERVICE
// =====================================================

export class AnonymousCommunityService {
  // Profile management
  static profile = AnonymousCommunityProfileManager;
  
  // Content management
  static content = CommunityContentManager;
  
  // Interaction management
  static interactions = CommunityInteractionManager;
  
  // Search and discovery
  static search = CommunitySearchManager;
  
  // Role management
  static roles = CommunityRoleManager;
  
  // Analytics
  static analytics = CommunityAnalyticsManager;

  /**
   * Initializes the anonymous community service for a user
   */
  static async initializeUserCommunity(userId: string, options: {
    display_name?: string;
    anonymity_level?: number;
  } = {}): Promise<{
    profile: AnonymousCommunityProfile;
    permissions: Partial<CommunityRole>;
  }> {
    try {
      // Get or create anonymous profile
      let profile = await this.profile.getAnonymousProfile(userId);
      
      if (!profile) {
        profile = await this.profile.createAnonymousProfile(userId, options);
      }

      // Get user permissions
      const permissions = await this.roles.getProfilePermissions(profile.id);

      return { profile, permissions };
    } catch (error) {
      console.error('Error initializing user community:', error);
      throw error;
    }
  }

  /**
   * Gets comprehensive community dashboard data for a user
   */
  static async getCommunityDashboard(userId: string): Promise<{
    profile: AnonymousCommunityProfile;
    permissions: Partial<CommunityRole>;
    recentActivity: Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>;
    trendingContent: Array<CommunityContent & { profile: Pick<AnonymousCommunityProfile, 'anonymous_handle' | 'reputation_score'> }>;
    communityStats: {
      total_profiles: number;
      active_profiles: number;
      total_posts: number;
      total_comments: number;
      total_interactions: number;
      average_reputation: number;
    };
  }> {
    try {
      const { profile, permissions } = await this.initializeUserCommunity(userId);
      
      const [recentActivity, trendingContent, communityStats] = await Promise.all([
        this.search.getRecentActivity(10),
        this.search.getTrendingContent('day', 10),
        this.analytics.getCommunityStats()
      ]);

      return {
        profile,
        permissions,
        recentActivity,
        trendingContent,
        communityStats
      };
    } catch (error) {
      console.error('Error getting community dashboard:', error);
      throw error;
    }
  }
}

// Export all managers for individual use if needed
export {
  AnonymousCommunityProfileManager,
  CommunityContentManager,
  CommunityInteractionManager,
  CommunitySearchManager,
  CommunityRoleManager,
  CommunityAnalyticsManager
};

// Default export is the main service
export default AnonymousCommunityService;