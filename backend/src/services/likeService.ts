import { supabase } from '../config/supabase';
import { UserInteraction } from '../types/supabase';

export interface Like {
  id: string;
  senderId: string;
  recipientId: string;
  cardId: string | null;
  cardType: 'photo' | 'prompt' | 'bio' | 'vitals' | null;
  note: string | null;
  createdAt: string;
}

export class LikeService {
  // Create a like (not a match, just a signal)
  static async createLike(
    senderId: string,
    recipientId: string,
    cardId?: string,
    cardType?: 'photo' | 'prompt' | 'bio' | 'vitals',
    note?: string
  ): Promise<Like> {
    // First create the interaction
    const { data: interaction, error: interactionError } = await supabase
      .from('user_interactions')
      .insert({
        sender_id: senderId,
        recipient_id: recipientId,
        interaction_type: 'like',
        card_id: cardId || null,
        card_type: cardType || null,
        note: note || null,
      })
      .select()
      .single();

    if (interactionError) {
      // If interaction already exists, update it
      if (interactionError.code === '23505') {
        const { data: updated, error: updateError } = await supabase
          .from('user_interactions')
          .update({
            card_id: cardId || null,
            card_type: cardType || null,
            note: note || null,
          })
          .eq('sender_id', senderId)
          .eq('recipient_id', recipientId)
          .select()
          .single();

        if (updateError) throw updateError;
        return this.formatLike(updated);
      }
      throw interactionError;
    }

    return this.formatLike(interaction);
  }

  // Get inbound likes (likes received by user)
  static async getInboundLikes(recipientId: string): Promise<Like[]> {
    const { data, error } = await supabase
      .from('user_interactions')
      .select('*')
      .eq('recipient_id', recipientId)
      .eq('interaction_type', 'like')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map(item => this.formatLike(item));
  }

  // Format interaction to Like
  private static formatLike(interaction: any): Like {
    return {
      id: interaction.id,
      senderId: interaction.sender_id,
      recipientId: interaction.recipient_id,
      cardId: interaction.card_id,
      cardType: interaction.card_type,
      note: interaction.note,
      createdAt: interaction.created_at,
    };
  }
}

