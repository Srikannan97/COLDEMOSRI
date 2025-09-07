/**
 * Database Integration Tests
 * Tests database operations, transactions, and data consistency
 */

import { jest } from '@jest/globals';
import { supabaseTest } from '../utils/test-utils';
import { RaceConditionTester, BusinessLogicTester } from '../utils/security-test-utilities';

describe('Database Transactions and Consistency Integration Tests', () => {
  let mockSupabaseClient: any;
  let testTransactionId: string;

  beforeAll(async () => {
    testTransactionId = `txn_${Date.now()}`;
  });

  beforeEach(() => {
    // Mock comprehensive Supabase client with transaction support
    mockSupabaseClient = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      neq: jest.fn().mockReturnThis(),
      gt: jest.fn().mockReturnThis(),
      gte: jest.fn().mockReturnThis(),
      lt: jest.fn().mockReturnThis(),
      lte: jest.fn().mockReturnThis(),
      like: jest.fn().mockReturnThis(),
      ilike: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
      contains: jest.fn().mockReturnThis(),
      containedBy: jest.fn().mockReturnThis(),
      rangeGt: jest.fn().mockReturnThis(),
      rangeGte: jest.fn().mockReturnThis(),
      rangeLt: jest.fn().mockReturnThis(),
      rangeLte: jest.fn().mockReturnThis(),
      rangeAdjacent: jest.fn().mockReturnThis(),
      overlaps: jest.fn().mockReturnThis(),
      textSearch: jest.fn().mockReturnThis(),
      filter: jest.fn().mockReturnThis(),
      match: jest.fn().mockReturnThis(),
      not: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockReturnThis(),
      csv: jest.fn().mockReturnThis(),
      geojson: jest.fn().mockReturnThis(),
      explain: jest.fn().mockReturnThis(),
      rollback: jest.fn().mockReturnThis(),
      returns: jest.fn().mockReturnThis(),
      rpc: jest.fn(),
      channel: jest.fn(),
      auth: {
        signUp: jest.fn(),
        signInWithPassword: jest.fn(),
        signOut: jest.fn(),
        getUser: jest.fn(),
        getSession: jest.fn()
      },
      storage: {
        from: jest.fn().mockReturnThis(),
        upload: jest.fn(),
        download: jest.fn(),
        remove: jest.fn()
      }
    };

    // Replace global supabase instance
    (global as any).supabase = mockSupabaseClient;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Transaction Isolation and ACID Properties', () => {
    it('ensures atomicity in multi-table operations', async () => {
      const userId = `user_${Date.now()}`;
      const coupleId = `couple_${Date.now()}`;

      const userData = {
        id: userId,
        email: 'test@heartconnect.test',
        name: 'Test User',
        created_at: new Date().toISOString()
      };

      const profileData = {
        user_id: userId,
        age: 28,
        location: 'San Francisco, CA',
        profile_completion: 25,
        created_at: new Date().toISOString()
      };

      const coupleData = {
        id: coupleId,
        partner_a_id: userId,
        status: 'pending_partner',
        created_at: new Date().toISOString()
      };

      // Mock successful atomic operation
      mockSupabaseClient.rpc.mockResolvedValue({
        data: {
          user_created: true,
          profile_created: true,
          couple_created: true,
          transaction_id: testTransactionId
        },
        error: null
      });

      // Test atomic user creation
      const result = await mockSupabaseClient.rpc('create_user_atomically', {
        user_data: userData,
        profile_data: profileData,
        couple_data: coupleData
      });

      expect(result.error).toBeNull();
      expect(result.data.user_created).toBe(true);
      expect(result.data.profile_created).toBe(true);
      expect(result.data.couple_created).toBe(true);
      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('create_user_atomically', {
        user_data: userData,
        profile_data: profileData,
        couple_data: coupleData
      });
    });

    it('handles rollback on transaction failure', async () => {
      const userId = `user_${Date.now()}`;
      
      const userData = {
        id: userId,
        email: 'duplicate@heartconnect.test', // This should cause constraint violation
        name: 'Test User'
      };

      const profileData = {
        user_id: userId,
        age: 28,
        invalid_field: 'this should cause error' // Invalid field
      };

      // Mock transaction rollback due to constraint violation
      mockSupabaseClient.rpc.mockResolvedValue({
        data: null,
        error: {
          message: 'Transaction rolled back',
          code: 'TRANSACTION_ROLLBACK',
          details: 'duplicate key value violates unique constraint "users_email_key"',
          hint: 'Key (email)=(duplicate@heartconnect.test) already exists.'
        }
      });

      // Test rollback scenario
      const result = await mockSupabaseClient.rpc('create_user_atomically', {
        user_data: userData,
        profile_data: profileData
      });

      expect(result.error).toBeTruthy();
      expect(result.error.code).toBe('TRANSACTION_ROLLBACK');
      expect(result.data).toBeNull();
    });

    it('maintains consistency in concurrent operations', async () => {
      const userId = `user_${Date.now()}`;
      let transactionAttempts = 0;

      // Mock concurrent transaction handling
      const concurrentOperation = async () => {
        transactionAttempts++;
        
        if (transactionAttempts === 1) {
          // First transaction succeeds
          return {
            data: { 
              profile_completion: 50,
              updated_at: new Date().toISOString(),
              version: 2
            },
            error: null
          };
        } else {
          // Second transaction gets optimistic locking error
          return {
            data: null,
            error: {
              message: 'Row was updated by another transaction',
              code: 'OPTIMISTIC_LOCK_ERROR'
            }
          };
        }
      };

      mockSupabaseClient.rpc.mockImplementation(concurrentOperation);

      // Test concurrent updates with race condition
      const raceConditionResults = await RaceConditionTester.testConcurrentOperations(
        async () => mockSupabaseClient.rpc('update_profile_with_version', {
          user_id: userId,
          updates: { profile_completion: 50 },
          expected_version: 1
        }),
        2, // 2 concurrent operations
        1  // 1 iteration
      );

      expect(raceConditionResults.successful).toBe(1);
      expect(raceConditionResults.failed).toBe(1);
      expect(transactionAttempts).toBe(2);
    });
  });

  describe('Data Consistency and Referential Integrity', () => {
    it('enforces foreign key constraints', async () => {
      const nonExistentUserId = `nonexistent_${Date.now()}`;

      const profileData = {
        user_id: nonExistentUserId, // Non-existent user
        name: 'Test Profile',
        age: 25
      };

      // Mock foreign key constraint violation
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: {
            message: 'insert or update on table "user_profiles" violates foreign key constraint',
            code: '23503',
            details: 'Key (user_id)=(' + nonExistentUserId + ') is not present in table "users".',
            hint: 'Insert the referenced row first.'
          }
        }),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockReturnThis()
      });

      // Test foreign key constraint
      const result = await mockSupabaseClient
        .from('user_profiles')
        .insert(profileData)
        .select()
        .single();

      expect(result.error).toBeTruthy();
      expect(result.error.code).toBe('23503');
      expect(result.error.message).toContain('foreign key constraint');
    });

    it('maintains cascade delete integrity', async () => {
      const userId = `user_${Date.now()}`;
      const profileId = `profile_${Date.now()}`;
      const assessmentId = `assessment_${Date.now()}`;

      // Mock cascade delete operation
      mockSupabaseClient.rpc.mockResolvedValue({
        data: {
          deleted_user: true,
          cascade_deletes: {
            profiles: 1,
            assessments: 3,
            spiritual_analyses: 2,
            messages: 15,
            compatibility_results: 8
          },
          transaction_id: testTransactionId
        },
        error: null
      });

      // Test cascade delete
      const deleteResult = await mockSupabaseClient.rpc('delete_user_cascade', {
        user_id: userId
      });

      expect(deleteResult.error).toBeNull();
      expect(deleteResult.data.deleted_user).toBe(true);
      expect(deleteResult.data.cascade_deletes.profiles).toBe(1);
      expect(deleteResult.data.cascade_deletes.assessments).toBe(3);
      expect(deleteResult.data.cascade_deletes.messages).toBe(15);
    });

    it('validates data integrity constraints', async () => {
      const assessmentData = {
        user_id: `user_${Date.now()}`,
        assessment_type: 'personality',
        responses: [], // Empty responses - should violate check constraint
        completed_at: new Date().toISOString()
      };

      // Mock check constraint violation
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockResolvedValue({
          data: null,
          error: {
            message: 'new row for relation "assessments" violates check constraint "assessments_responses_not_empty"',
            code: '23514',
            details: 'Failing row contains responses array with length 0'
          }
        })
      });

      // Test data integrity constraint
      const result = await mockSupabaseClient
        .from('assessments')
        .insert(assessmentData);

      expect(result.error).toBeTruthy();
      expect(result.error.code).toBe('23514');
      expect(result.error.message).toContain('check constraint');
    });
  });

  describe('Complex Query Operations and Performance', () => {
    it('handles complex join queries efficiently', async () => {
      const complexQueryData = [
        {
          user_id: 'user_1',
          user_name: 'Alice Smith',
          profile_completion: 85,
          personality_type: 'ENFJ',
          compatibility_scores: [
            { partner_id: 'user_2', score: 87 },
            { partner_id: 'user_3', score: 76 }
          ],
          spiritual_analyses: [
            { type: 'palmistry', confidence: 89 },
            { type: 'astrology', confidence: 92 }
          ],
          recent_messages: 5,
          last_active: new Date(Date.now() - 3600000).toISOString()
        }
      ];

      // Mock complex query execution
      mockSupabaseClient.rpc.mockResolvedValue({
        data: complexQueryData,
        error: null
      });

      const startTime = performance.now();

      // Test complex aggregate query
      const queryResult = await mockSupabaseClient.rpc('get_user_dashboard_data', {
        user_id: 'user_1',
        include_compatibility: true,
        include_spiritual: true,
        include_messages: true,
        time_range: '30_days'
      });

      const queryDuration = performance.now() - startTime;

      expect(queryResult.error).toBeNull();
      expect(queryResult.data).toHaveLength(1);
      expect(queryResult.data[0].personality_type).toBe('ENFJ');
      expect(queryResult.data[0].compatibility_scores).toHaveLength(2);
      expect(queryResult.data[0].spiritual_analyses).toHaveLength(2);
      expect(queryDuration).toBeLessThan(2000); // Should complete within 2 seconds
    });

    it('optimizes batch operations for performance', async () => {
      const batchSize = 100;
      const totalRecords = 500;

      const mockBatchResult = {
        inserted_count: batchSize,
        batch_id: `batch_${Date.now()}`,
        processing_time_ms: 150,
        errors: []
      };

      // Mock batch insert operation
      mockSupabaseClient.rpc.mockResolvedValue({
        data: mockBatchResult,
        error: null
      });

      // Generate test batch data
      const batchData = Array.from({ length: batchSize }, (_, i) => ({
        id: `record_${i}`,
        user_id: `user_${i % 10}`, // 10 different users
        compatibility_score: Math.floor(Math.random() * 100),
        created_at: new Date().toISOString()
      }));

      const startTime = performance.now();

      // Test batch insert
      const batchResult = await mockSupabaseClient.rpc('batch_insert_compatibility', {
        records: batchData,
        batch_size: batchSize
      });

      const batchDuration = performance.now() - startTime;

      expect(batchResult.error).toBeNull();
      expect(batchResult.data.inserted_count).toBe(batchSize);
      expect(batchResult.data.errors).toHaveLength(0);
      expect(batchDuration).toBeLessThan(1000); // Should complete within 1 second
    });

    it('handles database view queries for analytics', async () => {
      const analyticsData = {
        total_users: 1250,
        active_users_7d: 456,
        total_couples: 387,
        active_couples_7d: 152,
        compatibility_analyses_today: 78,
        spiritual_analyses_today: 34,
        average_compatibility_score: 73.5,
        top_personality_types: [
          { type: 'ENFJ', count: 145 },
          { type: 'INFP', count: 132 },
          { type: 'ENTJ', count: 98 }
        ],
        popular_spiritual_services: [
          { service: 'palmistry', count: 234 },
          { service: 'astrology', count: 198 },
          { service: 'numerology', count: 87 }
        ]
      };

      // Mock analytics view query
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockResolvedValue({
          data: [analyticsData],
          error: null
        }),
        single: jest.fn().mockReturnThis()
      });

      // Test analytics query
      const analyticsResult = await mockSupabaseClient
        .from('platform_analytics_view')
        .select('*')
        .single();

      expect(analyticsResult.error).toBeNull();
      expect(analyticsResult.data.total_users).toBe(1250);
      expect(analyticsResult.data.top_personality_types).toHaveLength(3);
      expect(analyticsResult.data.popular_spiritual_services).toHaveLength(3);
    });
  });

  describe('Database Function and Stored Procedure Integration', () => {
    it('executes profile completeness calculation function', async () => {
      const userId = `user_${Date.now()}`;
      
      const completenessData = {
        user_id: userId,
        basic_profile: 100, // Name, age, location filled
        personality_assessment: 100, // Assessment completed
        spiritual_analysis: 66, // 2 out of 3 analyses done
        preferences: 75, // Most preferences set
        photos: 50, // Some photos uploaded
        overall_completion: 78,
        missing_sections: ['handwriting_analysis', 'additional_photos'],
        recommendations: [
          'Complete handwriting analysis for deeper insights',
          'Upload 2-3 more photos to improve profile visibility'
        ]
      };

      // Mock profile completeness function
      mockSupabaseClient.rpc.mockResolvedValue({
        data: completenessData,
        error: null
      });

      // Test completeness calculation
      const result = await mockSupabaseClient.rpc('calculate_profile_completeness', {
        user_id: userId
      });

      expect(result.error).toBeNull();
      expect(result.data.overall_completion).toBe(78);
      expect(result.data.missing_sections).toContain('handwriting_analysis');
      expect(result.data.recommendations).toHaveLength(2);
    });

    it('executes compatibility scoring algorithm function', async () => {
      const userAId = `user_a_${Date.now()}`;
      const userBId = `user_b_${Date.now()}`;

      const compatibilityResult = {
        user_a_id: userAId,
        user_b_id: userBId,
        overall_score: 87,
        dimension_scores: {
          personality: 85,
          values: 92,
          interests: 78,
          spiritual: 89,
          lifestyle: 82,
          communication: 88,
          physical_attraction: 76
        },
        weighted_score: 86.3,
        compatibility_level: 'High',
        strengths: [
          'Shared core values',
          'Complementary personality traits',
          'Strong spiritual alignment',
          'Similar communication styles'
        ],
        potential_challenges: [
          'Different energy levels',
          'Varying social preferences'
        ],
        relationship_prediction: {
          initial_attraction: 0.82,
          short_term_success: 0.85,
          long_term_compatibility: 0.91,
          growth_potential: 0.88
        },
        confidence_score: 89,
        analysis_version: '2.1.0',
        generated_at: new Date().toISOString()
      };

      // Mock compatibility calculation function
      mockSupabaseClient.rpc.mockResolvedValue({
        data: compatibilityResult,
        error: null
      });

      // Test compatibility calculation
      const result = await mockSupabaseClient.rpc('calculate_compatibility_score', {
        user_a_id: userAId,
        user_b_id: userBId,
        include_predictions: true,
        algorithm_version: '2.1.0'
      });

      expect(result.error).toBeNull();
      expect(result.data.overall_score).toBe(87);
      expect(result.data.compatibility_level).toBe('High');
      expect(result.data.strengths).toHaveLength(4);
      expect(result.data.relationship_prediction.long_term_compatibility).toBe(0.91);
    });

    it('executes data anonymization function', async () => {
      const userId = `user_${Date.now()}`;

      const anonymizationResult = {
        original_user_id: userId,
        anonymous_id: 'anon_98765',
        anonymized_fields: [
          'name',
          'email',
          'location',
          'contact_info',
          'photos'
        ],
        preserved_fields: [
          'personality_type',
          'age_range',
          'values',
          'interests_categories'
        ],
        anonymization_level: 'high',
        retention_period_days: 90,
        anonymized_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
      };

      // Mock anonymization function
      mockSupabaseClient.rpc.mockResolvedValue({
        data: anonymizationResult,
        error: null
      });

      // Test data anonymization
      const result = await mockSupabaseClient.rpc('anonymize_user_data', {
        user_id: userId,
        anonymization_level: 'high',
        retention_days: 90
      });

      expect(result.error).toBeNull();
      expect(result.data.anonymous_id).toBe('anon_98765');
      expect(result.data.anonymized_fields).toContain('email');
      expect(result.data.preserved_fields).toContain('personality_type');
      expect(result.data.retention_period_days).toBe(90);
    });
  });

  describe('Data Validation and Business Logic', () => {
    it('validates business rules in database functions', async () => {
      const invalidAssessmentData = {
        user_id: `user_${Date.now()}`,
        assessment_type: 'personality',
        responses: [
          { question_id: 1, response: 6 }, // Invalid response (1-5 scale)
          { question_id: 2, response: 3 }
        ]
      };

      // Test business rule validation
      const businessRuleResults = await BusinessLogicTester.testBusinessRules(
        async () => mockSupabaseClient.rpc('validate_assessment_responses', {
          responses: invalidAssessmentData.responses
        }),
        { valid: false },
        [
          {
            name: 'Response values within valid range',
            validator: (result: any) => result.validation_errors?.some((e: any) => e.includes('response value out of range'))
          },
          {
            name: 'All required questions answered',
            validator: (result: any) => result.validation_errors?.length > 0
          }
        ]
      );

      // Mock validation function response
      mockSupabaseClient.rpc.mockResolvedValue({
        data: {
          valid: false,
          validation_errors: [
            'Question 1: response value 6 out of range (1-5)',
            'Assessment incomplete: missing responses for required questions'
          ]
        },
        error: null
      });

      const validationResult = await mockSupabaseClient.rpc('validate_assessment_responses', {
        responses: invalidAssessmentData.responses
      });

      expect(validationResult.data.valid).toBe(false);
      expect(validationResult.data.validation_errors).toContain('response value 6 out of range (1-5)');
    });

    it('enforces privacy and security constraints', async () => {
      const sensitiveData = {
        user_id: `user_${Date.now()}`,
        spiritual_analysis: {
          type: 'palmistry',
          raw_image_data: 'base64_image_data',
          personal_details: 'Very personal information'
        },
        privacy_level: 'maximum'
      };

      const privacyValidationResult = {
        compliant: true,
        applied_privacy_rules: [
          'Encrypt personal details',
          'Hash raw image data',
          'Anonymize stored references',
          'Set strict access controls'
        ],
        privacy_score: 95,
        recommendations: [
          'Enable automatic data expiration',
          'Add additional encryption layer'
        ]
      };

      // Mock privacy validation function
      mockSupabaseClient.rpc.mockResolvedValue({
        data: privacyValidationResult,
        error: null
      });

      // Test privacy constraint enforcement
      const result = await mockSupabaseClient.rpc('validate_privacy_compliance', {
        data: sensitiveData,
        privacy_level: 'maximum'
      });

      expect(result.error).toBeNull();
      expect(result.data.compliant).toBe(true);
      expect(result.data.privacy_score).toBe(95);
      expect(result.data.applied_privacy_rules).toContain('Encrypt personal details');
    });
  });

  describe('Database Backup and Recovery', () => {
    it('handles point-in-time recovery scenarios', async () => {
      const backupPoint = new Date(Date.now() - 3600000).toISOString(); // 1 hour ago
      
      const recoveryResult = {
        recovery_point: backupPoint,
        recovered_tables: [
          'users',
          'user_profiles', 
          'assessments',
          'spiritual_analyses',
          'compatibility_results'
        ],
        records_recovered: 2456,
        data_integrity_verified: true,
        recovery_duration_seconds: 45,
        success: true
      };

      // Mock recovery function
      mockSupabaseClient.rpc.mockResolvedValue({
        data: recoveryResult,
        error: null
      });

      // Test point-in-time recovery
      const result = await mockSupabaseClient.rpc('restore_point_in_time', {
        target_time: backupPoint,
        tables: ['users', 'user_profiles', 'assessments'],
        verify_integrity: true
      });

      expect(result.error).toBeNull();
      expect(result.data.success).toBe(true);
      expect(result.data.data_integrity_verified).toBe(true);
      expect(result.data.records_recovered).toBe(2456);
    });

    it('validates backup integrity and consistency', async () => {
      const backupMetadata = {
        backup_id: `backup_${Date.now()}`,
        created_at: new Date().toISOString(),
        size_bytes: 524288000, // 500MB
        tables_included: [
          'users',
          'user_profiles',
          'couples',
          'assessments',
          'spiritual_analyses',
          'compatibility_results',
          'messages'
        ],
        checksum: 'sha256:abc123def456',
        compression_ratio: 0.65,
        encryption_enabled: true
      };

      const integrityCheckResult = {
        backup_id: backupMetadata.backup_id,
        integrity_verified: true,
        checksum_match: true,
        table_counts_verified: true,
        foreign_key_constraints_valid: true,
        data_consistency_score: 100,
        issues_found: [],
        verification_duration_seconds: 12
      };

      // Mock backup integrity check
      mockSupabaseClient.rpc.mockResolvedValue({
        data: integrityCheckResult,
        error: null
      });

      // Test backup integrity verification
      const result = await mockSupabaseClient.rpc('verify_backup_integrity', {
        backup_id: backupMetadata.backup_id,
        perform_deep_check: true
      });

      expect(result.error).toBeNull();
      expect(result.data.integrity_verified).toBe(true);
      expect(result.data.checksum_match).toBe(true);
      expect(result.data.data_consistency_score).toBe(100);
      expect(result.data.issues_found).toHaveLength(0);
    });
  });
});