// =====================================================
// HeartConnect Phase 3: Advanced Messaging System API
// Complete messaging infrastructure with smart routing
// =====================================================

import { supabase } from './supabase';
import type {
  Conversation,
  Message,
  ConversationParticipant,
  ConversationContext,
  MessageContentType,
  MessagePriority,
  SendMessageRequest,
  CreateConversationRequest,
  ConversationSummary,
  UserActiveConversation,
  MessageThread,
  TypingIndicator,
  MessageReaction,
  UserPresence,
  CrisisEscalation,
  MessageRoutingRule,
  ConversationAnalytics,
  CoachAvailability,
  MessageDeliveryQueue,
  MessageTemplate,
  ConversationSettings,
  MessageSearchRequest,
  MessageSearchResult,
  PaginatedResult,
  MessageAttachment,
  ConversationParticipantDetails
} from '../types/messaging';

// =====================================================
// Core Conversation Management
// =====================================================

/**
 * Create a new conversation with participants
 */
export const createConversation = async (
  request: CreateConversationRequest
): Promise<Conversation> => {
  try {
    const { data, error } = await supabase.rpc('create_conversation', {
      p_title: request.title,
      p_context: request.context,
      p_participants: JSON.stringify(request.participants),
      p_created_by: (await supabase.auth.getUser()).data.user?.id
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating conversation:', error);
    throw error;
  }
};

/**
 * Get conversations for the current user
 */
export const getUserConversations = async (
  includeArchived: boolean = false
): Promise<UserActiveConversation[]> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    let query = supabase
      .from('user_active_conversations')
      .select('*')
      .eq('user_id', user.id);

    if (!includeArchived) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query.order('last_message_at', { ascending: false, nullsFirst: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user conversations:', error);
    throw error;
  }
};

/**
 * Get conversation details by ID
 */
export const getConversation = async (conversationId: string): Promise<Conversation> => {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        conversation_participants (
          id,
          user_id,
          role,
          permissions,
          status,
          joined_at,
          unread_count,
          last_read_at,
          notifications_enabled,
          user_profiles (
            id,
            first_name,
            last_name,
            email,
            profile_image_url
          )
        )
      `)
      .eq('id', conversationId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching conversation:', error);
    throw error;
  }
};

/**
 * Update conversation settings
 */
export const updateConversation = async (
  conversationId: string,
  updates: Partial<Conversation>
): Promise<Conversation> => {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', conversationId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating conversation:', error);
    throw error;
  }
};

/**
 * Archive/unarchive conversation
 */
export const archiveConversation = async (
  conversationId: string,
  archived: boolean = true
): Promise<void> => {
  try {
    const { error } = await supabase
      .from('conversations')
      .update({ 
        is_archived: archived,
        updated_at: new Date().toISOString()
      })
      .eq('id', conversationId);

    if (error) throw error;
  } catch (error) {
    console.error('Error archiving conversation:', error);
    throw error;
  }
};

// =====================================================
// Message Management
// =====================================================

/**
 * Send a message to a conversation
 */
export const sendMessage = async (request: SendMessageRequest): Promise<Message> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Handle file attachments first if present
    let attachmentIds: string[] = [];
    if (request.attachments && request.attachments.length > 0) {
      attachmentIds = await uploadMessageAttachments(request.attachments, user.id);
    }

    const { data, error } = await supabase.rpc('send_message', {
      p_conversation_id: request.conversation_id,
      p_sender_id: user.id,
      p_content: request.content,
      p_content_type: request.content_type || 'text',
      p_priority: request.priority || 'normal'
    });

    if (error) throw error;

    // Link attachments to the message if any
    if (attachmentIds.length > 0) {
      await linkAttachmentsToMessage(data, attachmentIds);
    }

    return data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Get messages for a conversation with pagination
 */
export const getConversationMessages = async (
  conversationId: string,
  limit: number = 50,
  before?: string // Message ID to paginate before
): Promise<PaginatedResult<Message>> => {
  try {
    let query = supabase
      .from('messages')
      .select(`
        *,
        message_attachments (
          id,
          file_name,
          file_size,
          file_type,
          public_url,
          thumbnail_url,
          alt_text
        ),
        message_reactions (
          id,
          user_id,
          reaction_type,
          emoji,
          created_at,
          user_profiles (
            first_name,
            last_name
          )
        )
      `)
      .eq('conversation_id', conversationId)
      .eq('is_deleted', false)
      .order('sequence_number', { ascending: false })
      .limit(limit);

    if (before) {
      // Get messages before the specified message
      const { data: beforeMessage } = await supabase
        .from('messages')
        .select('sequence_number')
        .eq('id', before)
        .single();
      
      if (beforeMessage) {
        query = query.lt('sequence_number', beforeMessage.sequence_number);
      }
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      data: data || [],
      total_count: count || 0,
      page: 1,
      page_size: limit,
      has_next: (data?.length || 0) === limit,
      has_previous: !!before
    };
  } catch (error) {
    console.error('Error fetching conversation messages:', error);
    throw error;
  }
};

/**
 * Mark messages as read up to a specific message
 */
export const markMessagesRead = async (
  conversationId: string,
  upToMessageId?: string
): Promise<number> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase.rpc('mark_messages_read', {
      p_conversation_id: conversationId,
      p_user_id: user.id,
      p_up_to_message_id: upToMessageId
    });

    if (error) throw error;
    return data || 0;
  } catch (error) {
    console.error('Error marking messages as read:', error);
    throw error;
  }
};

/**
 * Edit a message
 */
export const editMessage = async (
  messageId: string,
  newContent: string,
  editReason?: string
): Promise<Message> => {
  try {
    // Get current message for edit history
    const { data: currentMessage, error: fetchError } = await supabase
      .from('messages')
      .select('content, edit_history')
      .eq('id', messageId)
      .single();

    if (fetchError) throw fetchError;

    // Build edit history entry
    const editHistoryEntry = {
      edited_at: new Date().toISOString(),
      previous_content: currentMessage.content,
      edit_reason: editReason
    };

    const updatedEditHistory = [...(currentMessage.edit_history || []), editHistoryEntry];

    const { data, error } = await supabase
      .from('messages')
      .update({
        content: newContent,
        is_edited: true,
        edit_history: updatedEditHistory,
        updated_at: new Date().toISOString()
      })
      .eq('id', messageId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error editing message:', error);
    throw error;
  }
};

/**
 * Delete a message (soft delete)
 */
export const deleteMessage = async (messageId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('messages')
      .update({
        is_deleted: true,
        content: '[Message deleted]',
        updated_at: new Date().toISOString()
      })
      .eq('id', messageId);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

/**
 * Search messages across conversations
 */
export const searchMessages = async (
  request: MessageSearchRequest
): Promise<MessageSearchResult> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Build the search query
    let query = supabase
      .from('messages')
      .select(`
        *,
        conversations!inner (
          id,
          title,
          context
        )
      `)
      .eq('is_deleted', false);

    // Apply filters
    if (request.conversation_id) {
      query = query.eq('conversation_id', request.conversation_id);
    }

    if (request.query) {
      query = query.textSearch('content', request.query);
    }

    if (request.content_type) {
      query = query.eq('content_type', request.content_type);
    }

    if (request.sender_id) {
      query = query.eq('sender_id', request.sender_id);
    }

    if (request.date_range) {
      query = query
        .gte('created_at', request.date_range.start)
        .lte('created_at', request.date_range.end);
    }

    if (request.has_attachments !== undefined) {
      query = query.eq('has_attachments', request.has_attachments);
    }

    if (request.priority) {
      query = query.eq('priority', request.priority);
    }

    // Ensure user can only see messages from their conversations
    query = query.in('conversation_id', 
      supabase
        .from('conversation_participants')
        .select('conversation_id')
        .eq('user_id', user.id)
        .eq('status', 'active')
    );

    // Apply pagination
    const limit = request.limit || 50;
    const offset = request.offset || 0;
    
    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    // TODO: Build facets for advanced search filtering
    const facets = {
      content_types: {} as Record<MessageContentType, number>,
      senders: {} as Record<string, number>,
      date_histogram: {} as Record<string, number>
    };

    return {
      messages: data || [],
      total_count: count || 0,
      facets
    };
  } catch (error) {
    console.error('Error searching messages:', error);
    throw error;
  }
};

// =====================================================
// Real-time Features
// =====================================================

/**
 * Start typing indicator
 */
export const startTyping = async (conversationId: string): Promise<void> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('typing_indicators')
      .upsert({
        conversation_id: conversationId,
        user_id: user.id,
        is_typing: true,
        started_typing_at: new Date().toISOString(),
        last_activity_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 30000).toISOString() // 30 seconds
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error starting typing indicator:', error);
    throw error;
  }
};

/**
 * Stop typing indicator
 */
export const stopTyping = async (conversationId: string): Promise<void> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('typing_indicators')
      .delete()
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id);

    if (error) throw error;
  } catch (error) {
    console.error('Error stopping typing indicator:', error);
    throw error;
  }
};

/**
 * Get active typing indicators for a conversation
 */
export const getTypingIndicators = async (conversationId: string): Promise<TypingIndicator[]> => {
  try {
    const { data, error } = await supabase
      .from('typing_indicators')
      .select(`
        *,
        user_profiles (
          first_name,
          last_name
        )
      `)
      .eq('conversation_id', conversationId)
      .eq('is_typing', true)
      .gt('expires_at', new Date().toISOString());

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching typing indicators:', error);
    throw error;
  }
};

/**
 * Add reaction to a message
 */
export const addMessageReaction = async (
  messageId: string,
  reactionType: string,
  emoji?: string
): Promise<MessageReaction> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('message_reactions')
      .upsert({
        message_id: messageId,
        user_id: user.id,
        reaction_type: reactionType,
        emoji: emoji
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error adding message reaction:', error);
    throw error;
  }
};

/**
 * Remove reaction from a message
 */
export const removeMessageReaction = async (
  messageId: string,
  reactionType: string
): Promise<void> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('message_reactions')
      .delete()
      .eq('message_id', messageId)
      .eq('user_id', user.id)
      .eq('reaction_type', reactionType);

    if (error) throw error;
  } catch (error) {
    console.error('Error removing message reaction:', error);
    throw error;
  }
};

/**
 * Update user presence status
 */
export const updateUserPresence = async (
  status: 'online' | 'away' | 'busy' | 'offline',
  deviceInfo?: { type: string; browser?: any; sessionId?: string }
): Promise<void> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('user_presence')
      .upsert({
        user_id: user.id,
        status: status,
        last_seen_at: new Date().toISOString(),
        device_type: deviceInfo?.type,
        browser_info: deviceInfo?.browser,
        session_id: deviceInfo?.sessionId,
        updated_at: new Date().toISOString()
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error updating user presence:', error);
    throw error;
  }
};

/**
 * Get presence for conversation participants
 */
export const getConversationPresence = async (conversationId: string): Promise<UserPresence[]> => {
  try {
    const { data, error } = await supabase
      .from('user_presence')
      .select(`
        *,
        user_profiles (
          first_name,
          last_name,
          profile_image_url
        )
      `)
      .in('user_id', 
        supabase
          .from('conversation_participants')
          .select('user_id')
          .eq('conversation_id', conversationId)
          .eq('status', 'active')
      );

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching conversation presence:', error);
    throw error;
  }
};

// =====================================================
// Crisis Management
// =====================================================

/**
 * Get active crisis escalations for conversations
 */
export const getActiveCrisisEscalations = async (
  conversationId?: string
): Promise<CrisisEscalation[]> => {
  try {
    let query = supabase
      .from('crisis_escalations')
      .select(`
        *,
        conversations (
          id,
          title,
          context
        ),
        messages (
          id,
          content,
          sender_display_name
        )
      `)
      .is('resolved_at', null);

    if (conversationId) {
      query = query.eq('conversation_id', conversationId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching crisis escalations:', error);
    throw error;
  }
};

/**
 * Update crisis escalation status
 */
export const updateCrisisEscalation = async (
  escalationId: string,
  updates: {
    escalation_status?: string;
    assigned_responder_id?: string;
    resolution_notes?: string;
    actions_taken?: any[];
  }
): Promise<CrisisEscalation> => {
  try {
    const updateData: any = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    // If resolving, add resolved timestamp
    if (updates.escalation_status === 'resolved') {
      updateData.resolved_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('crisis_escalations')
      .update(updateData)
      .eq('id', escalationId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating crisis escalation:', error);
    throw error;
  }
};

// =====================================================
// Coach Management
// =====================================================

/**
 * Get available coaches for assignment
 */
export const getAvailableCoaches = async (
  criteria?: {
    specializations?: string[];
    crisis_response?: boolean;
    context?: ConversationContext;
  }
): Promise<CoachAvailability[]> => {
  try {
    let query = supabase
      .from('available_coaches_for_assignment')
      .select('*')
      .gt('availability_score', 0);

    // Apply filters based on criteria
    if (criteria?.specializations && criteria.specializations.length > 0) {
      query = query.overlaps('specializations', criteria.specializations);
    }

    if (criteria?.crisis_response) {
      query = query.eq('crisis_response_availability', true);
    }

    const { data, error } = await query.order('availability_score', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching available coaches:', error);
    throw error;
  }
};

/**
 * Auto-assign coach to conversation
 */
export const autoAssignCoach = async (
  conversationId: string,
  criteria?: {
    specializations?: string[];
    crisis_response?: boolean;
  }
): Promise<{ coach_id: string; assigned: boolean }> => {
  try {
    // Get available coaches
    const coaches = await getAvailableCoaches(criteria);
    
    if (coaches.length === 0) {
      return { coach_id: '', assigned: false };
    }

    // Select the best available coach (highest availability score)
    const selectedCoach = coaches[0];

    // Add coach as participant
    const { error } = await supabase
      .from('conversation_participants')
      .insert({
        conversation_id: conversationId,
        user_id: selectedCoach.coach_id,
        role: 'coach',
        permissions: {
          can_send_messages: true,
          can_add_participants: false,
          can_remove_participants: false,
          can_manage_settings: true
        }
      });

    if (error) throw error;

    // Update coach's active conversation count
    await supabase
      .from('coach_availability')
      .update({
        current_conversation_count: supabase.raw('current_conversation_count + 1')
      })
      .eq('coach_id', selectedCoach.coach_id);

    return { coach_id: selectedCoach.coach_id, assigned: true };
  } catch (error) {
    console.error('Error auto-assigning coach:', error);
    throw error;
  }
};

// =====================================================
// File Attachments
// =====================================================

/**
 * Upload message attachments
 */
const uploadMessageAttachments = async (
  files: File[],
  userId: string
): Promise<string[]> => {
  const attachmentIds: string[] = [];

  for (const file of files) {
    try {
      // Generate unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}-${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `message-attachments/${fileName}`;

      // Upload to Supabase storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('message-attachments')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('message-attachments')
        .getPublicUrl(filePath);

      // Create attachment record
      const { data: attachment, error: attachmentError } = await supabase
        .from('message_attachments')
        .insert({
          file_name: file.name,
          file_size: file.size,
          file_type: file.type,
          file_extension: fileExt,
          storage_bucket: 'message-attachments',
          storage_path: filePath,
          public_url: urlData.publicUrl,
          is_encrypted: false, // TODO: Implement encryption
          content_hash: await generateFileHash(file),
          metadata: {
            original_name: file.name,
            uploaded_by: userId,
            upload_timestamp: new Date().toISOString()
          }
        })
        .select('id')
        .single();

      if (attachmentError) throw attachmentError;

      attachmentIds.push(attachment.id);
    } catch (error) {
      console.error(`Error uploading file ${file.name}:`, error);
      // Continue with other files even if one fails
    }
  }

  return attachmentIds;
};

/**
 * Link attachments to a message
 */
const linkAttachmentsToMessage = async (
  messageId: string,
  attachmentIds: string[]
): Promise<void> => {
  try {
    // Update attachments with message ID
    const { error } = await supabase
      .from('message_attachments')
      .update({ message_id: messageId })
      .in('id', attachmentIds);

    if (error) throw error;

    // Update message attachment flags
    await supabase
      .from('messages')
      .update({
        has_attachments: true,
        attachment_count: attachmentIds.length
      })
      .eq('id', messageId);
  } catch (error) {
    console.error('Error linking attachments to message:', error);
    throw error;
  }
};

/**
 * Generate file hash for duplicate detection
 */
const generateFileHash = async (file: File): Promise<string> => {
  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (error) {
    console.error('Error generating file hash:', error);
    return '';
  }
};

// =====================================================
// Real-time Subscriptions
// =====================================================

/**
 * Subscribe to conversation messages
 */
export const subscribeToConversationMessages = (
  conversationId: string,
  callback: (payload: any) => void
) => {
  return supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      },
      callback
    )
    .subscribe();
};

/**
 * Subscribe to typing indicators
 */
export const subscribeToTypingIndicators = (
  conversationId: string,
  callback: (payload: any) => void
) => {
  return supabase
    .channel(`typing:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'typing_indicators',
        filter: `conversation_id=eq.${conversationId}`
      },
      callback
    )
    .subscribe();
};

