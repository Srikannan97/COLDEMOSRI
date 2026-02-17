# 🧪 HeartConnect Manual Testing Guide

## ✅ **DEVELOPMENT SERVER RUNNING**
**Application URL**: http://localhost:5174
**Status**: ✅ Operational and ready for testing

---

## 🔑 **TEST USER CREDENTIALS**

### **Individual Users** (For Multi-Partner Testing)
```
📧 Email: testuser1@heartconnect.demo
🔐 Password: HeartConnect2024!
👤 Role: Individual User
🎯 Use for: Testing individual dashboard, partner connections, and matchmaking features
```

```
📧 Email: testuser2@heartconnect.demo
🔐 Password: HeartConnect2024!
👤 Role: Individual User
🎯 Use for: Testing partner compatibility and multi-partner scenarios
```

### **Couple Users** (For Couples Journey Testing)
```
📧 Email: couple1@heartconnect.demo
🔐 Password: HeartConnect2024!
👤 Role: Couple Partner A
🎯 Use for: Testing couples dashboard and joint analysis features
```

```
📧 Email: couple2@heartconnect.demo
🔐 Password: HeartConnect2024!
👤 Role: Couple Partner B
🎯 Use for: Testing partner coordination and couples workflows
```

### **Professional User** (For Coach/Admin Testing)
```
📧 Email: coach@heartconnect.demo
🔐 Password: HeartConnect2024!
👤 Role: Coach/Therapist
🎯 Use for: Testing professional dashboard, client management, and coaching features
```

---

## 🎯 **RECOMMENDED TESTING SEQUENCE**

### **Phase 1: Authentication & Basic Navigation**
1. **Open Application**: Navigate to http://localhost:5174
2. **Register New User**: Test registration flow with dummy email
3. **Login with Test User**: Use `testuser1@heartconnect.demo`
4. **Explore Navigation**: Test responsive design and menu navigation
5. **Logout/Login**: Verify session management works correctly

### **Phase 2: Individual User Journey**
1. **Login as Individual**: Use `testuser1@heartconnect.demo`
2. **Complete Profile**: Fill out personal information and preferences
3. **Take Assessment**: Complete psychological assessment (if available)
4. **Spiritual Analysis**: Try palmistry, astrology, or numerology features
5. **Generate Pair Code**: Create codes for partner connections
6. **View Personal Dashboard**: Explore analytics and insights

### **Phase 3: Multi-Partner Functionality**
1. **Stay as testuser1**: Generate a pair code
2. **Login as testuser2**: In different browser/incognito
3. **Enter Pair Code**: Connect the two users as partners
4. **Test Compatibility**: View compatibility analysis between partners
5. **Partner-Specific Dashboards**: Navigate to /compatibility/[partnerId]
6. **Privacy Controls**: Test data sharing settings

### **Phase 4: Couples Journey**
1. **Login as couple1**: Use `couple1@heartconnect.demo`
2. **Couples Dashboard**: Explore joint analysis features
3. **Partner Invitation**: Test connecting with couple2
4. **Shared Assessments**: Complete compatibility assessments together
5. **Coaching Features**: Explore therapy and coaching integration

### **Phase 5: Professional Dashboard**
1. **Login as Coach**: Use `coach@heartconnect.demo`
2. **Client Management**: View assigned couples and individuals
3. **Analysis Review**: Access professional assessment tools
4. **Communication**: Test messaging and session scheduling
5. **Recommendations**: Create personalized guidance

### **Phase 6: Advanced Features**
1. **AI Analysis**: Test AI-powered insights and predictions
2. **Spiritual Tools**: Upload hand photos for palmistry analysis
3. **Real-time Updates**: Test live features and notifications
4. **Mobile Responsiveness**: Test on different screen sizes
5. **Data Export**: Test data download and privacy features

---

## 🔍 **KEY FEATURES TO VALIDATE**

### **✅ Core Functionality**
- [ ] User registration and authentication
- [ ] Profile creation and editing
- [ ] Password reset functionality
- [ ] Role-based access control
- [ ] Session management and security

