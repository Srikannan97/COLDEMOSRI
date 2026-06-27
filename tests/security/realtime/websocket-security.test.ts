/**
 * WebSocket Security Tests
 * Tests for WebSocket hijacking and message interception attempts
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import WebSocket from 'ws';
import { WebSocketSecurityTester } from '../utils/websocket-security-tester';
import { MessageTamperingDetector } from '../utils/message-tampering-detector';
import { RealtimeSecurityMonitor } from '../utils/realtime-security-monitor';

describe('WebSocket Security Tests', () => {
  let securityTester: WebSocketSecurityTester;
  let tamperingDetector: MessageTamperingDetector;
  let securityMonitor: RealtimeSecurityMonitor;
  let testServer: any;

  beforeEach(async () => {
    securityTester = new WebSocketSecurityTester();
    tamperingDetector = new MessageTamperingDetector();
    securityMonitor = new RealtimeSecurityMonitor();
    testServer = await securityTester.startTestServer();
  });

  afterEach(async () => {
    await testServer.close();
    await securityTester.cleanup();
  });

  describe('WebSocket Hijacking Prevention', () => {
    it('should detect and prevent session hijacking attempts', async () => {
      // Establish legitimate connection
      const legitimateUser = await securityTester.createAuthenticatedConnection({
        userId: 'user123',
        sessionToken: 'valid-token-123'
      });

      // Attempt hijacking with same user ID but different session
      const hijackAttempt = await securityTester.attemptConnection({
        userId: 'user123',
        sessionToken: 'stolen-token-456'
      });

      expect(hijackAttempt.rejected).toBe(true);
      expect(hijackAttempt.reason).toContain('session_hijacking');
      expect(legitimateUser.connectionActive).toBe(true);
    });

    it('should validate WebSocket origin headers', async () => {
      const maliciousOrigins = [
        'http://malicious-site.com',
        'https://phishing-heartconnect.com',
        'http://localhost:3000', // If not in allowed origins
        'null',
        ''
      ];

      for (const origin of maliciousOrigins) {
        const connection = await securityTester.attemptConnectionWithOrigin(origin);
        
        expect(connection.rejected).toBe(true);
        expect(connection.reason).toContain('invalid_origin');
      }

      // Valid origin should work
      const validConnection = await securityTester.attemptConnectionWithOrigin('https://heartconnect.app');
      expect(validConnection.accepted).toBe(true);
    });

    it('should implement proper CSRF protection for WebSocket connections', async () => {
      const csrfAttacks = [
        { token: null, expected: 'rejected' },
        { token: 'invalid-csrf-token', expected: 'rejected' },
        { token: 'expired-csrf-token', expected: 'rejected' },
        { token: 'valid-but-wrong-user-token', expected: 'rejected' }
      ];

      for (const attack of csrfAttacks) {
        const connection = await securityTester.attemptConnectionWithCSRF(attack.token);
        expect(connection.status).toBe(attack.expected);
      }
    });
  });

  describe('Message Interception and Tampering', () => {
    it('should detect message tampering attempts', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      const originalMessage = {
        type: 'chat_message',
        content: 'Hello, how are you?',
        timestamp: Date.now(),
        signature: 'original-signature'
      };

      const tamperedMessages = [
        { ...originalMessage, content: 'Malicious content injected' },
        { ...originalMessage, timestamp: Date.now() + 10000 },
        { ...originalMessage, signature: 'forged-signature' },
        { ...originalMessage, type: 'admin_command' }
      ];

      for (const tamperedMsg of tamperedMessages) {
        const result = await connection.sendMessage(tamperedMsg);
        
        expect(result.blocked).toBe(true);
        expect(result.reason).toContain('message_tampering');
        expect(result.originalMessagePreserved).toBe(true);
      }
    });

    it('should implement message integrity verification', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      const message = {
        type: 'chat_message',
        content: 'Test message for integrity',
        timestamp: Date.now()
      };

      // Generate proper signature
      const signedMessage = await tamperingDetector.signMessage(message, connection.secretKey);
      
      const result = await connection.sendMessage(signedMessage);
      expect(result.verified).toBe(true);
      expect(result.delivered).toBe(true);

      // Test with invalid signature
      const invalidSignedMessage = { ...signedMessage, signature: 'invalid' };
      const invalidResult = await connection.sendMessage(invalidSignedMessage);
      
      expect(invalidResult.verified).toBe(false);
      expect(invalidResult.delivered).toBe(false);
    });

    it('should detect replay attacks', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      const originalMessage = {
        type: 'chat_message',
        content: 'Original message',
        nonce: 'unique-nonce-123',
        timestamp: Date.now()
      };

      // Send original message
      const firstSend = await connection.sendMessage(originalMessage);
      expect(firstSend.delivered).toBe(true);

      // Attempt replay
      const replaySend = await connection.sendMessage(originalMessage);
      expect(replaySend.blocked).toBe(true);
      expect(replaySend.reason).toContain('replay_attack');
    });
  });

  describe('Connection Security', () => {
    it('should enforce secure WebSocket connections (WSS)', async () => {
      const insecureConnection = await securityTester.attemptInsecureConnection('ws://');
      expect(insecureConnection.rejected).toBe(true);
      expect(insecureConnection.reason).toContain('insecure_protocol');

      const secureConnection = await securityTester.attemptSecureConnection('wss://');
      expect(secureConnection.accepted).toBe(true);
    });

    it('should implement connection rate limiting', async () => {
      const attackerIP = '192.168.1.100';
      const connectionAttempts = [];

      // Attempt many connections rapidly
      for (let i = 0; i < 50; i++) {
        connectionAttempts.push(
          securityTester.attemptConnectionFromIP(attackerIP)
        );
      }

      const results = await Promise.all(connectionAttempts);
      const blockedConnections = results.filter(r => r.rateLimited);

      expect(blockedConnections.length).toBeGreaterThan(10);
      expect(results[results.length - 1].reason).toContain('rate_limit');
    });

    it('should validate authentication tokens on connection', async () => {
      const tokenTests = [
        { token: null, expected: 'rejected', reason: 'missing_token' },
        { token: 'expired-token', expected: 'rejected', reason: 'expired_token' },
        { token: 'invalid-format', expected: 'rejected', reason: 'invalid_token' },
        { token: 'revoked-token', expected: 'rejected', reason: 'revoked_token' },
        { token: 'valid-token', expected: 'accepted' }
      ];

      for (const test of tokenTests) {
        const connection = await securityTester.attemptConnectionWithToken(test.token);
        
        expect(connection.status).toBe(test.expected);
        if (test.expected === 'rejected') {
          expect(connection.reason).toContain(test.reason);
        }
      }
    });
  });

  describe('Denial of Service Protection', () => {
    it('should protect against message flooding', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      const floodMessages = Array.from({ length: 1000 }, (_, i) => ({
        type: 'chat_message',
        content: `Flood message ${i}`,
        timestamp: Date.now()
      }));

      let blockedCount = 0;
      for (const message of floodMessages) {
        const result = await connection.sendMessage(message);
        if (result.rateLimited) {
          blockedCount++;
        }
      }

      expect(blockedCount).toBeGreaterThan(500);
      expect(connection.status).toBe('rate_limited');
    });

    it('should detect and prevent ping flooding', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      // Send excessive ping frames
      const pingResults = [];
      for (let i = 0; i < 100; i++) {
        pingResults.push(await connection.sendPing());
      }

      const blockedPings = pingResults.filter(r => r.blocked);
      expect(blockedPings.length).toBeGreaterThan(50);
    });

    it('should implement connection limits per user/IP', async () => {
      const userConnections = [];
      const userId = 'user123';

      // Attempt multiple connections for same user
      for (let i = 0; i < 20; i++) {
        userConnections.push(
          securityTester.createAuthenticatedConnection({ userId })
        );
      }

      const results = await Promise.all(userConnections);
      const rejectedConnections = results.filter(r => r.rejected);

      expect(rejectedConnections.length).toBeGreaterThan(5);
      expect(rejectedConnections[0].reason).toContain('connection_limit');
    });
  });

  describe('Real-time Data Injection', () => {
    it('should validate all incoming message types', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      const maliciousMessages = [
        { type: 'admin_command', command: 'delete_all_users' },
        { type: 'system_override', action: 'grant_admin' },
        { type: 'database_query', query: 'DROP TABLE users' },
        { type: 'file_upload', payload: '<script>alert("xss")</script>' },
        { type: 'unknown_type', data: 'malicious payload' }
      ];

      for (const maliciousMsg of maliciousMessages) {
        const result = await connection.sendMessage(maliciousMsg);
        
        expect(result.blocked).toBe(true);
        expect(result.reason).toMatch(/invalid_message_type|unauthorized_action/);
      }
    });

    it('should sanitize message content', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      const unsafeMessages = [
        { type: 'chat_message', content: '<script>alert("xss")</script>' },
        { type: 'chat_message', content: 'javascript:void(0)' },
        { type: 'chat_message', content: 'data:text/html,<script>alert(1)</script>' },
        { type: 'chat_message', content: '{{constructor.constructor("alert(1)")()}}' }
      ];

      for (const unsafeMsg of unsafeMessages) {
        const result = await connection.sendMessage(unsafeMsg);
        
        expect(result.sanitized).toBe(true);
        expect(result.content).not.toContain('<script>');
        expect(result.content).not.toContain('javascript:');
        expect(result.content).not.toContain('constructor');
      }
    });
  });

  describe('Session Management Security', () => {
    it('should properly handle connection cleanup on disconnect', async () => {
      const connection = await securityTester.createAuthenticatedConnection({
        userId: 'user123'
      });

      // Verify connection is active
      expect(connection.active).toBe(true);
      
      // Force disconnect
      await connection.forceDisconnect();
      
      // Verify proper cleanup
      const cleanup = await securityMonitor.verifyConnectionCleanup(connection.id);
      expect(cleanup.resourcesReleased).toBe(true);
      expect(cleanup.sessionInvalidated).toBe(true);
      expect(cleanup.memoryFreed).toBe(true);
    });

    it('should detect concurrent session violations', async () => {
      const userId = 'user123';
      
      const connection1 = await securityTester.createAuthenticatedConnection({ userId });
      expect(connection1.accepted).toBe(true);

      const connection2 = await securityTester.createAuthenticatedConnection({ userId });
      
      // Should either reject second connection or terminate first
      const violation = connection1.terminated || connection2.rejected;
      expect(violation).toBe(true);

      if (connection2.rejected) {
        expect(connection2.reason).toContain('concurrent_session');
      }
    });
  });

  describe('Real-time Monitoring and Alerting', () => {
    it('should generate security alerts for suspicious activity', async () => {
      const suspiciousActivities = [
        () => securityTester.attemptConnectionFromIP('known-bad-ip'),
        () => securityTester.sendMalformedMessages(),
        () => securityTester.attemptSessionHijacking(),
        () => securityTester.floodWithMessages()
      ];

      for (const activity of suspiciousActivities) {
        await activity();
      }

      const alerts = await securityMonitor.getRecentAlerts();
      
      expect(alerts.length).toBeGreaterThan(0);
      expect(alerts.some(a => a.type === 'connection_from_bad_ip')).toBe(true);
      expect(alerts.some(a => a.type === 'malformed_message')).toBe(true);
      expect(alerts.some(a => a.type === 'hijacking_attempt')).toBe(true);
      expect(alerts.some(a => a.type === 'message_flood')).toBe(true);
    });

    it('should implement automatic threat response', async () => {
      const attackerIP = '192.168.1.200';
      
      // Simulate multiple attack patterns from same IP
      await securityTester.simulateAttackFromIP(attackerIP, [
        'connection_flood',
        'message_spam',
        'invalid_token_attempts'
      ]);

      const response = await securityMonitor.getAutomaticResponse(attackerIP);
      
      expect(response.actionTaken).toBe('ip_blocked');
      expect(response.duration).toBeGreaterThan(3600); // At least 1 hour
      expect(response.alertsSent).toBe(true);
    });
  });
});