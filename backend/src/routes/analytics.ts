import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { AnalyticsService } from '../services/analyticsService';

const router = express.Router();

// Get user analytics
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const days = parseInt(req.query.days as string) || 30;

    const analytics = await AnalyticsService.getUserAnalytics(userId, days);

    res.json(analytics);
  } catch (error: any) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get aggregated analytics
router.get('/aggregated', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const analytics = await AnalyticsService.getAggregatedAnalytics(userId);

    res.json(analytics);
  } catch (error: any) {
    console.error('Get aggregated analytics error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Track activity
router.post('/activity', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const { activityType, activityData } = req.body;

    if (!activityType) {
      return res.status(400).json({ message: 'Activity type is required' });
    }

    await AnalyticsService.trackActivity(userId, activityType, activityData);

    res.json({ message: 'Activity tracked' });
  } catch (error: any) {
    console.error('Track activity error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get engagement events
router.get('/engagement', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit as string) || 10;

    const events = await AnalyticsService.getEngagementEvents(userId, limit);

    res.json(events);
  } catch (error: any) {
    console.error('Get engagement events error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Check engagement prompts
router.get('/prompts', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const prompt = await AnalyticsService.shouldPromptEngagement(userId);

    res.json(prompt);
  } catch (error: any) {
    console.error('Get engagement prompts error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;

