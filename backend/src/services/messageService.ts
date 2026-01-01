import { supabase } from '../config/supabase';
import { Message } from '../types/supabase';
import { ConversationService } from './conversationService';

export class MessageService {
  // Create message
  static async create(messageData: {
    conversationId: string;
    senderId: string;
    content: string;
    messageType?: 'text' | 'gift' | 'image';
    giftId?: string;
  }): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: messageData.conversationId,
        sender_id: messageData.senderId,
        content: messageData.content,
        message_type: messageData.messageType || 'text',
        gift_id: messageData.giftId || null,
      })
      .select()
      .single();

    if (error) throw error;

    // Update conversation last message
    await ConversationService.update(messageData.conversationId, {
      lastMessageId: data.id,
      lastMessageAt: new Date(),
    });

    return data as Message;
  }

  // Get messages for a conversation
  static async getMessages(
    conversationId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ messages: Message[]; total: number }> {
    // Get total count
    const { count, error: countError } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('conversation_id', conversationId);

    if (countError) throw countError;

    // Get messages
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      messages: (data || []) as Message[],
      total: count || 0,
    };
  }

  // Mark messages as read
  static async markAsRead(
    conversationId: string,
    messageIds: string[],
    userId: string
  ): Promise<void> {
    // Update messages
    const { error } = await supabase
      .from('messages')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .in('id', messageIds)
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId);

    if (error) throw error;

    // Update conversation unread count
    await ConversationService.updateUnreadCount(conversationId, userId, 0);
  }

  // Get unread message count for a conversation
  static async getUnreadCount(conversationId: string, userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('conversation_id', conversationId)
      .eq('is_read', false)
      .neq('sender_id', userId);

    if (error) throw error;
    return count || 0;
  }
}

