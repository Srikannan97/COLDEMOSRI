# 🔒 SECURITY IMPLEMENTATION GUIDE

## **Environment Variables Security**

### **🚨 CRITICAL: VITE_ Variables Are PUBLIC**

Any environment variable prefixed with `VITE_` is **exposed to the browser** and can be seen by anyone. Only put public information in VITE_ variables.

### **✅ SAFE for VITE_ prefix:**
- `VITE_SUPABASE_URL` - Public Supabase URL
- `VITE_SUPABASE_ANON_KEY` - Anonymous key (designed to be public)
- `VITE_APP_NAME` - Public app name
- `VITE_APP_URL` - Public app URL
- `VITE_EMAIL_SERVICE_URL` - Public Supabase function endpoint
- `VITE_MARKETING_PORTAL_URL` - Public marketing portal URL

### **❌ NEVER use VITE_ prefix for:**
- Service role keys
- AI API keys (OpenAI, Anthropic, etc.)
- Email service API keys (Resend, SendGrid, etc.)
- API secrets
- Database passwords
- JWT secrets
- Private API keys
- Admin tokens

## **Security Architecture**

### **🏗️ Three-Layer Security Model:**

#### **1. Client-Side (Browser)**
- **Purpose:** User interface and basic validation
- **Access:** Public VITE_ variables only
- **Security:** Row Level Security (RLS) policies
- **Data:** Non-sensitive operations only

#### **2. Supabase Edge Functions (Server)**
- **Purpose:** Sensitive operations requiring elevated privileges
- **Access:** Service role keys and private environment variables
- **Security:** JWT validation + role-based access control
- **Data:** Full database access with proper authorization

#### **3. Database Level (PostgreSQL RLS)**
- **Purpose:** Final data access control
- **Access:** Based on authenticated user and role
- **Security:** Row Level Security policies
- **Data:** Enforces data isolation between users

## **Implementation Security Features**

### **🔐 Authentication & Authorization:**
- **JWT-based authentication** via Supabase Auth
- **Role-based access control** (admin, coach, couple_creator, couple_invitee)
- **Email whitelist validation** for coach accounts
- **Service role operations** for sensitive tasks

### **🛡️ Data Protection:**
- **Row Level Security** enforced on all tables
- **User data isolation** - users can only access their own data
- **Coach access controls** - coaches only see assigned couples
- **Consent-based data sharing** - granular privacy controls

### **🔒 API Security:**
- **CORS properly configured** for cross-origin requests
- **Rate limiting** implemented for sensitive operations
- **Input validation** on all user inputs
- **SQL injection protection** via parameterized queries

### **📧 Email Security:**
- **Server-side email sending** via Supabase Edge Functions
- **API keys stored securely** in server environment only
- **Email validation** and sanitization
- **Professional email templates** with brand compliance

## **Deployment Security Checklist**

### **✅ Before Deployment:**

#### **Environment Variables:**
- [ ] All VITE_ variables contain only public information
- [ ] Private keys stored as server-side environment variables in Railway
- [ ] Supabase service role key added to edge function environment
- [ ] Resend API key configured for email functionality

#### **Database Security:**
- [ ] Row Level Security enabled on all tables
- [ ] RLS policies tested for all user roles
- [ ] No direct database access from client-side
- [ ] Proper foreign key constraints in place

#### **Edge Functions:**
- [ ] Service role key configured in Supabase
- [ ] CORS headers properly set
- [ ] Input validation implemented
- [ ] Error handling doesn't expose sensitive information

## **Security Best Practices**

### **🔄 Ongoing Security:**

1. **Regular Security Audits:**
   - Review RLS policies quarterly
   - Test user access controls
   - Validate environment variable usage
   - Check for unauthorized data access

2. **Monitoring & Logging:**
   - Monitor failed authentication attempts
   - Log suspicious database queries
   - Track unusual user behavior patterns
   - Alert on elevated privilege usage

3. **Data Privacy Compliance:**
   - Honor user consent preferences
   - Implement data deletion requests
   - Maintain audit trails for sensitive operations
   - Regular privacy policy updates

### **🚨 Emergency Procedures:**

#### **Security Incident Response:**
1. **Immediate:** Revoke compromised API keys
2. **Short-term:** Reset affected user passwords
3. **Medium-term:** Audit and patch security vulnerabilities
4. **Long-term:** Review and update security practices

#### **Data Breach Protocol:**
1. **Contain:** Identify and stop the breach
2. **Assess:** Determine scope and impact
3. **Notify:** Contact affected users and authorities if required
4. **Remediate:** Fix vulnerabilities and improve security

## **Contact for Security Issues**

**Security Team:** support@poojabharat.com
**Emergency Contact:** +61 401771981

For security vulnerabilities, please email directly rather than posting in public issues.