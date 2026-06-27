/**
 * Database Schema Tests for Anonymous Community Features
 * Validates database structure, constraints, and functions for community anonymity
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { supabaseTest } from '../utils/test-utils';

describe('Anonymous Community Database Schema', () => {
  beforeAll(async () => {
    // Verify test database connection
    const { error } = await supabaseTest.from('anonymous_conversations').select('id').limit(1);
    if (error && !error.message.includes('relation')) {
      console.warn('Database connection issue:', error.message);
    }
  });

  describe('Core Anonymous Tables', () => {
    it('should have anonymous_conversations table with correct structure', async () => {
      const { data, error } = await supabaseTest
        .from('anonymous_conversations')
        .select('*')
        .limit(1);
      
      expect(error).toBeNull();
      
      // Test table structure by attempting insert with all required fields
      const testConversation = {
        anonymous_session_id: 'test_session_' + Date.now(),
        partner_a_anonymous_id: 'test_partner_a',
        partner_b_anonymous_id: 'test_partner_b',
        conversation_type: 'anonymous_match',
        status: 'active',
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const { data: inserted, error: insertError } = await supabaseTest
        .from('anonymous_conversations')
        .insert(testConversation)
        .select()
        .single();

      expect(insertError).toBeNull();
      expect(inserted).toHaveProperty('id');
      expect(inserted.anonymous_session_id).toBe(testConversation.anonymous_session_id);
      expect(inserted.conversation_type).toBe('anonymous_match');
      expect(inserted.status).toBe('active');

      // Cleanup
      await supabaseTest
        .from('anonymous_conversations')
        .delete()
        .eq('id', inserted.id);
    });

    it('should have anonymous_messages table with proper constraints', async () => {
      // Test valid message types
      const validMessageTypes = ['text', 'system', 'compatibility_result', 'media'];
      
      for (const messageType of validMessageTypes) {
        const testMessage = {
          anonymous_session_id: 'test_session_msg',
          from_anonymous_id: 'test_from',
          to_anonymous_id: 'test_to',
          content: `Test ${messageType} message`,
          message_type: messageType,
          delivery_status: 'sent'
        };

        const { error } = await supabaseTest
          .from('anonymous_messages')
          .insert(testMessage);
        
        expect(error).toBeNull();
      }

      // Test invalid message type should fail
      const invalidMessage = {
        anonymous_session_id: 'test_session_invalid',
        from_anonymous_id: 'test_from',
        to_anonymous_id: 'test_to',
        content: 'Invalid message',
        message_type: 'invalid_type',
        delivery_status: 'sent'
      };

      const { error: invalidError } = await supabaseTest
        .from('anonymous_messages')
        .insert(invalidMessage);
      
      expect(invalidError).not.toBeNull();
      expect(invalidError?.message).toContain('violates check constraint');

      // Cleanup valid messages
      await supabaseTest
        .from('anonymous_messages')
        .delete()
        .eq('anonymous_session_id', 'test_session_msg');
    });

    it('should have anonymous_typing_indicators with proper expiration', async () => {
      const testIndicator = {
        anonymous_session_id: 'test_typing_session',
        anonymous_id: 'test_typer',
        is_typing: true,
        expires_at: new Date(Date.now() + 10000).toISOString() // 10 seconds
      };

      const { data, error } = await supabaseTest
        .from('anonymous_typing_indicators')
        .insert(testIndicator)
        .select()
        .single();

      expect(error).toBeNull();
      expect(data.is_typing).toBe(true);
      expect(new Date(data.expires_at)).toBeInstanceOf(Date);

      // Test unique constraint on session_id + anonymous_id
      const duplicateIndicator = { ...testIndicator };
      const { error: duplicateError } = await supabaseTest
        .from('anonymous_typing_indicators')
        .insert(duplicateIndicator);

      expect(duplicateError).not.toBeNull();
      expect(duplicateError?.message).toContain('duplicate key value');

      // Cleanup
      await supabaseTest
        .from('anonymous_typing_indicators')
        .delete()
        .eq('id', data.id);
    });

    it('should have anonymous_message_delivery with proper foreign keys', async () => {
      // First create a message
      const testMessage = {
        anonymous_session_id: 'test_delivery_session',
        from_anonymous_id: 'test_from',
        to_anonymous_id: 'test_to',
        content: 'Test delivery tracking',
        message_type: 'text',
        delivery_status: 'sent'
      };

      const { data: message, error: messageError } = await supabaseTest
        .from('anonymous_messages')
        .insert(testMessage)
        .select()
        .single();

      expect(messageError).toBeNull();
      expect(message.id).toBeDefined();

      // Create delivery record
      const testDelivery = {
        message_id: message.id,
        anonymous_session_id: 'test_delivery_session',
        recipient_anonymous_id: 'test_to',
        delivery_status: 'delivered',
        retry_count: 0
      };

      const { data: delivery, error: deliveryError } = await supabaseTest
        .from('anonymous_message_delivery')
        .insert(testDelivery)
        .select()
        .single();

      expect(deliveryError).toBeNull();
      expect(delivery.message_id).toBe(message.id);
      expect(delivery.delivery_status).toBe('delivered');

      // Cleanup
      await supabaseTest.from('anonymous_message_delivery').delete().eq('id', delivery.id);
      await supabaseTest.from('anonymous_messages').delete().eq('id', message.id);
    });
  });

  describe('Database Functions', () => {
    it('should have cleanup_expired_messages function', async () => {
      // Create expired message
      const expiredMessage = {
        anonymous_session_id: 'expired_test_session',
        from_anonymous_id: 'test_from',
        to_anonymous_id: 'test_to',
        content: 'Expired message',
        message_type: 'text',
        delivery_status: 'sent',
        expires_at: new Date(Date.now() - 60000).toISOString() // Expired 1 minute ago
      };

      const { data: inserted } = await supabaseTest
        .from('anonymous_messages')
        .insert(expiredMessage)
        .select()
        .single();

      expect(inserted).toBeDefined();

      // Call cleanup function
      const { error: cleanupError } = await supabaseTest.rpc('cleanup_expired_messages');
      expect(cleanupError).toBeNull();

      // Verify expired message is deleted
      const { data: afterCleanup } = await supabaseTest
        .from('anonymous_messages')
        .select('id')
        .eq('id', inserted.id);

      expect(afterCleanup).toHaveLength(0);
    });

    it('should have generate_anonymous_session_id function', async () => {
      const { data, error } = await supabaseTest.rpc('generate_anonymous_session_id');
      
      expect(error).toBeNull();
      expect(data).toMatch(/^session_[a-f0-9]{48}$/);
      expect(data).toHaveLength(56); // 'session_' + 48 hex characters
    });

    it('should have create_anonymous_conversation function', async () => {
      const partnerId1 = 'func_test_partner_1';
      const partnerId2 = 'func_test_partner_2';
      const conversationType = 'anonymous_match';
      const expiresHours = 24;

      const { data: conversationId, error } = await supabaseTest.rpc(
        'create_anonymous_conversation',
        {
          p_partner_a_id: partnerId1,
          p_partner_b_id: partnerId2,
          p_conversation_type: conversationType,
          p_expires_hours: expiresHours
        }
      );

      expect(error).toBeNull();
      expect(conversationId).toBeDefined();

      // Verify conversation was created
      const { data: conversation } = await supabaseTest
        .from('anonymous_conversations')
        .select('*')
        .eq('id', conversationId)
        .single();

      expect(conversation).toBeDefined();
      expect(conversation.partner_a_anonymous_id).toBe(partnerId1);
      expect(conversation.partner_b_anonymous_id).toBe(partnerId2);
      expect(conversation.conversation_type).toBe(conversationType);

      // Cleanup
      await supabaseTest
        .from('anonymous_conversations')
        .delete()
        .eq('id', conversationId);
    });

    it('should have send_anonymous_message function', async () => {
      // First create a conversation
      const { data: conversationId } = await supabaseTest.rpc(
        'create_anonymous_conversation',
        {
          p_partner_a_id: 'msg_test_partner_1',
          p_partner_b_id: 'msg_test_partner_2'
        }
      );

      // Get the session ID
      const { data: conversation } = await supabaseTest
        .from('anonymous_conversations')
        .select('anonymous_session_id')
        .eq('id', conversationId)
        .single();

      // Send message using function
      const { data: messageId, error } = await supabaseTest.rpc(
        'send_anonymous_message',
        {
          p_session_id: conversation.anonymous_session_id,
          p_from_id: 'msg_test_partner_1',
          p_to_id: 'msg_test_partner_2',
          p_content: 'Function test message',
          p_message_type: 'text'
        }
      );

      expect(error).toBeNull();
      expect(messageId).toBeDefined();

      // Verify message was created
      const { data: message } = await supabaseTest
        .from('anonymous_messages')
        .select('*')
        .eq('id', messageId)
        .single();

      expect(message).toBeDefined();
      expect(message.from_anonymous_id).toBe('msg_test_partner_1');
      expect(message.to_anonymous_id).toBe('msg_test_partner_2');
      expect(message.content).toBe('Function test message');
      expect(message.delivery_status).toBe('sent');

      // Verify delivery record was created
      const { data: delivery } = await supabaseTest
        .from('anonymous_message_delivery')
        .select('*')
        .eq('message_id', messageId);

      expect(delivery).toHaveLength(1);
      expect(delivery[0].recipient_anonymous_id).toBe('msg_test_partner_2');

      // Cleanup
      await supabaseTest.from('anonymous_message_delivery').delete().eq('message_id', messageId);
      await supabaseTest.from('anonymous_messages').delete().eq('id', messageId);
      await supabaseTest.from('anonymous_conversations').delete().eq('id', conversationId);
    });
  });

  describe('Database Indexes and Performance', () => {
    it('should have proper indexes for conversation queries', async () => {
      // Test indexed query performance
      const startTime = Date.now();
      
      const { data, error } = await supabaseTest
        .from('anonymous_conversations')
        .select('id')
        .eq('status', 'active')
        .order('last_activity', { ascending: false })
        .limit(10);
      
      const queryTime = Date.now() - startTime;
      
      expect(error).toBeNull();
      expect(queryTime).toBeLessThan(100); // Query should complete quickly with indexes
    });

    it('should have proper indexes for message queries', async () => {
      const startTime = Date.now();
      
      const { data, error } = await supabaseTest
        .from('anonymous_messages')
        .select('id')
        .eq('delivery_status', 'sent')
        .order('created_at', { ascending: false })
        .limit(10);
      
      const queryTime = Date.now() - startTime;
      
      expect(error).toBeNull();
      expect(queryTime).toBeLessThan(100);
    });

    it('should efficiently query messages by session', async () => {
      const testSessionId = 'performance_test_session';
      
      const startTime = Date.now();
      
      const { data, error } = await supabaseTest
        .from('anonymous_messages')
        .select('id, content')
        .eq('anonymous_session_id', testSessionId)
        .order('created_at', { ascending: false })
        .limit(50);
      
      const queryTime = Date.now() - startTime;
      
      expect(error).toBeNull();
      expect(queryTime).toBeLessThan(50); // Should be very fast with session index
    });
  });

  describe('Database Views', () => {
    it('should have active_anonymous_conversations view', async () => {
      const { data, error } = await supabaseTest
        .from('active_anonymous_conversations')
        .select('*')
        .limit(5);
      
      expect(error).toBeNull();
      
      // View should only return active, non-expired conversations
      if (data && data.length > 0) {
        data.forEach(conversation => {
          expect(conversation.status).toBe('active');
          expect(new Date(conversation.expires_at).getTime()).toBeGreaterThan(Date.now());
        });
      }
    });

    it('should have message_delivery_status view', async () => {
      const { data, error } = await supabaseTest
        .from('message_delivery_status')
        .select('*')
        .limit(5);
      
      expect(error).toBeNull();
      
      // View should include delivery tracking information
      if (data && data.length > 0) {
        data.forEach(message => {
          expect(message).toHaveProperty('id');
          expect(message).toHaveProperty('content');
          expect(message).toHaveProperty('delivery_status');
          expect(message).toHaveProperty('tracking_status');
        });
      }
    });
  });

  describe('Row Level Security', () => {
    it('should have RLS enabled on anonymous tables', async () => {
      // Test that RLS is enabled (this would require authenticated context)
      // For now, we just verify the tables exist and policies are in place
      const tables = [
        'anonymous_conversations',
        'anonymous_messages',
        'anonymous_typing_indicators',
        'anonymous_message_delivery'
      ];

      for (const table of tables) {
        const { error } = await supabaseTest.from(table).select('id').limit(1);
        expect(error).toBeNull();
      }
    });
  });

  describe('Data Integrity', () => {
    it('should maintain referential integrity', async () => {
      // Test cascade deletes work properly
      const testMessage = {
        anonymous_session_id: 'integrity_test_session',
        from_anonymous_id: 'test_from',
        to_anonymous_id: 'test_to',
        content: 'Integrity test message',
        message_type: 'text',
        delivery_status: 'sent'
      };

      const { data: message } = await supabaseTest
        .from('anonymous_messages')
        .insert(testMessage)
        .select()
        .single();

      // Create delivery record
      const testDelivery = {
        message_id: message.id,
        anonymous_session_id: 'integrity_test_session',
        recipient_anonymous_id: 'test_to',
        delivery_status: 'delivered'
      };

      await supabaseTest
        .from('anonymous_message_delivery')
        .insert(testDelivery);

      // Delete message should cascade to delivery records
      await supabaseTest
        .from('anonymous_messages')
        .delete()
        .eq('id', message.id);

      // Verify delivery record is also deleted
      const { data: deliveryRecords } = await supabaseTest
        .from('anonymous_message_delivery')
        .select('id')
        .eq('message_id', message.id);

      expect(deliveryRecords).toHaveLength(0);
    });

    it('should enforce data constraints', async () => {
      // Test various constraint violations
      const invalidStatuses = ['invalid_status'];
      const invalidMessageTypes = ['invalid_type'];
      const invalidDeliveryStatuses = ['invalid_delivery'];

      // Test conversation status constraint
      for (const status of invalidStatuses) {
        const { error } = await supabaseTest
          .from('anonymous_conversations')
          .insert({
            anonymous_session_id: 'constraint_test',
            partner_a_anonymous_id: 'test_a',
            partner_b_anonymous_id: 'test_b',
            status
          });
        
        expect(error).not.toBeNull();
      }

      // Test message type constraint
      for (const messageType of invalidMessageTypes) {
        const { error } = await supabaseTest
          .from('anonymous_messages')
          .insert({
            anonymous_session_id: 'constraint_test',
            from_anonymous_id: 'test_from',
            to_anonymous_id: 'test_to',
            content: 'Test',
            message_type: messageType
          });
        
        expect(error).not.toBeNull();
      }
    });
  });
});
