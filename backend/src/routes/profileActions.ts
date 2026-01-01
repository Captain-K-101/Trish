import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { UserInteractionService } from '../services/userInteractionService';
import { ModerationService } from '../services/moderationService';

const router = express.Router();

// Pass on a profile
router.post('/pass', authenticateToken, async (req: any, res) => {
  try {
    const { profileId } = req.body;

    if (!profileId) {
      return res.status(400).json({ message: 'profileId is required' });
    }

    // Check if interaction already exists
    const existingInteraction = await UserInteractionService.getInteraction(
      req.user.id,
      profileId
    );

    if (!existingInteraction) {
      // Create pass interaction
      await UserInteractionService.create(req.user.id, profileId, 'pass');
    } else if (existingInteraction.interaction_type !== 'pass') {
      // Update to pass
      // Note: This might require an update method in UserInteractionService
      // For now, we'll just return success if already interacted
      return res.json({ success: true, message: 'Already interacted with this profile' });
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error('Pass error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Remove a profile (don't show again)
router.post('/remove', authenticateToken, async (req: any, res) => {
  try {
    const { profileId } = req.body;

    if (!profileId) {
      return res.status(400).json({ message: 'profileId is required' });
    }

    // Create a pass interaction to remove from discovery
    const existingInteraction = await UserInteractionService.getInteraction(
      req.user.id,
      profileId
    );

    if (!existingInteraction) {
      await UserInteractionService.create(req.user.id, profileId, 'pass');
    }

    // Could also add to a separate "removed" list in the future
    res.json({ success: true });
  } catch (error: any) {
    console.error('Remove error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Block a user (reuse safety route)
router.post('/block', authenticateToken, async (req: any, res) => {
  try {
    const { profileId, reason } = req.body;

    if (!profileId) {
      return res.status(400).json({ message: 'profileId is required' });
    }

    const block = await ModerationService.blockUser(req.user.id, profileId, reason);

    res.json({ success: true, block });
  } catch (error: any) {
    console.error('Block error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Report a user (reuse safety route)
router.post('/report', authenticateToken, async (req: any, res) => {
  try {
    const { profileId, reportType, description, evidenceUrls } = req.body;

    if (!profileId || !reportType) {
      return res.status(400).json({ message: 'profileId and reportType are required' });
    }

    const report = await ModerationService.createReport(
      req.user.id,
      profileId,
      reportType,
      description,
      evidenceUrls
    );

    res.json({ success: true, report });
  } catch (error: any) {
    console.error('Report error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

