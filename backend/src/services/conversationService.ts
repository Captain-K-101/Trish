import { supabase } from '../config/supabase';
import { Conversation, Message } from '../types/supabase';

export class ConversationService {
  // Create conversation
  static async create(participants: [string, string]): Promise<Conversation> {
    const { data, error } = await supabase
      .from('conversations')
      .insert({
        participants,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Conversation;
  }

  // Get conversations for a user
  static async getConversations(userId: string): Promise<Conversation[]> {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .contains('participants', [userId])
      .eq('is_active', true)
      .order('last_message_at', { ascending: false, nullsFirst: false });

    if (error) throw error;
    return (data || []) as Conversation[];
  }

  // Get conversation by ID
  static async getById(conversationId: string, userId: string): Promise<Conversation | null> {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .contains('participants', [userId])
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as Conversation;
  }

  // Get conversation by participants
  static async getByParticipants(
    userId1: string,
    userId2: string
  ): Promise<Conversation | null> {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .contains('participants', [userId1])
      .contains('participants', [userId2])
      .eq('is_active', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as Conversation;
  }

  // Update conversation
  static async update(
    conversationId: string,
    updateData: Partial<{
      lastMessageId: string;
      lastMessageAt: Date;
      isActive: boolean;
      unreadCount: Record<string, number>;
    }>
  ): Promise<Conversation> {
    const update: any = { ...updateData };

    if (update.lastMessageId !== undefined) {
      update.last_message_id = update.lastMessageId;
      delete update.lastMessageId;
    }
    if (update.lastMessageAt !== undefined) {
      update.last_message_at = update.lastMessageAt.toISOString();
      delete update.lastMessageAt;
    }
    if (update.isActive !== undefined) {
      update.is_active = update.isActive;
      delete update.isActive;
    }
    if (update.unreadCount !== undefined) {
      update.unread_count = update.unreadCount;
      delete update.unreadCount;
    }

    const { data, error } = await supabase
      .from('conversations')
      .update(update)
      .eq('id', conversationId)
      .select()
      .single();

    if (error) throw error;
    return data as Conversation;
  }

  // Update unread count
  static async updateUnreadCount(
    conversationId: string,
    userId: string,
    count: number
  ): Promise<void> {
    // Get current conversation
    const conversation = await this.getById(conversationId, userId);
    if (!conversation) throw new Error('Conversation not found');

    const unreadCount = { ...conversation.unread_count };
    unreadCount[userId] = count;

    await this.update(conversationId, { unreadCount });
  }
}

