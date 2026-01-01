import { supabase } from '../config/supabase';
import { Gift, SentGift } from '../types/supabase';

export class GiftService {
  // Get all active gifts
  static async getCatalog(): Promise<Gift[]> {
    const { data, error } = await supabase
      .from('gifts')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true });

    if (error) throw error;
    return (data || []) as Gift[];
  }

  // Get gift by ID
  static async getById(giftId: string): Promise<Gift | null> {
    const { data, error } = await supabase
      .from('gifts')
      .select('*')
      .eq('id', giftId)
      .eq('is_active', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as Gift;
  }

  // Send gift
  static async sendGift(
    senderId: string,
    recipientId: string,
    giftId: string,
    message?: string,
    cardId?: string,
    cardType?: 'photo' | 'prompt' | 'bio' | 'vitals'
  ): Promise<SentGift> {
    const { data, error } = await supabase
      .from('sent_gifts')
      .insert({
        sender_id: senderId,
        recipient_id: recipientId,
        gift_id: giftId,
        message: message || null,
        card_id: cardId || null,
        card_type: cardType || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data as SentGift;
  }

  // Get sent gifts by recipient
  static async getReceivedGifts(
    recipientId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ sentGifts: SentGift[]; total: number }> {
    // Get total count
    const { count, error: countError } = await supabase
      .from('sent_gifts')
      .select('*', { count: 'exact', head: true })
      .eq('recipient_id', recipientId);

    if (countError) throw countError;

    // Get sent gifts
    const { data, error } = await supabase
      .from('sent_gifts')
      .select('*')
      .eq('recipient_id', recipientId)
      .order('sent_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      sentGifts: (data || []) as SentGift[],
      total: count || 0,
    };
  }

  // Check if mutual gift exchange (creates match)
  static async checkMutualGift(senderId: string, recipientId: string): Promise<boolean> {
    // Check if recipient has sent a gift to sender
    const { data, error } = await supabase
      .from('sent_gifts')
      .select('id')
      .eq('sender_id', recipientId)
      .eq('recipient_id', senderId)
      .limit(1);

    if (error) throw error;
    return (data || []).length > 0;
  }

  // Get sent gifts by sender
  static async getSentGifts(
    senderId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<{ sentGifts: SentGift[]; total: number }> {
    // Get total count
    const { count, error: countError } = await supabase
      .from('sent_gifts')
      .select('*', { count: 'exact', head: true })
      .eq('sender_id', senderId);

    if (countError) throw countError;

    // Get sent gifts
    const { data, error } = await supabase
      .from('sent_gifts')
      .select('*')
      .eq('sender_id', senderId)
      .order('sent_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      sentGifts: (data || []) as SentGift[],
      total: count || 0,
    };
  }

  // Update gift response
  static async respondToGift(
    giftId: string,
    recipientId: string,
    status: 'accepted' | 'rejected' | 'declined'
  ): Promise<SentGift> {
    const { data, error } = await supabase
      .from('sent_gifts')
      .update({
        status,
        responded_at: new Date().toISOString(),
      })
      .eq('id', giftId)
      .eq('recipient_id', recipientId)
      .eq('status', 'pending')
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new Error('Gift not found or already responded');
      }
      throw error;
    }
    return data as SentGift;
  }
}

