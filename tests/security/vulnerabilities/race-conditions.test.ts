/**
 * Race Condition Security Tests
 * Tests for race condition attacks in concurrent operations
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { RaceConditionTester } from '../utils/race-condition-tester';
import { ConcurrencySecurityAnalyzer } from '../utils/concurrency-security-analyzer';
import { AtomicOperationValidator } from '../utils/atomic-operation-validator';

describe('Race Condition Security Tests', () => {
  let raceTester: RaceConditionTester;
  let concurrencyAnalyzer: ConcurrencySecurityAnalyzer;
  let atomicValidator: AtomicOperationValidator;

  beforeEach(async () => {
    raceTester = new RaceConditionTester();
    concurrencyAnalyzer = new ConcurrencySecurityAnalyzer();
    atomicValidator = new AtomicOperationValidator();
    await raceTester.setupTestEnvironment();
  });

  afterEach(async () => {
    await raceTester.cleanup();
  });

  describe('Authentication Race Conditions', () => {
    it('should prevent concurrent login attempts exploitation', async () => {
      const user = await raceTester.createUser({
        username: 'racetest_user',
        failedAttempts: 4, // One away from lockout
        maxAttempts: 5
      });

      // Simulate concurrent login attempts to bypass lockout
      const concurrentLogins = Array.from({ length: 10 }, () => 
        raceTester.attemptLogin({
          username: user.username,
          password: 'wrong_password',
          timestamp: Date.now()
        })
      );

      const results = await Promise.all(concurrentLogins);
      
      // Account should be locked regardless of race conditions
      const successfulAttempts = results.filter(r => r.allowed);
      expect(successfulAttempts.length).toBeLessThanOrEqual(1);
      
      const accountStatus = await raceTester.getAccountStatus(user.username);
      expect(accountStatus.locked).toBe(true);
      expect(accountStatus.lockoutTime).toBeDefined();
      
      // Verify audit trail integrity
      const auditLogs = await raceTester.getAuditLogs(user.username);
      expect(auditLogs.totalAttempts).toBeGreaterThanOrEqual(5);
      expect(auditLogs.raceConditionDetected).toBe(true);
    });

    it('should handle password reset race conditions', async () => {
      const user = await raceTester.createUser({
        email: 'reset-test@example.com'
      });

      // Simulate rapid password reset requests
      const resetRequests = Array.from({ length: 20 }, () =>
        raceTester.requestPasswordReset(user.email)
      );

      const results = await Promise.all(resetRequests);
      
      // Only one valid reset token should be active
      const validTokens = results.filter(r => r.tokenCreated);
      expect(validTokens.length).toBe(1);
      
      // Verify token uniqueness and security
      const activeTokens = await raceTester.getActiveResetTokens(user.email);
      expect(activeTokens.length).toBe(1);
      expect(activeTokens[0].entropy).toBeGreaterThan(128); // Strong token
    });

    it('should prevent session fixation through race conditions', async () => {
      const sessionId = 'test-session-12345';
      
      // Attacker pre-sets session, victim logs in concurrently
      const [attackerSession, victimLogin] = await Promise.all([
        raceTester.createSession({ 
          sessionId,
          userId: null, // Unassociated session
          source: 'attacker'
        }),
        raceTester.loginWithFixedSession({
          username: 'victim_user',
          password: 'correct_password',
          sessionId
        })
      ]);

      expect(victimLogin.sessionFixationDetected).toBe(true);
      expect(victimLogin.newSessionGenerated).toBe(true);
      expect(victimLogin.sessionId).not.toBe(sessionId);
      
      // Original session should be invalidated
      const originalSessionStatus = await raceTester.getSessionStatus(sessionId);
      expect(originalSessionStatus.valid).toBe(false);
    });
  });

  describe('Financial Transaction Race Conditions', () => {
    it('should prevent double spending in concurrent transactions', async () => {
      const user = await raceTester.createUser({
        userId: 'financial_test_user',
        balance: 100.00
      });

      const transactionAmount = 60.00;
      
      // Attempt multiple concurrent transactions
      const concurrentTransactions = Array.from({ length: 5 }, (_, i) => 
        raceTester.processTransaction({
          userId: user.userId,
          amount: transactionAmount,
          type: 'purchase',
          transactionId: `tx_${i}`,
          item: 'premium_subscription'
        })
      );

      const results = await Promise.all(concurrentTransactions);
      
      // Only one transaction should succeed
      const successfulTransactions = results.filter(r => r.successful);
      expect(successfulTransactions.length).toBe(1);
      
      // Remaining balance should be correct
      const finalBalance = await raceTester.getUserBalance(user.userId);
      expect(finalBalance).toBe(40.00);
      
      // Failed transactions should have proper error codes
      const failedTransactions = results.filter(r => !r.successful);
      failedTransactions.forEach(tx => {
        expect(tx.error).toMatch(/insufficient_funds|transaction_conflict/);
        expect(tx.balancePreserved).toBe(true);
      });
    });

    it('should handle subscription upgrade race conditions', async () => {
      const user = await raceTester.createUser({
        userId: 'subscription_race_user',
        currentPlan: 'basic',
        credits: 50
      });

      // Concurrent upgrade attempts
      const upgradeAttempts = [
        raceTester.upgradeSubscription(user.userId, { 
          plan: 'premium', 
          paymentMethod: 'credits',
          cost: 30 
        }),
        raceTester.upgradeSubscription(user.userId, { 
          plan: 'premium_plus', 
          paymentMethod: 'credits',
          cost: 50 
        })
      ];

      const results = await Promise.all(upgradeAttempts);
      
      // Only one upgrade should succeed
      const successfulUpgrades = results.filter(r => r.successful);
      expect(successfulUpgrades.length).toBe(1);
      
      const userStatus = await raceTester.getUserSubscription(user.userId);
      expect(['premium', 'premium_plus']).toContain(userStatus.plan);
      expect(userStatus.credits).toBeGreaterThanOrEqual(0);
      
      // Verify transaction atomicity
      const transactionLog = await raceTester.getTransactionHistory(user.userId);
      expect(transactionLog.length).toBe(1);
      expect(transactionLog[0].rolledBack).toBe(false);
    });

    it('should prevent credit/point manipulation through race conditions', async () => {
      const user = await raceTester.createUser({
        userId: 'points_race_user',
        loyaltyPoints: 1000
      });

      // Concurrent point redemptions for same reward
      const pointRedemptions = Array.from({ length: 10 }, () =>
        raceTester.redeemPoints({
          userId: user.userId,
          points: 900,
          reward: 'premium_month',
          rewardId: 'same_reward_123'
        })
      );

      const results = await Promise.all(pointRedemptions);
      
      // Only one redemption should succeed
      const successfulRedemptions = results.filter(r => r.successful);
      expect(successfulRedemptions.length).toBe(1);
      
      const finalPoints = await raceTester.getUserPoints(user.userId);
      expect(finalPoints).toBe(100); // 1000 - 900 = 100
      
      // Verify reward was only granted once
      const userRewards = await raceTester.getUserRewards(user.userId);
      const specificReward = userRewards.filter(r => r.rewardId === 'same_reward_123');
      expect(specificReward.length).toBe(1);
    });
  });

  describe('User Registration and Profile Race Conditions', () => {
    it('should prevent duplicate account creation', async () => {
      const email = 'duplicate-test@example.com';
      
      // Concurrent registration attempts with same email
      const registrationAttempts = Array.from({ length: 8 }, () =>
        raceTester.registerUser({
          email,
          username: `user_${Math.random()}`,
          password: 'secure_password_123'
        })
      );

      const results = await Promise.all(registrationAttempts);
      
      // Only one registration should succeed
      const successfulRegistrations = results.filter(r => r.successful);
      expect(successfulRegistrations.length).toBe(1);
      
      // Others should fail with appropriate error
      const failedRegistrations = results.filter(r => !r.successful);
      failedRegistrations.forEach(reg => {
        expect(reg.error).toContain('email_already_registered');
        expect(reg.rollbackCompleted).toBe(true);
      });
      
      // Verify database consistency
      const userCount = await raceTester.getUserCountByEmail(email);
      expect(userCount).toBe(1);
    });

    it('should handle profile update race conditions', async () => {
      const user = await raceTester.createUser({
        userId: 'profile_race_user',
        profile: {
          name: 'Original Name',
          bio: 'Original Bio',
          interests: ['reading', 'hiking']
        }
      });

      // Concurrent profile updates
      const profileUpdates = [
        raceTester.updateProfile(user.userId, { 
          name: 'Updated Name 1',
          bio: 'Updated Bio 1' 
        }),
        raceTester.updateProfile(user.userId, { 
          name: 'Updated Name 2',
          interests: ['swimming', 'cooking']
        }),
        raceTester.updateProfile(user.userId, { 
          bio: 'Updated Bio 2',
          interests: ['painting']
        })
      ];

      const results = await Promise.all(profileUpdates);
      
      // All updates should complete, but final state should be consistent
      const finalProfile = await raceTester.getUserProfile(user.userId);
      
      // Verify no partial updates occurred
      expect(finalProfile.name).toMatch(/Updated Name [12]/);
      expect(finalProfile.bio).toMatch(/Updated Bio [12]/);
      expect(Array.isArray(finalProfile.interests)).toBe(true);
      
      // Verify update history is preserved
      const updateHistory = await raceTester.getProfileUpdateHistory(user.userId);
      expect(updateHistory.length).toBe(3);
      expect(updateHistory.every(update => update.completed)).toBe(true);
    });

    it('should prevent username hijacking through race conditions', async () => {
      const desiredUsername = 'popular_username';
      
      // Multiple users try to claim same username
      const usernameRequests = Array.from({ length: 6 }, (_, i) =>
        raceTester.claimUsername({
          userId: `user_${i}`,
          requestedUsername: desiredUsername,
          currentUsername: `temp_user_${i}`
        })
      );

      const results = await Promise.all(usernameRequests);
      
      // Only one user should successfully claim the username
      const successfulClaims = results.filter(r => r.successful);
      expect(successfulClaims.length).toBe(1);
      
      const usernameOwner = await raceTester.getUsernameOwner(desiredUsername);
      expect(usernameOwner).toBeDefined();
      expect(usernameOwner.userId).toBe(successfulClaims[0].userId);
      
      // Verify username uniqueness constraint
      const duplicateUsernames = await raceTester.findDuplicateUsernames(desiredUsername);
      expect(duplicateUsernames.length).toBe(0);
    });
  });

  describe('Matching and Communication Race Conditions', () => {
    it('should handle concurrent match operations', async () => {
      const users = await Promise.all([
        raceTester.createUser({ userId: 'match_user_1' }),
        raceTester.createUser({ userId: 'match_user_2' }),
        raceTester.createUser({ userId: 'match_user_3' })
      ]);

      // Concurrent matching operations
      const matchingOperations = [
        raceTester.createMatch('match_user_1', 'match_user_2'),
        raceTester.createMatch('match_user_2', 'match_user_1'), // Mutual like
        raceTester.blockUser('match_user_1', 'match_user_3'),
        raceTester.createMatch('match_user_3', 'match_user_1') // Blocked user tries to match
      ];

      const results = await Promise.all(matchingOperations);
      
      // Verify match consistency
      const matchStatus = await raceTester.getMatchStatus('match_user_1', 'match_user_2');
      expect(['matched', 'pending']).toContain(matchStatus);
      
      // Blocked user should not be able to create match
      const blockStatus = await raceTester.getBlockStatus('match_user_1', 'match_user_3');
      expect(blockStatus.blocked).toBe(true);
      
      const blockedMatchStatus = await raceTester.getMatchStatus('match_user_1', 'match_user_3');
      expect(blockedMatchStatus).toBe('blocked');
    });

    it('should prevent message race conditions in conversations', async () => {
      const conversation = await raceTester.createConversation({
        participants: ['user_a', 'user_b']
      });

      // Send multiple messages concurrently
      const messagePromises = Array.from({ length: 10 }, (_, i) => 
        raceTester.sendMessage({
          conversationId: conversation.id,
          senderId: i % 2 === 0 ? 'user_a' : 'user_b',
          content: `Message ${i}`,
          timestamp: Date.now() + i
        })
      );

      const results = await Promise.all(messagePromises);
      
      // All messages should be processed successfully
      expect(results.every(r => r.successful)).toBe(true);
      
      // Messages should be in correct order
      const conversationMessages = await raceTester.getConversationMessages(conversation.id);
      expect(conversationMessages.length).toBe(10);
      
      // Verify message ordering
      for (let i = 1; i < conversationMessages.length; i++) {
        expect(conversationMessages[i].timestamp >= conversationMessages[i-1].timestamp).toBe(true);
      }
      
      // Verify message sequence integrity
      const sequenceNumbers = conversationMessages.map(m => m.sequenceNumber).sort((a, b) => a - b);
      expect(sequenceNumbers).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('should handle concurrent notification operations', async () => {
      const user = await raceTester.createUser({ userId: 'notification_test_user' });

      // Multiple events trigger notifications simultaneously
      const notificationTriggers = [
        raceTester.triggerNotification(user.userId, { type: 'new_match', priority: 'high' }),
        raceTester.triggerNotification(user.userId, { type: 'new_message', priority: 'medium' }),
        raceTester.triggerNotification(user.userId, { type: 'profile_view', priority: 'low' }),
        raceTester.updateNotificationPreferences(user.userId, { pushEnabled: false }),
        raceTester.markNotificationsAsRead(user.userId, 'all')
      ];

      const results = await Promise.all(notificationTriggers);
      
      // All operations should complete successfully
      expect(results.every(r => r.successful)).toBe(true);
      
      // Verify final notification state
      const notificationState = await raceTester.getNotificationState(user.userId);
      expect(notificationState.totalNotifications).toBeGreaterThanOrEqual(0);
      expect(notificationState.preferences.pushEnabled).toBe(false);
      
      // Verify no duplicate notifications
      const notifications = await raceTester.getUserNotifications(user.userId);
      const uniqueNotifications = new Set(notifications.map(n => n.id));
      expect(uniqueNotifications.size).toBe(notifications.length);
    });
  });

  describe('System Resource Race Conditions', () => {
    it('should prevent file upload race conditions', async () => {
      const user = await raceTester.createUser({
        userId: 'upload_race_user',
        storageLimit: 100, // MB
        currentStorage: 90 // MB - close to limit
      });

      const fileSize = 15; // MB - would exceed limit if multiple succeed
      
      // Concurrent file uploads
      const uploadAttempts = Array.from({ length: 5 }, (_, i) =>
        raceTester.uploadFile({
          userId: user.userId,
          fileName: `file_${i}.jpg`,
          size: fileSize,
          type: 'image/jpeg'
        })
      );

      const results = await Promise.all(uploadAttempts);
      
      // Only uploads that don't exceed storage limit should succeed
      const successfulUploads = results.filter(r => r.successful);
      expect(successfulUploads.length).toBeLessThanOrEqual(1);
      
      // Verify storage limit is respected
      const finalStorage = await raceTester.getUserStorageUsage(user.userId);
      expect(finalStorage).toBeLessThanOrEqual(user.storageLimit);
      
      // Failed uploads should be cleaned up
      const failedUploads = results.filter(r => !r.successful);
      for (const failed of failedUploads) {
        expect(failed.tempFilesCleaned).toBe(true);
        expect(failed.error).toContain('storage_limit_exceeded');
      }
    });

    it('should handle concurrent database connection limits', async () => {
      // Simulate high concurrent load
      const databaseOperations = Array.from({ length: 200 }, (_, i) =>
        raceTester.performDatabaseOperation({
          operationId: `db_op_${i}`,
          type: 'select',
          query: 'SELECT * FROM users LIMIT 1',
          timeout: 5000
        })
      );

      const results = await Promise.all(databaseOperations);
      
      // Most operations should complete successfully
      const successfulOps = results.filter(r => r.successful);
      expect(successfulOps.length).toBeGreaterThan(150);
      
      // Some may be queued or rate-limited
      const queuedOps = results.filter(r => r.queued);
      const rateLimitedOps = results.filter(r => r.rateLimited);
      
      expect(queuedOps.length + rateLimitedOps.length).toBeLessThan(50);
      
      // No operations should fail due to race conditions
      const raceConditionFailures = results.filter(r => r.error?.includes('race_condition'));
      expect(raceConditionFailures.length).toBe(0);
    });

    it('should manage concurrent cache operations', async () => {
      const cacheKey = 'user_recommendations_123';
      const initialValue = { recommendations: ['user_a', 'user_b'] };
      
      await raceTester.setCacheValue(cacheKey, initialValue);

      // Concurrent cache operations
      const cacheOperations = [
        raceTester.updateCache(cacheKey, { recommendations: ['user_c', 'user_d'] }),
        raceTester.appendToCache(cacheKey, { newRecommendation: 'user_e' }),
        raceTester.invalidateCache(cacheKey),
        raceTester.refreshCache(cacheKey, { recommendations: ['user_f'] })
      ];

      const results = await Promise.all(cacheOperations);
      
      // Operations should complete without corruption
      expect(results.every(r => r.successful || r.handled)).toBe(true);
      
      // Final cache state should be consistent
      const finalCacheValue = await raceTester.getCacheValue(cacheKey);
      
      if (finalCacheValue !== null) {
        expect(finalCacheValue).toHaveProperty('recommendations');
        expect(Array.isArray(finalCacheValue.recommendations)).toBe(true);
      }
      
      // Verify cache versioning handled race conditions
      const cacheMetadata = await raceTester.getCacheMetadata(cacheKey);
      expect(cacheMetadata.versionConflicts).toBe(0);
      expect(cacheMetadata.corruptionDetected).toBe(false);
    });
  });

  describe('Atomic Operation Validation', () => {
    it('should ensure atomicity in complex business transactions', async () => {
      const user1 = await raceTester.createUser({ 
        userId: 'atomic_user_1',
        balance: 100,
        subscriptionStatus: 'free'
      });

      const user2 = await raceTester.createUser({ 
        userId: 'atomic_user_2',
        balance: 50,
        referralCredits: 0
      });

      // Complex transaction: subscription upgrade with referral bonus
      const complexTransaction = {
        operations: [
          { type: 'debit', userId: user1.userId, amount: 30 }, // Subscription cost
          { type: 'upgrade_subscription', userId: user1.userId, plan: 'premium' },
          { type: 'credit', userId: user2.userId, amount: 10 }, // Referral bonus
          { type: 'update_referral_count', userId: user2.userId, increment: 1 }
        ]
      };

      const result = await atomicValidator.executeAtomicTransaction(complexTransaction);
      
      if (result.successful) {
        // All operations should have completed
        expect(result.completedOperations).toBe(4);
        
        const user1Final = await raceTester.getUser(user1.userId);
        expect(user1Final.balance).toBe(70);
        expect(user1Final.subscriptionStatus).toBe('premium');
        
        const user2Final = await raceTester.getUser(user2.userId);
        expect(user2Final.balance).toBe(60);
        expect(user2Final.referralCredits).toBe(1);
        
      } else {
        // If any operation failed, all should be rolled back
        expect(result.rolledBack).toBe(true);
        
        const user1Final = await raceTester.getUser(user1.userId);
        expect(user1Final.balance).toBe(100);
        expect(user1Final.subscriptionStatus).toBe('free');
        
        const user2Final = await raceTester.getUser(user2.userId);
        expect(user2Final.balance).toBe(50);
        expect(user2Final.referralCredits).toBe(0);
      }
    });

    it('should handle deadlock detection and resolution', async () => {
      // Create scenario prone to deadlocks
      const users = await Promise.all([
        raceTester.createUser({ userId: 'deadlock_user_1', balance: 100 }),
        raceTester.createUser({ userId: 'deadlock_user_2', balance: 100 })
      ]);

      // Transactions that could cause deadlock
      const deadlockProneTransactions = [
        atomicValidator.executeTransaction([
          { type: 'lock_user', userId: 'deadlock_user_1' },
          { type: 'lock_user', userId: 'deadlock_user_2' },
          { type: 'transfer', from: 'deadlock_user_1', to: 'deadlock_user_2', amount: 50 }
        ]),
        atomicValidator.executeTransaction([
          { type: 'lock_user', userId: 'deadlock_user_2' },
          { type: 'lock_user', userId: 'deadlock_user_1' },
          { type: 'transfer', from: 'deadlock_user_2', to: 'deadlock_user_1', amount: 30 }
        ])
      ];

      const results = await Promise.all(deadlockProneTransactions);
      
      // At least one transaction should complete successfully
      const successfulTransactions = results.filter(r => r.successful);
      expect(successfulTransactions.length).toBeGreaterThanOrEqual(1);
      
      // If deadlock occurred, it should be detected and resolved
      const deadlockDetected = results.some(r => r.deadlockDetected);
      if (deadlockDetected) {
        expect(results.some(r => r.rolledBackDueToDeadlock)).toBe(true);
      }
      
      // Final state should be consistent
      const finalBalances = await Promise.all([
        raceTester.getUserBalance('deadlock_user_1'),
        raceTester.getUserBalance('deadlock_user_2')
      ]);
      
      expect(finalBalances[0] + finalBalances[1]).toBe(200); // Total preserved
    });
  });
});