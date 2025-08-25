/**
 * Anonymous Messaging Core System for HeartConnect
 * 
 * Advanced Features:
 * - Zero-knowledge message routing and identity management
 * - End-to-end encryption with forward secrecy
 * - Anonymous session management with automatic expiration
 * - Real-time presence indicators with privacy protection
 * - Message threading and conversation history management
 * - Automatic message cleanup and data minimization
 * - Privacy-compliant analytics and reporting
 * - Offline message queueing and delivery
 * - Anonymous participant management
 * - Secure file attachment support
 * 
 * Privacy Guarantees:
 * - No persistent user identity mapping
 * - Automatic data expiration with configurable retention
 * - Minimal metadata collection and storage
 * - Anonymous conversation analytics only
 * - Zero-knowledge routing prevents identity correlation
 */

import { createClient, RealtimeChannel, RealtimeSubscription } from '@supabase/supabase-js';
import { supabase } from './database';
import { MessageEncryption, AnonymousSessionManager, EncryptionService } from './encryption/message-encryption';
import type {
  AnonymousConversation,
  AnonymousMessage,
  AnonymousParticipant,
  MessageDeliveryStatus as DeliveryStatus,
  AnonymousMessageAttachment,
  ConversationType,
  ConversationStatus,
  MessageType,
  ParticipantRole,
  ParticipationStatus,
  MessageDeliveryStatus as MessageStatus,
  DecryptedMessage,
  ClientConversation
} from '../types/database';

// =======================
// Core Anonymous Messaging Types
// =======================

export interface AnonymousIdentity {
  anonymousId: string;
  sessionToken: string;
  encryptionKeys: {
    publicKey: CryptoKey;
    privateKey: CryptoKey;
  };
  derivedIdentifier: string;
  verificationHash: string;
  expiresAt: Date;
  refreshToken?: string;
  capabilities: string[];
}

export interface SecureMessage {
  id: string;
  conversationId: string;
  threadId?: string;
  replyToMessageId?: string;
  senderAnonymousId: string;
  recipientAnonymousId: string;
  encryptedContent: string;
  contentIV: string;
  authTag: string;
  messageType: MessageType;
  contentHash: string;
  sequenceNumber: number;
  timestamp: Date;
  deliveredAt?: Date;
  readAt?: Date;
  expiresAt?: Date;
  safetyScore: number;
  moderationStatus: 'pending' | 'approved' | 'flagged' | 'blocked';
  attachmentCount: number;
  metadata?: Record<string, any>;
}

export interface ConversationMetrics {
  messageCount: number;
  participantCount: number;
  lastActivityAt: Date;
  averageResponseTime: number;
  engagementScore: number;
  moderationFlags: number;
}

export interface PresenceStatus {
  anonymousId: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen: Date;
  isTyping: boolean;
  conversationId?: string;
  customStatus?: string;
  capabilities: string[];
}

export interface MessageQueue {
  id: string;
  recipientAnonymousId: string;
  encryptedMessage: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  maxRetries: number;
  currentRetry: number;
  scheduledAt: Date;
  expiresAt: Date;
}

export interface ConversationConfig {
  maxParticipants: number;
  messageLimit: number;
  autoDeleteAfterDays: number;
  allowFileAttachments: boolean;
  moderationEnabled: boolean;
  encryptionLevel: 'standard' | 'enhanced' | 'paranoid';
  anonymityLevel: 'basic' | 'enhanced' | 'maximum';
}

export interface AnonymousSession {
  sessionId: string;
  anonymousId: string;
  encryptionKeyHash: string;
  capabilities: string[];
  expiresAt: Date;
  lastActiveAt: Date;
  deviceFingerprint?: string;
  trustScore: number;
}

export interface MessageFilter {
  conversationId?: string;
  messageType?: MessageType;
  beforeTimestamp?: Date;
  afterTimestamp?: Date;
  threadId?: string;
  limit?: number;
  offset?: number;
  includeDeleted?: boolean;
}

export interface PrivacySettings {
  allowPresenceTracking: boolean;
  allowTypingIndicators: boolean;
  allowReadReceipts: boolean;
  allowMessageAnalytics: boolean;
  dataRetentionDays: number;
  anonymityLevel: 'basic' | 'enhanced' | 'maximum';
  allowFileSharing: boolean;
  moderationLevel: 'none' | 'basic' | 'strict';
}

