# GitHub Repository Secrets Setup Guide

This guide outlines all the secrets that need to be configured in your GitHub repository for the CI/CD pipeline to function properly.

## 🔐 Required Secrets

### Supabase Configuration

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `SUPABASE_URL` | Production Supabase project URL | `https://your-project.supabase.co` |
| `SUPABASE_ANON_KEY` | Production anonymous key | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for admin operations | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `STAGING_SUPABASE_URL` | Staging Supabase project URL | `https://staging-project.supabase.co` |
| `STAGING_SUPABASE_ANON_KEY` | Staging anonymous key | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |

### AI and ML Configuration

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `OPENAI_API_KEY` | OpenAI API key for AI features | `sk-proj-...` |
| `ANTHROPIC_API_KEY` | Anthropic API key for Claude integration | `sk-ant-...` |

### Authentication and Security

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `JWT_SECRET` | JWT signing secret (32+ characters) | `your-super-secure-jwt-secret-32-chars` |
| `NEXTAUTH_SECRET` | NextAuth session encryption key | `your-nextauth-secret` |

### Deployment and Infrastructure

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `RAILWAY_TOKEN` | Railway deployment token | `railway-token-...` |
| `VERCEL_TOKEN` | Vercel deployment token (if using) | `vercel-token-...` |
| `DOCKER_HUB_USERNAME` | Docker Hub username | `yourusername` |
| `DOCKER_HUB_ACCESS_TOKEN` | Docker Hub access token | `dckr_pat_...` |

### External Integrations

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `STRIPE_SECRET_KEY` | Stripe secret key for payments | `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook endpoint secret | `whsec_...` |
| `SENDGRID_API_KEY` | SendGrid API key for emails | `SG....` |

### Monitoring and Analytics

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `SENTRY_DSN` | Sentry DSN for error tracking | `https://...@sentry.io/...` |
| `CODECOV_TOKEN` | Codecov token for coverage reports | `codecov-token-...` |

### Security Scanning

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `SNYK_TOKEN` | Snyk token for security scanning | `snyk-token-...` |
| `SECURITY_SCAN_API_KEY` | Security scanning service API key | `security-api-key-...` |

### Notification Services

| Secret Name | Description | Example Value |
|-------------|-------------|---------------|
| `SLACK_WEBHOOK_URL` | Slack webhook for notifications | `https://hooks.slack.com/...` |
| `DISCORD_WEBHOOK_URL` | Discord webhook for notifications | `https://discord.com/api/webhooks/...` |

## 📝 Setup Instructions

### 1. Navigate to Repository Secrets

1. Go to your GitHub repository
2. Click on **Settings**
3. In the left sidebar, click on **Secrets and variables** → **Actions**
4. Click **New repository secret**

### 2. Add Each Secret

For each secret listed above:

1. Enter the **Name** exactly as shown in the table
2. Enter the **Value** with your actual credentials
3. Click **Add secret**

### 3. Environment-Specific Secrets

#### Production Environment
- Create environment named `production`
- Add production-specific secrets with standard names
- Enable required reviewers for production deployments

#### Staging Environment
- Create environment named `staging`
- Add staging-specific secrets with `STAGING_` prefix
- Configure automatic deployments from develop branch

### 4. Verification Script

Create a verification script to test secret accessibility:

```bash
# Run this in GitHub Actions to verify secrets are accessible
echo "Checking required secrets..."

# Test Supabase connection
if [ -z "$SUPABASE_URL" ]; then
  echo "❌ SUPABASE_URL is not set"
  exit 1
fi

# Test AI API keys
if [ -z "$OPENAI_API_KEY" ]; then
  echo "❌ OPENAI_API_KEY is not set"
  exit 1
fi

echo "✅ All required secrets are configured"
```

## 🔒 Security Best Practices

### Secret Rotation
- Rotate all API keys every 90 days
- Use different keys for production and staging
- Monitor secret usage through API provider dashboards

### Access Control
- Limit secret access to necessary workflows only
- Use environment protection rules for production
- Require approval for production deployments

### Monitoring
- Monitor API key usage for unusual patterns
- Set up alerts for quota limits
- Track secret access in audit logs

### Development vs Production
- Never use production secrets in development
- Use separate API keys for testing
- Mock external services in CI/CD when possible

## 🚨 Emergency Procedures

### Compromised Secrets
1. **Immediately revoke** the compromised secret from the provider
2. **Regenerate** a new secret
3. **Update** the GitHub secret with the new value
4. **Re-run** failed deployments
5. **Audit** recent access logs

### Secret Recovery
1. Check your password manager or secure notes
2. Contact your team lead or admin
3. Regenerate from the service provider
4. Update documentation with new rotation date

## 📋 Secret Checklist

Before deploying to production:

- [ ] All required secrets are configured
- [ ] Secrets are environment-specific
- [ ] No secrets are hardcoded in the codebase
- [ ] Secret rotation schedule is established
- [ ] Team has access to shared secrets
- [ ] Emergency procedures are documented
- [ ] Monitoring is configured for all external services

## 🤝 Team Coordination

### Sharing Secrets Securely
- Use encrypted password managers (1Password, Bitwarden)
- Never share secrets via email or chat
- Use secure notes in project management tools
- Rotate shared secrets when team members leave

### Documentation
- Keep this document updated with new requirements
- Document secret rotation dates
- Maintain emergency contact information
- Track which services use which secrets

## 🔍 Troubleshooting

### Common Issues

**"Secret not found" errors:**
- Verify secret name matches exactly (case-sensitive)
- Check if secret is available in the correct environment
- Ensure workflow has permission to access secrets

**Authentication failures:**
- Verify secret values are current and valid
- Check for trailing spaces or newlines
- Test secrets manually with provider's API

**Environment-specific issues:**
- Ensure environment exists and is properly configured
- Check environment protection rules
- Verify secrets are added to the correct environment

### Getting Help

1. Check GitHub Actions logs for specific error messages
2. Test secrets with provider's API documentation
3. Contact your team lead or DevOps engineer
4. Review provider's status page for service issues

---

**Last Updated:** $(date)
**Next Review:** $(date -d "+3 months")

> **Note:** This document contains sensitive information about your infrastructure. Keep it secure and update it regularly.