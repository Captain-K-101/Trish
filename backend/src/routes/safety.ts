import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import { ModerationService } from '../services/moderationService';
import { supabase } from '../config/supabase';

const router = express.Router();

// Report a user
router.post('/report', authenticateToken, [
  body('reportedUserId').isUUID(),
  body('reportType').isIn(['harassment', 'fake_profile', 'inappropriate_content', 'spam', 'scam', 'underage', 'other']),
  body('description').optional().isLength({ max: 1000 }),
  body('evidenceUrls').optional().isArray(),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const reporterId = req.user.id;
    const { reportedUserId, reportType, description, evidenceUrls } = req.body;

    if (reporterId === reportedUserId) {
      return res.status(400).json({ message: 'Cannot report yourself' });
    }

    const report = await ModerationService.createReport(
      reporterId,
      reportedUserId,
      reportType,
      description,
      evidenceUrls
    );

    res.status(201).json({
      message: 'Report submitted successfully',
      report,
    });
  } catch (error: any) {
    console.error('Report error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Block a user
router.post('/block', authenticateToken, [
  body('blockedUserId').isUUID(),
  body('reason').optional().isLength({ max: 200 }),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const blockerId = req.user.id;
    const { blockedUserId, reason } = req.body;

    if (blockerId === blockedUserId) {
      return res.status(400).json({ message: 'Cannot block yourself' });
    }

    const block = await ModerationService.blockUser(blockerId, blockedUserId, reason);

    res.status(201).json({
      message: 'User blocked successfully',
      block,
    });
  } catch (error: any) {
    console.error('Block error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Unblock a user
router.delete('/block/:blockedUserId', authenticateToken, async (req: any, res: any) => {
  try {
    const blockerId = req.user.id;
    const { blockedUserId } = req.params;

    await ModerationService.unblockUser(blockerId, blockedUserId);

    res.json({ message: 'User unblocked successfully' });
  } catch (error: any) {
    console.error('Unblock error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get blocked users
router.get('/blocks', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const blockedUserIds = await ModerationService.getBlockedUsers(userId);

    // Get full user data for blocked users
    const { UserService } = await import('../services/userService');
    const blockedUsers = await Promise.all(
      blockedUserIds.map(async (blockedUserId) => {
        const user = await UserService.findById(blockedUserId);
        if (!user) return null;
        
        // Get block info
        const { data: blockData } = await supabase
          .from('blocks')
          .select('created_at, reason')
          .eq('blocker_id', userId)
          .eq('blocked_user_id', blockedUserId)
          .single();

        return {
          id: user.id,
          name: user.name,
          avatar: user.images?.[0] || null,
          blockedAt: blockData?.created_at || null,
          reason: blockData?.reason || null,
        };
      })
    );

    res.json({ 
      blockedUsers: blockedUsers.filter(u => u !== null),
      blockedUserIds 
    });
  } catch (error: any) {
    console.error('Get blocks error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Check if user is blocked
router.get('/check-block/:otherUserId', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const { otherUserId } = req.params;

    const isBlocked = await ModerationService.isBlocked(userId, otherUserId);

    res.json({ isBlocked });
  } catch (error: any) {
    console.error('Check block error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

