# 🗄️ HeartConnect Database Schema Documentation

## 📖 **Master Reference**
For complete technical details, see **[TECHNICAL_USER_JOURNEY_MAPPING.md](./TECHNICAL_USER_JOURNEY_MAPPING.md)** - the authoritative database documentation.

---

## 📊 **Schema Overview**

### **Database Statistics** (As of September 2025)
- **Total Tables**: 211+ tables across 24 functional categories
- **Accessible Tables**: 10 core tables (verified operational)
- **Code-Referenced Tables**: 200+ tables identified in codebase
- **Views & Materialized Views**: 15+ computed views for performance
- **Edge Functions**: 16+ server-side functions with database integration

---

## 🏗️ **Core Architecture Pattern**

### **Two-Table User Profile System**
```sql
-- PRIMARY: All user types (individual, couple, coach, admin)
user_profiles {
  id UUID PRIMARY KEY
  first_name TEXT
  last_name TEXT
  email TEXT UNIQUE
  role TEXT DEFAULT 'individual'
  tier TEXT DEFAULT 'free'
  created_at TIMESTAMP
}

-- SECONDARY: Extended data for individual journey users only
individual_user_profiles {
  user_id UUID REFERENCES user_profiles(id)
  birth_date DATE                    -- For age calculation
  location_city TEXT
  profile_completeness_score INTEGER
  last_active TIMESTAMP
}
```

### **Critical Implementation Notes**
- **Profile Creation**: All users get `user_profiles` record
- **Individual Journey**: Additional `individual_user_profiles` record for extended features
- **Age Calculation**: Uses `birth_date` from `individual_user_profiles` table
- **Compatibility**: Individual users can test with multiple partners via `partner_compatibility_matches`

---

## 📋 **Table Categories & Key Tables**

### **1. User Management & Authentication (12 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `auth.users` | Supabase authentication | Login, password reset, email verification |
| `user_profiles` | **PRIMARY** user data | All profile operations, messaging, coach assignments |
| `individual_user_profiles` | Individual journey data | Age calculation, matchmaking, spiritual analysis |
| `user_spiritual_profiles` | Spiritual preferences | Analysis type selection, privacy settings |
| `consents` | Privacy & permissions | Data sharing, analysis permissions |

### **2. Spiritual Analysis & Vedic Systems (18 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `spiritual_data_submissions` | Master spiritual data | All spiritual analysis workflows |
| `astrology_birthdata` | Birth chart data | Vedic astrology calculations |
| `palmistry_submissions` | Hand analysis data | Palm reading interpretations |
| `numerology_profiles` | Number calculations | Life path, compatibility numbers |
| `ai_analysis_status` | Processing status | Real-time analysis tracking |

### **3. Psychology & Assessment (12 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `assessments` | Assessment records | Psychology test management |
| `assessment_responses` | User answers | Response storage and scoring |
| `personality_assessments` | OCEAN model data | Big Five personality analysis |
| `comprehensive_personality_profiles` | Complete profiles | Detailed psychological insights |

### **4. AI/ML Predictions & Intelligence (15 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `personal_predictions` | Individual predictions | Future relationship insights |
| `relationship_predictions` | Couple predictions | Joint future analysis |
| `prediction_models` | ML model data | AI algorithm storage |
| `ml_model_outputs` | AI results | Processed predictions |
| `prediction_accuracy_metrics` | Quality tracking | Model performance monitoring |

### **5. Matchmaking & Compatibility (14 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `partner_compatibility_matches` | **CORE** compatibility data | Multi-partner testing for individuals |
| `compatibility_analyses` | Analysis results | Detailed compatibility breakdowns |
| `individual_matchmaking_preferences` | User preferences | Partner criteria and settings |
| `matchmaking_audit_log` | Activity tracking | Compatibility request history |

### **6. Couples & Relationship Management (16 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `couples` | Couple records | Partnership data for established couples |
| `couple_members` | Member relationships | Partner connections within couples |
| `enhanced_pair_codes` | Connection codes | Partner invitation system |
| `relationship_analysis` | Couple insights | Joint analysis results |
| `relationship_health_scores` | Health metrics | Relationship quality tracking |

