import { supabase } from '../database';
import type {
  MarketplaceResource,
  ResourceCategory,
  CulturalAdaptation,
  ResourceReview,
  ResourcePurchase,
  KnowledgeArticle,
  CaseStudy,
  CollaborationSession,
  PaymentTransaction,
  RevenueShare,
  UsageAnalytics,
  ContentVersion,
  QualityAssessment,
  ExpertEndorsement,
  InnovationShowcase
} from '../../types/database';

// =====================================================
// Resource Management Functions
// =====================================================

/**
 * Create a new marketplace resource
 */
export const createMarketplaceResource = async (resource: Partial<MarketplaceResource>): Promise<MarketplaceResource> => {
  try {
    const { data, error } = await supabase
      .from('marketplace_resources')
      .insert({
        ...resource,
        status: 'draft',
        version: '1.0.0',
        quality_score: 0,
        effectiveness_rating: 0,
        download_count: 0,
        purchase_count: 0,
        revenue_generated: 0,
        featured: false
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating marketplace resource:', error);
    throw error;
  }
};

/**
 * Get marketplace resources with filtering and pagination
 */
export const getMarketplaceResources = async (filters: {
  category?: string;
  resourceType?: string;
  pricingModel?: string;
  difficultyLevel?: string;
  minRating?: number;
  maxPrice?: number;
  tags?: string[];
  searchQuery?: string;
  limit?: number;
  offset?: number;
}): Promise<MarketplaceResource[]> => {
  try {
    let query = supabase
      .from('marketplace_resources')
      .select(`
        *,
        creator:user_profiles!creator_id(id, first_name, last_name, role),
        category:resource_categories(name, description, icon)
      `)
      .eq('status', 'published');

    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    
    if (filters.resourceType) {
      query = query.eq('resource_type', filters.resourceType);
    }
    
    if (filters.pricingModel) {
      query = query.eq('pricing_model', filters.pricingModel);
    }
    
    if (filters.difficultyLevel) {
      query = query.eq('difficulty_level', filters.difficultyLevel);
    }
    
    if (filters.minRating) {
      query = query.gte('effectiveness_rating', filters.minRating);
    }
    
    if (filters.maxPrice) {
      query = query.lte('price', filters.maxPrice);
    }

    if (filters.tags && filters.tags.length > 0) {
      query = query.overlaps('tags', filters.tags);
    }

    if (filters.searchQuery) {
      query = query.or(
        `title.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%,tags.cs.{${filters.searchQuery}}`
      );
    }

    const { data, error } = await query
      .order('featured', { ascending: false })
      .order('effectiveness_rating', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(filters.limit || 20)
      .offset(filters.offset || 0);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching marketplace resources:', error);
    throw error;
  }
};

/**
 * Get resource by ID with full details
 */
export const getResourceById = async (resourceId: string): Promise<MarketplaceResource | null> => {
  try {
    const { data, error } = await supabase
      .from('marketplace_resources')
      .select(`
        *,
        creator:user_profiles!creator_id(id, first_name, last_name, role),
        category:resource_categories(name, description, icon),
        reviews:resource_reviews(
          id, rating, effectiveness_rating, review_text, 
          reviewer:user_profiles!reviewer_id(first_name, last_name)
        ),
        cultural_adaptations(*),
        content_versions(*)
      `)
      .eq('id', resourceId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error fetching resource details:', error);
    throw error;
  }
};

/**
 * Update resource
 */
export const updateMarketplaceResource = async (
  resourceId: string,
  updates: Partial<MarketplaceResource>
): Promise<MarketplaceResource> => {
  try {
    const { data, error } = await supabase
      .from('marketplace_resources')
      .update(updates)
      .eq('id', resourceId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating marketplace resource:', error);
    throw error;
  }
};

// =====================================================
// Review System Functions
// =====================================================

/**
 * Create a resource review
 */
export const createResourceReview = async (review: Partial<ResourceReview>): Promise<ResourceReview> => {
  try {
    const { data, error } = await supabase
      .from('resource_reviews')
      .insert(review)
      .select()
      .single();

    if (error) throw error;

    // Update resource ratings
    await updateResourceRatings(review.resource_id!);

    return data;
  } catch (error) {
    console.error('Error creating resource review:', error);
    throw error;
  }
};

/**
 * Get reviews for a resource
 */
export const getResourceReviews = async (resourceId: string, limit = 10): Promise<ResourceReview[]> => {
  try {
    const { data, error } = await supabase
      .from('resource_reviews')
      .select(`
        *,
        reviewer:user_profiles!reviewer_id(first_name, last_name, role)
      `)
      .eq('resource_id', resourceId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching resource reviews:', error);
    throw error;
  }
};

/**
 * Update resource ratings based on reviews
 */
export const updateResourceRatings = async (resourceId: string): Promise<void> => {
  try {
    const { data, error } = await supabase.rpc('calculate_resource_ratings', {
      resource_id: resourceId
    });

    if (error) throw error;
  } catch (error) {
    console.error('Error updating resource ratings:', error);
    throw error;
  }
};

// =====================================================
// Purchase and Payment Functions
// =====================================================

/**
 * Create a resource purchase
 */
export const createResourcePurchase = async (purchase: Partial<ResourcePurchase>): Promise<ResourcePurchase> => {
  try {
    const { data, error } = await supabase
      .from('resource_purchases')
      .insert(purchase)
      .select()
      .single();

    if (error) throw error;

    // Update resource purchase count
    await supabase
      .from('marketplace_resources')
      .update({ purchase_count: supabase.raw('purchase_count + 1') })
      .eq('id', purchase.resource_id);

    return data;
  } catch (error) {
    console.error('Error creating resource purchase:', error);
    throw error;
  }
};

/**
 * Get user purchases
 */
export const getUserPurchases = async (userId: string): Promise<ResourcePurchase[]> => {
  try {
    const { data, error } = await supabase
      .from('resource_purchases')
      .select(`
        *,
        resource:marketplace_resources(id, title, thumbnail_url, creator_id)
      `)
      .eq('user_id', userId)
      .order('purchased_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user purchases:', error);
    throw error;
  }
};

/**
 * Process payment transaction
 */
export const processPaymentTransaction = async (transaction: Partial<PaymentTransaction>): Promise<PaymentTransaction> => {
  try {
    const { data, error } = await supabase
      .from('payment_transactions')
      .insert(transaction)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error processing payment transaction:', error);
    throw error;
  }
};

// =====================================================
// Knowledge Base Functions
// =====================================================

/**
 * Create knowledge article
 */
export const createKnowledgeArticle = async (article: Partial<KnowledgeArticle>): Promise<KnowledgeArticle> => {
  try {
    const { data, error } = await supabase
      .from('knowledge_articles')
      .insert({
        ...article,
        view_count: 0,
        like_count: 0,
        share_count: 0,
        featured: false,
        peer_reviewed: false,
        review_status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating knowledge article:', error);
    throw error;
  }
};

/**
 * Get knowledge articles
 */
export const getKnowledgeArticles = async (filters: {
  category?: string;
  articleType?: string;
  peerReviewed?: boolean;
  searchQuery?: string;
  limit?: number;
  offset?: number;
}): Promise<KnowledgeArticle[]> => {
  try {
    let query = supabase
      .from('knowledge_articles')
      .select(`
        *,
        author:user_profiles!author_id(first_name, last_name, role)
      `)
      .not('published_at', 'is', null);

    if (filters.category) {
      query = query.eq('category', filters.category);
    }
    
    if (filters.articleType) {
      query = query.eq('article_type', filters.articleType);
    }
    
    if (filters.peerReviewed !== undefined) {
      query = query.eq('peer_reviewed', filters.peerReviewed);
    }

    if (filters.searchQuery) {
      query = query.or(
        `title.ilike.%${filters.searchQuery}%,summary.ilike.%${filters.searchQuery}%,content.ilike.%${filters.searchQuery}%`
      );
    }

    const { data, error } = await query
      .order('featured', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(filters.limit || 20)
      .offset(filters.offset || 0);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching knowledge articles:', error);
    throw error;
  }
};

// =====================================================
// Case Studies Functions
// =====================================================

/**
 * Create case study
 */
export const createCaseStudy = async (caseStudy: Partial<CaseStudy>): Promise<CaseStudy> => {
  try {
    const { data, error } = await supabase
      .from('case_studies')
      .insert({
        ...caseStudy,
        peer_reviewed: false,
        anonymized: true,
        consent_obtained: false
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating case study:', error);
    throw error;
  }
};

/**
 * Get case studies
 */
export const getCaseStudies = async (filters: {
  culturalContext?: string;
  methodologyUsed?: string[];
  peerReviewed?: boolean;
  limit?: number;
  offset?: number;
}): Promise<CaseStudy[]> => {
  try {
    let query = supabase
      .from('case_studies')
      .select(`
        *,
        author:user_profiles!author_id(first_name, last_name, role)
      `)
      .eq('consent_obtained', true)
      .not('published_at', 'is', null);

    if (filters.culturalContext) {
      query = query.eq('cultural_context', filters.culturalContext);
    }
    
    if (filters.methodologyUsed && filters.methodologyUsed.length > 0) {
      query = query.overlaps('methodology_used', filters.methodologyUsed);
    }
    
    if (filters.peerReviewed !== undefined) {
      query = query.eq('peer_reviewed', filters.peerReviewed);
    }

    const { data, error } = await query
      .order('published_at', { ascending: false })
      .limit(filters.limit || 20)
      .offset(filters.offset || 0);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching case studies:', error);
    throw error;
  }
};

// =====================================================
// Collaboration Functions
// =====================================================

/**
 * Create collaboration session
 */
export const createCollaborationSession = async (session: Partial<CollaborationSession>): Promise<CollaborationSession> => {
  try {
    const { data, error } = await supabase
      .from('collaboration_sessions')
      .insert({
        ...session,
        status: 'planning'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating collaboration session:', error);
    throw error;
  }
};

/**
 * Get user collaborations
 */
export const getUserCollaborations = async (userId: string): Promise<CollaborationSession[]> => {
  try {
    const { data, error } = await supabase
      .from('collaboration_sessions')
      .select(`
        *,
        organizer:user_profiles!organizer_id(first_name, last_name)
      `)
      .or(`organizer_id.eq.${userId},participants.cs.{\"user_id\":\"${userId}\"}`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user collaborations:', error);
    throw error;
  }
};

// =====================================================
// Analytics Functions
// =====================================================

/**
 * Record usage analytics
 */
export const recordUsageAnalytics = async (analytics: Partial<UsageAnalytics>): Promise<void> => {
  try {
    const { error } = await supabase
      .from('usage_analytics')
      .insert(analytics);

    if (error) throw error;
  } catch (error) {
    console.error('Error recording usage analytics:', error);
    // Don't throw error for analytics failures
  }
};

/**
 * Get resource analytics
 */
export const getResourceAnalytics = async (resourceId: string, timeframe = '30d') => {
  try {
    const { data, error } = await supabase.rpc('get_resource_analytics', {
      resource_id: resourceId,
      timeframe: timeframe
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching resource analytics:', error);
    throw error;
  }
};

// =====================================================
// Quality Assurance Functions
// =====================================================

/**
 * Create quality assessment
 */
export const createQualityAssessment = async (assessment: Partial<QualityAssessment>): Promise<QualityAssessment> => {
  try {
    const { data, error } = await supabase
      .from('quality_assessments')
      .insert(assessment)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating quality assessment:', error);
    throw error;
  }
};

/**
 * Get resource categories
 */
export const getResourceCategories = async (): Promise<ResourceCategory[]> => {
  try {
    const { data, error } = await supabase
      .from('resource_categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching resource categories:', error);
    throw error;
  }
};

// =====================================================
// Revenue and Earnings Functions
// =====================================================

/**
 * Calculate and create revenue share
 */
export const calculateRevenueShare = async (transactionId: string): Promise<RevenueShare> => {
  try {
    const { data, error } = await supabase.rpc('calculate_revenue_share', {
      transaction_id: transactionId
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error calculating revenue share:', error);
    throw error;
  }
};

/**
 * Get creator earnings
 */
export const getCreatorEarnings = async (creatorId: string, timeframe = '30d') => {
  try {
    const { data, error } = await supabase.rpc('get_creator_earnings', {
      creator_id: creatorId,
      timeframe: timeframe
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching creator earnings:', error);
    throw error;
  }
};