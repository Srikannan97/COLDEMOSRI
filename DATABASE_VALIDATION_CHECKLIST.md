# HeartConnect Database Validation Checklist

## 🎯 **Quick Reference: User Action → Database Update**

### **📋 Core User Actions Testing Matrix**

| Test Scenario | Expected DB Tables | Key Fields to Verify | Validation Query |
|---------------|-------------------|---------------------|------------------|
| **User Registration** | `auth.users`, `individual_user_profiles` | `email`, `first_name`, `profile_completion_score` | `SELECT * FROM individual_user_profiles WHERE user_id = 'test-user-id'` |
| **Astrology Submission** | `spiritual_data_submissions`, `ai_analysis_status` | `analysis_type = 'astrology'`, `status = 'processing'` | `SELECT * FROM ai_analysis_status WHERE user_id = 'test-user-id' AND analysis_type = 'astrology'` |
| **Palmistry Upload** | `spiritual_data_submissions`, `ai_analysis_status` | `file_urls`, `data_payload`, `status` | `SELECT file_urls FROM spiritual_data_submissions WHERE analysis_type = 'palmistry'` |
| **Numerology Analysis** | `spiritual_data_submissions`, `personal_predictions` | `prediction_type = 'numerological'`, `confidence_score` | `SELECT * FROM personal_predictions WHERE prediction_type = 'numerological'` |
| **Partner Connection** | `partner_compatibility_matches`, `couple_profiles` | `user1_id`, `user2_id`, `overall_score` | `SELECT * FROM partner_compatibility_matches WHERE user1_id = 'user1' AND user2_id = 'user2'` |
| **Assessment Completion** | `assessments`, `assessment_responses` | `status = 'complete'`, `response_data` | `SELECT COUNT(*) FROM assessment_responses WHERE assessment_id = 'test-assessment'` |

### **🔮 Spiritual Analysis Validation Commands**

#### **Astrology Data Verification**
```sql
-- Check astrology submission
SELECT
    sds.analysis_type,
    sds.data_payload->>'birthDate' as birth_date,
    sds.data_payload->>'birthTime' as birth_time,
    sds.data_payload->>'birthLocation' as birth_location,
    aas.status,
    aas.progress_percentage
FROM spiritual_data_submissions sds
JOIN ai_analysis_status aas ON sds.user_id = aas.user_id
WHERE sds.analysis_type = 'astrology'
    AND sds.user_id = 'testuser1-uuid';

-- Verify birth chart generation
SELECT
    prediction_content->>'rashi' as moon_sign,
    prediction_content->>'nakshatra' as birth_star,
    prediction_content->>'lagna' as ascendant,
    confidence_score,
    vedic_influences
FROM personal_predictions
WHERE user_id = 'testuser1-uuid'
    AND prediction_type = 'astrological';
```

#### **Palmistry Data Verification**
```sql
-- Check palmistry upload
SELECT
    file_urls,
    data_payload->>'handType' as hand_preference,
    data_payload->>'captureQuality' as image_quality,
    created_at
FROM spiritual_data_submissions
WHERE analysis_type = 'palmistry'
    AND user_id = 'testuser1-uuid';

-- Verify palm analysis results
SELECT
    prediction_content->>'personalityType' as personality,
    prediction_content->>'emotionalNature' as emotions,
    prediction_content->>'compatibilityTraits' as compatibility,
    confidence_score
FROM personal_predictions
WHERE user_id = 'testuser1-uuid'
    AND prediction_type = 'palmistry';
```

#### **Numerology Data Verification**
```sql
-- Check numerology submission
SELECT
    data_payload->>'fullBirthName' as birth_name,
    data_payload->>'currentName' as current_name,
    data_payload->>'birthDate' as birth_date,
    created_at
FROM spiritual_data_submissions
WHERE analysis_type = 'numerology'
    AND user_id = 'testuser1-uuid';

-- Verify numerology calculations
SELECT
    prediction_content->>'lifePathNumber' as life_path,
    prediction_content->>'expressionNumber' as expression,
    prediction_content->>'soulUrgeNumber' as soul_urge,
    prediction_content->>'idealPartnerNumbers' as compatible_numbers,
    confidence_score
FROM personal_predictions
WHERE user_id = 'testuser1-uuid'
    AND prediction_type = 'numerological';
```

### **📊 Progressive Enhancement Verification**

#### **Profile Completion Tracking**
```sql
-- Check profile completeness progression
SELECT
    user_id,
    profile_completion_score,
    has_palmistry_analysis,
    has_astrology_analysis,
    has_numerology_analysis,
    has_handwriting_analysis,
    updated_at
FROM individual_user_profiles
WHERE user_id = 'testuser1-uuid';

-- Verify prediction enhancement over time
SELECT
    prediction_type,
    confidence_score,
    enhancement_factors,
    created_at,
    updated_at
FROM personal_predictions
WHERE user_id = 'testuser1-uuid'
ORDER BY created_at DESC;
```