### **7. Professional Services & Coaching (9 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `coach_assignments` | Coach-client relationships | Professional service assignments |
| `coaching_plans` | Treatment plans | Therapeutic intervention strategies |
| `therapy_sessions` | Session records | Professional interaction tracking |
| `ai_coaching_sessions` | AI-enhanced sessions | Hybrid human-AI coaching |

### **8. Communication & Messaging (15 tables)**
| Table | Purpose | Key Usage |
|-------|---------|-----------|
| `messages` | General messaging | Basic communication system |
| `secure_messages` | Encrypted messaging | High-privacy communications |
| `chat_rooms` | Group communications | Multi-user conversations |
| `conversation_participants` | Chat members | Group messaging management |

---

## 🔄 **Database Operations by User Journey**

### **Individual User Journey**
```sql
-- Registration
INSERT INTO user_profiles (first_name, last_name, email, role)
INSERT INTO individual_user_profiles (user_id, birth_date, location_city)

-- Profile Display
SELECT up.*, iup.birth_date, iup.location_city
FROM user_profiles up
LEFT JOIN individual_user_profiles iup ON up.id = iup.user_id

-- Partner Compatibility
INSERT INTO partner_compatibility_matches (user_id, partner_id, compatibility_score)
SELECT * FROM compatibility_analyses WHERE match_id = ?
```

### **Couples Journey**
```sql
-- Couple Registration
INSERT INTO couples (couple_id, relationship_status)
INSERT INTO couple_members (couple_id, user_id, partner_label)

-- Joint Assessment
INSERT INTO assessments (couple_id, assessment_type)
INSERT INTO assessment_responses (assessment_id, user_id, question_id, response)
```

### **Spiritual Analysis Flow**
```sql
-- Data Submission
INSERT INTO spiritual_data_submissions (user_id, analysis_type, data_payload)
UPDATE ai_analysis_status SET status = 'processing'

-- Results Storage
INSERT INTO astrology_birthdata (user_id, birth_chart_data)
INSERT INTO personal_predictions (user_id, prediction_type, insights)
UPDATE analysis_workflow_status SET completed_at = NOW()
```

---

## 📊 **Recent Schema Dumps**

### **Latest Backup Files** (September 27, 2025)
- **Complete Schema**: `docs/schema-dump-2025-09-27.json` (18.6 KB)
- **Summary Report**: `docs/schema-summary-2025-09-27.md` (8.6 KB)
- **Detailed Analysis**: `docs/heartconnect-schema-dump-2025-09-27T13-38-09-597Z.json`

### **Schema Verification Results**
- ✅ **10 Core Tables Accessible** - All primary operations functional
- ✅ **211+ Tables Documented** - Complete codebase analysis
- ✅ **RLS Policies Active** - Security layers operational
- ✅ **Foreign Key Integrity** - Relationship constraints verified

---

## 🔧 **Database Administration**

### **Key Maintenance Operations**
1. **Schema Backups**: Monthly automated dumps via `scripts/database-schema-dump.js`
2. **Performance Monitoring**: Query optimization and index analysis
3. **RLS Policy Updates**: Security policy maintenance as features evolve
4. **Data Migration**: Careful handling of schema changes in production

### **Development Database Management**
- **Local Development**: Supabase local development environment
- **Testing**: Database mocking and test data generation
- **Staging**: Production replica for integration testing

---

## 🔍 **Troubleshooting Common Issues**

### **Profile Data Access**
- **Issue**: User data not loading
- **Solution**: Check both `user_profiles` AND `individual_user_profiles` tables
- **Code**: Use `getIndividualUserProfile()` for complete data

### **Age Calculation**
- **Issue**: Age showing as 0 or undefined
- **Solution**: Ensure `birth_date` exists in `individual_user_profiles`
- **Code**: Use `calculateAge(profile.birth_date)` function

### **Compatibility Results**
- **Issue**: Partner compatibility not displaying
- **Solution**: Verify records in `partner_compatibility_matches` table
- **Code**: Check for proper `user_id` and `partner_id` relationships

---

*For complete implementation details and code examples, see [TECHNICAL_USER_JOURNEY_MAPPING.md](./TECHNICAL_USER_JOURNEY_MAPPING.md)*