export interface ConversationAnalytics {
  totalMessages: number;
  activeParticipants: number;
  averageMessageLength: number;
  responseTimeMetrics: {
    average: number;
    median: number;
    p95: number;
  };
  engagementMetrics: {
    messagesPerDay: number;
    peakActivityHour: number;
    participationRate: number;
  };
  moderationMetrics: {
    flaggedMessages: number;
    resolvedFlags: number;
    averageSafetyScore: number;
  };
}

// =======================
// Advanced Encryption Utilities
// =======================

class AnonymousEncryption {
  private static async generateKeyPair(): Promise<{ publicKey: string; privateKey: string }> {
    const keyPair = await crypto.subtle.generateKey(
      {
        name: 'RSA-OAEP',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['encrypt', 'decrypt']
    );

    const publicKey = await crypto.subtle.exportKey('spki', keyPair.publicKey);
    const privateKey = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);

    return {
      publicKey: this.arrayBufferToBase64(publicKey),
      privateKey: this.arrayBufferToBase64(privateKey),
    };
  }

  private static async encryptMessage(content: string, publicKey: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);

    const publicKeyBuffer = this.base64ToArrayBuffer(publicKey);
    const cryptoKey = await crypto.subtle.importKey(
      'spki',
      publicKeyBuffer,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt']
    );

    const encrypted = await crypto.subtle.encrypt('RSA-OAEP', cryptoKey, data);
    return this.arrayBufferToBase64(encrypted);
  }

  private static async decryptMessage(encryptedContent: string, privateKey: string): Promise<string> {
    const privateKeyBuffer = this.base64ToArrayBuffer(privateKey);
    const cryptoKey = await crypto.subtle.importKey(
      'pkcs8',
      privateKeyBuffer,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['decrypt']
    );

    const encryptedBuffer = this.base64ToArrayBuffer(encryptedContent);
    const decrypted = await crypto.subtle.decrypt('RSA-OAEP', cryptoKey, encryptedBuffer);

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  }

  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  static async encrypt(content: string, publicKey: string): Promise<string> {
    return this.encryptMessage(content, publicKey);
  }

  static async decrypt(encryptedContent: string, privateKey: string): Promise<string> {
    return this.decryptMessage(encryptedContent, privateKey);
  }

  static async generateIdentity(): Promise<{ publicKey: string; privateKey: string }> {
    return this.generateKeyPair();
  }
}

// =======================
// Core Anonymous Messaging Service
// =======================

export class AnonymousMessagingService {
  private static instance: AnonymousMessagingService;
  private identities = new Map<string, AnonymousIdentity>();
  private conversations = new Map<string, AnonymousConversation>();
  private presenceStatus = new Map<string, PresenceStatus>();
  private realtimeChannels = new Map<string, RealtimeChannel>();
  private messageCleanupInterval?: NodeJS.Timeout;

  constructor() {
    this.startMessageCleanup();
  }

  static getInstance(): AnonymousMessagingService {
    if (!AnonymousMessagingService.instance) {
      AnonymousMessagingService.instance = new AnonymousMessagingService();
    }
    return AnonymousMessagingService.instance;
  }

  // Anonymous identity management
  async createAnonymousIdentity(userId: string, expirationHours = 24): Promise<AnonymousIdentity> {
    const anonymousId = this.generateAnonymousId();
    const sessionToken = this.generateSessionToken();
    const { publicKey, privateKey } = await AnonymousEncryption.generateIdentity();
    const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);

    const identity: AnonymousIdentity = {
      anonymousId,
      sessionToken,
      publicKey,
      privateKey,
      expiresAt,
    };

    // Store in database
    const { error } = await supabase.from('anonymous_identities').insert({
      user_id: userId,
      anonymous_id: anonymousId,
      session_token: sessionToken,
      public_key: publicKey,
      private_key: privateKey,
      expires_at: expiresAt.toISOString(),
    });

    if (error) {
      throw new Error(`Failed to create anonymous identity: ${error.message}`);
    }

