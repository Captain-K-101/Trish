import { supabase } from '../config/supabase';
import { UserInteraction } from '../types/supabase';

export class UserInteractionService {
  // Create interaction
  static async create(
    senderId: string,
    recipientId: string,
    interactionType: 'like' | 'pass' | 'superlike'
  ): Promise<UserInteraction> {
    const { data, error } = await supabase
      .from('user_interactions')
      .insert({
        sender_id: senderId,
        recipient_id: recipientId,
        interaction_type: interactionType,
      })
      .select()
      .single();

    if (error) {
      // Check if it's a unique constraint violation
      if (error.code === '23505') {
        throw new Error('Interaction already exists');
      }
      throw error;
    }
    return data as UserInteraction;
  }

  // Get interaction between two users
  static async getInteraction(
    senderId: string,
    recipientId: string
  ): Promise<UserInteraction | null> {
    const { data, error } = await supabase
      .from('user_interactions')
      .select('*')
      .eq('sender_id', senderId)
      .eq('recipient_id', recipientId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as UserInteraction;
  }

  // Check for mutual like/match
  static async checkMutualLike(
    userId1: string,
    userId2: string
  ): Promise<boolean> {
    // Check if user1 liked user2
    const interaction1 = await this.getInteraction(userId1, userId2);
    if (!interaction1 || !['like', 'superlike'].includes(interaction1.interaction_type)) {
      return false;
    }

    // Check if user2 liked user1
    const interaction2 = await this.getInteraction(userId2, userId1);
    if (!interaction2 || !['like', 'superlike'].includes(interaction2.interaction_type)) {
      return false;
    }

    return true;
  }

  // Get interactions by sender
  static async getBySender(senderId: string): Promise<UserInteraction[]> {
    const { data, error } = await supabase
      .from('user_interactions')
      .select('*')
      .eq('sender_id', senderId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as UserInteraction[];
  }

  // Get interactions by recipient
  static async getByRecipient(
    recipientId: string,
    interactionType?: 'like' | 'pass' | 'superlike'
  ): Promise<UserInteraction[]> {
    let query = supabase
      .from('user_interactions')
      .select('*')
      .eq('recipient_id', recipientId);

    if (interactionType) {
      query = query.eq('interaction_type', interactionType);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as UserInteraction[];
  }

  // Get all interacted user IDs for a user
  static async getInteractedUserIds(userId: string): Promise<string[]> {
    const interactions = await this.getBySender(userId);
    return interactions.map(i => i.recipient_id);
  }
}