#### **Multi-Modal Analysis Integration**
```sql
-- Check if multiple spiritual analyses improve predictions
SELECT
    COUNT(DISTINCT analysis_type) as analysis_count,
    AVG(confidence_score) as average_confidence
FROM (
    SELECT DISTINCT
        sds.analysis_type,
        pp.confidence_score
    FROM spiritual_data_submissions sds
    LEFT JOIN personal_predictions pp ON sds.user_id = pp.user_id
    WHERE sds.user_id = 'testuser1-uuid'
) analysis_summary;
```

### **💕 Compatibility System Validation**

#### **Partner Matching Verification**
```sql
-- Check partner compatibility calculation
SELECT
    pcm.user1_id,
    pcm.user2_id,
    pcm.overall_score,
    pcm.psychological_compatibility,
    pcm.spiritual_compatibility,
    pcm.lifestyle_compatibility,
    pcm.communication_compatibility,
    pcm.cultural_compatibility,
    pcm.confidence_score,
    pcm.created_at
FROM partner_compatibility_matches pcm
WHERE (pcm.user1_id = 'testuser1-uuid' AND pcm.user2_id = 'testuser2-uuid')
   OR (pcm.user1_id = 'testuser2-uuid' AND pcm.user2_id = 'testuser1-uuid');

-- Verify compatibility enhancement with spiritual data
SELECT
    pcm.overall_score,
    pcm.spiritual_compatibility,
    COUNT(sds1.analysis_type) as user1_analyses,
    COUNT(sds2.analysis_type) as user2_analyses
FROM partner_compatibility_matches pcm
LEFT JOIN spiritual_data_submissions sds1 ON pcm.user1_id = sds1.user_id
LEFT JOIN spiritual_data_submissions sds2 ON pcm.user2_id = sds2.user_id
WHERE pcm.user1_id = 'testuser1-uuid' AND pcm.user2_id = 'testuser2-uuid'
GROUP BY pcm.overall_score, pcm.spiritual_compatibility;
```

### **🔄 Real-time Status Verification**

#### **Analysis Workflow Status**
```sql
-- Check analysis workflow progression
SELECT
    aws.submission_id,
    aws.workflow_type,
    aws.current_step,
    aws.total_steps,
    aws.step_data,
    aws.completion_status,
    aws.error_details,
    aws.updated_at
FROM analysis_workflow_status aws
JOIN spiritual_data_submissions sds ON aws.submission_id = sds.id
WHERE sds.user_id = 'testuser1-uuid'
ORDER BY aws.updated_at DESC;

-- Check agentic processing queue
SELECT
    apq.task_id,
    apq.agent_type,
    apq.task_priority,
    apq.execution_status,
    apq.input_data,
    apq.output_data,
    apq.created_at,
    apq.started_at,
    apq.completed_at
FROM agentic_processing_queue apq
WHERE apq.user_id = 'testuser1-uuid'
ORDER BY apq.created_at DESC;
```

### **🧪 Manual Testing Scenarios**

#### **Scenario 1: Complete Individual Journey**
```bash
# Test user: testuser1@heartconnect.demo
# Password: HeartConnect2024!

1. Login and navigate to /individual/dashboard
2. Complete spiritual analysis (astrology)
3. Run validation query:
```
```sql
SELECT
    COUNT(*) as submissions,
    STRING_AGG(analysis_type, ', ') as completed_analyses
FROM spiritual_data_submissions
WHERE user_id = '44c76893-a16e-476e-924b-f15d908a6ed2'
GROUP BY user_id;
```

#### **Scenario 2: Partner Compatibility Testing**
```bash
# Test users: testuser1 + testuser2
# Both complete different spiritual analyses

1. testuser1: Complete astrology analysis
2. testuser2: Complete palmistry analysis
3. Connect as partners using pair codes
4. Run compatibility verification:
```
```sql
SELECT
    u1.email as user1_email,
    u2.email as user2_email,
    pcm.overall_score,
    pcm.spiritual_compatibility,
    pcm.astrological_harmony,
    pcm.palmistry_compatibility
FROM partner_compatibility_matches pcm
JOIN auth.users u1 ON pcm.user1_id = u1.id
JOIN auth.users u2 ON pcm.user2_id = u2.id
WHERE u1.email = 'testuser1@heartconnect.demo'
   OR u2.email = 'testuser1@heartconnect.demo';
```

