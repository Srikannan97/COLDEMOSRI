# Database Testing Guide for HeartConnect

This guide provides comprehensive information about database validation and testing tools available in the HeartConnect project.

## 🧪 Available Test Suites

### 1. **Comprehensive Database Validation**
**Command:** `npm run test:database:validation`

The most thorough database validation suite that checks:
- ✅ Database connectivity and authentication
- ✅ Schema structure and table existence
- ✅ Data integrity constraints and foreign keys
- ✅ Row-level security (RLS) policies
- ✅ Triggers and database functions
- ✅ Index performance and optimization
- ✅ Bulk operations and performance metrics
- ✅ Storage buckets and edge functions

**Duration:** ~10-15 seconds  
**Use Case:** Pre-deployment validation, comprehensive health checks  
**Output:** Detailed JSON report + console summary

### 2. **Quick Health Check**
**Command:** `npm run test:database:health` or `npm run test:database:quick`

A lightweight, fast validation that checks:
- 🔌 Database connection
- 📋 Critical table accessibility
- ⚡ Basic query performance
- 🔒 RLS security basics

**Duration:** ~2-3 seconds  
**Use Case:** CI/CD pipelines, quick development checks  
**Output:** Console summary only

## 📊 Test Results Interpretation

### Status Codes
- ✅ **PASS**: Test completed successfully
- ❌ **FAIL**: Test failed and requires immediate attention
- ⚠️ **WARN**: Test passed but identified potential issues
- ⏭️ **SKIP**: Test was skipped due to permissions or configuration

### Performance Thresholds
- **Connection Time**: < 1000ms (warning if exceeded)
- **Query Performance**: < 2000ms for quick check, < 1000ms for comprehensive
- **Bulk Operations**: Should complete within reasonable time for dataset size

### Pass Rate Interpretation
- **90-100%**: Excellent database health
- **70-89%**: Good health with minor issues
- **50-69%**: Moderate issues requiring attention
- **< 50%**: Critical issues requiring immediate action

## 🔧 Common Issues and Solutions

### 1. **RLS Policy Warnings**
```
⚠️ RLS security: Anonymous access allowed (review policies)
```

**Problem:** Row Level Security policies may be too permissive  
**Solution:** Review and tighten RLS policies in Supabase Dashboard

### 2. **Missing Storage Buckets**
```
⚠️ Storage Buckets: Missing storage buckets: profile-photos, palmistry-photos
```

**Problem:** Required storage buckets not created  
**Solution:** Create buckets via Supabase Dashboard or CLI:
```bash
supabase storage create profile-photos
supabase storage create palmistry-photos
```

### 3. **Performance Issues**
```
🐌 PERFORMANCE ISSUES (2): Database Connection: 1117ms (above 1000ms threshold)
```

**Problem:** Operations taking longer than expected  
**Solution:** 
- Check network connectivity
- Review database instance resources
- Optimize queries and indexes

### 4. **Permission Errors**
```
⏭️ Table Indexes: Cannot access index information - insufficient permissions
```

**Problem:** Service role key lacks necessary permissions  
**Solution:** Grant additional permissions to service role in Supabase Dashboard

## 🚀 Integration with CI/CD

### GitHub Actions Example
```yaml
name: Database Validation
on: [push, pull_request]

jobs:
  database-health:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Quick Database Health Check
        run: npm run test:database:quick
        env:
          VITE_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_KEY }}
      
      - name: Comprehensive Database Validation (on main)
        if: github.ref == 'refs/heads/main'
        run: npm run test:database:validation
        env:
          VITE_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_KEY }}
```

### Pre-commit Hook Example
```bash
#!/bin/sh
# .git/hooks/pre-commit

echo "Running database health check..."
npm run test:database:quick

if [ $? -ne 0 ]; then
  echo "❌ Database health check failed! Please fix issues before committing."
  exit 1
fi

echo "✅ Database health check passed!"
```

## 📁 Generated Reports

### Comprehensive Validation Reports
- **Location:** Project root directory
- **Naming:** `database-validation-report-{timestamp}.json`
- **Contents:** 
  - Test summary and pass rates
  - Detailed test results with timings
  - Performance metrics and warnings
  - Configuration used for tests

### Report Structure
```json
{
  "timestamp": "2025-08-27T13:24:50.254Z",
  "summary": {
    "total": 10,
    "passed": 6,
    "failed": 0,
    "skipped": 4,
    "passRate": 60
  },
  "errors": [...],
  "warnings": [...],
  "performance": [...],
  "details": [...],
  "config": {...}
}
```

## 🛠️ Development Usage

### During Development
```bash
# Quick check while developing
npm run test:database:quick

# Full validation before major changes
npm run test:database:validation
```

### Before Deployment
```bash
# Always run comprehensive validation
npm run test:database:validation

# Check the generated report
cat database-validation-report-*.json
```

### After Migration
```bash
# Verify schema changes
npm run test:database:validation

# Quick sanity check
npm run test:database:quick
```

## 🔍 Troubleshooting

### Common Environment Issues

1. **Missing Environment Variables**
   ```bash
   # Required in .env file
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_key
   ```

2. **Network Connectivity**
   ```bash
   # Test basic connectivity
   curl https://your-supabase-url.supabase.co/rest/v1/
   ```

3. **Permission Issues**
   - Verify service role key has necessary permissions
   - Check RLS policies don't block service role access
   - Ensure user management permissions for trigger tests

### Test-Specific Troubleshooting

- **Skipped Tests**: Usually indicate permission issues or missing configuration
- **Slow Performance**: May indicate network issues or resource constraints
- **Security Warnings**: Review RLS policies and access controls

## 📚 Best Practices

### 1. **Regular Validation**
- Run quick health checks daily
- Run comprehensive validation weekly
- Always validate before production deployments

### 2. **Monitor Performance**
- Track validation report trends
- Set up alerts for performance degradation
- Review performance metrics regularly

### 3. **Security Vigilance**
- Always investigate security warnings
- Regularly review and update RLS policies
- Monitor access patterns

### 4. **Documentation**
- Keep validation reports for audit trails
- Document any issues and their resolutions
- Update this guide as new tests are added

## 🤝 Contributing

When adding new database tests:

1. Add test functions to the appropriate validation file
2. Update this documentation
3. Ensure tests clean up after themselves
4. Add appropriate error handling and logging
5. Test in both development and staging environments

---

For questions or issues with database validation, contact the development team or create an issue in the project repository.