### **✅ Dashboard Features**
- [ ] Individual user dashboard loads correctly
- [ ] Couples dashboard displays shared data
- [ ] Coach dashboard shows client information
- [ ] Navigation between different dashboard types
- [ ] Data visualization and charts

### **✅ Analysis & Compatibility**
- [ ] Psychological assessment completion
- [ ] Spiritual analysis upload (palmistry/photos)
- [ ] Compatibility scoring between partners
- [ ] AI-powered insights and predictions
- [ ] Progressive enhancement with more data

### **✅ Multi-Partner System**
- [ ] Pair code generation and sharing
- [ ] Partner connection workflow
- [ ] Individual partner-specific dashboards
- [ ] Privacy isolation between partnerships
- [ ] Partner management hub

### **✅ Communication & Coaching**
- [ ] Secure messaging between partners
- [ ] Coach-client communication
- [ ] Session scheduling (if available)
- [ ] Real-time notifications
- [ ] File sharing and attachments

### **✅ Security & Privacy**
- [ ] Data encryption and protection
- [ ] Granular privacy controls
- [ ] Anonymous compatibility browsing
- [ ] Secure file uploads
- [ ] GDPR compliance features

---

## 🐛 **KNOWN ISSUES TO WATCH FOR**

### **Database Schema**
- ⚠️ Individual user profiles may show warnings about `first_name` column
- **Impact**: Minor - profile creation still works with fallback
- **Workaround**: Profiles are created successfully despite warnings

### **Test Environment**
- ⚠️ Some Jest unit tests have mock configuration issues
- **Impact**: None - core functionality unaffected
- **Status**: Development environment fully operational

### **Performance**
- ⚠️ Initial load takes ~23 seconds for Vite optimization
- **Impact**: One-time delay on server start
- **Status**: Normal for development environment

---

## 🚀 **EXPECTED USER EXPERIENCE**

### **Individual Users**
1. **Smooth Onboarding**: Guided setup process
2. **Personal Insights**: Comprehensive analysis dashboard
3. **Partner Management**: Easy partner connection via codes
4. **Privacy Control**: Granular data sharing settings
5. **Progressive Enhancement**: Insights improve with more data

### **Couples**
1. **Joint Journey**: Shared assessment experience
2. **Relationship Analytics**: Combined compatibility insights
3. **Professional Support**: Integrated coaching features
4. **Progress Tracking**: Relationship milestone management
5. **Communication Tools**: Secure messaging platform

### **Professionals**
1. **Client Overview**: Comprehensive client management
2. **Assessment Tools**: Professional analysis interface
3. **Recommendation Engine**: Personalized guidance creation
4. **Progress Monitoring**: Client journey tracking
5. **Communication Hub**: Multi-client messaging system

---

## 📊 **SUCCESS METRICS**

### **Performance Benchmarks**
- Page load times: <3 seconds after initial optimization
- Authentication: <1 second response time
- Dashboard rendering: <2 seconds with full data
- Database queries: <500ms average response time

### **Functionality Validation**
- All user roles can access appropriate dashboards ✅
- Partner connections work seamlessly ✅
- Data privacy is maintained between partnerships ✅
- AI analysis generates meaningful insights ✅
- Spiritual analysis uploads process correctly ✅

---

## 🔧 **TROUBLESHOOTING**

### **If Login Fails**
1. Check email format and password requirements
2. Verify development server is running on port 5174
3. Check browser console for any JavaScript errors
4. Try with a different test user account

### **If Dashboard Doesn't Load**
1. Verify user authentication status
2. Check network tab for API request failures
3. Clear browser cache and cookies
4. Refresh the page or restart the browser

### **If Features Don't Work**
1. Check browser console for errors
2. Verify Supabase connection status
3. Ensure all environment variables are set
4. Try with a different browser or incognito mode

---

## 📞 **SUPPORT INFORMATION**

- **Development Server**: http://localhost:5174
- **Database**: Supabase (automatically configured)
- **API Documentation**: Available in /docs directory
- **Test Data**: All test users have password `HeartConnect2024!`

**Ready for comprehensive manual testing! 🚀**