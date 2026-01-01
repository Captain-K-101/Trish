import { supabase } from '../config/supabase';
import { UserAnalytics, UserActivity, EngagementEvent } from '../types/supabase';

export class AnalyticsService {
  // Track user activity
  static async trackActivity(
    userId: string,
    activityType: string,
    activityData?: Record<string, any>
  ): Promise<void> {
    await supabase
      .from('user_activity')
      .insert({
        user_id: userId,
        activity_type: activityType,
        activity_data: activityData,
      });
  }

  // Update daily analytics
  static async updateDailyAnalytics(
    userId: string,
    date: Date = new Date()
  ): Promise<UserAnalytics> {
    const dateStr = date.toISOString().split('T')[0];

    // Get today's activities
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data: activities } = await supabase
      .from('user_activity')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString());

    // Calculate metrics
    const profileViews = activities?.filter(a => a.activity_type === 'profile_view').length || 0;
    const likesReceived = activities?.filter(a => a.activity_type === 'like_received').length || 0;
    const matchesCount = activities?.filter(a => a.activity_type === 'match').length || 0;
    const messagesSent = activities?.filter(a => a.activity_type === 'message_sent').length || 0;
    const messagesReceived = activities?.filter(a => a.activity_type === 'message_received').length || 0;
    const swipesGiven = activities?.filter(a => 
      a.activity_type === 'swipe_right' || a.activity_type === 'swipe_left'
    ).length || 0;

    // Calculate response rate
    const responseRate = messagesReceived > 0
      ? (messagesSent / messagesReceived) * 100
      : null;

    // Upsert analytics
    const { data, error } = await supabase
      .from('user_analytics')
      .upsert({
        user_id: userId,
        date: dateStr,
        profile_views: profileViews,
        likes_received: likesReceived,
        matches_count: matchesCount,
        messages_sent: messagesSent,
        messages_received: messagesReceived,
        swipes_given: swipesGiven,
        response_rate: responseRate,
      }, {
        onConflict: 'user_id,date',
      })
      .select()
      .single();

    if (error) throw error;
    return data as UserAnalytics;
  }

  // Get analytics for user
  static async getUserAnalytics(
    userId: string,
    days: number = 30
  ): Promise<UserAnalytics[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('user_analytics')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: false });

    if (error) throw error;
    return (data || []) as UserAnalytics[];
  }

  // Get aggregated analytics
  static async getAggregatedAnalytics(userId: string): Promise<{
    totalProfileViews: number;
    totalLikesReceived: number;
    totalMatches: number;
    totalMessagesSent: number;
    totalMessagesReceived: number;
    totalSwipes: number;
    averageResponseRate: number;
    profileCompletion: number;
  }> {
    const analytics = await this.getUserAnalytics(userId, 30);

    const totals = analytics.reduce((acc, day) => ({
      totalProfileViews: acc.totalProfileViews + day.profile_views,
      totalLikesReceived: acc.totalLikesReceived + day.likes_received,
      totalMatches: acc.totalMatches + day.matches_count,
      totalMessagesSent: acc.totalMessagesSent + day.messages_sent,
      totalMessagesReceived: acc.totalMessagesReceived + day.messages_received,
      totalSwipes: acc.totalSwipes + day.swipes_given,
      responseRates: acc.responseRates.concat(day.response_rate || []),
    }), {
      totalProfileViews: 0,
      totalLikesReceived: 0,
      totalMatches: 0,
      totalMessagesSent: 0,
      totalMessagesReceived: 0,
      totalSwipes: 0,
      responseRates: [] as number[],
    });

    const averageResponseRate = totals.responseRates.length > 0
      ? totals.responseRates.reduce((a, b) => a + b, 0) / totals.responseRates.length
      : 0;

    // Get user profile completion
    const { data: user } = await supabase
      .from('users')
      .select('profile_completion_percentage')
      .eq('id', userId)
      .single();

    return {
      totalProfileViews: totals.totalProfileViews,
      totalLikesReceived: totals.totalLikesReceived,
      totalMatches: totals.totalMatches,
      totalMessagesSent: totals.totalMessagesSent,
      totalMessagesReceived: totals.totalMessagesReceived,
      totalSwipes: totals.totalSwipes,
      averageResponseRate: Math.round(averageResponseRate * 100) / 100,
      profileCompletion: user?.profile_completion_percentage || 0,
    };
  }

  // Create engagement event
  static async createEngagementEvent(
    userId: string,
    eventType: string,
    eventData?: Record<string, any>
  ): Promise<EngagementEvent> {
    const { data, error } = await supabase
      .from('engagement_events')
      .insert({
        user_id: userId,
        event_type: eventType,
        event_data: eventData,
        sent_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data as EngagementEvent;
  }

  // Mark engagement event as clicked
  static async markEngagementEventClicked(eventId: string): Promise<void> {
    await supabase
      .from('engagement_events')
      .update({
        clicked_at: new Date().toISOString(),
      })
      .eq('id', eventId);
  }

  // Get engagement events for user
  static async getEngagementEvents(
    userId: string,
    limit: number = 10
  ): Promise<EngagementEvent[]> {
    const { data, error } = await supabase
      .from('engagement_events')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []) as EngagementEvent[];
  }

  // Check if user should receive engagement prompt
  static async shouldPromptEngagement(userId: string): Promise<{
    shouldPrompt: boolean;
    promptType?: string;
    reason?: string;
  }> {
    const user = await supabase
      .from('users')
      .select('profile_completion_percentage, last_active, is_onboarding_completed')
      .eq('id', userId)
      .single();

    if (!user.data) {
      return { shouldPrompt: false };
    }

    const userData = user.data;

    // Check profile completion
    if (userData.profile_completion_percentage < 50) {
      return {
        shouldPrompt: true,
        promptType: 'profile_completion',
        reason: 'Complete your profile to get more matches',
      };
    }

    // Check if user hasn't been active
    const lastActive = new Date(userData.last_active);
    const daysSinceActive = (Date.now() - lastActive.getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSinceActive > 7) {
      return {
        shouldPrompt: true,
        promptType: 're_engagement',
        reason: 'Come back and see who liked you!',
      };
    }

    // Check if user has no matches
    const analytics = await this.getAggregatedAnalytics(userId);
    if (analytics.totalMatches === 0 && analytics.totalSwipes > 10) {
      return {
        shouldPrompt: true,
        promptType: 'add_more_interests',
        reason: 'Add more interests to improve your matches',
      };
    }

    return { shouldPrompt: false };
  }
}

