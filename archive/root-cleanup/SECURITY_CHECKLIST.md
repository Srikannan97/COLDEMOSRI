# HeartConnect Security Maintenance Checklist

## 🚨 Daily Security Tasks

### Morning Security Check
- [ ] Run security health check: `SELECT security_health_check();`
- [ ] Review unresolved security alerts: `SELECT * FROM security_alerts WHERE resolved = false;`
- [ ] Check for failed authentication attempts in last 24h
- [ ] Verify encryption is functioning on new data
- [ ] Review suspicious access patterns in audit_log

### Database Monitoring
```sql
-- Daily security dashboard query
SELECT * FROM security_dashboard;

-- Check for unusual data access patterns
SELECT 
  target_user_id,
  count(*) as access_count,
  array_agg(DISTINCT user_id) as accessing_users
FROM audit_log 
WHERE created_at > NOW() - INTERVAL '24 hours'
  AND target_user_id IS NOT NULL
  AND target_user_id != user_id
GROUP BY target_user_id
HAVING count(*) > 10;
```

## 📊 Weekly Security Tasks

### Monday: Audit Review
- [ ] Run audit log cleanup: `SELECT cleanup_audit_logs();`
- [ ] Review GDPR deletion requests from past week
- [ ] Check consent withdrawal patterns
- [ ] Verify RLS policies are working correctly

### Wednesday: Performance Check  
- [ ] Monitor encryption overhead on query performance
- [ ] Review slow queries involving encrypted data
- [ ] Check audit log table size and performance
- [ ] Verify indexes are being used effectively

### Friday: Compliance Review
- [ ] Generate weekly security report
- [ ] Review data access logs for coaches
- [ ] Check spiritual data access permissions
- [ ] Validate consent tracking accuracy

## 🔒 Monthly Security Tasks

### First Week: Deep Security Audit
- [ ] Review all RLS policies for gaps
- [ ] Test privilege escalation scenarios
- [ ] Validate encryption key security
- [ ] Check for orphaned sensitive data

### Second Week: Penetration Testing
- [ ] Test SQL injection vulnerabilities
- [ ] Validate rate limiting effectiveness
- [ ] Test data access bypass attempts
- [ ] Review authentication security

### Third Week: Compliance Audit
- [ ] GDPR compliance verification
- [ ] Data retention policy enforcement
- [ ] Consent management audit
- [ ] Right-to-deletion testing

### Fourth Week: System Updates
- [ ] Review and update security policies
- [ ] Update encryption keys if needed
- [ ] Review and update rate limits
- [ ] Update security documentation

## 🔧 Quarterly Security Tasks

### Infrastructure Security
- [ ] Full security penetration test
- [ ] Database security audit by external firm
- [ ] Review and update access controls
- [ ] Encryption algorithm review

### Policy Updates
- [ ] Review privacy policy changes
- [ ] Update consent management procedures  
- [ ] Review data retention policies
- [ ] Update incident response procedures

## 🚨 Security Incident Response

### Immediate Response (0-1 hour)
1. **Identify the incident type**:
   ```sql
   SELECT * FROM security_alerts 
   WHERE created_at > NOW() - INTERVAL '1 hour'
   ORDER BY severity DESC;
   ```

2. **Assess impact**:
   ```sql
   SELECT 
     table_name,
     count(*) as affected_records,
     array_agg(DISTINCT user_id) as affected_users
   FROM audit_log 
   WHERE created_at > NOW() - INTERVAL '1 hour'
     AND operation IN ('DELETE', 'UPDATE')
   GROUP BY table_name;
   ```

3. **Containment actions**:
   - Block suspicious users if needed
   - Revoke compromised tokens
   - Enable additional monitoring

### Short-term Response (1-24 hours)
4. **Investigation**:
   - Full audit trail analysis
   - Affected user identification
   - Data impact assessment

5. **Notification**:
   - Internal stakeholder notification
   - User notification if required
   - Regulatory notification if required

### Long-term Response (1-30 days)
6. **Remediation**:
   - Security gap fixes
   - Process improvements
   - Additional monitoring

7. **Recovery**:
   - Data restoration if needed
   - Service restoration
   - Trust rebuilding measures

## 📝 Security Metrics to Track

### Access Metrics
- Daily unique users accessing encrypted data
- Cross-user data access frequency
- Coach access to spiritual data frequency
- Failed authentication attempts

### Performance Metrics  
- Encryption/decryption operation times
- Database query performance with RLS
- Audit logging overhead
- Rate limiting effectiveness

### Compliance Metrics
- GDPR deletion request response time
- Consent withdrawal processing time
- Data retention policy compliance
- Audit trail completeness

## 🛡️ Key Security SQL Queries