/**
 * Subscribe to user presence updates
 */
export const subscribeToUserPresence = (
  userIds: string[],
  callback: (payload: any) => void
) => {
  return supabase
    .channel('user-presence')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_presence',
        filter: `user_id=in.(${userIds.join(',')})`
      },
      callback
    )
    .subscribe();
};

/**
 * Subscribe to crisis escalations
 */
export const subscribeToCrisisEscalations = (
  callback: (payload: any) => void
) => {
  return supabase
    .channel('crisis-escalations')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'crisis_escalations'
      },
      callback
    )
    .subscribe();
};

// =====================================================
// Utility Functions
// =====================================================

/**
 * Get conversation context label for display
 */
export const getConversationContextLabel = (context: ConversationContext): string => {
  const labels: Record<ConversationContext, string> = {
    couple_private: 'Private Conversation',
    coach_individual: 'Individual Coaching',
    coach_couple: 'Couple Coaching',
    emergency: 'Emergency Support',
    group_therapy: 'Group Therapy',
    support_group: 'Support Group',
    anonymous: 'Anonymous Chat'
  };
  return labels[context] || 'Conversation';
};

/**
 * Get message priority color for UI
 */
export const getMessagePriorityColor = (priority: MessagePriority): string => {
  const colors: Record<MessagePriority, string> = {
    low: '#6b7280',
    normal: '#374151',
    high: '#f59e0b',
    urgent: '#ef4444',
    emergency: '#dc2626'
  };
  return colors[priority] || colors.normal;
};

/**
 * Format relative time for messages
 */
export const formatMessageTime = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString();
};

/**
 * Check if user has permission in conversation
 */
export const hasConversationPermission = (
  participant: ConversationParticipantDetails,
  permission: string
): boolean => {
  return participant.permissions?.[permission] === true;
};

// Export all functions
export * from '../types/messaging';