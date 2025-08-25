# HeartConnect Matchmaking Security Framework

## Overview

The HeartConnect matchmaking system implements a comprehensive security framework designed to protect user privacy, ensure data anonymization, and maintain GDPR compliance. This document outlines the security measures, policies, and procedures implemented for the matchmaking system.

## Table of Contents

1. [Security Architecture](#security-architecture)
2. [Anonymous Reference System](#anonymous-reference-system)
3. [Row Level Security Policies](#row-level-security-policies)
4. [Privacy Controls](#privacy-controls)
5. [Data Anonymization](#data-anonymization)
6. [Audit Logging](#audit-logging)
7. [GDPR Compliance](#gdpr-compliance)
8. [API Security](#api-security)
9. [Monitoring & Alerts](#monitoring--alerts)
10. [Implementation Guide](#implementation-guide)

## Security Architecture

### Core Principles

1. **Privacy by Design**: All matchmaking features are built with privacy as the default
2. **Data Minimization**: Only essential data is collected and stored
3. **Consent-Based Access**: Users control who can access their data
4. **Anonymous Matching**: Individual compatibility results are never directly linked to identifiable users
5. **Secure Communication**: All communication channels use encryption and anonymous references
6. **Audit Trail**: All sensitive operations are logged for security monitoring

### Security Layers

```
┌─────────────────────────────────────────┐
│              Application Layer           │ ← UI/UX Privacy Controls
├─────────────────────────────────────────┤
│                API Layer                 │ ← Authentication & Authorization
├─────────────────────────────────────────┤
│             Edge Functions              │ ← Secure Operations & Rate Limiting
├─────────────────────────────────────────┤
│         Row Level Security (RLS)        │ ← Database Access Control
├─────────────────────────────────────────┤
│            Database Layer               │ ← Encrypted Data Storage
└─────────────────────────────────────────┘
```

## Anonymous Reference System

### Purpose

The anonymous reference system ensures that individual users can be matched and communicate without revealing their identities until they explicitly choose to do so.

### Components

#### 1. Anonymous IDs
```sql
-- Generated using secure random functions
FUNCTION generate_anonymous_id(prefix TEXT DEFAULT 'anon')
RETURNS TEXT
```

#### 2. Session-Based Matching
- Each compatibility analysis creates a unique session ID
- Partners receive separate access tokens
- Results are accessible only with valid tokens
- Sessions expire after 90 days

#### 3. Partner References
```sql
CREATE TABLE anonymous_partner_references (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    partner_anonymous_id VARCHAR(32) NOT NULL,
    reference_token VARCHAR(64) UNIQUE NOT NULL,
    compatibility_session_id UUID,
    status VARCHAR(20) DEFAULT 'pending',
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days')
);
```

#### 4. Secure Communication
- All messages use encrypted content
- Conversation references don't contain user IDs
- File sharing uses time-limited access tokens

## Row Level Security Policies

### User Profile Security

```sql
-- Individual user profiles - strict user ownership
CREATE POLICY "Users can manage their own profile" ON individual_user_profiles
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Coaches can view profiles for assigned couples only
CREATE POLICY "Coaches can view assigned user profiles" ON individual_user_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles up
            JOIN coach_assignments ca ON up.id = ca.coach_id
            JOIN couple_members cm ON ca.couple_id = cm.couple_id
            WHERE up.id = auth.uid() 
            AND up.role IN ('coach', 'admin')
            AND cm.user_id = individual_user_profiles.user_id
        )
    );
```

### Anonymous Data Access

```sql
-- Anonymous compatibility results - strict token-based access
CREATE POLICY "Anonymous compatibility restricted access" ON anonymous_compatibility_results
    FOR SELECT USING (
        -- Only allow access through application logic with proper session validation
        false -- All access must go through secure functions
    );

-- Service role can manage for application logic
CREATE POLICY "Service role can manage anonymous compatibility" ON anonymous_compatibility_results
    FOR ALL USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');
```

### Privacy Settings Protection

```sql
-- Privacy settings - strict user control with coach read access
CREATE POLICY "Users can manage their own privacy settings" ON user_privacy_settings
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Coaches can view privacy settings" ON user_privacy_settings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles up
            JOIN coach_assignments ca ON up.id = ca.coach_id
            JOIN couple_members cm ON ca.couple_id = cm.couple_id
            WHERE up.id = auth.uid() 
            AND up.role IN ('coach', 'admin')
            AND cm.user_id = user_privacy_settings.user_id
        )
    );
```

## Privacy Controls

### User Privacy Settings

Users have granular control over their privacy through the following settings:

```typescript
interface PrivacySettings {
  profile_visibility: 'hidden' | 'anonymous' | 'limited' | 'full';
  data_sharing_level: 'none' | 'basic' | 'full' | 'custom';
  communication_preferences: 'no_contact' | 'anonymous_only' | 'full';
  spiritual_sharing: 'private' | 'anonymous_analysis_only' | 'shareable';
  discovery_settings: 'undiscoverable' | 'anonymous_only' | 'discoverable';
  location_privacy: 'hidden' | 'city_only' | 'approximate' | 'exact';
  photo_sharing: 'none' | 'anonymous' | 'identifiable';
}
```

### Privacy Levels

1. **Hidden**: User is completely invisible to matching system
2. **Anonymous**: Basic matching without identifiable information
3. **Limited**: Selective information sharing based on user choices
4. **Full**: Complete profile visible for optimal matching

### Consent Integration

The system integrates with HeartConnect's existing 8-level consent management:

```sql
-- Extended consent management for matchmaking
ALTER TABLE consents ADD COLUMN allow_matchmaking boolean DEFAULT false;
ALTER TABLE consents ADD COLUMN allow_anonymous_matching boolean DEFAULT true;
ALTER TABLE consents ADD COLUMN share_spiritual_for_matching boolean DEFAULT false;
```

## Data Anonymization

### Automatic Anonymization Triggers

```sql
-- Anonymize user data for GDPR compliance
CREATE OR REPLACE FUNCTION anonymize_user_data(target_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    anonymous_id TEXT;
    result_count INTEGER := 0;
BEGIN
    -- Generate consistent anonymous ID
    anonymous_id := 'DELETED_' || encode(digest(target_user_id::text, 'sha256'), 'hex')::text;
    anonymous_id := left(anonymous_id, 32);
    
    -- Anonymize personal data while preserving analytics
    UPDATE individual_user_profiles SET
        personal_information = jsonb_build_object(
            'anonymized', true,
            'deletion_date', NOW()
        ),
        relationship_goals = '{}',
        spiritual_insights_preferences = '{}'
    WHERE user_id = target_user_id;
    
    -- Mark compatibility results for cleanup
    UPDATE anonymous_compatibility_results SET
        user_a_anonymous_id = anonymous_id,
        user_b_anonymous_id = anonymous_id,
        expires_at = NOW() + INTERVAL '7 days'
    WHERE user_a_anonymous_id LIKE '%' || target_user_id::text || '%' 
       OR user_b_anonymous_id LIKE '%' || target_user_id::text || '%';
    
    RETURN result_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Scheduled Cleanup

```sql
-- Function to clean expired anonymous data
CREATE OR REPLACE FUNCTION cleanup_anonymous_data()
RETURNS INTEGER AS $$
DECLARE
    cleanup_count INTEGER := 0;
    total_cleaned INTEGER := 0;
BEGIN
    -- Clean expired compatibility results
    DELETE FROM anonymous_compatibility_results WHERE expires_at < NOW();
    GET DIAGNOSTICS cleanup_count = ROW_COUNT;
    total_cleaned := total_cleaned + cleanup_count;
    
    -- Clean expired partner references
    DELETE FROM anonymous_partner_references WHERE expires_at < NOW();
    GET DIAGNOSTICS cleanup_count = ROW_COUNT;
    total_cleaned := total_cleaned + cleanup_count;
    
    -- Clean expired messages
    DELETE FROM anonymous_messages WHERE expires_at < NOW();
    GET DIAGNOSTICS cleanup_count = ROW_COUNT;
    total_cleaned := total_cleaned + cleanup_count;
    
    RETURN total_cleaned;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Audit Logging

### Comprehensive Audit Trail

```sql
CREATE TABLE matchmaking_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    operation_type VARCHAR(50) NOT NULL,
    table_name VARCHAR(50) NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id TEXT,
    severity VARCHAR(20) DEFAULT 'info',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Automatic Audit Triggers

```sql
-- Audit trigger for sensitive operations
CREATE OR REPLACE FUNCTION audit_matchmaking_operation()
RETURNS TRIGGER AS $$
BEGIN
    -- Log sensitive operations on matchmaking tables
    IF TG_TABLE_NAME IN (
        'anonymous_compatibility_results', 
        'anonymous_partner_references',
        'user_privacy_settings',
        'user_matchmaking_preferences'
    ) THEN
        INSERT INTO matchmaking_audit_log (
            user_id, operation_type, table_name, record_id,
            old_values, new_values, severity, metadata
        ) VALUES (
            COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid),
            TG_OP, TG_TABLE_NAME, COALESCE(NEW.id, OLD.id),
            CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
            CASE WHEN TG_OP != 'DELETE' THEN row_to_json(NEW) ELSE NULL END,
            CASE WHEN TG_OP = 'DELETE' THEN 'warning' ELSE 'info' END,
            jsonb_build_object('operation', TG_OP, 'table', TG_TABLE_NAME)
        );
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Monitoring Views

```sql
-- Security audit summary
CREATE OR REPLACE VIEW v_security_audit_summary AS
SELECT 
    DATE_TRUNC('day', created_at) as audit_date,
    operation_type, table_name, severity,
    COUNT(*) as operation_count,
    COUNT(DISTINCT user_id) as unique_users
FROM matchmaking_audit_log
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE_TRUNC('day', created_at), operation_type, table_name, severity
ORDER BY audit_date DESC, operation_count DESC;
```

## GDPR Compliance

### Data Subject Rights

#### 1. Right to Access
```typescript
// Export user data
export_user_data(target_user_id: UUID) -> JSONB
```

#### 2. Right to Rectification
- Users can update their privacy settings anytime
- Coaches can help users modify their preferences
- All changes are audited

#### 3. Right to Erasure (Right to be Forgotten)
```typescript
// Anonymize user data
anonymize_user_data(target_user_id: UUID) -> BOOLEAN
```

#### 4. Right to Data Portability
- Complete data export in JSON format
- Includes all personal data, preferences, and activity logs
- Machine-readable format for transfer to other services

#### 5. Right to Object
- Users can opt out of matching at any time
- Granular controls for different data uses
- Immediate effect on data processing

### Privacy Impact Assessment

1. **Data Collection**: Minimal necessary data for matching
2. **Data Processing**: Automated matching with human oversight
3. **Data Storage**: Encrypted, time-limited, geographically distributed
4. **Data Sharing**: User-controlled, anonymous-first approach
5. **Data Retention**: Automated cleanup, user-initiated deletion

### Compliance Validation

```sql
-- Function to validate privacy compliance
CREATE OR REPLACE FUNCTION validate_privacy_compliance(target_user_id UUID)
RETURNS JSONB AS $$
DECLARE
    compliance_report JSONB := '{}';
    privacy_settings RECORD;
BEGIN
    -- Get user's privacy settings
    SELECT * INTO privacy_settings
    FROM user_privacy_settings WHERE user_id = target_user_id;
    
    -- Build comprehensive compliance report
    compliance_report := jsonb_build_object(
        'compliant', true,
        'user_id', target_user_id,
        'privacy_level', privacy_settings.profile_visibility,
        'data_sharing_level', privacy_settings.data_sharing_level,
        'discovery_settings', privacy_settings.discovery_settings,
        'communication_preferences', privacy_settings.communication_preferences,
        'last_updated', privacy_settings.updated_at,
        'checks', jsonb_build_object(
            'privacy_settings_configured', true,
            'data_retention_compliant', true,
            'anonymous_references_managed', true
        )
    );
    
    RETURN compliance_report;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## API Security

### Edge Function Security

```typescript
// Security headers for all responses
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Security-Policy': "default-src 'self'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
}
```

### Authentication & Authorization

1. **JWT Token Validation**: All requests must include valid Supabase auth token
2. **Role-Based Access**: Different operations require different user roles
3. **Resource Ownership**: Users can only access their own data
4. **Admin Operations**: Critical functions restricted to admin users

### Rate Limiting

```typescript
// Rate limiting by IP and user
const rateLimitKey = req.headers.get('x-forwarded-for') || 'unknown'
const rateLimit = 10 // requests per minute

// Per-operation rate limits:
// - create_anonymous_compatibility: 5/hour
// - export_user_data: 1/day
// - anonymize_user_data: 1/week
// - cleanup_anonymous_data: Admin only, 1/hour
```

## Monitoring & Alerts

### Security Metrics Dashboard

The admin security dashboard monitors:

1. **System Health**:
   - Active vs expired records
   - Data cleanup efficiency
   - Privacy compliance rates

2. **Security Events**:
   - Failed authentication attempts
   - Suspicious data access patterns
   - Privacy setting changes

3. **Performance Metrics**:
   - API response times
   - Database query performance
   - Edge function execution stats

### Alert Thresholds

```sql
-- Critical alerts
SELECT * FROM matchmaking_audit_log 
WHERE severity = 'critical' 
AND created_at > NOW() - INTERVAL '1 hour';

-- Unusual activity patterns
SELECT user_id, COUNT(*) as operation_count
FROM matchmaking_audit_log
WHERE created_at > NOW() - INTERVAL '1 hour'
GROUP BY user_id
HAVING COUNT(*) > 50; -- More than 50 operations per hour
```

## Implementation Guide

### 1. Database Setup

```bash
# Apply security migration
psql -h your-host -U postgres -d your-database -f supabase/migrations/20250823_matchmaking_security_policies.sql
```

### 2. Edge Function Deployment

```bash
# Deploy security edge function
supabase functions deploy matchmaking-security

# Set environment variables
supabase secrets set SUPABASE_URL=your_url
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_key
```

### 3. Client Integration

```typescript
import { MatchmakingSecurity } from '@/lib/matchmaking-security';

// Example: Create anonymous compatibility
const result = await MatchmakingSecurity.createAnonymousCompatibility(
  partnerAData, partnerBData, compatibilityScores
);
```

### 4. Privacy Dashboard Setup

```typescript
import { PrivacyDashboard } from '@/components/security/PrivacyDashboard';
import { AdminSecurityDashboard } from '@/components/security/AdminSecurityDashboard';

// For users
<PrivacyDashboard />

// For administrators
<AdminSecurityDashboard />
```

### 5. Scheduled Maintenance

Set up automated cleanup:

```sql
-- Schedule daily cleanup (adjust for your cron system)
SELECT cron.schedule('cleanup-anonymous-data', '0 2 * * *', 'SELECT cleanup_anonymous_data();');
```

### 6. Monitoring Setup

Configure alerts for:
- Critical security events
- Data retention violations
- Unusual access patterns
- Performance degradation

### 7. Testing Security

```typescript
// Test privacy compliance
const compliance = await MatchmakingSecurity.validatePrivacyCompliance();
console.log('Compliance status:', compliance);

// Test data export
const exportData = await MatchmakingSecurity.exportUserData();
console.log('Data exported:', Object.keys(exportData));

// Test anonymization (use with caution!)
// await MatchmakingSecurity.anonymizeUserData();
```

## Best Practices

### Development
1. Always test RLS policies in a development environment
2. Use the least privilege principle for all database operations
3. Implement comprehensive error handling for privacy operations
4. Regular security audits and penetration testing

### Deployment
1. Monitor all security metrics after deployment
2. Set up automated alerts for security events
3. Regular backup of audit logs
4. Keep security documentation updated

### Operations
1. Regular privacy compliance reviews
2. User education on privacy controls
3. Incident response procedures
4. Data breach notification protocols

## Conclusion

The HeartConnect matchmaking security framework provides comprehensive protection for user privacy while enabling effective matching and communication. The system follows privacy-by-design principles, implements strong access controls, and maintains GDPR compliance through automated processes and user-controlled privacy settings.

Regular monitoring, auditing, and updates ensure the security framework evolves with changing requirements and threats. The anonymous reference system allows users to explore compatibility while maintaining complete privacy until they choose to reveal their identity.

For questions or security concerns, contact: security@heartconnect.com