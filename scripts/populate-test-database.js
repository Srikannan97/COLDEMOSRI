#!/usr/bin/env node

/**
 * Database Population Script for Comprehensive Testing
 *
 * This script creates realistic test data across ALL database tables
 * to ensure complete coverage and functionality testing.
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

class DatabasePopulator {
  constructor() {
    this.supabaseUrl = process.env.VITE_SUPABASE_URL;
    this.supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
    this.supabase = createClient(this.supabaseUrl, this.supabaseKey);

    this.populationResults = {
      timestamp: new Date().toISOString(),
      tablesPopulated: [],
      tablesSkipped: [],
      totalRecordsCreated: 0,
      errors: [],
      createdRecords: new Map()
    };

    // Test data templates
    this.testUsers = [
      {
        email: 'alice.individual@heartconnect.test',
        firstName: 'Alice',
        lastName: 'Individual',
        dateOfBirth: '1990-03-15',
        phone: '+1-555-0101',
        location: 'San Francisco, CA'
      },
      {
        email: 'bob.couple@heartconnect.test',
        firstName: 'Bob',
        lastName: 'Couple',
        dateOfBirth: '1988-07-22',
        phone: '+1-555-0102',
        location: 'Los Angeles, CA'
      },
      {
        email: 'charlie.coach@heartconnect.test',
        firstName: 'Charlie',
        lastName: 'Coach',
        dateOfBirth: '1985-11-08',
        phone: '+1-555-0103',
        location: 'New York, NY'
      },
      {
        email: 'diana.community@heartconnect.test',
        firstName: 'Diana',
        lastName: 'Community',
        dateOfBirth: '1992-05-30',
        phone: '+1-555-0104',
        location: 'Austin, TX'
      }
    ];
  }

  async validateConnection() {
    console.log('🔍 Validating database connection...');

    try {
      const { data, error } = await this.supabase
        .from('user_profiles')
        .select('id', { count: 'exact', head: true });

      if (error) throw new Error(`Connection failed: ${error.message}`);

      console.log('   ✅ Database connection validated');
      return true;
    } catch (error) {
      console.error('   ❌ Database connection failed:', error.message);
      return false;
    }
  }

  async populateUserProfiles() {
    console.log('\\n👥 Populating User Profiles...');

    const createdUsers = [];

    for (const userData of this.testUsers) {
      try {
        // Check if user already exists
        const existing = await this.supabase
          .from('user_profiles')
          .select('id')
          .eq('email', userData.email)
          .single();

        if (existing.data) {
          console.log(`   ↪️  User ${userData.email} already exists`);
          createdUsers.push(existing.data);
          continue;
        }

        const { data, error } = await this.supabase
          .from('user_profiles')
          .insert([{
            email: userData.email,
            first_name: userData.firstName,
            last_name: userData.lastName,
            phone: userData.phone,
            date_of_birth: userData.dateOfBirth,
            role: 'user',
            onboarding_completed: true,
            profile_completeness: 85,
            relationship_readiness: 'actively_seeking',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (error) {
          console.log(`   ❌ Failed to create user ${userData.email}: ${error.message}`);
          this.populationResults.errors.push({ table: 'user_profiles', error: error.message });
        } else {
          console.log(`   ✅ Created user: ${userData.email}`);
          createdUsers.push(data);
          this.trackRecord('user_profiles', data.id);
        }
      } catch (err) {
        console.log(`   ⚠️  Error with user ${userData.email}: ${err.message}`);
      }
    }

    if (createdUsers.length > 0) {
      this.populationResults.tablesPopulated.push('user_profiles');
      console.log(`   📊 user_profiles: ${createdUsers.length} records created`);
    }

    return createdUsers;
  }

  async populateIndividualUserProfiles(users) {
    console.log('\\n🧑 Populating Individual User Profiles...');

    const individualUsers = users.filter(user =>
      user.email.includes('individual') || user.email.includes('alice')
    );

    for (const user of individualUsers) {
      try {
        const { data, error } = await this.supabase
          .from('individual_user_profiles')
          .insert([{
            user_id: user.id,
            date_of_birth: '1990-03-15',
            gender: 'female',
            relationship_status: 'single',
            occupation: 'Software Engineer',
            education_level: 'bachelors',
            interests: ['technology', 'spirituality', 'travel'],
            personality_type: 'INFP',
            created_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (error) {
          console.log(`   ❌ Failed to create individual profile: ${error.message}`);
        } else {
          console.log(`   ✅ Created individual profile for ${user.email}`);
          this.trackRecord('individual_user_profiles', data.id);
        }
      } catch (err) {
        console.log(`   ⚠️  Error creating individual profile: ${err.message}`);
      }
    }

    this.populationResults.tablesPopulated.push('individual_user_profiles');
  }

  async populateUserSpiritualProfiles(users) {
    console.log('\\n🔮 Populating User Spiritual Profiles...');

    for (const user of users) {
      try {
        const { data, error } = await this.supabase
          .from('user_spiritual_profiles')
          .insert([{
            user_id: user.id,
            spiritual_beliefs: ['astrology', 'numerology', 'palmistry'],
            spiritual_practices: ['meditation', 'yoga'],
            spiritual_goals: ['self_awareness', 'relationship_harmony'],
            preferred_analyses: ['astrology', 'palmistry'],
            privacy_level: 'public',
            created_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (error) {
          console.log(`   ❌ Failed to create spiritual profile: ${error.message}`);
        } else {
          console.log(`   ✅ Created spiritual profile for ${user.email}`);
          this.trackRecord('user_spiritual_profiles', data.id);
        }
      } catch (err) {
        console.log(`   ⚠️  Error creating spiritual profile: ${err.message}`);
      }
    }

    this.populationResults.tablesPopulated.push('user_spiritual_profiles');
  }

  async populateConsents(users) {
    console.log('\\n📋 Populating Consents...');

    const consentTypes = ['data_sharing', 'marketing', 'research_participation', 'spiritual_analysis'];

    for (const user of users) {
      for (const consentType of consentTypes) {
        try {
          const { data, error } = await this.supabase
            .from('consents')
            .insert([{
              user_id: user.id,
              consent_type: consentType,
              consented: true,
              consented_at: new Date().toISOString(),
              consent_version: '1.0'
            }])
            .select()
            .single();

          if (error) {
            console.log(`   ❌ Failed to create consent: ${error.message}`);
          } else {
            this.trackRecord('consents', data.id);
          }
        } catch (err) {
          console.log(`   ⚠️  Error creating consent: ${err.message}`);
        }
      }
    }

    this.populationResults.tablesPopulated.push('consents');
    console.log(`   ✅ Created consent records for all users`);
  }

  async populatePrivacySettings(users) {
    console.log('\\n🔒 Populating Privacy Settings...');

    for (const user of users) {
      try {
        // User privacy settings
        const { data: userPrivacy, error: userError } = await this.supabase
          .from('user_privacy_settings')
          .insert([{
            user_id: user.id,
            profile_visibility: 'public',
            data_sharing_consent: true,
            marketing_consent: true,
            research_consent: true,
            location_sharing: true,
            created_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (userError) {
          console.log(`   ❌ Failed to create user privacy settings: ${userError.message}`);
        } else {
          this.trackRecord('user_privacy_settings', userPrivacy.id);
        }

        // Individual privacy settings
        const { data: individualPrivacy, error: individualError } = await this.supabase
          .from('individual_privacy_settings')
          .insert([{
            user_id: user.id,
            matchmaking_visibility: true,
            spiritual_data_sharing: true,
            compatibility_sharing: true,
            prediction_sharing: false,
            created_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (individualError) {
          console.log(`   ❌ Failed to create individual privacy settings: ${individualError.message}`);
        } else {
          this.trackRecord('individual_privacy_settings', individualPrivacy.id);
        }

        console.log(`   ✅ Created privacy settings for ${user.email}`);
      } catch (err) {
        console.log(`   ⚠️  Error creating privacy settings: ${err.message}`);
      }
    }

    this.populationResults.tablesPopulated.push('user_privacy_settings');
    this.populationResults.tablesPopulated.push('individual_privacy_settings');
  }

  async populateCouplesData(users) {
    console.log('\\n💑 Populating Couples Data...');

    // Create couple from first two users
    const partner1 = users[0];
    const partner2 = users[1];

    if (!partner1 || !partner2) {
      console.log('   ⚠️  Not enough users for couple creation');
      return null;
    }

    try {
      // Create couple
      const { data: couple, error: coupleError } = await this.supabase
        .from('couples')
        .insert([{
          created_at: new Date().toISOString(),
          status: 'active',
          relationship_start_date: '2022-06-15',
          relationship_type: 'dating'
        }])
        .select()
        .single();

      if (coupleError) {
        console.log(`   ❌ Failed to create couple: ${coupleError.message}`);
        return null;
      }

      this.trackRecord('couples', couple.id);
      console.log(`   ✅ Created couple record`);

      // Create couple members
      const members = [
        { user_id: partner1.id, role: 'primary' },
        { user_id: partner2.id, role: 'secondary' }
      ];

      for (const member of members) {
        const { data: memberData, error: memberError } = await this.supabase
          .from('couple_members')
          .insert([{
            couple_id: couple.id,
            user_id: member.user_id,
            role: member.role,
            joined_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (memberError) {
          console.log(`   ❌ Failed to create couple member: ${memberError.message}`);
        } else {
          this.trackRecord('couple_members', memberData.id);
        }
      }

      console.log(`   ✅ Created couple members`);

      // Create enhanced pair codes
      const { data: pairCode, error: pairError } = await this.supabase
        .from('enhanced_pair_codes')
        .insert([{
          couple_id: couple.id,
          pair_code: `HEART-${Date.now()}`,
          code_type: 'relationship_assessment',
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
          usage_count: 0,
          max_usage: 5,
          is_active: true,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (pairError) {
        console.log(`   ❌ Failed to create pair code: ${pairError.message}`);
      } else {
        this.trackRecord('enhanced_pair_codes', pairCode.id);
        console.log(`   ✅ Created enhanced pair code`);
      }

      this.populationResults.tablesPopulated.push('couples');
      this.populationResults.tablesPopulated.push('couple_members');
      this.populationResults.tablesPopulated.push('enhanced_pair_codes');

      return couple;

    } catch (err) {
      console.log(`   ⚠️  Error creating couples data: ${err.message}`);
      return null;
    }
  }

  async populateAssessments(couple) {
    console.log('\\n📝 Populating Assessments...');

    if (!couple) {
      console.log('   ⚠️  No couple available for assessments');
      return null;
    }

    try {
      // Create assessment
      const { data: assessment, error: assessmentError } = await this.supabase
        .from('assessments')
        .insert([{
          couple_id: couple.id,
          assessment_type: 'relationship_compatibility',
          status: 'completed',
          started_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          completed_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (assessmentError) {
        console.log(`   ❌ Failed to create assessment: ${assessmentError.message}`);
        return null;
      }

      this.trackRecord('assessments', assessment.id);
      console.log(`   ✅ Created assessment`);

      // Create assessment responses
      const responses = [
        {
          question_id: 'communication_style',
          response_data: {
            partner1_response: 'direct_communicator',
            partner2_response: 'empathetic_listener',
            compatibility_score: 78
          }
        },
        {
          question_id: 'conflict_resolution',
          response_data: {
            partner1_response: 'problem_solver',
            partner2_response: 'emotion_focused',
            compatibility_score: 65
          }
        },
        {
          question_id: 'shared_values',
          response_data: {
            partner1_response: 'family_oriented',
            partner2_response: 'family_oriented',
            compatibility_score: 95
          }
        }
      ];

      for (const response of responses) {
        const { data: responseData, error: responseError } = await this.supabase
          .from('assessment_responses')
          .insert([{
            assessment_id: assessment.id,
            question_id: response.question_id,
            response_data: response.response_data,
            submitted_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (responseError) {
          console.log(`   ❌ Failed to create response: ${responseError.message}`);
        } else {
          this.trackRecord('assessment_responses', responseData.id);
        }
      }

      console.log(`   ✅ Created assessment responses`);

      this.populationResults.tablesPopulated.push('assessments');
      this.populationResults.tablesPopulated.push('assessment_responses');

      return assessment;

    } catch (err) {
      console.log(`   ⚠️  Error creating assessments: ${err.message}`);
      return null;
    }
  }

  async populateRelationshipAnalysis(couple, assessment) {
    console.log('\\n📊 Populating Relationship Analysis...');

    if (!couple || !assessment) {
      console.log('   ⚠️  Missing couple or assessment for relationship analysis');
      return;
    }

    try {
      // Create relationship analysis
      const { data: analysis, error: analysisError } = await this.supabase
        .from('relationship_analysis')
        .insert([{
          couple_id: couple.id,
          assessment_id: assessment.id,
          analysis_type: 'compatibility_deep_dive',
          analysis_data: {
            overall_compatibility: 82,
            strengths: ['Communication', 'Shared values', 'Emotional support'],
            growth_areas: ['Conflict resolution', 'Financial planning'],
            recommendations: ['Practice active listening', 'Attend couples workshop'],
            detailed_scores: {
              communication: 78,
              intimacy: 85,
              trust: 92,
              shared_goals: 76
            }
          },
          confidence_score: 0.87,
          completed_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (analysisError) {
        console.log(`   ❌ Failed to create relationship analysis: ${analysisError.message}`);
      } else {
        this.trackRecord('relationship_analysis', analysis.id);
        console.log(`   ✅ Created relationship analysis`);
      }

      // Create relationship health scores
      const { data: healthScore, error: healthError } = await this.supabase
        .from('relationship_health_scores')
        .insert([{
          couple_id: couple.id,
          communication_score: 85,
          intimacy_score: 78,
          trust_score: 92,
          shared_values_score: 88,
          conflict_resolution_score: 72,
          emotional_support_score: 89,
          overall_score: 84,
          calculated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (healthError) {
        console.log(`   ❌ Failed to create health scores: ${healthError.message}`);
      } else {
        this.trackRecord('relationship_health_scores', healthScore.id);
        console.log(`   ✅ Created relationship health scores`);
      }

      // Create relationship metrics
      const { data: metrics, error: metricsError } = await this.supabase
        .from('relationship_metrics')
        .insert([{
          couple_id: couple.id,
          metric_name: 'daily_interaction_quality',
          metric_value: 8.5,
          metric_type: 'quality_score',
          measurement_date: new Date().toISOString(),
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (metricsError) {
        console.log(`   ❌ Failed to create relationship metrics: ${metricsError.message}`);
      } else {
        this.trackRecord('relationship_metrics', metrics.id);
        console.log(`   ✅ Created relationship metrics`);
      }

      // Create relationship goals
      const goals = [
        {
          goal_title: 'Improve Communication',
          goal_description: 'Practice daily check-ins and active listening',
          target_date: '2024-12-31',
          status: 'in_progress'
        },
        {
          goal_title: 'Plan Future Together',
          goal_description: 'Discuss and align on 5-year life goals',
          target_date: '2024-06-30',
          status: 'not_started'
        }
      ];

      for (const goal of goals) {
        const { data: goalData, error: goalError } = await this.supabase
          .from('relationship_goals')
          .insert([{
            couple_id: couple.id,
            goal_title: goal.goal_title,
            goal_description: goal.goal_description,
            target_date: goal.target_date,
            status: goal.status,
            progress_percentage: goal.status === 'in_progress' ? 35 : 0,
            created_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (goalError) {
          console.log(`   ❌ Failed to create goal: ${goalError.message}`);
        } else {
          this.trackRecord('relationship_goals', goalData.id);
        }
      }

      console.log(`   ✅ Created relationship goals`);

      this.populationResults.tablesPopulated.push('relationship_analysis');
      this.populationResults.tablesPopulated.push('relationship_health_scores');
      this.populationResults.tablesPopulated.push('relationship_metrics');
      this.populationResults.tablesPopulated.push('relationship_goals');

    } catch (err) {
      console.log(`   ⚠️  Error creating relationship analysis: ${err.message}`);
    }
  }

  async populateSpiritualAnalysis(users) {
    console.log('\\n🔮 Populating Spiritual Analysis...');

    const spiritualUser = users[0]; // Use first user for spiritual analysis

    if (!spiritualUser) {
      console.log('   ⚠️  No user available for spiritual analysis');
      return;
    }

    try {
      // Create spiritual data submission
      const { data: submission, error: submissionError } = await this.supabase
        .from('spiritual_data_submissions')
        .insert([{
          user_id: spiritualUser.id,
          submission_type: 'comprehensive_analysis',
          submission_data: {
            birth_info: {
              date: '1990-03-15',
              time: '14:30',
              location: 'San Francisco, CA',
              coordinates: { lat: 37.7749, lng: -122.4194 }
            },
            palmistry_images: ['left_hand.jpg', 'right_hand.jpg'],
            preferences: ['astrology', 'numerology', 'palmistry']
          },
          status: 'completed',
          submitted_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (submissionError) {
        console.log(`   ❌ Failed to create spiritual submission: ${submissionError.message}`);
      } else {
        this.trackRecord('spiritual_data_submissions', submission.id);
        console.log(`   ✅ Created spiritual data submission`);
      }

      // Create palmistry submission
      const { data: palmistry, error: palmistryError } = await this.supabase
        .from('palmistry_submissions')
        .insert([{
          user_id: spiritualUser.id,
          left_hand_image_url: 'test-left-hand.jpg',
          right_hand_image_url: 'test-right-hand.jpg',
          analysis_results: {
            heart_line: 'Strong emotional connections, empathetic nature',
            head_line: 'Analytical mind, good decision-making abilities',
            life_line: 'Long, healthy life with good vitality',
            fate_line: 'Career success through hard work and determination',
            compatibility_insights: 'Works well with partners who appreciate depth'
          },
          confidence_score: 0.85,
          status: 'analyzed',
          submitted_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (palmistryError) {
        console.log(`   ❌ Failed to create palmistry: ${palmistryError.message}`);
      } else {
        this.trackRecord('palmistry_submissions', palmistry.id);
        console.log(`   ✅ Created palmistry submission`);
      }

      // Create astrology birth data
      const { data: astrology, error: astrologyError } = await this.supabase
        .from('astrology_birthdata')
        .insert([{
          user_id: spiritualUser.id,
          birth_date: '1990-03-15',
          birth_time: '14:30:00',
          birth_location: 'San Francisco, CA',
          birth_coordinates: {
            latitude: 37.7749,
            longitude: -122.4194
          },
          chart_data: {
            sun_sign: 'Pisces',
            moon_sign: 'Cancer',
            rising_sign: 'Virgo',
            planetary_positions: {
              sun: { sign: 'Pisces', degree: 24.5 },
              moon: { sign: 'Cancer', degree: 12.3 },
              mercury: { sign: 'Aquarius', degree: 8.7 }
            }
          },
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (astrologyError) {
        console.log(`   ❌ Failed to create astrology data: ${astrologyError.message}`);
      } else {
        this.trackRecord('astrology_birthdata', astrology.id);
        console.log(`   ✅ Created astrology birth data`);
      }

      // Create numerology profile
      const { data: numerology, error: numerologyError } = await this.supabase
        .from('numerology_profiles')
        .insert([{
          user_id: spiritualUser.id,
          life_path_number: 9,
          expression_number: 6,
          soul_urge_number: 3,
          personality_number: 3,
          birth_day_number: 15,
          numerology_analysis: {
            life_path_meaning: 'Humanitarian with strong desire to serve others',
            expression_meaning: 'Natural nurturer with responsibility towards family',
            soul_urge_meaning: 'Creative expression and communication drives you',
            compatibility_insights: 'Works well with numbers 3, 6, and 9'
          },
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (numerologyError) {
        console.log(`   ❌ Failed to create numerology: ${numerologyError.message}`);
      } else {
        this.trackRecord('numerology_profiles', numerology.id);
        console.log(`   ✅ Created numerology profile`);
      }

      // Create spiritual insights
      const { data: insights, error: insightsError } = await this.supabase
        .from('individual_spiritual_insights')
        .insert([{
          user_id: spiritualUser.id,
          insight_type: 'compatibility_reading',
          insights_data: {
            spiritual_strengths: ['Intuitive', 'Empathetic', 'Spiritually aware', 'Compassionate'],
            relationship_guidance: 'Seek partners who appreciate emotional depth and spiritual connection',
            growth_recommendations: ['Daily meditation practice', 'Energy healing study', 'Nature connection'],
            compatibility_factors: ['Emotional intelligence', 'Spiritual openness', 'Communication style']
          },
          confidence_score: 0.89,
          generated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (insightsError) {
        console.log(`   ❌ Failed to create spiritual insights: ${insightsError.message}`);
      } else {
        this.trackRecord('individual_spiritual_insights', insights.id);
        console.log(`   ✅ Created spiritual insights`);
      }

      // Create spiritual predictions
      const { data: predictions, error: predictionsError } = await this.supabase
        .from('spiritual_predictions')
        .insert([{
          user_id: spiritualUser.id,
          prediction_type: 'relationship_forecast',
          prediction_timeframe: '6_months',
          prediction_data: {
            relationship_opportunities: 'High potential for meaningful connection in late spring',
            spiritual_growth: 'Period of increased intuitive abilities and spiritual awareness',
            life_changes: 'Career transformation leading to greater fulfillment and purpose',
            timing_insights: 'Best relationship timing: April-June 2024'
          },
          confidence_level: 0.78,
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString() // 6 months
        }])
        .select()
        .single();

      if (predictionsError) {
        console.log(`   ❌ Failed to create spiritual predictions: ${predictionsError.message}`);
      } else {
        this.trackRecord('spiritual_predictions', predictions.id);
        console.log(`   ✅ Created spiritual predictions`);
      }

      this.populationResults.tablesPopulated.push('spiritual_data_submissions');
      this.populationResults.tablesPopulated.push('palmistry_submissions');
      this.populationResults.tablesPopulated.push('astrology_birthdata');
      this.populationResults.tablesPopulated.push('numerology_profiles');
      this.populationResults.tablesPopulated.push('individual_spiritual_insights');
      this.populationResults.tablesPopulated.push('spiritual_predictions');

    } catch (err) {
      console.log(`   ⚠️  Error creating spiritual analysis: ${err.message}`);
    }
  }

  async populateMessagingSystem(users) {
    console.log('\\n💬 Populating Messaging System...');

    if (users.length < 2) {
      console.log('   ⚠️  Need at least 2 users for messaging system');
      return;
    }

    const user1 = users[0];
    const user2 = users[1];

    try {
      // Create basic messages
      const messages = [
        {
          sender_id: user1.id,
          recipient_id: user2.id,
          message_content: 'Hello! I saw your profile and would love to connect.',
          message_type: 'text'
        },
        {
          sender_id: user2.id,
          recipient_id: user1.id,
          message_content: 'Hi there! Thank you for reaching out. I\'d be happy to chat!',
          message_type: 'text'
        }
      ];

      for (const message of messages) {
        const { data: messageData, error: messageError } = await this.supabase
          .from('messages')
          .insert([{
            ...message,
            sent_at: new Date().toISOString(),
            status: 'delivered',
            read_at: new Date().toISOString()
          }])
          .select()
          .single();

        if (messageError) {
          console.log(`   ❌ Failed to create message: ${messageError.message}`);
        } else {
          this.trackRecord('messages', messageData.id);
        }
      }

      console.log(`   ✅ Created basic messages`);

      // Create secure messages
      const { data: secureMessage, error: secureError } = await this.supabase
        .from('secure_messages')
        .insert([{
          sender_id: user1.id,
          recipient_id: user2.id,
          encrypted_content: 'encrypted_message_content_base64_example',
          encryption_key_id: 'test-encryption-key-123',
          message_type: 'secure_text',
          sent_at: new Date().toISOString(),
          status: 'delivered'
        }])
        .select()
        .single();

      if (secureError) {
        console.log(`   ❌ Failed to create secure message: ${secureError.message}`);
      } else {
        this.trackRecord('secure_messages', secureMessage.id);
        console.log(`   ✅ Created secure message`);
      }

      // Create chat room
      const { data: chatRoom, error: roomError } = await this.supabase
        .from('chat_rooms')
        .insert([{
          room_name: 'General Discussion',
          room_type: 'public',
          room_description: 'A place for general community discussions',
          created_by: user1.id,
          max_participants: 50,
          current_participants: 2,
          is_active: true,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (roomError) {
        console.log(`   ❌ Failed to create chat room: ${roomError.message}`);
      } else {
        this.trackRecord('chat_rooms', chatRoom.id);
        console.log(`   ✅ Created chat room`);

        // Add users to chat room
        const roomUsers = [
          { user_id: user1.id, role: 'admin' },
          { user_id: user2.id, role: 'member' }
        ];

        for (const roomUser of roomUsers) {
          const { data: roomUserData, error: roomUserError } = await this.supabase
            .from('chat_room_users')
            .insert([{
              room_id: chatRoom.id,
              user_id: roomUser.user_id,
              role: roomUser.role,
              joined_at: new Date().toISOString(),
              is_active: true
            }])
            .select()
            .single();

          if (roomUserError) {
            console.log(`   ❌ Failed to add user to room: ${roomUserError.message}`);
          } else {
            this.trackRecord('chat_room_users', roomUserData.id);
          }
        }

        // Create chat messages
        const chatMessages = [
          {
            sender_id: user1.id,
            message_content: 'Welcome everyone to the HeartConnect community chat!',
            message_type: 'text'
          },
          {
            sender_id: user2.id,
            message_content: 'Thanks for creating this space! Looking forward to connecting with everyone.',
            message_type: 'text'
          }
        ];

        for (const chatMessage of chatMessages) {
          const { data: chatMessageData, error: chatMessageError } = await this.supabase
            .from('chat_messages')
            .insert([{
              room_id: chatRoom.id,
              sender_id: chatMessage.sender_id,
              message_content: chatMessage.message_content,
              message_type: chatMessage.message_type,
              sent_at: new Date().toISOString()
            }])
            .select()
            .single();

          if (chatMessageError) {
            console.log(`   ❌ Failed to create chat message: ${chatMessageError.message}`);
          } else {
            this.trackRecord('chat_messages', chatMessageData.id);
          }
        }

        console.log(`   ✅ Created chat room and messages`);
      }

      // Create conversation
      const { data: conversation, error: conversationError } = await this.supabase
        .from('conversations')
        .insert([{
          conversation_type: 'private',
          conversation_title: 'Private Chat',
          created_by: user1.id,
          created_at: new Date().toISOString(),
          last_message_at: new Date().toISOString(),
          is_active: true
        }])
        .select()
        .single();

      if (conversationError) {
        console.log(`   ❌ Failed to create conversation: ${conversationError.message}`);
      } else {
        this.trackRecord('conversations', conversation.id);
        console.log(`   ✅ Created conversation`);

        // Add participants
        const participants = [user1.id, user2.id];
        for (const userId of participants) {
          const { data: participantData, error: participantError } = await this.supabase
            .from('conversation_participants')
            .insert([{
              conversation_id: conversation.id,
              user_id: userId,
              role: userId === user1.id ? 'admin' : 'member',
              joined_at: new Date().toISOString(),
              last_read_at: new Date().toISOString()
            }])
            .select()
            .single();

          if (participantError) {
            console.log(`   ❌ Failed to add participant: ${participantError.message}`);
          } else {
            this.trackRecord('conversation_participants', participantData.id);
          }
        }

        console.log(`   ✅ Created conversation participants`);
      }

      this.populationResults.tablesPopulated.push('messages');
      this.populationResults.tablesPopulated.push('secure_messages');
      this.populationResults.tablesPopulated.push('chat_rooms');
      this.populationResults.tablesPopulated.push('chat_room_users');
      this.populationResults.tablesPopulated.push('chat_messages');
      this.populationResults.tablesPopulated.push('conversations');
      this.populationResults.tablesPopulated.push('conversation_participants');

    } catch (err) {
      console.log(`   ⚠️  Error creating messaging system: ${err.message}`);
    }
  }

  async populateCommunityFeatures(users) {
    console.log('\\n🌟 Populating Community Features...');

    if (users.length === 0) {
      console.log('   ⚠️  No users available for community features');
      return;
    }

    const communityUser = users[0];

    try {
      // Create community membership
      const { data: member, error: memberError } = await this.supabase
        .from('community_members')
        .insert([{
          user_id: communityUser.id,
          member_status: 'active',
          joined_at: new Date().toISOString(),
          reputation_score: 150,
          contribution_level: 'active_contributor'
        }])
        .select()
        .single();

      if (memberError) {
        console.log(`   ❌ Failed to create community member: ${memberError.message}`);
      } else {
        this.trackRecord('community_members', member.id);
        console.log(`   ✅ Created community member`);
      }

      // Create support ticket
      const { data: ticket, error: ticketError } = await this.supabase
        .from('support_tickets')
        .insert([{
          user_id: communityUser.id,
          ticket_type: 'feature_request',
          priority: 'medium',
          status: 'open',
          title: 'Enhanced Compatibility Algorithm',
          description: 'Request for more detailed spiritual compatibility analysis incorporating moon phases and planetary alignments for more accurate predictions.',
          category: 'spiritual_analysis',
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (ticketError) {
        console.log(`   ❌ Failed to create support ticket: ${ticketError.message}`);
      } else {
        this.trackRecord('support_tickets', ticket.id);
        console.log(`   ✅ Created support ticket`);
      }

      // Create forum post
      const { data: forumPost, error: forumError } = await this.supabase
        .from('forum_posts')
        .insert([{
          author_id: communityUser.id,
          title: 'Welcome to HeartConnect Community!',
          content: 'Hello everyone! I\'m excited to be part of this amazing community. Looking forward to sharing experiences and learning from all of you about relationships, spirituality, and personal growth. What brings you to HeartConnect?',
          category: 'introductions',
          tags: ['welcome', 'community', 'introductions'],
          status: 'published',
          view_count: 25,
          like_count: 8,
          reply_count: 3,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (forumError) {
        console.log(`   ❌ Failed to create forum post: ${forumError.message}`);
      } else {
        this.trackRecord('forum_posts', forumPost.id);
        console.log(`   ✅ Created forum post`);
      }

      // Create peer support group
      const { data: supportGroup, error: groupError } = await this.supabase
        .from('peer_support_groups')
        .insert([{
          group_name: 'Spiritual Relationship Seekers',
          group_description: 'A supportive community for individuals exploring spirituality in their relationship journey',
          created_by: communityUser.id,
          group_type: 'spiritual_support',
          privacy_level: 'public',
          member_count: 12,
          max_members: 50,
          is_active: true,
          meeting_frequency: 'weekly',
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (groupError) {
        console.log(`   ❌ Failed to create support group: ${groupError.message}`);
      } else {
        this.trackRecord('peer_support_groups', supportGroup.id);
        console.log(`   ✅ Created peer support group`);
      }

      // Create community event
      const { data: event, error: eventError } = await this.supabase
        .from('community_events')
        .insert([{
          event_title: 'Monthly Spiritual Compatibility Workshop',
          event_description: 'Join us for an interactive workshop exploring how spiritual practices can enhance relationship compatibility. We\'ll cover astrology, numerology, and energy alignment techniques.',
          event_type: 'workshop',
          organizer_id: communityUser.id,
          event_date: '2024-02-15',
          event_time: '19:00:00',
          timezone: 'America/Los_Angeles',
          duration_minutes: 120,
          max_participants: 30,
          current_participants: 8,
          registration_required: true,
          event_location: 'Virtual - Zoom',
          status: 'upcoming',
          tags: ['spirituality', 'compatibility', 'workshop'],
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (eventError) {
        console.log(`   ❌ Failed to create community event: ${eventError.message}`);
      } else {
        this.trackRecord('community_events', event.id);
        console.log(`   ✅ Created community event`);
      }

      this.populationResults.tablesPopulated.push('community_members');
      this.populationResults.tablesPopulated.push('support_tickets');
      this.populationResults.tablesPopulated.push('forum_posts');
      this.populationResults.tablesPopulated.push('peer_support_groups');
      this.populationResults.tablesPopulated.push('community_events');

    } catch (err) {
      console.log(`   ⚠️  Error creating community features: ${err.message}`);
    }
  }

  async populatePersonalPredictions(users) {
    console.log('\\n🔮 Populating Personal Predictions...');

    for (const user of users) {
      try {
        const predictions = [
          {
            prediction_type: 'relationship_compatibility',
            prediction_data: {
              compatibility_score: 85,
              key_insights: ['Strong emotional connection potential', 'Shared spiritual values'],
              prediction_confidence: 0.78,
              timeframe: '3_months'
            }
          },
          {
            prediction_type: 'life_path_guidance',
            prediction_data: {
              major_themes: ['Personal growth', 'Career advancement', 'Spiritual awakening'],
              upcoming_opportunities: 'New relationship possibilities in spring season',
              challenges_to_watch: 'Communication patterns need attention',
              recommended_actions: ['Daily meditation', 'Open heart practices']
            }
          }
        ];

        for (const prediction of predictions) {
          const { data: predictionData, error: predictionError } = await this.supabase
            .from('personal_predictions')
            .insert([{
              user_id: user.id,
              prediction_type: prediction.prediction_type,
              prediction_data: prediction.prediction_data,
              confidence_score: prediction.prediction_data.prediction_confidence || 0.75,
              status: 'active',
              created_at: new Date().toISOString(),
              expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() // 90 days
            }])
            .select()
            .single();

          if (predictionError) {
            console.log(`   ❌ Failed to create prediction: ${predictionError.message}`);
          } else {
            this.trackRecord('personal_predictions', predictionData.id);
          }
        }

        console.log(`   ✅ Created predictions for ${user.email}`);
      } catch (err) {
        console.log(`   ⚠️  Error creating predictions: ${err.message}`);
      }
    }

    this.populationResults.tablesPopulated.push('personal_predictions');
  }

  trackRecord(tableName, recordId) {
    if (!this.populationResults.createdRecords.has(tableName)) {
      this.populationResults.createdRecords.set(tableName, []);
    }
    this.populationResults.createdRecords.get(tableName).push(recordId);
    this.populationResults.totalRecordsCreated++;
  }

  async generatePopulationReport() {
    console.log('\\n📊 Generating Database Population Report...');

    // Final validation of populated tables
    const finalCounts = {};
    for (const tableName of this.populationResults.tablesPopulated) {
      try {
        const { count, error } = await this.supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true });

        if (!error) {
          finalCounts[tableName] = count;
        }
      } catch (err) {
        console.log(`   ⚠️  Could not count ${tableName}: ${err.message}`);
      }
    }

    const report = {
      executionSummary: {
        timestamp: this.populationResults.timestamp,
        totalTablesPopulated: this.populationResults.tablesPopulated.length,
        totalRecordsCreated: this.populationResults.totalRecordsCreated,
        errors: this.populationResults.errors.length
      },
      populatedTables: this.populationResults.tablesPopulated,
      skippedTables: this.populationResults.tablesSkipped,
      finalTableCounts: finalCounts,
      createdRecords: Object.fromEntries(this.populationResults.createdRecords),
      errors: this.populationResults.errors
    };

    const reportPath = 'test-results/database-population-report.json';
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log(`\\n🎉 DATABASE POPULATION COMPLETE!`);
    console.log(`📊 Population Summary:`);
    console.log(`   ✅ Tables populated: ${report.executionSummary.totalTablesPopulated}`);
    console.log(`   📈 Total records created: ${report.executionSummary.totalRecordsCreated}`);
    console.log(`   ❌ Errors encountered: ${report.executionSummary.errors}`);
    console.log(`\\n📄 Detailed report saved: ${reportPath}`);

    return report;
  }

  async execute() {
    try {
      console.log('🚀 DATABASE POPULATION FOR COMPREHENSIVE TESTING');
      console.log('=' .repeat(70));

      // Validate connection
      const connected = await this.validateConnection();
      if (!connected) {
        throw new Error('Database connection validation failed');
      }

      // Execute population in sequence to handle dependencies
      const users = await this.populateUserProfiles();
      await this.populateIndividualUserProfiles(users);
      await this.populateUserSpiritualProfiles(users);
      await this.populateConsents(users);
      await this.populatePrivacySettings(users);

      const couple = await this.populateCouplesData(users);
      const assessment = await this.populateAssessments(couple);
      await this.populateRelationshipAnalysis(couple, assessment);

      await this.populateSpiritualAnalysis(users);
      await this.populateMessagingSystem(users);
      await this.populateCommunityFeatures(users);
      await this.populatePersonalPredictions(users);

      // Generate final report
      const report = await this.generatePopulationReport();

      return report;

    } catch (error) {
      console.error('💥 Database population failed:', error.message);
      throw error;
    }
  }
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const populator = new DatabasePopulator();
  populator.execute().catch(error => {
    console.error('Population execution failed:', error);
    process.exit(1);
  });
}

export { DatabasePopulator };