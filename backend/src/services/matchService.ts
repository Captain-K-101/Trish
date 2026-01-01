import { supabase } from '../config/supabase';
import { Match, Conversation, UserInteraction } from '../types/supabase';

export class MatchService {
  // Create a match
  static async create(
    userId1: string,
    userId2: string,
    matchedVia: 'like' | 'gift' | 'superlike'
  ): Promise<Match> {
    const { data, error } = await supabase
      .from('matches')
      .insert({
        users: [userId1, userId2],
        matched_via: matchedVia,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Match;
  }

  // Get matches for a user
  static async getMatches(userId: string): Promise<Match[]> {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .contains('users', [userId])
      .eq('is_active', true)
      .order('matched_at', { ascending: false });

    if (error) throw error;
    return (data || []) as Match[];
  }

  // Get match by users
  static async getMatchByUsers(userId1: string, userId2: string): Promise<Match | null> {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .contains('users', [userId1])
      .contains('users', [userId2])
      .eq('is_active', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // No rows returned
      throw error;
    }
    return data as Match;
  }

  // Update match
  static async update(matchId: string, updateData: Partial<Match>): Promise<Match> {
    const update: any = { ...updateData };
    
    // Convert camelCase to snake_case
    if (update.conversationId !== undefined) {
      update.conversation_id = update.conversationId;
      delete update.conversationId;
    }
    if (update.lastInteraction !== undefined) {
      update.last_interaction = update.lastInteraction;
      delete update.lastInteraction;
    }
    if (update.isActive !== undefined) {
      update.is_active = update.isActive;
      delete update.isActive;
    }
    if (update.matchedVia !== undefined) {
      update.matched_via = update.matchedVia;
      delete update.matchedVia;
    }

    const { data, error } = await supabase
      .from('matches')
      .update(update)
      .eq('id', matchId)
      .select()
      .single();

    if (error) throw error;
    return data as Match;
  }

  // Deactivate match (unmatch)
  static async unmatch(matchId: string): Promise<void> {
    const { error } = await supabase
      .from('matches')
      .update({ is_active: false })
      .eq('id', matchId);

    if (error) throw error;
  }
}

