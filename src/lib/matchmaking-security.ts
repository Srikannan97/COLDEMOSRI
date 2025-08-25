import { supabase } from './supabase';

// Client-side security functions for the matchmaking system
export class MatchmakingSecurity {
  private static baseUrl = `${supabase.supabaseUrl}/functions/v1/matchmaking-security`;

  // Call security operation with authentication
  private static async callSecurityOperation(operation: string, data: any) {
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        operation,
        data,
        userToken: token
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Security operation failed');
    }

    return result.data;
  }

  // Create anonymous compatibility analysis
  static async createAnonymousCompatibility(
    partnerAData: any,
    partnerBData: any,
    compatibilityScores: any,
    spiritualInsights?: any,
    therapyRecommendations?: any
  ) {
    return this.callSecurityOperation('create_anonymous_compatibility', {
      partner_a_data: partnerAData,
      partner_b_data: partnerBData,
      compatibility_scores: compatibilityScores,
      spiritual_insights: spiritualInsights,
      therapy_recommendations: therapyRecommendations
    });
  }

  // Get anonymous compatibility results
  static async getAnonymousCompatibility(sessionId: string, accessToken: string) {
    return this.callSecurityOperation('get_anonymous_compatibility', {
      session_id: sessionId,
      access_token: accessToken
    });
  }

  // Create anonymous partner reference
  static async createAnonymousReference(compatibilitySessionId: string, partnerAnonymousId: string) {
    return this.callSecurityOperation('create_anonymous_reference', {
      compatibility_session_id: compatibilitySessionId,
      partner_anonymous_id: partnerAnonymousId
    });
  }

  // Validate user's privacy compliance
  static async validatePrivacyCompliance(targetUserId?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    const userId = targetUserId || user?.id;
    
    if (!userId) {
      throw new Error('User ID required');
    }

    return this.callSecurityOperation('validate_privacy_compliance', {
      target_user_id: userId
    });
  }

  // Export user data for GDPR compliance
  static async exportUserData(targetUserId?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    const userId = targetUserId || user?.id;
    
    if (!userId) {
      throw new Error('User ID required');
    }

    return this.callSecurityOperation('export_user_data', {
      target_user_id: userId
    });
  }

  // Anonymize user data for GDPR compliance
  static async anonymizeUserData(targetUserId?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    const userId = targetUserId || user?.id;
    
    if (!userId) {
      throw new Error('User ID required');
    }

    const confirmed = confirm(
      'This will permanently anonymize your data. This action cannot be undone. Are you sure?'
    );
    
    if (!confirmed) {
      throw new Error('User cancelled anonymization');
    }

    return this.callSecurityOperation('anonymize_user_data', {
      target_user_id: userId
    });
  }

  // Cleanup expired anonymous data (admin only)
  static async cleanupAnonymousData() {
    return this.callSecurityOperation('cleanup_anonymous_data', {});
  }

  // Query audit logs (admin only)
  static async queryAuditLogs(filters?: {
    user_id?: string;
    operation_type?: string;
    table_name?: string;
    severity?: 'info' | 'warning' | 'error' | 'critical';
    date_from?: string;
    date_to?: string;
  }, limit: number = 100) {
    return this.callSecurityOperation('audit_log_query', {
      filters,
      limit
    });
  }

  // Update user privacy settings with validation
  static async updatePrivacySettings(settings: {
    profile_visibility?: 'hidden' | 'anonymous' | 'limited' | 'full';
    data_sharing_level?: 'none' | 'basic' | 'full' | 'custom';
    communication_preferences?: 'no_contact' | 'anonymous_only' | 'full';
    spiritual_sharing?: 'private' | 'anonymous_analysis_only' | 'shareable';
    discovery_settings?: 'undiscoverable' | 'anonymous_only' | 'discoverable';
    location_privacy?: 'hidden' | 'city_only' | 'approximate' | 'exact';
    photo_sharing?: 'none' | 'anonymous' | 'identifiable';
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Authentication required');
    }

    // Update privacy settings with RLS protection
    const { data, error } = await supabase
      .from('user_privacy_settings')
      .upsert({
        user_id: user.id,
        ...settings,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  // Update matchmaking preferences with privacy validation
  static async updateMatchmakingPreferences(preferences: {
    demographic_preferences?: any;
    lifestyle_preferences?: any;
    value_alignment_preferences?: any;
    communication_preferences?: any;
    physical_preferences?: any;
    relationship_preferences?: any;
    spiritual_preferences?: any;
    deal_breakers?: string[];
    must_haves?: string[];
    preference_weights?: any;
    learning_enabled?: boolean;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Authentication required');
    }

    // Check user's privacy settings first
    const { data: privacySettings } = await supabase
      .from('user_privacy_settings')
      .select('data_sharing_level, discovery_settings')
      .eq('user_id', user.id)
      .single();

    if (privacySettings?.data_sharing_level === 'none') {
      throw new Error('Cannot update preferences when data sharing is disabled');
    }

    if (privacySettings?.discovery_settings === 'undiscoverable') {
      throw new Error('Cannot update preferences when discovery is disabled');
    }

    // Update preferences with RLS protection
    const { data, error } = await supabase
      .from('user_matchmaking_preferences')
      .upsert({
        user_id: user.id,
        ...preferences,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  // Get user's privacy dashboard
  static async getPrivacyDashboard() {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Authentication required');
    }

    // Get privacy compliance report
    const complianceReport = await this.validatePrivacyCompliance();
    
    // Get privacy settings
    const { data: privacySettings } = await supabase
      .from('user_privacy_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    // Get matchmaking preferences (if allowed)
    let preferences = null;
    if (privacySettings?.data_sharing_level !== 'none') {
      const { data } = await supabase
        .from('user_matchmaking_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();
      preferences = data;
    }

    // Get recent audit activity (last 7 days)
    const { data: recentActivity } = await supabase
      .from('matchmaking_audit_log')
      .select('operation_type, table_name, created_at, severity')
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(20);

    return {
      compliance_report: complianceReport,
      privacy_settings: privacySettings,
      matchmaking_preferences: preferences,
      recent_activity: recentActivity || []
    };
  }

  // Anonymous matching discovery (respects privacy settings)
  static async discoverAnonymousMatches(filters?: {
    age_range?: [number, number];
    location_radius?: number;
    spiritual_preferences?: string[];
    compatibility_threshold?: number;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Authentication required');
    }

    // Check if user allows discovery
    const { data: privacySettings } = await supabase
      .from('user_privacy_settings')
      .select('discovery_settings, profile_visibility')
      .eq('user_id', user.id)
      .single();

    if (privacySettings?.discovery_settings === 'undiscoverable') {
      throw new Error('Discovery is disabled in your privacy settings');
    }

    if (privacySettings?.profile_visibility === 'hidden') {
      throw new Error('Profile visibility is hidden - cannot discover matches');
    }

    // Query the discovery view (which respects privacy settings)
    let query = supabase
      .from('active_matchmaking_users')
      .select(`
        user_id,
        matchmaking_status,
        profile_completeness_score,
        profile_visibility,
        discovery_settings
      `)
      .neq('user_id', user.id) // Exclude self
      .eq('matchmaking_status', 'available');

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    // Return anonymized results
    return data?.map(match => ({
      anonymous_id: `match_${Buffer.from(match.user_id).toString('base64').slice(0, 12)}`,
      compatibility_score: Math.floor(Math.random() * 40) + 60, // Placeholder
      profile_completeness: match.profile_completeness_score,
      privacy_level: match.profile_visibility,
      last_active: 'recently' // Anonymized
    })) || [];
  }

  // Generate secure pair code for matchmaking
  static async generateMatchmakingPairCode(codeType: 'matchmaking' | 'therapy' | 'compatibility' = 'matchmaking') {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Authentication required');
    }

    // Generate secure pair code
    const { data } = await supabase
      .rpc('generate_pair_code');

    if (!data) {
      throw new Error('Failed to generate pair code');
    }

    // Create pair code entry
    const { data: pairCode, error } = await supabase
      .from('enhanced_pair_codes')
      .insert({
        user_id: user.id,
        code: data,
        code_type: codeType,
        usage_limit: codeType === 'matchmaking' ? 1 : 10,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return pairCode;
  }

  // Join via pair code with privacy validation
  static async joinViaPairCode(pairCode: string) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('Authentication required');
    }

    // Validate pair code
    const { data: codeData, error: codeError } = await supabase
      .from('enhanced_pair_codes')
      .select('*')
      .eq('code', pairCode)
      .eq('is_active', true)
      .lt('usage_count', supabase.rpc('usage_limit'))
      .gt('expires_at', new Date().toISOString())
      .single();

    if (codeError || !codeData) {
      throw new Error('Invalid or expired pair code');
    }

    // Check privacy settings compatibility
    const { data: partnerPrivacy } = await supabase
      .from('user_privacy_settings')
      .select('communication_preferences')
      .eq('user_id', codeData.user_id)
      .single();

    if (partnerPrivacy?.communication_preferences === 'no_contact') {
      throw new Error('This user is not accepting new connections');
    }

    // Update usage count
    await supabase
      .from('enhanced_pair_codes')
      .update({ 
        usage_count: codeData.usage_count + 1,
        updated_at: new Date().toISOString()
      })
      .eq('id', codeData.id);

    return {
      success: true,
      partner_user_id: codeData.user_id,
      code_type: codeData.code_type,
      remaining_uses: codeData.usage_limit - (codeData.usage_count + 1)
    };
  }
}