### Check Encryption Status
```sql
-- Verify encryption is working
SELECT 
  table_name,
  encrypted_records,
  total_records,
  ROUND(encrypted_records::NUMERIC / total_records * 100, 2) as encryption_percentage
FROM (
  SELECT 
    'user_profiles' as table_name,
    COUNT(*) FILTER (WHERE first_name_encrypted IS NOT NULL) as encrypted_records,
    COUNT(*) as total_records
  FROM user_profiles
  UNION ALL
  SELECT 
    'responses',
    COUNT(*) FILTER (WHERE value_text_encrypted IS NOT NULL OR value_numeric_encrypted IS NOT NULL),
    COUNT(*)
  FROM responses
  UNION ALL
  SELECT 
    'partner_messages',
    COUNT(*) FILTER (WHERE is_encrypted = true),
    COUNT(*)
  FROM partner_messages
) encryption_stats;
```

### Audit Suspicious Activity
```sql
-- Find unusual access patterns
WITH user_access_stats AS (
  SELECT 
    user_id,
    target_user_id,
    table_name,
    count(*) as access_count,
    min(created_at) as first_access,
    max(created_at) as last_access
  FROM audit_log 
  WHERE created_at > NOW() - INTERVAL '7 days'
    AND target_user_id IS NOT NULL
    AND target_user_id != user_id
  GROUP BY user_id, target_user_id, table_name
)
SELECT *
FROM user_access_stats
WHERE access_count > 100 -- Adjust threshold as needed
ORDER BY access_count DESC;
```

### GDPR Compliance Check
```sql
-- Check data retention compliance
SELECT 
  table_name,
  retention_days,
  old_records_count,
  CASE 
    WHEN old_records_count > 0 THEN 'ACTION_REQUIRED'
    ELSE 'COMPLIANT'
  END as status
FROM (
  SELECT 
    drp.table_name,
    drp.retention_days,
    CASE drp.table_name
      WHEN 'user_profiles' THEN (
        SELECT COUNT(*) FROM user_profiles 
        WHERE created_at < NOW() - (drp.retention_days || ' days')::INTERVAL
      )
      WHEN 'responses' THEN (
        SELECT COUNT(*) FROM responses 
        WHERE created_at < NOW() - (drp.retention_days || ' days')::INTERVAL
      )
      -- Add more tables as needed
    END as old_records_count
  FROM data_retention_policies drp
) retention_check;
```

## 📞 Emergency Contacts

### Security Incident
- **Primary**: Database Administrator
- **Secondary**: System Administrator  
- **Escalation**: Chief Technology Officer

### Data Breach
- **Legal**: Legal Department
- **Compliance**: Data Protection Officer
- **External**: Regulatory bodies (if required)

### System Outage
- **Technical**: DevOps Team
- **Business**: Operations Manager
- **Communication**: Customer Success Team

## 🔐 Encryption Key Management

### Monthly Key Health Check
- [ ] Verify all encryption keys are accessible
- [ ] Check key rotation schedule compliance
- [ ] Test key recovery procedures
- [ ] Update key documentation

### Key Rotation Procedure
1. Generate new encryption keys
2. Test keys in development environment
3. Schedule maintenance window
4. Update database configuration
5. Verify all services can decrypt existing data
6. Update application configurations
7. Monitor for any decryption failures

### Key Backup and Recovery
- [ ] Secure key storage verification
- [ ] Key recovery testing
- [ ] Documentation updates
- [ ] Access control verification

---

## ⚠️ Security Alerts Setup

### Database Triggers for Alerts
```sql
-- Example: Alert on bulk data access
CREATE OR REPLACE FUNCTION check_bulk_access()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF (
    SELECT COUNT(*) 
    FROM audit_log 
    WHERE user_id = NEW.user_id 
      AND table_name = NEW.table_name
      AND created_at > NOW() - INTERVAL '5 minutes'
  ) > 50 THEN
    PERFORM create_security_alert(
      'bulk_data_access',
      'high',
      NEW.user_id,
      NULL,
      jsonb_build_object('table', NEW.table_name, 'access_count', 50)
    );
  END IF;
  
  RETURN NEW;
END;
$$;
```

### Monitoring Dashboard Queries
Save these as views or run regularly for security dashboards:

```sql
-- Security overview for last 24 hours
CREATE VIEW security_overview_24h AS
SELECT 
  'Authentication Failures' as metric,
  COUNT(*) as count
FROM audit_log 
WHERE operation = 'AUTH_FAILURE' 
  AND created_at > NOW() - INTERVAL '24 hours'
UNION ALL
SELECT 
  'GDPR Requests',
  COUNT(*)
FROM audit_log 
WHERE operation IN ('DELETE_USER_DATA', 'EXPORT_USER_DATA')
  AND created_at > NOW() - INTERVAL '24 hours'
UNION ALL
SELECT 
  'Rate Limit Violations',
  COUNT(*)
FROM security_alerts
WHERE alert_type = 'rate_limit_exceeded'
  AND created_at > NOW() - INTERVAL '24 hours';
```

Remember: **Security is an ongoing process, not a one-time implementation.**