#### **Scenario 3: Progressive Enhancement Validation**
```bash
# Test progressive improvement of predictions

1. Initial state: Check baseline predictions
2. Add astrology: Verify prediction enhancement
3. Add palmistry: Check further improvement
4. Add numerology: Verify maximum enhancement
5. Run enhancement tracking:
```
```sql
WITH enhancement_timeline AS (
    SELECT
        sds.analysis_type,
        sds.created_at as analysis_date,
        pp.confidence_score,
        pp.enhancement_factors,
        ROW_NUMBER() OVER (ORDER BY sds.created_at) as analysis_sequence
    FROM spiritual_data_submissions sds
    LEFT JOIN personal_predictions pp ON sds.user_id = pp.user_id
    WHERE sds.user_id = 'testuser1-uuid'
)
SELECT
    analysis_sequence,
    analysis_type,
    confidence_score,
    LAG(confidence_score) OVER (ORDER BY analysis_sequence) as previous_confidence,
    confidence_score - LAG(confidence_score) OVER (ORDER BY analysis_sequence) as improvement
FROM enhancement_timeline
ORDER BY analysis_sequence;
```

### **⚡ Quick Health Checks**

#### **System Status Verification**
```sql
-- Check if all core tables exist and have data
SELECT
    schemaname,
    tablename,
    n_tup_ins as total_inserts,
    n_tup_upd as total_updates,
    n_tup_del as total_deletes
FROM pg_stat_user_tables
WHERE tablename IN (
    'individual_user_profiles',
    'spiritual_data_submissions',
    'ai_analysis_status',
    'personal_predictions',
    'partner_compatibility_matches'
)
ORDER BY tablename;

-- Check recent activity
SELECT
    table_name,
    COUNT(*) as record_count,
    MAX(created_at) as latest_activity
FROM (
    SELECT 'spiritual_submissions' as table_name, created_at FROM spiritual_data_submissions
    UNION ALL
    SELECT 'ai_analysis_status' as table_name, created_at FROM ai_analysis_status
    UNION ALL
    SELECT 'personal_predictions' as table_name, created_at FROM personal_predictions
) activity_summary
GROUP BY table_name
ORDER BY latest_activity DESC;
```

#### **Data Consistency Checks**
```sql
-- Verify referential integrity
SELECT
    'Missing user profiles' as check_type,
    COUNT(*) as issues
FROM auth.users u
LEFT JOIN individual_user_profiles iup ON u.id = iup.user_id
WHERE iup.user_id IS NULL

UNION ALL

SELECT
    'Orphaned spiritual submissions' as check_type,
    COUNT(*) as issues
FROM spiritual_data_submissions sds
LEFT JOIN individual_user_profiles iup ON sds.user_id = iup.user_id
WHERE iup.user_id IS NULL

UNION ALL

SELECT
    'Unprocessed analyses' as check_type,
    COUNT(*) as issues
FROM ai_analysis_status
WHERE status = 'processing'
    AND created_at < NOW() - INTERVAL '1 hour';
```

### **📈 Performance Monitoring**

#### **Response Time Tracking**
```sql
-- Check analysis processing times
SELECT
    analysis_type,
    AVG(EXTRACT(EPOCH FROM (updated_at - created_at))) as avg_processing_seconds,
    MIN(EXTRACT(EPOCH FROM (updated_at - created_at))) as min_processing_seconds,
    MAX(EXTRACT(EPOCH FROM (updated_at - created_at))) as max_processing_seconds,
    COUNT(*) as total_analyses
FROM ai_analysis_status
WHERE status = 'completed'
    AND updated_at > NOW() - INTERVAL '24 hours'
GROUP BY analysis_type
ORDER BY avg_processing_seconds DESC;
```

#### **Error Rate Monitoring**
```sql
-- Check error rates by analysis type
SELECT
    analysis_type,
    COUNT(*) as total_attempts,
    SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed_attempts,
    ROUND(
        100.0 * SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) / COUNT(*),
        2
    ) as error_rate_percentage
FROM ai_analysis_status
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY analysis_type
ORDER BY error_rate_percentage DESC;
```

---

## ✅ **Ready for Comprehensive Testing**

This validation checklist provides:

1. **Exact SQL queries** to verify each user action
2. **Step-by-step testing scenarios** with expected results
3. **Progressive enhancement tracking** to validate prediction improvements
4. **Performance monitoring** to ensure system health
5. **Data consistency checks** to maintain integrity

**Use these queries and scenarios to thoroughly validate that all spiritual analysis data is correctly calculated, stored, and enhanced according to authentic Vedic principles!** 🔮

*All test user credentials are provided in the main testing documentation.*