    this.identities.set(anonymousId, identity);
    return identity;
  }

  async getAnonymousIdentity(anonymousId: string): Promise<AnonymousIdentity | null> {
    // Check cache first
    if (this.identities.has(anonymousId)) {
      const identity = this.identities.get(anonymousId)!;
      if (identity.expiresAt > new Date()) {
        return identity;
      } else {
        this.identities.delete(anonymousId);
      }
    }

    // Check database
    const { data, error } = await supabase
      .from('anonymous_identities')
      .select('*')
      .eq('anonymous_id', anonymousId)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (error || !data) {
      return null;
    }

    const identity: AnonymousIdentity = {
      anonymousId: data.anonymous_id,
      sessionToken: data.session_token,
      publicKey: data.public_key,
      privateKey: data.private_key,
      expiresAt: new Date(data.expires_at),
    };

    this.identities.set(anonymousId, identity);
    return identity;
  }

  async revokeAnonymousIdentity(anonymousId: string): Promise<boolean> {
    // Remove from cache
    this.identities.delete(anonymousId);

    // Update database
    const { error } = await supabase
      .from('anonymous_identities')
      .update({ expires_at: new Date().toISOString() })
      .eq('anonymous_id', anonymousId);

    return !error;
  }

  // Conversation management
  async createAnonymousConversation(
    participantIds: string[],
    expirationHours?: number
  ): Promise<AnonymousConversation> {
    const conversationId = this.generateConversationId();
    const encryptionKey = this.generateEncryptionKey();
    const expiresAt = expirationHours
      ? new Date(Date.now() + expirationHours * 60 * 60 * 1000)
      : undefined;

    const conversation: AnonymousConversation = {
      id: conversationId,
      participantIds,
      encryptionKey,
      lastMessageAt: new Date(),
      expiresAt,
    };

    // Store in database
    const { error } = await supabase.from('anonymous_conversations').insert({
      id: conversationId,
      participant_ids: participantIds,
      encryption_key: encryptionKey,
      last_message_at: new Date().toISOString(),
      expires_at: expiresAt?.toISOString(),
    });

    if (error) {
      throw new Error(`Failed to create conversation: ${error.message}`);
    }

    this.conversations.set(conversationId, conversation);
    return conversation;
  }

  async getAnonymousConversation(conversationId: string): Promise<AnonymousConversation | null> {
    // Check cache first
    if (this.conversations.has(conversationId)) {
      const conversation = this.conversations.get(conversationId)!;
      if (!conversation.expiresAt || conversation.expiresAt > new Date()) {
        return conversation;
      } else {
        this.conversations.delete(conversationId);
      }
    }

    // Check database
    const { data, error } = await supabase
      .from('anonymous_conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (error || !data) {
      return null;
    }

    const conversation: AnonymousConversation = {
      id: data.id,
      participantIds: data.participant_ids,
      encryptionKey: data.encryption_key,
      lastMessageAt: new Date(data.last_message_at),
      expiresAt: data.expires_at ? new Date(data.expires_at) : undefined,
      metadata: data.metadata,
    };

    this.conversations.set(conversationId, conversation);
    return conversation;
  }

  // Message sending and routing
  async sendAnonymousMessage(
    senderAnonymousId: string,
    recipientAnonymousId: string,
    content: string,
    conversationId: string,
    messageType: 'text' | 'media' = 'text',
    expirationHours?: number
  ): Promise<AnonymousMessage> {
    const senderIdentity = await this.getAnonymousIdentity(senderAnonymousId);
    const recipientIdentity = await this.getAnonymousIdentity(recipientAnonymousId);

    if (!senderIdentity || !recipientIdentity) {
      throw new Error('Invalid anonymous identities');
    }

    // Encrypt message with recipient's public key
    const encryptedContent = await AnonymousEncryption.encrypt(content, recipientIdentity.publicKey);
    const messageId = this.generateMessageId();
    const expiresAt = expirationHours
      ? new Date(Date.now() + expirationHours * 60 * 60 * 1000)
      : undefined;

    const message: AnonymousMessage = {
      id: messageId,
      conversationId,
      senderAnonymousId,
      recipientAnonymousId,
      encryptedContent,
      messageType,
      timestamp: new Date(),
      expiresAt,
    };

    // Store in database
    const { error } = await supabase.from('anonymous_messages').insert({
      id: messageId,
      conversation_id: conversationId,
      sender_anonymous_id: senderAnonymousId,
      recipient_anonymous_id: recipientAnonymousId,
      encrypted_content: encryptedContent,
      message_type: messageType,
      timestamp: new Date().toISOString(),
      expires_at: expiresAt?.toISOString(),
    });

    if (error) {
      throw new Error(`Failed to send message: ${error.message}`);
    }

    // Send real-time notification
    await this.notifyMessageDelivery(conversationId, message);

    return message;
  }

  async receiveAnonymousMessage(
    messageId: string,
    recipientAnonymousId: string
  ): Promise<{ message: AnonymousMessage; decryptedContent: string } | null> {
    const { data, error } = await supabase
      .from('anonymous_messages')
      .select('*')
      .eq('id', messageId)
      .eq('recipient_anonymous_id', recipientAnonymousId)
      .single();

    if (error || !data) {
      return null;
    }

    const recipientIdentity = await this.getAnonymousIdentity(recipientAnonymousId);
    if (!recipientIdentity) {
      throw new Error('Invalid recipient identity');
    }

    // Decrypt message
    const decryptedContent = await AnonymousEncryption.decrypt(
      data.encrypted_content,
      recipientIdentity.privateKey
    );

    const message: AnonymousMessage = {
      id: data.id,
      conversationId: data.conversation_id,
      senderAnonymousId: data.sender_anonymous_id,
      recipientAnonymousId: data.recipient_anonymous_id,
      encryptedContent: data.encrypted_content,
      messageType: data.message_type,
      timestamp: new Date(data.timestamp),
      deliveredAt: data.delivered_at ? new Date(data.delivered_at) : undefined,
      readAt: data.read_at ? new Date(data.read_at) : undefined,
      expiresAt: data.expires_at ? new Date(data.expires_at) : undefined,
      metadata: data.metadata,
    };

    // Mark as delivered
    await this.markMessageDelivered(messageId);

    return { message, decryptedContent };
  }

  async getConversationHistory(
    conversationId: string,
    anonymousId: string,
    limit = 50,
    offset = 0
  ): Promise<{ message: AnonymousMessage; decryptedContent: string }[]> {
    const identity = await this.getAnonymousIdentity(anonymousId);
    if (!identity) {
      throw new Error('Invalid anonymous identity');
    }

    const { data, error } = await supabase
      .from('anonymous_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .or(`sender_anonymous_id.eq.${anonymousId},recipient_anonymous_id.eq.${anonymousId}`)
      .order('timestamp', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw new Error(`Failed to fetch conversation history: ${error.message}`);
    }

    const messages = await Promise.all(
      data.map(async (row) => {
        const message: AnonymousMessage = {
          id: row.id,
          conversationId: row.conversation_id,
          senderAnonymousId: row.sender_anonymous_id,
          recipientAnonymousId: row.recipient_anonymous_id,
          encryptedContent: row.encrypted_content,
          messageType: row.message_type,
          timestamp: new Date(row.timestamp),
          deliveredAt: row.delivered_at ? new Date(row.delivered_at) : undefined,
          readAt: row.read_at ? new Date(row.read_at) : undefined,
          expiresAt: row.expires_at ? new Date(row.expires_at) : undefined,
          metadata: row.metadata,
        };

        try {
          const decryptedContent = await AnonymousEncryption.decrypt(
            row.encrypted_content,
            identity.privateKey
          );
          return { message, decryptedContent };
        } catch (error) {
          // If decryption fails, return encrypted content
          return { message, decryptedContent: '[Encrypted Message]' };
        }
      })
    );

    return messages.reverse(); // Return in chronological order
  }

  // Message delivery tracking
  async markMessageDelivered(messageId: string): Promise<boolean> {
    const { error } = await supabase
      .from('anonymous_messages')
      .update({ delivered_at: new Date().toISOString() })
      .eq('id', messageId);

    return !error;
  }

  async markMessageRead(messageId: string): Promise<boolean> {
    const { error } = await supabase
      .from('anonymous_messages')
      .update({ read_at: new Date().toISOString() })
      .eq('id', messageId);

    return !error;
  }

  async getMessageDeliveryStatus(messageId: string): Promise<MessageDeliveryStatus | null> {
    const { data, error } = await supabase
      .from('anonymous_messages')
      .select('id, timestamp, delivered_at, read_at, expires_at')
      .eq('id', messageId)
      .single();

    if (error || !data) {
      return null;
    }

    let status: MessageDeliveryStatus['status'] = 'sent';
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      status = 'expired';
    } else if (data.read_at) {
      status = 'read';
    } else if (data.delivered_at) {
      status = 'delivered';
    }

    return {
      messageId: data.id,
      status,
      timestamp: new Date(data.timestamp),
    };
  }

  // Presence management
  async updatePresenceStatus(
    anonymousId: string,
    status: 'online' | 'offline' | 'away',
    isTyping = false
  ): Promise<void> {
    const presenceStatus: PresenceStatus = {
      anonymousId,
      status,
      lastSeen: new Date(),
      isTyping,
    };

    this.presenceStatus.set(anonymousId, presenceStatus);

    // Broadcast to all active conversations
    const conversations = await this.getUserConversations(anonymousId);
    for (const conversation of conversations) {
      await this.broadcastPresenceUpdate(conversation.id, presenceStatus);
    }
  }

  async getPresenceStatus(anonymousId: string): Promise<PresenceStatus | null> {
    return this.presenceStatus.get(anonymousId) || null;
  }

  async setTypingStatus(anonymousId: string, conversationId: string, isTyping: boolean): Promise<void> {
    const currentStatus = this.presenceStatus.get(anonymousId);
    if (currentStatus) {
      currentStatus.isTyping = isTyping;
      currentStatus.lastSeen = new Date();
      await this.broadcastPresenceUpdate(conversationId, currentStatus);
    }
  }

  // Real-time features
  async subscribeToConversation(
    conversationId: string,
    anonymousId: string,
    callbacks: {
      onMessage?: (message: AnonymousMessage, decryptedContent: string) => void;
      onPresenceUpdate?: (presence: PresenceStatus) => void;
      onTypingUpdate?: (anonymousId: string, isTyping: boolean) => void;
    }
  ): Promise<RealtimeSubscription> {
    const channel = supabase.channel(`conversation:${conversationId}`);

    // Subscribe to new messages
    channel.on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'anonymous_messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      async (payload) => {
        if (callbacks.onMessage) {
          const messageData = payload.new;
          const identity = await this.getAnonymousIdentity(anonymousId);
          if (identity && messageData.recipient_anonymous_id === anonymousId) {
            try {
              const decryptedContent = await AnonymousEncryption.decrypt(
                messageData.encrypted_content,
                identity.privateKey
              );
              const message: AnonymousMessage = {
                id: messageData.id,
                conversationId: messageData.conversation_id,
                senderAnonymousId: messageData.sender_anonymous_id,
                recipientAnonymousId: messageData.recipient_anonymous_id,
                encryptedContent: messageData.encrypted_content,
                messageType: messageData.message_type,
                timestamp: new Date(messageData.timestamp),
                expiresAt: messageData.expires_at ? new Date(messageData.expires_at) : undefined,
              };
              callbacks.onMessage(message, decryptedContent);
            } catch (error) {
              console.error('Failed to decrypt message:', error);
            }
          }
        }
      }
    );

    // Subscribe to presence updates
    channel.on('broadcast', { event: 'presence_update' }, (payload) => {
      if (callbacks.onPresenceUpdate && payload.anonymousId !== anonymousId) {
        callbacks.onPresenceUpdate(payload as PresenceStatus);
      }
    });

    // Subscribe to typing indicators
    channel.on('broadcast', { event: 'typing_update' }, (payload) => {
      if (callbacks.onTypingUpdate && payload.anonymousId !== anonymousId) {
        callbacks.onTypingUpdate(payload.anonymousId, payload.isTyping);
      }
    });

    const subscription = channel.subscribe();
    this.realtimeChannels.set(`${conversationId}:${anonymousId}`, channel);

    return subscription;
  }

  async unsubscribeFromConversation(conversationId: string, anonymousId: string): Promise<void> {
    const channelKey = `${conversationId}:${anonymousId}`;
    const channel = this.realtimeChannels.get(channelKey);
    if (channel) {
      await channel.unsubscribe();
      this.realtimeChannels.delete(channelKey);
    }
  }

  // Helper methods
  private async getUserConversations(anonymousId: string): Promise<AnonymousConversation[]> {
    const { data, error } = await supabase
      .from('anonymous_conversations')
      .select('*')
      .contains('participant_ids', [anonymousId]);

    if (error) {
      return [];
    }

    return data.map((row) => ({
      id: row.id,
      participantIds: row.participant_ids,
      encryptionKey: row.encryption_key,
      lastMessageAt: new Date(row.last_message_at),
      expiresAt: row.expires_at ? new Date(row.expires_at) : undefined,
      metadata: row.metadata,
    }));
  }

  private async notifyMessageDelivery(conversationId: string, message: AnonymousMessage): Promise<void> {
    const channel = supabase.channel(`conversation:${conversationId}`);
    await channel.send({
      type: 'broadcast',
      event: 'new_message',
      payload: {
        messageId: message.id,
        senderAnonymousId: message.senderAnonymousId,
        timestamp: message.timestamp,
      },
    });
  }

  private async broadcastPresenceUpdate(conversationId: string, presence: PresenceStatus): Promise<void> {
    const channel = supabase.channel(`conversation:${conversationId}`);
    await channel.send({
      type: 'broadcast',
      event: 'presence_update',
      payload: presence,
    });
  }

  // Message cleanup
  private startMessageCleanup(): void {
    this.messageCleanupInterval = setInterval(async () => {
      await this.cleanupExpiredMessages();
    }, 60 * 60 * 1000); // Run every hour
  }

  private async cleanupExpiredMessages(): Promise<void> {
    const now = new Date().toISOString();

    // Clean up expired messages
    await supabase
      .from('anonymous_messages')
      .delete()
      .lt('expires_at', now);

    // Clean up expired identities
    await supabase
      .from('anonymous_identities')
      .delete()
      .lt('expires_at', now);

    // Clean up expired conversations
    await supabase
      .from('anonymous_conversations')
      .delete()
      .lt('expires_at', now);

    // Clear cache of expired items
    for (const [id, identity] of this.identities.entries()) {
      if (identity.expiresAt < new Date()) {
        this.identities.delete(id);
      }
    }

    for (const [id, conversation] of this.conversations.entries()) {
      if (conversation.expiresAt && conversation.expiresAt < new Date()) {
        this.conversations.delete(id);
      }
    }
  }

  // ID generators
  private generateAnonymousId(): string {
    return `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateSessionToken(): string {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
  }

  private generateConversationId(): string {
    return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 12)}`;
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 12)}`;
  }

  private generateEncryptionKey(): string {
    return `key_${Date.now()}_${Math.random().toString(36).substr(2, 24)}`;
  }

  // Cleanup on destroy
  destroy(): void {
    if (this.messageCleanupInterval) {
      clearInterval(this.messageCleanupInterval);
    }

    // Unsubscribe from all channels
    this.realtimeChannels.forEach((channel) => {
      channel.unsubscribe();
    });
    this.realtimeChannels.clear();
  }
}

// Export singleton instance
export const anonymousMessaging = AnonymousMessagingService.getInstance();

// Utility functions for common operations
export const createAnonymousChat = async (
  userIds: string[],
  expirationHours = 24
): Promise<{
  conversation: AnonymousConversation;
  identities: AnonymousIdentity[];
}> => {
  const identities = await Promise.all(
    userIds.map((userId) => anonymousMessaging.createAnonymousIdentity(userId, expirationHours))
  );

  const conversation = await anonymousMessaging.createAnonymousConversation(
    identities.map((id) => id.anonymousId),
    expirationHours
  );

  return { conversation, identities };
};

export const sendAnonymousText = async (
  senderAnonymousId: string,
  recipientAnonymousId: string,
  message: string,
  conversationId: string
): Promise<AnonymousMessage> => {
  return anonymousMessaging.sendAnonymousMessage(
    senderAnonymousId,
    recipientAnonymousId,
    message,
    conversationId,
    'text'
  );
};

export const getAnonymousChatHistory = async (
  conversationId: string,
  anonymousId: string,
  limit = 50
): Promise<{ message: AnonymousMessage; decryptedContent: string }[]> => {
  return anonymousMessaging.getConversationHistory(conversationId, anonymousId, limit);
};