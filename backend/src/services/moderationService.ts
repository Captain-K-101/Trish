import { supabase } from '../config/supabase';
import { Report, Block, ModerationAction } from '../types/supabase';

export class ModerationService {
  // Report a user
  static async createReport(
    reporterId: string,
    reportedUserId: string,
    reportType: 'harassment' | 'fake_profile' | 'inappropriate_content' | 'spam' | 'scam' | 'underage' | 'other',
    description?: string,
    evidenceUrls?: string[]
  ): Promise<Report> {
    const { data, error } = await supabase
      .from('reports')
      .insert({
        reporter_id: reporterId,
        reported_user_id: reportedUserId,
        report_type: reportType,
        description,
        evidence_urls: evidenceUrls || [],
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    // Check if user has multiple reports - auto-flag if threshold reached
    const { count } = await supabase
      .from('reports')
      .select('*', { count: 'exact', head: true })
      .eq('reported_user_id', reportedUserId)
      .eq('status', 'pending');

    // If 3+ pending reports, escalate
    if (count && count >= 3) {
      await this.escalateUserReports(reportedUserId);
    }

    return data as Report;
  }

  // Block a user
  static async blockUser(
    blockerId: string,
    blockedUserId: string,
    reason?: string
  ): Promise<Block> {
    const { data, error } = await supabase
      .from('blocks')
      .insert({
        blocker_id: blockerId,
        blocked_user_id: blockedUserId,
        reason,
      })
      .select()
      .single();

    if (error) {
      // If already blocked, return existing
      if (error.code === '23505') {
        const { data: existing } = await supabase
          .from('blocks')
          .select('*')
          .eq('blocker_id', blockerId)
          .eq('blocked_user_id', blockedUserId)
          .single();
        return existing as Block;
      }
      throw error;
    }

    return data as Block;
  }

  // Unblock a user
  static async unblockUser(blockerId: string, blockedUserId: string): Promise<void> {
    const { error } = await supabase
      .from('blocks')
      .delete()
      .eq('blocker_id', blockerId)
      .eq('blocked_user_id', blockedUserId);

    if (error) throw error;
  }

  // Check if user is blocked
  static async isBlocked(userId1: string, userId2: string): Promise<boolean> {
    const { data } = await supabase
      .from('blocks')
      .select('id')
      .or(`and(blocker_id.eq.${userId1},blocked_user_id.eq.${userId2}),and(blocker_id.eq.${userId2},blocked_user_id.eq.${userId1})`)
      .limit(1);

    return (data?.length || 0) > 0;
  }

  // Get blocked users for a user
  static async getBlockedUsers(userId: string): Promise<string[]> {
    const { data } = await supabase
      .from('blocks')
      .select('blocked_user_id')
      .eq('blocker_id', userId);

    return (data || []).map(b => b.blocked_user_id);
  }

  // Moderate content (photo/message)
  static async moderateContent(
    contentType: 'photo' | 'message',
    contentId: string,
    contentUrl: string,
    userId: string
  ): Promise<{ approved: boolean; reason?: string }> {
    // TODO: Integrate with moderation APIs
    // - AWS Rekognition for nudity detection
    // - Google Cloud Vision API
    // - Perspective API for toxic content
    // - Custom ML models

    // Placeholder: Basic checks
    const suspiciousKeywords = ['spam', 'scam', 'fake'];
    const urlLower = contentUrl.toLowerCase();
    
    for (const keyword of suspiciousKeywords) {
      if (urlLower.includes(keyword)) {
        return {
          approved: false,
          reason: `Content flagged for suspicious content: ${keyword}`,
        };
      }
    }

    // Default: approved (pending manual review in production)
    return { approved: true };
  }

  // Create moderation action
  static async createModerationAction(
    userId: string,
    actionType: 'warning' | 'temporary_ban' | 'permanent_ban' | 'content_removal' | 'account_suspension',
    reason: string,
    durationDays?: number,
    performedBy?: string,
    reportId?: string
  ): Promise<ModerationAction> {
    let expiresAt: Date | null = null;
    
    if (durationDays && actionType === 'temporary_ban') {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + durationDays);
    }

    const { data, error } = await supabase
      .from('moderation_actions')
      .insert({
        user_id: userId,
        action_type: actionType,
        reason,
        duration_days: durationDays,
        expires_at: expiresAt?.toISOString() || null,
        is_active: true,
        performed_by: performedBy,
        report_id: reportId,
      })
      .select()
      .single();

    if (error) throw error;

    // Update user status based on action
    if (actionType === 'permanent_ban' || actionType === 'account_suspension') {
      await supabase
        .from('users')
        .update({
          is_banned: true,
          is_active: false,
          ban_reason: reason,
        })
        .eq('id', userId);
    } else if (actionType === 'temporary_ban' && expiresAt) {
      await supabase
        .from('users')
        .update({
          is_banned: true,
          ban_reason: reason,
          ban_expires_at: expiresAt.toISOString(),
        })
        .eq('id', userId);
    }

    return data as ModerationAction;
  }

  // Escalate user reports (auto-moderate)
  static async escalateUserReports(userId: string): Promise<void> {
    // Auto-create warning after multiple reports
    await this.createModerationAction(
      userId,
      'warning',
      'Multiple reports received. Account under review.',
      undefined,
      'system'
    );
  }

  // Get reports for a user
  static async getUserReports(userId: string): Promise<Report[]> {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('reported_user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as Report[];
  }

  // Resolve report (admin action)
  static async resolveReport(
    reportId: string,
    resolution: string,
    resolvedBy: string,
    action?: ModerationAction
  ): Promise<void> {
    await supabase
      .from('reports')
      .update({
        status: 'resolved',
        resolution,
        resolved_by: resolvedBy,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', reportId);
  }
}

